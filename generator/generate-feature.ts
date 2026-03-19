#!/usr/bin/env ts-node

/**
 * Feature Generator Script
 * ────────────────────────
 * Usage: npx ts-node generator/generate-feature.ts <FeatureName>
 * Example: npx ts-node generator/generate-feature.ts Products
 *
 * Generates a complete CQRS feature with 22 files following the
 * three-layer architecture (presentation → domain → data).
 */

import * as fs from 'fs';
import * as path from 'path';

// ── Helpers ──────────────────────────────────────────────────────

function toPascalCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_match, char) => (char ? char.toUpperCase() : ''))
    .replace(/^(.)/, (_match, char) => char.toUpperCase());
}

function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

function toSingular(str: string): string {
  if (str.endsWith('ies')) return str.slice(0, -3) + 'y';
  if (str.endsWith('ses') || str.endsWith('xes') || str.endsWith('zes')) return str.slice(0, -2);
  if (str.endsWith('s') && !str.endsWith('ss')) return str.slice(0, -1);
  return str;
}

// ── Validation ───────────────────────────────────────────────────

const featureNameRaw = process.argv[2];

if (!featureNameRaw) {
  process.stderr.write('❌ Error: No feature name provided.\n');
  process.stderr.write('Usage: npx ts-node generator/generate-feature.ts <FeatureName>\n');
  process.stderr.write('Example: npx ts-node generator/generate-feature.ts Products\n');
  process.exit(1);
}

const pascal = toPascalCase(featureNameRaw);
const camel = toCamelCase(featureNameRaw);
const kebab = toKebabCase(featureNameRaw);
const singularPascal = toPascalCase(toSingular(featureNameRaw));
const singularCamel = toCamelCase(toSingular(featureNameRaw));
const singularKebab = toKebabCase(toSingular(featureNameRaw));

const featuresDir = path.resolve(__dirname, '..', 'src', 'features');
const featureDir = path.join(featuresDir, kebab);

if (fs.existsSync(featureDir)) {
  process.stderr.write(`❌ Error: Feature "${pascal}" already exists at ${featureDir}\n`);
  process.exit(1);
}

// ── File content generators ──────────────────────────────────────

function moduleContent(): string {
  return `import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ${pascal}Controller } from './presentation/${kebab}.controller';
import { Create${singularPascal}Handler } from './domain/commands/create-${singularKebab}/create-${singularKebab}.handler';
import { Update${singularPascal}Handler } from './domain/commands/update-${singularKebab}/update-${singularKebab}.handler';
import { Delete${singularPascal}Handler } from './domain/commands/delete-${singularKebab}/delete-${singularKebab}.handler';
import { Get${singularPascal}Handler } from './domain/queries/get-${singularKebab}/get-${singularKebab}.handler';
import { List${pascal}Handler } from './domain/queries/list-${kebab}/list-${kebab}.handler';
import { ${pascal}Repository } from './data/${kebab}.repository';

export const ${pascal.toUpperCase()}_REPOSITORY = Symbol('${pascal.toUpperCase()}_REPOSITORY');

const CommandHandlers = [Create${singularPascal}Handler, Update${singularPascal}Handler, Delete${singularPascal}Handler];
const QueryHandlers = [Get${singularPascal}Handler, List${pascal}Handler];

@Module({
  imports: [CqrsModule],
  controllers: [${pascal}Controller],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    {
      provide: ${pascal.toUpperCase()}_REPOSITORY,
      useClass: ${pascal}Repository,
    },
  ],
  exports: [${pascal.toUpperCase()}_REPOSITORY],
})
export class ${pascal}Module {}
`;
}

function controllerContent(): string {
  return `import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '../../../core/security/auth.guard';
import { TenantGuard } from '../../../core/security/tenant.guard';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { TenantId } from '../../../core/decorators/tenant-id.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { IdParamDto } from '../../../shared/dto/id-param.dto';
import { Create${singularPascal}Dto } from './dtos/create-${singularKebab}.dto';
import { Update${singularPascal}Dto } from './dtos/update-${singularKebab}.dto';
import { Create${singularPascal}Command } from '../domain/commands/create-${singularKebab}/create-${singularKebab}.command';
import { Update${singularPascal}Command } from '../domain/commands/update-${singularKebab}/update-${singularKebab}.command';
import { Delete${singularPascal}Command } from '../domain/commands/delete-${singularKebab}/delete-${singularKebab}.command';
import { Get${singularPascal}Query } from '../domain/queries/get-${singularKebab}/get-${singularKebab}.query';
import { List${pascal}Query } from '../domain/queries/list-${kebab}/list-${kebab}.query';

@Controller('api/v1/${kebab}')
@UseGuards(AuthGuard, TenantGuard)
export class ${pascal}Controller {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async list(
    @TenantId() tenantId: string,
    @Query() pagination: PaginationQueryDto,
  ) {
    return this.queryBus.execute(new List${pascal}Query(tenantId, pagination.page, pagination.limit));
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getOne(
    @TenantId() tenantId: string,
    @Param() params: IdParamDto,
  ) {
    return this.queryBus.execute(new Get${singularPascal}Query(tenantId, params.id));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @TenantId() tenantId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: Create${singularPascal}Dto,
  ) {
    return this.commandBus.execute(
      new Create${singularPascal}Command(tenantId, userId, dto.name, dto.description),
    );
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @TenantId() tenantId: string,
    @Param() params: IdParamDto,
    @Body() dto: Update${singularPascal}Dto,
  ) {
    return this.commandBus.execute(
      new Update${singularPascal}Command(tenantId, params.id, dto.name, dto.description),
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @TenantId() tenantId: string,
    @Param() params: IdParamDto,
  ) {
    return this.commandBus.execute(new Delete${singularPascal}Command(tenantId, params.id));
  }
}
`;
}

function createDtoContent(): string {
  return `import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class Create${singularPascal}Dto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;
}
`;
}

function updateDtoContent(): string {
  return `import { IsString, IsOptional, MaxLength } from 'class-validator';

export class Update${singularPascal}Dto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;
}
`;
}

function responseDtoContent(): string {
  return `export class ${singularPascal}ResponseDto {
  id!: string;
  tenantId!: string;
  name!: string;
  description!: string;
  createdAt!: Date;
  updatedAt!: Date;
}
`;
}

function createCommandContent(): string {
  return `export class Create${singularPascal}Command {
  constructor(
    public readonly tenantId: string,
    public readonly userId: string,
    public readonly name: string,
    public readonly description?: string,
  ) {}
}
`;
}

function createHandlerContent(): string {
  return `import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { Create${singularPascal}Command } from './create-${singularKebab}.command';
import { I${singularPascal}Repository } from '../../interfaces/${singularKebab}-repository.interface';
import { ${pascal.toUpperCase()}_REPOSITORY } from '../../../${kebab}.module';
import { ${singularPascal}CreatedEvent } from '../../events/${singularKebab}-created.event';
import { ${singularPascal}Entity } from '../../entities/${singularKebab}.entity';
import { LoggerService } from '../../../../../core/logger/logger.service';

@CommandHandler(Create${singularPascal}Command)
export class Create${singularPascal}Handler implements ICommandHandler<Create${singularPascal}Command> {
  constructor(
    @Inject(${pascal.toUpperCase()}_REPOSITORY)
    private readonly repository: I${singularPascal}Repository,
    private readonly eventBus: EventBus,
    private readonly logger: LoggerService,
  ) {}

  async execute(command: Create${singularPascal}Command): Promise<${singularPascal}Entity> {
    this.logger.log(\`Creating ${singularCamel} for tenant \${command.tenantId}\`, '${pascal}');

    const entity = ${singularPascal}Entity.create({
      tenantId: command.tenantId,
      name: command.name,
      description: command.description || '',
    });

    const created = await this.repository.create(entity);

    this.eventBus.publish(new ${singularPascal}CreatedEvent(created.id, created.tenantId));

    return created;
  }
}
`;
}

function updateCommandContent(): string {
  return `export class Update${singularPascal}Command {
  constructor(
    public readonly tenantId: string,
    public readonly id: string,
    public readonly name?: string,
    public readonly description?: string,
  ) {}
}
`;
}

function updateHandlerContent(): string {
  return `import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { Update${singularPascal}Command } from './update-${singularKebab}.command';
import { I${singularPascal}Repository } from '../../interfaces/${singularKebab}-repository.interface';
import { ${pascal.toUpperCase()}_REPOSITORY } from '../../../${kebab}.module';
import { ${singularPascal}Entity } from '../../entities/${singularKebab}.entity';
import { LoggerService } from '../../../../../core/logger/logger.service';

@CommandHandler(Update${singularPascal}Command)
export class Update${singularPascal}Handler implements ICommandHandler<Update${singularPascal}Command> {
  constructor(
    @Inject(${pascal.toUpperCase()}_REPOSITORY)
    private readonly repository: I${singularPascal}Repository,
    private readonly logger: LoggerService,
  ) {}

  async execute(command: Update${singularPascal}Command): Promise<${singularPascal}Entity> {
    this.logger.log(\`Updating ${singularCamel} \${command.id} for tenant \${command.tenantId}\`, '${pascal}');

    const existing = await this.repository.findById(command.tenantId, command.id);
    if (!existing) {
      throw new NotFoundException(\`${singularPascal} with id \${command.id} not found\`);
    }

    if (command.name !== undefined) existing.name = command.name;
    if (command.description !== undefined) existing.description = command.description;
    existing.updatedAt = new Date();

    return this.repository.update(existing);
  }
}
`;
}

function deleteCommandContent(): string {
  return `export class Delete${singularPascal}Command {
  constructor(
    public readonly tenantId: string,
    public readonly id: string,
  ) {}
}
`;
}

function deleteHandlerContent(): string {
  return `import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { Delete${singularPascal}Command } from './delete-${singularKebab}.command';
import { I${singularPascal}Repository } from '../../interfaces/${singularKebab}-repository.interface';
import { ${pascal.toUpperCase()}_REPOSITORY } from '../../../${kebab}.module';
import { ${singularPascal}DeletedEvent } from '../../events/${singularKebab}-deleted.event';
import { LoggerService } from '../../../../../core/logger/logger.service';

@CommandHandler(Delete${singularPascal}Command)
export class Delete${singularPascal}Handler implements ICommandHandler<Delete${singularPascal}Command> {
  constructor(
    @Inject(${pascal.toUpperCase()}_REPOSITORY)
    private readonly repository: I${singularPascal}Repository,
    private readonly eventBus: EventBus,
    private readonly logger: LoggerService,
  ) {}

  async execute(command: Delete${singularPascal}Command): Promise<void> {
    this.logger.log(\`Deleting ${singularCamel} \${command.id} for tenant \${command.tenantId}\`, '${pascal}');

    const existing = await this.repository.findById(command.tenantId, command.id);
    if (!existing) {
      throw new NotFoundException(\`${singularPascal} with id \${command.id} not found\`);
    }

    await this.repository.delete(command.tenantId, command.id);

    this.eventBus.publish(new ${singularPascal}DeletedEvent(command.id, command.tenantId));
  }
}
`;
}

function getQueryContent(): string {
  return `export class Get${singularPascal}Query {
  constructor(
    public readonly tenantId: string,
    public readonly id: string,
  ) {}
}
`;
}

function getHandlerContent(): string {
  return `import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { Get${singularPascal}Query } from './get-${singularKebab}.query';
import { I${singularPascal}Repository } from '../../interfaces/${singularKebab}-repository.interface';
import { ${pascal.toUpperCase()}_REPOSITORY } from '../../../${kebab}.module';
import { ${singularPascal}Entity } from '../../entities/${singularKebab}.entity';
import { LoggerService } from '../../../../../core/logger/logger.service';

@QueryHandler(Get${singularPascal}Query)
export class Get${singularPascal}Handler implements IQueryHandler<Get${singularPascal}Query> {
  constructor(
    @Inject(${pascal.toUpperCase()}_REPOSITORY)
    private readonly repository: I${singularPascal}Repository,
    private readonly logger: LoggerService,
  ) {}

  async execute(query: Get${singularPascal}Query): Promise<${singularPascal}Entity> {
    this.logger.log(\`Getting ${singularCamel} \${query.id} for tenant \${query.tenantId}\`, '${pascal}');

    const entity = await this.repository.findById(query.tenantId, query.id);
    if (!entity) {
      throw new NotFoundException(\`${singularPascal} with id \${query.id} not found\`);
    }

    return entity;
  }
}
`;
}

function listQueryContent(): string {
  return `export class List${pascal}Query {
  constructor(
    public readonly tenantId: string,
    public readonly page: number = 1,
    public readonly limit: number = 20,
  ) {}
}
`;
}

function listHandlerContent(): string {
  return `import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { List${pascal}Query } from './list-${kebab}.query';
import { I${singularPascal}Repository } from '../../interfaces/${singularKebab}-repository.interface';
import { ${pascal.toUpperCase()}_REPOSITORY } from '../../../${kebab}.module';
import { LoggerService } from '../../../../../core/logger/logger.service';
import { PaginatedResult } from '../../../../../shared/types/paginated-result.type';
import { ${singularPascal}Entity } from '../../entities/${singularKebab}.entity';

@QueryHandler(List${pascal}Query)
export class List${pascal}Handler implements IQueryHandler<List${pascal}Query> {
  constructor(
    @Inject(${pascal.toUpperCase()}_REPOSITORY)
    private readonly repository: I${singularPascal}Repository,
    private readonly logger: LoggerService,
  ) {}

  async execute(query: List${pascal}Query): Promise<PaginatedResult<${singularPascal}Entity>> {
    this.logger.log(\`Listing ${kebab} for tenant \${query.tenantId}\`, '${pascal}');

    const [items, total] = await Promise.all([
      this.repository.findAll(query.tenantId, query.page, query.limit),
      this.repository.countAll(query.tenantId),
    ]);

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }
}
`;
}

function createdEventContent(): string {
  return `import { IEvent } from '@nestjs/cqrs';

export class ${singularPascal}CreatedEvent implements IEvent {
  constructor(
    public readonly id: string,
    public readonly tenantId: string,
  ) {}
}
`;
}

function deletedEventContent(): string {
  return `import { IEvent } from '@nestjs/cqrs';

export class ${singularPascal}DeletedEvent implements IEvent {
  constructor(
    public readonly id: string,
    public readonly tenantId: string,
  ) {}
}
`;
}

function entityContent(): string {
  return `import { v4 as uuidv4 } from 'uuid';

export class ${singularPascal}Entity {
  id!: string;
  tenantId!: string;
  name!: string;
  description!: string;
  createdAt!: Date;
  updatedAt!: Date;

  static create(params: {
    tenantId: string;
    name: string;
    description: string;
  }): ${singularPascal}Entity {
    const entity = new ${singularPascal}Entity();
    entity.id = uuidv4();
    entity.tenantId = params.tenantId;
    entity.name = params.name;
    entity.description = params.description;
    entity.createdAt = new Date();
    entity.updatedAt = new Date();
    return entity;
  }
}
`;
}

function repositoryInterfaceContent(): string {
  return `import { ${singularPascal}Entity } from '../entities/${singularKebab}.entity';

export interface I${singularPascal}Repository {
  /** Find a single ${singularCamel} by its ID, scoped to a tenant. */
  findById(tenantId: string, id: string): Promise<${singularPascal}Entity | null>;

  /** Find all ${kebab} for a tenant with pagination. */
  findAll(tenantId: string, page: number, limit: number): Promise<${singularPascal}Entity[]>;

  /** Create a new ${singularCamel} record. */
  create(entity: ${singularPascal}Entity): Promise<${singularPascal}Entity>;

  /** Update an existing ${singularCamel} record. */
  update(entity: ${singularPascal}Entity): Promise<${singularPascal}Entity>;

  /** Delete a ${singularCamel} by ID, scoped to a tenant. */
  delete(tenantId: string, id: string): Promise<void>;

  /** Count all ${kebab} for a tenant (used for pagination metadata). */
  countAll(tenantId: string): Promise<number>;
}
`;
}

function repositoryContent(): string {
  return `import { Injectable } from '@nestjs/common';
import { I${singularPascal}Repository } from '../domain/interfaces/${singularKebab}-repository.interface';
import { ${singularPascal}Entity } from '../domain/entities/${singularKebab}.entity';
import { DatabaseService } from '../../../core/database/database.service';
import { ${singularPascal}Mapper } from './mappers/${singularKebab}.mapper';
import { LoggerService } from '../../../core/logger/logger.service';

@Injectable()
export class ${pascal}Repository implements I${singularPascal}Repository {
  constructor(
    private readonly db: DatabaseService,
    private readonly logger: LoggerService,
  ) {}

  async findById(tenantId: string, id: string): Promise<${singularPascal}Entity | null> {
    this.logger.log(\`Finding ${singularCamel} \${id} for tenant \${tenantId}\`, '${pascal}Repository');
    // TODO: Replace with actual SQL for your DB provider
    // Example: SELECT * FROM ${kebab} WHERE id = $1 AND tenant_id = $2
    const row = await this.db.queryOne(
      'SELECT * FROM ${kebab} WHERE id = $1 AND tenant_id = $2',
      [id, tenantId],
    );
    return row ? ${singularPascal}Mapper.toDomain(row) : null;
  }

  async findAll(tenantId: string, page: number, limit: number): Promise<${singularPascal}Entity[]> {
    this.logger.log(\`Finding all ${kebab} for tenant \${tenantId}\`, '${pascal}Repository');
    const offset = (page - 1) * limit;
    // TODO: Replace with actual SQL for your DB provider
    const rows = await this.db.query(
      'SELECT * FROM ${kebab} WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset],
    );
    return rows.map((row: Record<string, unknown>) => ${singularPascal}Mapper.toDomain(row));
  }

  async create(entity: ${singularPascal}Entity): Promise<${singularPascal}Entity> {
    this.logger.log(\`Creating ${singularCamel} for tenant \${entity.tenantId}\`, '${pascal}Repository');
    const data = ${singularPascal}Mapper.toPersistence(entity);
    // TODO: Replace with actual SQL for your DB provider
    const row = await this.db.queryOne(
      \`INSERT INTO ${kebab} (id, tenant_id, name, description, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *\`,
      [data.id, data.tenant_id, data.name, data.description, data.created_at, data.updated_at],
    );
    return ${singularPascal}Mapper.toDomain(row as Record<string, unknown>);
  }

  async update(entity: ${singularPascal}Entity): Promise<${singularPascal}Entity> {
    this.logger.log(\`Updating ${singularCamel} \${entity.id}\`, '${pascal}Repository');
    const data = ${singularPascal}Mapper.toPersistence(entity);
    // TODO: Replace with actual SQL for your DB provider
    const row = await this.db.queryOne(
      \`UPDATE ${kebab} SET name = $1, description = $2, updated_at = $3
       WHERE id = $4 AND tenant_id = $5 RETURNING *\`,
      [data.name, data.description, data.updated_at, data.id, data.tenant_id],
    );
    return ${singularPascal}Mapper.toDomain(row as Record<string, unknown>);
  }

  async delete(tenantId: string, id: string): Promise<void> {
    this.logger.log(\`Deleting ${singularCamel} \${id} for tenant \${tenantId}\`, '${pascal}Repository');
    // TODO: Replace with actual SQL for your DB provider
    await this.db.execute(
      'DELETE FROM ${kebab} WHERE id = $1 AND tenant_id = $2',
      [id, tenantId],
    );
  }

  async countAll(tenantId: string): Promise<number> {
    this.logger.log(\`Counting ${kebab} for tenant \${tenantId}\`, '${pascal}Repository');
    // TODO: Replace with actual SQL for your DB provider
    const result = await this.db.queryOne(
      'SELECT COUNT(*)::int as count FROM ${kebab} WHERE tenant_id = $1',
      [tenantId],
    );
    return (result as Record<string, unknown>)?.['count'] as number ?? 0;
  }
}
`;
}

function mapperContent(): string {
  return `import { ${singularPascal}Entity } from '../../domain/entities/${singularKebab}.entity';

/**
 * ${singularPascal}Mapper
 * ─────────────────────
 * Maps between the domain entity and the persistence (database row) format.
 *
 * Domain fields:       DB column names:
 *   id          →      id
 *   tenantId    →      tenant_id
 *   name        →      name
 *   description →      description
 *   createdAt   →      created_at
 *   updatedAt   →      updated_at
 */
export class ${singularPascal}Mapper {
  static toDomain(raw: Record<string, unknown>): ${singularPascal}Entity {
    const entity = new ${singularPascal}Entity();
    entity.id = raw['id'] as string;
    entity.tenantId = (raw['tenant_id'] ?? raw['tenantId']) as string;
    entity.name = raw['name'] as string;
    entity.description = (raw['description'] ?? '') as string;
    entity.createdAt = new Date(raw['created_at'] as string ?? raw['createdAt'] as string);
    entity.updatedAt = new Date(raw['updated_at'] as string ?? raw['updatedAt'] as string);
    return entity;
  }

  static toPersistence(entity: ${singularPascal}Entity): Record<string, unknown> {
    return {
      id: entity.id,
      tenant_id: entity.tenantId,
      name: entity.name,
      description: entity.description,
      created_at: entity.createdAt.toISOString(),
      updated_at: entity.updatedAt.toISOString(),
    };
  }
}
`;
}

// ── File map ─────────────────────────────────────────────────────

interface FileEntry {
  relativePath: string;
  content: string;
}

const files: FileEntry[] = [
  // Module
  { relativePath: `${kebab}.module.ts`, content: moduleContent() },

  // Presentation
  { relativePath: `presentation/${kebab}.controller.ts`, content: controllerContent() },
  { relativePath: `presentation/dtos/create-${singularKebab}.dto.ts`, content: createDtoContent() },
  { relativePath: `presentation/dtos/update-${singularKebab}.dto.ts`, content: updateDtoContent() },
  { relativePath: `presentation/dtos/${singularKebab}-response.dto.ts`, content: responseDtoContent() },

  // Domain — Commands
  { relativePath: `domain/commands/create-${singularKebab}/create-${singularKebab}.command.ts`, content: createCommandContent() },
  { relativePath: `domain/commands/create-${singularKebab}/create-${singularKebab}.handler.ts`, content: createHandlerContent() },
  { relativePath: `domain/commands/update-${singularKebab}/update-${singularKebab}.command.ts`, content: updateCommandContent() },
  { relativePath: `domain/commands/update-${singularKebab}/update-${singularKebab}.handler.ts`, content: updateHandlerContent() },
  { relativePath: `domain/commands/delete-${singularKebab}/delete-${singularKebab}.command.ts`, content: deleteCommandContent() },
  { relativePath: `domain/commands/delete-${singularKebab}/delete-${singularKebab}.handler.ts`, content: deleteHandlerContent() },

  // Domain — Queries
  { relativePath: `domain/queries/get-${singularKebab}/get-${singularKebab}.query.ts`, content: getQueryContent() },
  { relativePath: `domain/queries/get-${singularKebab}/get-${singularKebab}.handler.ts`, content: getHandlerContent() },
  { relativePath: `domain/queries/list-${kebab}/list-${kebab}.query.ts`, content: listQueryContent() },
  { relativePath: `domain/queries/list-${kebab}/list-${kebab}.handler.ts`, content: listHandlerContent() },

  // Domain — Events
  { relativePath: `domain/events/${singularKebab}-created.event.ts`, content: createdEventContent() },
  { relativePath: `domain/events/${singularKebab}-deleted.event.ts`, content: deletedEventContent() },

  // Domain — Entities & Interfaces
  { relativePath: `domain/entities/${singularKebab}.entity.ts`, content: entityContent() },
  { relativePath: `domain/interfaces/${singularKebab}-repository.interface.ts`, content: repositoryInterfaceContent() },

  // Data
  { relativePath: `data/${kebab}.repository.ts`, content: repositoryContent() },
  { relativePath: `data/mappers/${singularKebab}.mapper.ts`, content: mapperContent() },
];

// ── Write all files ──────────────────────────────────────────────

let createdCount = 0;

for (const file of files) {
  const fullPath = path.join(featureDir, file.relativePath);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, file.content, 'utf-8');
  createdCount++;
}

// ── Print summary ────────────────────────────────────────────────

process.stdout.write(`
✅ Feature "${pascal}" scaffolded successfully!

📁 Created ${createdCount} files in src/features/${kebab}/

🚀 Next steps to make it live:
  1. Add ${pascal}Module to imports in src/app.module.ts
  2. Define your entity fields in:
       src/features/${kebab}/domain/entities/${singularKebab}.entity.ts
  3. Add DB schema/migration in db/schema/ or db/migrations/
  4. Implement the 6 repository methods in:
       src/features/${kebab}/data/${kebab}.repository.ts
  5. Hit GET /api/v1/${kebab} — returns scaffold placeholder now
  6. Remove placeholder returns as you implement each handler
`);
