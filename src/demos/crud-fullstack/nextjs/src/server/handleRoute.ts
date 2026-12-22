import { HttpError } from "./HttpError";

/**
 * Runs one route handler and turns every error into the same JSON shape: { message }.
 * Route handlers just throw HttpError; this is the only place that builds error responses.
 */
export async function handleRoute(handler: () => Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (err) {
    if (err instanceof HttpError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err); // log real bugs on the server, never send them to the user
    return Response.json({ message: "Something went wrong on the server." }, { status: 500 });
  }
}
