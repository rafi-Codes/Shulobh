"use client";

import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, CircleHelp, Compass, Languages, Mail, MessageCircle, Route, X, Zap } from "lucide-react";
import Tooltip03 from "@/components/ui/tooltip-03";
import { useDemoStore, type DemoRole } from "@/store/demo-store";
import { useSessionStore, type SessionRole } from "@/store/session.store";
import { SupportChatWidget } from "@/components/shared/SupportChatWidget";

type TourAudience = "visitor" | DemoRole;
type TourStep = {
  title: string;
  description: string;
  action: string;
  href: string;
};

const tourPlans = {
  visitor: [
    { title: "tourVisitorDiscoverTitle", description: "tourVisitorDiscoverDescription", action: "tourActionLearnHowItWorks", href: "/faq/" },
    { title: "tourVisitorBuyerTitle", description: "tourVisitorBuyerDescription", action: "tourActionCreateBuyerAccount", href: "/signup/" },
    { title: "tourVisitorWholesalerTitle", description: "tourVisitorWholesalerDescription", action: "tourActionRegisterWholesaler", href: "/wholesaler/sign-up/" },
    { title: "tourVisitorDeliveryTitle", description: "tourVisitorDeliveryDescription", action: "tourActionRegisterDelivery", href: "/delivery/sign-up/" },
    { title: "tourVisitorAdminTitle", description: "tourVisitorAdminDescription", action: "tourActionAdminSignIn", href: "/admin/" },
    { title: "tourVisitorSignInTitle", description: "tourVisitorSignInDescription", action: "tourActionSignIn", href: "/login/" },
  ],
  household: [
    { title: "tourHouseholdCampaignTitle", description: "tourHouseholdCampaignDescription", action: "tourActionBrowseCampaigns", href: "/campaigns/" },
    { title: "tourHouseholdPledgeTitle", description: "tourHouseholdPledgeDescription", action: "tourActionJoinCampaign", href: "/campaigns/mirpur-oil/join/" },
    { title: "tourHouseholdOrdersTitle", description: "tourHouseholdOrdersDescription", action: "tourActionTrackOrders", href: "/orders/" },
  ],
  entrepreneur: [
    { title: "tourEntrepreneurCampaignTitle", description: "tourEntrepreneurCampaignDescription", action: "tourActionBrowseCampaigns", href: "/campaigns/" },
    { title: "tourEntrepreneurPledgeTitle", description: "tourEntrepreneurPledgeDescription", action: "tourActionJoinCampaign", href: "/campaigns/mirpur-oil/join/" },
    { title: "tourEntrepreneurOrdersTitle", description: "tourEntrepreneurOrdersDescription", action: "tourActionTrackOrders", href: "/orders/" },
  ],
  wholesaler: [
    { title: "tourWholesalerVerificationTitle", description: "tourWholesalerVerificationDescription", action: "tourActionReviewProfile", href: "/wholesaler/profile/#wholesaler-verification" },
    { title: "tourWholesalerQuoteTitle", description: "tourWholesalerQuoteDescription", action: "tourActionSubmitQuote", href: "/wholesaler/#wholesaler-quote" },
    { title: "tourWholesalerOrdersTitle", description: "tourWholesalerOrdersDescription", action: "tourActionOpenAwardedOrders", href: "/wholesaler/orders/" },
  ],
  delivery: [
    { title: "tourDeliveryPickupTitle", description: "tourDeliveryPickupDescription", action: "tourActionOpenPickupList", href: "/delivery/" },
    { title: "tourDeliveryRouteTitle", description: "tourDeliveryRouteDescription", action: "tourActionPlanRoute", href: "/delivery/route/" },
    { title: "tourDeliveryHandoverTitle", description: "tourDeliveryHandoverDescription", action: "tourActionCompleteHandover", href: "/delivery/stops/3/" },
  ],
  admin: [
    { title: "tourAdminVerificationTitle", description: "tourAdminVerificationDescription", action: "tourActionReviewVerifications", href: "/admin/verifications/" },
    { title: "tourAdminCampaignsTitle", description: "tourAdminCampaignsDescription", action: "tourActionManageCampaigns", href: "/admin/campaigns/" },
    { title: "tourAdminAwardTitle", description: "tourAdminAwardDescription", action: "tourActionReviewAward", href: "/admin/ai/award/" },
  ],
} as const satisfies Record<TourAudience, readonly TourStep[]>;

const audienceLabelKeys = {
  visitor: "tourAudienceVisitor",
  household: "tourAudienceHousehold",
  entrepreneur: "tourAudienceEntrepreneur",
  wholesaler: "tourAudienceWholesaler",
  delivery: "tourAudienceDelivery",
  admin: "tourAudienceAdmin",
} as const;

const subscribeToMount = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function getTourAudience(role: DemoRole | SessionRole): TourAudience {
  return role === "delivery_staff" ? "delivery" : role;
}

export function DemoMenu({ hasBottomNav = false }: { hasBottomNav?: boolean }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const mounted = useSyncExternalStore(subscribeToMount, getClientMounted, getServerMounted);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const previousAudienceRef = useRef<TourAudience | null>(null);
  const locale = useDemoStore((state) => state.locale);
  const setLocale = useDemoStore((state) => state.setLocale);
  const signedIn = useDemoStore((state) => state.signedIn);
  const demoRole = useDemoStore((state) => state.role);
  const sessionRole = useSessionStore((state) => state.role);
  const audience = signedIn ? getTourAudience(sessionRole ?? demoRole) : "visitor";
  const steps = tourPlans[audience];
  const stepIndex = tourStep === null ? 0 : Math.min(tourStep, steps.length - 1);
  const activeStep = steps[stepIndex];

  useEffect(() => {
    if (previousAudienceRef.current !== null && previousAudienceRef.current !== audience) {
      setTourStep((current) => current === null ? null : 0);
    }
    previousAudienceRef.current = audience;
  }, [audience]);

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
          <Link
            className="demo-fab-action demo-fab-contact"
            href="/contact/"
            aria-label={t("contactTitle")}
            onClick={() => setOpen(false)}
          >
            <Mail size={21} aria-hidden="true" />
            <span className="demo-fab-tooltip" aria-hidden="true">{t("contactTitle")}</span>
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
    <Dialog.Root
      open={tourStep !== null}
      onOpenChange={(isOpen) => { if (!isOpen) setTourStep(null); }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="guided-tour-overlay" />
        {tourStep !== null && (
          <Dialog.Content
            className="guided-tour-dialog"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              toggleRef.current?.focus();
            }}
          >
            <div className="guided-tour-header">
              <div className="guided-tour-topline">
                <span className="guided-tour-brand"><Compass size={18} aria-hidden="true" />{t("guidedTour")}</span>
                <Dialog.Close asChild>
                  <button className="guided-tour-close" type="button" aria-label={t("tourClose")}>
                    <X size={19} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
              <div className="guided-tour-progress-row">
                <span className="guided-tour-audience">{t(audienceLabelKeys[audience])}</span>
                <span className="guided-tour-step-count">{t("tourStepOf", { current: stepIndex + 1, total: steps.length })}</span>
              </div>
              <div
                className="guided-tour-progress"
                role="progressbar"
                aria-label={t("guidedTour")}
                aria-valuemin={1}
                aria-valuemax={steps.length}
                aria-valuenow={stepIndex + 1}
                aria-valuetext={t("tourStepOf", { current: stepIndex + 1, total: steps.length })}
              >
                <span style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} />
              </div>
            </div>
            <div className="guided-tour-body">
              <Dialog.Title className="guided-tour-title">{t(activeStep.title)}</Dialog.Title>
              <Dialog.Description className="guided-tour-description">{t(activeStep.description)}</Dialog.Description>
              <p className="guided-tour-hint">{t("tourHint")}</p>
              <Link
                className="button guided-tour-open-step"
                href={activeStep.href}
                onClick={() => setTourStep(null)}
              >
                {t(activeStep.action)}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="guided-tour-footer">
              <button
                className="button secondary guided-tour-previous"
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setTourStep(Math.max(0, stepIndex - 1))}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                {t("tourPrevious")}
              </button>
              {stepIndex < steps.length - 1
                ? (
                  <button className="button guided-tour-next" type="button" onClick={() => setTourStep(stepIndex + 1)}>
                    {t("tourNext")}
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                )
                : (
                  <Dialog.Close asChild>
                    <button className="button guided-tour-next" type="button">{t("tourFinish")}</button>
                  </Dialog.Close>
                )}
            </div>
          </Dialog.Content>
        )}
      </Dialog.Portal>
    </Dialog.Root>
    {supportOpen && createPortal(
      <SupportChatWidget open={supportOpen} onClose={() => setSupportOpen(false)} />,
      document.body,
    )}
  </>;
}
