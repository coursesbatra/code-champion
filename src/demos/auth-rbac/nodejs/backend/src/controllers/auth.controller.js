import * as authService from "../services/auth.service.js";
import { REFRESH_COOKIE, clearRefreshCookieOptions, refreshCookieOptions } from "../utils/tokens.js";

/** Refresh token goes into the httpOnly cookie; only the user and access token go into the JSON. */
function sendSession(res, status, { user, accessToken, refreshToken }) {
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
  res.status(status).json({ user, accessToken });
}

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  sendSession(res, 201, await authService.register({ name, email, password }));
}

export async function login(req, res) {
  sendSession(res, 200, await authService.login(req.body));
}

export async function refresh(req, res) {
  sendSession(res, 200, await authService.refresh(req.cookies[REFRESH_COOKIE]));
}

export async function logout(req, res) {
  await authService.logout(req.cookies[REFRESH_COOKIE]);
  res.clearCookie(REFRESH_COOKIE, clearRefreshCookieOptions);
  res.status(204).end();
}

/** The signed-in user (set by authenticate). */
export async function me(req, res) {
  res.json(req.user);
}
