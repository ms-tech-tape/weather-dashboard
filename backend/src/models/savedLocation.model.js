import { BaseTable } from './baseTable.js';

/**
 * Orchid ORM model for pinned / saved weather locations in PostgreSQL.
 */
export class SavedLocationTable extends BaseTable {
  table = 'saved_locations';

  columns = this.setColumns((t) => ({
    id: t.identity().primaryKey(),
    cityName: t.text(),
    country: t.text().nullable(),
    admin1: t.text().nullable(),
    latitude: t.doublePrecision(),
    longitude: t.doublePrecision(),
    timezone: t.text().default('auto'),
    isFavorite: t.boolean().default(false),
    ...t.timestamps(),
  }));
}
