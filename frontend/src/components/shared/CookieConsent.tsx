"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

const COOKIE_CONSENT_KEY = "shulobh-cookie-consent";
const COOKIE_CONSENT_CHANGE_EVENT = "shulobh-cookie-consent-change";
type CookieConsentSnapshot = "accepted" | "rejected" | "none" | "unavailable" | "loading";

export type CookieConsentChoice = "accepted" | "rejected" | null;

type CookieConsentContextValue = {
  choice: CookieConsentChoice;
  openSettings: () => void;
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

function subscribeToCookieConsent(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, onChange);
  };
}

function getCookieConsentSnapshot(): CookieConsentSnapshot {
  try {
    const savedChoice = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    return savedChoice === "accepted" || savedChoice === "rejected" ? savedChoice : "none";
  } catch {
    return "unavailable";
  }
}

function getServerCookieConsentSnapshot(): CookieConsentSnapshot {
  return "loading";
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider.");
  }
  return context;
}

export function OptionalTracking({ children }: { children: ReactNode }) {
  const { choice } = useCookieConsent();
  return choice === "accepted" ? children : null;
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeToCookieConsent,
    getCookieConsentSnapshot,
    getServerCookieConsentSnapshot,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const t = useTranslations();
  const choice: CookieConsentChoice = snapshot === "accepted" || snapshot === "rejected" ? snapshot : null;
  const isReady = snapshot !== "loading";
  const isOpen = settingsOpen || snapshot === "none" || snapshot === "unavailable";

  const openSettings = useCallback(() => {
    setStorageError(false);
    setSettingsOpen(true);
  }, []);

  const choose = useCallback((nextChoice: Exclude<CookieConsentChoice, null>) => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, nextChoice);
      setStorageError(false);
      setSettingsOpen(false);
      window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGE_EVENT));
    } catch {
      setStorageError(true);
      setSettingsOpen(true);
    }
  }, []);

  const value = useMemo(() => ({ choice, openSettings }), [choice, openSettings]);

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      {isReady && (
        <>
          {isOpen && (
            <section
              className="cookie-consent-panel"
              role="dialog"
              aria-labelledby="cookie-consent-title"
              aria-describedby="cookie-consent-description"
            >
              <div className="cookie-consent-copy">
                <h2 id="cookie-consent-title">{t("cookieConsentTitle")}</h2>
                <p id="cookie-consent-description">{t("cookieConsentDescription")}</p>
                <p className="cookie-consent-disclosure">{t("cookieConsentTrackerDisclosure")}</p>
                <Link className="privacy-consent-link" href="/privacy/">
                  {t("privacyConsentReadPolicy")}
                </Link>
                {(storageError || snapshot === "unavailable") && (
                  <p className="cookie-consent-error" role="alert">
                    {t("cookieStorageError")}
                  </p>
                )}
              </div>
              <div className="cookie-consent-actions">
                <button className="button secondary" type="button" onClick={() => choose("rejected")}>
                  {t("cookieReject")}
                </button>
                <button className="button" type="button" onClick={() => choose("accepted")}>
                  {t("cookieAccept")}
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </CookieConsentContext.Provider>
  );
}
