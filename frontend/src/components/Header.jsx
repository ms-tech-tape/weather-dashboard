import { CloudSun, RefreshCw } from 'lucide-react';

export default function Header({ unit, onToggleUnit, onRefresh, isRefreshing }) {
  return (
    <header className="dashboard-header">
      <div className="brand-group">
        <div className="brand-icon">
          <CloudSun size={26} />
        </div>
        <div>
          <h1>Atmosphere Weather Dashboard</h1>
          <p className="brand-subtitle">
            Live Open-Meteo Forecast • oRPC • Orchid ORM • PostgreSQL • No Login Required
          </p>
        </div>
      </div>

      <div className="header-actions">
        <div className="unit-toggle" role="group" aria-label="Temperature unit">
          <button
            type="button"
            className={unit === 'C' ? 'active' : ''}
            onClick={() => onToggleUnit('C')}
          >
            °C
          </button>
          <button
            type="button"
            className={unit === 'F' ? 'active' : ''}
            onClick={() => onToggleUnit('F')}
          >
            °F
          </button>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh weather data"
        >
          <RefreshCw size={16} className={isRefreshing ? 'spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>
    </header>
  );
}
