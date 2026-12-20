import mongoose from "mongoose";
import { HttpError } from "../utils/HttpError.js";

/** Login needs two non-empty strings. (Register is checked by the User schema.) */
export function validateLogin(req, res, next) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw new HttpError(400, "Email and password are required.");
  }
  next();
}

/** :id must be a valid MongoDB ObjectId. */
export function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    throw new HttpError(400, "User id is not a valid MongoDB ObjectId.");
  }
  next();
}
