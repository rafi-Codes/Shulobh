"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { z } from "zod";
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { ThemeControls } from "@/components/shared/ThemeControls";
import { useDemoStore } from "@/store/demo-store";

const wholesalerEmailSchema = z.string().trim().email("Enter a valid email address.");

function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="mobile-wrap" style={{ paddingTop: 16 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <Link href="/" aria-label="Back to Shulobh"><ArrowLeft /></Link>
        <ThemeControls />
      </div>
      <div className="auth-brand">
        <Logo size={150} stacked className="auth-logo" />
      </div>
      {children}
    </main>
  );
}

export function LoginPage() {
  const router = useRouter();
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const codeInputs = useRef<Array<HTMLInputElement | null>>([]);
  const [passwordMode, setPasswordMode] = useState(false);
  const [notice, setNotice] = useState("");
  const [role, setRole] = useState<"wholesaler" | "admin">("wholesaler");

  function signIn() {
    if (!otpSent || code.join("") !== "123456") {
      setNotice("Enter the demo code 123456 shown on this screen.");
      return;
    }
    setSignedIn(true);
    router.push("/home/");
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

  function resendCode() {
    setCode(Array(6).fill(""));
    setNotice("Demo only: code 123456 resent; no SMS was sent.");
    codeInputs.current[0]?.focus();
  }

  function togglePasswordMode() {
    setPasswordMode(!passwordMode);
    setOtpSent(false);
    setCode(Array(6).fill(""));
    setNotice("");
  }

  return (
    <AuthFrame>
      <section className="card">
        <p className="eyebrow">স্বাগতম · Welcome back</p>
        <h1 style={{ margin: "4px 0", fontSize: 24 }}>সম্মিলিত ক্রয়, সবার সাশ্রয়</h1>
        <p className="muted">Demo sign-in only. No SMS or real account is used.</p>
        {!passwordMode ? <>
          <label className="field">
            <span>Mobile number</span>
            <div className="row">
              <span className="pill">+880</span>
              <input className="input" placeholder="01XXX-XXXXXX" value={phone} onChange={(event) => setPhone(event.target.value)} aria-label="Mobile number" />
            </div>
          </label>
          <button className="button full" onClick={() => { setOtpSent(true); setNotice(""); }}>
            Send OTP code
          </button>
          {otpSent && <>
            <p className="pill" style={{ marginTop: 14 }}>Demo only: the code is shown on screen instead of SMS · 123456</p>
            <label className="field">
              <span>6-digit code</span>
              <div className="otp-inputs" role="group" aria-label="6-digit code">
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
                    aria-label={`Digit ${index + 1} of 6`}
                    value={digit}
                    onChange={(event) => updateCodeDigit(index, event.target.value)}
                    onKeyDown={(event) => handleCodeKeyDown(index, event)}
                    onPaste={handleCodePaste}
                  />
                ))}
              </div>
            </label>
            <div className="otp-resend">
              <span>Didn&apos;t receive a code?</span>
              <button className="text-link" type="button" onClick={resendCode}>Resend code</button>
            </div>
            <button className="button full" onClick={signIn}>Sign in</button>
          </>}
        </> : <>
          <label className="field"><span>Demo portal</span><select className="select" value={role} onChange={(event) => setRole(event.target.value as "wholesaler" | "admin")}><option value="wholesaler">Wholesaler</option><option value="admin">Admin</option></select></label>
          <label className="field"><span>Password</span><input className="input" type="password" placeholder="Any demo value" /></label>
          {role === "wholesaler" && <Link className="text-link forgot-password-link" href="/wholesaler/forgot-password/">Forgot password?</Link>}
          <Link className="button full" href={`/${role}/`}>Continue to {role}</Link>
        </>}
        {notice && <p role="status" className="muted">{notice}</p>}
        <button className="text-link" style={{ marginTop: 16, background: "none", border: 0, padding: 0 }} onClick={togglePasswordMode}>
          {passwordMode ? "Use household demo sign-in" : "Wholesaler or admin? Sign in with password"}
        </button>
        <p style={{ marginBottom: 0 }}>New to Shulobh? <Link className="text-link" href="/signup/">Create an account</Link></p>
      </section>
    </AuthFrame>
  );
}

export function WholesalerForgotPasswordPage() {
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
            <p>If a wholesaler account exists for <strong>{submittedEmail}</strong>, reset instructions are on their way.</p>
            <p className="muted">This is a demo. No email will be sent.</p>
            <Link className="button secondary full forgot-back-link" href="/login/"><ArrowLeft size={18} aria-hidden="true" /> Back to login</Link>
          </div>
        ) : (
          <>
            <p className="eyebrow">Wholesaler account</p>
            <h1>Forgot password?</h1>
            <p className="muted">Enter the email linked to your wholesaler account and we&apos;ll send reset instructions.</p>
            <form onSubmit={requestReset} noValidate>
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
            </form>
            <Link className="button secondary full forgot-back-link" href="/login/"><ArrowLeft size={18} aria-hidden="true" /> Back to login</Link>
          </>
        )}
      </section>
    </AuthFrame>
  );
}

export function SignupPage() {
  const [step, setStep] = useState(2);
  const [size, setSize] = useState("3–4");
  const [done, setDone] = useState(false);
  const locale = useDemoStore((state) => state.locale);

  return (
    <AuthFrame>
      <section className="card">
        <p className="eyebrow">Create a demo household · Step {step} of 3</p>
        <div className="progress" aria-label={`Step ${step} of 3`}><span style={{ width: `${step * 33.3}%` }} /></div>
        {done ? <>
          <h1>All set · হয়ে গেছে</h1>
          <p className="muted">Your sample household is ready. This prototype does not save personal information.</p>
          <Link className="button full" href="/home/" onClick={() => useDemoStore.getState().setSignedIn(true)}>Continue to home <ArrowRight size={18} /></Link>
        </> : step === 1 ? <>
          <h1>Choose your language</h1>
          <p className="muted">You can change it later in your profile.</p>
          <div className="row"><button className={`button ${locale === "bn" ? "" : "secondary"}`} onClick={() => useDemoStore.getState().setLocale("bn")}>বাংলা</button><button className={`button ${locale === "en" ? "" : "secondary"}`} onClick={() => useDemoStore.getState().setLocale("en")}>English</button></div>
          <button className="button full" style={{ marginTop: 18 }} onClick={() => setStep(2)}>Continue</button>
        </> : <>
          <h1>Where should we deliver?</h1>
          <label className="field"><span>Area</span><select className="select"><option>Mirpur 10 (demo)</option><option>Mohammadpur (demo)</option></select></label>
          <label className="field"><span>House / road / landmark</span><input className="input" placeholder="Example: House 12, Road 3 (demo address)" /></label>
          <label className="field"><span>Delivery contact</span><input className="input" placeholder="01XXX-XXXXXX" /></label>
          <div className="card advisory signup-privacy-note"><ShieldCheck size={18} /> <span>Only your assigned delivery person sees your full address, and only until delivery.</span></div>
          <div className="signup-household-size">
            <p className="eyebrow">Household size (optional)</p>
            <div className="row">{["1–2", "3–4", "5+"].map((item) => <button key={item} className={`button small ${size === item ? "" : "secondary"}`} onClick={() => setSize(item)}>{item}</button>)}</div>
          </div>
          <button className="button full signup-finish-button" onClick={() => { setStep(3); setDone(true); }}>Finish setup <ArrowRight size={18} /></button>
        </>}
        <button className="text-link" style={{ marginTop: 16, background: "none", border: 0, padding: 0 }} onClick={() => setDone(true)}>Skip for demo</button>
      </section>
    </AuthFrame>
  );
}
