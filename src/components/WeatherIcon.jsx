// Shows the OpenWeatherMap icon for a weather code (e.g. "10d" or "01n").
// The icon is decorative: the written description next to it is what screen
// readers announce, so the image is hidden from them to avoid repetition.
function WeatherIcon({ iconCode, className, size }) {
  // No code from the API → render nothing (no empty circle, no broken image).
  if (!iconCode) return null;

  return (
    <div className={className} aria-hidden="true">
      <img
        src={`https://openweathermap.org/img/wn/${iconCode}@2x.png`}
        alt=""
        width={size}
        height={size}
      />
    </div>
  );
}

export default WeatherIcon;
