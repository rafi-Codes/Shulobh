import { describe, expect, it } from "vitest";
import { evaluateMerge } from "@/lib/domain/merge";

describe("evaluateMerge", () => {
  it("allows merges within 3 km when added delivery is strictly under 30% of savings", () => {
    expect(evaluateMerge({
      distanceKm: 3,
      addedDelivery: 2999,
      buyerSavings: 10000,
    })).toEqual({ decision: "merge", extensionHours: null });
  });

  it("extends once when either merge condition fails, then cancels with zero charge", () => {
    expect(evaluateMerge({
      distanceKm: 3.01,
      addedDelivery: 100,
      buyerSavings: 10000,
    })).toEqual({ decision: "extend_once", extensionHours: 24 });
    expect(evaluateMerge({
      distanceKm: 1,
      addedDelivery: 3000,
      buyerSavings: 10000,
      extensionUsed: true,
    })).toEqual({ decision: "cancel_zero_charge", extensionHours: null });
  });

  it("does not allow a merge when savings are zero", () => {
    expect(evaluateMerge({
      distanceKm: 1,
      addedDelivery: 0,
      buyerSavings: 0,
      extensionUsed: true,
    }).decision).toBe("cancel_zero_charge");
  });
});
