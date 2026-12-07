import { describe, expect, it } from "vitest";
import {
  calculateOrderTotal,
  enforceCap,
  householdSavings,
  isLockedIn,
  pledgeStatus,
  resolveFinalPrice,
} from "@/lib/domain/campaign";

describe("resolveFinalPrice", () => {
  it("uses the lowest bid below the ceiling for every buyer", () => {
    expect(resolveFinalPrice(10000, [9800, 9500, 9700])).toEqual({
      state: "below_ceiling",
      price: 9500,
    });
  });

  it("keeps the ceiling when the lowest bid is equal or above it", () => {
    expect(resolveFinalPrice(10000, [10000, 10500])).toEqual({
      state: "at_ceiling",
      price: 10000,
    });
    expect(resolveFinalPrice(10000, [12000, 10500])).toEqual({
      state: "all_above_ceiling",
      price: 10500,
    });
  });

  it("requires at least one valid bid", () => {
    expect(() => resolveFinalPrice(10000, [])).toThrow(RangeError);
    expect(() => resolveFinalPrice(10000, [0])).toThrow(RangeError);
  });
});

describe("calculateOrderTotal", () => {
  it("calculates every pre-commitment charge in integer paisa", () => {
    expect(calculateOrderTotal(80500, 2, 4000, 1000)).toEqual({
      productPaisa: 161000,
      deliverySharePaisa: 4000,
      platformFeePaisa: 1000,
      totalPaisa: 166000,
    });
  });

  it("rejects amounts whose product or total cannot be represented safely", () => {
    expect(() => calculateOrderTotal(Number.MAX_SAFE_INTEGER, 2, 0, 0)).toThrow(RangeError);
  });
});

describe("pledgeStatus", () => {
  it("confirms MOQ capacity and puts the overflow in the ranked waitlist buffer", () => {
    expect(pledgeStatus(95, 100, 10, 110, 0, 3)).toEqual({
      state: "waitlisted",
      confirmedUnits: 5,
      waitlistedUnits: 5,
      rejectedUnits: 0,
      rank: 4,
    });
  });

  it("reports full quantities that exceed the 110 percent buffer", () => {
    expect(pledgeStatus(100, 100, 2, 110, 10, 4)).toEqual({
      state: "full",
      confirmedUnits: 0,
      waitlistedUnits: 0,
      rejectedUnits: 2,
    });
  });

  it("rejects fractional unit counts and buffers below the MOQ", () => {
    expect(() => pledgeStatus(0, 100, 1.5)).toThrow(RangeError);
    expect(() => pledgeStatus(0, 100, 1, 99)).toThrow(RangeError);
  });
});

describe("isLockedIn", () => {
  const deadline = Date.UTC(2026, 11, 8, 12);

  it("locks at the fill threshold or exactly four hours before deadline", () => {
    expect(isLockedIn(90, deadline - 10 * 60 * 60 * 1000, deadline)).toBe(true);
    expect(isLockedIn(89.99, deadline - 4 * 60 * 60 * 1000, deadline)).toBe(true);
  });

  it("stays editable before both lock conditions", () => {
    expect(isLockedIn(89.99, deadline - 4 * 60 * 60 * 1000 - 1, deadline)).toBe(false);
  });
});

describe("enforceCap", () => {
  it("enforces the household per-SKU cap including existing quantity", () => {
    expect(enforceCap("household", "oil-5l", 1, { "oil-5l": 1 })).toMatchObject({
      allowed: true,
      maximum: 2,
      remaining: 1,
    });
    expect(enforceCap("household", "oil-5l", 2, { "oil-5l": 1 }).allowed).toBe(false);
  });

  it("uses an explicitly supplied B2B cap and does not invent one when absent", () => {
    expect(enforceCap("b2b", "rice-carton", 50, {}, 100).allowed).toBe(true);
    expect(enforceCap("b2b", "rice-carton", 101, {}, 100).allowed).toBe(false);
    expect(enforceCap("b2b", "rice-carton", 100000, {}).maximum).toBeNull();
  });
});

describe("householdSavings", () => {
  it("subtracts delivery and platform fees from net household savings", () => {
    expect(householdSavings("household", 10000, 8000, 2, 100, 50)).toBe(3850);
  });

  it("excludes B2B savings from household impact", () => {
    expect(householdSavings("b2b", 10000, 8000, 2, 100, 50)).toBeNull();
  });
});
