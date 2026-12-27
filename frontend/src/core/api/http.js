import axios from "axios";
import config from "../config.js";

export const UNAUTHORIZED_EVENT = "talish:unauthorized";

const listeners = new Set();

export const onUnauthorized = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const emitUnauthorized = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      return;
    }
  });
};

export class ApiError extends Error {
  constructor({ message, status = 0, code = "unknown", fieldErrors = null, cause = null } = {}) {
    super(message || "Something went wrong. Please try again.");
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    if (cause) this.cause = cause;
  }

  get isNetworkError() {
    return this.code === "network";
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isValidationError() {
    return this.status === 400 || this.status === 422;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isNotFound() {
    return this.status === 404;
  }

  get isRateLimited() {
    return this.status === 429;
  }
}

const extractMessage = (payload, fallback) => {
  if (!payload) return fallback;
  if (typeof payload === "string") return payload;
  if (typeof payload.message === "string" && payload.message.trim()) return payload.message;
  if (Array.isArray(payload.errors) && payload.errors.length) {
    const [first] = payload.errors;
    if (typeof first === "string") return first;
    if (first && typeof first.msg === "string") return first.msg;
  }
  return fallback;
};

const extractFieldErrors = (payload) => {
  if (!payload || !Array.isArray(payload.errors)) return null;
  const fields = {};
  for (const entry of payload.errors) {
    const field = entry?.param || entry?.path || entry?.field;
    if (field && !fields[field]) fields[field] = entry.msg;
  }
  return Object.keys(fields).length ? fields : null;
};

export const http = axios.create({
  baseURL: config.apiBaseUrl || undefined,
  timeout: 20000,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

http.interceptors.request.use((request) => {
  const { getToken } = requestTokenProvider;
  const token = getToken();
  if (token) {
    request.headers.Authorization =`Bearer ${token}`;
  }
  return request;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error?.response;

    if (!response) {
      const isCanceled = axios.isCancel?.(error) || error?.code === "ERR_CANCELED";
      if (isCanceled) {
        return Promise.reject(
          new ApiError({ message: "Request cancelled", code: "cancelled" }),
        );
      }
      return Promise.reject(
        new ApiError({
          message:
            "Unable to reach the Talish Talks server. Check your connection and try again.",
          code: "network",
          cause: error,
        }),
      );
    }

    const { status } = response;
    const payload = response.data;
    const message = extractMessage(
      payload,
      status === 401
        ? "Your session has expired. Please sign in again."
        : status === 403
          ? "You do not have permission to perform this action."
          : status === 404
            ? "The requested resource could not be found."
            : status === 429
              ? "Too many requests. Please slow down and try again shortly."
              : "The server ran into a problem. Please try again.",
    );

    if (status === 401) emitUnauthorized();

    return Promise.reject(
      new ApiError({
        message,
        status,
        code:`http_${status}`,
        fieldErrors: extractFieldErrors(payload),
        cause: error,
      }),
    );
  },
);

export const requestTokenProvider = {
  getToken: () => null,
  setTokenReader: (reader) => {
    requestTokenProvider.getToken = reader;
  },
};

export const request = async (options) => {
  const response = await http.request(options);
  return response.data;
};

export const get = (url, config) => request({ method: "get", url, ...config });

export const post = (url, data, config) =>
  request({ method: "post", url, data, ...config });

export const put = (url, data, config) =>
  request({ method: "put", url, data, ...config });

export const patch = (url, data, config) =>
  request({ method: "patch", url, data, ...config });

export const del = (url, config) => request({ method: "delete", url, ...config });

export default http;
