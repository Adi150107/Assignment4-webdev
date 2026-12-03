import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import config from "./config/env.js";
import authRouter from "./routes/auth.routes.js";
import notesRouter from "./routes/notes.routes.js";
import adminRouter from "./routes/admin.routes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");

/**
 * Builds and configures the Express application instance without binding a port.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.static(publicDir));

  app.get("/", (_req, res) => {
    res.status(200).json({
      ok: true,
      service: "Secure Communication & Notes API",
      status: "operational",
      chatClient: "/chat.html"
    });
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      ok: true,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString()
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/notes", notesRouter);
  app.use("/api/admin", adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
