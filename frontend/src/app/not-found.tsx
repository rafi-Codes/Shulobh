"use client";

import { useTranslations } from "next-intl";
import ErrorOne from "@/components/ui/error-one";

export default function NotFound() {
  const t = useTranslations();

  return (
    <ErrorOne
      code="404"
      title={t("errorOneTitle")}
      description={t("errorOneDescription")}
      action={{
        label: t("errorOneAction"),
        href: "/",
      }}
    />
  );
}
