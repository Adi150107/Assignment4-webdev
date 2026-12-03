import http from "node:http";
import config from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { registerActivityListeners } from "./events/activityBus.js";
import { createApp } from "./app.js";
import { attachChatSocket } from "./sockets/chat.socket.js";

async function bootstrap() {
  registerActivityListeners();
  await connectDatabase();

  const app = createApp();
  const httpServer = http.createServer(app);
  attachChatSocket(httpServer);

  httpServer.listen(config.port, () => {
    console.log(`[SERVER] Listening on http://localhost:${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[SERVER] Received ${signal}, shutting down...`);
    httpServer.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((err) => {
  console.error("[BOOTSTRAP ERROR]", err.message);
  process.exit(1);
});
