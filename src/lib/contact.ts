import { z } from 'zod';
import { config } from '~/config';

export const MAX_EMAIL_LENGTH = 512;
export const MAX_MESSAGE_LENGTH = 4096;

export const contactMessages = {
  emailInvalid: 'Please enter a valid email address.',
  emailTooLong: `Email address must be shorter than ${MAX_EMAIL_LENGTH} characters.`,
  messageEmpty: 'Please enter a message.',
  messageTooLong: `Message must be shorter than ${MAX_MESSAGE_LENGTH} characters.`,
  notLive: `Messaging isn’t live yet. Please email us at ${config.email} for now.`,
} as const;

export const contactSchema = z.object({
  email: z
    .string()
    .trim()
    .max(MAX_EMAIL_LENGTH, contactMessages.emailTooLong)
    .pipe(z.email(contactMessages.emailInvalid)),
  message: z
    .string()
    .trim()
    .min(1, contactMessages.messageEmpty)
    .max(MAX_MESSAGE_LENGTH, contactMessages.messageTooLong),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export type ContactResult =
  | { kind: 'bot' }
  | { kind: 'invalid'; errors: ContactFieldErrors }
  | { kind: 'valid'; data: ContactInput };

/**
 * Validate a submitted contact form. A filled honeypot (`name`) marks a bot.
 */
export function parseContactForm(formData: FormData): ContactResult {
  const honeypot = formData.get('name');
  if (typeof honeypot === 'string' && honeypot.length > 0) {
    return { kind: 'bot' };
  }

  const result = contactSchema.safeParse({
    email: String(formData.get('email') ?? ''),
    message: String(formData.get('message') ?? ''),
  });

  if (result.success) {
    return { kind: 'valid', data: result.data };
  }

  const errors: ContactFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if ((field === 'email' || field === 'message') && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { kind: 'invalid', errors };
}

export interface SendResult {
  sent: boolean;
}

/**
 * Deliver a contact message. Email delivery is intentionally not connected yet:
 * this returns `{ sent: false }` so the form tells visitors to email directly.
 * Wire up an email provider here later (for example Resend, with its API key
 * stored as a Vercel environment variable), plus rate limiting.
 */
export async function sendContactMessage(_input: ContactInput): Promise<SendResult> {
  return { sent: false };
}
