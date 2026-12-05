export const THEME_STORAGE_KEY = "theme";

export const THEME_MODES = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
};

const VALID_THEME_MODES = [
  THEME_MODES.LIGHT,
  THEME_MODES.DARK,
  THEME_MODES.SYSTEM,
];

export const isValidThemeMode = (mode) => VALID_THEME_MODES.includes(mode);

export const getSystemTheme = () => {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return THEME_MODES.DARK;
  }

  return THEME_MODES.LIGHT;
};

export const getStoredThemeMode = () => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return THEME_MODES.SYSTEM;
    }
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeMode(stored) ? stored : THEME_MODES.SYSTEM;
  } catch {
    return THEME_MODES.SYSTEM;
  }
};

export const persistThemeMode = (mode) => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
};

export const resolveTheme = (mode, systemTheme = getSystemTheme()) => {
  if (mode === THEME_MODES.LIGHT || mode === THEME_MODES.DARK) {
    return mode;
  }

  return systemTheme;
};

export const getNextThemeMode = (currentMode, systemTheme = getSystemTheme()) => {
  const cycle =
    systemTheme === THEME_MODES.DARK
      ? [THEME_MODES.SYSTEM, THEME_MODES.LIGHT, THEME_MODES.DARK]
      : [THEME_MODES.SYSTEM, THEME_MODES.DARK, THEME_MODES.LIGHT];

  const currentIndex = cycle.indexOf(currentMode);
  if (currentIndex === -1) {
    return THEME_MODES.SYSTEM;
  }

  return cycle[(currentIndex + 1) % cycle.length];
};

export const applyThemeToDocument = (resolvedTheme) => {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  root.setAttribute("data-bs-theme", resolvedTheme);
  root.classList.toggle("dark", resolvedTheme === THEME_MODES.DARK);
  root.style.colorScheme = resolvedTheme;
};

export const spacing = {
  none: 0,
  xs: 1,
  sm: 2,
  md: 3,
  lg: 4,
  xl: 5,
};

export const styles = {
  shadow: {
    md: "var(--app-card-shadow, 0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19))",
  },
};
