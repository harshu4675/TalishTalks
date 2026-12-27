const normalizeBase = (value) => {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.replace(/\/+$/, "");
};

const parseApiUrl = (raw) => {
  const base = normalizeBase(raw);
  if (!base) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return { baseUrl: "/api", origin };
  }

  if (base.startsWith("/")) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return { baseUrl: base, origin };
  }

  let parsed;
  try {
    parsed = new URL(base);
  } catch {
    throw new Error(
`Invalid VITE_API_URL "${base}". Use an absolute URL (https://host/api) or a root-relative path (/api).`,
    );
  }

  if (!parsed.hostname) {
    throw new Error(
`Invalid VITE_API_URL "${base}". The URL is missing a hostname.`,
    );
  }

  return { baseUrl: base, origin: parsed.origin };
};

const readBoolean = (value, fallback) => {
  if (typeof value !== "string") return fallback;
  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) return true;
  if (["false", "0", "no", "off"].includes(normalized)) return false;
  return fallback;
};

const readNumber = (value, fallback) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const env = import.meta.env ?? {};

const api = parseApiUrl(env.VITE_API_URL);

const socketOrigin = (() => {
  const explicit = normalizeBase(env.VITE_SOCKET_URL);
  if (explicit) {
    try {
      return new URL(explicit).origin;
    } catch {
      throw new Error(
`Invalid VITE_SOCKET_URL "${explicit}". Use an absolute origin such as https://talish.example.com.`,
      );
    }
  }
  if (api.origin) return api.origin;
  return typeof window !== "undefined" ? window.location.origin : "";
})();

export const config = Object.freeze({
  apiBaseUrl: api.baseUrl,
  socketOrigin,
  appName: env.VITE_APP_NAME || "Talish Talks",
  maxMessageLength: readNumber(env.VITE_MAX_MESSAGE_LENGTH, 5000),
  searchDebounceMs: readNumber(env.VITE_SEARCH_DEBOUNCE_MS, 300),
  pushEnabled: readBoolean(env.VITE_ENABLE_PUSH_NOTIFICATIONS, true),
  offlineEnabled: readBoolean(env.VITE_ENABLE_OFFLINE_MODE, true),
});

export default config;
