import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// Mock fixtures
//
// These mirror the real shape of OpenWeatherMap's "current weather" and
// "5 day / 3 hour forecast" responses closely enough for our transform
// functions (src/utils/transformWeatherData.js) to produce real-looking
// results, without ever calling the real API or spending API quota.
//
// Dates are fixed, far-future UTC dates (2030) with timezone: 0 so the day
// grouping in transformForecast is deterministic no matter when tests run.
// ---------------------------------------------------------------------------

const WEATHER_URL_PATTERN = /\/data\/2\.5\/weather\?/;
const FORECAST_URL_PATTERN = /\/data\/2\.5\/forecast\?/;

function buildCurrentWeatherResponse({ city = 'London', temp = 21.4, humidity = 55, windSpeed = 4.1, description = 'clear sky', icon = '01d' } = {}) {
  return {
    name: city,
    weather: [{ description, icon }],
    main: { temp, humidity },
    wind: { speed: windSpeed },
  };
}

function forecastEntry(year, month, day, hour, temp, description, icon) {
  const dt = Math.floor(Date.UTC(year, month, day, hour) / 1000);
  return {
    dt,
    main: { temp, temp_min: temp, temp_max: temp, humidity: 50 },
    weather: [{ description, icon }],
  };
}

// Five distinct calendar days, each with a low (00:00), a representative
// midday reading (12:00, closest to noon so it drives description/icon),
// and an evening reading (21:00) - enough to exercise high/low grouping.
function buildForecastResponse() {
  const list = [
    forecastEntry(2030, 5, 10, 0, 18, 'clear sky', '01d'),
    forecastEntry(2030, 5, 10, 12, 25, 'clear sky', '01d'),
    forecastEntry(2030, 5, 10, 21, 20, 'clear sky', '01d'),

    forecastEntry(2030, 5, 11, 0, 17, 'few clouds', '02d'),
    forecastEntry(2030, 5, 11, 12, 22, 'few clouds', '02d'),
    forecastEntry(2030, 5, 11, 21, 19, 'few clouds', '02d'),

    forecastEntry(2030, 5, 12, 0, 15, 'light rain', '10d'),
    forecastEntry(2030, 5, 12, 12, 19, 'light rain', '10d'),
    forecastEntry(2030, 5, 12, 21, 16, 'light rain', '10d'),

    forecastEntry(2030, 5, 13, 0, 14, 'overcast clouds', '04d'),
    forecastEntry(2030, 5, 13, 12, 18, 'overcast clouds', '04d'),
    forecastEntry(2030, 5, 13, 21, 15, 'overcast clouds', '04d'),

    forecastEntry(2030, 5, 14, 0, 13, 'thunderstorm', '11d'),
    forecastEntry(2030, 5, 14, 12, 17, 'thunderstorm', '11d'),
    forecastEntry(2030, 5, 14, 21, 14, 'thunderstorm', '11d'),
  ];

  return { city: { timezone: 0 }, list };
}

const CITY_NOT_FOUND_RESPONSE = { cod: '404', message: 'city not found' };

// Registers route mocks for both endpoints used by src/services/weatherApi.js.
// Pass delayMs to simulate a slow network response (used by the loading test).
async function mockWeatherApi(page, { currentStatus = 200, currentBody, forecastStatus = 200, forecastBody, delayMs = 0 } = {}) {
  await page.route(WEATHER_URL_PATTERN, async (route) => {
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({
      status: currentStatus,
      contentType: 'application/json',
      body: JSON.stringify(currentBody ?? buildCurrentWeatherResponse()),
    });
  });

  await page.route(FORECAST_URL_PATTERN, async (route) => {
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({
      status: forecastStatus,
      contentType: 'application/json',
      body: JSON.stringify(forecastBody ?? buildForecastResponse()),
    });
  });
}

test.describe('Weather Forecast App', () => {
  test('loads and shows its initial empty state', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Weather Forecast' })).toBeVisible();
    await expect(page.getByPlaceholder('Enter a city name')).toBeVisible();
    await expect(
      page.getByText('Search for a city above to see the current weather and five-day forecast.')
    ).toBeVisible();

    // No results and no error should be showing before any search happens.
    await expect(page.locator('.current-weather')).toHaveCount(0);
    await expect(page.locator('.forecast-list')).toHaveCount(0);
    await expect(page.locator('.error-message')).toHaveCount(0);
  });

  test('searching a city displays current weather', async ({ page }) => {
    await mockWeatherApi(page);
    await page.goto('/');

    await page.getByPlaceholder('Enter a city name').fill('London');
    await page.getByRole('button', { name: 'Search' }).click();

    const currentWeather = page.locator('.current-weather');
    await expect(currentWeather).toBeVisible();
    await expect(currentWeather.locator('h2')).toHaveText('London');
    await expect(currentWeather.locator('.current-weather-temp')).toHaveText('21°C');
    await expect(currentWeather.locator('.current-weather-description')).toHaveText('Clear Sky');
    await expect(currentWeather).toContainText('Humidity: 55%');
    await expect(currentWeather).toContainText('Wind: 15 km/h');
  });

  test('five-day forecast displays correctly', async ({ page }) => {
    await mockWeatherApi(page);
    await page.goto('/');

    await page.getByPlaceholder('Enter a city name').fill('London');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.locator('.current-weather')).toBeVisible();

    const cards = page.locator('.forecast-card');
    await expect(cards).toHaveCount(5);

    // Spot-check the first day's values against the mocked fixture
    // (high 25 / low 18 / "Clear Sky", from the 2030-06-10 entries above).
    const firstCard = cards.nth(0);
    await expect(firstCard.locator('.forecast-description')).toHaveText('Clear Sky');
    await expect(firstCard.locator('.forecast-high')).toHaveText('25°C');
    await expect(firstCard.locator('.forecast-low')).toHaveText('18°C');

    // Confirm the remaining days appear in the expected order.
    await expect(cards.nth(1).locator('.forecast-description')).toHaveText('Few Clouds');
    await expect(cards.nth(2).locator('.forecast-description')).toHaveText('Light Rain');
    await expect(cards.nth(3).locator('.forecast-description')).toHaveText('Overcast Clouds');
    await expect(cards.nth(4).locator('.forecast-description')).toHaveText('Thunderstorm');
  });

  test('Celsius/Fahrenheit toggle updates displayed temperatures', async ({ page }) => {
    await mockWeatherApi(page);
    await page.goto('/');

    await page.getByPlaceholder('Enter a city name').fill('London');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.locator('.current-weather-temp')).toHaveText('21°C');

    await page.getByRole('button', { name: '°F' }).click();

    // 21.4°C rounds to 71°F; the forecast's first-day high (25°C) becomes 77°F.
    await expect(page.locator('.current-weather-temp')).toHaveText('71°F');
    await expect(page.locator('.forecast-card').first().locator('.forecast-high')).toHaveText('77°F');
    await expect(page.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: '°C' })).toHaveAttribute('aria-pressed', 'false');

    // Switching back to Celsius restores the original values.
    await page.getByRole('button', { name: '°C' }).click();
    await expect(page.locator('.current-weather-temp')).toHaveText('21°C');
  });

  test('an invalid city shows a friendly "not found" error', async ({ page }) => {
    await mockWeatherApi(page, {
      currentStatus: 404,
      currentBody: CITY_NOT_FOUND_RESPONSE,
      forecastStatus: 404,
      forecastBody: CITY_NOT_FOUND_RESPONSE,
    });
    await page.goto('/');

    await page.getByPlaceholder('Enter a city name').fill('asdfghqwerty');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.locator('.error-message')).toHaveText(
      'City not found. Please check the spelling and try again.'
    );
    await expect(page.locator('.current-weather')).toHaveCount(0);
    await expect(page.locator('.forecast-list')).toHaveCount(0);
  });

  test('shows a loading message while the request is pending', async ({ page }) => {
    // A deliberate delay keeps this test deterministic: the loading message
    // must still be visible immediately after submitting, before the
    // (slow) mocked response resolves.
    await mockWeatherApi(page, { delayMs: 1000 });
    await page.goto('/');

    await page.getByPlaceholder('Enter a city name').fill('London');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.locator('.loading-message')).toBeVisible();
    await expect(page.locator('.current-weather')).toHaveCount(0);

    // Once the delayed response resolves, the loading message should go
    // away and real results should appear.
    await expect(page.locator('.loading-message')).toBeHidden({ timeout: 3000 });
    await expect(page.locator('.current-weather')).toBeVisible();
  });
});
