export const initialsOf = (name) => {
  if (typeof name !== "string") return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return`${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const initialOf = (name) => {
  if (typeof name !== "string") return "?";
  return name.trim().charAt(0).toUpperCase() || "?";
};

export const messagePreview = (message, viewerId) => {
  if (!message) return "No messages yet";
  if (message.deletedForEveryone) return "This message was deleted";

  const prefix = message.sender && String(message.sender._id || message.sender) === String(viewerId)
    ? "You: "
    : "";

  if (message.messageType === "image") return`${prefix}Photo`;
  if (message.messageType === "video") return`${prefix}Video`;

  const content = (message.content || "").trim();
  if (!content) return`${prefix}Attachment`;
  return`${prefix}${content}`;
};

export const truncate = (value, limit = 80) => {
  if (typeof value !== "string") return "";
  return value.length <= limit ? value :`${value.slice(0, limit - 1).trimEnd()}…`;
};

export const matches = (haystack, needle) => {
  if (!needle) return true;
  return String(haystack || "").toLowerCase().includes(String(needle).toLowerCase());
};

export const formatBytes = (bytes) => {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  if (value < 1024) return`${value} B`;
  if (value < 1024 * 1024) return`${(value / 1024).toFixed(1)} KB`;
  return`${(value / (1024 * 1024)).toFixed(1)} MB`;
};

export const stripHtml = (value) =>
  typeof value === "string" ? value.replace(/<[^>]*>/g, "") : "";

export const normaliseMultiline = (value) => stripHtml(value).replace(/\r\n/g, "\n");

export default {
  initialsOf,
  initialOf,
  messagePreview,
  truncate,
  matches,
  formatBytes,
  stripHtml,
  normaliseMultiline,
};
