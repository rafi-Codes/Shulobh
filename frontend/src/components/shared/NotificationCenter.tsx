"use client";

import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import {
  BadgeCheck,
  Bell,
  CheckCheck,
  ClipboardCheck,
  PackageCheck,
  Route,
  ShieldCheck,
  ShoppingBag,
  Store,
  TrendingDown,
  TriangleAlert,
  Truck,
  UsersRound,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { formatNumber } from "@/lib/formatters";
import { demoScenario } from "@/mock/demo-scenario";
import { useDemoStore, type DemoRole } from "@/store/demo-store";
import Tooltip03 from "@/components/ui/tooltip-03";

type NotificationDay = "today" | "yesterday" | "earlier";

type NotificationItem = {
  id: string;
  day: NotificationDay;
  title: string;
  description: string;
  href: string;
  Icon: typeof Bell;
};

const notificationDays: NotificationDay[] = ["today", "yesterday", "earlier"];
const notificationIds = {
  household: { pool: "household-pool", order: "household-order", savings: "household-savings" },
  entrepreneur: { demand: "entrepreneur-demand", quote: "entrepreneur-quote", orders: "entrepreneur-orders" },
  delivery: { route: "delivery-route", stop: "delivery-stop", earnings: "delivery-earnings" },
  wholesaler: { demand: "wholesaler-demand", quote: "wholesaler-quote", verification: "wholesaler-verification" },
  admin: { verifications: "admin-verifications", campaigns: "admin-campaigns", disputes: "admin-disputes" },
} satisfies Record<DemoRole, Record<string, string>>;

function dayLabel(day: NotificationDay, t: ReturnType<typeof useTranslations<"notifications">>): string {
  switch (day) {
    case "today": return t("today");
    case "yesterday": return t("yesterday");
    case "earlier": return t("earlier");
  }
}

function NotificationFeed({ page = false }: { page?: boolean }) {
  const t = useTranslations("notifications");
  const role = useDemoStore((state) => state.role);
  const locale = useDemoStore((state) => state.locale);
  const signedIn = useDemoStore((state) => state.signedIn);
  const readIds = useDemoStore((state) => state.notificationReadIds);
  const markNotificationRead = useDemoStore((state) => state.markNotificationRead);
  const markNotificationsRead = useDemoStore((state) => state.markNotificationsRead);
  const confirmed = formatNumber(useDemoStore((state) => state.demoFlow.confirmedUnits), locale);
  const pledged = useDemoStore((state) => state.pledged);
  const delivered = useDemoStore((state) => state.delivered);
  const quoteSubmitted = useDemoStore((state) => state.quoteSubmitted);
  const wholesalerVerified = useDemoStore((state) => state.wholesalerVerified);
  const documentStatuses = useDemoStore((state) => state.wholesalerDocumentStatuses);
  const stage = useDemoStore((state) => state.demoFlow.stage);
  const target = formatNumber(demoScenario.moq, locale);
  const progressDescription = t("poolProgressDescription", { confirmed, target });
  const orderDescription = delivered
    ? t("householdDeliveredDescription")
    : stage === "out_for_delivery"
      ? t("householdOutForDeliveryDescription")
      : pledged
        ? t("householdPledgeRecordedDescription")
        : t("householdStartPledgeDescription");
  const stageDescription = stage === "collecting"
    ? t("stageCollecting")
    : stage === "locked"
      ? t("stageLocked")
      : stage === "bidding"
        ? t("stageBidding")
        : stage === "price_confirmation"
          ? t("stagePriceConfirmation")
          : stage === "awarded"
            ? t("stageAwarded")
            : stage === "out_for_delivery"
              ? t("stageOutForDelivery")
              : stage === "delivered"
                ? t("stageDelivered")
                : t("stageOptedOut");
  const openDocuments = Object.values(documentStatuses).filter((status) => status !== "done").length;
  const items: NotificationItem[] = (() => {
    switch (role) {
      case "household":
        return [
          { id: notificationIds.household.pool, day: "today", title: t("poolProgressTitle"), description: progressDescription, href: "/campaigns/", Icon: UsersRound },
          { id: notificationIds.household.order, day: pledged ? "today" : "yesterday", title: t("householdOrderTitle"), description: orderDescription, href: "/orders/", Icon: PackageCheck },
          { id: notificationIds.household.savings, day: "earlier", title: t("householdSavingsTitle"), description: t("householdSavingsDescription"), href: "/savings/", Icon: TrendingDown },
        ];
      case "entrepreneur":
        return [
          { id: notificationIds.entrepreneur.demand, day: "today", title: t("entrepreneurDemandTitle"), description: progressDescription, href: "/campaigns/", Icon: Store },
          { id: notificationIds.entrepreneur.quote, day: "yesterday", title: t("entrepreneurQuoteTitle"), description: t(quoteSubmitted ? "entrepreneurQuoteSubmittedDescription" : "entrepreneurQuoteOpenDescription"), href: "/wholesaler/", Icon: ShoppingBag },
          { id: notificationIds.entrepreneur.orders, day: "earlier", title: t("entrepreneurOrdersTitle"), description: t("entrepreneurOrdersDescription"), href: "/orders/", Icon: Wallet },
        ];
      case "delivery":
        return [
          { id: notificationIds.delivery.route, day: "today", title: t("deliveryRouteTitle"), description: t(delivered ? "deliveryRouteCompleteDescription" : "deliveryRouteDescription"), href: "/delivery/route/", Icon: Route },
          { id: notificationIds.delivery.stop, day: "yesterday", title: t("deliveryStopTitle"), description: t(delivered ? "deliveryStopCompleteDescription" : "deliveryStopDescription"), href: "/delivery/stops/3/", Icon: Truck },
          { id: notificationIds.delivery.earnings, day: "earlier", title: t("deliveryEarningsTitle"), description: t("deliveryEarningsDescription"), href: "/delivery/earnings/", Icon: Wallet },
        ];
      case "wholesaler":
        return [
          { id: notificationIds.wholesaler.demand, day: "today", title: t("wholesalerDemandTitle"), description: progressDescription, href: "/wholesaler/", Icon: UsersRound },
          { id: notificationIds.wholesaler.quote, day: "yesterday", title: t("wholesalerQuoteTitle"), description: t(quoteSubmitted ? "wholesalerQuoteSubmittedDescription" : "wholesalerQuoteOpenDescription"), href: "/wholesaler/orders/", Icon: ClipboardCheck },
          { id: notificationIds.wholesaler.verification, day: "earlier", title: t("wholesalerVerificationTitle"), description: t(wholesalerVerified ? "wholesalerVerifiedDescription" : "wholesalerVerificationRequiredDescription", { count: formatNumber(openDocuments, locale) }), href: "/wholesaler/profile/", Icon: BadgeCheck },
        ];
      case "admin":
        return [
          { id: notificationIds.admin.verifications, day: "today", title: t("adminVerificationsTitle"), description: t("adminVerificationsDescription", { count: formatNumber(openDocuments, locale) }), href: "/admin/verifications/", Icon: ShieldCheck },
          { id: notificationIds.admin.campaigns, day: "yesterday", title: t("adminCampaignsTitle"), description: t("adminCampaignsDescription", { status: stageDescription }), href: "/admin/campaigns/", Icon: PackageCheck },
          { id: notificationIds.admin.disputes, day: "earlier", title: t("adminDisputesTitle"), description: t("adminDisputesDescription"), href: "/admin/disputes/", Icon: TriangleAlert },
        ];
    }
  })();
  const unreadCount = signedIn ? items.filter((item) => !readIds.includes(item.id)).length : 0;
  const unreadLabel = unreadCount > 0
    ? t("unreadCount", { count: formatNumber(unreadCount, locale) })
    : t("allCaughtUp");

  return (
    <section className={`notification-feed${page ? " notification-feed-page" : ""}`}>
      <header className="notification-feed-toolbar">
        {page ? <p>{unreadLabel}</p> : <h2>{t("title")}</h2>}
        {unreadCount > 0 && (
          <button
            className="notification-mark-all"
            type="button"
            onClick={() => markNotificationsRead(items.map((item) => item.id))}
          >
            <CheckCheck size={16} aria-hidden="true" />
            {t("markAllRead")}
          </button>
        )}
      </header>
      {notificationDays.map((day) => {
        const groupItems = items.filter((item) => item.day === day);
        if (groupItems.length === 0) return null;
        return (
          <section className="notification-day-group" key={day} aria-label={dayLabel(day, t)}>
            <h3>{dayLabel(day, t)}</h3>
            <ul>
              {groupItems.map(({ id, title, description, href, Icon }) => {
                const unread = signedIn && !readIds.includes(id);
                const notificationLink = (
                  <Link
                    className={`notification-item${unread ? " is-unread" : ""}`}
                    href={href}
                    onClick={() => markNotificationRead(id)}
                  >
                    <span className="notification-item-icon"><Icon size={18} aria-hidden="true" /></span>
                    <span className="notification-item-copy">
                      <strong>{title}</strong>
                      <span>{description}</span>
                    </span>
                    {unread && <span className="notification-unread-dot" aria-hidden="true" />}
                  </Link>
                );
                return (
                  <li key={id}>
                    {page ? notificationLink : <Popover.Close asChild>{notificationLink}</Popover.Close>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

export function NotificationCenter() {
  const t = useTranslations("notifications");
  const locale = useDemoStore((state) => state.locale);
  const readIds = useDemoStore((state) => state.notificationReadIds);
  const role: DemoRole = useDemoStore((state) => state.role);
  const signedIn = useDemoStore((state) => state.signedIn);
  const unreadCount = signedIn
    ? Object.values(notificationIds[role]).filter((id) => !readIds.includes(id)).length
    : 0;

  if (!signedIn) return null;

  return (
    <Popover.Root>
      <Tooltip03 label={t("openCenterTooltip")} placement="bottom">
        {(tooltipProps) => (
          <Popover.Trigger asChild>
            <button
              {...tooltipProps}
              className="icon-button notification-trigger"
              type="button"
              aria-label={unreadCount > 0
                ? t("triggerLabel", { count: formatNumber(unreadCount, locale) })
                : t("triggerLabelCaughtUp")}
            >
              <Bell size={19} aria-hidden="true" />
              {unreadCount > 0 && <span className="notification-badge" aria-hidden="true">{formatNumber(unreadCount, locale)}</span>}
            </button>
          </Popover.Trigger>
        )}
      </Tooltip03>
      <Popover.Portal>
        <Popover.Content
          className="notification-popover"
          align="end"
          side="bottom"
          sideOffset={8}
          collisionPadding={12}
          aria-label={t("title")}
        >
          <NotificationFeed />
          <div className="notification-popover-footer">
            <Popover.Close asChild>
              <Link className="notification-popover-footer-link" href="/notifications/">
                <span className="notification-footer-link-text">{t("viewAll")}</span>
              </Link>
            </Popover.Close>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export { NotificationFeed };
