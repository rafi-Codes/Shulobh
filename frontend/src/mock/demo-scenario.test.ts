import { describe, expect, it } from "vitest";
import {
  demoAreas,
  demoDeliveryStaff,
  demoHouseholds,
  demoImpactMetrics,
  demoProducts,
  demoWholesalers,
  getDemoMonthlySavingsPaisa,
} from "@/mock/demo-scenario";

describe("typed demo seed data", () => {
  it("contains two areas, forty households, and three delivery staff", () => {
    expect(demoAreas).toHaveLength(2);
    expect(demoHouseholds).toHaveLength(40);
    expect(new Set(demoHouseholds.map(({ areaId }) => areaId)).size).toBe(2);
    expect(demoDeliveryStaff).toHaveLength(3);
    expect(demoHouseholds.every(({ demo }) => demo)).toBe(true);
  });

  it("includes sealed household items, one perishable, and a B2B carton", () => {
    expect(demoProducts).toHaveLength(5);
    expect(demoProducts.filter(({ pool }) => pool === "household")).toHaveLength(4);
    expect(demoProducts.filter(({ pool }) => pool === "b2b")).toHaveLength(1);
    expect(demoProducts.filter(({ perishable }) => perishable)).toHaveLength(1);
    expect(demoProducts.every(({ packaging, retailReference, demo }) =>
      packaging === "factory-sealed"
      && (retailReference.source === "DAM" || retailReference.source === "TCB")
      && /^\d{4}-\d{2}-\d{2}$/.test(retailReference.asOf)
      && demo,
    )).toBe(true);
  });

  it("provides three distinct wholesalers and seeded household impact metrics", () => {
    expect(demoWholesalers).toHaveLength(3);
    expect(new Set(demoWholesalers.map(({ reliabilityScore }) => reliabilityScore)).size).toBe(3);
    expect(new Set(demoWholesalers.map(({ bidPricePaisa }) => bidPricePaisa)).size).toBe(3);
    expect(demoImpactMetrics.perUnitPriceReduction.value).not.toBeNull();
    expect(demoImpactMetrics.vulnerableHouseholds.value?.count).toBe(8);
  });

  it("calculates monthly savings from the dated demo campaign records", () => {
    expect(getDemoMonthlySavingsPaisa("2026-12")).toBe(235500);
    expect(getDemoMonthlySavingsPaisa("2026-12", true)).toBe(250500);
    expect(getDemoMonthlySavingsPaisa("2027-01")).toBeNull();
    expect(() => getDemoMonthlySavingsPaisa("Dec 2026")).toThrow(RangeError);
  });
});
