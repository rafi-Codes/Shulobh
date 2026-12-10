"use client";

import * as Switch from "@radix-ui/react-switch";
import { Bell, BellOff } from "lucide-react";
import { useId } from "react";
import { useTranslations } from "next-intl";
import type { NotificationChannel } from "@/store/demo-store";

type Switch20Props = {
  channel: NotificationChannel;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export default function Switch20({ channel, checked, onCheckedChange }: Switch20Props) {
  const t = useTranslations("shared");
  const statusId = useId();
  const channelLabel = t(channel === "sms" ? "smsAlerts" : "inAppAlerts");
  const statusLabel = checked
    ? t(channel === "sms" ? "smsAlertsOn" : "inAppAlertsOn")
    : t(channel === "sms" ? "smsAlertsPaused" : "inAppAlertsPaused");
  const Icon = checked ? Bell : BellOff;

  return (
    <div className="notification-switch-row">
      <span className="notification-switch-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <span className="notification-switch-label" id={statusId}>{statusLabel}</span>
      <Switch.Root
        className="notification-switch-control"
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={channelLabel}
        aria-describedby={statusId}
      >
        <Switch.Thumb className="notification-switch-thumb" />
      </Switch.Root>
    </div>
  );
}
