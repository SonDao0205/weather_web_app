import { ArrowDown, ArrowUp, Droplet, Droplets, MapPin, RefreshCw, Thermometer, Wind } from "lucide-react";
import type { WeatherData } from "@/lib/weather";
import { WeatherIcon } from "./weather-icon";

export function formatValue(value: number | null, unit: string) {
  return value === null ? "—" : `${Math.round(value)}${unit}`;
}

export function CurrentWeather({
  data,
  refreshing,
  onRefresh,
}: {
  data: WeatherData;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const { current, timezone, location, high, low } = data;
  const [city, ...region] = location.split(",").map((part) => part.trim());
  const localTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(current.time);

  const metrics = [
    { label: "Feels like", value: formatValue(current.feelsLike, "°"), icon: Thermometer },
    { label: "Wind speed", value: formatValue(current.windSpeed, " km/h"), icon: Wind },
    { label: "Chance of rain", value: formatValue(current.rainChance, "%"), icon: Droplet },
    { label: "Humidity", value: formatValue(current.humidity, "%"), icon: Droplets },
  ];

  return (
    <section className="weather-hero" aria-labelledby="current-weather-title">
      <div className="hero-top">
        <p className="eyebrow"><span className="status-dot" /> Current weather</p>
        <button className="refresh-button" type="button" onClick={onRefresh} disabled={refreshing}>
          <RefreshCw className={refreshing ? "spinner" : undefined} size={16} aria-hidden="true" />
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="hero-content">
        <div className="current-summary">
          <h2 id="current-weather-title">{city}</h2>
          {region.length > 0 && <p className="weather-region"><MapPin size={15} aria-hidden="true" /> {region.join(", ")}</p>}
          <p className="local-time"><time dateTime={new Date(current.time).toISOString()}>{localTime}</time> local</p>

          <div className="temperature-line">
            <p className="temperature">{formatValue(current.temperature, "°")}<span>{current.temperature === null ? "" : "C"}</span></p>
            <div className="current-condition">
              <WeatherIcon icon={current.icon} size={33} />
              <p>{current.conditions}</p>
            </div>
          </div>

          {(high !== null || low !== null) && (
            <div className="daily-range" aria-label="Today's temperature range">
              {high !== null && <span><ArrowUp size={14} aria-hidden="true" /> High {formatValue(high, "°")}</span>}
              {low !== null && <span><ArrowDown size={14} aria-hidden="true" /> Low {formatValue(low, "°")}</span>}
            </div>
          )}
        </div>

        <dl className="weather-metrics">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div className="metric" key={label}>
              <dt><Icon size={17} aria-hidden="true" /> {label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
