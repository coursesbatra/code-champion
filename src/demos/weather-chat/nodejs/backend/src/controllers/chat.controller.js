import * as chatService from "../services/chat.service.js";

// Controllers only handle HTTP: read the request, call the service, send the response.
// Express 5 passes errors from async functions to the error handler automatically.

export async function sendMessage(req, res) {
  res.json(await chatService.chat(req.chatMessages));
}
