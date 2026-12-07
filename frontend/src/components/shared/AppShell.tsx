"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Home, ShoppingBag, UserRound, Wallet } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { Logo } from "@/components/shared/Logo";

const tabs = [
  { href: "/home/", label: "Home", icon: Home },
  { href: "/orders/", label: "Orders", icon: ShoppingBag },
  { href: "/savings/", label: "Savings", icon: Wallet },
  { href: "/profile/", label: "Profile", icon: UserRound },
];

export function AppShell({
  children,
  activeTab,
  mobile = false,
}: {
  children: React.ReactNode;
  activeTab?: string;
  mobile?: boolean;
}) {
  const t = useTranslations();
  return (
    <>
      <SiteHeader hasBottomNav={Boolean(activeTab)} />
      <main className={mobile ? "mobile-wrap adaptive-layout" : "page-wrap"}>{children}</main>
      {activeTab && (
        <nav className="bottom-nav" aria-label={t("householdNavigation")}>
          {tabs.map(({ href, label, icon: Icon }) => {
            const key = label.toLowerCase();
            const translatedLabel = t(key);
            const isActive = activeTab === key;
            return (
              <Link
                href={href}
                className={`bottom-nav-item${isActive ? " active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                key={href}
              >
                <span className="bottom-nav-icon"><Icon aria-hidden="true" /></span>
                <span className="bottom-nav-label">{translatedLabel}</span>
                <span className="bottom-nav-dot" aria-hidden="true" />
              </Link>
            );
          })}
        </nav>
      )}
      <footer className="footer">
        <Logo size={36} />
        <p>{t("demoFooter")}</p>
      </footer>
    </>
  );
}
