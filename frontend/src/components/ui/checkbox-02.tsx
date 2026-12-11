"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, type InputHTMLAttributes } from "react";
import { CheckIcon, MinusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> & {
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({
  className,
  checked,
  indeterminate = false,
  onCheckedChange,
  ...props
}, forwardedRef) {
  const internalInputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(forwardedRef, () => internalInputRef.current!, []);

  useEffect(() => {
    if (internalInputRef.current) {
      internalInputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <span
      className={cn("checkbox-02", className)}
      data-checked={checked || undefined}
      data-indeterminate={indeterminate || undefined}
      data-disabled={props.disabled || undefined}
      aria-invalid={props["aria-invalid"] || undefined}
    >
      <input
        {...props}
        ref={internalInputRef}
        type="checkbox"
        checked={checked}
        aria-checked={indeterminate ? "mixed" : checked}
        onChange={(event) => {
          const nextChecked = event.currentTarget.checked;
          onCheckedChange?.(nextChecked);
        }}
      />
      <span data-slot="checkbox-indicator" className="checkbox-02-indicator" aria-hidden="true">
        {indeterminate ? <MinusIcon /> : checked && <CheckIcon />}
      </span>
    </span>
  );
});
