export type WeatherTarget = { location: string } | { lat: number; lon: number };

export type WeatherPoint = {
  time: number;
  temperature: number | null;
  feelsLike: number | null;
  windSpeed: number | null;
  rainChance: number | null;
  humidity: number | null;
  conditions: string;
  icon: string;
};

export type WeatherData = {
  location: string;
  timezone: string;
  current: WeatherPoint;
  past: WeatherPoint[];
  future: WeatherPoint[];
  high: number | null;
  low: number | null;
};

export type WeatherResult =
  | { status: "success"; data: WeatherData }
  | { status: "empty" | "error"; message: string };
