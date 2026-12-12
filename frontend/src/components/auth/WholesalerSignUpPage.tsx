"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { FaCircleCheck, FaPhone } from "react-icons/fa6";
import { z } from "zod";
import { AuthFrame } from "@/components/auth/AuthPages";
import { AnimatedMapPicker, type MapPoint } from "@/components/shared/AnimatedMapPicker";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { OtpInput } from "@/components/shared/InputComponents";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { StepIndicator, type StepIndicatorStep } from "@/components/shared/StepIndicator";
import { formatNumber } from "@/lib/formatters";
import { demoAreas, type DemoAreaId } from "@/mock/demo-scenario";
import { useDemoStore } from "@/store/demo-store";
import Alert3 from "@/components/ui/alerts-03";
import { WholesalerLineDrawing } from "@/components/shared/WholesalerLineDrawing";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { apiRequest } from "@/lib/api/client";
import { env } from "@/lib/env";
import { useSessionStore } from "@/store/session.store";

const emailSchema = z.string().trim().email();
const isValidBangladeshPhone = (value: string) => /^(?:01\d{9}|\+?8801\d{9})$/.test(value);

type SignupErrorKey =
  | "signupBusinessNameRequired"
  | "signupContactNameRequired"
  | "signupEmailInvalid"
  | "signupPhoneInvalid"
  | "signupShopNumberRequired"
  | "signupAddressRequired"
  | "signupAreaRequired"
  | "signupOtpSendFailed"
  | "signupOtpInvalid";

export function WholesalerSignUpPage() {
  const t = useTranslations("wholesaler");
  const authT = useTranslations("auth");
  const buyerT = useTranslations("buyer");
  const sharedT = useTranslations("shared");
  const consentT = useTranslations();
  const privacyConsent = usePrivacyConsent(consentT("privacyPurposeAccountCreation"));
  const locale = useDemoStore((state) => state.locale);
  const updateProfile = useDemoStore((state) => state.updateWholesalerProfile);
  const setVerified = useDemoStore((state) => state.setWholesalerVerified);
  const setRole = useDemoStore((state) => state.setRole);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const setSession = useSessionStore((state) => state.setSession);
  const [step, setStep] = useState(1);
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shopNumber, setShopNumber] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [areaId, setAreaId] = useState<DemoAreaId | "">("");
  const [serviceMapPoint, setServiceMapPoint] = useState<MapPoint | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<SignupErrorKey | "">("");
  const currentStepIndex = step - 1;
  const otpHelp = env.NEXT_PUBLIC_OTP_CHANNEL === "rapidapi"
    ? t("signupOtpRapidAPIHelp")
    : t("signupOtpHelp");
  const steps: readonly StepIndicatorStep[] = [
    { id: "details", label: t("signupStepDetails"), icon: Building2 },
    { id: "verify", label: t("signupStepVerify"), icon: FaPhone },
    { id: "ready", label: t("signupStepComplete"), icon: FaCircleCheck },
  ];
  const areaOptions: readonly SearchableAreaOption[] = demoAreas.map((area) => ({
    id: area.id,
    label: t(area.id === "mirpur-10" ? "mirpur10" : "mohammadpur"),
  }));
  const areaName = areaId === "mirpur-10"
    ? t("mirpur10")
    : areaId === "mohammadpur"
      ? t("mohammadpur")
      : t("serviceAreaLabel");
  function chooseArea(value: string) {
    if (value !== "mirpur-10" && value !== "mohammadpur") {
      throw new RangeError(`Unsupported wholesaler service area: ${value}`);
    }
    setAreaId(value);
    if (serviceMapPoint) setStreetAddress("");
    setServiceMapPoint(null);
    setError("");
  }

  function selectMapPoint(point: MapPoint) {
    setServiceMapPoint(point);
    setStreetAddress(t("serviceMapAddress", { area: areaName }));
    setError("");
  }

  function continueToVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacyConsent.requireConsent()) return;
    if (businessName.trim().length < 2) {
      setError("signupBusinessNameRequired");
      return;
    }
    if (contactName.trim().length < 2) {
      setError("signupContactNameRequired");
      return;
    }
    if (!emailSchema.safeParse(email).success) {
      setError("signupEmailInvalid");
      return;
    }
    const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");
    if (!isValidBangladeshPhone(normalizedPhone)) {
      setError("signupPhoneInvalid");
      return;
    }
    if (!shopNumber.trim()) {
      setError("signupShopNumberRequired");
      return;
    }
    if (!streetAddress.trim()) {
      setError("signupAddressRequired");
      return;
    }
    if (!areaId) {
      setError("signupAreaRequired");
      return;
    }
    setError("");
    setCode("");
    void apiRequest("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ phone: normalizedPhone }),
    }).then(() => setStep(2)).catch(() => setError("signupOtpSendFailed"));
  }

  function submitApplication() {
    if (!privacyConsent.requireConsent()) return;
    if (!areaId) {
      setError("signupAreaRequired");
      setStep(1);
      return;
    }

    const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");
    const normalizedEmail = emailSchema.parse(email);
    void apiRequest<{
      access_token: string;
      role: "wholesaler";
    }>("/auth/wholesaler/signup", {
      method: "POST",
      body: JSON.stringify({
        phone: normalizedPhone,
        otp: code,
        name: contactName.trim(),
        email: normalizedEmail,
        business_name: businessName.trim(),
        shop_number: shopNumber.trim(),
        address: streetAddress.trim(),
        area_id: areaId === "mirpur-10" ? 1 : 2,
        map_x: serviceMapPoint?.x,
        map_y: serviceMapPoint?.y,
      }),
    }).then((response) => {
      setSession(response.access_token, "wholesaler");
      updateProfile({
        businessName: businessName.trim(),
        contactName: contactName.trim(),
        phone: normalizedPhone,
        email: normalizedEmail,
        shopNumber: shopNumber.trim(),
        streetAddress: streetAddress.trim(),
        areaId,
        serviceMapPoint,
      });
      setVerified(false);
      setRole("wholesaler");
      setSignedIn(true);
      setError("");
      setStep(3);
    }).catch(() => setError("signupOtpInvalid"));
  }

  return (
    <AuthFrame>
      {step < 3 && (
        <div className="signup-progress">
          <p className="eyebrow signup-progress-label">
            {t("signupProgress", { step: formatNumber(step, locale) })}
          </p>
          <div className="signup-step-indicator">
            <StepIndicator
              ariaLabel={t("signupStepsAriaLabel")}
              currentIndex={currentStepIndex}
              steps={steps}
              stateLabels={{
                completed: sharedT("state.completed"),
                current: sharedT("state.current"),
                upcoming: sharedT("state.upcoming"),
              }}
              onStepChange={(index) => {
                if (index < currentStepIndex) {
                  setStep(index + 1);
                  setCode("");
                  setError("");
                }
              }}
            />
          </div>
        </div>
      )}

      <section className="card signup-form-card wholesaler-signup-card">
        {step === 3 ? (
          <div className="wholesaler-signup-success" role="status">
            <CheckCircle2 size={42} aria-hidden="true" />
            <h1>{t("signupCompleteTitle")}</h1>
            <p className="muted">{t("signupCompleteDescription")}</p>
            <Link className="button full" href="/wholesaler/profile/#wholesaler-verification">
              {t("signupContinueToVerification")} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        ) : step === 1 ? (
          <>
            <div className="wholesaler-signup-heading">
              <p className="eyebrow">{t("signupDemoLabel")}</p>
              <WholesalerLineDrawing />
              <h1>{t("signupTitle")}</h1>
              <p className="muted">{t("signupDescription")}</p>
            </div>
            <form className="wholesaler-signup-form" onSubmit={continueToVerification} noValidate>
              <FloatingInput
                label={t("businessNameLabel")}
                name="organization"
                autoComplete="organization"
                maxLength={100}
                required
                value={businessName}
                onChange={(event) => { setBusinessName(event.currentTarget.value); setError(""); }}
              />
              <FloatingInput
                label={t("contactPerson")}
                name="name"
                autoComplete="name"
                maxLength={80}
                required
                value={contactName}
                onChange={(event) => { setContactName(event.currentTarget.value); setError(""); }}
              />
              <FloatingInput
                label={t("emailAddress")}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={120}
                required
                value={email}
                onChange={(event) => { setEmail(event.currentTarget.value); setError(""); }}
              />
              <FloatingInput
                label={t("phoneNumber")}
                name="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                required
                value={phone}
                onChange={(event) => { setPhone(event.currentTarget.value); setError(""); }}
              />
              <FloatingInput
                label={t("shopNumberLabel")}
                name="shopNumber"
                maxLength={80}
                required
                value={shopNumber}
                onChange={(event) => { setShopNumber(event.currentTarget.value); setError(""); }}
              />
              <FloatingInput
                label={t("streetAddressLabel")}
                name="streetAddress"
                autoComplete="street-address"
                maxLength={160}
                required
                value={streetAddress}
                onChange={(event) => { setStreetAddress(event.currentTarget.value); setError(""); }}
              />
              <div className="wholesaler-signup-area-field">
                <SearchableAreaDropdown
                  ariaLabel={t("serviceAreaLabel")}
                  options={areaOptions}
                  value={areaId}
                  placeholder={t("serviceAreaLabel")}
                  searchPlaceholder={authT("signupAreaSearch")}
                  noResultsLabel={authT("signupAreaNoResults")}
                  onValueChange={chooseArea}
                />
              </div>
              <AnimatedMapPicker
                area={areaName}
                point={serviceMapPoint}
                help={t("serviceMapHelp")}
                openLabel={buyerT("profileMapOpen")}
                closeLabel={buyerT("profileMapClose")}
                canvasLabel={t("serviceMapCanvasLabel", { area: "{area}" })}
                selectedLabel={t("serviceMapSelected")}
                disabled={!areaId}
                onSelect={selectMapPoint}
              />
              <div className="card advisory wholesaler-signup-verification-note">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>{t("signupVerificationNote")}</span>
              </div>
              {privacyConsent.field}
              {error && (
                <Alert3
                  title={t("signupValidationTitle")}
                  description={t(error)}
                  kind="error"
                  onDismiss={() => setError("")}
                />
              )}
              <button className="button full" type="submit">
                {t("signupContinueToVerify")} <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="wholesaler-signup-heading">
              <p className="eyebrow">{t("signupDemoLabel")}</p>
              <h1>{t("signupVerifyTitle")}</h1>
              <p className="muted">{t("signupVerifyDescription", { phone })}</p>
            </div>
            <div className="wholesaler-signup-summary">
              <strong>{businessName.trim()}</strong>
              <span>{contactName.trim()} · {areaName}</span>
              <span>{email.trim()}</span>
            </div>
            <section className="wholesaler-signup-otp" aria-label={t("signupOtpSectionLabel")}>
              <OtpInput label={t("signupOtpLabel")} value={code} onChange={(value) => { setCode(value); setError(""); }} />
              <p className="signup-demo-code">{otpHelp}</p>
            </section>
            {privacyConsent.field}
            {error && (
              <Alert3
                title={t("signupValidationTitle")}
                description={t(error)}
                kind="error"
                onDismiss={() => setError("")}
              />
            )}
            <div className="rider-auth-actions">
              <button className="button secondary" type="button" onClick={() => { setStep(1); setCode(""); setError(""); }}>
                {t("signupEditDetails")}
              </button>
              <button className="button" type="button" onClick={submitApplication}>
                {t("signupVerifyButton")} <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </section>

      {step < 3 && (
        <p className="auth-entry-card wholesaler-signup-login-link">
          <Building2 size={18} aria-hidden="true" />
          <span>{t("signupAlreadyAccount")} <Link href="/login/">{t("signupSignInLink")}</Link></span>
        </p>
      )}
    </AuthFrame>
  );
}
