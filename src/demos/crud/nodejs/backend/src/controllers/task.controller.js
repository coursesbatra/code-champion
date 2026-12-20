import * as taskService from "../services/task.service.js";

// Controllers only handle HTTP: read the request, call the service, send the response.
// Express 5 passes errors from async functions to the error handler automatically.

export async function getAll(req, res) {
  res.json(await taskService.findAll());
}

export async function getOne(req, res) {
  res.json(await taskService.findById(Number(req.params.id)));
}

export async function create(req, res) {
  res.status(201).json(await taskService.create(req.body));
}

export async function update(req, res) {
  res.json(await taskService.update(Number(req.params.id), req.body));
}

export async function remove(req, res) {
  await taskService.remove(Number(req.params.id));
  res.status(204).end();
}
