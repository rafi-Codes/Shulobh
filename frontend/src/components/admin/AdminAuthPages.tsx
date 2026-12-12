"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { AuthFrame } from "@/components/auth/AuthPages";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { useDemoStore } from "@/store/demo-store";
import { apiRequest, ApiError } from "@/lib/api/client";
import { useSessionStore } from "@/store/session.store";
import { PrivacyConsentForm } from "@/components/shared/PrivacyConsent";

export function AdminSignInPage() {
  const t = useTranslations("adminPortal");
  const consentT = useTranslations();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<
    "emailRequired" | "passwordRequired" | "invalidCredentials" | "signInFailed" | ""
  >("");
  const setSession = useSessionStore((state) => state.setSession);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setError("emailRequired");
      return;
    }
    if (!password.trim()) {
      setError("passwordRequired");
      return;
    }

    try {
      const response = await apiRequest<{
        access_token: string;
        role: "admin";
      }>("/auth/password/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      setSession(response.access_token, "admin");
      const state = useDemoStore.getState();
      state.setRole("admin");
      state.setSignedIn(true);
      state.setAdminAuthenticated(true);
      router.replace("/admin/");
    } catch (error) {
      setError(
        error instanceof ApiError && error.code === "INVALID_CREDENTIALS"
          ? "invalidCredentials"
          : "signInFailed",
      );
    }
  }

  return (
    <AuthFrame className="admin-auth-frame">
      <section className="card admin-auth-card">
        <p className="eyebrow admin-auth-eyebrow"><ShieldCheck size={17} aria-hidden="true" />{t("signInEyebrow")}</p>
        <h1>{t("signInTitle")}</h1>
        <p className="muted">{t("signInDescription")}</p>
        <p className="muted">{t("demoCredentialsNote")}</p>
        <PrivacyConsentForm
          className="admin-auth-form"
          purpose={consentT("privacyPurposeAccountAccess")}
          onSubmit={signIn}
          noValidate
        >
          <FloatingInput
            label={t("emailLabel")}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.currentTarget.value);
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
          {error && <p className="form-error" role="alert">{t(error)}</p>}
          <button className="button full" type="submit">{t("signInAction")}</button>
        </PrivacyConsentForm>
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
  const sessionRole = useSessionStore((state) => state.role);
  const authorized = authenticated && sessionRole === "admin";

  useEffect(() => {
    if (!authorized && !isEntry) router.replace("/admin/");
  }, [authorized, isEntry, router]);

  if (authorized) return children;
  if (isEntry) return <AdminSignInPage />;
  return <p className="admin-route-pending" role="status">{t("redirecting")}</p>;
}
