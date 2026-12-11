import { fileURLToPath } from 'node:url';
import { createBaseTable } from 'orchid-orm';

/**
 * Shared Orchid ORM base table configured with snake_case column mapping
 * so camelCase JS model properties map cleanly to PostgreSQL snake_case columns.
 */
export const BaseTable = createBaseTable({
  snakeCase: true,
  filePath: fileURLToPath(import.meta.url),
});

export const { sql } = BaseTable;
