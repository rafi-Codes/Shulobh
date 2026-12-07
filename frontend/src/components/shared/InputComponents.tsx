"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Minus, Plus } from "lucide-react";
import { formatNumber } from "@/lib/formatters";
import { useDemoStore } from "@/store/demo-store";

type QuantityStepperProps = {
  value: number;
  min?: number;
  max?: number;
  showLimit?: boolean;
  onChange: (value: number) => void;
};

export function QuantityStepper({ value, min = 1, max, showLimit = true, onChange }: QuantityStepperProps) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  return (
    <div className="quantity-stepper-wrap">
      <div className="stepper quantity-stepper">
        <button
          type="button"
          aria-label={t("decreaseQuantity")}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus size={20} aria-hidden="true" />
        </button>
        <output aria-live="polite" aria-label={t("selectedQuantity")}>
          <span key={value} className="quantity-value-change">
            {formatNumber(value, locale)}
          </span>
        </output>
        <button
          type="button"
          aria-label={t("increaseQuantity")}
          disabled={max !== undefined && value >= max}
          onClick={() => onChange(max === undefined ? value + 1 : Math.min(max, value + 1))}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
      <p className="demo-note">
        {max === undefined || !showLimit
          ? t("quantityNoCap")
          : t("quantityLimit", {
              min: formatNumber(min, locale),
              max: formatNumber(max, locale),
            })}
      </p>
    </div>
  );
}

type DigitCodeInputProps = {
  length: 4 | 6;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

function DigitCodeInput({
  length,
  label,
  value,
  onChange,
  disabled = false,
  className,
}: DigitCodeInputProps) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  function applyDigits(startIndex: number, incoming: string) {
    const digits = incoming.replace(/\D/g, "");
    if (digits.length === 0) return;
    const next = Array.from({ length }, (_, index) => value[index] ?? "");
    for (let offset = 0; offset < digits.length && startIndex + offset < length; offset += 1) {
      next[startIndex + offset] = digits[offset];
    }
    onChange(next.join(""));
    inputs.current[Math.min(startIndex + digits.length, length - 1)]?.focus();
  }

  function handleChange(index: number, incoming: string) {
    const digits = incoming.replace(/\D/g, "");
    if (digits.length > 1) {
      applyDigits(index, digits);
      return;
    }
    const next = Array.from({ length }, (_, digitIndex) => value[digitIndex] ?? "");
    next[index] = digits;
    onChange(next.join(""));
    if (digits && index < length - 1) inputs.current[index + 1]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    const pasted = event.clipboardData.getData("text");
    if (!/\d/.test(pasted)) return;
    event.preventDefault();
    applyDigits(index, pasted);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Backspace" && value[index] === "" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  return (
    <fieldset className={`digit-code-fieldset ${className ?? ""}`} disabled={disabled}>
      <legend>{label}</legend>
      <div className="code-boxes">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(element) => { inputs.current[index] = element; }}
            className="input code-input-box"
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={length}
            value={value[index] ?? ""}
            aria-label={t("digitLabel", { index: formatNumber(index + 1, locale), label })}
            onChange={(event) => handleChange(index, event.target.value)}
            onPaste={(event) => handlePaste(event, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function DeliveryCodeInput(
  props: Omit<DigitCodeInputProps, "length" | "label"> & { label?: string },
) {
  const t = useTranslations("shared");
  return (
    <DigitCodeInput
      {...props}
      length={4}
      label={props.label ?? t("enterDeliveryCode")}
      className="delivery-code-input"
    />
  );
}

export function OtpInput(
  props: Omit<DigitCodeInputProps, "length" | "label"> & { label?: string },
) {
  const t = useTranslations("shared");
  return (
    <DigitCodeInput
      {...props}
      length={6}
      label={props.label ?? t("oneTimeCode")}
      className="otp-code-input"
    />
  );
}
