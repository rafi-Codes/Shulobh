"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { AuthFrame } from "@/components/auth/AuthPages";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { useDemoStore } from "@/store/demo-store";

export function AdminSignInPage() {
  const t = useTranslations("adminPortal");
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<"userIdRequired" | "passwordRequired" | "">("");

  function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId.trim()) {
      setError("userIdRequired");
      return;
    }
    if (!password.trim()) {
      setError("passwordRequired");
      return;
    }

    const state = useDemoStore.getState();
    state.setRole("admin");
    state.setSignedIn(true);
    state.setAdminAuthenticated(true);
    router.replace("/admin/");
  }

  return (
    <AuthFrame className="admin-auth-frame">
      <section className="card admin-auth-card">
        <p className="eyebrow admin-auth-eyebrow"><ShieldCheck size={17} aria-hidden="true" />{t("signInEyebrow")}</p>
        <h1>{t("signInTitle")}</h1>
        <p className="muted">{t("signInDescription")}</p>
        <form className="admin-auth-form" onSubmit={signIn} noValidate>
          <FloatingInput
            label={t("userIdLabel")}
            name="username"
            type="text"
            autoComplete="username"
            required
            value={userId}
            onChange={(event) => {
              setUserId(event.currentTarget.value);
              setError("");
            }}
          />
          <FloatingInput
            label={t("passwordLabel")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.currentTarget.value);
              setError("");
            }}
          />
          <p className="demo-note">{t("demoCredentialsNote")}</p>
          {error && <p className="form-error" role="alert">{t(error)}</p>}
          <button className="button full" type="submit">{t("signInAction")}</button>
        </form>
      </section>
    </AuthFrame>
  );
}

export function AdminRouteGate({
  children,
  isEntry = false,
}: {
  children: ReactNode;
  isEntry?: boolean;
}) {
  const t = useTranslations("adminPortal");
  const router = useRouter();
  const authenticated = useDemoStore((state) => state.adminAuthenticated);

  useEffect(() => {
    if (!authenticated && !isEntry) router.replace("/admin/");
  }, [authenticated, isEntry, router]);

  if (authenticated) return children;
  if (isEntry) return <AdminSignInPage />;
  return <p className="admin-route-pending" role="status">{t("redirecting")}</p>;
}
