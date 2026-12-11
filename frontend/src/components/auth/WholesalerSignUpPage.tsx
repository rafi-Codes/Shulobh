"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Building2, Check, CheckCircle2, Eye, EyeOff, ShieldCheck, X } from "lucide-react";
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
  | "signupPasswordRequirements"
  | "signupPasswordsMismatch"
  | "signupOtpInvalid";

export function WholesalerSignUpPage() {
  const t = useTranslations("wholesaler");
  const authT = useTranslations("auth");
  const buyerT = useTranslations("buyer");
  const sharedT = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  const updateProfile = useDemoStore((state) => state.updateWholesalerProfile);
  const setVerified = useDemoStore((state) => state.setWholesalerVerified);
  const setRole = useDemoStore((state) => state.setRole);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const [step, setStep] = useState(1);
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shopNumber, setShopNumber] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [areaId, setAreaId] = useState<DemoAreaId | "">("");
  const [serviceMapPoint, setServiceMapPoint] = useState<MapPoint | null>(null);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<SignupErrorKey | "">("");
  const currentStepIndex = step - 1;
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
  const passwordRequirements = [
    { id: "length", label: t("signupPasswordRequirementLength"), met: password.length >= 8 },
    { id: "uppercase", label: t("signupPasswordRequirementUppercase"), met: /[A-Z]/.test(password) },
    { id: "lowercase", label: t("signupPasswordRequirementLowercase"), met: /[a-z]/.test(password) },
    { id: "number", label: t("signupPasswordRequirementNumber"), met: /[0-9]/.test(password) },
    {
      id: "special",
      label: t("signupPasswordRequirementSpecial"),
      met: Array.from(password).some((character) => {
        const code = character.charCodeAt(0);
        return code >= 33 && code <= 126 && !/[A-Za-z0-9]/.test(character);
      }),
    },
  ] as const;
  const passwordStrength = passwordRequirements.filter(({ met }) => met).length;
  const passwordStrengthLabel = passwordStrength <= 1
    ? t("signupPasswordStrengthWeak")
    : passwordStrength === 2
      ? t("signupPasswordStrengthFair")
      : passwordStrength === 3
        ? t("signupPasswordStrengthGood")
        : passwordStrength === 4
          ? t("signupPasswordStrengthStrong")
          : t("signupPasswordStrengthVeryStrong");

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
    if (passwordRequirements.some(({ met }) => !met)) {
      setError("signupPasswordRequirements");
      return;
    }
    if (password !== passwordConfirmation) {
      setError("signupPasswordsMismatch");
      return;
    }

    setError("");
    setCode("");
    setStep(2);
  }

  function submitApplication() {
    if (code !== "123456") {
      setError("signupOtpInvalid");
      return;
    }
    if (!areaId) {
      setError("signupAreaRequired");
      setStep(1);
      return;
    }

    const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");
    const normalizedEmail = emailSchema.parse(email);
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
    setPassword("");
    setPasswordConfirmation("");
    setError("");
    setStep(3);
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
              <div className="wholesaler-password-input">
                <FloatingInput
                  label={t("signupPassword")}
                  id="wholesaler-signup-password"
                  name="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  aria-invalid={error === "signupPasswordRequirements"}
                  aria-describedby={password ? "wholesaler-password-feedback" : undefined}
                  onChange={(event) => { setPassword(event.currentTarget.value); setError(""); }}
                />
                <button
                  className="wholesaler-password-visibility"
                  type="button"
                  aria-label={t(showPassword ? "signupHidePassword" : "signupShowPassword")}
                  aria-pressed={showPassword}
                  aria-controls="wholesaler-signup-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword
                    ? <EyeOff size={18} aria-hidden="true" />
                    : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {password && (
                <div className="wholesaler-password-feedback" id="wholesaler-password-feedback">
                  <div className="wholesaler-password-strength-heading">
                    <span>{t("signupPasswordStrengthLabel")}</span>
                    <strong>{passwordStrengthLabel}</strong>
                  </div>
                  <div
                    className="wholesaler-password-strength-meter"
                    role="meter"
                    aria-label={t("signupPasswordStrengthLabel")}
                    aria-valuemin={0}
                    aria-valuemax={5}
                    aria-valuenow={passwordStrength}
                    aria-valuetext={passwordStrengthLabel}
                  >
                    <span
                      className="wholesaler-password-strength-fill"
                      data-strength={passwordStrength}
                      style={{ width: `${Math.max(passwordStrength, 1) * 20}%` }}
                    />
                  </div>
                  <ul className="wholesaler-password-requirements" aria-label={t("signupPasswordRequirementsLabel")}>
                    {passwordRequirements.map(({ id, label, met }) => (
                      <li key={id} data-met={met}>
                        {met
                          ? <Check size={15} aria-hidden="true" />
                          : <X size={15} aria-hidden="true" />}
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <FloatingInput
                label={t("signupConfirmPassword")}
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={passwordConfirmation}
                onChange={(event) => { setPasswordConfirmation(event.currentTarget.value); setError(""); }}
              />
              <p className="wholesaler-signup-demo-note muted">{t("signupPasswordNote")}</p>
              <div className="card advisory wholesaler-signup-verification-note">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>{t("signupVerificationNote")}</span>
              </div>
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
              <p className="signup-demo-code">{t("signupOtpHelp")}</p>
            </section>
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
