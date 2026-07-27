import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "system"
  );

  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = () => {
      root.classList.remove("dark");

      if (theme === "dark") {
        root.classList.add("dark");
      }

      if (theme === "system") {
        if (
          window.matchMedia("(prefers-color-scheme: dark)").matches
        ) {
          root.classList.add("dark");
        }
      }
    };

    applyTheme();

    localStorage.setItem("theme", theme);

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    media.addEventListener("change", applyTheme);

    return () =>
      media.removeEventListener("change", applyTheme);
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);