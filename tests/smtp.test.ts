import { describe, expect, it } from 'vitest'

import {
  base64,
  buildMessage,
  encodeHeaderText,
  parseMailboxes,
  sendSmtp,
  type SmtpConnect,
  type SmtpSocket,
} from '@/lib/smtp'

const decode = (b64: string) => Buffer.from(b64, 'base64').toString('utf8')

type Script = {
  tls: boolean
  startTlsCalled: boolean
  commands: string[]
  secureTransport?: string
}

/**
 * A pretend mail server. It answers each command like a typical SMTP server, offers STARTTLS
 * until the connection is upgraded, and records what it was sent.
 */
function fakeServer(
  options: { offerStartTls?: boolean; auth?: string; rejectRcpt?: boolean } = {},
) {
  const script: Script = { tls: false, startTlsCalled: false, commands: [] }
  const makeSocket = (tls: boolean, upgraded = false): SmtpSocket => {
    let push: (text: string) => void = () => {}
    let inData = false
    let pending = ''
    const readable = new ReadableStream<Uint8Array>({
      start(controller) {
        push = (text) => controller.enqueue(new TextEncoder().encode(text))
        if (!upgraded) push('220 mail.example.com ESMTP ready\r\n')
      },
    })
    const writable = new WritableStream<Uint8Array>({
      write(chunk) {
        pending += new TextDecoder().decode(chunk)
        if (inData) {
          if (pending.endsWith('\r\n.\r\n')) {
            script.commands.push(`DATA:${pending}`)
            pending = ''
            inData = false
            push('250 2.0.0 Ok: queued as ABC123\r\n')
          }
          return
        }
        while (pending.includes('\r\n')) {
          const line = pending.slice(0, pending.indexOf('\r\n'))
          pending = pending.slice(line.length + 2)
          script.commands.push(line)
          const verb = line.split(' ')[0].toUpperCase()
          if (verb === 'EHLO') {
            const caps = ['250-mail.example.com', '250-PIPELINING', '250-SIZE 10240000']
            if (!tls && options.offerStartTls !== false) caps.push('250-STARTTLS')
            caps.push(`250 AUTH ${options.auth ?? 'PLAIN LOGIN'}`)
            push(caps.join('\r\n') + '\r\n')
          } else if (verb === 'STARTTLS') push('220 2.0.0 Ready to start TLS\r\n')
          else if (verb === 'AUTH' && line.startsWith('AUTH PLAIN')) {
            const [, user, pass] = decode(line.slice(11)).split('\u0000')
            push(
              user === 'info@example.com' && pass === 'secret'
                ? '235 2.7.0 OK\r\n'
                : '535 5.7.8 Bad\r\n',
            )
          } else if (line === 'AUTH LOGIN') push('334 VXNlcm5hbWU6\r\n')
          else if (decode(line) === 'info@example.com') push('334 UGFzc3dvcmQ6\r\n')
          else if (decode(line) === 'secret') push('235 2.7.0 OK\r\n')
          else if (verb === 'MAIL') push('250 2.1.0 Ok\r\n')
          else if (verb === 'RCPT')
            push(options.rejectRcpt ? '550 5.1.1 No such user\r\n' : '250 2.1.5 Ok\r\n')
          else if (verb === 'DATA') {
            inData = true
            push('354 End data with <CR><LF>.<CR><LF>\r\n')
          } else if (verb === 'QUIT') push('221 2.0.0 Bye\r\n')
          else push('502 5.5.2 Error: command not recognized\r\n')
        }
      },
    })
    return {
      readable,
      writable,
      startTls: () => {
        script.startTlsCalled = true
        script.tls = true
        return makeSocket(true, true)
      },
      close: async () => {},
    }
  }
  const connect: SmtpConnect = (_address, opts) => {
    script.secureTransport = opts.secureTransport
    return makeSocket(opts.secureTransport === 'on')
  }
  return { script, connect }
}

const settings = {
  host: 'mail.example.com',
  port: 587,
  secure: false,
  user: 'info@example.com',
  pass: 'secret',
}
const message = {
  from: { address: 'info@example.com', name: 'MLD Website' },
  to: [{ address: 'office@example.com' }],
  replyTo: [{ address: 'visitor@example.org', name: '王小明' }],
  subject: 'Website enquiry: 电信项目',
  html: '<p>Hello</p>\n.\n<p>world</p>',
}

describe('sendSmtp', () => {
  it('upgrades to TLS with STARTTLS before signing in, then sends the message', async () => {
    const { script, connect } = fakeServer()
    const result = await sendSmtp(settings, message, connect)
    expect(script.secureTransport).toBe('starttls')
    expect(script.startTlsCalled).toBe(true)
    const verbs = script.commands.map((c) => c.split(/[ :]/)[0])
    expect(verbs).toEqual([
      'EHLO',
      'STARTTLS',
      'EHLO',
      'AUTH',
      'MAIL',
      'RCPT',
      'DATA',
      'DATA',
      'QUIT',
    ])
    expect(script.commands).toContain('MAIL FROM:<info@example.com>')
    expect(script.commands).toContain('RCPT TO:<office@example.com>')
    expect(result.accepted).toEqual(['office@example.com'])
    expect(result.response).toContain('250')
  })

  it('uses a secure connection from the start on port 465', async () => {
    const { script, connect } = fakeServer()
    await sendSmtp({ ...settings, port: 465, secure: true }, message, connect)
    expect(script.secureTransport).toBe('on')
    expect(script.startTlsCalled).toBe(false)
    expect(script.commands[0]).toMatch(/^EHLO /)
    expect(script.commands[1]).toMatch(/^AUTH PLAIN /)
  })

  it('signs in with AUTH LOGIN when that is all the server offers', async () => {
    const { script, connect } = fakeServer({ auth: 'LOGIN' })
    await sendSmtp(settings, message, connect)
    expect(script.commands).toContain('AUTH LOGIN')
  })

  it('never sends the password without encryption', async () => {
    const { script, connect } = fakeServer({ offerStartTls: false })
    await expect(sendSmtp(settings, message, connect)).rejects.toThrow(/STARTTLS/)
    expect(script.commands.some((c) => c.startsWith('AUTH'))).toBe(false)
  })

  it('reports a wrong password and a refused recipient', async () => {
    const wrong = fakeServer()
    await expect(sendSmtp({ ...settings, pass: 'nope' }, message, wrong.connect)).rejects.toThrow(
      /refused the user name or password.*535/,
    )
    const refused = fakeServer({ rejectRcpt: true })
    await expect(sendSmtp(settings, message, refused.connect)).rejects.toThrow(/550/)
  })

  it('doubles leading dots and encodes the body and Chinese headers', async () => {
    const { script, connect } = fakeServer()
    await sendSmtp(settings, message, connect)
    const data = script.commands.find((c) => c.startsWith('DATA:'))!.slice(5)
    expect(data).toContain(`Subject: ${encodeHeaderText(message.subject)}`)
    expect(data).toContain('From: "MLD Website" <info@example.com>')
    expect(data).toMatch(/Reply-To: =\?UTF-8\?B\?[^?]+\?= <visitor@example\.org>/)
    const body = data
      .split('\r\n\r\n')[1]
      .replace(/\r\n\.\r\n$/, '')
      .replace(/\r\n/g, '')
    expect(decode(body)).toBe(message.html)
  })
})

describe('message building', () => {
  it('base64-encodes UTF-8 like Node does', () => {
    for (const s of ['', 'a', 'ab', 'abc', '电信 项目', '\u0000user\u0000pass'])
      expect(base64(s)).toBe(Buffer.from(s, 'utf8').toString('base64'))
  })

  it('removes line breaks from headers, so a visitor cannot add headers', () => {
    const msg = buildMessage({ ...message, subject: 'Hi\r\nBcc: victim@example.com' })
    expect(msg).not.toMatch(/\r\nBcc:/)
    expect(msg).toContain('Subject: Hi Bcc: victim@example.com')
  })

  it('splits long Chinese subjects into encoded words of at most 75 characters', () => {
    const subject = '网站咨询：'.repeat(20)
    const encoded = encodeHeaderText(subject)
    for (const word of encoded.split('\r\n ')) expect(word.length).toBeLessThanOrEqual(75)
    const decoded = encoded
      .split('\r\n ')
      .map((w) => decode(w.slice(10, -2)))
      .join('')
    expect(decoded).toBe(subject)
  })

  it('rejects malformed addresses', () => {
    expect(() =>
      buildMessage({ ...message, to: [{ address: 'a@b.com>\r\nRCPT TO:<x@y.com' }] }),
    ).toThrow()
  })

  it('reads addresses in the forms Payload passes them', () => {
    expect(parseMailboxes('"MLD Website" <info@example.com>')).toEqual([
      { address: 'info@example.com', name: 'MLD Website' },
    ])
    expect(parseMailboxes(['a@example.com', { address: 'b@example.com', name: 'B' }])).toEqual([
      { address: 'a@example.com' },
      { address: 'b@example.com', name: 'B' },
    ])
    expect(parseMailboxes('"Smith, J" <j@example.com>, k@example.com')).toEqual([
      { address: 'j@example.com', name: 'Smith, J' },
      { address: 'k@example.com' },
    ])
    expect(parseMailboxes(undefined)).toEqual([])
  })
})
