import { BaseTable, sql } from './baseTable.js';

/**
 * Orchid ORM model for tracking recent weather searches in PostgreSQL.
 */
export class WeatherLogTable extends BaseTable {
  table = 'weather_search_logs';

  columns = this.setColumns((t) => ({
    id: t.identity().primaryKey(),
    cityName: t.text(),
    country: t.text().nullable(),
    temperatureC: t.doublePrecision().nullable(),
    weatherSummary: t.text().nullable(),
    searchedAt: t.timestamp().default(sql`now()`),
  }));
}
