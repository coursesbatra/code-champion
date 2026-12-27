import { getCurrentWeather } from "../services/weather.service.js";

/** What the LLM sees: the name, purpose and parameters of each tool. It never sees our code. */
export const toolDefinitions = [
  {
    type: "function",
    function: {
      name: "get_current_weather",
      description: "Get the live weather for one city: temperature, condition, humidity and wind.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "City name in English, without the country, e.g. \"Delhi\"" },
        },
        required: ["city"],
      },
    },
  },
];

/** Tool name → the function that really runs on our server. */
const handlers = {
  get_current_weather: ({ city }) => {
    // The LLM wrote these arguments, so check them like any other input.
    if (typeof city !== "string" || !city.trim()) throw new Error("city is required.");
    return getCurrentWeather(city);
  },
};

/** Runs one tool call. An error is returned as data, so the LLM can explain it to the user. */
export async function runTool(toolCall) {
  const { name, arguments: json } = toolCall.function;
  let args = {};
  try {
    args = JSON.parse(json);
    if (!Object.hasOwn(handlers, name)) throw new Error(`Unknown tool: ${name}`);
    return { name, args, result: await handlers[name](args) };
  } catch (err) {
    return { name, args, result: { error: err.message } };
  }
}
