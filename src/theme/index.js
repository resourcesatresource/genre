import { createContext, useContext } from "react";

import { THEME_MODES, spacing, styles } from "./util";

export const theme = {
  spacing,
  styles,
  themeMode: THEME_MODES.SYSTEM,
  resolvedTheme: THEME_MODES.LIGHT,
  setThemeMode: () => {},
  toggleTheme: () => {},
};

export const ThemeContext = createContext(theme);

export const useTheme = () => {
  return useContext(ThemeContext);
};
