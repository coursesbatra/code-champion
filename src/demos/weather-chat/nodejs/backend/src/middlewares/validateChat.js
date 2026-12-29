import { HttpError } from "../utils/HttpError.js";

const MAX_MESSAGES = 20;
const MAX_LENGTH = 8000;

/** Checks the conversation and keeps only role and content. */
export function validateChat(req, res, next) {
  const messages = req.body?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    throw new HttpError(400, "messages must be a non-empty list.");
  }
  if (messages.length > MAX_MESSAGES) {
    throw new HttpError(400, `Send at most ${MAX_MESSAGES} messages.`);
  }

  req.chatMessages = messages.map((message) => {
    // Never accept "system" or "tool" from the browser: that would let a user rewrite our rules or fake data.
    if (message?.role !== "user" && message?.role !== "assistant") {
      throw new HttpError(400, "Message role must be user or assistant.");
    }
    if (typeof message.content !== "string" || !message.content.trim()) {
      throw new HttpError(400, "Message is required.");
    }
    if (message.content.length > MAX_LENGTH) {
      throw new HttpError(400, `Message must be ${MAX_LENGTH} characters or less.`);
    }
    return { role: message.role, content: message.content.trim() };
  });

  if (req.chatMessages.at(-1).role !== "user") {
    throw new HttpError(400, "The last message must be from the user.");
  }
  next();
}
