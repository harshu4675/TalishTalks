import { io } from "socket.io-client";

import config from "../config.js";
import { readToken } from "../auth/session.js";

const RECONNECT_DELAYS = [500, 1000, 2000, 4000, 8000];

let socket = null;

export const getSocket = ({ forceNew = false } = {}) => {
  if (socket && !forceNew) return socket;

  socket = io(config.socketOrigin, {
    path: "/socket.io",
    transports: ["websocket", "polling"],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    randomizationFactor: 0.4,
    timeout: 15000,
    auth: (callback) => {
      const current = readToken();
      if (current) callback({ token: current });
      else callback({});
    },
  });

  return socket;
};

export const connectSocket = () => {
  const instance = getSocket({ forceNew: true });
  if (!instance.connected) instance.connect();
  return instance;
};

export const disconnectSocket = () => {
  if (!socket) return;
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
};

export const getActiveSocket = () => socket;

export const joinRoom = (chatId) =>
  new Promise((resolve) => {
    const instance = getSocket();
    if (!instance || !instance.connected) {
      resolve(false);
      return;
    }
    try {
      instance.emit("join_chat", chatId, (ack) => resolve(Boolean(ack?.success)));
    } catch {
      resolve(false);
    }
  });

export const leaveRoom = (chatId) => {
  const instance = getSocket();
  if (!instance) return;
  try {
    instance.emit("leave_chat", chatId);
  } catch {
    return;
  }
};

export { RECONNECT_DELAYS };
export default getSocket;
