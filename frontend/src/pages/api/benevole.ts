// SSR endpoint — handles POST from the volunteer form
export const prerender = false;

import { formEndpoint } from '../../lib/form-endpoint';
import { volunteerAvailability, volunteerTasks } from '../../lib/form-options';

export const POST = formEndpoint((form) => {
  const name = form.text('name');
  if (!name) return null;

  return {
    subject: `[Bénévole] ${name}`,
    fields: [
      ['Prénom et nom', name],
      ['E-mail', form.text('email')],
      ['Téléphone', form.text('phone')],
      ['Commune', form.text('town')],
      ['Souhaite aider pour', form.checked('tasks', volunteerTasks).join(', ')],
      ['Disponibilités', form.choice('availability', volunteerAvailability)],
    ],
    message: form.text('message', 5000),
  };
});
