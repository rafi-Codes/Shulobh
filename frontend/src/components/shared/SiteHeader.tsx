"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { ThemeControls } from "@/components/shared/ThemeControls";
import { DemoMenu } from "@/components/shared/DemoMenu";
import { demoHousehold } from "@/mock/households";
import { getAvatarInitial } from "@/lib/formatters";
import { useDemoStore } from "@/store/demo-store";

export function SiteHeader({ landing = false, hasBottomNav = false }: { landing?: boolean; hasBottomNav?: boolean }) {
  const router = useRouter();
  const t = useTranslations();
  const signedIn = useDemoStore((state) => state.signedIn);
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const setCampaignQuery = useDemoStore((state) => state.setCampaignQuery);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" aria-label={t("brand")}>
          <Logo size={52} />
        </Link>
        <form className="header-search" role="search" aria-label={t("searchLabel")} onSubmit={(event) => { event.preventDefault(); router.push("/home/"); }}>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label={t("searchLabel")}
            placeholder={t("searchPlaceholder")}
            value={campaignQuery}
            onChange={(event) => setCampaignQuery(event.target.value)}
          />
        </form>
        <div className="header-right">
          <nav className="header-nav" aria-label={t("mainNavigation")}>
            <Link href="/home/">{t("browse")}</Link>
            <Link href="/orders/">{t("orders")}</Link>
            <Link href="/profile/">{t("profile")}</Link>
          </nav>
          <div className="header-actions">
            <DemoMenu hasBottomNav={hasBottomNav} />
            <ThemeControls />
            {signedIn && <Link className="header-avatar" href="/profile/" aria-label={t("profileFor", { name: demoHousehold.name })} title={demoHousehold.name}>{getAvatarInitial(demoHousehold.name)}</Link>}
            {landing && !signedIn && <Link className="button small" href="/login/">{t("signIn")}</Link>}
          </div>
        </div>
      </div>
    </header>
  );
}
