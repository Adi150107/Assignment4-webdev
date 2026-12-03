import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import jwt from "jsonwebtoken";
import { io as createClient } from "socket.io-client";

process.env.JWT_SECRET = "test-suite-secret";

const { createApp } = await import("../src/app.js");
const { attachChatSocket } = await import("../src/sockets/chat.socket.js");
const { authorizeRoles } = await import("../src/middleware/authorize.js");
const { authenticate } = await import("../src/middleware/authenticate.js");
const { activityBus, EVENT_TYPES } = await import("../src/events/activityBus.js");
const User = (await import("../src/models/user.model.js")).default;

function startTestServer() {
  const app = createApp();
  const server = http.createServer(app);
  const io = attachChatSocket(server);
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, io, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

describe("Secure Communication Platform", () => {
  let server;
  let io;
  let baseUrl;
  const originalFindById = User.findById;

  beforeEach(async () => {
    const started = await startTestServer();
    server = started.server;
    io = started.io;
    baseUrl = started.baseUrl;
  });

  afterEach(async () => {
    User.findById = originalFindById;
    io.close();
    await new Promise((resolve) => server.close(resolve));
  });

  it("responds with service metadata on GET / and GET /api/health", async () => {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    const rootBody = await rootRes.json();
    assert.equal(rootBody.ok, true);
    assert.equal(rootBody.chatClient, "/chat.html");

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.ok, true);
    assert.equal(typeof healthBody.uptimeSeconds, "number");
  });

  it("rejects protected profile requests without a Bearer token", async () => {
    const res = await fetch(`${baseUrl}/api/auth/profile`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.ok, false);
  });

  it("allows authenticated user on /api/auth/profile and blocks non-admin on /api/admin/dashboard", async () => {
    User.findById = async (id) => ({
      _id: id,
      name: "Regular User",
      email: "user@example.com",
      role: "user"
    });

    const token = jwt.sign({ sub: "user-123" }, process.env.JWT_SECRET, { expiresIn: "1h" });

    const profileRes = await fetch(`${baseUrl}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(profileRes.status, 200);
    const profileBody = await profileRes.json();
    assert.equal(profileBody.data.user.email, "user@example.com");

    const adminRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(adminRes.status, 403);
  });

  it("verifies authorizeRoles and authenticate middleware directly", async () => {
    let nextArg = null;
    authorizeRoles("admin")({ currentUser: { role: "admin" } }, {}, (err) => {
      nextArg = err ?? "ok";
    });
    assert.equal(nextArg, "ok");

    let missingHeaderErr = null;
    await authenticate({ headers: {} }, {}, (err) => {
      missingHeaderErr = err;
    });
    assert.equal(missingHeaderErr.statusCode, 401);
  });

  it("broadcasts Socket.IO chat messages and emits activityBus events", async () => {
    const emittedEvents = [];
    const listener = (payload) => emittedEvents.push(payload);
    activityBus.on(EVENT_TYPES.CHAT_MESSAGE_SENT, listener);

    const client = createClient(baseUrl, { transports: ["websocket"] });

    try {
      const received = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Timed out waiting for chat message")), 3000);
        client.on("connect", () => {
          client.emit("chat:message", { sender: "Tester", text: "Hello live room" });
        });
        client.on("chat:message", (msg) => {
          clearTimeout(timer);
          resolve(msg);
        });
        client.on("connect_error", reject);
      });

      assert.equal(received.sender, "Tester");
      assert.equal(received.text, "Hello live room");
      assert.ok(received.id);
      assert.equal(emittedEvents.length, 1);
      assert.equal(emittedEvents[0].sender, "Tester");
    } finally {
      activityBus.off(EVENT_TYPES.CHAT_MESSAGE_SENT, listener);
      client.disconnect();
    }
  });
});
