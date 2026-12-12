"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Download, ImagePlus, MapPin, Pencil, Phone, Trash2, Truck } from "lucide-react";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { AccountDeleteConfirmation } from "@/components/ui/account-delete-confirmation";
import { SignOutConfirmation } from "@/components/ui/sign-out-confirmation";
import Switch20 from "@/components/ui/switch-20";
import { ProductIllustration } from "@/components/shared/ProductIllustration";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { SaveToggle } from "@/components/shared/SaveToggle";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { ProfileEditDialog } from "@/components/household/ProfileEditDialog";
import { DeliveryAddressDialog } from "@/components/household/DeliveryAddressDialog";
import Breadcrumb1 from "@/components/ui/breadcrumb-01";
import { CostBreakdown, GroupPurchaseCard, PaymentTypeBadge, PoolProgress, PriceCompare } from "@/components/shared/CommerceComponents";
import { QuantityStepper } from "@/components/shared/InputComponents";
import { PrivacyConsentForm, usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { EmptyState, SavingsBadge, StatusTimeline } from "@/components/shared/FeedbackComponents";
import { campaigns, campaignProduct, type Campaign } from "@/mock/campaigns";
import { demoHousehold } from "@/mock/households";
import { demoOrder, orderTimeline } from "@/mock/orders";
import { retailReference, savingsByMonth } from "@/mock/savings";
import { formatNumber, getAvatarInitial, taka } from "@/lib/formatters";
import { formatTaka, toPaisa } from "@/lib/money";
import { enforceCap, isLockedIn, pledgeStatus } from "@/lib/domain/campaign";
import { splitDelivery } from "@/lib/domain/delivery";
import { B2B_WEIGHT_TIERS, HOUSEHOLD_DELIVERY_SHARE_PAISA, HOUSEHOLD_UNIT_CAP_PER_SKU, PERISHABLE_PAYMENT_WINDOW_HOURS, PLATFORM_FEE_PAISA, WAITLIST_BUFFER_PCT } from "@/mock/assumptions";
import { demoEntrepreneurHistory } from "@/mock/demo-scenario";
import { useDemoStore, type DemoFlow, type LastPledge } from "@/store/demo-store";
import { apiRequest } from "@/lib/api/client";

function useCurrentTime(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function roleToPool(role: "household" | "entrepreneur"): Campaign["pool"] {
  return role === "entrepreneur" ? "b2b" : "household";
}

const completedEntrepreneurPools = demoEntrepreneurHistory.filter(({ unlockedMoq }) => unlockedMoq);
const totalEntrepreneurMarginSavedPaisa = completedEntrepreneurPools.reduce(
  (total, pool) => total + pool.marginSavedPaisa,
  0,
);

function areaKey(area: string): "mirpur" | "mohammadpur" {
  if (area === "Mirpur 10") return "mirpur";
  if (area === "Mohammadpur") return "mohammadpur";
  throw new RangeError(`Unsupported demo area: ${area}`);
}

function formatDate(date: string, locale: "bn" | "en"): string {
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) throw new RangeError(`Invalid demo date: ${date}`);
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
}

function formatCloseDate(deadline: string, locale: "bn" | "en"): string {
  const timestamp = Date.parse(deadline);
  if (Number.isNaN(timestamp)) throw new RangeError(`Invalid campaign deadline: ${deadline}`);
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  }).format(timestamp);
}

function remainingTime(deadline: string, now: number | null, locale: "bn" | "en"): {
  kind: "remaining";
  days: string;
  hours: string;
  minutes: string;
} | { kind: "expired" } | null {
  if (now === null) return null;
  const remainingMs = Date.parse(deadline) - now;
  if (remainingMs <= 0) return { kind: "expired" };
  const minutes = Math.floor(remainingMs / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  const remainingMinutes = minutes % 60;
  return {
    kind: "remaining",
    days: formatNumber(days, locale),
    hours: formatNumber(remainingHours, locale),
    minutes: formatNumber(remainingMinutes, locale),
  };
}

function deliverySharePaisa(campaign: Campaign, quantity: number): number {
  if (campaign.pool === "household") return quantity * HOUSEHOLD_DELIVERY_SHARE_PAISA;
  const product = campaignProduct(campaign.productId);
  if (product.weightKgPerUnit === undefined) {
    throw new RangeError(`B2B product ${product.id} is missing its configured weight.`);
  }
  const weightKg = product.weightKgPerUnit * quantity;
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new RangeError("B2B delivery weight must be finite and positive.");
  }
  const tier = B2B_WEIGHT_TIERS.find(({ maxWeightKg }) => weightKg <= maxWeightKg);
  if (!tier) throw new RangeError("No B2B delivery tier matches this quantity.");
  const [share] = splitDelivery(tier.feePaisa, [{
    id: campaign.id,
    units: quantity,
    pledgeOrder: 0,
    weightKg,
  }], "b2b");
  if (!share) throw new Error("B2B delivery allocation returned no share.");
  return share.paisa;
}

function maximumSafeQuantity(campaign: Campaign): number {
  const fixedDeliveryShare = campaign.pool === "b2b"
    ? B2B_WEIGHT_TIERS[B2B_WEIGHT_TIERS.length - 1].feePaisa
    : 0;
  const unitCostPaisa = toPaisa(campaign.price)
    + (campaign.pool === "household" ? HOUSEHOLD_DELIVERY_SHARE_PAISA : 0);
  const maxQuantity = Math.floor(
    (Number.MAX_SAFE_INTEGER - fixedDeliveryShare - PLATFORM_FEE_PAISA)
      / unitCostPaisa,
  );
  if (!Number.isSafeInteger(maxQuantity) || maxQuantity < 1) {
    throw new RangeError("Campaign price leaves no safe order quantity.");
  }
  return maxQuantity;
}

function campaignPoolCounts(
  campaign: Campaign,
  demoFlow: DemoFlow,
  lastPledge: LastPledge | null,
): { confirmedUnits: number; waitlistedUnits: number } {
  if (campaign.id === "mirpur-oil") {
    return {
      confirmedUnits: demoFlow.confirmedUnits,
      waitlistedUnits: campaign.waitlistedUnits,
    };
  }
  const campaignPledge = lastPledge?.campaignId === campaign.id ? lastPledge.status : null;
  return {
    confirmedUnits: campaign.pledgedUnits + (campaignPledge?.confirmedUnits ?? 0),
    waitlistedUnits: campaign.waitlistedUnits + (campaignPledge?.waitlistedUnits ?? 0),
  };
}

function CampaignCard({
  campaign,
  locale,
  now,
  area,
  confirmedUnits,
  waitlistedUnits,
  winningPricePaisa,
}: {
  campaign: Campaign;
  locale: "bn" | "en";
  now: number | null;
  area: string;
  confirmedUnits: number;
  waitlistedUnits: number;
  winningPricePaisa?: number;
}) {
  const t = useTranslations("buyer");
  const product = campaignProduct(campaign.productId);
  const remaining = remainingTime(campaign.deadline, now, locale);
  const timeLeft = remaining === null
    ? t("calculatingTime")
    : remaining.kind === "expired"
      ? t("deadlinePassed")
      : t("remainingTime", {
          days: remaining.days,
          hours: remaining.hours,
          minutes: remaining.minutes,
        });
  return <GroupPurchaseCard
    campaignId={campaign.id}
    artwork={<ProductIllustration product={product} />}
    href={`/campaigns/${campaign.id}/`}
    detailsHref={`/campaigns/${campaign.id}/`}
    pool={campaign.pool}
    productName={locale === "bn" ? product.nameBn : product.name}
    brand={product.brand}
    packSize={locale === "bn" ? product.packBn : product.pack}
    area={area}
    sealedGuarantee={product.sealed}
    retailPricePaisa={toPaisa(product.retailPrice)}
    ceilingPricePaisa={toPaisa(campaign.price)}
    winningPricePaisa={winningPricePaisa}
    referenceSource={product.referenceSource}
    referenceAsOf={product.referenceAsOf}
    confirmedUnits={confirmedUnits}
    waitlistedUnits={waitlistedUnits}
    moq={campaign.targetUnits}
    waitlistBufferPct={WAITLIST_BUFFER_PCT}
    closeDate={formatCloseDate(campaign.deadline, locale)}
    timeLeft={timeLeft}
    perishable={product.perishable}
  />;
}

export function HomePage() {
  const t = useTranslations("buyer");
  const locale = useDemoStore((state) => state.locale);
  const profileAreaId = useDemoStore((state) => state.householdProfile.areaId);
  const role = useDemoStore((state) => state.role === "entrepreneur" ? "entrepreneur" : "household");
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const delivered = useDemoStore((state) => state.delivered);
  const lastPledge = useDemoStore((state) => state.lastPledge);
  const impact = useDemoStore((state) => state.impact);
  const demoFlow = useDemoStore((state) => state.demoFlow);
  const expirePerishablePayment = useDemoStore((state) => state.expirePerishablePayment);
  const now = useCurrentTime();
  const [carouselPosition, setCarouselPosition] = useState({ filterKey: "", index: 0 });
  const [carouselHovered, setCarouselHovered] = useState(false);
  const [carouselFocused, setCarouselFocused] = useState(false);
  const [autoAdvanceAllowed, setAutoAdvanceAllowed] = useState(false);
  const [surveyResponse, setSurveyResponse] = useState<"yes" | "no" | null>(null);
  const search = campaignQuery.trim().toLocaleLowerCase();
  const poolCampaigns = campaigns.filter((campaign) => campaign.pool === roleToPool(role));
  const visibleCampaigns = poolCampaigns.filter((campaign) => {
    if (!search) return true;
    const product = campaignProduct(campaign.productId);
    return [product.name, product.nameBn, product.pack, product.packBn, product.brand, campaign.area, t(`areas.${areaKey(campaign.area)}`)]
      .some((value) => value.toLocaleLowerCase().includes(search));
  });
  const featuredCampaigns = visibleCampaigns.slice(0, 10);
  const carouselFilterKey = `${role}:${campaignQuery}`;
  const activeIndex = carouselPosition.filterKey === carouselFilterKey
    ? Math.min(carouselPosition.index, Math.max(0, featuredCampaigns.length - 1))
    : 0;
  const carouselPaused = carouselHovered || carouselFocused;
  const profileArea = profileAreaId === "mirpur-10" ? t("areas.mirpur") : t("areas.mohammadpur");
  const totalSavingsPaisa = role === "household"
    ? toPaisa(demoHousehold.savedLifetime)
    : null;
  const monthSavingsPaisa = role === "household"
    ? toPaisa(demoHousehold.savedThisMonth)
    : null;
  const averageMarginSavedPaisa = impact.microEntrepreneursEnabled.value?.averageMarginSavedPaisa ?? null;
  const successfulEntrepreneurPoolCount = impact.microEntrepreneursEnabled.value?.count ?? completedEntrepreneurPools.length;
  const hasPendingPerishablePayment = Boolean(
    lastPledge?.perishable && !lastPledge.paid && lastPledge.status.state !== "waitlisted",
  );
  useEffect(() => {
    if (!hasPendingPerishablePayment) return;
    expirePerishablePayment();
    const timer = window.setInterval(() => expirePerishablePayment(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [expirePerishablePayment, hasPendingPerishablePayment]);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setAutoAdvanceAllowed(!preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);
  useEffect(() => {
    if (!autoAdvanceAllowed || carouselPaused || featuredCampaigns.length < 2) return;
    const timer = window.setInterval(() => {
      setCarouselPosition((position) => {
        const index = position.filterKey === carouselFilterKey ? position.index : 0;
        return {
          filterKey: carouselFilterKey,
          index: (index + 1) % featuredCampaigns.length,
        };
      });
    }, 4_000);
    return () => window.clearInterval(timer);
  }, [autoAdvanceAllowed, carouselFilterKey, carouselPaused, featuredCampaigns.length]);
  const campaignCards = featuredCampaigns.map((campaign) => {
    const counts = campaignPoolCounts(campaign, demoFlow, lastPledge);
    return <CampaignCard
      campaign={campaign}
      locale={locale}
      now={now}
      area={t(`areas.${areaKey(campaign.area)}`)}
      confirmedUnits={counts.confirmedUnits}
      waitlistedUnits={counts.waitlistedUnits}
      winningPricePaisa={campaign.id === "mirpur-oil"
        && ["awarded", "out_for_delivery", "delivered"].includes(demoFlow.stage)
        ? demoFlow.finalPricePaisa ?? undefined
        : undefined}
      key={campaign.id}
    />;
  });

  return <AppShell mobile activeTab="home" showBackButton={false}>
    <PageHeading title={t("homeTitle")} subtitle={t("homeSubtitle", { area: profileArea })} />
    <section className="card buyer-savings-summary">
      <h2 className="card-title">{t("savingsSummary")}</h2>
      <div className="buyer-savings-badges">
        {role === "household" ? <>
          {totalSavingsPaisa === null
            ? <span className="muted">{t("noSavingsData")}</span>
            : <SavingsBadge amountPaisa={totalSavingsPaisa} label={t("totalSavings")} />}
          {monthSavingsPaisa === null
            ? <span className="muted">{t("noMonthlySavingsData")}</span>
            : <SavingsBadge amountPaisa={monthSavingsPaisa} label={t("thisMonthSavings")} />}
        </> : averageMarginSavedPaisa === null
          ? <span className="muted">{t("noSavingsData")}</span>
          : <SavingsBadge amountPaisa={averageMarginSavedPaisa} label={t("averageMarginSaved")} />}
      </div>
      {role === "household" ? <p className="buyer-savings-detail">
        <span>{t("savedSinceJoining", { count: formatNumber(demoHousehold.completedOrders, locale) })}</span>
        <span aria-hidden="true">·</span>
        <span>{t("averagePerOrder")}: <strong>{taka(Math.round(demoHousehold.savedLifetime / demoHousehold.completedOrders), locale)}</strong></span>
      </p> : <p className="buyer-savings-detail">
        <span>{t("entrepreneurTotalMarginSaved")}: <strong>{formatTaka(totalEntrepreneurMarginSavedPaisa, locale)}</strong></span>
        <span aria-hidden="true">·</span>
        <span>{t("entrepreneurSuccessfulPools", { count: formatNumber(successfulEntrepreneurPoolCount, locale) })}</span>
      </p>}
      <Link className="text-link" href="/savings/">{t("viewSavings")}</Link>
    </section>
    <section className="card pending-actions">
      <h2 className="card-title">{t("pendingActions")}</h2>
      {demoFlow.stage === "price_confirmation" && <article className="pending-action-row">
        <div><strong>{t("revisedPriceTitle")}</strong><p>{t("revisedPriceDescription")}</p></div>
        <Link className="button small" href="/campaigns/mirpur-oil/">{t("reviewRevisedPrice")}</Link>
      </article>}
      {hasPendingPerishablePayment && <article className="pending-action-row">
        <div><strong>{t("perishablePaymentDue")}</strong><p>{t("paymentDueDescription", {
          hours: formatNumber(lastPledge?.paymentExpiresAt && now !== null
            ? Math.max(0, Math.ceil((lastPledge.paymentExpiresAt - now) / 3_600_000))
            : PERISHABLE_PAYMENT_WINDOW_HOURS, locale),
        })}</p></div>
        <Link className="button small" href="/pledge-confirmed/">{t("continuePayment")}</Link>
      </article>}
      {delivered
        ? <article className="pending-action-row">
            <div><strong>{t("optionalSurveyTitle")}</strong><p>{t("optionalSurveyDescription")}</p></div>
            {surveyResponse ? (
              <p className="pill" role="status">{t("surveyThanks")}</p>
            ) : (
              <div className="row">
                <button className="button small" type="button" onClick={() => setSurveyResponse("yes")}>{t("surveyPositive")}</button>
                <button className="button secondary small" type="button" onClick={() => setSurveyResponse("no")}>{t("surveyNegative")}</button>
              </div>
            )}
          </article>
        : <article className="pending-action-row">
            <Truck size={22} aria-hidden="true" />
            <div><strong>{t("outForDeliveryTitle")}</strong><p>{t("outForDeliveryDescription", { arrival: demoOrder.arrival })}</p></div>
            <Link className="text-link" href={`/orders/${demoOrder.id}/`}>{t("viewDelivery")}</Link>
          </article>}
    </section>
    <div className="row campaign-section-heading">
      <h2 style={{ fontSize: 20 }}>{t("groupPurchases")}</h2>
      <Link className="text-link campaign-see-all" href="/campaigns/">
        {t("seeAll")} <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
    {campaignCards.length > 0
      ? <section
          className={`campaign-carousel${carouselPaused ? " campaign-carousel-paused" : ""}`}
          role="region"
          aria-label={t("carouselLabel")}
          data-active-campaign={featuredCampaigns[activeIndex]?.id}
          onMouseEnter={() => setCarouselHovered(true)}
          onMouseLeave={() => setCarouselHovered(false)}
          onFocusCapture={() => setCarouselFocused(true)}
          onBlurCapture={(event) => {
            const nextTarget = event.relatedTarget;
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
              setCarouselFocused(false);
            }
          }}
        >
        <div className="campaign-carousel-window">
          <div className="campaign-carousel-track" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
            {campaignCards.map((card, index) => (
              <div
                className="campaign-slide"
                key={featuredCampaigns[index].id}
                aria-hidden={index !== activeIndex}
                inert={index !== activeIndex}
              >
                {card}
              </div>
            ))}
          </div>
        </div>
        <nav className="campaign-carousel-navigator" aria-label={t("carouselNavigation")}>
          <button
            className="campaign-carousel-arrow"
            type="button"
            aria-label={t("previousCampaign")}
            onClick={() => setCarouselPosition({
              filterKey: carouselFilterKey,
              index: (activeIndex - 1 + campaignCards.length) % campaignCards.length,
            })}
          >
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <div className="campaign-slide-indicators">
            {featuredCampaigns.map((campaign, index) => (
              <button
                className={`campaign-slide-indicator${index === activeIndex ? " active" : ""}`}
                type="button"
                key={campaign.id}
                aria-label={t("selectCampaignSlide", { index: formatNumber(index + 1, locale) })}
                aria-pressed={index === activeIndex}
                onClick={() => setCarouselPosition({ filterKey: carouselFilterKey, index })}
              >
                {index === activeIndex && <span className="campaign-slide-progress" />}
              </button>
            ))}
          </div>
          <button
            className="campaign-carousel-arrow"
            type="button"
            aria-label={t("nextCampaign")}
            onClick={() => setCarouselPosition({
              filterKey: carouselFilterKey,
              index: (activeIndex + 1) % campaignCards.length,
            })}
          >
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </nav>
        <span className="sr-only" aria-live={carouselPaused ? "polite" : "off"}>
          {t("campaignSlidePosition", {
            index: formatNumber(activeIndex + 1, locale),
            total: formatNumber(campaignCards.length, locale),
          })}
        </span>
      </section>
      : <EmptyState title={t("noCampaigns")} description={t("noCampaigns")} />}
    <Link className="card row suggest-product-link" href="/suggest/">
      <span>{t("suggestProduct")}</span><ArrowRight aria-hidden="true" />
    </Link>
  </AppShell>;
}

export function CampaignsPage() {
  const t = useTranslations("buyer");
  const appT = useTranslations();
  const locale = useDemoStore((state) => state.locale);
  const role = useDemoStore((state) => state.role === "entrepreneur" ? "entrepreneur" : "household");
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const demoFlow = useDemoStore((state) => state.demoFlow);
  const lastPledge = useDemoStore((state) => state.lastPledge);
  const now = useCurrentTime();
  const search = campaignQuery.trim().toLocaleLowerCase();
  const visibleCampaigns = campaigns.filter((campaign) => {
    if (campaign.pool !== roleToPool(role)) return false;
    if (!search) return true;
    const product = campaignProduct(campaign.productId);
    return [product.name, product.nameBn, product.pack, product.packBn, product.brand, campaign.area, t(`areas.${areaKey(campaign.area)}`)]
      .some((value) => value.toLocaleLowerCase().includes(search));
  });

  return <AppShell mobile activeTab="home" showBackButton={false}>
    <Breadcrumb1
      ariaLabel={appT("breadcrumbNavigation")}
      segments={[
        { label: appT("home"), href: "/home/" },
        { label: appT("campaigns"), current: true },
      ]}
    />
    <PageHeading title={t("campaignsTitle")} subtitle={t("campaignsSubtitle")} />
    <div className="row campaign-section-heading">
      <h2 style={{ fontSize: 20 }}>{t("activePurchases")}</h2>
      <span className="pill">{t("campaignCount", { count: formatNumber(visibleCampaigns.length, locale) })}</span>
    </div>
    {visibleCampaigns.length > 0
      ? <div className="campaign-grid campaign-grid-filtered">{visibleCampaigns.map((campaign) => {
          const counts = campaignPoolCounts(campaign, demoFlow, lastPledge);
          return <CampaignCard
            campaign={campaign}
            locale={locale}
            now={now}
            area={t(`areas.${areaKey(campaign.area)}`)}
            confirmedUnits={counts.confirmedUnits}
            waitlistedUnits={counts.waitlistedUnits}
            winningPricePaisa={campaign.id === "mirpur-oil"
              && ["awarded", "out_for_delivery", "delivered"].includes(demoFlow.stage)
              ? demoFlow.finalPricePaisa ?? undefined
              : undefined}
            key={campaign.id}
          />;
        })}</div>
      : <EmptyState title={t("noCampaigns")} description={t("noCampaigns")} />}
  </AppShell>;
}

export function CampaignDetailPage({ id }: { id: string }) {
  const t = useTranslations("buyer");
  const appT = useTranslations();
  const locale = useDemoStore((state) => state.locale);
  const router = useRouter();
  const [showPerishablePaymentAlert, setShowPerishablePaymentAlert] = useState(false);
  const campaign = campaigns.find((item) => item.id === id);
  const demoFlow = useDemoStore((state) => state.demoFlow);
  const lastPledge = useDemoStore((state) => state.lastPledge);
  const respondToRevisedPrice = useDemoStore((state) => state.respondToRevisedPrice);
  const quantity = useDemoStore((state) => state.quantity);
  const now = useCurrentTime();
  const [shareMessage, setShareMessage] = useState("");
  if (!campaign) {
    return <AppShell mobile activeTab="home"><EmptyState title={t("notFoundTitle")} description={t("notFoundDescription")} /></AppShell>;
  }
  const product = campaignProduct(campaign.productId);
  const joinHref = `/campaigns/${campaign.id}/join/`;
  const counts = campaignPoolCounts(campaign, demoFlow, lastPledge);
  const confirmedUnits = counts.confirmedUnits;
  const waitlistedUnits = counts.waitlistedUnits;
  const locked = now !== null && (isLockedIn(
    (confirmedUnits / campaign.targetUnits) * 100,
    now,
    Date.parse(campaign.deadline),
  ) || (campaign.id === "mirpur-oil" && demoFlow.stage !== "collecting"));
  const hasAwardedPrice = ["awarded", "out_for_delivery", "delivered"].includes(demoFlow.stage);
  const winningPricePaisa = campaign.id === "mirpur-oil" && hasAwardedPrice
    ? demoFlow.finalPricePaisa
    : null;
  const deliveryShare = deliverySharePaisa(campaign, quantity);
  const localizedArea = t(`areas.${areaKey(campaign.area)}`);
  const productName = locale === "bn" ? product.nameBn : product.name;
  const productPack = locale === "bn" ? product.packBn : product.pack;
  const remaining = remainingTime(campaign.deadline, now, locale);
  const lockInText = remaining === null
    ? t("calculatingTime")
    : remaining.kind === "expired"
      ? t("deadlinePassed")
      : t("remainingTime", {
          days: remaining.days,
          hours: remaining.hours,
          minutes: remaining.minutes,
        });
  const currentStage = demoFlow.stage === "locked"
    ? "lockIn"
    : demoFlow.stage === "bidding" || demoFlow.stage === "price_confirmation"
      ? "bidding"
      : demoFlow.stage === "awarded"
        ? "awarded"
        : demoFlow.stage === "out_for_delivery"
          ? "outForDelivery"
          : demoFlow.stage === "delivered"
            ? "delivered"
            : "collecting";
  async function shareCampaign() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage(t("shareCopied"));
    } catch {
      setShareMessage(t("shareUnavailable"));
    }
  }
  return <AppShell mobile activeTab="home" showBackButton={false}>
    <Breadcrumb1
      ariaLabel={appT("breadcrumbNavigation")}
      segments={[
        { label: appT("home"), href: "/home/" },
        { label: appT("campaigns"), href: "/campaigns/" },
        { label: productName, current: true },
      ]}
    />
    <div className="campaign-detail-layout">
      <section className="card campaign-detail-product">
        <ProductIllustration product={product} />
        <div className="campaign-detail-heading">
          <p className="eyebrow">{localizedArea} · {product.brand} · {productPack}</p>
          <h1 className="card-title">{productName}</h1>
        </div>
        <PriceCompare
          retailPricePaisa={toPaisa(product.retailPrice)}
          shulobhPricePaisa={winningPricePaisa ?? toPaisa(campaign.price)}
          source={product.referenceSource}
          asOf={product.referenceAsOf}
          winningPrice={winningPricePaisa !== null}
          savingsAccessory={<PaymentTypeBadge type={product.perishable ? "perishable" : "cod"} />}
        />
        <div className="campaign-detail-facts">
          <p className="demo-note">{t("sealedPackGuarantee")}</p>
          <p className="muted">{campaign.pool === "b2b"
            ? t("participantBusinesses", { count: formatNumber(campaign.households, locale) })
            : t("participantHouseholds", { count: formatNumber(campaign.households, locale) })}</p>
          <p className="muted">{t("expectedDelivery", { date: formatDate(campaign.expectedDeliveryDate, locale) })}</p>
        </div>
        <PoolProgress
          confirmedUnits={confirmedUnits}
          waitlistedUnits={waitlistedUnits}
          moq={campaign.targetUnits}
          waitlistBufferPct={WAITLIST_BUFFER_PCT}
        />
        <div className="campaign-lockin">
          <strong>{t("lockInCutoff")}</strong>
          <span>{locked ? t("poolLocked") : t("lockInRemaining", { timeLeft: lockInText })}</span>
        </div>
        {locked && <p className="advisory-copy">{t("lockedExplanation")}</p>}
      </section>
      {campaign.id === "mirpur-oil" && demoFlow.stage === "price_confirmation" && demoFlow.finalPricePaisa !== null && <section className="card revised-price-prompt">
        <h2 className="card-title">{t("revisedPriceTitle")}</h2>
        <p>{t("revisedPriceDescription")}</p>
        <p className="price">{formatTaka(demoFlow.finalPricePaisa, locale)}</p>
        <div className="row revised-price-actions">
          <button className="button" type="button" onClick={() => respondToRevisedPrice(true)}>{t("acceptRevisedPrice")}</button>
          <button className="button secondary" type="button" onClick={() => respondToRevisedPrice(false)}>{t("optOut")}</button>
        </div>
      </section>}
      <section className="card campaign-detail-cost">
        <h2 className="card-title">{t("costPreview")}</h2>
        <CostBreakdown
          unitPricePaisa={winningPricePaisa ?? toPaisa(campaign.price)}
          quantity={quantity}
          deliverySharePaisa={deliveryShare}
          platformFeePaisa={PLATFORM_FEE_PAISA}
          retailPricePaisa={toPaisa(product.retailPrice)}
          role={campaign.pool}
        />
        <p className="demo-note">{t("deliveryFeeDemoNote")}</p>
      </section>
      <section className="campaign-detail-timeline">
        <StatusTimeline currentStage={currentStage} />
      </section>
    </div>
    <div className="grid grid-2 campaign-detail-actions">
      {locked
        ? <button className="button" type="button" disabled>{t("poolLocked")}</button>
        : <button
            className="button"
            type="button"
            onClick={() => product.perishable
              ? setShowPerishablePaymentAlert(true)
              : router.push(joinHref)}
          >
            {t("joinPurchase")}
          </button>}
      <button className="button secondary" type="button" onClick={shareCampaign}>{t("shareNeighbors")}</button>
      {shareMessage && <p className="muted" role="status">{shareMessage}</p>}
    </div>
    {showPerishablePaymentAlert && product.perishable && (
      <div className="dialog-backdrop" role="presentation">
        <section
          className="dialog card perishable-join-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="perishable-join-title"
          aria-describedby="perishable-join-description"
        >
          <h2 id="perishable-join-title">{t("perishableJoinAlertTitle")}</h2>
          <p id="perishable-join-description">{t("perishableJoinAlertDescription")}</p>
          <Link className="text-link" href="/terms/#prices-orders-payment">
            {t("deliveryPolicyLink")}
          </Link>
          <div className="row perishable-join-dialog-actions">
            <button className="button secondary" type="button" onClick={() => setShowPerishablePaymentAlert(false)}>
              {t("cancelJoin")}
            </button>
            <button className="button" type="button" onClick={() => router.push(joinHref)}>
              {t("continueToPledge")}
            </button>
          </div>
        </section>
      </div>
    )}
  </AppShell>;
}

export function JoinPage({ id }: { id: string }) {
  const t = useTranslations("buyer");
  const appT = useTranslations();
  const privacyConsent = usePrivacyConsent(appT("privacyPurposeOrder"));
  const router = useRouter();
  const locale = useDemoStore((state) => state.locale);
  const quantity = useDemoStore((state) => state.quantity);
  const setQuantity = useDemoStore((state) => state.setQuantity);
  const recordPledge = useDemoStore((state) => state.recordPledge);
  const lastPledge = useDemoStore((state) => state.lastPledge);
  const alreadyPledged = useDemoStore((state) => state.pledged);
  const demoFlow = useDemoStore((state) => state.demoFlow);
  const now = useCurrentTime();
  const campaign = campaigns.find((item) => item.id === id);
  if (!campaign) {
    return <AppShell mobile activeTab="home"><EmptyState title={t("notFoundTitle")} description={t("notFoundDescription")} /></AppShell>;
  }
  const product = campaignProduct(campaign.productId);
  const currentPoolCounts = campaignPoolCounts(campaign, demoFlow, lastPledge);
  const currentConfirmedUnits = currentPoolCounts.confirmedUnits;
  const locked = now !== null && (isLockedIn(
    (currentConfirmedUnits / campaign.targetUnits) * 100,
    now,
    Date.parse(campaign.deadline),
  ) || (campaign.id === "mirpur-oil" && demoFlow.stage !== "collecting"));
  const pledge = pledgeStatus(
    currentConfirmedUnits,
    campaign.targetUnits,
    quantity,
    WAITLIST_BUFFER_PCT,
    currentPoolCounts.waitlistedUnits,
    0,
  );
  const quantityCap = enforceCap(campaign.pool, product.id, quantity, {});
  const duplicatePledge = alreadyPledged || Boolean(lastPledge);
  const canConfirm = now !== null
    && !locked
    && quantityCap.allowed
    && pledge.rejectedUnits === 0
    && !duplicatePledge;
  const deliveryShare = deliverySharePaisa(campaign, quantity);
  const localizedArea = t(`areas.${areaKey(campaign.area)}`);
  const localizedName = locale === "bn" ? product.nameBn : product.name;
  const maxSafeQuantity = maximumSafeQuantity(campaign);
  const maxQuantity = campaign.pool === "household"
    ? Math.min(HOUSEHOLD_UNIT_CAP_PER_SKU, maxSafeQuantity)
    : maxSafeQuantity;
  const remaining = remainingTime(campaign.deadline, now, locale);
  const lockInText = remaining === null
    ? t("calculatingTime")
    : remaining.kind === "expired"
      ? t("deadlinePassed")
      : t("remainingTime", {
          days: remaining.days,
          hours: remaining.hours,
          minutes: remaining.minutes,
        });
  return <AppShell mobile activeTab="home" showBackButton={false}>
    <Breadcrumb1
      ariaLabel={appT("breadcrumbNavigation")}
      segments={[
        { label: appT("home"), href: "/home/" },
        { label: appT("campaigns"), href: "/campaigns/" },
        { label: localizedName, href: `/campaigns/${campaign.id}/` },
        { label: t("joinTitle"), current: true },
      ]}
    />
    <PageHeading title={t("joinTitle")} subtitle={t("joinSubtitle", { product: localizedName, area: localizedArea })} />
    {locked && <section className="card advisory"><h2 className="card-title">{t("poolLocked")}</h2><p>{t("lockedExplanation")}</p><p>{t("lockInRemaining", { timeLeft: lockInText })}</p></section>}
    {duplicatePledge && <p className="pill" role="status">{t("duplicatePledge")}</p>}
    <div className="pledge-content-grid">
      <div className="pledge-content-column">
        <section className="card pledge-quantity-card">
          <h2 className="card-title">{t("quantityTitle")}</h2>
          <QuantityStepper
            value={quantity}
            max={maxQuantity}
            showLimit={campaign.pool === "household"}
            onChange={setQuantity}
          />
          <p className="pledge-preview" aria-live="polite">{t("pledgePreview", {
            confirmed: formatNumber(pledge.confirmedUnits, locale),
            waitlisted: formatNumber(pledge.waitlistedUnits, locale),
            rejected: formatNumber(pledge.rejectedUnits, locale),
          })}</p>
          {!quantityCap.allowed && <p className="form-error" role="alert">{t("capError")}</p>}
          {pledge.rejectedUnits > 0 && <p className="form-error" role="alert">{t("capacityError")}</p>}
        </section>
        <section className="card pledge-delivery-card">
          <h2 className="card-title">{t("deliveryTitle")}</h2>
          <p className="pledge-address"><MapPin size={17} aria-hidden="true" /><span>{t("deliveryAddressMasked", { area: localizedArea })}</span></p>
          <p>{t("expectedDelivery", { date: formatDate(campaign.expectedDeliveryDate, locale) })}</p>
          <p className="muted">{t("addressAccessDemoWarning")}</p>
        </section>
      </div>
      <div className="pledge-content-column">
        <section className="card pledge-cost-card">
          <CostBreakdown
            unitPricePaisa={toPaisa(campaign.price)}
            quantity={quantity}
            deliverySharePaisa={deliveryShare}
            platformFeePaisa={PLATFORM_FEE_PAISA}
            retailPricePaisa={toPaisa(product.retailPrice)}
            role={campaign.pool}
          />
          <p className="demo-note">{t("deliveryFeeDemoNote")}</p>
        </section>
        <section className={`card pledge-payment-note${product.perishable ? " perishable" : ""}`}>
          <PaymentTypeBadge type={product.perishable ? "perishable" : "cod"} />
          <p>{product.perishable
            ? t("paymentPerishable", { hours: formatNumber(PERISHABLE_PAYMENT_WINDOW_HOURS, locale) })
            : t("paymentDryGoods")}</p>
          <p className="muted pledge-cancel-note">{t("cancelUntilDeadline")}</p>
        </section>
      </div>
      {privacyConsent.field}
      <button
        className="button full pledge-confirm-button"
        type="button"
        disabled={!canConfirm}
        onClick={() => {
          if (!privacyConsent.requireConsent()) return;
          void apiRequest<{ id: number; status: string }>(`/campaigns/1/pledges`, {
            method: "POST",
            body: JSON.stringify({
              quantity,
              idempotency_key: crypto.randomUUID(),
            }),
          }).then(() => {
            recordPledge(campaign.id, campaign.pool, quantity, pledge, product.perishable);
            router.push("/pledge-confirmed/");
          }).catch(() => undefined);
        }}
      >
        {t("confirmPledge")}
      </button>
    </div>
  </AppShell>;
}

export function PledgeConfirmedPage() {
  const t = useTranslations("buyer");
  const locale = useDemoStore((state) => state.locale);
  const lastPledge = useDemoStore((state) => state.lastPledge);
  const completeMockPayment = useDemoStore((state) => state.completeMockPayment);
  const expirePerishablePayment = useDemoStore((state) => state.expirePerishablePayment);
  const now = useCurrentTime();
  useEffect(() => {
    if (!lastPledge?.perishable || lastPledge.paid) return;
    expirePerishablePayment();
    const timer = window.setInterval(() => expirePerishablePayment(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [expirePerishablePayment, lastPledge?.paid, lastPledge?.paymentExpiresAt, lastPledge?.perishable]);
  const campaign = lastPledge ? campaigns.find(({ id }) => id === lastPledge.campaignId) : undefined;
  const product = campaign ? campaignProduct(campaign.productId) : undefined;
  const minutesUntilPaymentExpiry = lastPledge?.paymentExpiresAt && now !== null
    ? Math.max(0, Math.ceil((lastPledge.paymentExpiresAt - now) / 60_000))
    : null;
  const pledgeNumber = lastPledge ? `DEMO-${String(campaigns.findIndex(({ id }) => id === lastPledge.campaignId) + 31).padStart(3, "0")}` : "DEMO";
  const [shareMessage, setShareMessage] = useState("");
  async function sharePledge() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      const campaignUrl = campaign ? `${window.location.origin}/campaigns/${campaign.id}/` : window.location.href;
      await navigator.clipboard.writeText(campaignUrl);
      setShareMessage(t("pledgeShareCopied"));
    } catch {
      setShareMessage(t("pledgeShareUnavailable"));
    }
  }
  return <AppShell mobile activeTab="orders" showBackButton>
    <PageHeading title={t("pledgeConfirmedTitle")} />
    {lastPledge && product
      ? <section className="card pledge-confirmed-card">
          <Check size={44} aria-hidden="true" />
          <h2>{t("pledgeNumber", { number: pledgeNumber })}</h2>
          <p className="muted">{locale === "bn" ? product.nameBn : product.name}</p>
          {lastPledge.status.state === "confirmed" && <p>{t("confirmedStatus", { count: formatNumber(lastPledge.status.confirmedUnits, locale) })}</p>}
          {lastPledge.status.state === "waitlisted" && <p>{lastPledge.status.confirmedUnits > 0
            ? t("mixedStatus", {
                confirmed: formatNumber(lastPledge.status.confirmedUnits, locale),
                waitlisted: formatNumber(lastPledge.status.waitlistedUnits, locale),
                rank: formatNumber(lastPledge.status.rank ?? 1, locale),
              })
            : t("waitlistedStatus", {
                count: formatNumber(lastPledge.status.waitlistedUnits, locale),
                rank: formatNumber(lastPledge.status.rank ?? 1, locale),
              })}</p>}
          {lastPledge.status.state === "full" && <p>{t("fullStatus")}</p>}
          <button className="button secondary" type="button" onClick={sharePledge}>{t("sharePledge")}</button>
          {shareMessage && <p role="status" className="muted">{shareMessage}</p>}
        </section>
      : <EmptyState title={t("notFoundTitle")} description={t("notFoundDescription")} />}
    {lastPledge?.perishable && <section className="card perishable-payment-card">
      <h2 className="card-title">{t("perishablePaymentTitle")}</h2>
      <p className="muted">{t("perishablePaymentCopy", {
        hours: formatNumber(PERISHABLE_PAYMENT_WINDOW_HOURS, locale),
      })}</p>
      {!lastPledge.paid && lastPledge.status.state !== "waitlisted" && minutesUntilPaymentExpiry !== null && minutesUntilPaymentExpiry > 0 && <p className="pill">{t("paymentCountdown", {
        hours: formatNumber(Math.floor(minutesUntilPaymentExpiry / 60), locale),
        minutes: formatNumber(minutesUntilPaymentExpiry % 60, locale),
      })}</p>}
      {lastPledge.paid
        ? <p className="saving">{t("mockPaymentComplete")}</p>
        : lastPledge.status.state === "waitlisted" || minutesUntilPaymentExpiry === 0
          ? <p className="form-error" role="status">{t("paymentExpired")}</p>
          : minutesUntilPaymentExpiry !== null
          ? <button className="button full" type="button" onClick={completeMockPayment}>{t("completeMockPayment")}</button>
          : <p className="muted">{t("calculatingTime")}</p>}
    </section>}
    <Link className="button full" style={{ marginTop: 14 }} href="/home/">{t("backToHome")}</Link>
  </AppShell>;
}

export function OrdersPage() {
  const delivered = useDemoStore((state) => state.delivered);
  const locale = useDemoStore((state) => state.locale);
  const role = useDemoStore((state) => state.role);
  const t = useTranslations("buyer");
  const product = campaignProduct("oil");
  if (role === "entrepreneur") {
    const businessPools = campaigns.filter((campaign) => campaign.pool === "b2b");
    return <AppShell mobile activeTab="orders" showBackButton={false}>
      <PageHeading title={t("entrepreneurOrdersTitle")} subtitle={t("entrepreneurOrdersSubtitle")} />
      {businessPools.map((campaign) => {
        const businessProduct = campaignProduct(campaign.productId);
        const productName = locale === "bn" ? businessProduct.nameBn : businessProduct.name;
        const productPack = locale === "bn" ? businessProduct.packBn : businessProduct.pack;
        const area = t(`areas.${areaKey(campaign.area)}`);
        return <Link className="card entrepreneur-order-card" href={`/campaigns/${campaign.id}/`} key={campaign.id}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="pill">{t("entrepreneurOrderStatus")}</span>
            <span className="eyebrow">{area}</span>
          </div>
          <h2 className="card-title" style={{ marginTop: 14 }}>{productName}</h2>
          <p className="muted">{productPack}</p>
          <div className="cost-line">
            <span>{t("entrepreneurOrderProgress", {
              pledged: formatNumber(campaign.pledgedUnits, locale),
              target: formatNumber(campaign.targetUnits, locale),
            })}</span>
          </div>
          <div className="cost-line">
            <span>{t("entrepreneurOrderValue", { amount: taka(campaign.price * campaign.pledgedUnits, locale) })}</span>
          </div>
          <span className="text-link entrepreneur-order-link">
            <span>{t("entrepreneurOrderView")}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </span>
          <small className="demo-note order-demo-note">{t("entrepreneurOrderDemoNote")}</small>
        </Link>;
      })}
    </AppShell>;
  }
  return <AppShell mobile activeTab="orders" showBackButton={false}>
    <PageHeading title="Your orders" />
    <Link className="card order-summary-card" href={`/orders/${demoOrder.id}/`}>
      <div className="row" style={{ justifyContent: "space-between" }}><span className="pill">{delivered ? "Delivered" : "Out for delivery"}</span><span className="eyebrow">Order {demoOrder.id} (demo)</span></div>
      <h2 className="card-title">{product.name} × {demoOrder.quantity}</h2>
      <p className="muted">{delivered ? "Delivered to your door" : demoOrder.arrival} · {taka(1660, locale)}</p>
      <span className="text-link">View order →</span>
      <small className="demo-note order-demo-note">Illustrative prices.</small>
    </Link>
  </AppShell>;
}

export function OrderDetailPage() {
  const appT = useTranslations();
  const saveT = useTranslations("saveActions");
  const delivered = useDemoStore((state) => state.delivered);
  const setDelivered = useDemoStore((state) => state.setDelivered);
  const [showReport, setShowReport] = useState(false);
  const [photo, setPhoto] = useState("");
  const locale = useDemoStore((state) => state.locale);
  const product = campaignProduct("oil");
  return <AppShell mobile activeTab="orders" showBackButton={false}>
    <Breadcrumb1
      ariaLabel={appT("breadcrumbNavigation")}
      segments={[
        { label: appT("orders"), href: "/orders/" },
        { label: appT("orderNumber", { id: demoOrder.id }), current: true },
      ]}
    />
    <PageHeading title={delivered ? "Delivered" : "Out for delivery"} subtitle={demoOrder.arrival} />
    <section className="card order-detail-card">
      <h2 className="card-title">{product.name} × {demoOrder.quantity}</h2>
      <p className="muted order-detail-meta">Order {demoOrder.id} (demo) · Total {taka(1660, locale)}</p>
      {!delivered ? <>
        <p className="eyebrow order-code-instructions">Tell this code to the delivery person only when you have checked your items at the door.</p>
        <div className="code-boxes order-code-boxes" aria-label="Delivery code 4729">{demoOrder.deliveryCode.split("").map((digit, index) => <span className="code-box" key={index}>{digit}</span>)}</div>
        <div className="card advisory order-rider-card">
          <div className="row order-rider-info"><Truck aria-hidden="true" /><div><strong>{demoOrder.rider}</strong><p>Verified rider · 4.8 (demo)</p></div></div>
          <a className="button small secondary order-rider-call" href="tel:01XXX-XXXXXX">Call (demo)</a>
        </div>
      </> : <p className="pill">Handover confirmed at your door</p>}
      <button className="button secondary full order-report-button" onClick={() => setShowReport(true)}>Report a problem (add photo)</button>
    </section>
    <section className="card" style={{ marginTop: 16 }}>
      <h2 className="card-title">Order timeline</h2>
      <div className="timeline">{orderTimeline.map((item, index) => <div className="timeline-item" key={item} style={{ opacity: delivered || index < 5 ? 1 : .55 }}>{item}{index === 2 ? " · mock" : ""}</div>)}</div>
      <button className="button small secondary" style={{ marginTop: 18 }} onClick={() => setDelivered(!delivered)}>{delivered ? "Reset to out for delivery" : "Mark delivered"}</button>
      <p className="muted">If no one is home: up to 3 attempts, SMS notice and rescheduling. Shulobh bears the attempt cost.</p>
    </section>
    {showReport && <div className="dialog-backdrop" role="presentation"><section className="dialog card" role="dialog" aria-modal="true" aria-labelledby="problem-title">
      <div className="row" style={{ justifyContent: "space-between" }}><h2 id="problem-title">Report a problem</h2><button className="icon-button" onClick={() => setShowReport(false)} aria-label="Close report dialog">×</button></div>
      <label className="field"><span>What happened?</span><select className="select"><option>Wrong item</option><option>Damaged item</option><option>Short item</option></select></label>
      <label className="field"><span>Photo (preview only; not uploaded)</span><input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setPhoto(URL.createObjectURL(file)); }} /></label>
      {photo && <Image src={photo} alt="Local preview of selected report photo" width={240} height={180} unoptimized style={{ width: "auto", height: "auto", maxHeight: 180, borderRadius: 12 }} />}
      <SaveToggle
        full
        idleText={saveT("saveDemoReport")}
        savedText={saveT("demoReportSaved")}
        onSave={() => true}
        onStatusChange={(status) => { if (status === "saved") setShowReport(false); }}
      />
    </section></div>}
  </AppShell>;
}

export function SavingsPage() {
  const t = useTranslations("buyer");
  const locale = useDemoStore((state) => state.locale);
  const delivered = useDemoStore((state) => state.delivered);
  const role = useDemoStore((state) => state.role);
  const entrepreneurImpact = useDemoStore((state) => state.impact.microEntrepreneursEnabled.value);
  const data = savingsByMonth;
  if (role === "entrepreneur") {
    return <AppShell mobile activeTab="savings" showBackButton={false}>
      <PageHeading title={t("entrepreneurSavingsTitle")} subtitle={t("entrepreneurSavingsSubtitle")} />
      <div className="grid grid-2 savings-dashboard">
        <section className="card">
          <div className="row savings-summary-meta">
            <p className="savings-context">{t("entrepreneurTotalMarginSaved")}</p>
            <span className="demo-badge">{t("entrepreneurDemoData")}</span>
          </div>
          <p className="stats-value">{formatTaka(totalEntrepreneurMarginSavedPaisa, locale)}</p>
          <p>{t("entrepreneurSuccessfulPools", {
            count: formatNumber(entrepreneurImpact?.count ?? completedEntrepreneurPools.length, locale),
          })}</p>
          {entrepreneurImpact && <p className="muted">{t("entrepreneurAverageMargin")}: {formatTaka(entrepreneurImpact.averageMarginSavedPaisa, locale)}</p>}
        </section>
        <section className="card savings-order-card">
          <h2 className="card-title">{t("entrepreneurSavingsHistory")}</h2>
          {demoEntrepreneurHistory.map((pool, index) => (
            <div className="cost-line" key={`${pool.asOf}-${index}`}>
              <span>{formatDate(pool.asOf, locale)} · {t(pool.unlockedMoq ? "entrepreneurPoolSuccess" : "entrepreneurPoolPending")}</span>
              <strong>{formatTaka(pool.marginSavedPaisa, locale)}</strong>
            </div>
          ))}
        </section>
        <p className="savings-demo-note">{t("entrepreneurSavingsNote")}</p>
      </div>
    </AppShell>;
  }
  return <AppShell mobile activeTab="savings" showBackButton={false}>
    <PageHeading title="Your savings" />
    <div className="grid grid-2 savings-dashboard">
      <section className="card">
        <div className="row savings-summary-meta"><p className="savings-context">Saved after delivery share and fees</p></div>
        <p className="stats-value">{taka(demoHousehold.savedLifetime, locale)}</p>
        {delivered && <p className="pill">Delivered order included · net savings {taka(90, locale)}</p>}
        <svg viewBox="0 0 360 160" role="img" aria-label="Monthly savings bar chart" style={{ width: "100%", height: 150 }}>
          {data.map((item, index) => {
            const height = item.saved / 160;
            return <g key={item.month}><rect x={32 + index * 82} y={128 - height} width="42" height={height} rx="8" fill={index === 3 ? "#134e4a" : "#94ada4"} /><text x={53 + index * 82} y="150" textAnchor="middle" fill="currentColor" fontSize="12">{item.month}</text></g>;
          })}
        </svg>
      </section>
      <section className="card savings-order-card">
        <h2 className="card-title">By order</h2>
        <div className="cost-line"><span>Retail reference · 2 bottles</span><span className="struck">{taka(1800, locale)}</span></div>
        <div className="cost-line"><span>Delivery share</span><span>−{taka(40, locale)}</span></div>
        <div className="cost-line"><span>Platform fee</span><span>−{taka(10, locale)}</span></div>
        <div className="cost-line cost-total"><strong>Net saved</strong><strong>{taka(90, locale)}</strong></div>
      </section>
      <p className="savings-demo-note">{retailReference}</p>
    </div>
  </AppShell>;
}

export function ProfilePage() {
  const t = useTranslations("buyer");
  const appT = useTranslations();
  const notificationsT = useTranslations("notifications");
  const router = useRouter();
  const locale = useDemoStore((state) => state.locale);
  const role = useDemoStore((state) => state.role);
  const isEntrepreneur = role === "entrepreneur";
  const entrepreneurImpact = useDemoStore((state) => state.impact.microEntrepreneursEnabled.value);
  const setLocale = useDemoStore((state) => state.setLocale);
  const theme = useDemoStore((state) => state.theme);
  const setTheme = useDemoStore((state) => state.setTheme);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const notificationPreferences = useDemoStore((state) => state.notificationPreferences[role]);
  const setNotificationPreference = useDemoStore((state) => state.setNotificationPreference);
  const profile = useDemoStore((state) => state.householdProfile);
  const updateHouseholdProfile = useDemoStore((state) => state.updateHouseholdProfile);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editDeliveryAddressOpen, setEditDeliveryAddressOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const profileArea = profile.areaId === "mirpur-10" ? t("areas.mirpur") : t("areas.mohammadpur");
  return <AppShell mobile activeTab="profile" showBackButton={false}>
    <PageHeading title={t(isEntrepreneur ? "entrepreneurProfileTitle" : "yourProfile")} />
    <div className="grid grid-2 profile-card-grid">
      <section className="card profile-summary-card">
        <div className="profile-summary-heading">
          <div className="avatar">
            {profile.avatarDataUrl
              ? <Image className="profile-avatar-image" src={profile.avatarDataUrl} alt="" width={58} height={58} unoptimized />
              : getAvatarInitial(profile.name)}
          </div>
          <div className="profile-summary-copy">
            <h2 className="card-title">{profile.name}</h2>
            <p className="muted">{profileArea} · {isEntrepreneur ? t("microEntrepreneurAccount") : t("householdOf", { size: profile.householdSize })}</p>
          </div>
        </div>
        <div className="profile-summary-meta">
          <p><Phone size={16} aria-hidden="true" /><span><strong>{t(isEntrepreneur ? "businessMobileNumber" : "profileMobileNumber")}</strong>{profile.phone}</span></p>
          <p><CalendarDays size={16} aria-hidden="true" /><span><strong>{t("joinedOnLabel")}</strong>{formatDate(demoHousehold.joinedAt, locale)}</span></p>
        </div>
        <button className="button secondary small profile-edit-trigger" type="button" onClick={() => setEditProfileOpen(true)}>
          <Pencil size={16} aria-hidden="true" />{t(isEntrepreneur ? "editBusinessProfile" : "editProfile")}
        </button>
      </section>
      <section className="card profile-savings-card">
        {isEntrepreneur ? <>
          <p className="eyebrow">{t("entrepreneurTotalMarginSaved")}</p>
          <p className="stats-value">{formatTaka(totalEntrepreneurMarginSavedPaisa, locale)}</p>
          <div className="profile-savings-details">
            <div className="profile-savings-metric"><span className="muted">{t("entrepreneurPoolCount")}</span><strong>{formatNumber(entrepreneurImpact?.count ?? completedEntrepreneurPools.length, locale)}</strong></div>
            <div className="profile-savings-metric"><span className="muted">{t("entrepreneurAverageMargin")}</span><strong>{entrepreneurImpact ? formatTaka(entrepreneurImpact.averageMarginSavedPaisa, locale) : t("noSavingsData")}</strong></div>
          </div>
        </> : <>
          <p className="eyebrow">{t("savedSinceJoining", { count: demoHousehold.completedOrders })}</p>
          <p className="stats-value">{taka(demoHousehold.savedLifetime, locale)}</p>
          <div className="profile-savings-details">
            <div className="profile-savings-metric"><span className="muted">{t("thisMonth")}</span><strong>{taka(demoHousehold.savedThisMonth, locale)}</strong></div>
            <div className="profile-savings-metric"><span className="muted">{t("averagePerOrder")}</span><strong>{taka(Math.round(demoHousehold.savedLifetime / demoHousehold.completedOrders), locale)}</strong></div>
          </div>
        </>}
      </section>
      <section className="card profile-area-card">
        <h2 className="card-title">{t(isEntrepreneur ? "businessDeliveryAddress" : "profileDeliveryAddress")}</h2>
        <p className="profile-area-value">{profile.deliveryAddress}</p>
        <p className="profile-area-location">{profileArea}</p>
        <p className="muted profile-area-note">{t("addressAccessDemoWarning")}</p>
        <button className="button secondary small" type="button" onClick={() => setEditDeliveryAddressOpen(true)}>{t("changeDeliveryAddress")}</button>
      </section>
      <section className="card"><h2 className="card-title">Language</h2><div className="row"><button className={`button small ${locale === "bn" ? "" : "secondary"}`} onClick={() => setLocale("bn")}>বাংলা</button><button className={`button small ${locale === "en" ? "" : "secondary"}`} onClick={() => setLocale("en")}>English</button></div><h2 className="card-title" style={{ marginTop: 20 }}>Theme</h2><div className="row">{(["light", "dark"] as const).map((item) => <button key={item} className={`button small ${theme === item ? "" : "secondary"}`} onClick={() => setTheme(item)}>{item === "light" ? "Light" : "Dark"}</button>)}</div></section>
      <section className="card profile-notification-card">
        <h2 className="card-title">{notificationsT("title")}</h2>
        <div className="profile-notification-options">
          <Switch20
            channel="sms"
            checked={notificationPreferences.sms}
            onCheckedChange={(enabled) => setNotificationPreference(role, "sms", enabled)}
          />
          <Switch20
            channel="inApp"
            checked={notificationPreferences.inApp}
            onCheckedChange={(enabled) => setNotificationPreference(role, "inApp", enabled)}
          />
        </div>
        <p className="muted">Payment and delivery messages are always sent, so you never miss a delivery code.</p>
      </section>
      <section className="card profile-data-card">
        <h2 className="card-title">Your data</h2>
        <div className="profile-data-copy">
          <p className="profile-data-policy">{t(isEntrepreneur ? "entrepreneurDataPolicy" : "householdDataPolicy")}</p>
          <Link className="text-link" href="/privacy/">{appT("privacyTitle")}</Link>
        </div>
        <div className="profile-data-actions">
          <button
            className="button secondary small"
            type="button"
            onClick={() => {
              void (async () => {
                let serverData: object = {};
                try {
                  serverData = await apiRequest<object>("/privacy/export");
                  await apiRequest("/privacy/export", { method: "POST" });
                } catch {
                  serverData = { exportUnavailable: true };
                }
                const blob = new Blob(
                  [JSON.stringify({
                    accountType: isEntrepreneur ? "micro-entrepreneur" : "household",
                    exportedAt: new Date().toISOString(),
                    serverData,
                    profile,
                  }, null, 2)],
                  { type: "application/json" },
                );
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");
                anchor.href = url;
                anchor.download = "shulobh-household-account-data.json";
                anchor.click();
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
              })();
            }}
          >
            <Download size={16} aria-hidden="true" />Download my data
          </button>
          <button className="button small danger-button" onClick={() => setConfirmDelete(true)}><Trash2 size={16} aria-hidden="true" />Delete my account</button>
        </div>
      </section>
    </div>
    {editProfileOpen && <ProfileEditDialog
      isOpen={editProfileOpen}
      isEntrepreneur={isEntrepreneur}
      profile={profile}
      onClose={() => setEditProfileOpen(false)}
      onSave={(updatedProfile) => {
        updateHouseholdProfile(updatedProfile);
        void apiRequest("/auth/me", {
          method: "PATCH",
          body: JSON.stringify({
            name: updatedProfile.name,
            area_id: updatedProfile.areaId === "mirpur-10" ? 1 : 2,
            delivery_address: updatedProfile.deliveryAddress,
            map_x: updatedProfile.deliveryMapPoint?.x,
            map_y: updatedProfile.deliveryMapPoint?.y,
          }),
        }).catch(() => undefined);
      }}
    />}
    {editDeliveryAddressOpen && <DeliveryAddressDialog
      isOpen={editDeliveryAddressOpen}
      profile={profile}
      onClose={() => setEditDeliveryAddressOpen(false)}
      onSave={(addressChanges) => {
        updateHouseholdProfile({ ...profile, ...addressChanges });
        void apiRequest("/auth/me", {
          method: "PATCH",
          body: JSON.stringify({
            area_id: addressChanges.areaId === "mirpur-10" ? 1 : 2,
            delivery_address: addressChanges.deliveryAddress,
            map_x: addressChanges.deliveryMapPoint?.x,
            map_y: addressChanges.deliveryMapPoint?.y,
          }),
        }).catch(() => undefined);
      }}
    />}
    <AccountDeleteConfirmation
      open={confirmDelete}
      onOpenChange={setConfirmDelete}
      title={t("deleteDemoTitle")}
      description={t("deleteDemoDescription")}
      cancelLabel={t("cancelProfileEdit")}
      confirmLabel={t("confirmDemoDelete")}
      onConfirm={() => {
        void apiRequest("/privacy/delete/confirm", { method: "POST" }).catch(() => undefined);
      }}
    />
    <SignOutConfirmation onConfirm={() => {
      setSignedIn(false);
      router.push("/");
    }} />
  </AppShell>;
}

export function TermsPrivacyPage() {
  const t = useTranslations();
  return <AppShell mobile>
    <PageHeading title={t("termsTitle")} subtitle={t("termsSubtitle")} />
    <div className="compliance-page">
      <section className="card">
        <p>Terms, privacy, refund, and pricing information are now published on separate draft pages. Review the marked business inputs and obtain legal review before launch.</p>
        <nav className="compliance-page-links" aria-label="Policies and company information">
          <Link href="/privacy/">{t("privacyTitle")}</Link>
          <Link href="/terms/">{t("termsTitle")}</Link>
          <Link href="/refunds/">{t("refundTitle")}</Link>
          <Link href="/pricing/">{t("pricingTitle")}</Link>
        </nav>
      </section>
    </div>
  </AppShell>;
}

export function SuggestPage() {
  const [sent, setSent] = useState(false);
  const [areaId, setAreaId] = useState("");
  const [productImage, setProductImage] = useState<string | null>(null);
  const [productImageError, setProductImageError] = useState("");
  const productImageInput = useRef<HTMLInputElement>(null);
  const authT = useTranslations("auth");
  const consentT = useTranslations();
  const maxProductImageSize = 2 * 1024 * 1024;
  const allowedProductImageTypes = ["image/jpeg", "image/png", "image/webp"];
  const areaOptions: readonly SearchableAreaOption[] = [
    { id: "mirpur-10", label: authT("signupMirpurDemo") },
    { id: "mohammadpur", label: authT("signupMohammadpurDemo") },
  ];

  const handleProductImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!allowedProductImageTypes.includes(file.type) || file.size > maxProductImageSize) {
      setProductImageError("Choose a PNG, JPG, or WebP image up to 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setProductImageError("The selected image could not be read.");
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setProductImageError("The selected image could not be read.");
        return;
      }
      setProductImage(reader.result);
      setProductImageError("");
    };
    reader.readAsDataURL(file);
  };

  return <AppShell mobile activeTab="home"><PageHeading title="Suggest a product" /><section className="card suggest-product-card">
    {sent ? <p role="status">Thanks. Your demo suggestion has been noted on this screen.</p> : (
      <PrivacyConsentForm
        className="suggest-product-form"
        purpose={consentT("privacyPurposeSuggestion")}
        onSubmit={(event) => { event.preventDefault(); setSent(true); }}
      >
        <div className="profile-edit-fields">
          <FloatingInput label="Product name" name="productName" autoComplete="off" />
          <FloatingInput label="Pack size" name="packSize" autoComplete="off" />
          <div className="suggest-product-area">
            <SearchableAreaDropdown
              ariaLabel={authT("signupArea")}
              options={areaOptions}
              value={areaId}
              placeholder={authT("signupArea")}
              searchPlaceholder={authT("signupAreaSearch")}
              noResultsLabel={authT("signupAreaNoResults")}
              onValueChange={setAreaId}
            />
          </div>
          <div className="suggest-product-image-field">
            <input
              ref={productImageInput}
              className="sr-only"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              aria-label="Product image"
              onChange={handleProductImageChange}
            />
            <button
              className={`button secondary suggest-product-upload-button${productImage ? " has-image" : ""}`}
              type="button"
              onClick={() => productImageInput.current?.click()}
            >
              <ImagePlus size={18} aria-hidden="true" />
              Upload product image
            </button>
            <p className="profile-edit-photo-note">PNG, JPG, or WebP · up to 2 MB. Image stays on this device.</p>
            {productImageError && <p className="profile-edit-error" role="alert">{productImageError}</p>}
            {productImage && (
              <Image
                className="suggest-product-image-preview"
                src={productImage}
                alt="Selected product preview"
                width={240}
                height={180}
                unoptimized
              />
            )}
          </div>
        </div>
        <button className="button full" type="submit">Send suggestion</button>
      </PrivacyConsentForm>
    )}
  </section></AppShell>;
}

