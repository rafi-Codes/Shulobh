"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { CircleHelp, Languages, MessageCircle, Route, X, Zap } from "lucide-react";
import Tooltip03 from "@/components/ui/tooltip-03";
import { useDemoStore } from "@/store/demo-store";

const tour = [
  ["Pledge", "/campaigns/mirpur-oil/join/"],
  ["Campaign fills", "/campaigns/mirpur-oil/"],
  ["Sealed quotes", "/wholesaler/"],
  ["Admin sign in", "/admin/"],
  ["Mock payment", "/pledge-confirmed/"],
  ["Pickup", "/delivery/"],
  ["Door delivery with code", "/delivery/stops/3/"],
];

const subscribeToMount = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function DemoMenu({ hasBottomNav = false }: { hasBottomNav?: boolean }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const mounted = useSyncExternalStore(subscribeToMount, getClientMounted, getServerMounted);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const locale = useDemoStore((state) => state.locale);
  const setLocale = useDemoStore((state) => state.setLocale);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return <>
    {mounted && createPortal(
      <div className={`demo-fab-root${hasBottomNav ? " above-bottom-nav" : ""}`}>
        <Tooltip03 label={open ? t("closeQuickActions") : t("openQuickActions")} placement="top">
          {(tooltipProps) => (
            <button
              {...tooltipProps}
              ref={toggleRef}
              className={`demo-fab-toggle${open ? " is-open" : ""}`}
              type="button"
              aria-expanded={open}
              aria-controls="demo-fab-menu"
              aria-label={open ? t("closeQuickActions") : t("openQuickActions")}
              onClick={() => setOpen((current) => !current)}
            >
              <Zap className="demo-fab-demo-icon" size={26} aria-hidden="true" />
              <X className="demo-fab-close-icon" size={26} aria-hidden="true" />
            </button>
          )}
        </Tooltip03>
        <div
          className={`demo-fab-menu${open ? " is-open" : ""}`}
          id="demo-fab-menu"
          role="group"
          aria-label={t("quickActions")}
          inert={!open}
        >
          <button
            className="demo-fab-action demo-fab-tour"
            type="button"
            aria-label={t("guidedTour")}
            onClick={() => { setOpen(false); setTourStep(0); }}
          >
            <Route size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">{t("guidedTour")}</span>
          </button>
          <Link
            className="demo-fab-action demo-fab-faq"
            href="/faq/"
            aria-label={t("faq")}
            onClick={() => setOpen(false)}
          >
            <CircleHelp size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">{t("faq")}</span>
          </Link>
          <button
            className="demo-fab-action demo-fab-support"
            type="button"
            aria-label={t("supportChat")}
            onClick={() => { setOpen(false); setSupportOpen(true); }}
          >
            <MessageCircle size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">{t("supportChat")}</span>
          </button>
          <button
            className="demo-fab-action demo-fab-language"
            type="button"
            aria-label={locale === "bn" ? "Switch to English" : "বাংলায় দেখুন"}
            onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
          >
            <Languages size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">{locale === "bn" ? "English" : "বাংলা"}</span>
          </button>
        </div>
      </div>,
      document.body,
    )}
    {tourStep !== null && createPortal(
      <div className="dialog-backdrop">
        <section className="dialog card" role="dialog" aria-modal="true" aria-labelledby="tour-title">
          <div className="row" style={{ justifyContent: "space-between" }}><span className="pill">Guided tour · {tourStep + 1} of {tour.length}</span><button className="icon-button" aria-label="Close guided tour" onClick={() => setTourStep(null)}><X size={18} /></button></div>
          <h2 id="tour-title">{tour[tourStep][0]}</h2>
          <p className="muted">Follow the sample story through the clickable prototype.</p>
          <Link className="button full" href={tour[tourStep][1]} onClick={() => setTourStep(null)}>Open this step</Link>
          <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
            <button className="button secondary small" disabled={tourStep === 0} onClick={() => setTourStep(Math.max(0, tourStep - 1))}>Previous</button>
            {tourStep < tour.length - 1
              ? <button className="button small" onClick={() => setTourStep(tourStep + 1)}>Next</button>
              : <button className="button small" onClick={() => setTourStep(null)}>Finish</button>}
          </div>
        </section>
      </div>,
      document.body,
    )}
    {supportOpen && createPortal(
      <div className="dialog-backdrop">
        <section className="dialog card support-chat-dialog" role="dialog" aria-modal="true" aria-labelledby="support-chat-title">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="pill">{t("supportChat")}</span>
            <button className="icon-button" type="button" aria-label={t("closeSupportChat")} onClick={() => setSupportOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <h2 id="support-chat-title">{t("supportChatTitle")}</h2>
          <p className="muted">{t("supportChatDescription")}</p>
          <Link className="button full" href="/faq/" onClick={() => setSupportOpen(false)}>
            {t("browseAnswers")}
          </Link>
        </section>
      </div>,
      document.body,
    )}
  </>;
}
