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

  const status = err.status ?? 500;
  if (status === 500) console.error(err); // log real bugs, never send them to the user

  res.status(status).json({
    message: status === 500 ? "Something went wrong on the server." : err.message,
  });
}
