'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Button } from '~/components/button';
import { Footer } from '~/components/footer';
import { Icon } from '~/components/icon';
import { Input } from '~/components/input';
import { config } from '~/config';
import { useFormInput } from '~/hooks';
import { MAX_EMAIL_LENGTH, MAX_MESSAGE_LENGTH } from '~/lib/contact';
import { WorldDriver } from '~/three/world/world-driver';
import { type ContactState, submitContact } from './actions';
import styles from './contact.module.css';

// COPY: owner to review
const copy = {
  title: 'Start a project',
  subtitle:
    'Tell us what you want built, or ask about one of our products. We read every message.',
  sent: 'Message sent',
  sentBody: 'Thanks for reaching out. We will reply to the email you gave us.',
};

/**
 * The contact page. The form sits beside the Pixel Orb; when a message is sent
 * the orb becomes the beacon (its chapter's stage changes and the world morphs).
 */
export function Contact() {
  const email = useFormInput('');
  const message = useFormInput('');
  const chapter = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [state, formAction, sending] = useActionState<ContactState, FormData>(
    submitContact,
    {
      status: 'idle',
    }
  );
  const success = state.status === 'success';
  const errors = state.status === 'error' ? state.errors : undefined;

  // The values each field held when the server last answered. A field's server
  // error only applies while its value is unchanged; editing the field clears it.
  const [answered, setAnswered] = useState({
    state,
    email: email.value,
    message: message.value,
  });
  if (answered.state !== state) {
    setAnswered({ state, email: email.value, message: message.value });
  }
  const serverError = (field: 'email' | 'message') =>
    answered[field] === (field === 'email' ? email.value : message.value)
      ? errors?.[field]
      : undefined;

  useEffect(() => {
    if (!success) return;
    chapter.current?.setAttribute('data-stage', 'beacon');
    heading.current?.focus();
  }, [success]);

  return (
    <div id="contact-page" className={styles.page}>
      <WorldDriver rootId="contact-page" />
      <section
        ref={chapter}
        className={styles.chapter}
        data-chapter
        data-stage="orb"
        data-side={1}
        aria-labelledby="contact-title"
      >
        <div className={styles.panel}>
          {!success ? (
            <form className={styles.form} action={formAction} noValidate={false}>
              <h1 id="contact-title" className={styles.title}>
                {copy.title}
              </h1>
              <p className={styles.subtitle}>{copy.subtitle}</p>
              {/* Honeypot: hidden from people, filled in by bots */}
              <div className={styles.honeypot} aria-hidden>
                <Input label="Name" name="name" maxLength={MAX_EMAIL_LENGTH} />
              </div>
              <Input
                required
                autoComplete="email"
                label="Your email"
                type="email"
                name="email"
                maxLength={MAX_EMAIL_LENGTH}
                {...email}
                error={email.error ?? serverError('email')}
              />
              <Input
                required
                multiline
                autoComplete="off"
                label="About your project"
                name="message"
                maxLength={MAX_MESSAGE_LENGTH}
                {...message}
                error={message.error ?? serverError('message')}
              />
              {errors?.form && (
                <p className={styles.formError} role="alert">
                  <Icon icon="error" size={20} />
                  {errors.form}
                </p>
              )}
              <Button
                className={styles.submit}
                disabled={sending}
                loading={sending}
                loadingText="Sending"
                iconEnd="send"
                type="submit"
              >
                Send message
              </Button>
              <p className={styles.alt}>
                Or email <a href={`mailto:${config.email}`}>{config.email}</a>
              </p>
            </form>
          ) : (
            <div className={styles.sent} aria-live="polite">
              <h1 id="contact-title" ref={heading} tabIndex={-1} className={styles.title}>
                {copy.sent}
              </h1>
              <p className={styles.subtitle}>{copy.sentBody}</p>
              <Button href="/" secondary iconEnd="arrow-right">
                Back to home
              </Button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
