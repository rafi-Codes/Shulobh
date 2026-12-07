import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LandingPage } from "@/components/landing/LandingPage";
import { LoginPage, SignupPage, WholesalerForgotPasswordPage } from "@/components/auth/AuthPages";
import { campaigns } from "@/mock/campaigns";
import {
  CampaignDetailPage,
  CampaignsPage,
  HomePage,
  JoinPage,
  NotificationsPage,
  OrderDetailPage,
  OrdersPage,
  PledgeConfirmedPage,
  ProfilePage,
  SavingsPage,
  SuggestPage,
  TermsPrivacyPage,
} from "@/components/household/HouseholdPages";
import {
  DeliveryEarningsPage,
  DeliveryHomePage,
  DeliveryRoutePage,
  DeliveryStopPage,
} from "@/components/delivery/DeliveryPages";
import {
  ForecastPage,
  AdminCampaignsPage,
  AdminCatalogPage,
  AdminDisputesPage,
  AdminInboxPage,
  AdminVerificationsPage,
  AwardPage,
  ZonesPage,
} from "@/components/admin/AdminPages";
import {
  StatementsPage,
  VerificationPage,
  WholesalerInsightsPage,
  WholesalerOrdersPage,
  WholesalerPage,
} from "@/components/wholesaler/WholesalerPages";

type RouteRole = "public" | "buyer" | "delivery" | "wholesaler" | "admin";
type Screen =
  | "landing" | "login" | "signup" | "wholesaler-forgot-password"
  | "campaign-detail" | "campaigns" | "home" | "join" | "notifications"
  | "order-detail" | "orders" | "pledge-confirmed" | "profile" | "savings"
  | "suggest" | "terms-privacy" | "delivery-earnings" | "delivery-home"
  | "delivery-route" | "delivery-stop" | "admin-campaigns" | "admin-catalog"
  | "admin-disputes" | "admin-inbox" | "admin-verifications" | "award"
  | "forecast" | "zones" | "statements" | "verification"
  | "wholesaler-insights" | "wholesaler-orders" | "wholesaler-home";
type RouteDefinition = {
  path: string;
  screen: Screen;
  role: RouteRole;
  render: () => ReactNode;
};
type RouteGroup = { role: RouteRole; routes: RouteDefinition[] };

const campaignRoutes: RouteDefinition[] = campaigns.flatMap(({ id }) => [
  {
    path: `/campaigns/${id}`,
    screen: "campaign-detail",
    role: "buyer",
    render: () => <CampaignDetailPage id={id} />,
  },
  {
    path: `/campaigns/${id}/join`,
    screen: "join",
    role: "buyer",
    render: () => <JoinPage id={id} />,
  },
]);

const routeGroups: RouteGroup[] = [
  {
    role: "public",
    routes: [
      { path: "/", screen: "landing", role: "public", render: () => <LandingPage /> },
      { path: "/login", screen: "login", role: "public", render: () => <LoginPage /> },
      { path: "/signup", screen: "signup", role: "public", render: () => <SignupPage /> },
    ],
  },
  {
    role: "buyer",
    routes: [
      { path: "/home", screen: "home", role: "buyer", render: () => <HomePage /> },
      { path: "/campaigns", screen: "campaigns", role: "buyer", render: () => <CampaignsPage /> },
      ...campaignRoutes,
      { path: "/pledge-confirmed", screen: "pledge-confirmed", role: "buyer", render: () => <PledgeConfirmedPage /> },
      { path: "/orders", screen: "orders", role: "buyer", render: () => <OrdersPage /> },
      { path: "/orders/SH-1042", screen: "order-detail", role: "buyer", render: () => <OrderDetailPage /> },
      { path: "/savings", screen: "savings", role: "buyer", render: () => <SavingsPage /> },
      { path: "/profile", screen: "profile", role: "buyer", render: () => <ProfilePage /> },
      { path: "/terms-privacy", screen: "terms-privacy", role: "buyer", render: () => <TermsPrivacyPage /> },
      { path: "/suggest", screen: "suggest", role: "buyer", render: () => <SuggestPage /> },
      { path: "/notifications", screen: "notifications", role: "buyer", render: () => <NotificationsPage /> },
    ],
  },
  {
    role: "delivery",
    routes: [
      { path: "/delivery", screen: "delivery-home", role: "delivery", render: () => <DeliveryHomePage /> },
      { path: "/delivery/route", screen: "delivery-route", role: "delivery", render: () => <DeliveryRoutePage /> },
      { path: "/delivery/stops/3", screen: "delivery-stop", role: "delivery", render: () => <DeliveryStopPage /> },
      { path: "/delivery/earnings", screen: "delivery-earnings", role: "delivery", render: () => <DeliveryEarningsPage /> },
    ],
  },
  {
    role: "wholesaler",
    routes: [
      { path: "/wholesaler", screen: "wholesaler-home", role: "wholesaler", render: () => <WholesalerPage /> },
      { path: "/wholesaler/forgot-password", screen: "wholesaler-forgot-password", role: "wholesaler", render: () => <WholesalerForgotPasswordPage /> },
      { path: "/wholesaler/verification", screen: "verification", role: "wholesaler", render: () => <VerificationPage /> },
      { path: "/wholesaler/orders", screen: "wholesaler-orders", role: "wholesaler", render: () => <WholesalerOrdersPage /> },
      { path: "/wholesaler/statements", screen: "statements", role: "wholesaler", render: () => <StatementsPage /> },
      { path: "/wholesaler/insights", screen: "wholesaler-insights", role: "wholesaler", render: () => <WholesalerInsightsPage /> },
    ],
  },
  {
    role: "admin",
    routes: [
      { path: "/admin", screen: "admin-inbox", role: "admin", render: () => <AdminInboxPage /> },
      { path: "/admin/ai/forecast", screen: "forecast", role: "admin", render: () => <ForecastPage /> },
      { path: "/admin/ai/zones", screen: "zones", role: "admin", render: () => <ZonesPage /> },
      { path: "/admin/ai/award", screen: "award", role: "admin", render: () => <AwardPage /> },
      { path: "/admin/verifications", screen: "admin-verifications", role: "admin", render: () => <AdminVerificationsPage /> },
      { path: "/admin/campaigns", screen: "admin-campaigns", role: "admin", render: () => <AdminCampaignsPage /> },
      { path: "/admin/disputes", screen: "admin-disputes", role: "admin", render: () => <AdminDisputesPage /> },
      { path: "/admin/catalog", screen: "admin-catalog", role: "admin", render: () => <AdminCatalogPage /> },
    ],
  },
];
const routeTable = routeGroups.flatMap(({ routes }) => routes);

export function generateStaticParams() {
  return routeTable.map(({ path }) => ({ slug: path === "/" ? [] : path.slice(1).split("/") }));
}

export default async function RoutePage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug: routeSlug } = await params;
  const slug = routeSlug ?? [];
  const path = `/${slug.join("/")}`;
  const route = routeTable.find((entry) => entry.path === path);
  if (!route) notFound();
  return route.render();
}
