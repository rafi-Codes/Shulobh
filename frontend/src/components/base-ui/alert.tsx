import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Alert({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div role="alert" className={cn("ui-alert", className)} {...props} />;
}

export function AlertTitle({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-alert-title", className)} {...props} />;
}

export function AlertDescription({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-alert-description", className)} {...props} />;
}
