import { notFound, redirect } from "next/navigation";
import { LiveRouteGate } from "@/components/shared/LiveRouteGate";
import type { ReactNode } from "react";
import { LandingPage } from "@/components/landing/LandingPage";
import { FaqPage } from "@/components/landing/FaqSection";
import {
  AboutShulobhPage,
  ContactShulobhPage,
  PrivacyPolicyPage,
  PricingPage,
  RefundCancellationPage,
  TermsAndConditionsPage,
} from "@/components/public/CompliancePages";
import { HexBackground } from "@/components/shared/HexBackground";
import { LoginPage, SignupPage, WholesalerForgotPasswordPage } from "@/components/auth/AuthPages";
import { WholesalerSignUpPage } from "@/components/auth/WholesalerSignUpPage";
import { AdminRouteGate } from "@/components/admin/AdminAuthPages";
import { campaigns } from "@/mock/campaigns";
import { deliveryStop } from "@/mock/delivery";
import {
  CampaignDetailPage,
  CampaignsPage,
  HomePage,
  JoinPage,
  OrderDetailPage,
  OrdersPage,
  PledgeConfirmedPage,
  ProfilePage,
  SavingsPage,
  SuggestPage,
  TermsPrivacyPage,
} from "@/components/household/HouseholdPages";
import { NotificationsPage } from "@/components/shared/NotificationsPage";
import {
  DeliveryEarningsPage,
  DeliveryHomePage,
  DeliveryProfilePage,
  DeliveryRoutePage,
  DeliveryStopPage,
} from "@/components/delivery/DeliveryPages";
import { DeliverySignInPage, DeliverySignUpPage } from "@/components/delivery/DeliveryAuthPages";
import {
  ForecastPage,
  AdminCampaignsPage,
  AdminCatalogPage,
  AdminDisputesPage,
  AdminImpactPage,
  AdminInboxPage,
  AdminReferencePricesPage,
  AdminVerificationsPage,
  AwardPage,
  ZonesPage,
} from "@/components/admin/AdminPages";
import {
  StatementsPage,
  WholesalerInsightsPage,
  WholesalerOrdersPage,
  WholesalerPage,
  WholesalerProfilePage,
} from "@/components/wholesaler/WholesalerPages";

export type RouteRole = "public" | "buyer" | "delivery" | "wholesaler" | "admin";
export type Screen =
  | "landing" | "faq" | "login" | "signup" | "delivery-sign-in" | "delivery-sign-up" | "wholesaler-sign-up" | "wholesaler-forgot-password"
  | "campaign-detail" | "campaigns" | "home" | "join" | "notifications"
  | "order-detail" | "orders" | "pledge-confirmed" | "profile" | "savings"
  | "suggest" | "terms-privacy" | "privacy" | "terms" | "refunds" | "about" | "contact" | "pricing" | "delivery-earnings" | "delivery-home" | "delivery-profile"
  | "delivery-route" | "delivery-stop" | "admin-campaigns" | "admin-catalog"
  | "admin-disputes" | "admin-inbox" | "admin-impact" | "admin-verifications"
  | "reference-prices" | "award"
  | "forecast" | "zones" | "statements" | "verification"
  | "wholesaler-insights" | "wholesaler-orders" | "wholesaler-home" | "wholesaler-profile";
export type RouteDefinition = {
  path: string;
  screen: Screen;
  role: RouteRole;
  render: () => ReactNode;
};
export type RouteGroup = { role: RouteRole; routes: RouteDefinition[] };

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

const deliveryStopRoutes: RouteDefinition[] = Array.from({ length: deliveryStop.totalStops }, (_, index) => {
  const stopNumber = index + 1;
  return {
    path: `/delivery/stops/${stopNumber}`,
    screen: "delivery-stop",
    role: "delivery",
    render: () => <DeliveryStopPage stopNumber={stopNumber} />,
  };
});

const routeGroups: RouteGroup[] = [
  {
    role: "public",
    routes: [
      { path: "/", screen: "landing", role: "public", render: () => <LandingPage heroBackground={<HexBackground />} /> },
      { path: "/faq", screen: "faq", role: "public", render: () => <FaqPage /> },
      { path: "/privacy", screen: "privacy", role: "public", render: () => <PrivacyPolicyPage /> },
      { path: "/terms", screen: "terms", role: "public", render: () => <TermsAndConditionsPage /> },
      { path: "/refunds", screen: "refunds", role: "public", render: () => <RefundCancellationPage /> },
      { path: "/about", screen: "about", role: "public", render: () => <AboutShulobhPage /> },
      { path: "/contact", screen: "contact", role: "public", render: () => <ContactShulobhPage /> },
      { path: "/pricing", screen: "pricing", role: "public", render: () => <PricingPage /> },
      { path: "/terms-privacy", screen: "terms-privacy", role: "public", render: () => <TermsPrivacyPage /> },
      { path: "/login", screen: "login", role: "public", render: () => <LoginPage /> },
      { path: "/signup", screen: "signup", role: "public", render: () => <SignupPage /> },
      { path: "/delivery/sign-in", screen: "delivery-sign-in", role: "public", render: () => <DeliverySignInPage /> },
      { path: "/delivery/sign-up", screen: "delivery-sign-up", role: "public", render: () => <DeliverySignUpPage /> },
      { path: "/wholesaler/sign-up", screen: "wholesaler-sign-up", role: "public", render: () => <WholesalerSignUpPage /> },
      { path: "/notifications", screen: "notifications", role: "public", render: () => <NotificationsPage /> },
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
      { path: "/suggest", screen: "suggest", role: "buyer", render: () => <SuggestPage /> },
    ],
  },
  {
    role: "delivery",
    routes: [
      { path: "/delivery", screen: "delivery-home", role: "delivery", render: () => <DeliveryHomePage /> },
      { path: "/delivery/route", screen: "delivery-route", role: "delivery", render: () => <DeliveryRoutePage /> },
      ...deliveryStopRoutes,
      { path: "/delivery/earnings", screen: "delivery-earnings", role: "delivery", render: () => <DeliveryEarningsPage /> },
      { path: "/delivery/profile", screen: "delivery-profile", role: "delivery", render: () => <DeliveryProfilePage /> },
    ],
  },
  {
    role: "wholesaler",
    routes: [
      { path: "/wholesaler", screen: "wholesaler-home", role: "wholesaler", render: () => <WholesalerPage /> },
      { path: "/wholesaler/forgot-password", screen: "wholesaler-forgot-password", role: "wholesaler", render: () => <WholesalerForgotPasswordPage /> },
      { path: "/wholesaler/verification", screen: "verification", role: "wholesaler", render: () => redirect("/wholesaler/profile/#wholesaler-verification") },
      { path: "/wholesaler/orders", screen: "wholesaler-orders", role: "wholesaler", render: () => <WholesalerOrdersPage /> },
      { path: "/wholesaler/statements", screen: "statements", role: "wholesaler", render: () => <StatementsPage /> },
      { path: "/wholesaler/profile", screen: "wholesaler-profile", role: "wholesaler", render: () => <WholesalerProfilePage /> },
      { path: "/wholesaler/insights", screen: "wholesaler-insights", role: "wholesaler", render: () => <WholesalerInsightsPage /> },
    ],
  },
  {
    role: "admin",
    routes: [
      { path: "/admin", screen: "admin-inbox", role: "public", render: () => <AdminRouteGate isEntry><AdminInboxPage /></AdminRouteGate> },
      { path: "/admin/ai/forecast", screen: "forecast", role: "admin", render: () => <AdminRouteGate><ForecastPage /></AdminRouteGate> },
      { path: "/admin/ai/zones", screen: "zones", role: "admin", render: () => <AdminRouteGate><ZonesPage /></AdminRouteGate> },
      { path: "/admin/ai/award", screen: "award", role: "admin", render: () => <AdminRouteGate><AwardPage /></AdminRouteGate> },
      { path: "/admin/verifications", screen: "admin-verifications", role: "admin", render: () => <AdminRouteGate><AdminVerificationsPage /></AdminRouteGate> },
      { path: "/admin/campaigns", screen: "admin-campaigns", role: "admin", render: () => <AdminRouteGate><AdminCampaignsPage /></AdminRouteGate> },
      { path: "/admin/reference-prices", screen: "reference-prices", role: "admin", render: () => <AdminRouteGate><AdminReferencePricesPage /></AdminRouteGate> },
      { path: "/admin/impact", screen: "admin-impact", role: "admin", render: () => <AdminRouteGate><AdminImpactPage /></AdminRouteGate> },
      { path: "/admin/disputes", screen: "admin-disputes", role: "admin", render: () => <AdminRouteGate><AdminDisputesPage /></AdminRouteGate> },
      { path: "/admin/catalog", screen: "admin-catalog", role: "admin", render: () => <AdminRouteGate><AdminCatalogPage /></AdminRouteGate> },
    ],
  },
];
export const routeTable = routeGroups.flatMap(({ routes }) => routes);

export const dynamicParams = false;

export function generateStaticParams() {
  return routeTable.map(({ path }) => ({ slug: path === "/" ? [] : path.slice(1).split("/") }));
}

export default async function RoutePage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug: routeSlug } = await params;
  const slug = routeSlug ?? [];
  const path = `/${slug.join("/")}`;
  const route = routeTable.find((entry) => entry.path === path);
  if (!route) notFound();
  if (route.role === "public") return route.render();
  return (
    <LiveRouteGate role={route.role}>
      {route.render()}
    </LiveRouteGate>
  );
}
