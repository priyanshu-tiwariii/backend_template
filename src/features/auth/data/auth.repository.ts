import { Injectable } from '@nestjs/common';
import { IAuthRepository } from '../domain/interfaces/auth-repository.interface';
import { UserEntity } from '../domain/entities/user.entity';
import { DatabaseService } from '../../../core/database/database.service';
import { UserMapper } from './mappers/user.mapper';
import { LoggerService } from '../../../core/logger/logger.service';

@Injectable()
export class AuthRepository implements IAuthRepository {
  constructor(
    private readonly db: DatabaseService,
    private readonly logger: LoggerService,
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    this.logger.log(`Finding user by ID: ${id}`, 'AuthRepository');
    // TODO: Replace with actual SQL for your DB provider:
    // SELECT * FROM users WHERE id = $1
    const row = await this.db.queryOne('SELECT * FROM users WHERE id = $1', [id]);
    return row ? UserMapper.toDomain(row as Record<string, unknown>) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    this.logger.log(`Finding user by email: ${email}`, 'AuthRepository');
    // TODO: Replace with actual SQL for your DB provider:
    // SELECT * FROM users WHERE email = $1
    const row = await this.db.queryOne('SELECT * FROM users WHERE email = $1', [email]);
    return row ? UserMapper.toDomain(row as Record<string, unknown>) : null;
  }

  async create(entity: UserEntity): Promise<UserEntity> {
    this.logger.log(`Creating user: ${entity.email}`, 'AuthRepository');
    const data = UserMapper.toPersistence(entity);
    // TODO: Replace with actual SQL for your DB provider
    const row = await this.db.queryOne(
      `INSERT INTO users (id, tenant_id, email, password_hash, salt, first_name, last_name, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        data.id,
        data.tenant_id,
        data.email,
        data.password_hash,
        data.salt,
        data.first_name,
        data.last_name,
        data.role,
        data.is_active,
        data.created_at,
        data.updated_at,
      ],
    );

    // Since DB is stubbed, return the entity as-is for now
    if (!row) return entity;
    return UserMapper.toDomain(row as Record<string, unknown>);
  }

  async update(entity: UserEntity): Promise<UserEntity> {
    this.logger.log(`Updating user: ${entity.id}`, 'AuthRepository');
    const data = UserMapper.toPersistence(entity);
    // TODO: Replace with actual SQL for your DB provider
    const row = await this.db.queryOne(
      `UPDATE users SET email = $1, first_name = $2, last_name = $3, role = $4, is_active = $5, updated_at = $6
       WHERE id = $7 RETURNING *`,
      [data.email, data.first_name, data.last_name, data.role, data.is_active, data.updated_at, data.id],
    );

    if (!row) return entity;
    return UserMapper.toDomain(row as Record<string, unknown>);
  }

  async delete(id: string): Promise<void> {
    this.logger.log(`Deleting user: ${id}`, 'AuthRepository');
    // TODO: Replace with actual SQL for your DB provider
    await this.db.execute('DELETE FROM users WHERE id = $1', [id]);
  }
}
