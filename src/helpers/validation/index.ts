import { GENRE_CHARACTER_LIMIT } from "../../constants";
import { isValidUrl } from "../utils";

export const TRIM_REGEX = /^\S.*\S$|^\S$/;
export const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN_LENGTH = 8;
export const CONNECTION_NAME_LIMIT = {
  min: 5,
  max: 50,
};

/**
 * Validates that a required string has non-whitespace content.
 */
export const validateRequiredTrimmed = (
  value: string,
  emptyMessage: string
): string => {
  if (!value.trim()) {
    return emptyMessage;
  }

  return "";
};

/**
 * Validates a trimmed email address format.
 */
export const validateEmail = (
  value: string,
  emptyMessage: string,
  invalidMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    return invalidMessage;
  }

  return "";
};

/**
 * Validates a new or reset password against trimmed minimum length.
 */
export const validateNewPassword = (
  value: string,
  emptyMessage: string,
  minLengthMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }

  if (trimmed.length < PASSWORD_MIN_LENGTH) {
    return minLengthMessage;
  }

  return "";
};

/**
 * Validates confirmation password matches the target password.
 */
export const validateConfirmPassword = (
  password: string,
  confirmPassword: string,
  emptyMessage: string,
  mismatchMessage: string
): string => {
  if (!confirmPassword.trim()) {
    return emptyMessage;
  }

  if (password.trim() !== confirmPassword.trim()) {
    return mismatchMessage;
  }

  return "";
};

/**
 * Validates a profile name against non-empty trimmed bounds (matching BE TRIM_REGEX).
 */
export const validateProfileName = (
  value: string,
  emptyMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed || !TRIM_REGEX.test(trimmed)) {
    return emptyMessage;
  }

  return "";
};

/**
 * Validates a username against BE TRIM_REGEX and URL-safe handle characters.
 */
export const validateUsername = (
  value: string,
  emptyMessage: string,
  invalidMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }

  if (!TRIM_REGEX.test(trimmed) || !USERNAME_REGEX.test(trimmed)) {
    return invalidMessage;
  }

  return "";
};

/**
 * Validates a genre name against BE 3-50 character limits.
 */
export const validateGenreName = (
  value: string,
  emptyMessage: string,
  lengthMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }

  if (
    trimmed.length < GENRE_CHARACTER_LIMIT.min ||
    trimmed.length > GENRE_CHARACTER_LIMIT.max
  ) {
    return lengthMessage;
  }

  return "";
};

/**
 * Validates a connection link name against BE trimmed 5-50 character limits.
 */
export const validateConnectionName = (
  value: string,
  emptyMessage: string,
  lengthMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }

  if (
    trimmed.length < CONNECTION_NAME_LIMIT.min ||
    trimmed.length > CONNECTION_NAME_LIMIT.max
  ) {
    return lengthMessage;
  }

  return "";
};

/**
 * Validates a connection URL against BE URI requirement (http/https).
 */
export const validateConnectionUrl = (
  value: string,
  emptyMessage: string,
  invalidMessage: string
): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }

  if (!isValidUrl(trimmed)) {
    return invalidMessage;
  }

  return "";
};
