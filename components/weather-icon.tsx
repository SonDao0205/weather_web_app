import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon,
  CloudRain, CloudSnow, CloudSun, Moon, Sun, Wind,
} from "lucide-react";

const weatherIcons = {
  "clear-day": [Sun, "sun"],
  "clear-night": [Moon, "moon"],
  "partly-cloudy-day": [CloudSun, "sun"],
  "partly-cloudy-night": [CloudMoon, "moon"],
  "cloudy": [Cloud, "cloud"],
  "fog": [CloudFog, "cloud"],
  "rain": [CloudRain, "rain"],
  "showers-day": [CloudDrizzle, "rain"],
  "showers-night": [CloudDrizzle, "rain"],
  "snow": [CloudSnow, "cloud"],
  "snow-showers-day": [CloudSnow, "cloud"],
  "snow-showers-night": [CloudSnow, "cloud"],
  "thunder": [CloudLightning, "sun"],
  "thunder-rain": [CloudLightning, "sun"],
  "thunder-showers-day": [CloudLightning, "sun"],
  "thunder-showers-night": [CloudLightning, "sun"],
  "wind": [Wind, "cloud"],
} as const;

export function WeatherIcon({ icon, size = 26 }: { icon: string; size?: number }) {
  const [Icon, color] = weatherIcons[icon as keyof typeof weatherIcons] ?? weatherIcons.cloudy;
  return <Icon aria-hidden="true" className={`weather-icon weather-icon--${color}`} size={size} strokeWidth={1.65} />;
}
