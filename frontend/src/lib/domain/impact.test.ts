import { describe, expect, it } from "vitest";
import { impactMetrics } from "@/lib/domain/impact";

describe("impactMetrics", () => {
  it("computes all five measures with formula, source, and as-of metadata", () => {
    const result = impactMetrics({
      campaigns: [
        {
          retailPricePaisa: 10000,
          finalPricePaisa: 8000,
          householdQuantity: 2,
          householdOrders: 1,
          totalDeliverySharePaisa: 100,
          totalPlatformFeePaisa: 50,
          source: "DAM",
          asOf: "2026-12-05",
        },
        {
          retailPricePaisa: 5000,
          finalPricePaisa: 4000,
          householdQuantity: 1,
          householdOrders: 1,
          totalDeliverySharePaisa: 40,
          totalPlatformFeePaisa: 10,
          source: "TCB",
          asOf: "2026-12-06",
        },
      ],
      survey: {
        vulnerableHouseholds: 3,
        surveyedHouseholds: 10,
        asOf: "2026-12-06",
      },
      deliveredFood: [
        { quantity: 4, unit: "kg", asOf: "2026-12-05" },
        { quantity: 3, unit: "L", asOf: "2026-12-06" },
        { quantity: 2, unit: "kg", asOf: "2026-12-06" },
      ],
      entrepreneurs: [
        { unlockedMoq: true, marginSavedPaisa: 300, asOf: "2026-12-04" },
        { unlockedMoq: true, marginSavedPaisa: 500, asOf: "2026-12-06" },
        { unlockedMoq: false, marginSavedPaisa: 0, asOf: "2026-12-06" },
      ],
    });

    expect(result.perUnitPriceReduction).toEqual({
      value: { averagePaisa: 1667, percent: 20 },
      formulaKey: "retail_minus_final_price_weighted_by_household_units",
      source: "DAM + TCB",
      asOf: "2026-12-06",
    });
    expect(result.householdSavings.value).toEqual({
      totalPaisa: 4800,
      perHouseholdPaisa: 2400,
    });
    expect(result.vulnerableHouseholds.value).toEqual({
      count: 3,
      surveyedCount: 10,
      percentOfSurveyed: 30,
    });
    expect(result.essentialFoodVolume.value).toEqual([
      { unit: "kg", quantity: 6 },
      { unit: "L", quantity: 3 },
    ]);
    expect(result.microEntrepreneursEnabled.value).toEqual({
      count: 2,
      averageMarginSavedPaisa: 400,
    });
    expect(Object.values(result).every(({ formulaKey, source, asOf }) =>
      Boolean(formulaKey && source && asOf),
    )).toBe(true);
  });

  it("does not report missing aggregate survey, delivery, or campaign inputs as measured zeroes", () => {
    const result = impactMetrics({
      campaigns: [],
      deliveredFood: [],
      entrepreneurs: [],
    });
    expect(result.perUnitPriceReduction.value).toBeNull();
    expect(result.householdSavings.value).toBeNull();
    expect(result.vulnerableHouseholds.value).toBeNull();
    expect(result.essentialFoodVolume.value).toBeNull();
    expect(result.microEntrepreneursEnabled.value).toBeNull();
  });

  it("rejects survey aggregates that could exceed response counts", () => {
    expect(() => impactMetrics({
      campaigns: [],
      deliveredFood: [],
      entrepreneurs: [],
      survey: {
        vulnerableHouseholds: 2,
        surveyedHouseholds: 1,
        asOf: "2026-12-07",
      },
    })).toThrow(RangeError);
  });
});
