import { UserEntity } from '../entities/user.entity';

/**
 * IAuthRepository — domain-layer interface for user persistence.
 *
 * The concrete implementation lives in data/auth.repository.ts
 * and is injected via DI using the AUTH_REPOSITORY symbol.
 */
export interface IAuthRepository {
  /** Find a user by their unique ID. */
  findById(id: string): Promise<UserEntity | null>;

  /** Find a user by their email address. */
  findByEmail(email: string): Promise<UserEntity | null>;

  /** Create a new user record. */
  create(entity: UserEntity): Promise<UserEntity>;

  /** Update an existing user record. */
  update(entity: UserEntity): Promise<UserEntity>;

  /** Delete a user by ID. */
  delete(id: string): Promise<void>;
}
