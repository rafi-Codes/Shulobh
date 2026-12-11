"use client";

import { NextIntlClientProvider } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";
import bn from "@/messages/bn.json";
import en from "@/messages/en.json";
import { ButtonRipples } from "@/components/shared/ButtonRipples";
import { CookieConsentProvider } from "@/components/shared/CookieConsent";
import { useDemoStore } from "@/store/demo-store";

export function Providers({ children }: { children: ReactNode }) {
  const locale = useDemoStore((state) => state.locale);
  const theme = useDemoStore((state) => state.theme);
  const setLocale = useDemoStore((state) => state.setLocale);
  const setTheme = useDemoStore((state) => state.setTheme);
  const signedIn = useDemoStore((state) => state.signedIn);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const skipInitialSignedInSave = useRef(true);

  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem("shulobh-locale");
      const savedTheme = window.localStorage.getItem("shulobh-theme");
      const savedSignedIn = window.localStorage.getItem("shulobh-signed-in");
      if (savedLocale === "bn" || savedLocale === "en") setLocale(savedLocale);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      } else {
        setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      }
      if (savedSignedIn === "true" || savedSignedIn === "false") setSignedIn(savedSignedIn === "true");
    } catch {
      setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    }
  }, [setLocale, setSignedIn, setTheme]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem("shulobh-theme", theme);
    } catch {
      // Theme still works for this page when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem("shulobh-locale", locale);
    } catch {
      // Locale still works for this page when storage is unavailable.
    }
  }, [locale]);

  useEffect(() => {
    if (skipInitialSignedInSave.current) {
      skipInitialSignedInSave.current = false;
      return;
    }
    try {
      window.localStorage.setItem("shulobh-signed-in", String(signedIn));
    } catch {
      // Sign-in still works for this page when storage is unavailable.
    }
  }, [signedIn]);

  return (
    <NextIntlClientProvider locale={locale} timeZone="Asia/Dhaka" messages={locale === "bn" ? bn : en}>
      <CookieConsentProvider>
        {children}
        <ButtonRipples />
      </CookieConsentProvider>
    </NextIntlClientProvider>
  );
}
