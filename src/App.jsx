import { useState } from 'react'
import CurrentWeather from './components/CurrentWeather'
import ForecastList from './components/ForecastList'
import SearchBar from './components/SearchBar'
import UnitToggle from './components/UnitToggle'
import LoadingMessage from './components/LoadingMessage'
import ErrorMessage from './components/ErrorMessage'
import { fetchCurrentWeather, fetchForecast } from './services/weatherApi'
import { transformCurrentWeather, transformForecast } from './utils/transformWeatherData'
import './App.css'

function App() {
  const [unit, setUnit] = useState('C')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentWeather, setCurrentWeather] = useState(null)
  const [forecast, setForecast] = useState(null)

  async function handleSearch(city) {
    setIsLoading(true)
    setError(null)

    try {
      // Fetch both endpoints together; if either fails we show one error.
      const [currentData, forecastData] = await Promise.all([
        fetchCurrentWeather(city),
        fetchForecast(city),
      ])

      setCurrentWeather(transformCurrentWeather(currentData))
      setForecast(transformForecast(forecastData))
    } catch (err) {
      setError(err.message)
      setCurrentWeather(null)
      setForecast(null)
    } finally {
      setIsLoading(false)
    }
  }

  function handleUnitChange(newUnit) {
    setUnit(newUnit)
  }

  const hasResults = currentWeather && forecast

  return (
    <>
      <h1>Weather Forecast</h1>
      <SearchBar onSearch={handleSearch} />

      {isLoading && <LoadingMessage />}
      {!isLoading && error && <ErrorMessage message={error} />}

      {!isLoading && !error && (
        <>
          {!hasResults && (
            <p className="search-feedback">
              Search for a city above to see the current weather and five-day forecast.
            </p>
          )}

          {hasResults && (
            <>
              <UnitToggle unit={unit} onUnitChange={handleUnitChange} />
              <CurrentWeather weather={currentWeather} unit={unit} />
              <ForecastList forecast={forecast} unit={unit} />
            </>
          )}
        </>
      )}
    </>
  )
}

export default App
