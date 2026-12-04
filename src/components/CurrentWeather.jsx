import { convertTemp } from '../utils/convertTemp';
import WeatherIcon from './WeatherIcon';

function CurrentWeather({ weather, unit }) {
  const { city, temperature, description, iconCode, humidity, windSpeed } = weather;
  const displayTemp = convertTemp(temperature, unit);

  return (
    <section className="current-weather">
      <h2>{city}</h2>

      <p className="current-weather-temp">{displayTemp}°{unit}</p>

      <div className="current-weather-summary">
        <WeatherIcon iconCode={iconCode} className="current-weather-icon" size={64} />
        <p className="current-weather-description">{description}</p>
      </div>

      <div className="current-weather-details">
        <p>Humidity: {humidity}%</p>
        <p>Wind: {windSpeed} km/h</p>
      </div>
    </section>
  );
}

export default CurrentWeather;
