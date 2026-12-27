// Load the API keys from the .env file
import "dotenv/config";
// Read what the user types in the terminal
import readline from "readline";
// Call the weather API and the Groq API
import axios from "axios";

const groqApiKey = process.env.GROQ_API_KEY;
const weatherApiKey = process.env.WEATHER_API_KEY;

// Stop early if a key is missing
if (!groqApiKey) {
  console.error("GROQ_API_KEY missing. Add it to the .env file.");
  process.exit(1);
}
if (!weatherApiKey) {
  console.error("WEATHER_API_KEY missing. Add it to the .env file.");
  process.exit(1);
}

// The LLM we use. Groq retires old models, so check console.groq.com/docs/models if it stops working.
const model = "openai/gpt-oss-120b";

// The conversation so far. The LLM has no memory, so we send this whole list every time.
// The first message (role "system") tells the AI how to behave.
const conversation = [
  {
    role: "system",
    content:
      "You are a smart, helpful AI assistant. Answer in short, plain text without Markdown. " +
      "When real-time weather data is provided, explain it naturally. It is the weather right now, not a forecast. " +
      "Never guess the weather. If you have no data, ask for the city.",
  },
];

// ---------- Weather ----------

// Is the user asking about the weather?
function detectWeatherIntent(text) {
  return /weather|temperature|forecast/i.test(text);
}

// Find the city: "weather in Delhi?" → "Delhi", "weather Berlin" → "Berlin"
function extractCity(text) {
  const cleaned = text
    .replace(/[?.!]+/g, " ") // remove ? . !
    .replace(/\b(right now|now|today|currently|please)\b/gi, " ") // remove words that are not part of the city
    .trim();

  // Best case: the city comes after "in", "at" or "for"
  const match = cleaned.match(/\b(?:in|at|for)\s+(.+)$/i);
  if (match) return match[1].trim();

  // Otherwise use the last word, unless it is a normal word like "weather"
  const lastWord = cleaned.split(/\s+/).at(-1);
  const isNormalWord = /^(weather|temperature|forecast|in|at|for|the|is|like|it|outside)$/i.test(lastWord);
  return isNormalWord ? null : lastWord;
}

// Get the live weather from OpenWeather
async function getWeather(city) {
  const response = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
    params: { q: city, appid: weatherApiKey, units: "metric" },
  });
  return response.data;
}

// Turn the weather into a message for the AI. If something fails, tell the AI that too, so it doesn't guess.
async function createWeatherMessage(city) {
  try {
    const weather = await getWeather(city);
    return `Real-time weather data:
City: ${weather.name}
Temperature: ${weather.main.temp}°C
Feels like: ${weather.main.feels_like}°C
Humidity: ${weather.main.humidity}%
Condition: ${weather.weather[0].description}`;
  } catch (err) {
    const reason = err.response?.data?.message ?? err.message;
    console.error("Weather API failed:", reason);
    return `No weather data for "${city}". Reason: ${reason}`;
  }
}

// ---------- Groq ----------

// Send the conversation to Groq and return the AI's answer
async function askGroq() {
  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      { model, messages: conversation, temperature: 0.7 },
      { headers: { Authorization: `Bearer ${groqApiKey}` } },
    );
    return response.data.choices[0].message.content;
  } catch (err) {
    throw new Error(err.response?.data?.error?.message ?? err.message);
  }
}

// One turn of the chat: question → (weather) → answer
async function sendMessage(text) {
  conversation.push({ role: "user", content: text });

  if (detectWeatherIntent(text)) {
    const city = extractCity(text);
    if (city) {
      console.log(`🔎 Getting live weather for ${city}...`);
      conversation.push({ role: "system", content: await createWeatherMessage(city) });
    }
  }

  const answer = await askGroq();
  conversation.push({ role: "assistant", content: answer });
  return answer;
}

// ---------- Chat in the terminal ----------

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "You> ",
});

console.log("================================");
console.log(" Groq AI Chat Started");
console.log("================================");
console.log("Examples:");
console.log("- hi");
console.log("- weather in Delhi");
console.log("- temperature in Mumbai");
console.log("- explain React hooks");
console.log("Type 'exit' to quit");
console.log("================================");
rl.prompt();

// Runs every time the user presses Enter
rl.on("line", async (line) => {
  const text = line.trim();

  if (!text) {
    rl.prompt();
    return;
  }
  if (["exit", "quit"].includes(text.toLowerCase())) {
    rl.close();
    return;
  }

  try {
    const answer = await sendMessage(text);
    console.log(`\nAI> ${answer}\n`);
  } catch (err) {
    console.error(`\nError: ${err.message}\n`);
  }
  rl.prompt();
});

// Runs on exit, quit or Ctrl + C
rl.on("close", () => {
  console.log("Goodbye!");
  process.exit(0);
});
