import * as userService from "../services/user.service.js";

export async function list(req, res) {
  res.json(await userService.listUsers());
}

export async function updateRole(req, res) {
  res.json(await userService.changeRole(req.user.id, req.params.id, req.body?.role));
}

export async function remove(req, res) {
  await userService.deleteUser(req.user.id, req.params.id);
  res.status(204).end();
}
