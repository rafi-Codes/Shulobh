"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { z } from "zod";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Home, LoaderCircle, Mail, Store, Truck, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { FaCircleCheck, FaHouseUser, FaPhone } from "react-icons/fa6";
import { AnimatedMapPicker, type MapPoint } from "@/components/shared/AnimatedMapPicker";
import { AccountLineDrawing } from "@/components/shared/AccountLineDrawing";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { OtpInput } from "@/components/shared/InputComponents";
import { Logo } from "@/components/shared/Logo";
import { QuickOptionPicker, type QuickOption } from "@/components/shared/QuickOptionPicker";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { StepIndicator, type StepIndicatorStep } from "@/components/shared/StepIndicator";
import { ThemeControls } from "@/components/shared/ThemeControls";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { usePrivacyConsent, PrivacyConsentForm } from "@/components/shared/PrivacyConsent";
import { formatNumber } from "@/lib/formatters";
import { demoAreas } from "@/mock/demo-scenario";
import { useDemoStore } from "@/store/demo-store";
import Alert3 from "@/components/ui/alerts-03";
import { apiRequest, ApiError } from "@/lib/api/client";
import { useSessionStore } from "@/store/session.store";
import { env } from "@/lib/env";

const wholesalerEmailSchema = z.string().trim().email("Enter a valid email address.");

export function AuthFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  const t = useTranslations("auth");

  return (
    <>
      <main className={`mobile-wrap${className ? ` ${className}` : ""}`} style={{ paddingTop: 16 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <Link href="/" aria-label={t("authBackToShulobh")}><ArrowLeft /></Link>
          <ThemeControls />
        </div>
        <div className="auth-brand">
          <Logo size={150} stacked className="auth-logo" alt={t("authLogoAlt")} />
        </div>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

export function LoginPage() {
  const t = useTranslations("auth");
  const sharedT = useTranslations();
  const otpConsent = usePrivacyConsent(sharedT("privacyPurposeAccountAccess"));
  const passwordConsent = usePrivacyConsent(sharedT("privacyPurposeAccountAccess"));
  const riderT = useTranslations("rider");
  const wholesalerT = useTranslations("wholesaler");
  const locale = useDemoStore((state) => state.locale);
  const router = useRouter();
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const setDemoRole = useDemoStore((state) => state.setRole);
  const setSession = useSessionStore((state) => state.setSession);
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const codeInputs = useRef<Array<HTMLInputElement | null>>([]);
  const [passwordMode, setPasswordMode] = useState(false);
  const [notice, setNotice] = useState<
    "loginInvalidCode" | "loginOtpSendFailed" | "loginOtpResent" | "loginPhoneInvalid" | ""
  >("");
  const [wholesalerEmail, setWholesalerEmail] = useState("");
  const [wholesalerPassword, setWholesalerPassword] = useState("");
  const [wholesalerLoginError, setWholesalerLoginError] = useState<"loginEmailInvalid" | "loginPasswordRequired" | "">("");
  const otpDeliveryNotice = env.NEXT_PUBLIC_OTP_CHANNEL === "rapidapi"
    ? t("loginOtpRapidAPINotice")
    : t("loginOtpDemoNotice");

  async function signIn() {
    if (!otpConsent.requireConsent()) return;
    if (!otpSent) return;
    try {
      const response = await apiRequest<{
        access_token: string;
        role: "household" | "micro_entrepreneur";
      }>("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({
          phone: phone.trim().replace(/[\s()-]/g, ""),
          otp: code.join(""),
        }),
      });
      const sessionRole = response.role === "micro_entrepreneur"
        ? "entrepreneur"
        : "household";
      setSession(response.access_token, sessionRole);
      setDemoRole(sessionRole);
      setSignedIn(true);
      router.push("/home/");
    } catch {
      setNotice("loginInvalidCode");
    }
  }

  function fillCode(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(Array.from({ length: 6 }, (_, index) => digits[index] ?? ""));
    codeInputs.current[Math.min(digits.length, 5)]?.focus();
  }

  function updateCodeDigit(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length > 1) {
      fillCode(digits);
      return;
    }

    const next = [...code];
    next[index] = digits;
    setCode(next);
    if (digits && index < next.length - 1) codeInputs.current[index + 1]?.focus();
  }

  function handleCodeKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault();
      const next = [...code];
      next[index - 1] = "";
      setCode(next);
      codeInputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      codeInputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < code.length - 1) {
      event.preventDefault();
      codeInputs.current[index + 1]?.focus();
    }
  }

  function handleCodePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    event.preventDefault();
    fillCode(digits);
  }

  async function resendCode() {
    if (!otpConsent.requireConsent()) return;
    setCode(Array(6).fill(""));
    try {
      await apiRequest("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({
          phone: phone.trim().replace(/[\s()-]/g, ""),
        }),
      });
      setNotice("loginOtpResent");
      codeInputs.current[0]?.focus();
    } catch {
      setNotice("loginOtpSendFailed");
    }
  }

  function togglePasswordMode() {
    otpConsent.reset();
    passwordConsent.reset();
    setPasswordMode(!passwordMode);
    setOtpSent(false);
    setCode(Array(6).fill(""));
    setNotice("");
    setWholesalerEmail("");
    setWholesalerPassword("");
    setWholesalerLoginError("");
  }

  function openWholesalerPasswordMode() {
    otpConsent.reset();
    passwordConsent.reset();
    setPasswordMode(true);
    setOtpSent(false);
    setCode(Array(6).fill(""));
    setNotice("");
    setWholesalerEmail("");
    setWholesalerPassword("");
    setWholesalerLoginError("");
  }

  async function submitWholesalerSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = wholesalerEmailSchema.safeParse(wholesalerEmail);
    if (!email.success) {
      setWholesalerLoginError("loginEmailInvalid");
      return;
    }
    if (!wholesalerPassword.trim()) {
      setWholesalerLoginError("loginPasswordRequired");
      return;
    }
    if (!passwordConsent.requireConsent()) return;

    try {
      const response = await apiRequest<{
        access_token: string;
        role: "wholesaler" | "admin";
      }>("/auth/password/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.data,
          password: wholesalerPassword,
        }),
      });
      setSession(response.access_token, response.role);
      setDemoRole(response.role);
      setSignedIn(true);
      if (response.role === "admin") {
        router.push("/admin/");
      } else {
        router.push("/wholesaler/");
      }
    } catch (error) {
      setWholesalerLoginError(
        error instanceof ApiError ? "loginPasswordRequired" : "loginPasswordRequired",
      );
    }
  }

  return (
    <AuthFrame>
      <section className="card">
        <p className="eyebrow">{t("loginWelcomeBack")}</p>
        <h1 style={{ margin: "4px 0", fontSize: 24 }}>সম্মিলিত ক্রয়, সবার সাশ্রয়</h1>
        <p className="muted">{t("loginDemoDescription")}</p>
        {!passwordMode ? <>
          <label className="field">
            <span>{t("loginMobileNumber")}</span>
            <div className="row">
              <span className="pill">+880</span>
              <input className="input" placeholder={t("loginMobilePlaceholder")} value={phone} onChange={(event) => setPhone(event.target.value)} aria-label={t("loginMobileNumber")} />
            </div>
          </label>
          {otpConsent.field}
          <button className="button full" onClick={async () => {
            if (!otpConsent.requireConsent()) return;
            if (!phone) {
              setNotice("loginPhoneInvalid");
              return;
            }
            try {
              await apiRequest("/auth/otp/send", {
                method: "POST",
                body: JSON.stringify({
                  phone: phone.trim().replace(/[\s()-]/g, ""),
                }),
              });
              setOtpSent(true);
              setNotice("");
            } catch {
              setNotice("loginOtpSendFailed");
            }
          }}>
            {t("loginSendOtp")}
          </button>
          {otpSent && <>
            <p className="pill" style={{ marginTop: 14 }}>{otpDeliveryNotice}</p>
            <label className="field">
              <span>{t("loginCodeLabel")}</span>
              <div className="otp-inputs" role="group" aria-label={t("loginCodeGroupLabel")}>
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => { codeInputs.current[index] = element; }}
                    className="input otp-digit"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    autoFocus={index === 0}
                    maxLength={index === 0 ? 6 : 1}
                    aria-label={t("loginDigitLabel", {
                      digit: formatNumber(index + 1, locale),
                      total: formatNumber(code.length, locale),
                    })}
                    value={digit}
                    onChange={(event) => updateCodeDigit(index, event.target.value)}
                    onKeyDown={(event) => handleCodeKeyDown(index, event)}
                    onPaste={handleCodePaste}
                  />
                ))}
              </div>
            </label>
            <div className="otp-resend">
              <span>{t("loginDidNotReceiveCode")}</span>
              <button className="text-link" type="button" onClick={resendCode}>{t("loginResendCode")}</button>
            </div>
            <button className="button full" onClick={signIn}>{t("loginSignIn")}</button>
          </>}
        </> : (
          <form className="wholesaler-signin-form" onSubmit={submitWholesalerSignIn} noValidate>
            <FloatingInput
              label={t("loginEmail")}
              name="email"
              type="email"
              autoComplete="email"
              required
              value={wholesalerEmail}
              onChange={(event) => {
                setWholesalerEmail(event.currentTarget.value);
                setWholesalerLoginError("");
              }}
            />
            <FloatingInput
              label={t("loginPassword")}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={wholesalerPassword}
              onChange={(event) => {
                setWholesalerPassword(event.currentTarget.value);
                setWholesalerLoginError("");
              }}
            />
            <p className="wholesaler-signin-demo-note muted">{t("loginDemoCredentialsNote")}</p>
            {passwordConsent.field}
            {wholesalerLoginError && (
              <Alert3
                title={t("loginValidationTitle")}
                description={t(wholesalerLoginError)}
                kind="error"
                onDismiss={() => setWholesalerLoginError("")}
              />
            )}
            <Link className="text-link forgot-password-link" href="/wholesaler/forgot-password/">{t("loginForgotPassword")}</Link>
            <button className="button full" type="submit">
              {t("loginContinueToRole", { role: t("loginWholesaler") })}
            </button>
          </form>
        )}
        {notice && (
          <Alert3
            title={t(notice)}
            kind={notice === "loginOtpResent" ? "success" : "error"}
            onDismiss={() => setNotice("")}
          />
        )}
        {passwordMode ? (
          <button className="text-link" style={{ marginTop: 16, background: "none", border: 0, padding: "0 0 var(--underline-gap)" }} type="button" onClick={togglePasswordMode}>
            {t("loginUseHousehold")}
          </button>
        ) : (
          <p className="auth-entry-card">
            <Store size={18} aria-hidden="true" />
            <span>
              {t("loginWholesalerPrompt")}{" "}
              <button className="auth-entry-action" type="button" onClick={openWholesalerPasswordMode}>
                {t("loginWholesalerSignIn")}
              </button>
            </span>
          </p>
        )}
        {passwordMode ? (
          <p className="auth-entry-card">
            <Store size={18} aria-hidden="true" />
            <span>{wholesalerT("signUpEntryPrompt")} <Link href="/wholesaler/sign-up/">{wholesalerT("signUpEntryLink")}</Link></span>
          </p>
        ) : (
          <p className="auth-entry-card">
            <UserPlus size={18} aria-hidden="true" />
            <span>{t("loginNewToShulobh")} <Link href="/signup/">{t("loginCreateAccount")}</Link></span>
          </p>
        )}
        {!passwordMode && (
          <p className="auth-entry-card">
            <Truck size={18} aria-hidden="true" />
            <span>{riderT("authEntryPrompt")} <Link href="/delivery/sign-in/">{riderT("signInLink")}</Link></span>
          </p>
        )}
      </section>
    </AuthFrame>
  );
}

export function WholesalerForgotPasswordPage() {
  const consentT = useTranslations();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  async function requestReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = wholesalerEmailSchema.safeParse(email);
    if (!result.success) {
      setEmailError(result.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }

    setEmailError("");
    setLoading(true);
    try {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 1000));
      setSubmittedEmail(result.data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame>
      <section className="card forgot-password-card">
        {submittedEmail ? (
          <div className="forgot-password-success" role="status">
            <CheckCircle2 size={48} aria-hidden="true" />
            <h1>Check your email</h1>
            <p>The reset request for <strong>{submittedEmail}</strong> was not sent to an email provider. This prototype does not send reset emails.</p>
            <Link className="button secondary full forgot-back-link" href="/login/"><ArrowLeft size={18} aria-hidden="true" /> Back to login</Link>
          </div>
        ) : (
          <>
            <p className="eyebrow">Wholesaler account</p>
            <h1>Forgot password?</h1>
            <p className="muted">Enter the email linked to your wholesaler account. This prototype does not send reset emails.</p>
            <PrivacyConsentForm
              purpose={consentT("privacyPurposeAccountAccess")}
              onSubmit={requestReset}
              noValidate
            >
              <label className="field">
                <span>Email address</span>
                <div className="forgot-email-field">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    className="input"
                    type="email"
                    autoComplete="email"
                    value={email}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "forgot-email-error" : undefined}
                    onChange={(event) => { setEmail(event.target.value); setEmailError(""); }}
                  />
                </div>
              </label>
              {emailError && <p className="form-error" id="forgot-email-error" role="alert">{emailError}</p>}
              <button className="button full" type="submit" disabled={loading} aria-busy={loading}>
                {loading ? <><LoaderCircle className="loading-spinner" size={18} aria-hidden="true" /> Sending...</> : "Send reset link"}
              </button>
            </PrivacyConsentForm>
            <Link className="button secondary full forgot-back-link" href="/login/"><ArrowLeft size={18} aria-hidden="true" /> Back to login</Link>
          </>
        )}
      </section>
    </AuthFrame>
  );
}

export function SignupPage() {
  const t = useTranslations("auth");
  const otpHelp = env.NEXT_PUBLIC_OTP_CHANNEL === "rapidapi"
    ? t("signupOtpRapidAPIHelp")
    : t("signupOtpHelp");
  const buyerT = useTranslations("buyer");
  const sharedT = useTranslations("shared");
  const consentT = useTranslations();
  const privacyConsent = usePrivacyConsent(consentT("privacyPurposeAccountCreation"));
  const setSession = useSessionStore((state) => state.setSession);
  const [step, setStep] = useState(1);
  const [areaId, setAreaId] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [mapPoint, setMapPoint] = useState<MapPoint | null>(null);
  const [otp, setOtp] = useState("");
  const [formError, setFormError] = useState("");
  const locale = useDemoStore((state) => state.locale);
  const currentRole = useDemoStore((state) => state.role);
  const setRole = useDemoStore((state) => state.setRole);
  const [accountType, setAccountType] = useState<"household" | "entrepreneur">(
    currentRole === "entrepreneur" ? "entrepreneur" : "household",
  );
  const accountTypeOptions: readonly QuickOption[] = [
    { id: "household", label: t("signupHousehold"), icon: Home },
    { id: "entrepreneur", label: t("signupMicroEntrepreneur"), icon: Store },
  ];
  const areaOptions: readonly SearchableAreaOption[] = demoAreas.map((area) => ({
    id: area.id,
    label: t(area.id === "mirpur-10" ? "signupMirpurDemo" : "signupMohammadpurDemo"),
  }));
  const signupSteps: readonly StepIndicatorStep[] = [
    { id: "details", label: t("signupStepDetails"), icon: FaHouseUser },
    { id: "verify", label: t("signupStepVerify"), icon: FaPhone },
    { id: "complete", label: t("signupStepComplete"), icon: FaCircleCheck },
  ];
  const currentStepIndex = step - 1;

  const selectAccountType = (value: string) => {
    if (value !== "household" && value !== "entrepreneur") {
      throw new RangeError(`Unsupported signup account type: ${value}`);
    }
    setAccountType(value);
    setRole(value);
  };
  const selectArea = (value: string) => {
    if (!demoAreas.some((area) => area.id === value)) {
      throw new RangeError(`Unsupported demo area: ${value}`);
    }
    setAreaId(value);
    setAddress("");
    setMapPoint(null);
    setFormError("");
  };
  const selectMapPoint = (point: MapPoint) => {
    if (!areaId) return;
    const areaName = areaId === "mirpur-10" ? buyerT("areas.mirpur") : buyerT("areas.mohammadpur");
    setMapPoint(point);
    setAddress(buyerT("profileMapAddress", { area: areaName }));
    setFormError("");
  };
  const beginVerification = async () => {
    if (!privacyConsent.requireConsent()) return;
    const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");
    if (!areaId) {
      setFormError(t("signupAreaRequired"));
      return;
    }
    if (!address.trim()) {
      setFormError(t("signupAddressRequired"));
      return;
    }
    if (!/^(?:01\d{9}|\+?8801\d{9})$/.test(normalizedPhone)) {
      setFormError(t("signupPhoneInvalid"));
      return;
    }
    try {
      await apiRequest("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone: normalizedPhone }),
      });
      setFormError("");
      setOtp("");
      setStep(2);
    } catch {
      setFormError(t("loginOtpSendFailed"));
    }
  };
  const verifyMobile = async () => {
    if (!privacyConsent.requireConsent()) return;
    try {
      const response = await apiRequest<{
        access_token: string;
        role: "household" | "micro_entrepreneur";
      }>("/auth/household/signup", {
        method: "POST",
        body: JSON.stringify({
          phone: phone.trim().replace(/[\s()-]/g, ""),
          otp,
          name: "Household member",
          area_id: areaId === "mirpur-10" ? 1 : 2,
          delivery_address: address,
          map_x: mapPoint?.x,
          map_y: mapPoint?.y,
          role: accountType,
        }),
      });
      setSession(
        response.access_token,
        response.role === "micro_entrepreneur" ? "entrepreneur" : "household",
      );
      setFormError("");
      setRole(accountType);
      useDemoStore.getState().setSignedIn(true);
      setStep(3);
    } catch (error) {
      setFormError(error instanceof ApiError ? t("signupOtpInvalid") : t("signupOtpInvalid"));
    }
  };
  const areaName = areaId === "mirpur-10"
    ? buyerT("areas.mirpur")
    : areaId === "mohammadpur"
      ? buyerT("areas.mohammadpur")
      : t("signupArea");

  const skipDemo = () => {
    setRole(accountType);
    setFormError("");
    setStep(3);
  };

  return (
    <AuthFrame>
      <div className="signup-progress">
        <p className="eyebrow signup-progress-label">{t("signupProgress", {
          accountType: t(accountType === "household" ? "signupHousehold" : "signupMicroEntrepreneur"),
          step: formatNumber(step, locale),
        })}</p>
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
                setStep(index + 1);
                setOtp("");
                setFormError("");
              }
            }}
          />
        </div>
      </div>
      <section className="card signup-form-card">
        {step === 3 ? <>
          <h1>{t("signupCompleteTitle")}</h1>
          <p className="muted">{t(accountType === "household" ? "signupHouseholdReady" : "signupEntrepreneurReady")}</p>
          <Link className="button full" href="/home/" onClick={() => useDemoStore.getState().setSignedIn(true)}>{t("signupContinue")} <ArrowRight size={18} /></Link>
        </> : step === 1 ? <>
          <div className="account-signup-heading">
            <AccountLineDrawing role={accountType} />
            <h1>{t(accountType === "household" ? "signupHouseholdTitle" : "signupEntrepreneurTitle")}</h1>
          </div>
          <div className="signup-role-selection">
            <QuickOptionPicker
              ariaLabel={t("signupRoleLabel")}
              options={accountTypeOptions}
              value={accountType}
              prompt={t("signupRoleLabel")}
              onValueChange={selectAccountType}
            />
          </div>
          <div className="signup-area-field">
            <SearchableAreaDropdown
              ariaLabel={t("signupArea")}
              options={areaOptions}
              value={areaId}
              placeholder={t("signupArea")}
              searchPlaceholder={t("signupAreaSearch")}
              noResultsLabel={t("signupAreaNoResults")}
              onValueChange={selectArea}
            />
          </div>
          <div className="signup-address-field">
            <FloatingInput
              label={t("signupAddressLabel")}
              name="deliveryAddress"
              autoComplete="street-address"
              value={address}
              onChange={(event) => {
                setAddress(event.currentTarget.value);
                setFormError("");
              }}
            />
            <p className="signup-floating-hint">{t("signupAddressHint")}</p>
          </div>
          <AnimatedMapPicker
            area={areaName}
            point={mapPoint}
            help={buyerT("profileMapHelp")}
            openLabel={buyerT("profileMapOpen")}
            closeLabel={buyerT("profileMapClose")}
            canvasLabel={buyerT("profileMapCanvasLabel", { area: "{area}" })}
            selectedLabel={buyerT("profileMapPinSelected")}
            disabled={!areaId}
            onSelect={selectMapPoint}
          />
          <FloatingInput
            label={t("signupMobileNumber")}
            name="mobileNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.currentTarget.value);
              setFormError("");
            }}
          />
          <div className="card advisory signup-privacy-note"><AlertTriangle size={18} aria-hidden="true" /> <span>{t("signupPrivacyWarning")}</span></div>
          {formError && (
            <Alert3
              title={formError}
              kind="error"
              onDismiss={() => setFormError("")}
            />
          )}
          {privacyConsent.field}
          <button className="button full signup-finish-button" type="button" onClick={beginVerification}>{t("signupContinueVerification")} <ArrowRight size={18} /></button>
        </> : <>
          <h1>{t("signupVerifyTitle")}</h1>
          <p className="muted">{t("signupVerifyDescription", { phone })}</p>
          <p className="signup-demo-code">{otpHelp}</p>
          <p className="signup-verification-summary"><strong>{areaName}</strong><span>{address}</span></p>
        </>}
        {step < 3 && env.NEXT_PUBLIC_OTP_CHANNEL === "mock" && (
          <button className="text-link signup-skip-demo" type="button" onClick={skipDemo}>{t("signupSkipDemo")}</button>
        )}
      </section>
      {step === 2 && (
        <section className="signup-otp-section" aria-label={t("signupOtpSectionLabel")}>
          <OtpInput label={t("signupOtpCodeLabel")} value={otp} onChange={(value) => { setOtp(value); setFormError(""); }} />
          <p className="signup-demo-code">{otpHelp}</p>
          {formError && (
            <Alert3
              title={formError}
              kind="error"
              onDismiss={() => setFormError("")}
            />
          )}
          {privacyConsent.field}
          <div className="signup-otp-actions">
            <button className="text-link" type="button" onClick={() => { setOtp(""); setFormError(""); }}>{t("signupResetOtp")}</button>
            <button className="button" type="button" onClick={verifyMobile}>{t("signupVerifyButton")} <ArrowRight size={18} /></button>
          </div>
        </section>
      )}
    </AuthFrame>
  );
}
