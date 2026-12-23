export const COMMON_CLIENT_ERRORS = {
  NETWORK_DISCONNECTED: 'Unable to reach the server. Please check your network connection.',
  UNAUTHORIZED: 'You must be logged in to access this content.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  FORBIDDEN: 'You do not have sufficient permissions to view this resource.',
  NOT_FOUND: 'The requested resource could not be found.',
  VALIDATION_ERROR: 'Please check your inputs and try again.',
  SERVER_ERROR: 'A server error occurred. Our team is investigating.',
  UNEXPECTED_ERROR: 'An unexpected error occurred. Please try again.',
} as const;
