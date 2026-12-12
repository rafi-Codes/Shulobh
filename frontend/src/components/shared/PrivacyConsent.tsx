"use client";

import Link from "next/link";
import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type FormEvent,
  type FormHTMLAttributes,
  type FormEventHandler,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox-02";
import { Label } from "@/components/base-ui/label";
import { apiRequest } from "@/lib/api/client";

type PrivacyConsentState = {
  field: ReactNode;
  requireConsent: () => boolean;
  reset: () => void;
};

export function usePrivacyConsent(purpose: string): PrivacyConsentState {
  const t = useTranslations();
  const [accepted, setAccepted] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const recordConsent = useCallback((accepted: boolean) => {
    try {
      let subjectKey = window.localStorage.getItem("shulobh-consent-subject");
      if (!subjectKey) {
        subjectKey = crypto.randomUUID();
        window.localStorage.setItem("shulobh-consent-subject", subjectKey);
      }
      void apiRequest("/privacy/consents", {
        method: "POST",
        body: JSON.stringify({
          subject_key: subjectKey,
          purpose,
          policy_version: "draft",
          accepted,
        }),
      }).catch(() => undefined);
    } catch {
      // Consent state remains usable when browser storage or API is unavailable.
    }
  }, [purpose]);

  const requireConsent = useCallback(() => {
    if (accepted) return true;
    setAttempted(true);
    inputRef.current?.focus();
    return false;
  }, [accepted]);

  const reset = useCallback(() => {
    setAccepted(false);
    setAttempted(false);
  }, []);

  const field = (
    <div className="privacy-consent-field">
      <div className="privacy-consent-label">
        <Checkbox
          id={inputId}
          name="privacyConsent"
          value="true"
          checked={accepted}
          aria-required="true"
          aria-invalid={attempted && !accepted}
          onCheckedChange={(checked) => {
            setAccepted(checked);
            recordConsent(checked);
            if (checked) setAttempted(false);
          }}
          ref={inputRef}
        />
        <Label htmlFor={inputId}>{t("privacyConsentPrefix", { purpose })}</Label>
      </div>
      <Link href="/privacy/" className="privacy-consent-link">
        {t("privacyConsentReadPolicy")}
      </Link>
      {attempted && !accepted && (
        <p className="privacy-consent-error" role="alert">
          {t("privacyConsentRequired")}
        </p>
      )}
    </div>
  );

  return { field, requireConsent, reset };
}

type PrivacyConsentFormProps = Omit<
  FormHTMLAttributes<HTMLFormElement>,
  "onSubmit" | "children"
> & {
  purpose: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
};

export const PrivacyConsentForm = forwardRef<HTMLFormElement, PrivacyConsentFormProps>(
  function PrivacyConsentForm({ purpose, onSubmit, children, className, ...props }, ref) {
    const consent = usePrivacyConsent(purpose);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
      if (!consent.requireConsent()) {
        event.preventDefault();
        return;
      }
      onSubmit(event);
    }

    return (
      <form
        {...props}
        ref={ref}
        className={className}
        onSubmit={handleSubmit}
      >
        {consent.field}
        {children}
      </form>
    );
  },
);
