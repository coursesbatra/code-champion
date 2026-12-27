// A small test: is my weather API key working? Run it with: npm run weather Mumbai
import "dotenv/config";
import axios from "axios";

const weatherApiKey = process.env.WEATHER_API_KEY;
if (!weatherApiKey) {
  console.error("WEATHER_API_KEY missing. Add it to the .env file.");
  process.exit(1);
}

// The words after the file name, or Delhi if there are none
const city = process.argv.slice(2).join(" ") || "Delhi";

console.log("Calling OpenWeather for:", city);

try {
  const response = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
    params: { q: city, appid: weatherApiKey, units: "metric" },
  });
  console.log("Status:", response.status);
  console.log(JSON.stringify(response.data, null, 2));
} catch (err) {
  console.error("Request failed:", err.response?.data?.message ?? err.message);
  process.exit(1);
}
