"use client";

import { Component, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { formatNumber } from "@/lib/formatters";
import { formatTaka } from "@/lib/money";
import { useDemoStore } from "@/store/demo-store";

export type StatusStage = "collecting" | "lockIn" | "bidding" | "awarded" | "outForDelivery" | "delivered";
const statusStages: readonly StatusStage[] = [
  "collecting",
  "lockIn",
  "bidding",
  "awarded",
  "outForDelivery",
  "delivered",
];

export function StatusTimeline({ currentStage }: { currentStage: StatusStage }) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  const currentIndex = statusStages.indexOf(currentStage);
  return (
    <ol className="status-timeline" aria-label={t("statusTimeline")}>
      {statusStages.map((stage, index) => {
        const state = index < currentIndex
          ? "completed"
          : index === currentIndex
            ? "current"
            : "upcoming";
        return (
          <li
            className={`status-timeline-item status-timeline-${state}`}
            key={stage}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className="status-timeline-marker" aria-hidden="true">
              {index < currentIndex ? "✓" : formatNumber(index + 1, locale)}
            </span>
            <span>{t(`stage.${stage}`)}</span>
            <span className="status-timeline-state">{t(`state.${state}`)}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function DeliveryCodeDisplay({
  code,
  status,
}: {
  code: string;
  status: "pending" | "out_for_delivery" | "delivered";
}) {
  const t = useTranslations("shared");
  if (status !== "out_for_delivery") return null;
  if (!/^\d{4}$/.test(code)) throw new RangeError("Delivery code must contain four digits.");

  return (
    <section className="delivery-code-display" aria-label={t("deliveryCode")}>
      <p>{t("deliveryCodeInstruction")}</p>
      <div className="code-boxes" aria-label={t("deliveryCode")}>
        {Array.from(code, (digit, index) => (
          <span className="code-box" key={`${index}-${digit}`}>{digit}</span>
        ))}
      </div>
      <p className="demo-note">{t("deliveryCodeMeaning")}</p>
    </section>
  );
}

export function SavingsBadge({
  amountPaisa,
  label,
}: {
  amountPaisa: number;
  label?: string;
}) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  return (
    <span className="savings-badge">
      {label ?? t("savingsLabel")}: <strong>{formatTaka(amountPaisa, locale)}</strong>
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <section className="card empty-state">
      <h2 className="card-title">{title}</h2>
      <p className="muted">{description}</p>
      {action}
    </section>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  const t = useTranslations("shared");
  const lineCount = Number.isFinite(lines) ? Math.max(1, Math.min(8, Math.floor(lines))) : 3;
  return (
    <div className="card shared-skeleton" role="status" aria-label={t("loading")}>
      <span className="skeleton-screen-reader-only">{t("loading")}</span>
      <div className="shared-skeleton-lines" aria-hidden="true">
        {Array.from({ length: lineCount }, (_, index) => (
          <span className={`skeleton-placeholder skeleton-line ${index === 0 ? "skeleton-line-title" : ""}`} key={index} />
        ))}
      </div>
    </div>
  );
}

export function Toast({
  message,
  kind = "status",
  onDismiss,
}: {
  message: string;
  kind?: "status" | "error";
  onDismiss: () => void;
}) {
  const t = useTranslations("shared");
  return (
    <div className={`toast shared-toast shared-toast-${kind}`} role={kind === "error" ? "alert" : "status"}>
      <span>{message}</span>
      <button type="button" className="icon-button" aria-label={t("dismiss")} onClick={onDismiss}>
        ×
      </button>
    </div>
  );
}

type ErrorBoundaryText = {
  title: string;
  description: string;
  retry: string;
};

class ErrorBoundaryImplementation extends Component<
  { children: ReactNode; text: ErrorBoundaryText },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="card shared-error-boundary" role="alert">
          <h2 className="card-title">{this.props.text.title}</h2>
          <p>{this.props.text.description}</p>
          <button type="button" className="button secondary" onClick={() => this.setState({ hasError: false })}>
            {this.props.text.retry}
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

export function ErrorBoundary({ children }: { children: ReactNode }) {
  const t = useTranslations("shared");
  return (
    <ErrorBoundaryImplementation
      text={{
        title: t("errorTitle"),
        description: t("errorDescription"),
        retry: t("retry"),
      }}
    >
      {children}
    </ErrorBoundaryImplementation>
  );
}
