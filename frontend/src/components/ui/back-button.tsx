"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

function getFallbackHref(pathname: string): string {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/campaigns/")) return "/campaigns/";
  if (path === "/campaigns") return "/home/";
  if (path.startsWith("/orders/")) return "/orders/";
  if (path === "/orders") return "/home/";
  if (path.startsWith("/delivery/stops/")) return "/delivery/route/";
  if (path === "/delivery/route" || path === "/delivery/earnings") return "/delivery/";
  if (path === "/delivery/profile") return "/delivery/";
  if (path === "/delivery") return "/home/";
  if (path.startsWith("/wholesaler/")) return "/wholesaler/";
  if (path.startsWith("/admin/")) return "/admin/";
  if (path === "/notifications") return "/home/";
  if (path === "/terms-privacy") return "/profile/";
  if (path === "/suggest") return "/home/";
  if (path === "/faq") return "/";
  if (path === "/home" || path === "/profile" || path === "/savings") return "/";
  return "/";
}

export function BackButton() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const t = useTranslations("shared");

  function goBack() {
    const hasSameOriginReferrer = document.referrer
      && new URL(document.referrer).origin === window.location.origin;
    if (hasSameOriginReferrer && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(getFallbackHref(pathname));
  }

  return (
    <div className="app-back-button-slot">
      <button className="button secondary small app-back-button group" type="button" onClick={goBack}>
        <ArrowLeft
          size={18}
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:-translate-x-1"
        />
        {t("back")}
      </button>
    </div>
  );
}
