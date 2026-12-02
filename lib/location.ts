const locationCharacters = /^[\p{L}\p{M}\p{N} .,'’()\-–]+$/u;
const locationContent = /[\p{L}\p{N}]/u;

export function validateLocation(value: string): string | null {
  const location = value.trim();

  if (!location) return "Enter a location to get the weather.";
  if (location.length > 120) return "Use 120 characters or fewer.";
  if (!locationCharacters.test(location) || !locationContent.test(location)) {
    return "Enter a city, address or postal code.";
  }

  return null;
}
