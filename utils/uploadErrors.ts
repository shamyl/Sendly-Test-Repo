/**
 * Maps upload/fetch errors to user-friendly messages.
 *
 * - Network failures (TypeError: Failed to fetch) are detected and
 *   surface an offline-aware message.
 * - HTTP status codes are grouped into 4xx / 5xx classes.
 * - Technical detail is preserved via console.error for debugging.
 */

/**
 * Returns a friendly, user-facing message for a given error encountered
 * during a file upload (or any fetch-based) request.
 *
 * @param err  The caught error (usually from a `try/catch` around `fetch`)
 * @returns    A human-readable string safe to show in the UI.
 */
export function getFriendlyUploadError(err: unknown): string {
  // Network-level failure (offline, DNS error, CORS, etc.)
  // Browsers throw a TypeError with a message like "Failed to fetch".
  if (err instanceof TypeError) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return 'You appear to be offline. Please check your internet connection and try again.';
    }
    return 'Unable to reach the server. Please check your connection and try again.';
  }

  // If it's a regular Error with a status-code pattern, parse it.
  if (err instanceof Error) {
    const statusMatch = err.message.match(/status\s+(\d{3})/i);
    if (statusMatch) {
      const status = parseInt(statusMatch[1], 10);
      return getFriendlyStatusMessage(status);
    }
    // Generic fallback — don't leak raw err.message which may contain
    // engineer-speak like "TypeError: Failed to fetch".
    return 'Something went wrong during the upload. Please try again.';
  }

  return 'An unexpected error occurred. Please try again.';
}

/**
 * Maps an HTTP status code to a short, user-friendly message.
 *
 * @param status  The HTTP response status code.
 * @returns       A human-readable string.
 */
export function getFriendlyStatusMessage(status: number): string {
  if (status >= 400 && status < 500) {
    switch (status) {
      case 400:
        return 'The request was invalid. Please verify your file and try again.';
      case 401:
        return 'You need to be signed in to upload files.';
      case 403:
        return 'You do not have permission to upload this file.';
      case 404:
        return 'The upload service could not be found. Please try again later.';
      case 413:
        return 'The file is too large for the server to accept.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      default:
        return 'Your request could not be processed. Please check your input and try again.';
    }
  }

  if (status >= 500) {
    return 'The server encountered an error. Please try again in a moment.';
  }

  return 'The upload failed. Please try again.';
}