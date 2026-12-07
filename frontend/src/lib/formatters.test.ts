import { describe, expect, it } from "vitest";
import { formatLocaleNumber, formatNumber, getAvatarInitial, taka } from "@/lib/formatters";
import { getPledgeCost } from "@/lib/household-cost";

describe("demo formatters", () => {
  it("formats taka with locale-appropriate digits", () => {
    expect(taka(1660, "en")).toBe("৳ 1,660");
    expect(taka(1660, "bn")).toBe("৳ ১,৬৬০");
  });

  it("calculates every cost and net savings for a two-bottle pledge", () => {
    expect(getPledgeCost(2)).toEqual({ product: 1610, delivery: 40, fee: 10, total: 1660, saved: 140 });
    expect(getPledgeCost(1)).toEqual({ product: 805, delivery: 20, fee: 10, total: 835, saved: 65 });
  });

  it("supports quantities beyond the default and returns savings after fees", () => {
    expect(getPledgeCost(3).total).toBe(2485);
    expect(formatNumber(312, "bn")).toBe("৩১২");
    expect(formatLocaleNumber(12.5, "en", { banglaNumerals: true })).toBe("১২.৫");
  });

  it("derives avatar letters from English and Bengali names", () => {
    expect(getAvatarInitial("  Nilufar ")).toBe("N");
    expect(getAvatarInitial("নিলুফার")).toBe("ন");
    expect(getAvatarInitial("")).toBe("?");
  });
});
