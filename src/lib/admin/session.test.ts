import { describe, expect, test } from 'bun:test';
import { adminConfig, DEV_ADMIN_EMAIL, DEV_ADMIN_PASSWORD } from './config';
import {
  createSessionToken,
  readSessionToken,
  SESSION_MAX_AGE_SECONDS,
  safeEqual,
} from './session';

const SECRET = 'test-secret';
const EMAIL = 'sohaib@admin.com';
const NOW = 1_800_000_000_000;

describe('session tokens', () => {
  test('a fresh token reads back to its email', () => {
    const token = createSessionToken(EMAIL, SECRET, NOW);
    expect(readSessionToken(token, SECRET, EMAIL, NOW + 1000)).toBe(EMAIL);
  });

  test('a missing or malformed token is rejected', () => {
    expect(readSessionToken(undefined, SECRET, EMAIL, NOW)).toBeNull();
    expect(readSessionToken('', SECRET, EMAIL, NOW)).toBeNull();
    expect(readSessionToken('no-dot-here', SECRET, EMAIL, NOW)).toBeNull();
    expect(readSessionToken('.onlysignature', SECRET, EMAIL, NOW)).toBeNull();
  });

  test('a token signed with another secret is rejected', () => {
    const token = createSessionToken(EMAIL, 'other-secret', NOW);
    expect(readSessionToken(token, SECRET, EMAIL, NOW)).toBeNull();
  });

  test('a tampered payload is rejected', () => {
    const token = createSessionToken(EMAIL, SECRET, NOW);
    const [, signature] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ sub: EMAIL, exp: NOW + 1e12 })).toString(
      'base64url'
    );
    expect(readSessionToken(`${forged}.${signature}`, SECRET, EMAIL, NOW)).toBeNull();
  });

  test('an expired token is rejected', () => {
    const token = createSessionToken(EMAIL, SECRET, NOW);
    const justAfterExpiry = NOW + SESSION_MAX_AGE_SECONDS * 1000 + 1;
    expect(readSessionToken(token, SECRET, EMAIL, justAfterExpiry)).toBeNull();
  });

  test('a token for a different email is rejected once the login changes', () => {
    const token = createSessionToken('someone@else.test', SECRET, NOW);
    expect(readSessionToken(token, SECRET, EMAIL, NOW)).toBeNull();
  });

  test('safeEqual compares exact strings only', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });
});

describe('adminConfig', () => {
  test('uses the development login outside production when nothing is set', () => {
    const config = adminConfig({ NODE_ENV: 'development' });
    expect(config.configured).toBe(true);
    expect(config.source).toBe('development-default');
    expect(config.email).toBe(DEV_ADMIN_EMAIL);
    expect(config.password).toBe(DEV_ADMIN_PASSWORD);
  });

  test('switches the login off in production when the environment is incomplete', () => {
    const config = adminConfig({ NODE_ENV: 'production', ADMIN_EMAIL: 'a@b.test' });
    expect(config.configured).toBe(false);
    expect(config.source).toBe('missing');
  });

  test('uses the environment in production when all three values are set', () => {
    const config = adminConfig({
      NODE_ENV: 'production',
      ADMIN_EMAIL: 'Boss@Example.test',
      ADMIN_PASSWORD: 'long-random-password',
      ADMIN_SESSION_SECRET: 'long-random-secret',
    });
    expect(config).toEqual({
      configured: true,
      email: 'boss@example.test',
      password: 'long-random-password',
      secret: 'long-random-secret',
      source: 'environment',
    });
  });
});
