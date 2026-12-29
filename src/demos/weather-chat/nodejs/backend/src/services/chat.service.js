import { env } from "../config/env.js";
import { groq } from "../config/groq.js";
import { runTool, toolDefinitions } from "../tools/index.js";
import { HttpError } from "../utils/HttpError.js";

/** Stops the loop if the LLM keeps asking for tools. */
const MAX_ROUNDS = 5;

const SYSTEM_PROMPT = `You are a friendly weather assistant.
- For any question about current weather, call get_current_weather. Never guess the weather.
- If no city is given, ask which city.
- If a tool returns an error, explain it in simple words.
- You only know the weather right now, not forecasts or past weather. Say so if asked.
- Answer in 1 to 3 short sentences of plain text, without Markdown.`;

/**
 * The tool-calling loop: ask the LLM → run the tools it asks for → send the results back → repeat until it answers.
 * Returns the reply and the tool calls, so the UI can show where the data came from.
 */
export async function chat(history) {
  const messages = [{ role: "system", content: SYSTEM_PROMPT }, ...history];
  const toolCalls = [];

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const completion = await groq.chat.completions.create({
      model: env.groqModel,
      messages,
      tools: toolDefinitions,
      temperature: 0.2, // low = steady, factual answers
      max_completion_tokens: 1024,
    });
    const message = completion.choices[0].message;

    // No tool requested: this is the final answer.
    if (!message.tool_calls?.length) {
      if (!message.content) throw new HttpError(502, "The AI sent an empty answer. Please try again.");
      return { reply: message.content, toolCalls };
    }

    // The LLM only ASKS for a tool. Our server runs it and sends the result back.
    messages.push(message);
    const outcomes = await Promise.all(message.tool_calls.map(runTool));
    outcomes.forEach((outcome, index) => {
      toolCalls.push(outcome);
      messages.push({
        role: "tool",
        tool_call_id: message.tool_calls[index].id, // links the result to the request
        content: JSON.stringify(outcome.result),
      });
    });
  }

  throw new HttpError(502, "The AI needed too many steps. Try a simpler question.");
}
