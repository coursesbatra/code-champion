import mongoose from "mongoose";
import { HttpError } from "../utils/HttpError.js";

/** Checks that :id is a real MongoDB ObjectId (24 hex characters) before querying. */
export function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    throw new HttpError(400, "Task id is not a valid MongoDB ObjectId.");
  }
  next();
}
