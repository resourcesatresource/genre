import { useCallback, useEffect, useMemo, useState } from "react";

import { ThemeContext, theme } from "../../theme";
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getNextThemeMode,
  getStoredThemeMode,
  getSystemTheme,
  isValidThemeMode,
  persistThemeMode,
  resolveTheme,
} from "../../theme/util";

const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeModeState] = useState(getStoredThemeMode);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = resolveTheme(themeMode, systemTheme);

  const setThemeMode = useCallback((nextMode) => {
    if (!isValidThemeMode(nextMode)) {
      return;
    }

    setThemeModeState(nextMode);
    persistThemeMode(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState((currentMode) => {
      const nextMode = getNextThemeMode(currentMode, systemTheme);
      persistThemeMode(nextMode);
      return nextMode;
    });
  }, [systemTheme]);

  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
      return () => mediaQuery.removeEventListener("change", handleMediaChange);
    }

    mediaQuery.addListener(handleMediaChange);
    return () => mediaQuery.removeListener(handleMediaChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleStorageChange = (event) => {
      if (event.key === THEME_STORAGE_KEY) {
        setThemeModeState(getStoredThemeMode());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const contextValue = useMemo(
    () => ({
      ...theme,
      themeMode,
      resolvedTheme,
      setThemeMode,
      toggleTheme,
    }),
    [themeMode, resolvedTheme, setThemeMode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
