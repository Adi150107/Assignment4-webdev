import mongoose from "mongoose";
import config from "./env.js";

/**
 * Establishes a MongoDB connection via Mongoose using the configured URI.
 */
export async function connectDatabase() {
  if (!config.mongoUri) {
    throw new Error("MONGO_URI is missing in environment configuration.");
  }

  await mongoose.connect(config.mongoUri);
  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
}

/**
 * Closes the active Mongoose connection gracefully.
 */
export async function disconnectDatabase() {
  await mongoose.connection.close();
}
