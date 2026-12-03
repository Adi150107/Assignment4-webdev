import { EventEmitter } from "node:events";

export const EVENT_TYPES = Object.freeze({
  USER_REGISTERED: "user:registered",
  USER_LOGGED_IN: "user:logged_in",
  SOCKET_CONNECTED: "socket:connected",
  SOCKET_DISCONNECTED: "socket:disconnected",
  CHAT_MESSAGE_SENT: "chat:message_sent"
});

class PlatformEventBus extends EventEmitter {
  /**
   * Emits a timestamped domain event across the platform.
   */
  publish(eventName, payload = {}) {
    this.emit(eventName, {
      ...payload,
      timestamp: new Date().toISOString()
    });
  }
}

export const activityBus = new PlatformEventBus();

let listenersRegistered = false;

/**
 * Registers default console observers for platform activity events.
 */
export function registerActivityListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  activityBus.on(EVENT_TYPES.USER_REGISTERED, ({ email, role, timestamp }) => {
    console.log(`[ACTIVITY ${timestamp}] New ${role} registered: ${email}`);
  });

  activityBus.on(EVENT_TYPES.USER_LOGGED_IN, ({ email, timestamp }) => {
    console.log(`[ACTIVITY ${timestamp}] User authenticated: ${email}`);
  });

  activityBus.on(EVENT_TYPES.SOCKET_CONNECTED, ({ socketId, activeClients, timestamp }) => {
    console.log(`[SOCKET ${timestamp}] Connected: ${socketId} (active: ${activeClients})`);
  });

  activityBus.on(EVENT_TYPES.SOCKET_DISCONNECTED, ({ socketId, activeClients, timestamp }) => {
    console.log(`[SOCKET ${timestamp}] Disconnected: ${socketId} (active: ${activeClients})`);
  });

  activityBus.on(EVENT_TYPES.CHAT_MESSAGE_SENT, ({ sender, text, timestamp }) => {
    console.log(`[CHAT ${timestamp}] ${sender}: ${text}`);
  });
}
