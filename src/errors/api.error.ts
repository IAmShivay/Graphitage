import { COMMON_CLIENT_ERRORS } from './messages';

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly requestId?: string;
  public readonly details?: unknown;

  constructor(
    message: string = COMMON_CLIENT_ERRORS.UNEXPECTED_ERROR,
    statusCode = 500,
    requestId?: string,
    details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.requestId = requestId;
    this.details = details;
  }
}

export class NetworkError extends ApiClientError {
  constructor(message: string = COMMON_CLIENT_ERRORS.NETWORK_DISCONNECTED, requestId?: string) {
    super(message, 0, requestId);
  }
}

export class AuthError extends ApiClientError {
  constructor(message: string = COMMON_CLIENT_ERRORS.UNAUTHORIZED, requestId?: string) {
    super(message, 401, requestId);
  }
}

export class ForbiddenError extends ApiClientError {
  constructor(message: string = COMMON_CLIENT_ERRORS.FORBIDDEN, requestId?: string) {
    super(message, 403, requestId);
  }
}

export class NotFoundClientError extends ApiClientError {
  constructor(message: string = COMMON_CLIENT_ERRORS.NOT_FOUND, requestId?: string) {
    super(message, 404, requestId);
  }
}
