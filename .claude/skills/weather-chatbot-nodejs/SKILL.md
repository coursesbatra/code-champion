---
name: weather-chatbot-nodejs
description: Sets up and builds a beginner LLM project, a Weather Chatbot that runs in the terminal, using one Node.js script with axios and dotenv that calls the Groq chat API and the OpenWeather API, following the design of the website lesson /learn/nodejs/weather-chatbot. No server, no React and no tool calling. Use when the user wants to create, scaffold or rebuild the beginner terminal weather chatbot with Groq.
---

# Weather Chatbot: Node.js + Groq in the terminal

Build one small Node.js program: the user types a question, the script adds live weather when needed, and an LLM answers.
This is a **beginner** project. Keep it to the files below: no Express, React, SDKs, tool calling or extra layers.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `weatherchatbot` |
| Do you have a Groq API key and an OpenWeather API key? | no: use the placeholders below |
| Build it all now, or teach step by step? | build |

### API keys: never in the chat, never in code

- Ask the user to paste the keys into `.env` themselves, not into the chat. Never print or commit them.
- Write placeholders, finish the build, and tell the user where to get free keys:
  ```
  GROQ_API_KEY=your-groq-api-key
  WEATHER_API_KEY=your-openweather-api-key
  ```
  - Groq: https://console.groq.com/keys
  - OpenWeather: https://home.openweathermap.org/api_keys (a new key can take a couple of hours to start working)

## 2. Stack

- Node.js 22+, ES modules (`"type": "module"`)
- only two packages: `axios` and `dotenv`
- `readline` is built into Node.js
- model `openai/gpt-oss-120b`. Groq retires models: check https://console.groq.com/docs/models if it fails.

## 3. Specification

- **Start:** stop with exit code 1 and `<KEY> missing. Add it to the .env file.` when a key is missing. Then show a welcome text with examples and the prompt `You> `.
- **`conversation`:** an array that starts with a system message: short plain-text answers, explain weather data naturally, it is current weather and not a forecast, never guess the weather, ask for the city when there is no data.
- **`detectWeatherIntent(text)`:** `/weather|temperature|forecast/i`
- **`extractCity(text)`:** remove `? . !` and the words right now / now / today / currently / please. Take the text after `in`, `at` or `for` (whole words). Otherwise take the last word, unless it is a normal word (weather, temperature, forecast, in, at, for, the, is, like, it, outside); then return `null`.
- **`getWeather(city)`:** GET `https://api.openweathermap.org/data/2.5/weather` with axios `params: { q, appid, units: "metric" }`.
- **`createWeatherMessage(city)`:** city, temperature, feels like, humidity and condition as text. On an error, log it and return `No weather data for "<city>". Reason: ...`, so the LLM knows and doesn't guess.
- **`askGroq()`:** POST `https://api.groq.com/openai/v1/chat/completions` with `{ model, messages: conversation, temperature: 0.7 }` and `Authorization: Bearer <key>`. On an error, throw Groq's own message.
- **`sendMessage(text)`:** push the user message; if it is about weather and a city is found, push the weather as a system message; ask Groq; push and return the answer.
- **Chat loop:** print `AI> <answer>`. Errors are printed and the chat continues. Empty input shows the prompt again. `exit`, `quit` or Ctrl + C prints `Goodbye!`.

## 4. Structure

```
weatherchatbot/
├── src/
│   ├── index.js         # the chatbot
│   └── getWeather.js    # small test: is the weather key working?
├── .env                 # GROQ_API_KEY, WEATHER_API_KEY
├── .gitignore           # node_modules and .env
└── package.json         # scripts: start, weather
```

## 5. Rules

- Short functions with one job, and simple comments that explain why.
- Pass the city through axios `params`, never by joining strings: axios makes spaces and symbols safe.
- Never log the API keys or a full axios error (it contains the keys).

## 6. Build steps

1. Check `node -v` (22 or newer).
2. `npm init -y`, `npm install axios dotenv`, set `"type": "module"` and the scripts `node src/index.js` (start) and `node src/getWeather.js` (weather).
3. Write `.gitignore` and `.env`, then `src/getWeather.js`, then `src/index.js`.
4. With real keys, run `npm run weather Mumbai`, then `npm start`.

## 7. Verify

1. Without keys: a clear "missing" message.
2. `npm run weather Mumbai`: status 200 and JSON.
3. In the chat: `hi`, `weather in Delhi`, `weather Berlin`, `What's the weather in New York today?`
4. `what's the weather?`: the AI asks for a city.
5. `weather in Zzqxyz`: "city not found", and the AI does not invent weather.
6. `exit`: Goodbye!

## 8. Teaching mode

1. Test the weather API alone.
2. Chat with Groq without weather, and show that the array is the memory.
3. Add the weather message, and compare answers with and without it.
4. Discuss what keyword matching can't do ("Is it hot in Delhi?", two cities). The next lesson solves that with tool calling.

The lesson at `/learn/nodejs/weather-chatbot` is the reference design.
