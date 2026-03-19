import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

/**
 * UUID utility functions.
 */

/** Generate a new UUID v4. */
export function generateUuid(): string {
  return uuidv4();
}

/** Validate if a string is a valid UUID. */
export function isValidUuid(id: string): boolean {
  return uuidValidate(id);
}
