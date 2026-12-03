import crypto from "node:crypto";
import { Server } from "socket.io";
import config from "../config/env.js";
import { activityBus, EVENT_TYPES } from "../events/activityBus.js";

/**
 * Attaches Socket.IO real-time messaging and presence handlers to an HTTP server.
 */
export function attachChatSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: config.clientOrigin,
      methods: ["GET", "POST"]
    }
  });

  const emitPresence = () => {
    io.emit("presence:update", { activeUsers: io.engine.clientsCount });
  };

  io.on("connection", (socket) => {
    activityBus.publish(EVENT_TYPES.SOCKET_CONNECTED, {
      socketId: socket.id,
      activeClients: io.engine.clientsCount
    });
    emitPresence();

    const handleIncomingMessage = (payload = {}) => {
      const text = String(payload.text ?? payload.message ?? "").trim();
      if (!text) return;

      const sender = String(payload.sender ?? payload.user ?? "Guest").trim() || "Guest";
      const outbound = {
        id: crypto.randomUUID(),
        socketId: socket.id,
        sender,
        text,
        sentAt: new Date().toISOString()
      };

      activityBus.publish(EVENT_TYPES.CHAT_MESSAGE_SENT, {
        socketId: socket.id,
        sender,
        text
      });

      io.emit("chat:message", outbound);
    };

    socket.on("chat:message", handleIncomingMessage);
    socket.on("chat message", handleIncomingMessage);

    socket.on("disconnect", () => {
      activityBus.publish(EVENT_TYPES.SOCKET_DISCONNECTED, {
        socketId: socket.id,
        activeClients: io.engine.clientsCount
      });
      emitPresence();
    });
  });

  return io;
}
