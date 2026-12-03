import jwt from "jsonwebtoken";
import config from "../config/env.js";
import User from "../models/user.model.js";
import { activityBus, EVENT_TYPES } from "../events/activityBus.js";
import { HttpError } from "../middleware/errorHandler.js";

function issueJwt(userId) {
  if (!config.jwtSecret) {
    throw new HttpError(500, "JWT_SECRET is not configured on the server.");
  }
  return jwt.sign({ sub: userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
}

/**
 * Registers a new user account and returns a signed JWT.
 */
export async function registerUser(req, res) {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    throw new HttpError(400, "Name, email, and password are required.");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const duplicate = await User.findOne({ email: normalizedEmail });
  if (duplicate) {
    throw new HttpError(409, "An account with this email already exists.");
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: role === "admin" ? "admin" : "user"
  });

  const token = issueJwt(user._id);
  activityBus.publish(EVENT_TYPES.USER_REGISTERED, {
    userId: user._id.toString(),
    email: user.email,
    role: user.role
  });

  res.status(201).json({
    ok: true,
    message: "Account registered successfully.",
    token,
    data: { user }
  });
}

/**
 * Authenticates an existing user with email and password.
 */
export async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new HttpError(400, "Email and password are required.");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user || !(await user.verifyPassword(password))) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const token = issueJwt(user._id);
  activityBus.publish(EVENT_TYPES.USER_LOGGED_IN, {
    userId: user._id.toString(),
    email: user.email
  });

  res.status(200).json({
    ok: true,
    message: "Authentication successful.",
    token,
    data: { user }
  });
}

/**
 * Returns the authenticated user's profile attached by the auth middleware.
 */
export async function fetchProfile(req, res) {
  res.status(200).json({
    ok: true,
    data: { user: req.currentUser }
  });
}
