import { impactMetrics, type ImpactMetricsInput } from "@/lib/domain/impact";
import { PLATFORM_FEE_PAISA } from "@/mock/assumptions";
import type { BidForScoring } from "@/lib/domain/bidding";

export const DEMO_DATA_LABEL = "Demo data";
export const demoDataMetadata = { label: DEMO_DATA_LABEL, invented: true } as const;

export const demoAreas = [
  { id: "mirpur-10", name: "Mirpur 10", demo: true },
  { id: "mohammadpur", name: "Mohammadpur", demo: true },
] as const;

export type DemoAreaId = (typeof demoAreas)[number]["id"];

export const demoHouseholds = Array.from({ length: 40 }, (_, index) => ({
  id: `demo-household-${String(index + 1).padStart(2, "0")}`,
  areaId: index < 24 ? "mirpur-10" as const : "mohammadpur" as const,
  householdSize: 2 + (index % 5),
  demo: true as const,
}));

export const demoDeliveryStaff = [
  { id: "demo-rider-01", displayName: "Rider Demo 1", areaId: "mirpur-10", demo: true },
  { id: "demo-rider-02", displayName: "Rider Demo 2", areaId: "mirpur-10", demo: true },
  { id: "demo-rider-03", displayName: "Rider Demo 3", areaId: "mohammadpur", demo: true },
] as const;

export type DemoProduct = {
  id: string;
  sku: string;
  name: string;
  brand: string;
  packSize: string;
  pool: "household" | "b2b";
  perishable: boolean;
  packaging: "factory-sealed";
  retailReference: {
    pricePaisa: number;
    source: "DAM" | "TCB";
    asOf: string;
  };
  demo: true;
};

export const demoProducts: readonly DemoProduct[] = [
  {
    id: "soybean-oil-5l",
    sku: "DEMO-OIL-5L",
    name: "Soybean oil",
    brand: "Demo Sun",
    packSize: "5 L bottle",
    pool: "household",
    perishable: false,
    packaging: "factory-sealed",
    retailReference: { pricePaisa: 90000, source: "TCB", asOf: "2026-12-06" },
    demo: true,
  },
  {
    id: "rice-5kg",
    sku: "DEMO-RICE-5KG",
    name: "Rice",
    brand: "Demo Grain",
    packSize: "5 kg bag",
    pool: "household",
    perishable: false,
    packaging: "factory-sealed",
    retailReference: { pricePaisa: 65000, source: "DAM", asOf: "2026-12-06" },
    demo: true,
  },
  {
    id: "spice-100g",
    sku: "DEMO-SPICE-100G",
    name: "Chili powder",
    brand: "Demo Spice",
    packSize: "100 g packet",
    pool: "household",
    perishable: false,
    packaging: "factory-sealed",
    retailReference: { pricePaisa: 12000, source: "TCB", asOf: "2026-12-05" },
    demo: true,
  },
  {
    id: "milk-1l",
    sku: "DEMO-MILK-1L",
    name: "Milk",
    brand: "Demo Dairy",
    packSize: "1 L bottle",
    pool: "household",
    perishable: true,
    packaging: "factory-sealed",
    retailReference: { pricePaisa: 9000, source: "DAM", asOf: "2026-12-06" },
    demo: true,
  },
  {
    id: "rice-carton-20kg",
    sku: "DEMO-RICE-CARTON-20KG",
    name: "Rice carton",
    brand: "Demo Grain",
    packSize: "4 × 5 kg sealed bags",
    pool: "b2b",
    perishable: false,
    packaging: "factory-sealed",
    retailReference: { pricePaisa: 260000, source: "TCB", asOf: "2026-12-06" },
    demo: true,
  },
];

export const demoWholesalers = [
  {
    id: "demo-wholesaler-a",
    name: "Demo Wholesale A",
    reliabilityScore: 0.96,
    depositPaisa: 500000,
    bidPricePaisa: 80000,
    distanceKm: 1,
    verified: true,
    demo: true,
  },
  {
    id: "demo-wholesaler-b",
    name: "Demo Wholesale B",
    reliabilityScore: 0.84,
    depositPaisa: 400000,
    bidPricePaisa: 82000,
    distanceKm: 3,
    verified: true,
    demo: true,
  },
  {
    id: "demo-wholesaler-c",
    name: "Demo Wholesale C",
    reliabilityScore: 0.92,
    depositPaisa: 450000,
    bidPricePaisa: 81000,
    distanceKm: 2,
    verified: true,
    demo: true,
  },
] as const;

export const demoScenario = {
  demo: true,
  productSku: "DEMO-OIL-5L",
  areaId: "mirpur-10",
  moq: 90,
  startingConfirmedUnits: 62,
  ceilingPricePaisa: 83000,
  deadline: "2026-12-08T12:00:00+06:00",
  deliveryCode: "4729",
  bids: demoWholesalers.map(({ id, bidPricePaisa, reliabilityScore, distanceKm }) => ({
    id,
    pricePaisa: bidPricePaisa,
    reliabilityScore,
    distanceKm,
  })) satisfies readonly BidForScoring[],
} as const;

export const demoCampaignHistory: ImpactMetricsInput["campaigns"] = [
  {
    retailPricePaisa: 90000,
    finalPricePaisa: 80000,
    householdQuantity: 34,
    householdOrders: 20,
    totalDeliverySharePaisa: 68000,
    totalPlatformFeePaisa: PLATFORM_FEE_PAISA * 20,
    source: "TCB",
    asOf: "2026-12-05",
  },
  {
    retailPricePaisa: 65000,
    finalPricePaisa: 61000,
    householdQuantity: 25,
    householdOrders: 16,
    totalDeliverySharePaisa: 50000,
    totalPlatformFeePaisa: PLATFORM_FEE_PAISA * 16,
    source: "DAM",
    asOf: "2026-12-05",
  },
  {
    retailPricePaisa: 12000,
    finalPricePaisa: 10500,
    householdQuantity: 18,
    householdOrders: 14,
    totalDeliverySharePaisa: 36000,
    totalPlatformFeePaisa: PLATFORM_FEE_PAISA * 14,
    source: "TCB",
    asOf: "2026-12-06",
  },
  {
    retailPricePaisa: 9000,
    finalPricePaisa: 8500,
    householdQuantity: 11,
    householdOrders: 11,
    totalDeliverySharePaisa: 22000,
    totalPlatformFeePaisa: PLATFORM_FEE_PAISA * 11,
    source: "DAM",
    asOf: "2026-12-06",
  },
];

export const demoVulnerabilitySurveyAggregate = {
  vulnerableHouseholds: 8,
  surveyedHouseholds: 20,
  asOf: "2026-12-06",
};

export const demoDeliveredFood = [
  { quantity: 170, unit: "kg", asOf: "2026-12-06" },
  { quantity: 45, unit: "L", asOf: "2026-12-06" },
] as const satisfies ImpactMetricsInput["deliveredFood"];

export const demoEntrepreneurHistory = [
  { unlockedMoq: true, marginSavedPaisa: 180000, asOf: "2026-12-05" },
  { unlockedMoq: true, marginSavedPaisa: 125000, asOf: "2026-12-06" },
  { unlockedMoq: false, marginSavedPaisa: 0, asOf: "2026-12-06" },
] as const satisfies ImpactMetricsInput["entrepreneurs"];

export const demoImpactInput: ImpactMetricsInput = {
  campaigns: demoCampaignHistory,
  survey: demoVulnerabilitySurveyAggregate,
  deliveredFood: demoDeliveredFood,
  entrepreneurs: demoEntrepreneurHistory,
};

export const demoImpactMetrics = impactMetrics(demoImpactInput);

function currentDemoDelivery(includeCurrentDelivery: boolean): ImpactMetricsInput["campaigns"] {
  return includeCurrentDelivery
    ? [{
        retailPricePaisa: 90000,
        finalPricePaisa: 80000,
        householdQuantity: 2,
        householdOrders: 1,
        totalDeliverySharePaisa: 4000,
        totalPlatformFeePaisa: PLATFORM_FEE_PAISA,
        source: "TCB" as const,
        asOf: "2026-12-06",
      }]
    : [];
}

function currentDemoVolume(includeCurrentDelivery: boolean): ImpactMetricsInput["deliveredFood"] {
  return includeCurrentDelivery
    ? [{ quantity: 10, unit: "L" as const, asOf: "2026-12-06" }]
    : [];
}

export function getDemoImpactMetrics(includeCurrentDelivery: boolean) {

  return impactMetrics({
    ...demoImpactInput,
    campaigns: [...demoCampaignHistory, ...currentDemoDelivery(includeCurrentDelivery)],
    deliveredFood: [...demoDeliveredFood, ...currentDemoVolume(includeCurrentDelivery)],
  });
}

export function getDemoMonthlySavingsPaisa(month: string, includeCurrentDelivery = false): number | null {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new RangeError("Month must use the YYYY-MM format.");
  }
  const campaigns = [
    ...demoCampaignHistory,
    ...currentDemoDelivery(includeCurrentDelivery),
  ].filter(({ asOf }) => asOf.startsWith(month));
  return impactMetrics({
    campaigns,
    deliveredFood: [],
    entrepreneurs: [],
  }).householdSavings.value?.totalPaisa ?? null;
}
