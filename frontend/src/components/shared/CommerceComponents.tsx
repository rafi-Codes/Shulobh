"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatTaka } from "@/lib/money";
import { formatNumber } from "@/lib/formatters";
import { calculateOrderTotal, householdSavings } from "@/lib/domain/campaign";
import { useDemoStore } from "@/store/demo-store";

export type PaymentType = "cod" | "perishable";

type PriceCompareProps = {
  retailPricePaisa: number;
  shulobhPricePaisa: number;
  source: "DAM" | "TCB";
  asOf: string;
  winningPrice?: boolean;
};

export function PriceCompare({
  retailPricePaisa,
  shulobhPricePaisa,
  source,
  asOf,
  winningPrice = false,
}: PriceCompareProps) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  const differencePaisa = householdSavings(
    "household",
    retailPricePaisa,
    shulobhPricePaisa,
    1,
    0,
    0,
  ) ?? 0;

  return (
    <div className="price-compare" role="group" aria-label={t("priceCompare")}>
      <p className="price-compare-reference">
        <span>{t("retailPrice")}</span>
        <strong className="struck">{formatTaka(retailPricePaisa, locale)}</strong>
      </p>
      <p className="price-compare-shulobh">
        <span>{winningPrice ? t("winningPrice") : t("maxCeiling")}</span>
        <strong>{formatTaka(shulobhPricePaisa, locale)}</strong>
      </p>
      <p className="demo-note">{t("referenceSourceDate", { source, date: asOf })}</p>
      {differencePaisa > 0 && (
        <p className="saving">{t("savingPerUnit", { amount: formatTaka(differencePaisa, locale) })}</p>
      )}
      {differencePaisa < 0 && (
        <p className="price-increase">
          {t("priceIncreasePerUnit", { amount: formatTaka(Math.abs(differencePaisa), locale) })}
        </p>
      )}
    </div>
  );
}

export function PaymentTypeBadge({ type }: { type: PaymentType }) {
  const t = useTranslations("shared");
  return (
    <span className={`pill payment-type-badge payment-type-${type}`}>
      {type === "cod" ? t("payOnDelivery") : t("prePayPerishable")}
    </span>
  );
}

export type GroupPurchaseCardProps = {
  campaignId?: string;
  href: string;
  detailsHref?: string;
  pool?: "household" | "b2b";
  productName: string;
  brand: string;
  packSize: string;
  area?: string;
  sealedGuarantee?: boolean;
  retailPricePaisa: number;
  ceilingPricePaisa: number;
  winningPricePaisa?: number;
  referenceSource: "DAM" | "TCB";
  referenceAsOf: string;
  confirmedUnits: number;
  waitlistedUnits: number;
  moq: number;
  waitlistBufferPct: number;
  timeLeft: string;
  paymentType: PaymentType;
};

export function PoolProgress({
  confirmedUnits,
  waitlistedUnits,
  moq,
  waitlistBufferPct,
}: {
  confirmedUnits: number;
  waitlistedUnits: number;
  moq: number;
  waitlistBufferPct: number;
}) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  const bufferCapacity = Math.floor((moq * waitlistBufferPct) / 100);
  const totalPledgedUnits = confirmedUnits + waitlistedUnits;
  const progressValue = Math.min(bufferCapacity, totalPledgedUnits);
  const progressPercent = bufferCapacity > 0
    ? Math.min(100, (progressValue / bufferCapacity) * 100)
    : 0;
  return (
    <div className="group-purchase-progress">
      <div
        className="progress"
        role="progressbar"
        aria-label={t("poolProgress")}
        aria-valuemin={0}
        aria-valuemax={bufferCapacity}
        aria-valuenow={progressValue}
      >
        <span style={{ width: `${progressPercent}%` }} />
      </div>
      <p className="row group-purchase-progress-label">
        <span>{t("confirmedProgress", {
          confirmed: formatNumber(confirmedUnits, locale),
          moq: formatNumber(moq, locale),
        })}</span>
        <span>{t("waitlistedProgress", {
          waitlisted: formatNumber(waitlistedUnits, locale),
          capacity: formatNumber(Math.max(0, bufferCapacity - moq), locale),
          percent: formatNumber(waitlistBufferPct, locale),
        })}</span>
      </p>
    </div>
  );
}

export function GroupPurchaseCard(props: GroupPurchaseCardProps) {
  const t = useTranslations("shared");

  return (
    <article
      className={`card group-purchase-card${props.pool === "b2b" ? " group-purchase-card-b2b" : ""}`}
      data-campaign-id={props.campaignId}
    >
      <div className="group-purchase-heading">
        <div>
          <p className="eyebrow">{props.brand} · {props.packSize}</p>
          <h2 className="card-title">
            <Link href={props.detailsHref ?? props.href} aria-label={`${props.productName} · ${t("details")}`}>
              {props.productName}
            </Link>
          </h2>
          {props.area && <p className="muted group-purchase-area">{props.area}</p>}
        </div>
        <PaymentTypeBadge type={props.paymentType} />
      </div>
      <p className="demo-note">{t("illustrative")}</p>
      <PriceCompare
        retailPricePaisa={props.retailPricePaisa}
        shulobhPricePaisa={props.winningPricePaisa ?? props.ceilingPricePaisa}
        source={props.referenceSource}
        asOf={props.referenceAsOf}
        winningPrice={props.winningPricePaisa !== undefined}
      />
      <PoolProgress
        confirmedUnits={props.confirmedUnits}
        waitlistedUnits={props.waitlistedUnits}
        moq={props.moq}
        waitlistBufferPct={props.waitlistBufferPct}
      />
      {props.sealedGuarantee && <p className="demo-note group-purchase-sealed">{t("sealedGuarantee")}</p>}
      <p className="muted">{t("timeLeft", { timeLeft: props.timeLeft })}</p>
      <Link className="button full" href={props.href}>{t("join")}</Link>
    </article>
  );
}

type CostBreakdownProps = {
  unitPricePaisa: number;
  quantity: number;
  deliverySharePaisa: number;
  platformFeePaisa: number;
  retailPricePaisa?: number;
  role?: "household" | "b2b";
};

export function CostBreakdown({
  unitPricePaisa,
  quantity,
  deliverySharePaisa,
  platformFeePaisa,
  retailPricePaisa,
  role = "household",
}: CostBreakdownProps) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  const cost = calculateOrderTotal(
    unitPricePaisa,
    quantity,
    deliverySharePaisa,
    platformFeePaisa,
  );
  const savedPaisa = retailPricePaisa === undefined
    ? null
    : householdSavings(
      role,
      retailPricePaisa,
      unitPricePaisa,
      quantity,
      deliverySharePaisa,
      platformFeePaisa,
    );

  return (
    <section className="cost-breakdown" aria-label={t("costBreakdown")}>
      <div className="cost-line">
        <span>{t("productCost", {
          quantity: formatNumber(quantity, locale),
          price: formatTaka(unitPricePaisa, locale),
        })}</span>
        <strong>{formatTaka(cost.productPaisa, locale)}</strong>
      </div>
      <div className="cost-line">
        <span>{t("deliveryShare")}</span>
        <strong>{formatTaka(cost.deliverySharePaisa, locale)}</strong>
      </div>
      <div className="cost-line">
        <span>{t("platformFee")}</span>
        <strong>{formatTaka(cost.platformFeePaisa, locale)}</strong>
      </div>
      <div className="cost-line cost-total">
        <strong>{t("total")}</strong>
        <strong>{formatTaka(cost.totalPaisa, locale)}</strong>
      </div>
      {savedPaisa !== null && role === "household" && (
        <p className="saving">
          {t("netSavingsAfterFees", { amount: formatTaka(savedPaisa, locale) })}
        </p>
      )}
    </section>
  );
}
