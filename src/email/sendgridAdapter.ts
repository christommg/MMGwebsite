import sgMail from '@sendgrid/mail'
import type { EmailAdapter, SendEmailOptions } from 'payload'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Addr = SendEmailOptions['to'] | any

/** Turns nodemailer-style addresses ("a@b.com", {name,address}, or arrays) into SendGrid's form. */
const toList = (v: Addr): { email: string; name?: string }[] => {
  if (!v) return []
  const arr: any[] = Array.isArray(v) ? v.flat() : [v]
  return arr.flatMap((a: any) =>
    typeof a === 'string'
      ? a.split(',').map((s) => s.trim()).filter(Boolean).map((email) => ({ email }))
      : [{ email: a.address, name: a.name || undefined }],
  )
}

/** Payload email adapter that sends through SendGrid's API (@sendgrid/mail). */
export const sendgridAdapter =
  ({ apiKey, defaultFromAddress, defaultFromName }: { apiKey: string; defaultFromAddress: string; defaultFromName: string }): EmailAdapter =>
  () => {
    sgMail.setApiKey(apiKey)
    return {
      name: 'sendgrid',
      defaultFromAddress,
      defaultFromName,
      sendEmail: async (message) => {
        const from = message.from ? toList(message.from as Addr)[0] : { email: defaultFromAddress, name: defaultFromName }
        const [res] = await sgMail.send({
          from,
          to: toList(message.to),
          cc: toList(message.cc),
          bcc: toList(message.bcc),
          replyTo: message.replyTo ? toList(message.replyTo as Addr)[0] : undefined,
          subject: String(message.subject || ''),
          html: message.html ? String(message.html) : undefined,
          text: message.text ? String(message.text) : undefined,
        } as sgMail.MailDataRequired)
        return { statusCode: res.statusCode, messageId: res.headers['x-message-id'] }
      },
    }
  }
