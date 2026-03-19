import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class CacheService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Retrieve a cached value by key.
   * Returns `undefined` if the key does not exist.
   */
  async get<T>(key: string): Promise<T | undefined> {
    this.logger.debug(`Cache GET: ${key}`, 'CacheService');
    const value = await this.cache.get<T>(key);
    return value ?? undefined;
  }

  /**
   * Set a value in the cache.
   * @param ttl - Time-to-live in **seconds**. Uses the default TTL if omitted.
   */
  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    this.logger.debug(`Cache SET: ${key} (ttl=${ttl ?? 'default'})`, 'CacheService');
    await this.cache.set(key, value, ttl ? ttl * 1000 : undefined);
  }

  /**
   * Delete a cached value by key.
   */
  async del(key: string): Promise<void> {
    this.logger.debug(`Cache DEL: ${key}`, 'CacheService');
    await this.cache.del(key);
  }

  /**
   * Get a value from cache, or compute + cache it if missing.
   *
   * @param key     - Cache key
   * @param factory - Async function that produces the value when cache misses
   * @param ttl     - Time-to-live in **seconds**
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== undefined && cached !== null) {
      this.logger.debug(`Cache HIT: ${key}`, 'CacheService');
      return cached;
    }

    this.logger.debug(`Cache MISS: ${key} — calling factory`, 'CacheService');
    const value = await factory();
    await this.set(key, value, ttl);
    return value;
  }
}
