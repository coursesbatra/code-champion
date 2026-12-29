const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

/** Open-Meteo sends the sky as a number (WMO code). We turn it into words. */
const CONDITIONS = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Freezing fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Light freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light rain showers",
  81: "Rain showers",
  82: "Violent rain showers",
  85: "Light snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with light hail",
  99: "Thunderstorm with heavy hail",
};

async function getJson(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`, {
    signal: AbortSignal.timeout(8000), // don't wait forever
  });
  if (!response.ok) throw new Error("The weather service is not available right now.");
  return response.json();
}

/** City name → live weather. Two calls: find the coordinates, then read the weather there. */
export async function getCurrentWeather(city) {
  // The search wants only the city, so "Paris, France" becomes "Paris".
  const name = city.split(",")[0].trim();

  const { results } = await getJson(GEOCODING_URL, { name, count: 1 });
  if (!results?.length) throw new Error(`City "${city}" was not found.`);
  const place = results[0];

  const { current } = await getJson(FORECAST_URL, {
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    timezone: "auto",
  });

  return {
    city: place.name,
    country: place.country,
    localTime: current.time,
    condition: CONDITIONS[current.weather_code] ?? "Unknown",
    temperatureC: current.temperature_2m,
    feelsLikeC: current.apparent_temperature,
    humidityPercent: current.relative_humidity_2m,
    windKmh: current.wind_speed_10m,
  };
}
