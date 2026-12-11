"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/base-ui/alert";

export type AlertToastProps = {
  title: string;
  description?: string;
  kind?: "error" | "success" | "info";
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
};

export default function Alert3({
  title,
  description,
  kind = "error",
  onDismiss,
  dismissLabel = "Close",
  className,
}: AlertToastProps) {
  const Icon = kind === "success"
    ? CircleCheck
    : kind === "info"
      ? Info
      : CircleAlert;

  return (
    <Alert className={`ui-alert-toast ui-alert-toast-${kind} ${className ?? ""}`}>
      <Icon className="ui-alert-icon" aria-hidden="true" />
      <div className="ui-alert-copy">
        <AlertTitle>{title}</AlertTitle>
        {description && <AlertDescription>{description}</AlertDescription>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="ui-alert-dismiss"
          onClick={onDismiss}
          aria-label={dismissLabel}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </Alert>
  );
}
