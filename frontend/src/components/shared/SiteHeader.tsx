"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/shared/Logo";
import { ThemeControls } from "@/components/shared/ThemeControls";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { CampaignSearch } from "@/components/shared/CampaignSearch";
import { DemoMenu } from "@/components/shared/DemoMenu";
import { getAvatarInitial } from "@/lib/formatters";
import Avatar12 from "@/components/ui/avatar-12";
import Button20 from "@/components/ui/button-20";
import Tooltip03 from "@/components/ui/tooltip-03";
import { useDemoStore } from "@/store/demo-store";

export function SiteHeader({ landing = false, hasBottomNav = false }: { landing?: boolean; hasBottomNav?: boolean }) {
  const t = useTranslations();
  const pathname = usePathname() ?? "";
  const isWholesalerPortal = pathname.startsWith("/wholesaler");
  const isRiderPortal = pathname.startsWith("/delivery");
  const isAdminPortal = pathname.startsWith("/admin");
  const signedIn = useDemoStore((state) => state.signedIn);
  const role = useDemoStore((state) => state.role);
  const profile = useDemoStore((state) => state.householdProfile);
  const deliveryRiderProfile = useDemoStore((state) => state.deliveryRiderProfile);
  const wholesalerProfile = useDemoStore((state) => state.wholesalerProfile);
  const wholesalerVerified = useDemoStore((state) => state.wholesalerVerified);
  const profileAvatar = role === "delivery" ? deliveryRiderProfile.avatarDataUrl : profile.avatarDataUrl;
  const riderStatusLabel = deliveryRiderProfile.verificationStatus === "verified"
    ? t("rider.verifiedStatus")
    : deliveryRiderProfile.verificationStatus === "changes-requested"
      ? t("rider.changesRequestedStatus")
      : t("rider.pendingStatus");
  const profileName = role === "wholesaler"
    ? wholesalerProfile.businessName
    : role === "delivery"
      ? deliveryRiderProfile.name
      : profile.name;
  const profileHref = role === "wholesaler"
    ? "/wholesaler/profile/"
    : role === "delivery"
      ? "/delivery/profile/"
      : "/profile/";
  const accountWordmark = signedIn
    ? role === "household"
      ? "সুলভ পরিবার"
      : role === "entrepreneur"
        ? "সুলভ ক্ষুদ্র উদ্যোক্তা"
        : role === "wholesaler"
          ? "সুলভ পাইকার"
          : role === "delivery"
            ? t("deliveryRiderBrand")
            : undefined
    : undefined;
  return (
    <header className={`site-header${accountWordmark ? " site-header-role-branded" : ""}`}>
      <div className="header-inner">
        <Link href="/" aria-label={accountWordmark ?? t("brand")}>
          <Logo
            size={accountWordmark ? 44 : 52}
            className={accountWordmark ? `site-header-account-logo${role === "entrepreneur" ? " site-header-account-logo-entrepreneur" : ""}` : ""}
            wordmark={accountWordmark}
            wordmarkSize={accountWordmark ? 20 : undefined}
          />
        </Link>
        {!isWholesalerPortal && !isRiderPortal && !isAdminPortal && <CampaignSearch />}
        <div className="header-right">
          {!isWholesalerPortal && !isRiderPortal && !isAdminPortal && <nav className="header-nav" aria-label={t("mainNavigation")}>
            <Button20 href="/home/">{t("browse")}</Button20>
            <Button20 href="/orders/">{t("orders")}</Button20>
            <Button20 href="/profile/">{t("profile")}</Button20>
          </nav>}
          <div className="header-actions">
            <DemoMenu hasBottomNav={hasBottomNav} />
            {signedIn && <NotificationCenter />}
            <ThemeControls />
            {signedIn && role !== "admin" && (
              <Tooltip03 label={t("profile")} placement="bottom">
                {(tooltipProps) => (
                  <Link
                    {...tooltipProps}
                    className={`header-avatar${role === "wholesaler" ? " header-avatar-wholesaler" : role === "delivery" ? " header-avatar-verified" : ""}`}
                    href={profileHref}
                    aria-label={t("profileFor", { name: profileName })}
                  >
                    {role === "wholesaler"
                      ? <Avatar12 name={profileName} verified={wholesalerVerified} statusLabel={t(wholesalerVerified ? "wholesalerVerifiedStatus" : "wholesalerVerificationPending")} />
                      : role === "delivery"
                        ? <Avatar12
                          name={profileName}
                          verified={deliveryRiderProfile.verificationStatus === "verified"}
                          statusLabel={riderStatusLabel}
                          avatar={profileAvatar}
                        />
                        : profileAvatar
                          ? <Image className="header-avatar-image" src={profileAvatar} alt="" width={42} height={42} unoptimized />
                          : getAvatarInitial(profileName)}
                  </Link>
                )}
              </Tooltip03>
            )}
            {landing && !signedIn && <Link className="button small header-signin" href="/login/">{t("signIn")}</Link>}
          </div>
        </div>
      </div>
    </header>
  );
}
