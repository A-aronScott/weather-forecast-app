import { convertTemp } from '../utils/convertTemp';
import WeatherIcon from './WeatherIcon';

function ForecastCard({ forecastDay, unit }) {
  const { day, high, low, description, iconCode } = forecastDay;
  const displayHigh = convertTemp(high, unit);
  const displayLow = convertTemp(low, unit);

  return (
    <div className="forecast-card">
      <p className="forecast-day">{day}</p>
      <WeatherIcon iconCode={iconCode} className="forecast-icon" size={48} />
      <p className="forecast-description">{description}</p>
      <p className="forecast-temps">
        <span className="forecast-high">{displayHigh}°{unit}</span>
        <span className="forecast-low">{displayLow}°{unit}</span>
      </p>
    </div>
  );
}

export default ForecastCard;
