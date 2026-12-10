"use client";

import * as Popover from "@radix-ui/react-popover";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";

type CalendarDatePickerProps = {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  ariaLabel: string;
  defaultMonth?: Date;
  minDate?: Date;
  name?: string;
  captionLayout?: "label" | "dropdown" | "dropdown-months" | "dropdown-years";
};

export function formatDateForInput(date: Date | undefined) {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function CalendarDatePicker({
  value,
  onChange,
  ariaLabel,
  defaultMonth,
  minDate,
  name,
  captionLayout,
}: CalendarDatePickerProps) {
  const locale = useLocale();
  const t = useTranslations("wholesaler");
  const [open, setOpen] = useState(false);
  const dateLabel = value?.toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }) ?? t("selectPickupDate");

  return (
    <>
      {name && <input type="hidden" name={name} value={formatDateForInput(value)} />}
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            type="button"
            className="date-time-range-date-trigger"
            aria-label={`${ariaLabel}: ${dateLabel}`}
          >
            <span>{dateLabel}</span>
            <ChevronDownIcon aria-hidden="true" size={18} />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="date-time-range-popover"
            align="start"
            sideOffset={8}
            collisionPadding={12}
          >
            <DayPicker
              mode="single"
              selected={value}
              defaultMonth={value ?? defaultMonth}
              captionLayout={captionLayout}
              disabled={minDate ? { before: minDate } : undefined}
              onSelect={(date) => {
                onChange(date);
                setOpen(false);
              }}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}
