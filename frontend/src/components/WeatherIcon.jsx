import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react';

const ICON_MAP = {
  sun: Sun,
  'sun-cloud': CloudSun,
  'partly-cloudy': CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  'heavy-rain': CloudRain,
  sleet: CloudHail,
  snow: CloudSnow,
  storm: CloudLightning,
};

export default function WeatherIcon({ icon, size = 24, className = '' }) {
  const IconComponent = ICON_MAP[icon] || Cloud;
  return <IconComponent size={size} className={className} aria-hidden="true" />;
}
