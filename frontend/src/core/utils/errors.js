import { ApiError } from "../api/http.js";

export const errorMessage = (error) => {
  if (!error) return "Something went wrong. Please try again.";
  if (typeof error === "string") return error;
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
};

export const errorTitle = (error) => {
  if (error instanceof ApiError) {
    if (error.isNetworkError) return "Connection problem";
    if (error.isUnauthorized) return "Session expired";
    if (error.isForbidden) return "Not allowed";
    if (error.isNotFound) return "Not found";
    if (error.isRateLimited) return "Slow down";
    if (error.isValidationError) return "Check your details";
    return "Request failed";
  }
  return "Something went wrong";
};

export const fieldErrorsFrom = (error, fallback = {}) => {
  if (error instanceof ApiError && error.fieldErrors) {
    return { ...fallback, ...error.fieldErrors };
  }
  return fallback;
};

export default { errorMessage, errorTitle, fieldErrorsFrom };
