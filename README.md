# Weather Forecast App

A responsive weather forecast application built with React and Vite. Search for any city to see its current weather and a five-day forecast, using live data from the [OpenWeatherMap API](https://openweathermap.org/api).

This project was built as part of an AI Software Development course.

## Live Demo

[View the Weather Forecast App](https://weather-forecast-app-seven-gray.vercel.app)

## Features

- Search for weather by city name
- Current weather: temperature, description, humidity and wind speed
- Five-day forecast with daily high and low temperatures
- Celsius / Fahrenheit toggle
- Colourful weather icons that match the actual conditions, including day and night variations
- Loading message while weather data is being fetched
- Friendly error messages (for example, city not found, network problems or an invalid API key)
- Responsive layout for desktop, tablet and mobile

## Prerequisites

Before you start, you will need:

- **Node.js** version 20.19 or newer, or 22.12 or newer. You can download Node.js from [nodejs.org](https://nodejs.org/).
- **npm** (included with Node.js).

  To check which versions you have installed, run:

  ```bash
  node -v
  npm -v
  ```

- **A free OpenWeatherMap API key.** Create an account at [openweathermap.org](https://openweathermap.org/), then find your key on the **API keys** page of your account. New keys can take a little while (sometimes a couple of hours) to become active.

## Setup

### 1. Get the code

Clone the repository and move into the project folder:

```bash
git clone https://github.com/A-aronScott/weather-forecast-app.git
cd weather-forecast-app
```

### 2. Install dependencies

```bash
npm install
```

This downloads all the libraries listed in `package.json` into a `node_modules` folder.

### 3. Add your API key

The app reads your API key from a file called `.env`, which is kept on your computer and is **not** committed to Git.

1. Make a copy of the example file and name it `.env`:

   ```bash
   cp .env.example .env
   ```

2. Open `.env` and replace `your_api_key_here` with your own API key:

   ```
   VITE_OPENWEATHER_API_KEY=your_api_key_here
   ```

The variable name must start with `VITE_`, because Vite only makes variables with that prefix available to the app.

> **Tip:** If you change `.env` while the development server is running, stop the server and start it again so it picks up the new value.

## Running the App

Start the development server:

```bash
npm run dev
```

Vite prints a local address in the terminal (usually `http://localhost:5173`). Open it in your browser, type a city name and press **Search**.

The page updates automatically when you save changes to the code. Press `Ctrl + C` in the terminal to stop the server.

### Other useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates an optimised production build in the `dist` folder |
| `npm run preview` | Serves the production build locally so you can check it |
| `npm run lint` | Checks the code for common problems using ESLint |
| `npm run test:e2e` | Runs the Playwright end-to-end tests |

## Running the Tests

The project uses [Playwright](https://playwright.dev/) for end-to-end tests. These tests open the app in a real browser and check that it behaves correctly.

### 1. Install the Chromium browser (first time only)

Playwright needs its own copy of the Chromium browser. Install it once with:

```bash
npx playwright install chromium
```

### 2. Run the tests

```bash
npm run test:e2e
```

Playwright starts the development server automatically (on port 4173), runs the tests and then shuts the server down.

The tests use **mocked (fake) API responses**, so they:

- do **not** need an API key
- do **not** use any of your OpenWeatherMap API quota
- give the same results every time

The six tests check that the app loads, that a city search shows the current weather, that the five-day forecast displays correctly, that the °C/°F toggle works, that an invalid city shows an error message, and that a loading message appears while data is being fetched.

After each run, Playwright saves an HTML report of the results (it opens automatically if a test fails). You can open it at any time with:

```bash
npx playwright show-report
```

## Libraries and Tools

| Library / tool | Purpose |
|---|---|
| [React](https://react.dev/) | JavaScript library for building the user interface from reusable components |
| [Vite](https://vite.dev/) | Development server and build tool; provides fast reloading while coding |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | Lets Vite understand React's JSX syntax |
| [Playwright](https://playwright.dev/) (`@playwright/test`) | End-to-end testing in a real browser |
| [ESLint](https://eslint.org/) | Checks the code for errors and common mistakes, with plugins for React Hooks and React Refresh |
| [OpenWeatherMap API](https://openweathermap.org/api) | External service that provides the weather data and weather icons |

Styling is written in plain CSS. No CSS framework is used.

## Project Structure

The main files and folders are:

```
weather-forecast-app/
├── index.html                  # The HTML page that loads the React app
├── package.json                # Project information, scripts and dependencies
├── vite.config.js              # Vite configuration
├── eslint.config.js            # ESLint configuration
├── playwright.config.js        # Playwright test configuration
├── .env.example                # Template showing which environment variable is needed
├── tests/
│   └── weather-app.spec.js     # Playwright end-to-end tests
└── src/
    ├── main.jsx                # Entry point: starts React and renders <App />
    ├── App.jsx                 # Main component: holds the app's state and search logic
    ├── App.css                 # Styles for the layout, cards, buttons and icons
    ├── index.css               # Global styles: colour theme and typography
    ├── components/             # Reusable UI pieces
    ├── services/
    │   └── weatherApi.js       # Talks to the OpenWeatherMap API
    ├── utils/
    │   ├── transformWeatherData.js
    │   └── convertTemp.js
    └── data/
        └── sampleWeather.js    # Sample data from early development
```

### How the code fits together

1. The user types a city into **`SearchBar`**.
2. **`App.jsx`** calls **`weatherApi.js`**, which requests the current weather and the forecast from OpenWeatherMap.
3. The raw API responses are passed to **`transformWeatherData.js`**, which converts them into simple objects that the components can display.
4. **`App.jsx`** stores the results and passes them to the display components.

Keeping the API code, the data conversion and the display separate means each part has one job and can be changed without affecting the others.

### Components (`src/components/`)

| Component | What it does |
|---|---|
| `SearchBar.jsx` | City search form |
| `UnitToggle.jsx` | Buttons to switch between °C and °F |
| `CurrentWeather.jsx` | Shows the city, temperature, icon, description, humidity and wind |
| `ForecastList.jsx` | Displays the five-day forecast section |
| `ForecastCard.jsx` | One day of the forecast: day name, icon, description, high and low |
| `WeatherIcon.jsx` | Shows the OpenWeatherMap icon for a weather code |
| `LoadingMessage.jsx` | Message shown while data is loading |
| `ErrorMessage.jsx` | Friendly error message shown when something goes wrong |

### Services and utilities

- **`services/weatherApi.js`** builds the API request URLs, sends the requests and turns HTTP errors (such as "city not found" or "invalid API key") into clear messages for the user.
- **`utils/transformWeatherData.js`** converts OpenWeatherMap's detailed responses into simple data. It groups the 3-hour forecast entries into days, works out each day's high and low temperatures, and converts wind speed from m/s to km/h.
- **`utils/convertTemp.js`** converts temperatures between Celsius and Fahrenheit.

### Sample data

**`data/sampleWeather.js`** contains example weather data that was used to build the interface before the real API was connected. The app no longer uses it, but it is kept for reference.

## Security Note

Your `.env` file is listed in `.gitignore`, so your API key is **not** committed to Git or uploaded to GitHub.

However, this is a browser-only app with no back-end server. When Vite builds the app, the value of `VITE_OPENWEATHER_API_KEY` is **included in the JavaScript that is sent to the browser**. Anyone who uses a deployed version of the app could find the key using the browser's developer tools, so a `VITE_` variable is **not truly secret**.

This is acceptable for a learning project that uses a free API key. A production app would usually keep the key on a back-end server (or serverless function) that requests the weather data on the browser's behalf, so the key never reaches the user's browser.
