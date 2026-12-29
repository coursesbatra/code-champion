---
name: weather-chat-nodejs
description: Sets up and builds an intermediate LLM project, a Weather Chat that answers questions with real-time weather, using a Node.js + Express 5 API that calls Groq with tool calling (function calling) and the free Open-Meteo weather API, and a React + TypeScript + Vite chat UI, following the design of the website lesson /learn/nodejs/weather-chat. Asks for the user's Groq API key location instead of creating an account. Use when the user wants to create, scaffold or rebuild the React + Express + Groq real-time weather chat project.
---

# Weather Chat: React + Node.js (Express) + Groq tool calling

Build two apps in one folder: an API (`backend/`) that lets an LLM call a live weather tool, and a React
chat (`frontend/`) that talks only to that API.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `weather-chat-app` |
| Do you have a Groq API key? | no: use the placeholder below |
| Build it all now, or teach step by step? | build |

### API key: never in the chat, never in code

- Ask the user to paste the key into `backend/.env` themselves, not into the chat.
- Write this placeholder, finish the build, and tell the user:
  "Create a free key at https://console.groq.com/keys, put it in `backend/.env` (`GROQ_API_KEY`), then run `npm run dev`."
  ```
  GROQ_API_KEY=your-groq-api-key
  ```
- Never print, log or commit the key, and never put it in `frontend/`.
- Open-Meteo needs no key (free for non-commercial use).

## 2. Stack

- **Backend:**
  - Node.js 22+, Express 5 (ES modules)
  - only three packages: `express`, `cors` and `groq-sdk`
  - no dotenv, nodemon or axios: use `--env-file`, `--watch` and the built-in `fetch`
  - default model `openai/gpt-oss-120b`. Models get retired: check https://console.groq.com/docs/models if it fails.
- **Frontend:** the Vite `react-ts` template, no extra packages, CSS Modules.

## 3. Specification

Base URL `http://localhost:8000/api`. Every error is JSON `{ "message": "..." }`.

| Method | URL | Body | Success | Errors |
|--------|-----|------|---------|--------|
| POST | `/chat` | `{ messages: [{ role, content }] }` | 200 `{ reply, toolCalls: [{ name, args, result }] }` | 400, 429, 500, 502 |
| GET | `/health` | | 200 | |

- **Validation (400):**
  - not a list, or empty: "messages must be a non-empty list."
  - more than 20: "Send at most 20 messages."
  - a role other than user / assistant: "Message role must be user or assistant."
  - empty content: "Message is required."
  - longer than 8000 characters: "Message must be 8000 characters or less."
  - last message not from the user: "The last message must be from the user."
  - bad JSON: "Request body must be valid JSON."
- **Groq errors:**
  - 401 → 500 "The Groq API key is not valid. Check GROQ_API_KEY in backend/.env."
  - 429 → 429 "Groq's free limit is reached. Wait a minute and try again."
  - anything else → 502 "The AI service could not answer. Please try again."
- **Other errors:** unknown URL → 404 `Route {METHOD} {url} not found.`; unexpected → 500 with a safe message, logged on the server.
- **Tool `get_current_weather({ city })`:** `city` is the English city name without the country.
  1. `https://geocoding-api.open-meteo.com/v1/search?name=…&count=1` gives latitude and longitude (keep only the text before a comma). No result: `City "…" was not found.`
  2. `https://api.open-meteo.com/v1/forecast` with `current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
  3. Return `{ city, country, localTime, condition, temperatureC, feelsLikeC, humidityPercent, windKmh }`. `condition` is the WMO `weather_code` in words.
- **Tool-calling loop** (at most 5 rounds):
  1. Send system prompt + history + tool definitions to Groq (`temperature: 0.2`, `max_completion_tokens: 1024`).
  2. No `tool_calls` in the answer: return its content.
  3. Otherwise push the assistant message, run all its tool calls in parallel, push one `{ role: "tool", tool_call_id, content }` per call (content is a JSON string), and repeat.
  4. After 5 rounds: 502 "The AI needed too many steps. Try a simpler question."
- **System prompt:** always use the tool for current weather, never guess; ask for the city if missing; explain tool errors simply; only current weather, no forecasts; 1 to 3 short sentences, no Markdown.
- **UI:** title, three example questions on an empty chat, user / assistant bubbles, "Thinking…", a red error box, and an expandable `🔧 get_current_weather({"city":"Delhi"})` box with the raw result on each answer that used a tool.

## 4. Structure

```
weather-chat-app/
├── backend/
│   ├── .env, .gitignore, package.json      # scripts: dev, start
│   └── src/
│       ├── config/env.js                   # PORT, GROQ_API_KEY (required), GROQ_MODEL, CORS_ORIGIN
│       ├── config/groq.js                  # one Groq client (30 s timeout)
│       ├── services/weather.service.js     # Open-Meteo: city → coordinates → weather
│       ├── tools/index.js                  # tool definitions + runTool()
│       ├── services/chat.service.js        # the tool-calling loop
│       ├── middlewares/validateChat.js     # checks the conversation
│       ├── middlewares/errorHandler.js     # notFound + Groq errors
│       ├── utils/HttpError.js
│       ├── controllers/chat.controller.js
│       ├── routes/chat.routes.js
│       ├── app.js
│       └── server.js
└── frontend/src/
    ├── types/chat.ts                       # ChatMessage, ToolCall, ChatResponse
    ├── services/chatApi.ts                 # sendChat(): the only file that knows the URL
    ├── hooks/useChat.ts                    # messages, loading, error, send()
    └── components/                         # Button, ChatApp, ChatForm, MessageList
```

- `backend/.env`: `PORT=8000`, `GROQ_API_KEY=…`, `GROQ_MODEL=openai/gpt-oss-120b`, `CORS_ORIGIN=http://localhost:5173`
- `frontend/.env`: `VITE_API_URL=http://localhost:8000/api`
- `backend/.gitignore` must contain `node_modules` and `.env`.

## 5. Rules

- The browser never calls Groq. The key stays in the backend.
- Accept only `user` and `assistant` roles from the client; the server adds the system prompt.
- Treat tool arguments as untrusted input: parse JSON safely, check them, and only run tools from a fixed list.
- `runTool` never throws: it returns `{ error }` as the result, so the LLM can explain it.
- The LLM is stateless: the frontend sends the last 10 messages every time.
- On failure, the UI removes the unanswered question and puts the text back in the input.

## 6. Build steps

1. Check `node -v` (22 or newer).
2. Create `backend/`: `npm init -y`, `npm install express cors groq-sdk`, set `"type": "module"` and the scripts
   `node --watch --env-file=.env src/server.js` (dev) and `node --env-file=.env src/server.js` (start), write `.env` and `.gitignore`.
3. Write the backend: env → groq → weather.service → tools → chat.service → middlewares → controller → routes → app → server.
4. Create the frontend: `npm create vite@latest frontend -- --template react-ts`, `npm install`, delete `src/App.css` and `src/assets/`,
   write the files, run `npm run build` (it must pass).
5. Run `npm run dev` in both folders.

## 7. Verify

1. Without a key: call `getCurrentWeather("Delhi")` in a one-line Node script; it returns live data.
2. With a key, `POST /api/chat`:
   - "What's the weather in Delhi?": 200, with one entry in `toolCalls`
   - "Is it colder in London or Paris?": two tool calls
   - "What's the weather?": asks for a city, no tool call
   - "Weather in Zzqxyz?": 200, explains the city was not found
3. `{}`: 400. A `system` role: 400.
4. In the UI: send a question, open the 🔧 box, then stop the backend and send again to see the error box.

On Windows PowerShell, use `curl.exe`.

## 8. Teaching mode

1. Start with the weather service alone: no AI, just two API calls.
2. Ask the LLM without tools, and see that it can't know today's weather.
3. Add the tool definition, then the loop. Stress that the LLM only asks; our code runs the tool.
4. Finish with the React chat.

The lesson at `/learn/nodejs/weather-chat` is the reference design.
