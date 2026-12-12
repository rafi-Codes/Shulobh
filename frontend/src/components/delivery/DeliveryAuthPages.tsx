"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { FaHouseUser, FaPhone } from "react-icons/fa6";
import { AuthFrame } from "@/components/auth/AuthPages";
import { AccountLineDrawing } from "@/components/shared/AccountLineDrawing";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { OtpInput } from "@/components/shared/InputComponents";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { StepIndicator, type StepIndicatorStep } from "@/components/shared/StepIndicator";
import { formatNumber } from "@/lib/formatters";
import { demoAreas, type DemoAreaId } from "@/mock/demo-scenario";
import { useDemoStore } from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { apiRequest } from "@/lib/api/client";
import { env } from "@/lib/env";
import { useSessionStore } from "@/store/session.store";

const isValidBangladeshPhone = (value: string) =>
  /^(?:01\d{9}|\+?8801\d{9})$/.test(value.trim().replace(/[\s()-]/g, ""));

export function DeliverySignInPage() {
  const t = useTranslations("rider");
  const consentT = useTranslations();
  const privacyConsent = usePrivacyConsent(consentT("privacyPurposeAccountAccess"));
  const router = useRouter();
  const otpNotice = env.NEXT_PUBLIC_OTP_CHANNEL === "rapidapi"
    ? t("rapidapiOtpNotice")
    : t("demoOtpNotice");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const [error, setError] = useState("");

  function requestCode() {
    if (!privacyConsent.requireConsent()) return;
    if (!isValidBangladeshPhone(phone)) {
      setError(t("phoneInvalid"));
      return;
    }
    setError("");
    setCode("");
    void apiRequest("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ phone: phone.trim().replace(/[\s()-]/g, "") }),
    }).then(() => setCodeRequested(true)).catch(() => setError(t("otpSendFailed")));
  }

  function verifyCode() {
    if (!privacyConsent.requireConsent()) return;
    void apiRequest<{ access_token: string; role: "delivery_staff" }>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({
        phone: phone.trim().replace(/[\s()-]/g, ""),
        otp: code,
        role: "delivery_staff",
      }),
    }).then((response) => {
      useSessionStore.getState().setSession(response.access_token, "delivery_staff");
      const state = useDemoStore.getState();
      state.setRole("delivery");
      state.setSignedIn(true);
      router.push("/delivery/profile/");
    }).catch(() => setError(t("otpInvalid")));
  }

  return (
    <AuthFrame className="rider-auth-frame">
      <section className="card rider-auth-card">
        <p className="eyebrow rider-auth-eyebrow"><Truck size={16} aria-hidden="true" />{t("demoLabel")}</p>
        <h1>{t("signInTitle")}</h1>
        <p className="muted">{t("signInDescription")}</p>
        <label className="field rider-signin-phone-field">
          <span>{t("phoneLabel")}</span>
          <div className="rider-signin-phone-row">
            <span className="rider-signin-country-code">+880</span>
            <input
              className="input rider-signin-phone-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t("phonePlaceholder")}
              value={phone}
              onChange={(event) => {
                setPhone(event.currentTarget.value);
                setError("");
              }}
            />
          </div>
        </label>
        {privacyConsent.field}
        <button className="button full rider-signin-submit" type="button" onClick={requestCode}>
          {codeRequested ? t("resendCode") : t("requestCode")}
        </button>
        {codeRequested && (
          <div className="rider-auth-otp">
            <p className="pill" role="status">{otpNotice}</p>
            <OtpInput label={t("otpLabel")} value={code} onChange={(value) => { setCode(value); setError(""); }} />
            <button className="button full" type="button" onClick={verifyCode}>
              {t("verifySignIn")} <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="rider-auth-switch">
          {t("noRiderAccount")} <Link href="/delivery/sign-up/">{t("signUpLink")}</Link>
        </p>
      </section>
    </AuthFrame>
  );
}

export function DeliverySignUpPage() {
  const t = useTranslations("rider");
  const sharedT = useTranslations("shared");
  const consentT = useTranslations();
  const privacyConsent = usePrivacyConsent(consentT("privacyPurposeAccountCreation"));
  const otpNotice = env.NEXT_PUBLIC_OTP_CHANNEL === "rapidapi"
    ? t("rapidapiOtpNotice")
    : t("demoOtpNotice");
  const [step, setStep] = useState<"details" | "otp" | "submitted">("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [areaId, setAreaId] = useState<DemoAreaId | "">("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const state = useDemoStore();
  const locale = useDemoStore((current) => current.locale);
  const currentStepIndex = step === "otp" ? 1 : 0;
  const signupSteps: readonly StepIndicatorStep[] = [
    { id: "details", label: t("signupStepDetails"), icon: FaHouseUser },
    { id: "verify", label: t("signupStepVerify"), icon: FaPhone },
  ];
  const areaOptions: readonly SearchableAreaOption[] = demoAreas.map((area) => ({
    id: area.id,
    label: t(area.id === "mirpur-10" ? "areaMirpur" : "areaMohammadpur"),
  }));

  function continueToVerification() {
    if (!privacyConsent.requireConsent()) return;
    if (!name.trim()) {
      setError(t("nameRequired"));
      return;
    }
    if (!isValidBangladeshPhone(phone)) {
      setError(t("phoneInvalid"));
      return;
    }
    if (!areaId) {
      setError(t("areaRequired"));
      return;
    }
    setError("");
    void apiRequest("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ phone: phone.trim().replace(/[\s()-]/g, "") }),
    }).then(() => setStep("otp")).catch(() => setError(t("otpSendFailed")));
  }

  function submitApplication() {
    if (!privacyConsent.requireConsent()) return;
    if (!areaId) {
      setError(t("areaRequired"));
      return;
    }
    void apiRequest<{ access_token: string; role: "delivery_staff" }>("/auth/delivery/signup", {
      method: "POST",
      body: JSON.stringify({
        phone: phone.trim().replace(/[\s()-]/g, ""),
        otp: code,
        name: name.trim(),
        area_id: areaId === "mirpur-10" ? 1 : 2,
      }),
    }).then((response) => {
      useSessionStore.getState().setSession(response.access_token, "delivery_staff");
      state.updateDeliveryRiderProfile({
        name: name.trim(),
        phone: phone.trim(),
        areaId,
        verificationStatus: "pending",
        avatarDataUrl: null,
      });
      state.setRole("delivery");
      state.setSignedIn(true);
      setError("");
      setStep("submitted");
    }).catch(() => setError(t("otpInvalid")));
  }

  const areaLabel = areaId === "mirpur-10"
    ? t("areaMirpur")
    : areaId === "mohammadpur"
      ? t("areaMohammadpur")
      : t("areaPlaceholder");

  return (
    <AuthFrame className="rider-auth-frame">
      {step !== "submitted" && (
        <div className="signup-progress">
          <p className="eyebrow signup-progress-label">
            {t("signupProgress", { step: formatNumber(currentStepIndex + 1, locale) })}
          </p>
          <div className="signup-step-indicator">
            <StepIndicator
              ariaLabel={t("signupStepsAriaLabel")}
              currentIndex={currentStepIndex}
              steps={signupSteps}
              stateLabels={{
                completed: sharedT("state.completed"),
                current: sharedT("state.current"),
                upcoming: sharedT("state.upcoming"),
              }}
              onStepChange={(index) => {
                if (index < currentStepIndex) {
                  setStep("details");
                  setCode("");
                  setError("");
                  privacyConsent.reset();
                }
              }}
            />
          </div>
        </div>
      )}
      <section className="card rider-auth-card">
        {step === "submitted" ? (
          <div className="rider-application-success" role="status">
            <CheckCircle2 size={42} aria-hidden="true" />
            <h1>{t("applicationSubmittedTitle")}</h1>
            <p className="muted">{t("applicationSubmittedDescription")}</p>
            <div className="card advisory rider-verification-note">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>{t("verificationReviewNote")}</span>
            </div>
            <Link className="button full" href="/delivery/profile/">{t("viewRiderProfile")} <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        ) : (
          <>
            {step === "otp" && (
              <>
                <h1>{t("verifyPhoneTitle")}</h1>
                <p className="muted">{t("verifyPhoneDescription", { phone })}</p>
              </>
            )}
            {step === "details" ? (
              <>
                <div className="account-signup-heading">
                  <AccountLineDrawing role="rider" />
                  <h1>{t("signUpTitle")}</h1>
                  <p className="muted">{t("signUpDescription")}</p>
                </div>
                <FloatingInput
                  label={t("nameLabel")}
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(event) => { setName(event.currentTarget.value); setError(""); }}
                />
                <FloatingInput
                  label={t("phoneLabel")}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => { setPhone(event.currentTarget.value); setError(""); }}
                />
                <div className="rider-auth-area-field">
                  <SearchableAreaDropdown
                    ariaLabel={t("areaLabel")}
                    options={areaOptions}
                    value={areaId}
                    placeholder={t("areaPlaceholder")}
                    searchPlaceholder={t("areaSearch")}
                    noResultsLabel={t("areaNoResults")}
                    onValueChange={(value) => {
                      if (value !== "mirpur-10" && value !== "mohammadpur") {
                        throw new RangeError(`Unsupported rider service area: ${value}`);
                      }
                      setAreaId(value);
                      setError("");
                    }}
                  />
                </div>
                <div className="card advisory rider-verification-note">
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>{t("verificationReviewNote")}</span>
                </div>
                {privacyConsent.field}
                <button className="button full" type="button" onClick={continueToVerification}>
                  {t("continueToVerification")} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <p className="rider-signup-summary"><strong>{name.trim()}</strong><span>{phone} · {areaLabel}</span></p>
                <p className="pill" role="status">{otpNotice}</p>
                <OtpInput label={t("otpLabel")} value={code} onChange={(value) => { setCode(value); setError(""); }} />
                {privacyConsent.field}
                <div className="rider-auth-actions">
                  <button className="button secondary" type="button" onClick={() => { setStep("details"); setCode(""); setError(""); privacyConsent.reset(); }}>
                    {t("editDetails")}
                  </button>
                  <button className="button" type="button" onClick={submitApplication}>
                    {t("submitApplication")} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <p className="rider-auth-switch">
              {t("alreadyRider")} <Link href="/delivery/sign-in/">{t("signInLink")}</Link>
            </p>
          </>
        )}
      </section>
    </AuthFrame>
  );
}
