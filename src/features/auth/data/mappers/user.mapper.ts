import { UserEntity } from '../../domain/entities/user.entity';

/**
 * UserMapper
 * ──────────
 * Maps between the domain entity and the persistence (database row) format.
 *
 * Domain fields:       DB column names:
 *   id            →    id
 *   tenantId      →    tenant_id
 *   email         →    email
 *   passwordHash  →    password_hash
 *   salt          →    salt
 *   firstName     →    first_name
 *   lastName      →    last_name
 *   role          →    role
 *   isActive      →    is_active
 *   createdAt     →    created_at
 *   updatedAt     →    updated_at
 */
export class UserMapper {
  static toDomain(raw: Record<string, unknown>): UserEntity {
    const entity = new UserEntity();
    entity.id = raw['id'] as string;
    entity.tenantId = (raw['tenant_id'] ?? raw['tenantId']) as string;
    entity.email = raw['email'] as string;
    entity.passwordHash = (raw['password_hash'] ?? raw['passwordHash']) as string;
    entity.salt = raw['salt'] as string;
    entity.firstName = (raw['first_name'] ?? raw['firstName']) as string;
    entity.lastName = (raw['last_name'] ?? raw['lastName']) as string;
    entity.role = raw['role'] as string;
    entity.isActive = (raw['is_active'] ?? raw['isActive']) as boolean;
    entity.createdAt = new Date((raw['created_at'] ?? raw['createdAt']) as string);
    entity.updatedAt = new Date((raw['updated_at'] ?? raw['updatedAt']) as string);
    return entity;
  }

  static toPersistence(entity: UserEntity): Record<string, unknown> {
    return {
      id: entity.id,
      tenant_id: entity.tenantId,
      email: entity.email,
      password_hash: entity.passwordHash,
      salt: entity.salt,
      first_name: entity.firstName,
      last_name: entity.lastName,
      role: entity.role,
      is_active: entity.isActive,
      created_at: entity.createdAt.toISOString(),
      updated_at: entity.updatedAt.toISOString(),
    };
  }
}
