"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { useTranslations } from "next-intl";

type Textarea8Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  errorId?: string;
  describedBy?: string;
  errorClassName?: string;
  helperText?: ReactNode;
  helperTextId?: string;
  helperTextClassName?: string;
};

function Textarea8({
  label,
  error,
  errorId: errorIdProp,
  describedBy,
  errorClassName = "",
  helperText,
  helperTextId,
  helperTextClassName = "",
  className = "",
  id,
  value,
  defaultValue,
  required,
  disabled,
  onChange,
  onBlur,
  onInvalid,
  "aria-describedby": existingDescribedBy,
  "aria-invalid": existingInvalid,
  ...textareaProps
}: Textarea8Props) {
  const t = useTranslations("shared");
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = errorIdProp ?? `${textareaId}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [touched, setTouched] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] = useState(String(defaultValue ?? ""));
  const currentValue = value !== undefined ? String(value ?? "") : uncontrolledValue;
  const requiredEmpty = Boolean(required && !disabled && !textareaProps.readOnly && touched && !currentValue.trim());
  const errorMessage = error || (requiredEmpty ? t("requiredFieldError") : undefined);
  const isInvalid = Boolean(errorMessage)
    || existingInvalid === true
    || (typeof existingInvalid === "string" && existingInvalid !== "false");
  const mergedDescribedBy = [
    describedBy,
    existingDescribedBy,
    helperText ? helperTextId : undefined,
    errorMessage ? errorId : undefined,
  ].filter(Boolean).join(" ") || undefined;

  useEffect(() => {
    const form = textareaRef.current?.form;
    if (!form) return;
    const markTouched = () => setTouched(true);
    form.addEventListener("submit", markTouched, true);
    return () => form.removeEventListener("submit", markTouched, true);
  }, []);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setUncontrolledValue(event.currentTarget.value);
    onChange?.(event);
  }

  function handleBlur(event: FocusEvent<HTMLTextAreaElement>) {
    setTouched(true);
    setUncontrolledValue(event.currentTarget.value);
    onBlur?.(event);
  }

  return (
    <div className="textarea-08-field">
      <label className="textarea-08-label" htmlFor={textareaId}>{label}</label>
      <textarea
        {...textareaProps}
        ref={textareaRef}
        id={textareaId}
        className={`ui-required-textarea ${className}`.trim()}
        required={required}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={isInvalid || undefined}
        aria-describedby={mergedDescribedBy}
        onInvalid={(event) => {
          setTouched(true);
          onInvalid?.(event);
        }}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {helperText && (
        <div id={helperTextId} className={helperTextClassName}>
          {helperText}
        </div>
      )}
      {errorMessage && (
        <p id={errorId} className={`form-error textarea-08-error ${errorClassName}`.trim()} role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default Textarea8;
