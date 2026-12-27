import { authApi } from "../api/endpoints.js";
import { ApiError } from "../api/http.js";
import { clearSession, readToken, writeSession } from "./session.js";

export const normalizeUser = (user) => {
  if (!user) return null;
  return {
    _id: user._id,
    fullName: user.fullName || "",
    username: user.username || "",
    email: user.email || "",
    avatar: user.avatar || "",
    about: user.about || "",
    isOnline: Boolean(user.isOnline),
    lastSeen: user.lastSeen || null,
    friends: Array.isArray(user.friends) ? user.friends : [],
    lockedChats: Array.isArray(user.lockedChats) ? user.lockedChats : [],
    createdAt: user.createdAt || null,
  };
};

export const register = async ({ fullName, username, email, password }) => {
  const payload = {
    fullName: fullName.trim(),
    username: username.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    password,
  };

  const data = await authApi.register(payload);
  const user = normalizeUser(data.user);
  writeSession({ token: data.token, user });
  return { user, token: data.token, message: data.message };
};

export const login = async ({ identifier, password }) => {
  const data = await authApi.login({ identifier: identifier.trim(), password });
  const user = normalizeUser(data.user);
  writeSession({ token: data.token, user });
  return { user, token: data.token, message: data.message };
};

export const fetchProfile = async () => {
  const data = await authApi.me();
  const user = normalizeUser(data.user);
  writeSession({ token: readToken(), user });
  return user;
};

export const logout = async () => {
  try {
    await authApi.logout();
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  } finally {
    clearSession();
  }
};

export const abandonSession = () => {
  clearSession();
};

export const checkUsername = async (username) => {
  const data = await authApi.checkUsername(username);
  return Boolean(data?.available ?? data?.success);
};
