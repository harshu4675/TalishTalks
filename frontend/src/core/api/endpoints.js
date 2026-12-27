import { del, get, post, put } from "./http.js";

export const authApi = {
  register: (payload) => post("/auth/register", payload),

  login: (payload) => post("/auth/login", payload),

  me: () => get("/auth/me"),

  logout: () => post("/auth/logout"),

  checkUsername: (username) => get(`/auth/check-username/${encodeURIComponent(username)}`),
};

export const userApi = {
  search: (query) => get("/users/search", { params: { q: query } }),

  profile: (username) => get(`/users/profile/${encodeURIComponent(username)}`),

  updateProfile: (payload) => put("/users/profile", payload),

  uploadAvatar: (file) => {
    const body = new FormData();
    body.append("avatar", file);
    return post("/users/avatar", body, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  block: (userId) => post(`/users/block/${userId}`),

  unblock: (userId) => post(`/users/unblock/${userId}`),

  blocked: () => get("/users/blocked"),
};

export const friendApi = {
  sendRequest: (username) => post("/friends/request", { username }),

  requests: () => get("/friends/requests"),

  respond: (requestId, action) => put("/friends/respond", { requestId, action }),

  list: () => get("/friends/list"),

  cancelRequest: (requestId) => del(`/friends/request/${requestId}`),

  removeFriend: (friendId) => del(`/friends/${friendId}`),
};

export const storyApi = {
  list: () => get("/stories"),

  create: ({ text, image }) => {
    const body = new FormData();
    if (text) body.append("text", text);
    if (image) body.append("image", image);
    return post("/stories", body, { headers: { "Content-Type": "multipart/form-data" } });
  },

  markViewed: (storyId) => post(`/stories/${storyId}/view`),

  remove: (storyId) => del(`/stories/${storyId}`),
};

export const chatApi = {
  list: () => get("/chats"),

  locked: () => get("/chats/locked"),

  create: (friendId) => post("/chats/create", { friendId }),

  clear: (chatId) => put(`/chats/${chatId}/clear`),

  setDisappearing: (chatId, mode) => put(`/chats/${chatId}/disappearing`, { mode }),

  pin: (chatId) => put(`/chats/${chatId}/pin`),

  mute: (chatId) => put(`/chats/${chatId}/mute`),

  markUnread: (chatId) => put(`/chats/${chatId}/mark-unread`),

  remove: (chatId) => del(`/chats/${chatId}`),
};

export const messageApi = {
  history: (chatId, { page = 1, limit = 50, before } = {}) =>
    get(`/messages/${chatId}`, {
      params: { page, limit, ...(before ? { before } : {}) },
    }),

  send: (payload) => post("/messages/send", payload),

  sendMedia: ({ chatId, file, clientId, replyTo }) => {
    const body = new FormData();
    body.append("chatId", chatId);
    if (clientId) body.append("clientId", clientId);
    if (replyTo) body.append("replyTo", replyTo);
    body.append("file", file);
    return post("/messages/send-media", body, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  edit: (messageId, content) => put(`/messages/${messageId}/edit`, { content }),

  markSeen: (chatId) => put(`/messages/${chatId}/seen`),

  leaveCleanup: (chatId) => post(`/messages/${chatId}/leave-cleanup`),

  deleteForMe: (messageId) => del(`/messages/${messageId}/me`),

  deleteForEveryone: (messageId) => del(`/messages/${messageId}/everyone`),

  search: (query, chatId) => get("/messages/search", { params: { q: query, ...(chatId ? { chatId } : {}) } }),
};

export const pushApi = {
  vapidKey: () => get("/push/vapid-key"),

  subscribe: (subscription) => post("/push/subscribe", { subscription }),

  unsubscribe: (endpoint) => post("/push/unsubscribe", { endpoint }),
};

export default {
  auth: authApi,
  users: userApi,
  friends: friendApi,
  stories: storyApi,
  chats: chatApi,
  messages: messageApi,
  push: pushApi,
};
