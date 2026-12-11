"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Languages, MonitorPlay, Moon, RotateCcw, Route, ShieldCheck, ShoppingBag, Store, Sun, Truck, UsersRound, X } from "lucide-react";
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
  const mounted = useSyncExternalStore(subscribeToMount, getClientMounted, getServerMounted);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reset = useDemoStore((state) => state.reset);
  const theme = useDemoStore((state) => state.theme);
  const locale = useDemoStore((state) => state.locale);
  const setTheme = useDemoStore((state) => state.setTheme);
  const setLocale = useDemoStore((state) => state.setLocale);
  const setRole = useDemoStore((state) => state.setRole);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const setAdminAuthenticated = useDemoStore((state) => state.setAdminAuthenticated);
  const destinations = [
    { id: "household", href: "/home/", label: t("demoHousehold"), Icon: UsersRound, color: "household", role: "household" as const },
    { id: "entrepreneur", href: "/home/", label: t("demoMicroEntrepreneur"), Icon: Store, color: "entrepreneur", role: "entrepreneur" as const },
    { id: "delivery", href: "/delivery/", label: "Delivery", Icon: Truck, color: "delivery", role: "delivery" as const },
    { id: "wholesaler", href: "/wholesaler/", label: t("demoWholesaler"), Icon: ShoppingBag, color: "wholesaler", role: "wholesaler" as const },
    { id: "admin", href: "/admin/", label: t("demoAdmin"), Icon: ShieldCheck, color: "admin", role: "admin" as const },
  ];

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

  function resetDemo() {
    try {
      window.localStorage.removeItem("shulobh-locale");
      window.localStorage.removeItem("shulobh-theme");
      window.localStorage.removeItem("shulobh-signed-in");
    } catch {
      // Reset remains available for the current page if storage is blocked.
    }
    reset();
    setOpen(false);
    setTourStep(null);
  }

  return <>
    {mounted && createPortal(
      <div className={`demo-fab-root${hasBottomNav ? " above-bottom-nav" : ""}`}>
        <Tooltip03 label={open ? "Close demo actions" : "Open demo actions"} placement="top">
          {(tooltipProps) => (
            <button
              {...tooltipProps}
              ref={toggleRef}
              className={`demo-fab-toggle${open ? " is-open" : ""}`}
              type="button"
              aria-expanded={open}
              aria-controls="demo-fab-menu"
              aria-label={open ? "Close demo actions" : "Open demo actions"}
              onClick={() => setOpen((current) => !current)}
            >
              <MonitorPlay className="demo-fab-demo-icon" size={26} aria-hidden="true" />
              <X className="demo-fab-close-icon" size={26} aria-hidden="true" />
            </button>
          )}
        </Tooltip03>
        <div
          className={`demo-fab-menu${open ? " is-open" : ""}`}
          id="demo-fab-menu"
          role="group"
          aria-label="Demo actions"
          inert={!open}
        >
          {destinations.map(({ id, href, label, Icon, color, role }) => (
            <Link
              className={`demo-fab-action demo-fab-${color}`}
              href={href}
              key={id}
              aria-label={label}
              onClick={() => {
                if (role) {
                  setRole(role);
                  if (role === "admin") {
                    setSignedIn(false);
                    setAdminAuthenticated(false);
                  } else {
                    setSignedIn(true);
                  }
                }
                setOpen(false);
              }}
            >
              <Icon size={21} aria-hidden="true" />
              <span className="demo-fab-tooltip" aria-hidden="true">{label}</span>
            </Link>
          ))}
          <button
            className="demo-fab-action demo-fab-tour"
            type="button"
            aria-label="Guided tour"
            onClick={() => { setOpen(false); setTourStep(0); }}
          >
            <Route size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">Guided tour</span>
          </button>
          <button
            className="demo-fab-action demo-fab-theme"
            type="button"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? <Moon size={21} aria-hidden="true" /> : <Sun size={21} aria-hidden="true" />}
            <span className="demo-fab-tooltip" aria-hidden="true">Toggle theme</span>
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
          <button className="demo-fab-action demo-fab-reset" type="button" aria-label="Reset demo" onClick={resetDemo}>
            <RotateCcw size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">Reset demo</span>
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
  </>;
}
