import { validateLocation } from "../../../lib/location";
import type { WeatherResult, WeatherTarget } from "../../../lib/weather";
import { getWeather } from "./visual-crossing";

const coordinatePattern = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;

function parseCoordinate(value: string | null, limit: number) {
  if (value === null || !coordinatePattern.test(value)) return null;

  const coordinate = Number(value);
  return Number.isFinite(coordinate) && Math.abs(coordinate) <= limit ? coordinate : null;
}

function respond(result: WeatherResult, status = 200) {
  return Response.json(result, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const location = params.get("location");
  const hasCoordinates = params.has("lat") || params.has("lon");
  let target: WeatherTarget;

  if (location !== null && hasCoordinates) {
    return respond({ status: "error", message: "Provide a location or coordinates." }, 400);
  }

  if (hasCoordinates) {
    const lat = parseCoordinate(params.get("lat"), 90);
    const lon = parseCoordinate(params.get("lon"), 180);

    if (lat === null || lon === null) {
      return respond({ status: "error", message: "Enter valid latitude and longitude." }, 400);
    }

    target = { lat, lon };
  } else {
    const search = location?.trim() ?? "";
    const validationError = validateLocation(search);
    if (validationError) return respond({ status: "error", message: validationError }, 400);

    target = { location: search };
  }

  const { result, statusCode } = await getWeather(target, request.signal);
  return respond(result, statusCode);
}
