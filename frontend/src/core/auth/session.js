const TOKEN_KEY = "talish.token";
const USER_KEY = "talish.user";

const isBrowser = typeof window !== "undefined" && !!window.localStorage;

const safeParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const readToken = () => {
  if (!isBrowser) return null;
  const token = window.localStorage.getItem(TOKEN_KEY);
  return token && token.trim() ? token : null;
};

export const writeToken = (token) => {
  if (!isBrowser) return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
};

export const readUser = () => {
  if (!isBrowser) return null;
  const raw = window.localStorage.getItem(USER_KEY);
  return raw ? safeParse(raw) : null;
};

export const writeUser = (user) => {
  if (!isBrowser) return;
  if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  else window.localStorage.removeItem(USER_KEY);
};

export const writeSession = ({ token, user }) => {
  writeToken(token);
  writeUser(user);
};

export const clearSession = () => {
  writeToken(null);
  writeUser(null);
};

export const hasStoredToken = () => Boolean(readToken());
