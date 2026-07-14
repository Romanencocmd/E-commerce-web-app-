import { useContext } from "react";
import { ThemeContext } from "../contexts/themeContextValue.js";

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
