import { describe, expect, test } from 'bun:test';
import {
  contactMessages,
  MAX_EMAIL_LENGTH,
  MAX_MESSAGE_LENGTH,
  parseContactForm,
  sendContactMessage,
} from './contact';

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe('parseContactForm', () => {
  test('a filled honeypot is treated as a bot, even with valid fields', () => {
    expect(parseContactForm(form({ name: 'x', email: 'a@b.co', message: 'hi' }))).toEqual(
      {
        kind: 'bot',
      }
    );
  });

  test('an empty honeypot is ignored', () => {
    expect(
      parseContactForm(form({ name: '', email: 'a@b.co', message: 'hi' })).kind
    ).toBe('valid');
  });

  test('valid input is trimmed and returned', () => {
    expect(
      parseContactForm(
        form({ email: '  someone@example.com ', message: '  Hello there \n' })
      )
    ).toEqual({
      kind: 'valid',
      data: { email: 'someone@example.com', message: 'Hello there' },
    });
  });

  test('missing fields give both errors', () => {
    expect(parseContactForm(new FormData())).toEqual({
      kind: 'invalid',
      errors: {
        email: contactMessages.emailInvalid,
        message: contactMessages.messageEmpty,
      },
    });
  });

  test.each([
    'plainaddress',
    '@missing-local.com',
    'missing-at.example.com',
    'a@b',
    'two@@example.com',
    'space in@example.com',
  ])('rejects invalid email %p', email => {
    expect(parseContactForm(form({ email, message: 'hi' }))).toEqual({
      kind: 'invalid',
      errors: { email: contactMessages.emailInvalid },
    });
  });

  test('a whitespace-only message is empty', () => {
    expect(parseContactForm(form({ email: 'a@b.co', message: ' \n\t ' }))).toEqual({
      kind: 'invalid',
      errors: { message: contactMessages.messageEmpty },
    });
  });

  test('email at the length limit is checked for format, one over is too long', () => {
    const local = 'a'.repeat(MAX_EMAIL_LENGTH - '@example.com'.length);
    const atLimit = `${local}@example.com`;
    expect(atLimit.length).toBe(MAX_EMAIL_LENGTH);
    const atLimitResult = parseContactForm(form({ email: atLimit, message: 'hi' }));
    // Local part over 64 chars is not a valid address, but it is not "too long" for us
    expect(atLimitResult).not.toEqual(
      expect.objectContaining({ errors: { email: contactMessages.emailTooLong } })
    );

    expect(parseContactForm(form({ email: `a${atLimit}`, message: 'hi' }))).toEqual({
      kind: 'invalid',
      errors: { email: contactMessages.emailTooLong },
    });
  });

  test('message at the length limit passes, one over fails', () => {
    const atLimit = 'm'.repeat(MAX_MESSAGE_LENGTH);
    expect(parseContactForm(form({ email: 'a@b.co', message: atLimit })).kind).toBe(
      'valid'
    );
    expect(parseContactForm(form({ email: 'a@b.co', message: `${atLimit}m` }))).toEqual({
      kind: 'invalid',
      errors: { message: contactMessages.messageTooLong },
    });
  });

  test('reports only the first error per field', () => {
    const result = parseContactForm(
      form({ email: 'x'.repeat(MAX_EMAIL_LENGTH + 1), message: '' })
    );
    expect(result).toEqual({
      kind: 'invalid',
      errors: {
        email: contactMessages.emailTooLong,
        message: contactMessages.messageEmpty,
      },
    });
  });
});

describe('sendContactMessage', () => {
  test('is disconnected: never reports a message as sent', async () => {
    expect(await sendContactMessage({ email: 'a@b.co', message: 'hi' })).toEqual({
      sent: false,
    });
  });
});
