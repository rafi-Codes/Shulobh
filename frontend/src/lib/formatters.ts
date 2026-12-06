import type { Locale } from "@/store/demo-store";

const banglaDigits: Record<string, string> = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};

export function formatNumber(value: number, locale: Locale = "bn"): string {
  const formatted = new Intl.NumberFormat("en-US").format(value);
  return locale === "bn" ? formatted.replace(/\d/g, (digit) => banglaDigits[digit]) : formatted;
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
