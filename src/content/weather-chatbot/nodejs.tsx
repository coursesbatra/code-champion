import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/weather-chatbot/nodejs.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/weather-chatbot-nodejs/SKILL.md?raw";

// Project code: demos/weather-chatbot/nodejs
import packageJsonSrc from "../../demos/weather-chatbot/nodejs/package.json?raw";
import getWeatherSrc from "../../demos/weather-chatbot/nodejs/src/getWeather.js?raw";
import indexSrc from "../../demos/weather-chatbot/nodejs/src/index.js?raw";

/** One part of index.js, from the line that starts with `from` up to (not including) the line that starts with `to`. */
function part(from: string, to?: string) {
  const start = indexSrc.indexOf(from);
  const end = to ? indexSrc.indexOf(to, start) : indexSrc.length;
  if (start === -1 || end === -1) throw new Error(`index.js has no "${start === -1 ? from : to}".`);
  return indexSrc.slice(start, end).trim();
}

const ENV = `GROQ_API_KEY=your-groq-api-key
WEATHER_API_KEY=your-openweather-api-key`;

const GITIGNORE = `node_modules
.env`;

const CONVERSATION = `[
  { "role": "system", "content": "You are a smart, helpful AI assistant..." },
  { "role": "user", "content": "weather in Delhi" },
  { "role": "system", "content": "Real-time weather data: City: Delhi, Temperature: 19°C..." },
  { "role": "assistant", "content": "It's a mild 19°C in Delhi right now." }
]`;

const EXAMPLE_CHAT = `You> hi

AI> Hi! How can I help you today?

You> weather in Delhi
🔎 Getting live weather for Delhi...

AI> It's 19°C in Delhi right now with a cloudy sky, and it feels like 20°C.

You> exit
Goodbye!`;

export const nodejsWeatherChatbotLesson: Lesson = {
  title: "LLM Hands-On 1: Weather Chatbot in the Terminal",
  subtitle: "Your first AI app: one small Node.js file that chats with you and knows the weather right now.",

  // 1. What is it?
  whatIs: {
    summary:
      "An LLM (large language model) is a program that writes text, like ChatGPT. It's very good with words, but it doesn't know what is happening right now. " +
      "Ask for today's weather and it can only guess. In this project you fix that with one simple idea: your code gets the live weather first and " +
      "adds it to the conversation, so the LLM can read it and answer. No website and no server, just one JavaScript file in the terminal.",
    overview: {
      src: overviewDiagram,
      alt: "Weather Chatbot in the Terminal: You, then index.js, then OpenWeather and Groq LLM. Below: the steps for weather, other question, unknown city.",
    },
    terms: [
      { term: "LLM", meaning: "Large language model: a program that reads text and writes the next text." },
      { term: "Groq", meaning: "A cloud service that runs LLMs very fast, with a free plan. We send it messages, it sends back an answer." },
      { term: "OpenWeather", meaning: "A weather service. We send it a city name, it sends back the live weather." },
      { term: "API", meaning: "A way for one program to ask another program for something, here over the internet." },
      { term: "API key", meaning: "A secret password that tells the service who you are. Never share it." },
      { term: "Prompt", meaning: "The text you send to an LLM." },
      { term: "System message", meaning: "A message from you, the developer, with rules or facts for the AI. The user doesn't write it." },
      { term: "Context", meaning: "Everything the LLM can read for its answer: the rules, the chat so far and the weather data." },
    ],
    problemStatement:
      "Build a chatbot that runs in the terminal. It answers normal questions, and when the user asks about the weather in a city, " +
      "it answers with live data instead of a guess. If something goes wrong (unknown city, wrong key), it shows a clear message and the chat goes on.",
    goals: [
      "Send your first message to an LLM and read the answer",
      "Keep a conversation, so the AI remembers what was said",
      "Get live data from a weather API with axios",
      "Give that data to the LLM as context",
      "Keep API keys safe in a .env file",
    ],
    statusCodes: [200, 401, 404, 429],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "Basic JavaScript",
      why: "You should know variables, functions, arrays and objects. It helps if you have seen async / await. No AI knowledge needed!",
    },
    { name: "Node.js 22 or newer", why: "Runs JavaScript outside the browser.", check: "node -v", link: "https://nodejs.org" },
    {
      name: "A free Groq API key",
      why: "Lets your code use the LLM. Sign in, click Create API Key and copy it right away: it's shown only once.",
      link: "https://console.groq.com/keys",
    },
    {
      name: "A free OpenWeather API key",
      why: "Lets your code read live weather. Create it early: a new key can take a couple of hours to start working.",
      link: "https://home.openweathermap.org/api_keys",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Your script is in the middle and does the work. It decides if the question is about weather, gets the data, and gives everything to the LLM. " +
      "The LLM only writes the answer.",
    nodes: [
      { id: "user", label: "You", icon: "👤" },
      { id: "script", label: "index.js", icon: "📜" },
      { id: "weather", label: "OpenWeather", icon: "🌦️" },
      { id: "groq", label: "Groq LLM", icon: "🧠" },
    ],
    flows: [
      {
        name: "Weather question",
        steps: [
          { from: "user", to: "script", label: "You type \"weather in Delhi\" and press Enter." },
          { from: "script", to: "weather", label: "The word \"weather\" is found, the city is Delhi: get the live weather." },
          { from: "weather", to: "script", label: "Temperature, humidity and condition come back." },
          { from: "script", to: "groq", label: "Send the conversation, now with the weather data inside." },
          { from: "groq", to: "script", label: "The LLM writes a friendly answer from the real numbers." },
          { from: "script", to: "user", label: "AI> It's 19°C in Delhi right now..." },
        ],
      },
      {
        name: "Normal question",
        steps: [
          { from: "user", to: "script", label: "You type \"explain React hooks\"." },
          { from: "script", to: "groq", label: "No weather word, so the question goes straight to the LLM." },
          { from: "groq", to: "script", label: "The LLM answers from what it learned in training." },
          { from: "script", to: "user", label: "The answer appears in the terminal." },
        ],
      },
      {
        name: "City not found",
        steps: [
          { from: "user", to: "script", label: "You type \"weather in Zzqxyz\"." },
          { from: "script", to: "weather", label: "Ask for the weather in Zzqxyz." },
          { from: "weather", to: "script", label: "404: city not found." },
          { from: "script", to: "groq", label: "Tell the LLM: \"No weather data. Reason: city not found\"." },
          { from: "groq", to: "script", label: "It explains the problem instead of inventing weather." },
          { from: "script", to: "user", label: "You can try again with another city." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro: "Only one program with a few small functions, plus two services on the internet.",
    layers: [
      { name: "Terminal chat", description: "Reads what you type and prints the answer.", items: ["readline", "You>", "AI>"] },
      {
        name: "Chat logic",
        description: "Handles one question from start to end and remembers the conversation.",
        items: ["sendMessage", "conversation"],
      },
      {
        name: "Helpers",
        description: "Small functions, each with one job.",
        items: ["detectWeatherIntent", "extractCity", "createWeatherMessage", "getWeather", "askGroq"],
      },
      { name: "Outside services", description: "Called over the internet with an API key.", items: ["OpenWeather API", "Groq API"] },
    ],
    scenarios: [
      {
        title: "Say hi",
        given: "The chatbot is running.",
        steps: ["Type: hi"],
        result: "A friendly answer. The weather API is not called.",
      },
      {
        title: "Weather in a city",
        given: "Both API keys work.",
        steps: ["Type: What's the weather in New York today?"],
        result: "\"Getting live weather for New York...\" and then an answer with real numbers.",
      },
      {
        title: "Follow-up question",
        given: "You just asked about Delhi.",
        steps: ["Type: should I wear a jacket?"],
        result: "The AI still knows Delhi's weather, because the whole conversation is sent every time.",
      },
      {
        title: "No city",
        given: "A new chat.",
        steps: ["Type: what's the weather?"],
        result: "No city is found, so the AI should ask you for one.",
      },
      {
        title: "Wrong weather key",
        given: "WEATHER_API_KEY has a typo, or it's brand new.",
        steps: ["Type: weather in Delhi"],
        result: "\"Weather API failed: Invalid API key...\" and the AI says it has no weather data. The chat goes on.",
      },
      {
        title: "What this simple version can't do",
        given: "The script only looks for three words: weather, temperature and forecast.",
        steps: ["Type: Is it hot in Mumbai?"],
        result: "No weather word, so no live data is fetched. In LLM Hands-On 2 the LLM itself decides when it needs the weather.",
      },
    ],
  },

  // 4b. LLD
  lld: {
    intro: "The functions of index.js and who calls whom. sendMessage is the boss: it calls the helpers in the right order.",
    classDiagram: {
      classes: [
        {
          id: "rl",
          name: "rl",
          stereotype: "readline",
          attributes: ["- prompt = \"You> \""],
          methods: ["+ on(\"line\"): one question", "+ on(\"close\"): Goodbye!"],
          col: 0,
          row: 0,
        },
        {
          id: "send",
          name: "sendMessage",
          stereotype: "function",
          attributes: [],
          methods: ["+ sendMessage(text): Promise<string>"],
          col: 1,
          row: 0,
        },
        {
          id: "conversation",
          name: "conversation",
          stereotype: "array",
          attributes: ["role: system | user | assistant", "content: string"],
          methods: [],
          col: 1,
          row: 1,
        },
        {
          id: "city",
          name: "understand the question",
          stereotype: "functions",
          attributes: [],
          methods: ["+ detectWeatherIntent(text): boolean", "+ extractCity(text): string | null"],
          col: 2,
          row: 0,
        },
        {
          id: "groq",
          name: "askGroq",
          stereotype: "function",
          attributes: ["- model: string"],
          methods: ["+ askGroq(): Promise<string>"],
          col: 2,
          row: 1,
        },
        {
          id: "weather",
          name: "weather",
          stereotype: "functions",
          attributes: [],
          methods: ["+ createWeatherMessage(city): Promise<string>", "+ getWeather(city): Promise<object>"],
          col: 2,
          row: 2,
        },
      ],
      relations: [
        { from: "rl", to: "send", kind: "uses", label: "calls" },
        { from: "send", to: "city", kind: "uses", label: "1. checks" },
        { from: "send", to: "weather", kind: "uses", label: "2. gets data" },
        { from: "send", to: "groq", kind: "uses", label: "3. asks" },
        { from: "send", to: "conversation", kind: "has", label: "adds messages" },
      ],
    },
    sequences: [
      {
        name: "Weather question",
        participants: [
          { id: "user", label: "You" },
          { id: "send", label: "sendMessage" },
          { id: "weather", label: "createWeatherMessage" },
          { id: "groq", label: "askGroq" },
        ],
        messages: [
          { from: "user", to: "send", label: "\"weather in Delhi\"" },
          { from: "send", to: "send", label: "push the user message" },
          { from: "send", to: "send", label: "extractCity(text) → \"Delhi\"" },
          { from: "send", to: "weather", label: "createWeatherMessage(\"Delhi\")" },
          { from: "weather", to: "send", label: "\"Real-time weather data: …\"", reply: true },
          { from: "send", to: "send", label: "push the weather (role: system)" },
          { from: "send", to: "groq", label: "askGroq()" },
          { from: "groq", to: "send", label: "the answer", reply: true },
          { from: "send", to: "send", label: "push the answer (role: assistant)" },
          { from: "send", to: "user", label: "AI> …", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "One job per function", how: "Finding the city, getting the weather and asking Groq are separate, so each is easy to read and test." },
      { principle: "Keep secrets out of the code", how: "Keys live in .env, and .gitignore keeps that file out of Git." },
      { principle: "Give facts, don't hope", how: "The weather is added to the conversation. When there is none, we tell the LLM that too, so it doesn't guess." },
      { principle: "Keep it simple", how: "One file is enough for a program this small. Project 2 splits it into layers." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs your script", link: "https://nodejs.org" },
      { name: "Groq API key", version: "free plan", why: "Lets you use the LLM", link: "https://console.groq.com/keys" },
      { name: "OpenWeather API key", version: "free plan", why: "Gives you live weather", link: "https://home.openweathermap.org/api_keys" },
    ],
    dependencies: [
      { name: "axios", kind: "dependency", why: "Sends requests to the weather API and to Groq" },
      { name: "dotenv", kind: "dependency", why: "Reads your API keys from the .env file" },
    ],
    commands: [
      { label: "Create the project folder", command: "mkdir weatherchatbot\ncd weatherchatbot\nmkdir src" },
      { label: "Create package.json and install the 2 packages", command: "npm init -y\nnpm install axios dotenv" },
    ],
    note: "readline, which reads what you type, is already part of Node.js. Nothing to install for it.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Look at the folders",
      description: "Just two JavaScript files. getWeather.js is a small test, and index.js is the chatbot.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `weatherchatbot/
├── src/
│   ├── getWeather.js    # Test: is my weather key working?
│   └── index.js         # The chatbot ⭐
├── .env                 # Your secret keys
├── .gitignore
└── package.json`,
        },
      ],
    },
    {
      title: "Set up package.json",
      description: "Replace the generated file with this one. \"type\": \"module\" lets us write import, and the scripts give us short commands.",
      files: [{ file: "package.json", language: "json", code: packageJsonSrc }],
    },
    {
      title: "Add your API keys",
      description: "Paste your two keys into .env, without quotes or spaces. .gitignore makes sure the file is never uploaded to GitHub.",
      files: [
        { file: ".env", language: "ini", code: ENV },
        { file: ".gitignore", language: "text", code: GITIGNORE },
      ],
      tip: "If a key ever gets public, delete it on the website and create a new one.",
    },
    {
      title: "Test the weather API first",
      description: "No AI yet! Run this small file with a city. You should see status 200 and a lot of weather data for that city.",
      files: [{ file: "src/getWeather.js", language: "js", code: getWeatherSrc }],
      command: "npm run weather Mumbai",
      tip: "Do you see \"Invalid API key\"? If your key is new, wait a little and try again. It can take a couple of hours.",
    },
    {
      title: "index.js, part 1: imports, keys and the conversation",
      description:
        "Now the chatbot. Create src/index.js and add the next parts one below the other. " +
        "The conversation array is the memory of your chatbot, and its first message is your rules for the AI.",
      files: [{ file: "src/index.js (part 1)", language: "js", code: part("// Load the API keys", "// ---------- Weather") }],
    },
    {
      title: "index.js, part 2: understand the question",
      description:
        "Is it about weather? And which city? We use small text patterns (regular expressions). " +
        "Don't worry if they look strange: read the comments, they tell you what each one does.",
      files: [{ file: "src/index.js (part 2)", language: "js", code: part("// ---------- Weather", "// Get the live weather") }],
      tip: "\\b means \"whole word only\". Without it, the \"in\" inside \"Berlin\" would confuse our code.",
    },
    {
      title: "index.js, part 3: get the live weather",
      description:
        "getWeather calls the API. createWeatherMessage picks the five useful facts and writes them as text, because text is what an LLM reads. " +
        "If the call fails, we tell the AI that too, so it doesn't make up an answer.",
      files: [{ file: "src/index.js (part 3)", language: "js", code: part("// Get the live weather", "// ---------- Groq") }],
    },
    {
      title: "index.js, part 4: ask the LLM",
      description:
        "This is the AI part, and it's only one request! We send the model name and the conversation, and the answer is in choices[0].message.content. " +
        "temperature controls how creative the AI is: 0 is strict, 1 is more free.",
      files: [{ file: "src/index.js (part 4)", language: "js", code: part("// ---------- Groq", "// One turn of the chat") }],
    },
    {
      title: "index.js, part 5: put it together",
      description: "One question from start to end: save it, add the weather if needed, ask the LLM, save the answer.",
      files: [
        { file: "src/index.js (part 5)", language: "js", code: part("// One turn of the chat", "// ---------- Chat in the terminal") },
        { file: "The conversation after one question (example)", language: "json", code: CONVERSATION },
      ],
      tip: "The user never sees the weather message, but the LLM reads it. That's the trick of this whole project.",
    },
    {
      title: "index.js, part 6: chat in the terminal",
      description: "readline waits for you to press Enter, then runs our code. If something fails, we show the error and the chat goes on.",
      files: [{ file: "src/index.js (part 6)", language: "js", code: part("// ---------- Chat in the terminal") }],
    },
    {
      title: "Run it and say hi!",
      description: "Start the chatbot and try the examples. The AI's exact words will be different each time. You just built your first LLM app. Well done!",
      command: "npm start",
      files: [{ file: "Example chat", language: "text", code: EXAMPLE_CHAT }],
      tip: "Does Groq say the model doesn't exist? Pick a new name from console.groq.com/docs/models and change the model line.",
    },
    {
      title: "Check your code: the full index.js",
      description: "All six parts together. Compare it with yours if something doesn't work.",
      files: [{ file: "src/index.js", language: "js", code: indexSrc }],
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "This chatbot runs in your terminal, so there is no page to preview: the last steps of the Walkthrough show an example chat. " +
      "Build it yourself first if you can, it's a small project. Or use the skill below (with Claude Code or GitHub Copilot) to build it in your own folder.",
    screenshots: [],
    skill: {
      name: "weather-chatbot-nodejs",
      description: "Builds the terminal chatbot with axios and dotenv. You add your own Groq and OpenWeather keys to .env.",
      content: skillSrc,
    },
    nextSteps: [
      "Change the system message so the AI talks like a pirate. See how much one sentence can do!",
      "Add the wind speed (weather.wind.speed) to the weather data.",
      "Add the word \"umbrella\" to detectWeatherIntent and ask \"Do I need an umbrella in London?\"",
      "Add a \"clear\" command that empties the conversation but keeps the first system message.",
      "Ready for more? In LLM Hands-On 2 you build a web chat with React, where the LLM asks for the weather by itself.",
    ],
  },
};

export default nodejsWeatherChatbotLesson;
