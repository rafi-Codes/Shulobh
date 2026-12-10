"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/shared/AppShell";
import { NotificationFeed } from "@/components/shared/NotificationCenter";
import { PageHeading } from "@/components/shared/PageHeading";
import { useDemoStore } from "@/store/demo-store";

export function NotificationsPage() {
  const t = useTranslations("notifications");
  const signedIn = useDemoStore((state) => state.signedIn);

  return (
    <AppShell mobile>
      <PageHeading title={t("title")} />
      {signedIn ? (
        <NotificationFeed page />
      ) : (
        <section className="notification-empty card">
          <Bell size={24} aria-hidden="true" />
          <p>{t("signInPrompt")}</p>
          <Link className="button small" href="/login/">{t("signInAction")}</Link>
        </section>
      )}
    </AppShell>
  );
}
