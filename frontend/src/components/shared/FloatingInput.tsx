"use client";

import { useId, useState, type ChangeEvent, type FocusEvent, type InputHTMLAttributes } from "react";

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
  ...inputProps
}: FloatingInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [focused, setFocused] = useState(false);
  const [uncontrolledHasValue, setUncontrolledHasValue] = useState(String(defaultValue ?? "") !== "");
  const hasValue = value !== undefined ? String(value ?? "") !== "" : uncontrolledHasValue;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUncontrolledHasValue(event.currentTarget.value !== "");
    onChange?.(event);
  };
  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    onFocus?.(event);
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    setUncontrolledHasValue(event.currentTarget.value !== "");
    onBlur?.(event);
  };

  return (
    <div className="floating-input-wrap">
      <input
        {...inputProps}
        id={inputId}
        className={`input floating-input-control ${className}`.trim()}
        placeholder=" "
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      <label className={`floating-input-label${focused || hasValue ? " is-raised" : ""}`} htmlFor={inputId}>
        {label}
      </label>
    </div>
  );
}
