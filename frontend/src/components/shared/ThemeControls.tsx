"use client";

import { Moon, Sun } from "lucide-react";
import { useDemoStore } from "@/store/demo-store";

export function ThemeControls() {
  const theme = useDemoStore((state) => state.theme);
  const setTheme = useDemoStore((state) => state.setTheme);
  const locale = useDemoStore((state) => state.locale);
  const setLocale = useDemoStore((state) => state.setLocale);
  const switchTheme = locale === "bn" ? "থিম বদলান" : "Switch theme";
  const switchLanguage = locale === "bn" ? "ভাষা বদলান" : "Switch language";

  return (
    <>
      <button
        className="icon-button theme-toggle"
        type="button"
        data-theme={theme}
        aria-label={`${switchTheme}: ${theme === "light" ? "dark" : "light"}`}
        title={switchTheme}
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      >
        <span className="theme-toggle-icons" aria-hidden="true">
          <Moon className="theme-toggle-icon theme-toggle-moon" size={18} />
          <Sun className="theme-toggle-icon theme-toggle-sun" size={18} />
        </span>
      </button>
      <button
        className="locale-button"
        type="button"
        aria-label={switchLanguage}
        onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
      >
        {locale === "bn" ? "EN" : "বাংলা"}
      </button>
    </>
  );
}
