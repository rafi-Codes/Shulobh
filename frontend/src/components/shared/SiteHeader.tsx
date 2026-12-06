"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { ThemeControls } from "@/components/shared/ThemeControls";
import { DemoMenu } from "@/components/shared/DemoMenu";
import { demoHousehold } from "@/mock/households";
import { getAvatarInitial } from "@/lib/formatters";
import { useDemoStore } from "@/store/demo-store";

export function SiteHeader({ landing = false, hasBottomNav = false }: { landing?: boolean; hasBottomNav?: boolean }) {
  const router = useRouter();
  const locale = useDemoStore((state) => state.locale);
  const signedIn = useDemoStore((state) => state.signedIn);
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const setCampaignQuery = useDemoStore((state) => state.setCampaignQuery);
  const copy = locale === "bn"
    ? { brand: "সুলভ · Shulobh", browse: "কেনাকাটা", orders: "অর্ডার", profile: "প্রোফাইল", signIn: "সাইন ইন" }
    : { brand: "সুলভ · Shulobh", browse: "Browse", orders: "Orders", profile: "Profile", signIn: "Sign in" };
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" aria-label={copy.brand}>
          <Logo size={52} />
        </Link>
        <form className="header-search" role="search" onSubmit={(event) => { event.preventDefault(); router.push("/home/"); }}>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search Desired Campaign"
            placeholder="Search Desired Campaign"
            value={campaignQuery}
            onChange={(event) => setCampaignQuery(event.target.value)}
          />
        </form>
        <div className="header-right">
          <nav className="header-nav" aria-label="Main navigation">
            <Link href="/home/">{copy.browse}</Link>
            <Link href="/orders/">{copy.orders}</Link>
            <Link href="/profile/">{copy.profile}</Link>
          </nav>
          <div className="header-actions">
            <DemoMenu hasBottomNav={hasBottomNav} />
            <ThemeControls />
            {signedIn && <Link className="header-avatar" href="/profile/" aria-label={`${demoHousehold.name} profile`} title={demoHousehold.name}>{getAvatarInitial(demoHousehold.name)}</Link>}
            {landing && !signedIn && <Link className="button small" href="/login/">{copy.signIn}</Link>}
          </div>
        </div>
      </div>
    </header>
  );
}
