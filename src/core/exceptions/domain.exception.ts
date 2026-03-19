/**
 * DomainException — base class for business-logic errors.
 *
 * Throw this (or subclasses) from domain handlers and services.
 * The GlobalExceptionFilter maps it to a clean JSON response.
 */
export class DomainException extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string = 'DOMAIN_ERROR', statusCode: number = 400) {
    super(message);
    this.name = 'DomainException';
    this.code = code;
    this.statusCode = statusCode;
  }
}
