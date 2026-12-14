export interface ErrorMessage {
  status?: number;
  summary: string;
  message: string;
}

/**
 * Turn whatever was thrown into a status + message that is safe to show.
 * Unexpected errors never leak their message or stack outside development.
 */
export interface HttpError {
  status: number;
  statusText?: string;
  data?: unknown;
}

function isHttpError(error: unknown): error is HttpError {
  return (
    !!error &&
    typeof error === 'object' &&
    typeof (error as HttpError).status === 'number'
  );
}

export function getErrorMessage(
  error: unknown,
  isDev = process.env.NODE_ENV === 'development'
): ErrorMessage {
  if (isHttpError(error)) {
    switch (error.status) {
      case 404:
        return {
          status: 404,
          summary: 'This page is not here',
          message:
            'The link may be old or mistyped. The pixels are still here, though: push them around, then head home.',
        };
      case 405:
        return {
          status: 405,
          summary: 'That request is not allowed',
          message: typeof error.data === 'string' ? error.data : 'Method not allowed.',
        };
      default:
        return {
          status: error.status,
          summary: 'Something went wrong',
          message: error.statusText || 'Something went wrong.',
        };
    }
  }

  return {
    summary: 'Something went wrong',
    message:
      isDev && error instanceof Error
        ? error.message
        : 'Something went wrong on our side. Please try again in a moment.',
  };
}
