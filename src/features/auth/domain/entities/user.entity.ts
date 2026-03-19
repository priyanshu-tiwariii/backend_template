import { v4 as uuidv4 } from 'uuid';

/**
 * UserEntity — represents a user in the domain layer.
 *
 * This entity is NOT tied to any specific database schema.
 * The UserMapper in the data layer handles the conversion.
 */
export class UserEntity {
  id!: string;
  tenantId!: string;
  email!: string;
  passwordHash!: string;
  salt!: string;
  firstName!: string;
  lastName!: string;
  role!: string;
  isActive!: boolean;
  createdAt!: Date;
  updatedAt!: Date;

  static create(params: {
    email: string;
    passwordHash: string;
    salt: string;
    firstName: string;
    lastName: string;
  }): UserEntity {
    const entity = new UserEntity();
    entity.id = uuidv4();
    entity.tenantId = uuidv4(); // New user gets a new tenant by default
    entity.email = params.email;
    entity.passwordHash = params.passwordHash;
    entity.salt = params.salt;
    entity.firstName = params.firstName;
    entity.lastName = params.lastName;
    entity.role = 'admin'; // First user in tenant is admin
    entity.isActive = true;
    entity.createdAt = new Date();
    entity.updatedAt = new Date();
    return entity;
  }
}
