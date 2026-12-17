import type { EmailAdapter, SendEmailOptions } from 'payload'

import { parseMailboxes, sendSmtp, type SmtpConnect, type SmtpSettings } from './smtp'

type Options = SmtpSettings & { defaultFromAddress: string; defaultFromName: string }

/**
 * Payload email adapter for Cloudflare Workers, sending through the SMTP client in smtp.ts.
 * Used in place of @payloadcms/email-nodemailer inside the Worker (see payload.config.ts).
 */
export const workerSmtpAdapter =
  ({ defaultFromAddress, defaultFromName, ...settings }: Options): EmailAdapter =>
  () => ({
    name: 'worker-smtp',
    defaultFromAddress,
    defaultFromName,
    sendEmail: async (message: SendEmailOptions) => {
      // Provided by the Workers runtime. Left out of the Next.js bundle and resolved when the
      // Worker is deployed, as pg-cloudflare does for the database connection.
      const { connect } = (await import(
        /* webpackIgnore: true */ /* turbopackIgnore: true */ 'cloudflare:sockets' as string
      )) as { connect: SmtpConnect }
      const [from] = parseMailboxes(message.from)
      return sendSmtp(
        settings,
        {
          from: from || { address: defaultFromAddress, name: defaultFromName },
          to: parseMailboxes(message.to),
          cc: parseMailboxes(message.cc),
          bcc: parseMailboxes(message.bcc),
          replyTo: parseMailboxes(message.replyTo),
          subject: typeof message.subject === 'string' ? message.subject : '',
          html: typeof message.html === 'string' ? message.html : undefined,
          text: typeof message.text === 'string' ? message.text : undefined,
        },
        connect,
      )
    },
  })
