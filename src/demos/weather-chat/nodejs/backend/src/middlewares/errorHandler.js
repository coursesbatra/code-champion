import Groq from "groq-sdk";

/** Any URL that no route matched. */
export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
}

/** One place that turns every error into a clean JSON response. */
// Express knows this is an error handler because it has 4 parameters.
export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must be valid JSON." });
  }

  // Groq failed: log the details here, send a simple message to the user
  if (err instanceof Groq.APIError) {
    console.error(`Groq error ${err.status ?? ""}: ${err.message}`);
    if (err.status === 401) {
      return res.status(500).json({ message: "The Groq API key is not valid. Check GROQ_API_KEY in backend/.env." });
    }
    if (err.status === 429) {
      return res.status(429).json({ message: "Groq's free limit is reached. Wait a minute and try again." });
    }
    return res.status(502).json({ message: "The AI service could not answer. Please try again." });
  }

  const status = err.status ?? 500;
  if (status === 500) console.error(err); // log real bugs, never send them to the user

  res.status(status).json({
    message: status === 500 ? "Something went wrong on the server." : err.message,
  });
}
