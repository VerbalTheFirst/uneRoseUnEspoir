/**
 * The only module that talks to the mail provider. Switching to another Resend
 * account or to SMTP happens here: pages and endpoints do not change.
 *
 * Key, sender and recipient come from environment variables only. They are read
 * at runtime (never inlined in the build) and never written to the logs.
 */
import { getSecret } from 'astro:env/server';
import { Resend } from 'resend';

export interface Mail {
  subject: string;
  /** Address typed by the visitor: "reply" goes straight to them. */
  replyTo: string;
  /** Label and value pairs, rendered as escaped text. */
  fields: [label: string, value: string][];
  message?: string;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Provider messages may quote email addresses: strip them before logging. */
const redact = (text: string) =>
  text.replace(/[^\s<>()'"]+@[^\s<>()'"]+/g, '[email]');

function renderHtml({ fields, message }: Mail) {
  const rows = fields
    .map(
      ([label, value]) =>
        `<p><strong>${escapeHtml(label)} :</strong> ${escapeHtml(value || '—')}</p>`,
    )
    .join('');
  const body = message
    ? `<p><strong>Message :</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`
    : '';
  return `<h2>Nouvelle demande depuis le site</h2>${rows}${body}`;
}

/** Returns true only when the provider accepted the email. Never throws. */
export async function sendMail(mail: Mail): Promise<boolean> {
  const config = {
    RESEND_API_KEY: getSecret('RESEND_API_KEY'),
    MAIL_FROM: getSecret('MAIL_FROM'),
    CONTACT_EMAIL: getSecret('CONTACT_EMAIL'),
  };
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) {
    console.error(`Email not sent, missing variables: ${missing.join(', ')}`);
    return false;
  }

  try {
    const resend = new Resend(config.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: config.MAIL_FROM!,
      to: [config.CONTACT_EMAIL!],
      replyTo: mail.replyTo,
      subject: mail.subject.replace(/[\r\n]+/g, ' '),
      html: renderHtml(mail),
    });
    if (error || !data?.id) {
      console.error(
        `Email refused by the provider: ${error?.name ?? 'no id'} ${redact(error?.message ?? '')}`,
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      `Email sending failed: ${error instanceof Error ? error.name : 'unknown error'}`,
    );
    return false;
  }
}
