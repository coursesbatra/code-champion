import * as taskService from "../services/task.service.js";

// Controllers only handle HTTP: read the request, call the service, send the response.
// Express 5 passes errors from async functions to the error handler automatically.

/** Only take the fields a client may set, never the whole body. */
function readTask(body) {
  const { title, completed } = body ?? {};
  return { title, completed };
}

/** Sends the data, and says in the X-Cache header where it came from: HIT, MISS or BYPASS. */
function sendWithCacheHeader(res, { data, cache }) {
  res.set("X-Cache", cache).json(data);
}

export async function getAll(req, res) {
  sendWithCacheHeader(res, await taskService.findAll());
}

export async function getOne(req, res) {
  sendWithCacheHeader(res, await taskService.findById(req.params.id));
}

export async function create(req, res) {
  res.status(201).json(await taskService.create(readTask(req.body)));
}

export async function update(req, res) {
  res.json(await taskService.update(req.params.id, readTask(req.body)));
}

export async function remove(req, res) {
  await taskService.remove(req.params.id);
  res.status(204).end();
}
