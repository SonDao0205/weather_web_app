import "server-only";
import type { WeatherData, WeatherPoint, WeatherResult, WeatherTarget } from "../../../lib/weather";

const timelineUrl = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";
const dayMilliseconds = 24 * 60 * 60 * 1000;
const unavailable = "The weather service is unavailable. Please try again.";
const emptyResult: WeatherResult = {
  status: "empty",
  message: "No weather data was found for that location. Try adding a country or postal code.",
};

type FetchResult = { result: WeatherResult; statusCode: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readTime(value: unknown) {
  const seconds = readNumber(value);
  return seconds === null || Math.abs(seconds) > 8.64e12 ? null : seconds * 1000;
}

function readPoint(value: unknown): WeatherPoint | null {
  if (!isRecord(value)) return null;

  const time = readTime(value.datetimeEpoch);
  if (time === null) return null;

  return {
    time,
    temperature: readNumber(value.temp),
    feelsLike: readNumber(value.feelslike),
    windSpeed: readNumber(value.windspeed),
    rainChance: readNumber(value.precipprob),
    humidity: readNumber(value.humidity),
    conditions: readText(value.conditions) || "Conditions unavailable",
    icon: readText(value.icon) || "unknown",
  };
}

function normalizeTimeline(payload: Record<string, unknown>, location: string, now: number): WeatherData | null {
  const days = Array.isArray(payload.days) ? payload.days.filter(isRecord) : [];
  const hours = new Map<number, WeatherPoint>();

  for (const day of days) {
    if (!Array.isArray(day.hours)) continue;

    for (const hour of day.hours) {
      const point = readPoint(hour);
      if (point) hours.set(point.time, point);
    }
  }

  const ordered = Array.from(hours.values()).sort((first, second) => first.time - second.time);
  const past = ordered.filter(({ time }) => time > now - dayMilliseconds && time <= now);
  const future = ordered.filter(({ time }) => time > now && time <= now + dayMilliseconds);
  const current = readPoint(payload.currentConditions) ?? past.at(-1);
  if (!current) return null;

  const timezone = readText(payload.timezone) || "UTC";
  const localDate = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = localDate.format(now);
  const todayWeather = days.find((day) => {
    const time = readTime(day.datetimeEpoch);
    return time !== null && localDate.format(time) === today;
  });

  const resolvedAddress = readText(payload.resolvedAddress);
  const coordinatesOnly = /^[-+]?\d+(?:\.\d+)?,\s*[-+]?\d+(?:\.\d+)?$/.test(resolvedAddress);

  return {
    location: coordinatesOnly ? location : resolvedAddress || location,
    timezone,
    current: { ...current, rainChance: current.rainChance ?? future[0]?.rainChance ?? null },
    past,
    future,
    high: readNumber(todayWeather?.tempmax),
    low: readNumber(todayWeather?.tempmin),
  };
}

export async function getWeather(target: WeatherTarget, signal: AbortSignal): Promise<FetchResult> {
  const now = Date.now();
  const location = "location" in target ? target.location : `${target.lat.toFixed(6)},${target.lon.toFixed(6)}`;
  const start = Math.floor((now - dayMilliseconds) / 1000);
  const end = Math.ceil((now + dayMilliseconds) / 1000);
  const url = new URL(`${encodeURIComponent(location)}/${start}/${end}`, timelineUrl);
  url.search = new URLSearchParams({
    unitGroup: "metric",
    contentType: "json",
    include: "days,hours,current",
    elements: "datetime,datetimeEpoch,temp,tempmax,tempmin,feelslike,windspeed,precipprob,humidity,conditions,icon",
  }).toString();

  const apiKey = process.env.VISUAL_CROSSING_API_KEY?.trim();
  if (apiKey) url.searchParams.set("key", apiKey);

  const timeout = AbortSignal.timeout(12_000);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([signal, timeout]),
    });

    if (response.status === 400) {
      // Visual Crossing uses HTTP 400 for locations it cannot resolve.
      const reason = await response.text();
      const unrecognizedLocation = /invalid location|unable to (?:resolve|find|geocode)|location.*(?:not found|not recognized)|no (?:matching )?locations? found/i;
      if (unrecognizedLocation.test(reason)) {
        return { result: emptyResult, statusCode: 200 };
      }
    }

    if (response.status === 429) {
      return {
        result: { status: "error", message: "The weather service is busy. Please try again shortly." },
        statusCode: 503,
      };
    }

    if (!response.ok) return { result: { status: "error", message: unavailable }, statusCode: 502 };
    if (response.status === 204) return { result: emptyResult, statusCode: 200 };

    const payload: unknown = await response.json();
    if (!isRecord(payload)) return { result: { status: "error", message: unavailable }, statusCode: 502 };

    const data = normalizeTimeline(payload, "location" in target ? target.location : "Current location", now);
    return { result: data ? { status: "success", data } : emptyResult, statusCode: 200 };
  } catch {
    return timeout.aborted
      ? { result: { status: "error", message: "The weather request timed out. Please try again." }, statusCode: 504 }
      : { result: { status: "error", message: unavailable }, statusCode: 502 };
  }
}
