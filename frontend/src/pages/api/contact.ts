// SSR endpoint — handles POST from the contact form
export const prerender = false;

import type { APIRoute } from 'astro';
import { Resend } from 'resend';
import { contactSubjects } from '../../lib/contact';

const json = (body: object, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.json();
    const read = (key: string, maxLength = 200) =>
      typeof data?.[key] === 'string'
        ? data[key].trim().slice(0, maxLength)
        : '';

    const name = read('name');
    const firstName = read('firstName');
    const email = read('email');
    const phone = read('phone');
    const message = read('message', 5000);
    const subject = contactSubjects.includes(read('subject'))
      ? read('subject')
      : contactSubjects[0];

    // Validation
    if (!name || !firstName || !email || !message) {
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

    const fields = [
      ['Objet', subject],
      ['Nom', name],
      ['Prénom', firstName],
      ['E-mail', email],
      ['Téléphone', phone || '—'],
    ];

    // Send email via Resend
    const resendApiKey = import.meta.env.RESEND_API_KEY;
    const contactTo = import.meta.env.CONTACT_EMAIL || 'delivered@resend.dev';

    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      const result = await resend.emails.send({
        from: 'Une Rose Un Espoir <onboarding@resend.dev>',
        to: [contactTo],
        replyTo: email,
        subject: `[Contact · ${subject}] Message de ${firstName} ${name}`,
        html: `
          <h2>Nouveau message depuis le site</h2>
          ${fields
            .map(
              ([label, value]) =>
                `<p><strong>${label} :</strong> ${escapeHtml(value)}</p>`,
            )
            .join('')}
          <p><strong>Message :</strong></p>
          <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
        `,
      });

      if (result.error) {
        console.error('❌ Resend error:', JSON.stringify(result.error));
        return json({ error: `Erreur email: ${result.error.message}` }, 502);
      }
      console.log('✅ Email envoyé via Resend, id:', result.data?.id);
    } else {
      // Simulation: log the message, since no email will carry it
      console.log('⚠️ RESEND_API_KEY non configurée — email non envoyé');
      console.log(Object.fromEntries(fields), message);
    }

    return json({ success: true }, 200);
  } catch (error) {
    console.error('❌ Erreur envoi contact :', error);
    return json({ error: 'Erreur serveur. Réessayez plus tard.' }, 500);
  }
};
