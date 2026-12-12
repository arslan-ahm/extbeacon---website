'use server';

import {
  type ContactFieldErrors,
  contactMessages,
  parseContactForm,
  sendContactMessage,
} from '~/lib/contact';

export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; errors: ContactFieldErrors & { form?: string } };

export async function submitContact(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const result = parseContactForm(formData);

  // Quietly accept submissions that trip the honeypot
  if (result.kind === 'bot') return { status: 'success' };

  if (result.kind === 'invalid') {
    return { status: 'error', errors: result.errors };
  }

  const { sent } = await sendContactMessage(result.data);
  if (!sent) {
    return { status: 'error', errors: { form: contactMessages.notLive } };
  }

  return { status: 'success' };
}
