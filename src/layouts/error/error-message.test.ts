import { describe, expect, test } from 'bun:test';
import { getErrorMessage } from './error-message';

describe('getErrorMessage', () => {
  test('404', () => {
    expect(getErrorMessage({ status: 404 }, false)).toMatchObject({
      status: 404,
      summary: 'This page is not here',
    });
  });

  test('405 uses string data, otherwise a default', () => {
    expect(getErrorMessage({ status: 405, data: 'POST only' }, false).message).toBe(
      'POST only'
    );
    expect(getErrorMessage({ status: 405, data: { x: 1 } }, false).message).toBe(
      'Method not allowed.'
    );
  });

  test('other statuses use statusText or a generic message', () => {
    expect(getErrorMessage({ status: 503, statusText: 'Down' }, false)).toEqual({
      status: 503,
      summary: 'Something went wrong',
      message: 'Down',
    });
    expect(getErrorMessage({ status: 500 }, false).message).toBe('Something went wrong.');
  });

  test('thrown errors never leak their message outside development', () => {
    const error = new Error('db password is hunter2');
    expect(getErrorMessage(error, false).message).not.toContain('hunter2');
    expect(getErrorMessage(error, true).message).toBe('db password is hunter2');
  });

  test.each([null, undefined, 'boom', 42, { status: '404' }])(
    'unknown value %p is generic',
    value => {
      expect(getErrorMessage(value, false)).toEqual({
        summary: 'Something went wrong',
        message: 'Something went wrong on our side. Please try again in a moment.',
      });
    }
  );
});
