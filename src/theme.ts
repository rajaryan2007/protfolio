import { useEffect, useState } from "react";

export type Theme = "dark" | "light";

// index.html sets data-theme before first paint; this keeps React in sync with it.
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme as Theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  return [theme, () => setTheme(theme === "dark" ? "light" : "dark")] as const;
}
