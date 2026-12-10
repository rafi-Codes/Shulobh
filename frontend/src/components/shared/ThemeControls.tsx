"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import Tooltip03 from "@/components/ui/tooltip-03";
import { useDemoStore } from "@/store/demo-store";

export function ThemeControls() {
  const theme = useDemoStore((state) => state.theme);
  const setTheme = useDemoStore((state) => state.setTheme);
  const locale = useDemoStore((state) => state.locale);
  const setLocale = useDemoStore((state) => state.setLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const switchTheme = locale === "bn" ? "থিম বদলান" : "Switch theme";
  const switchLanguage = locale === "bn" ? "ভাষা বদলান" : "Switch language";
  const nextTheme = theme === "light"
    ? locale === "bn" ? "গাঢ়" : "dark"
    : locale === "bn" ? "হালকা" : "light";

  return (
    <>
      <Tooltip03 label={switchTheme} placement="bottom">
        {(tooltipProps) => (
          <button
            {...tooltipProps}
            className="icon-button theme-toggle"
            type="button"
            data-theme={theme}
            role="switch"
            aria-checked={theme === "dark"}
            aria-label={`${switchTheme}: ${nextTheme}`}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            <span className="theme-toggle-icons" aria-hidden="true">
              <Sun className="theme-toggle-icon theme-toggle-sun" size={18} />
              <Moon className="theme-toggle-icon theme-toggle-moon" size={18} />
              <span className="theme-toggle-knob" />
            </span>
          </button>
        )}
      </Tooltip03>
      <Tooltip03 label={switchLanguage} placement="bottom">
        {(tooltipProps) => (
          <button
            {...tooltipProps}
            className="locale-button"
            type="button"
            aria-label={switchLanguage}
            onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
          >
            {locale === "bn" ? "EN" : "বাংলা"}
          </button>
        )}
      </Tooltip03>
    </>
  );
}
