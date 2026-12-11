import { Clock, Database, MapPin, Star, Trash2 } from 'lucide-react';
import { formatTemperature } from '../services/orpcClient.js';

export default function SavedLocationsPanel({
  locations,
  recentLogs,
  unit,
  dbAvailable,
  loading,
  actionError,
  onSelectLocation,
  onSelectCityName,
  onToggleFavorite,
  onRemoveLocation,
}) {
  return (
    <aside className="card saved-panel">
      <div className="card-header">
        <div className="header-with-icon">
          <Database size={18} />
          <h3>Saved Locations (PostgreSQL)</h3>
        </div>
        <span className="pill-badge">Orchid ORM</span>
      </div>

      {!dbAvailable && (
        <div className="inline-warning">
          PostgreSQL is not reachable right now. Weather, Jokes, and Quotes still work; start
          PostgreSQL or Docker Compose to persist saved cities.
        </div>
      )}

      {actionError && <div className="inline-error">{actionError}</div>}

      {loading ? (
        <p className="muted-meta">Loading saved cities...</p>
      ) : locations.length === 0 ? (
        <p className="muted-meta">No locations pinned yet. Click &ldquo;Save Location&rdquo; above.</p>
      ) : (
        <ul className="saved-list">
          {locations.map((loc) => (
            <li key={loc.id} className="saved-item">
              <button
                type="button"
                className="saved-item-select"
                onClick={() => onSelectLocation(loc)}
              >
                <MapPin size={15} />
                <span>
                  <strong>{loc.cityName}</strong>
                  {loc.country ? <small> • {loc.country}</small> : null}
                </span>
              </button>

              <div className="saved-item-actions">
                <button
                  type="button"
                  className={`icon-btn ${loc.isFavorite ? 'favorited' : ''}`}
                  onClick={() => onToggleFavorite(loc.id)}
                  title={loc.isFavorite ? 'Remove favorite' : 'Mark favorite'}
                  aria-label="Toggle favorite"
                >
                  <Star size={15} fill={loc.isFavorite ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => onRemoveLocation(loc.id)}
                  title="Remove saved location"
                  aria-label="Delete location"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="recent-logs-section">
        <div className="sub-header">
          <Clock size={15} />
          <h4>Recent Search Logs</h4>
        </div>

        {recentLogs.length === 0 ? (
          <p className="muted-meta">Search a city to record activity.</p>
        ) : (
          <ul className="logs-list">
            {recentLogs.map((log) => (
              <li key={log.id} className="log-row">
                <button
                  type="button"
                  className="log-city-btn"
                  onClick={() => onSelectCityName(log.cityName)}
                >
                  {log.cityName}
                  {log.country ? `, ${log.country}` : ''}
                </button>
                <span className="log-temp">
                  {log.temperatureC !== null ? formatTemperature(log.temperatureC, unit) : '--'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
