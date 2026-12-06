import { notFound } from "next/navigation";
import { LandingPage } from "@/components/landing/LandingPage";
import { LoginPage, SignupPage, WholesalerForgotPasswordPage } from "@/components/auth/AuthPages";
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

const routes = [
  "/", "/login/", "/signup/",
  "/home/", "/campaigns/", "/campaigns/mirpur-oil/", "/campaigns/mirpur-chili/", "/campaigns/mirpur-turmeric/", "/campaigns/mohammadpur-oil/",
  "/campaigns/mirpur-oil/join/", "/campaigns/mirpur-chili/join/", "/campaigns/mirpur-turmeric/join/", "/campaigns/mohammadpur-oil/join/",
  "/pledge-confirmed/", "/orders/", "/orders/SH-1042/", "/savings/", "/profile/", "/terms-privacy/", "/suggest/", "/notifications/",
  "/delivery/", "/delivery/route/", "/delivery/stops/3/", "/delivery/earnings/",
  "/wholesaler/", "/wholesaler/forgot-password/", "/wholesaler/verification/", "/wholesaler/orders/", "/wholesaler/statements/", "/wholesaler/insights/",
  "/admin/", "/admin/ai/forecast/", "/admin/ai/zones/", "/admin/ai/award/", "/admin/verifications/", "/admin/campaigns/",
  "/admin/disputes/", "/admin/catalog/",
];

export function generateStaticParams() {
  return routes.map((route) => ({ slug: route === "/" ? [] : route.slice(1, -1).split("/") }));
}

export default async function RoutePage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug: routeSlug } = await params;
  const slug = routeSlug ?? [];
  const path = `/${slug.join("/")}`;

  if (path === "/") return <LandingPage />;
  if (path === "/login") return <LoginPage />;
  if (path === "/signup") return <SignupPage />;
  if (path === "/home") return <HomePage />;
  if (path === "/campaigns") return <CampaignsPage />;
  if (path === "/pledge-confirmed") return <PledgeConfirmedPage />;
  if (path === "/orders") return <OrdersPage />;
  if (path === "/orders/SH-1042") return <OrderDetailPage />;
  if (path === "/savings") return <SavingsPage />;
  if (path === "/profile") return <ProfilePage />;
  if (path === "/terms-privacy") return <TermsPrivacyPage />;
  if (path === "/suggest") return <SuggestPage />;
  if (path === "/notifications") return <NotificationsPage />;
  if (path === "/delivery") return <DeliveryHomePage />;
  if (path === "/delivery/route") return <DeliveryRoutePage />;
  if (path === "/delivery/stops/3") return <DeliveryStopPage />;
  if (path === "/delivery/earnings") return <DeliveryEarningsPage />;
  if (path === "/wholesaler") return <WholesalerPage />;
  if (path === "/wholesaler/forgot-password") return <WholesalerForgotPasswordPage />;
  if (path === "/wholesaler/verification") return <VerificationPage />;
  if (path === "/wholesaler/orders") return <WholesalerOrdersPage />;
  if (path === "/wholesaler/statements") return <StatementsPage />;
  if (path === "/wholesaler/insights") return <WholesalerInsightsPage />;
  if (path === "/admin") return <AdminInboxPage />;
  if (path === "/admin/ai/forecast") return <ForecastPage />;
  if (path === "/admin/ai/zones") return <ZonesPage />;
  if (path === "/admin/ai/award") return <AwardPage />;
  if (path === "/admin/verifications") return <AdminVerificationsPage />;
  if (path === "/admin/campaigns") return <AdminCampaignsPage />;
  if (path === "/admin/disputes") return <AdminDisputesPage />;
  if (path === "/admin/catalog") return <AdminCatalogPage />;
  if (slug[0] === "campaigns" && slug.length === 2) return <CampaignDetailPage id={slug[1]} />;
  if (slug[0] === "campaigns" && slug.length === 3 && slug[2] === "join") return <JoinPage id={slug[1]} />;
  notFound();
}
