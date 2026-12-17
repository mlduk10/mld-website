/**
 * A small SMTP client for Cloudflare Workers.
 *
 * Nodemailer cannot send from a Worker: its secure connections go through node:tls, which the
 * Workers runtime does not fully support (upgrading a connection with STARTTLS fails with
 * "startTls called with unsupported expectedServerHostname option"). This client uses the
 * Workers runtime's own TCP sockets (cloudflare:sockets) instead, which support both kinds of
 * secure connection:
 *
 * - port 465, SMTP_SECURE=true: the connection is encrypted from the start;
 * - port 587, SMTP_SECURE=false: the connection is upgraded with STARTTLS before signing in.
 *
 * The password is never sent over an unencrypted connection. Messages are sent as UTF-8, so
 * Chinese text is kept intact. Outside a Worker (local development, Node.js hosting) Nodemailer
 * is still used; see payload.config.ts.
 */

export type SmtpSocket = {
  readable: ReadableStream<Uint8Array>
  writable: WritableStream<Uint8Array>
  opened?: Promise<unknown>
  startTls: () => SmtpSocket
  close: () => Promise<void>
}

export type SmtpConnect = (
  address: { hostname: string; port: number },
  options: { secureTransport: 'on' | 'off' | 'starttls'; allowHalfOpen: boolean },
) => SmtpSocket

export type SmtpSettings = {
  host: string
  port: number
  /** true: encrypted from the start (usually port 465). false: STARTTLS (usually port 587). */
  secure: boolean
  user?: string
  pass?: string
  /** The name this server gives itself when it says hello (EHLO). */
  clientName?: string
  /** How long to wait for each reply from the mail server, in milliseconds. */
  timeoutMs?: number
}

export type Mailbox = { address: string; name?: string }

export type SmtpMessage = {
  from: Mailbox
  to: Mailbox[]
  cc?: Mailbox[]
  bcc?: Mailbox[]
  replyTo?: Mailbox[]
  subject: string
  html?: string
  text?: string
}

export class SmtpError extends Error {
  constructor(
    message: string,
    readonly code?: number,
  ) {
    super(message)
    this.name = 'SmtpError'
  }
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

/** Base64 of the UTF-8 bytes of a string (btoa only accepts Latin-1). */
export function base64(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? encoder.encode(input) : input
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0
    out += BASE64_CHARS[a >> 2] + BASE64_CHARS[((a & 3) << 4) | (b >> 4)]
    out += i + 1 < bytes.length ? BASE64_CHARS[((b & 15) << 2) | (c >> 6)] : '='
    out += i + 2 < bytes.length ? BASE64_CHARS[c & 63] : '='
  }
  return out
}

/** Removes line breaks, so text from a visitor cannot add headers to the message. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

/** A header value, encoded (RFC 2047) when it is not plain ASCII. */
export function encodeHeaderText(value: string): string {
  const text = oneLine(value)
  if (/^[\x20-\x7e]*$/.test(text)) return text
  // Encoded words may be at most 75 characters, so long text is split into several, cutting
  // only between characters (never inside one).
  const words: string[] = []
  let chunk = ''
  for (const char of text) {
    if (encoder.encode(chunk + char).length > 45) {
      words.push(`=?UTF-8?B?${base64(chunk)}?=`)
      chunk = ''
    }
    chunk += char
  }
  if (chunk) words.push(`=?UTF-8?B?${base64(chunk)}?=`)
  return words.join('\r\n ')
}

const ADDRESS = /^[^\s<>()[\]\\,;:"@]+(\.[^\s<>()[\]\\,;:"@]+)*@[^\s<>()[\]\\,;:"@]+$/

export function checkAddress(address: string): string {
  const value = address.trim()
  if (!ADDRESS.test(value))
    throw new SmtpError(`Not a valid email address: ${JSON.stringify(value)}`)
  return value
}

export function formatMailbox({ address, name }: Mailbox): string {
  const email = checkAddress(address)
  const display = name ? oneLine(name) : ''
  if (!display) return email
  const shown = /^[\x20-\x7e]*$/.test(display)
    ? `"${display.replace(/(["\\])/g, '\\$1')}"`
    : encodeHeaderText(display)
  return `${shown} <${email}>`
}

/**
 * Reads addresses given as an object, a list, or text such as `"MLD" <info@example.com>, b@example.com`.
 */
export function parseMailboxes(value: unknown): Mailbox[] {
  if (!value) return []
  if (Array.isArray(value)) return value.flatMap(parseMailboxes)
  if (typeof value === 'object') {
    const { address, name } = value as { address?: unknown; name?: unknown }
    return typeof address === 'string'
      ? [{ address: address.trim(), name: typeof name === 'string' ? name : undefined }]
      : []
  }
  if (typeof value !== 'string') return []
  // Split on commas that are not inside quotes.
  const parts: string[] = []
  let current = ''
  let quoted = false
  for (const char of value) {
    if (char === '"') quoted = !quoted
    if (char === ',' && !quoted) {
      parts.push(current)
      current = ''
    } else current += char
  }
  parts.push(current)
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^(.*)<([^<>]+)>\s*$/)
      if (!match) return { address: part }
      const name = match[1]
        .trim()
        .replace(/^"(.*)"$/, '$1')
        .replace(/\\(.)/g, '$1')
      return { address: match[2].trim(), ...(name ? { name } : {}) }
    })
}

/** Base64 body text, in lines of 76 characters. */
const base64Body = (text: string) => (base64(text).match(/.{1,76}/g) || []).join('\r\n')

const dateHeader = (date: Date) => date.toUTCString().replace(/GMT$/, '+0000')

const randomId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}.${Math.random().toString(36).slice(2)}`

/** The message as sent after DATA, without the final "." line. */
export function buildMessage(message: SmtpMessage, date = new Date()): string {
  const fromDomain = checkAddress(message.from.address).split('@')[1]
  const headers: string[] = [
    `From: ${formatMailbox(message.from)}`,
    `To: ${message.to.map(formatMailbox).join(', ')}`,
  ]
  if (message.cc?.length) headers.push(`Cc: ${message.cc.map(formatMailbox).join(', ')}`)
  if (message.replyTo?.length)
    headers.push(`Reply-To: ${message.replyTo.map(formatMailbox).join(', ')}`)
  headers.push(
    `Subject: ${encodeHeaderText(message.subject || '')}`,
    `Date: ${dateHeader(date)}`,
    `Message-ID: <${randomId()}@${fromDomain}>`,
    'MIME-Version: 1.0',
  )

  const part = (type: string, body: string) =>
    [
      `Content-Type: ${type}; charset=utf-8`,
      'Content-Transfer-Encoding: base64',
      '',
      base64Body(body),
    ].join('\r\n')

  let body: string
  if (message.html && message.text) {
    const boundary = `=_mld_${randomId().replace(/-/g, '')}`
    headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`)
    body = [
      `--${boundary}`,
      part('text/plain', message.text),
      `--${boundary}`,
      part('text/html', message.html),
      `--${boundary}--`,
    ].join('\r\n')
    return `${headers.join('\r\n')}\r\n\r\n${body}`
  }
  const [type, content] = message.html
    ? ['text/html', message.html]
    : ['text/plain', message.text || '']
  return `${headers.join('\r\n')}\r\n${part(type, content)}`
}

type Reply = { code: number; lines: string[] }

/** Reads the mail server's replies, one complete (possibly multi-line) reply at a time. */
class Connection {
  private readonly reader: ReadableStreamDefaultReader<Uint8Array>
  private readonly writer: WritableStreamDefaultWriter<Uint8Array>
  private buffer = ''

  constructor(
    readonly socket: SmtpSocket,
    private readonly timeoutMs: number,
  ) {
    this.reader = socket.readable.getReader()
    this.writer = socket.writable.getWriter()
  }

  private async readLine(): Promise<string> {
    for (;;) {
      const end = this.buffer.indexOf('\n')
      if (end >= 0) {
        const line = this.buffer.slice(0, end).replace(/\r$/, '')
        this.buffer = this.buffer.slice(end + 1)
        return line
      }
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new SmtpError('The mail server did not reply in time.')),
          this.timeoutMs,
        )
      })
      try {
        const { value, done } = await Promise.race([this.reader.read(), timeout])
        if (done) throw new SmtpError('The mail server closed the connection.')
        this.buffer += decoder.decode(value, { stream: true })
      } finally {
        clearTimeout(timer)
      }
    }
  }

  async read(): Promise<Reply> {
    const lines: string[] = []
    for (;;) {
      const line = await this.readLine()
      lines.push(line.slice(4))
      if (!/^\d{3}[ -]?/.test(line))
        throw new SmtpError(`Unexpected reply from the mail server: ${line}`)
      if (line[3] !== '-') return { code: Number(line.slice(0, 3)), lines }
    }
  }

  async write(text: string) {
    await this.writer.write(encoder.encode(text))
  }

  /** Sends a command and checks the reply. `shown` replaces the command in error messages. */
  async command(text: string, expected: number[], shown = text): Promise<Reply> {
    await this.write(`${text}\r\n`)
    return this.expect(expected, shown)
  }

  async expect(expected: number[], during: string): Promise<Reply> {
    const reply = await this.read()
    if (!expected.includes(reply.code)) {
      throw new SmtpError(
        `The mail server refused ${during}: ${reply.code} ${reply.lines.join(' ')}`.trim(),
        reply.code,
      )
    }
    return reply
  }

  /** Lets go of the socket's streams, so it can be upgraded to a secure connection. */
  release() {
    this.reader.releaseLock()
    this.writer.releaseLock()
  }
}

const capabilities = (reply: Reply) => reply.lines.slice(1).map((line) => line.trim().toUpperCase())

/**
 * Sends one message. Resolves when the mail server has accepted it for delivery.
 */
export async function sendSmtp(
  settings: SmtpSettings,
  message: SmtpMessage,
  connect: SmtpConnect,
): Promise<{ accepted: string[]; response: string }> {
  const recipients = [...message.to, ...(message.cc || []), ...(message.bcc || [])].map((m) =>
    checkAddress(m.address),
  )
  if (!recipients.length) throw new SmtpError('The message has no recipients.')
  const from = checkAddress(message.from.address)
  const data = buildMessage(message)
  const timeoutMs = settings.timeoutMs ?? 15000
  const clientName = settings.clientName || from.split('@')[1]

  let socket = connect(
    { hostname: settings.host, port: settings.port },
    { secureTransport: settings.secure ? 'on' : 'starttls', allowHalfOpen: false },
  )
  let conn = new Connection(socket, timeoutMs)
  try {
    await conn.expect([220], 'the connection')
    let hello = await conn.command(`EHLO ${clientName}`, [250])

    if (!settings.secure) {
      if (!capabilities(hello).includes('STARTTLS')) {
        throw new SmtpError(
          'The mail server does not offer a secure connection (STARTTLS) on this port. Use port 465 with SMTP_SECURE=true instead.',
        )
      }
      await conn.command('STARTTLS', [220])
      conn.release()
      socket = socket.startTls()
      conn = new Connection(socket, timeoutMs)
      hello = await conn.command(`EHLO ${clientName}`, [250])
    }

    if (settings.user) {
      const auth = capabilities(hello).find((line) => line.startsWith('AUTH')) || ''
      const methods = auth.replace(/^AUTH[ =]/, '').split(/\s+/)
      if (methods.includes('PLAIN') || !methods.includes('LOGIN')) {
        await conn.command(
          `AUTH PLAIN ${base64(`\u0000${settings.user}\u0000${settings.pass || ''}`)}`,
          [235],
          'the user name or password (AUTH PLAIN)',
        )
      } else {
        await conn.command('AUTH LOGIN', [334])
        await conn.command(base64(settings.user), [334], 'the user name (AUTH LOGIN)')
        await conn.command(base64(settings.pass || ''), [235], 'the password (AUTH LOGIN)')
      }
    }

    await conn.command(`MAIL FROM:<${from}>`, [250])
    for (const to of recipients) await conn.command(`RCPT TO:<${to}>`, [250, 251])
    await conn.command('DATA', [354])
    // Lines starting with "." are doubled, so they are not read as the end of the message.
    await conn.write(`${data.replace(/(^|\r\n)\./g, '$1..')}\r\n.\r\n`)
    const done = await conn.expect([250], 'the message')
    await conn.command('QUIT', [221]).catch(() => {})
    return { accepted: recipients, response: `${done.code} ${done.lines.join(' ')}`.trim() }
  } finally {
    await socket.close().catch(() => {})
  }
}
