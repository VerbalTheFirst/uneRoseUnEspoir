/**
 * Server side shared by the site forms: JSON parsing, honeypot, consent and
 * email validation, then sending. No storage: the email is the only record.
 */
import type { APIRoute } from 'astro';
import { sendMail, type Mail } from './mail';
import { honeypotField } from './form-options';
import { site } from '../data/site';

export interface FormData {
  /** Trimmed single-line or multi-line text. */
  text: (key: string, maxLength?: number) => string;
  /** Value restricted to a list, the first item being the default. */
  choice: (key: string, allowed: string[]) => string;
  /** Checked values of a checkbox group, restricted to a list. */
  checked: (key: string, allowed: string[]) => string[];
}

const json = (body: object, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const sendFailed = () => {
  const fallback = site.contact.email
    ? ` Vous pouvez aussi écrire à ${site.contact.email}.`
    : ' Réessayez dans quelques minutes.';
  return `L’envoi a échoué : votre demande n’a pas été transmise.${fallback}`;
};

/**
 * @param toMail builds the email from the form, or returns null when a required
 * field is missing. The visitor's address is read from the `email` field.
 */
export function formEndpoint(
  toMail: (form: FormData) => Omit<Mail, 'replyTo'> | null,
): APIRoute {
  return async ({ request }) => {
    let data: Record<string, unknown>;
    try {
      data = await request.json();
      if (!data || typeof data !== 'object') throw new Error('not an object');
    } catch {
      return json({ error: 'Requête invalide.' }, 400);
    }

    const text = (key: string, maxLength = 200) => {
      const value = data[key];
      return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
    };
    const form: FormData = {
      text,
      choice: (key, allowed) =>
        allowed.includes(text(key)) ? text(key) : allowed[0],
      checked: (key, allowed) => {
        const values = [data[key]].flat();
        return allowed.filter((item) => values.includes(item));
      },
    };

    // Hidden field: only bots fill it. Answer with an error, never a fake success
    if (text(honeypotField)) {
      console.warn('Form rejected: honeypot filled');
      return json({ error: sendFailed() }, 400);
    }

    const mail = toMail(form);
    const email = text('email');
    if (!mail || !email) {
      return json({ error: 'Merci de remplir les champs obligatoires.' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'L’adresse e-mail n’est pas valide.' }, 400);
    }
    if (data.consent !== true) {
      return json(
        { error: 'Merci d’accepter l’utilisation de vos données.' },
        400,
      );
    }

    const sent = await sendMail({ ...mail, replyTo: email });
    return sent
      ? json({ success: true }, 200)
      : json({ error: sendFailed() }, 502);
  };
}
