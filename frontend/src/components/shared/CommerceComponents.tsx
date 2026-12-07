"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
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
  showSavings?: boolean;
  savingsAccessory?: ReactNode;
};

export function PriceCompare({
  retailPricePaisa,
  shulobhPricePaisa,
  source,
  asOf,
  winningPrice = false,
  showSavings = true,
  savingsAccessory,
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
      {savingsAccessory ? (
        <div className="price-compare-savings-row">
          {showSavings && differencePaisa > 0 && (
            <p className="saving">{t("savingPerUnit", { amount: formatTaka(differencePaisa, locale) })}</p>
          )}
          {showSavings && differencePaisa < 0 && (
            <p className="price-increase">
              {t("priceIncreasePerUnit", { amount: formatTaka(Math.abs(differencePaisa), locale) })}
            </p>
          )}
          {savingsAccessory}
        </div>
      ) : (
        <>
          {showSavings && differencePaisa > 0 && (
            <p className="saving">{t("savingPerUnit", { amount: formatTaka(differencePaisa, locale) })}</p>
          )}
          {showSavings && differencePaisa < 0 && (
            <p className="price-increase">
              {t("priceIncreasePerUnit", { amount: formatTaka(Math.abs(differencePaisa), locale) })}
            </p>
          )}
        </>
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

export function ProductConditionBadge({ perishable }: { perishable: boolean }) {
  const t = useTranslations("shared");
  return (
    <span className={`pill product-condition-badge${perishable ? " perishable" : " non-perishable"}`}>
      {perishable ? t("perishableType") : t("nonPerishableType")}
    </span>
  );
}

export type GroupPurchaseCardProps = {
  campaignId?: string;
  artwork?: ReactNode;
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
  closeDate?: string;
  timeLeft: string;
  perishable: boolean;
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
  const locale = useDemoStore((state) => state.locale);
  const unitPricePaisa = props.winningPricePaisa ?? props.ceilingPricePaisa;
  const unitSavingsPaisa = householdSavings(
    props.pool ?? "household",
    props.retailPricePaisa,
    unitPricePaisa,
    1,
    0,
    0,
  );
  const confirmedPercent = props.moq > 0
    ? Math.min(100, Math.floor((props.confirmedUnits / props.moq) * 100))
    : 0;

  return (
    <article
      className={`card group-purchase-card${props.pool === "b2b" ? " group-purchase-card-b2b" : ""}`}
      data-campaign-id={props.campaignId}
    >
      {props.artwork && <div className="group-purchase-artwork">{props.artwork}</div>}
      <div className="group-purchase-card-content">
        {unitSavingsPaisa !== null && unitSavingsPaisa > 0 && (
          <p className="saving group-purchase-saving">
            {t("savingPerUnit", { amount: formatTaka(unitSavingsPaisa, locale) })}
          </p>
        )}
        <div className="group-purchase-heading">
          <div>
            <p className="eyebrow">{props.brand}</p>
            <h2 className="card-title">
              <Link href={props.detailsHref ?? props.href} aria-label={`${props.productName} · ${t("details")}`}>
                {props.productName}
              </Link>
            </h2>
            <p className="muted group-purchase-area">
              <span className="group-purchase-pack">
                {props.packSize}{props.area ? " ·" : ""}
              </span>
              {props.area && (
                <>
                  {" "}
                  <span className="group-purchase-area-location">{props.area}</span>
                </>
              )}
            </p>
          </div>
          <div className="group-purchase-badges">
            <ProductConditionBadge perishable={props.perishable} />
            <span className="demo-note">{t("illustrative")}</span>
          </div>
        </div>
        <PriceCompare
          retailPricePaisa={props.retailPricePaisa}
          shulobhPricePaisa={unitPricePaisa}
          source={props.referenceSource}
          asOf={props.referenceAsOf}
          winningPrice={props.winningPricePaisa !== undefined}
          showSavings={false}
        />
        <PoolProgress
          confirmedUnits={props.confirmedUnits}
          waitlistedUnits={props.waitlistedUnits}
          moq={props.moq}
          waitlistBufferPct={props.waitlistBufferPct}
        />
        <div className="group-purchase-statline">
          <strong>{t("campaignUnitsPledged", { count: formatNumber(props.confirmedUnits, locale) })}</strong>
          {props.closeDate && <span>{t("campaignCloseMeta", {
            percent: formatNumber(confirmedPercent, locale),
            date: props.closeDate,
          })}</span>}
        </div>
        <p className="muted group-purchase-time">{t("timeLeft", { timeLeft: props.timeLeft })}</p>
        {props.sealedGuarantee && <p className="demo-note group-purchase-sealed">{t("sealedGuarantee")}</p>}
      </div>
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
