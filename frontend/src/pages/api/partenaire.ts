// SSR endpoint — handles POST from the partner form
export const prerender = false;

import { formEndpoint } from '../../lib/form-endpoint';
import { partnerLevels } from '../../lib/form-options';

export const POST = formEndpoint((form) => {
  const organization = form.text('organization');
  const name = form.text('name');
  if (!organization || !name) return null;

  return {
    subject: `[Partenaire] ${name} (${organization})`,
    fields: [
      ['Entreprise, commerce ou commune', organization],
      ['Nom du contact', name],
      ['E-mail', form.text('email')],
      ['Téléphone', form.text('phone')],
      ['Niveau envisagé', form.choice('level', partnerLevels)],
    ],
    message: form.text('message', 5000),
  };
});
