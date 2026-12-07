import type { Locale } from "@/store/demo-store";
import { formatLocaleNumber } from "@/lib/formatters";

export type MoneyFormatOptions = {
  banglaNumerals?: boolean;
};

export function toPaisa(taka: number): number {
  if (!Number.isFinite(taka)) {
    throw new RangeError("Taka amount must be a finite number.");
  }
  const paisa = Math.round(taka * 100);
  if (!Number.isSafeInteger(paisa)) {
    throw new RangeError("Taka amount exceeds the safe paisa range.");
  }
  return paisa;
}

export function formatTaka(
  paisa: number,
  locale: Locale = "bn",
  options: MoneyFormatOptions = {},
): string {
  if (!Number.isSafeInteger(paisa)) {
    throw new RangeError("Paisa amount must be a safe integer.");
  }

  const hasFractionalTaka = paisa % 100 !== 0;
  const amount = formatLocaleNumber(paisa / 100, locale, {
    banglaNumerals: options.banglaNumerals,
    minimumFractionDigits: hasFractionalTaka ? 2 : 0,
    maximumFractionDigits: hasFractionalTaka ? 2 : 0,
  });
  return `৳ ${amount}`;
}
