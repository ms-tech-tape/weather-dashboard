import { formatTemperature } from '../services/orpcClient.js';
import WeatherIcon from './WeatherIcon.jsx';

function formatDayName(dateString, index) {
  if (index === 0) return 'Today';
  const parsed = new Date(`${dateString}T00:00:00`);
  return parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function ForecastList({ forecast = [], unit }) {
  if (!forecast.length) {
    return null;
  }

  return (
    <section className="card">
      <div className="card-header">
        <h3>7-Day Forecast</h3>
        <span className="pill-badge">Open-Meteo Daily</span>
      </div>

      <div className="forecast-grid">
        {forecast.map((day, idx) => (
          <div key={day.date} className="forecast-day-card">
            <span className="forecast-day-label">{formatDayName(day.date, idx)}</span>
            <WeatherIcon icon={day.icon} size={30} className="forecast-icon" />
            <span className="forecast-condition">{day.condition}</span>
            <div className="forecast-temps">
              <strong>{formatTemperature(day.tempMaxC, unit)}</strong>
              <span className="temp-min">{formatTemperature(day.tempMinC, unit)}</span>
            </div>
            <span className="rain-chance">{day.precipitationChance ?? 0}% precip</span>
          </div>
        ))}
      </div>
    </section>
  );
}
