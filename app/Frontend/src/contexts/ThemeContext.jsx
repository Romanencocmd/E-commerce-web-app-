import { useEffect, useMemo, useState } from "react";
import { ThemeContext } from "./themeContextValue.js";

const THEME_STORAGE_KEY = "marketly-theme";
const LIGHT_THEME_MIGRATION_KEY = "marketly-light-gradient-default";

function getInitialTheme() {
  if (window.localStorage.getItem(LIGHT_THEME_MIGRATION_KEY) !== "true") {
    window.localStorage.setItem(LIGHT_THEME_MIGRATION_KEY, "true");
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    return "light";
  }

  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return savedTheme === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      isDark: theme === "dark",
      setTheme,
      theme,
      toggleTheme: () => setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark")),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
