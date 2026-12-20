import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const REFRESH_COOKIE = "refreshToken";

/** Access token: short-lived (15 min), sent in the Authorization header, kept in memory by React. */
export function signAccessToken(user) {
  return jwt.sign({ sub: user.id }, env.accessTokenSecret, { expiresIn: env.accessTokenTtl });
}

/** Refresh token: long-lived (7 days), stored in an httpOnly cookie that JavaScript can't read. */
export function signRefreshToken(user) {
  return jwt.sign({ sub: user.id, version: user.tokenVersion }, env.refreshTokenSecret, {
    expiresIn: `${env.refreshTokenDays}d`,
  });
}

/** Both throw if the token is invalid or expired. */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.accessTokenSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.refreshTokenSecret);
}

/** The cookie is only sent to /api/auth, never readable by JavaScript, and HTTPS-only in production. */
export const refreshCookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "strict",
  path: "/api/auth",
  maxAge: env.refreshTokenDays * 24 * 60 * 60 * 1000,
};

/** Same cookie, without maxAge: used to delete it on logout. */
export const clearRefreshCookieOptions = {
  httpOnly: refreshCookieOptions.httpOnly,
  secure: refreshCookieOptions.secure,
  sameSite: refreshCookieOptions.sameSite,
  path: refreshCookieOptions.path,
};
