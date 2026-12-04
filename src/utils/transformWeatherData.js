// Converts raw OpenWeatherMap JSON into the plain shapes our existing
// presentation components already expect (see src/data/sampleWeather.js).
// Keeping this translation in one place means CurrentWeather, ForecastCard,
// etc. never need to know anything about the OpenWeatherMap response format.

const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

function toTitleCase(text) {
  return text
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// OpenWeatherMap icon codes end in "d" (day) or "n" (night) and group into a
// handful of conditions. We map them to the same kebab-case labels already
// used in sampleWeather.js so the UI doesn't change.
function mapIconCode(iconCode) {
  const code = (iconCode ?? '').slice(0, 2);
  const isNight = (iconCode ?? '').endsWith('n');

  switch (code) {
    case '01':
      return isNight ? 'clear-night' : 'clear-day';
    case '02':
      return 'partly-cloudy';
    case '03':
    case '04':
      return 'cloudy';
    case '09':
    case '10':
      return 'rain';
    case '11':
      return 'thunderstorm';
    case '13':
      return 'snow';
    case '50':
      return 'mist';
    default:
      return 'cloudy';
  }
}

// Converts a UTC unix timestamp (seconds) plus a city's UTC offset (seconds)
// into local date parts, without being affected by the browser's own
// timezone. We do this by shifting the timestamp and then reading it back
// with the UTC getters.
function toLocalDateParts(unixSeconds, timezoneOffsetSeconds) {
  const shifted = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
  return {
    dateKey: `${shifted.getUTCFullYear()}-${shifted.getUTCMonth()}-${shifted.getUTCDate()}`,
    weekday: WEEKDAY_NAMES[shifted.getUTCDay()],
    hour: shifted.getUTCHours(),
    sortValue: shifted.getTime(),
  };
}

export function transformCurrentWeather(data) {
  const weather = data?.weather?.[0] ?? {};
  const main = data?.main ?? {};
  const windMetersPerSecond = data?.wind?.speed ?? 0;

  return {
    city: data?.name ?? 'Unknown location',
    temperature: main.temp ?? 0,
    description: weather.description ? toTitleCase(weather.description) : 'Unknown',
    icon: mapIconCode(weather.icon),
    iconCode: weather.icon ?? null,
    humidity: Math.round(main.humidity ?? 0),
    // OpenWeatherMap's "metric" units report wind speed in m/s; the UI shows km/h.
    windSpeed: Math.round(windMetersPerSecond * 3.6),
  };
}

export function transformForecast(data) {
  const entries = data?.list ?? [];
  const timezoneOffsetSeconds = data?.city?.timezone ?? 0;

  // Group the 3-hour interval entries by the city's local calendar date.
  const dayGroups = new Map();

  for (const entry of entries) {
    if (!entry?.dt || !entry?.main) continue; // skip malformed/missing entries

    const { dateKey, weekday, hour, sortValue } = toLocalDateParts(
      entry.dt,
      timezoneOffsetSeconds
    );

    if (!dayGroups.has(dateKey)) {
      dayGroups.set(dateKey, { dateKey, weekday, sortValue, entries: [] });
    }
    dayGroups.get(dateKey).entries.push({ ...entry, localHour: hour });
  }

  const dailyForecasts = [];

  for (const group of dayGroups.values()) {
    const validEntries = group.entries.filter(
      (entry) => typeof entry.main.temp_max === 'number' || typeof entry.main.temp === 'number'
    );

    if (validEntries.length === 0) continue; // no usable data for this day

    const highs = validEntries.map((entry) => entry.main.temp_max ?? entry.main.temp);
    const lows = validEntries.map((entry) => entry.main.temp_min ?? entry.main.temp);

    // Pick the entry closest to local midday (12:00) as "representative" for
    // that day's description/icon, since it best reflects typical daytime
    // conditions. Falls back to whichever entry is available if the day's
    // data is incomplete (e.g. today, or a partial final day).
    const representative = validEntries.reduce((closest, entry) => {
      const closestDiff = Math.abs(closest.localHour - 12);
      const entryDiff = Math.abs(entry.localHour - 12);
      return entryDiff < closestDiff ? entry : closest;
    }, validEntries[0]);

    const description = representative.weather?.[0]?.description;

    dailyForecasts.push({
      date: group.dateKey,
      day: group.weekday,
      high: Math.round(Math.max(...highs)),
      low: Math.round(Math.min(...lows)),
      description: description ? toTitleCase(description) : 'Unknown',
      icon: mapIconCode(representative.weather?.[0]?.icon),
      iconCode: representative.weather?.[0]?.icon ?? null,
      sortValue: group.sortValue,
    });
  }

  dailyForecasts.sort((a, b) => a.sortValue - b.sortValue);

  // sortValue was only needed to order the days; drop it so the forecast
  // objects match the shape ForecastCard/ForecastList already expect.
  return dailyForecasts.slice(0, 5).map((day) => {
    const { date, day: weekday, high, low, description, icon, iconCode } = day;
    return { date, day: weekday, high, low, description, icon, iconCode };
  });
}
