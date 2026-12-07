import type { Locale } from "@/store/demo-store";

const banglaDigits: Record<string, string> = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};

export function formatNumber(value: number, locale: Locale = "bn"): string {
  return formatLocaleNumber(value, locale);
}

export type NumberFormatOptions = {
  banglaNumerals?: boolean;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
};

export function formatLocaleNumber(
  value: number,
  locale: Locale = "bn",
  options: NumberFormatOptions = {},
): string {
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: options.minimumFractionDigits,
    maximumFractionDigits: options.maximumFractionDigits,
  }).format(value);
  const useBanglaNumerals = options.banglaNumerals ?? locale === "bn";
  return useBanglaNumerals
    ? formatted.replace(/\d/g, (digit) => banglaDigits[digit])
    : formatted;
}

export function taka(value: number, locale: Locale = "bn"): string {
  return `৳ ${formatNumber(value, locale)}`;
}

export function formatUnit(value: number, unit: string, locale: Locale = "bn"): string {
  return `${formatNumber(value, locale)} ${unit}`;
}

export function getAvatarInitial(name: string): string {
  return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? "?";
}
