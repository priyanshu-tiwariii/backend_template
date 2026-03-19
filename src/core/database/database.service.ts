import { Injectable } from '@nestjs/common';
import { LoggerService } from '../logger/logger.service';

/**
 * DatabaseService — Generic database abstraction layer
 * ─────────────────────────────────────────────────────
 * This service exposes a driver-agnostic interface for data access.
 * It does NOT import any specific ORM or database driver.
 *
 * To integrate with a concrete database, replace the method bodies
 * with calls to your chosen driver. See comments above each method.
 *
 * Supported replacements:
 *   - PostgreSQL : import { Pool } from 'pg';
 *   - MySQL      : import mysql from 'mysql2/promise';
 *   - MongoDB    : import { MongoClient } from 'mongodb';
 *   - Prisma     : import { PrismaClient } from '@prisma/client';
 *   - Drizzle    : import { drizzle } from 'drizzle-orm/...';
 */
@Injectable()
export class DatabaseService {
  constructor(private readonly logger: LoggerService) {}

  /**
   * Execute a query that returns multiple rows.
   *
   * Concrete driver replacement examples:
   * ─────────────────────────────────────
   * PostgreSQL (pg):
   *   const { rows } = await this.pool.query(sql, params);
   *   return rows;
   *
   * MySQL (mysql2):
   *   const [rows] = await this.connection.execute(sql, params);
   *   return rows as T[];
   *
   * MongoDB (MongoClient):
   *   return this.collection.find(JSON.parse(sql)).toArray();
   *
   * Prisma:
   *   return this.prisma.$queryRawUnsafe(sql, ...params);
   */
  async query<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ): Promise<T[]> {
    this.logger.debug(
      `DB QUERY: ${sql} | params: ${JSON.stringify(params ?? [])}`,
      'DatabaseService',
    );

    // TODO: Replace with actual database driver call.
    // This stub returns an empty array so the app compiles and runs.
    this.logger.warn(
      'DatabaseService.query() is using a stub. Connect a real driver.',
      'DatabaseService',
    );
    return [] as T[];
  }

  /**
   * Execute a query that returns a single row or null.
   *
   * Concrete driver replacement examples:
   * ─────────────────────────────────────
   * PostgreSQL (pg):
   *   const { rows } = await this.pool.query(sql, params);
   *   return rows[0] ?? null;
   *
   * MySQL (mysql2):
   *   const [rows] = await this.connection.execute(sql, params);
   *   return (rows as T[])[0] ?? null;
   *
   * Prisma:
   *   const rows = await this.prisma.$queryRawUnsafe(sql, ...params);
   *   return rows[0] ?? null;
   */
  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ): Promise<T | null> {
    this.logger.debug(
      `DB QUERY_ONE: ${sql} | params: ${JSON.stringify(params ?? [])}`,
      'DatabaseService',
    );

    // TODO: Replace with actual database driver call.
    this.logger.warn(
      'DatabaseService.queryOne() is using a stub. Connect a real driver.',
      'DatabaseService',
    );
    return null;
  }

  /**
   * Execute a statement that does not return rows (INSERT, UPDATE, DELETE).
   *
   * Concrete driver replacement examples:
   * ─────────────────────────────────────
   * PostgreSQL (pg):
   *   const result = await this.pool.query(sql, params);
   *   return { affectedRows: result.rowCount };
   *
   * MySQL (mysql2):
   *   const [result] = await this.connection.execute(sql, params);
   *   return { affectedRows: (result as any).affectedRows };
   *
   * Prisma:
   *   return this.prisma.$executeRawUnsafe(sql, ...params);
   */
  async execute(
    sql: string,
    params?: unknown[],
  ): Promise<{ affectedRows: number }> {
    this.logger.debug(
      `DB EXECUTE: ${sql} | params: ${JSON.stringify(params ?? [])}`,
      'DatabaseService',
    );

    // TODO: Replace with actual database driver call.
    this.logger.warn(
      'DatabaseService.execute() is using a stub. Connect a real driver.',
      'DatabaseService',
    );
    return { affectedRows: 0 };
  }
}
