// SSR endpoint — handles POST from the contact form
export const prerender = false;

import { formEndpoint } from '../../lib/form-endpoint';
import { contactSubjects } from '../../lib/form-options';

export const POST = formEndpoint((form) => {
  const name = form.text('name');
  const firstName = form.text('firstName');
  const message = form.text('message', 5000);
  if (!name || !firstName || !message) return null;

  const subject = form.choice('subject', contactSubjects);
  return {
    subject: `[Contact · ${subject}] ${firstName} ${name}`,
    fields: [
      ['Objet', subject],
      ['Nom', name],
      ['Prénom', firstName],
      ['E-mail', form.text('email')],
      ['Téléphone', form.text('phone')],
    ],
    message,
  };
});
