import jwt from "jsonwebtoken";
import config from "../config/env.js";
import User from "../models/user.model.js";
import { HttpError } from "./errorHandler.js";

/**
 * Verifies the Bearer JWT and attaches the corresponding user record to req.currentUser.
 */
export async function authenticate(req, _res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new HttpError(401, "Authentication required. Provide a Bearer token."));
  }

  const token = header.slice(7).trim();
  if (!token) {
    return next(new HttpError(401, "Authentication token is empty."));
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return next(new HttpError(401, "Invalid or expired authentication token."));
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return next(new HttpError(401, "Token owner no longer exists."));
  }

  req.currentUser = user;
  next();
}
