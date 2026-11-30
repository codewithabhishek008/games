import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("playpatch.theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [highContrast, setHighContrast] = useState(() =>
    localStorage.getItem("playpatch.highContrast") === "true",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.contrast = highContrast ? "high" : "normal";
    localStorage.setItem("playpatch.theme", theme);
    localStorage.setItem("playpatch.highContrast", String(highContrast));
  }, [theme, highContrast]);

  const value = useMemo(() => ({
    theme,
    setTheme,
    toggleTheme: () => setTheme(value => value === "light" ? "dark" : "light"),
    highContrast,
    toggleHighContrast: () => setHighContrast(value => !value),
  }), [theme, highContrast]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
