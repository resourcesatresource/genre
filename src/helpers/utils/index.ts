import { CONNECT_URL } from "../../constants";

const OBJECT_ID_HEX_REGEX = /^[a-f\d]{24}$/i;

export const getConnectProfileIdentifier = (
  userId?: string,
  username?: string
) => {
  const trimmedUsername = username?.trim();
  if (
    trimmedUsername &&
    !OBJECT_ID_HEX_REGEX.test(trimmedUsername) &&
    new TextEncoder().encode(trimmedUsername).length !== 12
  ) {
    return trimmedUsername;
  }

  return userId?.trim() ?? "";
};

export const getConnectProfileUrl = (userId?: string, username?: string) => {
  const identifier = getConnectProfileIdentifier(userId, username);
  return identifier
    ? `${CONNECT_URL}u/${encodeURIComponent(identifier)}`
    : "";
};

// TODO: Will make it generic
export const getFormattedTime = (timestamp: string) => {
  const date = new Date(timestamp);

  const options = {
    weekday: "short" as "short",
    year: "numeric" as "numeric",
    month: "short" as "short",
    day: "numeric" as "numeric",
    hour: "numeric" as "numeric",
    minute: "numeric" as "numeric",
    hour12: true,
  };

  const formattedDate = date.toLocaleString("en-GB", { ...options });
  return formattedDate;
};

export const isValidUrl = (url: string) => {
  try {
    const validatedUrl = new URL(url);
    return (
      validatedUrl.protocol === "http:" || validatedUrl.protocol === "https:"
    );
  } catch (err) {
    return false;
  }
};

export const setClipboardText = (t: string) => {
  return navigator.clipboard.writeText(t);
};

export const getClipboardText = () => {
  return navigator.clipboard.readText();
};
