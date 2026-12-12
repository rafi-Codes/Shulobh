"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, Bell, ChartNoAxesCombined, CheckCircle2, Clock3, Download, LayoutDashboard, PackageCheck, ReceiptText, Trash2, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/components/shared/AppShell";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { PageHeading } from "@/components/shared/PageHeading";
import { SaveToggle } from "@/components/shared/SaveToggle";
import { AccountDeleteConfirmation } from "@/components/ui/account-delete-confirmation";
import { CalendarDatePicker } from "@/components/ui/calendar-date-picker";
import DatePicker12 from "@/components/ui/date-picker-12";
import Tooltip03 from "@/components/ui/tooltip-03";
import { VerificationStatusBadge, type VerificationDocumentStatus } from "@/components/ui/verification-status-badge";
import { SignOutConfirmation } from "@/components/ui/sign-out-confirmation";
import Switch20 from "@/components/ui/switch-20";
import { DocumentUploadPopover } from "@/components/wholesaler/DocumentUploadPopover";
import { WholesalerProfileEditDialog } from "@/components/wholesaler/WholesalerProfileEditDialog";
import { formatNumber, taka } from "@/lib/formatters";
import { getBidRankBand, scoreBids } from "@/lib/domain/bidding";
import { demoProducts, demoWholesalers } from "@/mock/demo-scenario";
import {
  demoLockedDemandRound,
  wholesalerDocumentKeys,
} from "@/mock/wholesaler";
import { useDemoStore } from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { apiRequest } from "@/lib/api/client";

const lockedDemandProduct = (() => {
  const product = demoProducts.find(({ sku }) => sku === demoLockedDemandRound.productSku);
  if (!product) throw new Error("The wholesaler demo demand references an unknown product SKU.");
  return product;
})();

const demoWholesaler = (() => {
  const wholesaler = demoWholesalers.find(({ id }) => id === "demo-wholesaler-b");
  if (!wholesaler) throw new Error("The demo wholesaler account is not configured.");
  return wholesaler;
})();

const expectedDeliveryDate = new Date(`${demoLockedDemandRound.expectedDeliveryDate}T00:00:00`);

const quoteInputSchema = z.object({
  unitPrice: z.coerce.number().finite().positive(),
  minUnits: z.coerce.number().int().positive(),
  maxUnits: z.coerce.number().int().positive(),
  stockExpiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pickupStart: z.string().min(1),
  pickupEnd: z.string().min(1),
  notes: z.string().max(300),
});

const portalLinks = [
  { href: "/wholesaler/", key: "navDashboard", Icon: LayoutDashboard },
  { href: "/wholesaler/orders/", key: "navOrders", Icon: PackageCheck },
  { href: "/wholesaler/statements/", key: "navStatements", Icon: ReceiptText },
  { href: "/wholesaler/insights/", key: "navInsights", Icon: ChartNoAxesCombined },
  { href: "/wholesaler/profile/", key: "navProfile", Icon: UserRound },
] as const;

function WholesalerNavigation() {
  const t = useTranslations("wholesaler");
  const pathname = usePathname() ?? "";
  const currentPath = pathname.replace(/\/$/, "");
  const [dockCompact, setDockCompact] = useState(false);

  useEffect(() => {
    const updateDockSize = () => setDockCompact(window.scrollY > 24);
    updateDockSize();
    window.addEventListener("scroll", updateDockSize, { passive: true });
    return () => window.removeEventListener("scroll", updateDockSize);
  }, []);

  useEffect(() => {
    const alignCurrentLink = () => {
      document.querySelector<HTMLElement>(".wholesaler-bottom-nav [aria-current='page']")
        ?.scrollIntoView({ behavior: "instant", block: "nearest", inline: "center" });
    };
    alignCurrentLink();
    window.addEventListener("resize", alignCurrentLink);
    return () => window.removeEventListener("resize", alignCurrentLink);
  }, [currentPath]);

  return (
    <nav
      className={`bottom-nav wholesaler-bottom-nav${dockCompact ? " is-compact" : ""}`}
      aria-label={t("portalNavigation")}
    >
      {portalLinks.map(({ href, key, Icon }) => {
        const isCurrent = currentPath === href.replace(/\/$/, "");
        return (
          <Tooltip03 key={href} label={t(key)} placement="top">
            {(tooltipProps) => (
              <Link
                {...tooltipProps}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`bottom-nav-item${isCurrent ? " active" : ""}`}
              >
                <span className="bottom-nav-icon"><Icon aria-hidden="true" /></span>
                <span className="bottom-nav-label">{t(key)}</span>
                <span className="bottom-nav-dot" aria-hidden="true" />
              </Link>
            )}
          </Tooltip03>
        );
      })}
    </nav>
  );
}

function WholesalerPageFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <AppShell showBackButton={false} showBottomNav>
      <div className="wholesaler-page-content">
        <PageHeading title={title} subtitle={subtitle} />
        <div className="wholesaler-page-sections">{children}</div>
      </div>
      <WholesalerNavigation />
    </AppShell>
  );
}

export function WholesalerPage() {
  const t = useTranslations("wholesaler");
  const consentT = useTranslations();
  const privacyConsent = usePrivacyConsent(consentT("privacyPurposeQuote"));
  const locale = useDemoStore((state) => state.locale);
  const wholesalerVerified = useDemoStore((state) => state.wholesalerVerified);
  const setQuoteSubmitted = useDemoStore((state) => state.setQuoteSubmitted);
  const [submitted, setSubmitted] = useState(false);
  const [rank, setRank] = useState<{ rank: number; total: number } | null>(null);
  const [stockExpiryDate, setStockExpiryDate] = useState<Date>();
  const quoteFormRef = useRef<HTMLFormElement>(null);
  const quoteSaveButtonRef = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState<
    | "quoteValidationError"
    | "quoteCeilingError"
    | "quoteRangeError"
    | "quoteExpiryError"
    | "quotePickupError"
    | ""
  >("");

  function submitQuote() {
    if (!privacyConsent.requireConsent()) return false;
    const form = quoteFormRef.current;
    if (!form) throw new Error("The wholesaler quotation form is unavailable.");
    const formData = new FormData(form);
    const result = quoteInputSchema.safeParse({
      unitPrice: formData.get("unitPrice") ?? "",
      minUnits: formData.get("minUnits") ?? "",
      maxUnits: formData.get("maxUnits") ?? "",
      stockExpiryDate: formData.get("stockExpiryDate") ?? "",
      pickupStart: formData.get("pickupStart") ?? "",
      pickupEnd: formData.get("pickupEnd") ?? "",
      notes: String(formData.get("notes") ?? ""),
    });

    if (!result.success) {
      setError("quoteValidationError");
      return false;
    }

    const quote = result.data;
    const pricePaisa = Math.round(quote.unitPrice * 100);
    if (!Number.isSafeInteger(pricePaisa) || pricePaisa > demoLockedDemandRound.ceilingPricePaisa) {
      setError("quoteCeilingError");
      return false;
    }
    if (quote.minUnits > quote.maxUnits || quote.maxUnits > demoLockedDemandRound.confirmedUnits) {
      setError("quoteRangeError");
      return false;
    }
    if (quote.stockExpiryDate < demoLockedDemandRound.expectedDeliveryDate) {
      setError("quoteExpiryError");
      return false;
    }
    const pickupStart = Date.parse(quote.pickupStart);
    const pickupEnd = Date.parse(quote.pickupEnd);
    if (!Number.isFinite(pickupStart) || !Number.isFinite(pickupEnd) || pickupStart >= pickupEnd) {
      setError("quotePickupError");
      return false;
    }

    const bidRank = scoreBids(demoWholesalers.map((wholesaler) => ({
      id: wholesaler.id,
      pricePaisa: wholesaler.id === demoWholesaler.id ? pricePaisa : wholesaler.bidPricePaisa,
      reliabilityScore: wholesaler.reliabilityScore,
      distanceKm: wholesaler.distanceKm,
    }))).rankFor(demoWholesaler.id);
    if (!bidRank) throw new Error("The submitted demo quote could not be ranked.");

    setError("");
    setRank(bidRank);
    void apiRequest<{ id: number }>("/campaigns/1/quotations", {
      method: "POST",
      body: JSON.stringify({
        unit_price_paisa: pricePaisa,
        stock_expiry: quote.stockExpiryDate,
        pickup_start: "08:00",
        pickup_end: "18:00",
      }),
    }).catch(() => setError("quoteValidationError"));
    return true;
  }

  function reviseQuote() {
    privacyConsent.reset();
    setRank(null);
    setSubmitted(false);
    setQuoteSubmitted(false);
  }

  return (
    <WholesalerPageFrame title={t("portalTitle")} subtitle={t("portalSubtitle")}>
      {!wholesalerVerified && (
        <div className="wholesaler-verification-alert" role="alert">
          <AlertCircle aria-hidden="true" size={18} />
          <p>
            {t("verificationNeededAlert")}{" "}
            <Link href="/wholesaler/profile/#wholesaler-verification">{t("reviewVerification")}</Link>
          </p>
        </div>
      )}
      <section className="grid grid-2 wholesaler-metrics" aria-label={t("accountOverview")}>
        <article className="card">
          <span className="eyebrow">{t("reliability")}</span>
          <p className="stats-value">{formatNumber(Math.round(demoWholesaler.reliabilityScore * 100), locale)}%</p>
          <span className="muted">{t("reliabilityBasis")}</span>
        </article>
        <article className="card">
          <span className="eyebrow">{t("depositStatus")}</span>
          <p className="stats-value">{taka(demoWholesaler.depositPaisa / 100, locale)}</p>
          <span className="muted">{t("depositOnFile")}</span>
        </article>
      </section>

      <div className="grid grid-2 wholesaler-dashboard-grid">
        <section className="card wholesaler-demand-card">
          <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
            <h2 className="card-title">{t("lockedDemandTitle")}</h2>
            <span className="pill">{t("lockedRoundStatus")}</span>
          </div>
          <p className="muted">{t("lockedDemandDemoNote")}</p>
          <dl className="wholesaler-demand-facts">
            <div><dt>{t("productSku")}</dt><dd>{lockedDemandProduct.brand} · {lockedDemandProduct.name} · {lockedDemandProduct.packSize}<br /><span className="muted">{lockedDemandProduct.sku}</span></dd></div>
            <div><dt>{t("demandArea")}</dt><dd>{t("mirpur10")}</dd></div>
            <div><dt>{t("confirmedUnits")}</dt><dd>{formatNumber(demoLockedDemandRound.confirmedUnits, locale)} {t("units")}</dd></div>
            <div><dt>{t("maximumUnitPrice")}</dt><dd>{taka(demoLockedDemandRound.ceilingPricePaisa / 100, locale)}</dd></div>
            <div><dt>{t("expectedDeliveryDate")}</dt><dd>{demoLockedDemandRound.expectedDeliveryDate}</dd></div>
            <div><dt>{t("bidWindow")}</dt><dd>{t("hoursValue", { count: formatNumber(demoLockedDemandRound.bidWindowHours, locale) })}</dd></div>
          </dl>
          <p className="eyebrow">{t("sealedQuotePrivacy")}</p>
          <Link className="text-link" href="/wholesaler/orders/">{t("viewAwardedOrders")}</Link>
        </section>

        <section className="card" id="wholesaler-quote">
          <h2 className="card-title">{t("submitQuoteTitle")}</h2>
          {submitted ? (
            <div role="status" className="card advisory wholesaler-quote-result">
              <strong>{t("quoteReceived")}</strong>
              {rank && (
                <div className="wholesaler-rank-range">
                  <span className="eyebrow">{t("quoteRankRangeLabel")}</span>
                  <strong className={`wholesaler-rank-range-value wholesaler-rank-range-${getBidRankBand(rank.rank, rank.total)}`}>
                    {t(`quoteRankRange.${getBidRankBand(rank.rank, rank.total)}`)}
                  </strong>
                  <div className="wholesaler-rank-range-meter" aria-hidden="true">
                    {(["top", "middle", "bottom"] as const).map((band) => (
                      <span className={getBidRankBand(rank.rank, rank.total) === band ? "is-active" : ""} key={band} />
                    ))}
                  </div>
                </div>
              )}
              <p>{t("rankOnlyNotice")}</p>
              <p>{t("winningBidBinding")}</p>
              <button className="button secondary small" type="button" onClick={reviseQuote}>{t("reviseQuote")}</button>
            </div>
          ) : (
            <form
              ref={quoteFormRef}
              className="wholesaler-quote-form"
              onSubmit={(event) => {
                event.preventDefault();
                quoteSaveButtonRef.current?.click();
              }}
              noValidate
            >
              <FloatingInput label={t("unitPriceLabel")} name="unitPrice" type="number" min="1" step="1" required />
              <div className="grid grid-2">
                <FloatingInput label={t("minimumUnitsLabel")} name="minUnits" type="number" min="1" max={demoLockedDemandRound.confirmedUnits} defaultValue="1" required />
                <FloatingInput label={t("maximumUnitsLabel")} name="maxUnits" type="number" min="1" max={demoLockedDemandRound.confirmedUnits} defaultValue={demoLockedDemandRound.confirmedUnits} required />
              </div>
              <div className="wholesaler-stock-expiry">
                <p className="date-time-range-label">{t("stockExpiryLabel")}</p>
                <div className="date-time-range-controls date-time-range-controls-single">
                  <CalendarDatePicker
                    value={stockExpiryDate}
                    onChange={setStockExpiryDate}
                    ariaLabel={t("stockExpiryLabel")}
                    defaultMonth={expectedDeliveryDate}
                    minDate={expectedDeliveryDate}
                    name="stockExpiryDate"
                  />
                </div>
              </div>
              <DatePicker12
                startLabel={t("pickupStartLabel")}
                endLabel={t("pickupEndLabel")}
                startDateLabel={t("pickupStartDateLabel")}
                endDateLabel={t("pickupEndDateLabel")}
                startTimeLabel={t("pickupStartTimeLabel")}
                endTimeLabel={t("pickupEndTimeLabel")}
                startName="pickupStart"
                endName="pickupEnd"
                defaultMonth={expectedDeliveryDate}
                required
              />
              <div className="floating-input-wrap wholesaler-notes-field">
                <textarea className="input floating-input-control" id="wholesaler-quote-notes" name="notes" rows={3} maxLength={300} placeholder=" " />
                <label className="floating-input-label is-raised" htmlFor="wholesaler-quote-notes">{t("quoteNotesLabel")}</label>
              </div>
              <div className="card advisory">
                <strong>{t("withdrawalWarningTitle")}</strong>
                <p>{t("withdrawalWarning")}</p>
              </div>
              {error && <p role="alert" className="wholesaler-form-error">{t(error)}</p>}
              {privacyConsent.field}
              <SaveToggle
                ref={quoteSaveButtonRef}
                type="button"
                full
                idleText={t("sealQuote")}
                savedText={t("quoteSealedButton")}
                onSave={submitQuote}
                onStatusChange={(status) => {
                  if (status === "saved") {
                    setSubmitted(true);
                    setQuoteSubmitted(true);
                  }
                }}
              />
            </form>
          )}
        </section>
      </div>
      <section className="card wholesaler-award-policy">
        <h2 className="card-title">{t("awardPolicyTitle")}</h2>
        <p>{t("awardPolicyDescription")}</p>
      </section>
    </WholesalerPageFrame>
  );
}

function WholesalerVerificationSection() {
  const t = useTranslations("wholesaler");
  const locale = useDemoStore((state) => state.locale);
  const verified = useDemoStore((state) => state.wholesalerVerified);
  const documentStatuses = useDemoStore((state) => state.wholesalerDocumentStatuses);
  const setVerified = useDemoStore((state) => state.setWholesalerVerified);
  const setDocumentStatus = useDemoStore((state) => state.setWholesalerDocumentStatus);
  const completedDocuments = wholesalerDocumentKeys.filter((documentKey) => documentStatuses[documentKey] === "done").length;
  const statusLabels: Record<VerificationDocumentStatus, string> = {
    "in-progress": t("documentStatusInProgress"),
    cancelled: t("documentStatusCancelled"),
    done: t("documentStatusDone"),
  };
  const progressCount = t("documentProgressCount", {
    completed: formatNumber(completedDocuments, locale),
    total: formatNumber(wholesalerDocumentKeys.length, locale),
  });
  return (
    <section id="wholesaler-verification" className="card wholesaler-verification-section" aria-labelledby="wholesaler-verification-title">
      <div className="row wholesaler-order-heading">
        <div>
          <p className="eyebrow">{t("verificationTitle")}</p>
          <h2 id="wholesaler-verification-title" className="card-title">{t("businessDocuments")}</h2>
        </div>
        <span className="pill">{t(verified ? "verified" : "needsChanges")}</span>
      </div>
      <p className="muted">{t("verificationSubtitle")}</p>
      <div className="grid grid-2 wholesaler-verification-grid">
        <div>
          {completedDocuments < wholesalerDocumentKeys.length && (
            <div className="wholesaler-document-progress">
              <div className="row wholesaler-document-progress-heading">
                <span>{t("documentReviewProgress")}</span>
                <strong>{formatNumber(completedDocuments, locale)}/{formatNumber(wholesalerDocumentKeys.length, locale)}</strong>
              </div>
              <div
                className="progress wholesaler-document-progress-track"
                role="progressbar"
                aria-label={t("documentReviewProgress")}
                aria-valuemin={0}
                aria-valuemax={wholesalerDocumentKeys.length}
                aria-valuenow={completedDocuments}
                aria-valuetext={progressCount}
              >
                <span style={{ width: `${(completedDocuments / wholesalerDocumentKeys.length) * 100}%` }} />
              </div>
              <p className="muted">{progressCount}</p>
            </div>
          )}
          <ul className="wholesaler-document-list">
            {wholesalerDocumentKeys.map((documentKey) => {
              const status = documentStatuses[documentKey];
              return (
              <li className="wholesaler-document-item" key={documentKey} data-document-key={documentKey} data-document-status={status}>
                <span>{t(documentKey)}</span>
                <div className="wholesaler-document-actions">
                  {status !== "not-submitted" && (
                    <VerificationStatusBadge status={status} label={statusLabels[status]} />
                  )}
                  {status !== "done" && (
                    <DocumentUploadPopover
                      documentLabel={t(documentKey)}
                      showTrigger={status === "not-submitted"}
                      onUploadStarted={() => setDocumentStatus(documentKey, "in-progress")}
                      onUploadComplete={() => setDocumentStatus(documentKey, "done")}
                      onUploadCancelled={() => setDocumentStatus(documentKey, "cancelled")}
                    />
                  )}
                </div>
              </li>
              );
            })}
          </ul>
          <p className="muted">{t("documentPrivacyNote")}</p>
        </div>
        <div>
          <h2 className="card-title">{t("reliabilityAndDeposit")}</h2>
          <dl className="wholesaler-demand-facts">
            <div><dt>{t("reliability")}</dt><dd>{formatNumber(Math.round(demoWholesaler.reliabilityScore * 100), locale)}%</dd></div>
            <div><dt>{t("depositStatus")}</dt><dd>{taka(demoWholesaler.depositPaisa / 100, locale)} · {t("depositOnFile")}</dd></div>
          </dl>
          <p className="muted">{t("depositDemoNote")}</p>
        </div>
      </div>
      <div className="row wholesaler-action-row">
        <button className="button" type="button" onClick={() => setVerified(true)}>{t("markDemoVerified")}</button>
        <button className="button secondary" type="button" onClick={() => setVerified(false)}>{t("requestChanges")}</button>
      </div>
      {!verified && <p role="status">{t("verificationChangeReason")}</p>}
    </section>
  );
}

export function WholesalerOrdersPage() {
  const t = useTranslations("wholesaler");
  return (
    <WholesalerPageFrame title={t("ordersTitle")} subtitle={t("ordersSubtitle")}>
      <section className="card">
        <div className="row wholesaler-order-heading">
          <div>
            <h2 className="card-title">{t("awardedOrderName")}</h2>
            <p className="muted">{t("orderReference")}</p>
          </div>
          <span className="pill">{t("awardedSample")}</span>
        </div>
        <dl className="wholesaler-demand-facts wholesaler-order-facts">
          <div><dt>{t("pickupWindow")}</dt><dd>{t("samplePickupWindow")}</dd></div>
          <div><dt>{t("orderQuantity")}</dt><dd>{t("sampleOrderQuantity")}</dd></div>
          <div><dt>{t("pickupLocation")}</dt><dd>{t("pickupAtWholesaler")}</dd></div>
        </dl>
        <p className="card advisory wholesaler-binding-note">{t("winningBidBinding")}</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("collectionBatch")}</th><th>{t("units")}</th><th>{t("handoverStatus")}</th></tr></thead>
            <tbody>
              <tr><td>{t("batchOne")}</td><td>2</td><td><span className="table-status table-status-complete"><CheckCircle2 size={16} aria-hidden="true" />{t("handoverComplete")}</span></td></tr>
              <tr><td>{t("batchTwo")}</td><td>1</td><td><span className="table-status table-status-pending"><Clock3 size={16} aria-hidden="true" />{t("handoverPending")}</span></td></tr>
              <tr><td>{t("batchThree")}</td><td>3</td><td><span className="table-status table-status-pending"><Clock3 size={16} aria-hidden="true" />{t("handoverPending")}</span></td></tr>
            </tbody>
          </table>
        </div>
        <p className="eyebrow">{t("orderPrivacyNote")}</p>
      </section>
    </WholesalerPageFrame>
  );
}

export function StatementsPage() {
  const t = useTranslations("wholesaler");
  const locale = useDemoStore((state) => state.locale);
  return (
    <WholesalerPageFrame title={t("statementsTitle")} subtitle={t("statementsSubtitle")}>
      <section className="grid grid-3 wholesaler-metrics" aria-label={t("statementOverview")}>
        <article className="card"><span className="eyebrow">{t("completedSales")}</span><p className="stats-value">{taka(72000, locale)}</p></article>
        <article className="card"><span className="eyebrow">{t("platformCommission")}</span><p className="stats-value">{taka(1800, locale)}</p></article>
        <article className="card"><span className="eyebrow">{t("payoutStatus")}</span><p className="stats-value">{t("scheduled")}</p></article>
      </section>
      <section className="card">
        <h2 className="card-title">{t("statementHistory")}</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("statementPeriod")}</th><th>{t("grossSales")}</th><th>{t("platformCommission")}</th><th>{t("netPayout")}</th><th>{t("payoutStatus")}</th></tr></thead>
            <tbody><tr><td>{t("sampleStatementPeriod")}</td><td>{taka(72000, locale)}</td><td>{taka(1800, locale)}</td><td>{taka(70200, locale)}</td><td><span className="table-status table-status-pending"><Clock3 size={16} aria-hidden="true" />{t("scheduled")}</span></td></tr></tbody>
          </table>
        </div>
      </section>
      <p className="eyebrow">{t("statementDemoNote")}</p>
    </WholesalerPageFrame>
  );
}

export function WholesalerInsightsPage() {
  const t = useTranslations("wholesaler");
  return (
    <WholesalerPageFrame title={t("insightsTitle")} subtitle={t("insightsSubtitle")}>
      <section className="card wholesaler-insights-card">
        <p className="pill">{t("insightsLocked")}</p>
        <h2 className="card-title">{t("insightsDescriptionTitle")}</h2>
        <p className="muted">{t("insightsDescription")}</p>
        <div className="chart-bars" aria-hidden="true">{[44, 58, 64, 72].map((width, index) => <div key={index} className="chart-track"><div className="chart-bar" style={{ width: `${width}%` }} /></div>)}</div>
        <p className="eyebrow">{t("insightsPrivacyNote")}</p>
      </section>
    </WholesalerPageFrame>
  );
}

export function WholesalerProfilePage() {
  const t = useTranslations("wholesaler");
  const router = useRouter();
  const profile = useDemoStore((state) => state.wholesalerProfile);
  const updateProfile = useDemoStore((state) => state.updateWholesalerProfile);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const notificationPreferences = useDemoStore((state) => state.notificationPreferences.wholesaler);
  const setNotificationPreference = useDemoStore((state) => state.setNotificationPreference);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function saveProfile(nextProfile: typeof profile) {
    updateProfile(nextProfile);
    void apiRequest("/auth/me", {
      method: "PATCH",
      body: JSON.stringify({
        name: nextProfile.businessName,
        email: nextProfile.email,
        area_id: nextProfile.areaId === "mirpur-10" ? 1 : 2,
        delivery_address: nextProfile.streetAddress,
        map_x: nextProfile.serviceMapPoint?.x,
        map_y: nextProfile.serviceMapPoint?.y,
      }),
    }).catch(() => undefined);
    setSaved(true);
  }

  async function downloadProfileData() {
    let serverData: object = {};
    try {
      serverData = await apiRequest<object>("/privacy/export");
      await apiRequest("/privacy/export", { method: "POST" });
    } catch {
      serverData = { exportUnavailable: true };
    }
    const data = {
      accountType: "wholesaler",
      exportedAt: new Date().toISOString(),
      serverData,
      profile,
      notifications: {
        sms: notificationPreferences.sms,
        inApp: notificationPreferences.inApp,
      },
    };
    const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = "shulobh-wholesaler-account-data.json";
    downloadLink.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <WholesalerPageFrame title={t("profileTitle")} subtitle={t("profileSubtitle")}>
      <div className="grid grid-2 wholesaler-dashboard-grid wholesaler-profile-grid">
        <section className="card wholesaler-profile-summary">
          <p className="eyebrow">{t("businessProfile")}</p>
          <dl className="wholesaler-demand-facts">
            <div><dt>{t("businessNameLabel")}</dt><dd>{profile.businessName}</dd></div>
            <div><dt>{t("contactPerson")}</dt><dd>{profile.contactName}</dd></div>
            <div><dt>{t("phoneNumber")}</dt><dd>{profile.phone}</dd></div>
            <div><dt>{t("emailAddress")}</dt><dd>{profile.email}</dd></div>
            <div><dt>{t("businessAddress")}</dt><dd>{profile.shopNumber}, {profile.streetAddress}, {t(profile.areaId === "mirpur-10" ? "mirpur10" : "mohammadpur")}</dd></div>
          </dl>
          <p className="muted">{t("profileDataNote")}</p>
          <button className="button secondary" type="button" onClick={() => setEditorOpen(true)}>{t("editProfile")}</button>
        </section>

        {saved && <p role="status" className="wholesaler-saved-message">{t("profileSaved")}</p>}
      </div>
      <div className="grid grid-2 wholesaler-profile-settings">
        <section className="card">
          <h2 className="card-title"><Bell size={18} aria-hidden="true" />{t("notificationSettings")}</h2>
          <div className="wholesaler-notification-options profile-notification-options">
            <Switch20
              channel="sms"
              checked={notificationPreferences.sms}
              onCheckedChange={(enabled) => setNotificationPreference("wholesaler", "sms", enabled)}
            />
            <Switch20
              channel="inApp"
              checked={notificationPreferences.inApp}
              onCheckedChange={(enabled) => setNotificationPreference("wholesaler", "inApp", enabled)}
            />
          </div>
          <p className="muted">{t("notificationDeliveryNote")}</p>
        </section>
        <section className="card profile-data-card">
          <h2 className="card-title">{t("accountDataTitle")}</h2>
          <div className="profile-data-copy">
            <p className="profile-data-policy">{t("accountDataPolicy")}</p>
            <Link className="text-link" href="/privacy/">{t("termsPrivacyLink")}</Link>
          </div>
          <div className="profile-data-actions">
            <button className="button secondary small" type="button" onClick={() => void downloadProfileData()}>
              <Download size={16} aria-hidden="true" />{t("downloadMyData")}
            </button>
            <button className="button small danger-button" type="button" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={16} aria-hidden="true" />{t("deleteMyAccount")}
            </button>
          </div>
        </section>
      </div>
      <WholesalerVerificationSection />
      {editorOpen && (
        <WholesalerProfileEditDialog
          isOpen
          profile={profile}
          onClose={() => setEditorOpen(false)}
          onSave={saveProfile}
        />
      )}
      <AccountDeleteConfirmation
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("deleteDemoTitle")}
        description={t("deleteDemoDescription")}
        cancelLabel={t("cancelEdit")}
        confirmLabel={t("confirmDemoDelete")}
        onConfirm={() => {
          void apiRequest("/privacy/delete/confirm", { method: "POST" }).catch(() => undefined);
        }}
      />
      <SignOutConfirmation onConfirm={() => {
        setSignedIn(false);
        router.push("/");
      }} />
    </WholesalerPageFrame>
  );
}
