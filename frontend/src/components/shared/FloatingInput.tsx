"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FocusEvent, type InputHTMLAttributes } from "react";
import { useTranslations } from "next-intl";

type FloatingInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "placeholder"> & {
  label: string;
};

export function FloatingInput({
  label,
  className = "",
  id,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  onInvalid,
  ...inputProps
}: FloatingInputProps) {
  const t = useTranslations("shared");
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-required-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] = useState(String(defaultValue ?? ""));
  const hasValue = value !== undefined
    ? String(value ?? "") !== ""
    : uncontrolledValue !== "";
  const isBlank = value !== undefined
    ? String(value ?? "").trim() === ""
    : uncontrolledValue.trim() === "";
  const inputType = inputProps.type ?? "text";
  const isTextInput = ["text", "email", "password", "search", "tel", "url"].includes(inputType);
  const requiredEmpty = Boolean(
    inputProps.required && !inputProps.disabled && !inputProps.readOnly && isTextInput && touched && isBlank,
  );
  const existingInvalid = inputProps["aria-invalid"];
  const isInvalid = requiredEmpty
    || existingInvalid === true
    || (typeof existingInvalid === "string" && existingInvalid !== "false");
  const describedBy = [
    inputProps["aria-describedby"],
    requiredEmpty ? errorId : undefined,
  ].filter(Boolean).join(" ") || undefined;

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const markTouched = () => setTouched(true);
    form.addEventListener("submit", markTouched, true);
    return () => form.removeEventListener("submit", markTouched, true);
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUncontrolledValue(event.currentTarget.value);
    onChange?.(event);
  };
  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    onFocus?.(event);
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    setTouched(true);
    setUncontrolledValue(event.currentTarget.value);
    onBlur?.(event);
  };

  return (
    <div className={`floating-input-wrap${isInvalid ? " is-invalid" : ""}`}>
      <input
        {...inputProps}
        ref={inputRef}
        id={inputId}
        className={`input floating-input-control ${className}`.trim()}
        placeholder=" "
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        onInvalid={(event) => {
          setTouched(true);
          onInvalid?.(event);
        }}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      <label className={`floating-input-label${focused || hasValue ? " is-raised" : ""}`} htmlFor={inputId}>
        {label}
      </label>
      {requiredEmpty && (
        <p id={errorId} className="required-field-error" role="alert">
          {t("requiredFieldError")}
        </p>
      )}
    </div>
  );
}
