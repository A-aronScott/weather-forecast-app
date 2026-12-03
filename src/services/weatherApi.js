// Thin wrapper around the OpenWeatherMap REST API.
// Keeps all network details (URLs, API key, HTTP error handling) in one place
// so the rest of the app only ever deals with plain JSON data or a friendly
// WeatherApiError.

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

// Beginner-friendly messages shown in the UI. Keyed by error "type" so the
// same message is used everywhere a given failure can happen.
const ERROR_MESSAGES = {
  NOT_FOUND: 'City not found. Please check the spelling and try again.',
  UNAUTHORIZED:
    'The weather service could not be reached because of a configuration problem (invalid API key). Please let the site owner know.',
  RATE_LIMIT: 'Too many requests right now. Please wait a moment and try again.',
  NETWORK:
    'Unable to reach the weather service. Please check your internet connection and try again.',
  UNKNOWN: 'Something went wrong while fetching the weather. Please try again.',
};

// A custom error so App.jsx can show err.message directly without needing to
// know anything about HTTP status codes.
export class WeatherApiError extends Error {
  constructor(type) {
    super(ERROR_MESSAGES[type] ?? ERROR_MESSAGES.UNKNOWN);
    this.name = 'WeatherApiError';
    this.type = type;
  }
}

function errorTypeForStatus(status) {
  if (status === 404) return 'NOT_FOUND';
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 429) return 'RATE_LIMIT';
  return 'UNKNOWN';
}

async function getJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    // The browser's fetch() only rejects for network-level failures:
    // offline, DNS failure, CORS block, etc. (never for HTTP error codes).
    throw new WeatherApiError('NETWORK');
  }

  if (!response.ok) {
    throw new WeatherApiError(errorTypeForStatus(response.status));
  }

  return response.json();
}

export async function fetchCurrentWeather(city) {
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  return getJson(url);
}

export async function fetchForecast(city) {
  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  return getJson(url);
}
