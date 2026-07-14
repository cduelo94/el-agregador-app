import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)
export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'dossier@elagregador.es'

export interface SendDigestOptions {
  to: string
  date: string       // "viernes, 22 de mayo de 2026"
  htmlContent: string
  format: 'html' | 'simplified' | 'plain'
}

export async function sendDigestEmail({ to, date, htmlContent, format }: SendDigestOptions) {
  const subject = `Prensa del día — ${date}`

  if (format === 'plain') {
    // Strip HTML for plain text version
    const plainText = htmlContent
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      text: plainText,
    })
  }

  return resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject,
    html: htmlContent,
  })
}
