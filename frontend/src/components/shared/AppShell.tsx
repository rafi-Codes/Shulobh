"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Home, ShoppingBag, UserRound, Wallet } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { BackButton } from "@/components/ui/back-button";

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
  showBottomNav = false,
  showBackButton = true,
}: {
  children: React.ReactNode;
  activeTab?: string;
  mobile?: boolean;
  showBottomNav?: boolean;
  showBackButton?: boolean;
}) {
  const t = useTranslations();
  const [dockCompact, setDockCompact] = useState(false);

  useEffect(() => {
    if (!activeTab) return;
    const updateDockSize = () => setDockCompact(window.scrollY > 24);
    updateDockSize();
    window.addEventListener("scroll", updateDockSize, { passive: true });
    return () => window.removeEventListener("scroll", updateDockSize);
  }, [activeTab]);

  return (
    <>
      <SiteHeader hasBottomNav={Boolean(activeTab) || showBottomNav} />
      <main className={mobile ? "mobile-wrap adaptive-layout" : "page-wrap"}>
        {showBackButton && <BackButton />}
        {children}
      </main>
      {activeTab && (
        <nav className={`bottom-nav${dockCompact ? " is-compact" : ""}`} aria-label={t("householdNavigation")}>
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
      <SiteFooter />
    </>
  );
}
