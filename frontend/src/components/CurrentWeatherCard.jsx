import {
  BookmarkCheck,
  BookmarkPlus,
  Droplets,
  Gauge,
  MapPin,
  Thermometer,
  Wind,
} from 'lucide-react';
import { formatTemperature } from '../services/orpcClient.js';
import WeatherIcon from './WeatherIcon.jsx';

export default function CurrentWeatherCard({
  weatherData,
  unit,
  isSaved,
  onSaveLocation,
  dbAvailable,
}) {
  if (!weatherData) {
    return null;
  }

  const { location, current, provider } = weatherData;

  return (
    <section className="card hero-weather-card">
      <div className="hero-top-row">
        <div>
          <div className="location-heading">
            <MapPin size={18} />
            <h2>
              {location.cityName}
              {location.country ? `, ${location.country}` : ''}
            </h2>
          </div>
          <p className="muted-meta">
            {location.admin1 ? `${location.admin1} • ` : ''}
            Lat {location.latitude.toFixed(2)}, Lon {location.longitude.toFixed(2)} •{' '}
            {current.isDay ? 'Daytime' : 'Nighttime'}
          </p>
        </div>

        <button
          type="button"
          className={isSaved ? 'btn-saved' : 'btn-primary'}
          disabled={isSaved || !dbAvailable}
          onClick={() => onSaveLocation(location)}
          title={
            !dbAvailable
              ? 'Connect PostgreSQL to pin locations'
              : isSaved
              ? 'Already saved in PostgreSQL'
              : 'Save location to PostgreSQL'
          }
        >
          {isSaved ? <BookmarkCheck size={16} /> : <BookmarkPlus size={16} />}
          <span>{isSaved ? 'Saved' : 'Save Location'}</span>
        </button>
      </div>

      <div className="hero-temp-row">
        <div className="hero-temp-display">
          <WeatherIcon icon={current.icon} size={64} className="hero-weather-icon" />
          <div>
            <div className="temp-value">{formatTemperature(current.temperatureC, unit)}</div>
            <div className="condition-label">{current.condition}</div>
          </div>
        </div>

        <div className="metrics-grid">
          <div className="metric-box">
            <Thermometer size={16} />
            <div>
              <span className="metric-label">Feels Like</span>
              <strong>{formatTemperature(current.feelsLikeC, unit)}</strong>
            </div>
          </div>

          <div className="metric-box">
            <Droplets size={16} />
            <div>
              <span className="metric-label">Humidity</span>
              <strong>{current.humidity ?? '--'}%</strong>
            </div>
          </div>

          <div className="metric-box">
            <Wind size={16} />
            <div>
              <span className="metric-label">Wind</span>
              <strong>{current.windSpeedKmh ?? '--'} km/h</strong>
            </div>
          </div>

          <div className="metric-box">
            <Gauge size={16} />
            <div>
              <span className="metric-label">Pressure</span>
              <strong>{current.pressureHpa ? `${Math.round(current.pressureHpa)} hPa` : '--'}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card-footer-note">Source: {provider}</div>
    </section>
  );
}
