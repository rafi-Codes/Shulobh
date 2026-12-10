import { campaigns } from "@/mock/campaigns";
import { demoScenario, type DemoAreaId } from "@/mock/demo-scenario";

export const wholesalerDocumentKeys = ["tradeLicence", "taxIdentification", "qualityDeclaration"] as const;
export type WholesalerDocumentKey = typeof wholesalerDocumentKeys[number];
export type WholesalerDocumentStatus = "not-submitted" | "in-progress" | "cancelled" | "done";
export type WholesalerDocumentStatuses = Record<WholesalerDocumentKey, WholesalerDocumentStatus>;

export const initialWholesalerDocumentStatuses: WholesalerDocumentStatuses = {
  tradeLicence: "done",
  taxIdentification: "done",
  qualityDeclaration: "done",
};

export const unsubmittedWholesalerDocumentStatuses: WholesalerDocumentStatuses = {
  tradeLicence: "not-submitted",
  taxIdentification: "not-submitted",
  qualityDeclaration: "not-submitted",
};

export type WholesalerProfile = {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  shopNumber: string;
  streetAddress: string;
  areaId: DemoAreaId;
  serviceMapPoint: { x: number; y: number } | null;
};

export const demoWholesalerProfile: WholesalerProfile = {
  businessName: "Demo Wholesale B",
  contactName: "Demo Supplier",
  phone: "01XXX-XXXXXX",
  email: "supplier@example.com",
  shopNumber: "Shop 8",
  streetAddress: "Demo Wholesale Market",
  areaId: "mirpur-10",
  serviceMapPoint: null,
};

const demoCampaign = campaigns.find(({ id }) => id === "mirpur-oil");
if (!demoCampaign) throw new Error("The wholesaler demo round references an unknown campaign.");

export const demoLockedDemandRound = {
  id: "mirpur-oil-locked-round",
  productSku: demoScenario.productSku,
  areaId: demoScenario.areaId,
  confirmedUnits: demoScenario.moq,
  ceilingPricePaisa: demoScenario.ceilingPricePaisa,
  expectedDeliveryDate: demoCampaign.expectedDeliveryDate,
  bidWindowHours: 4,
} as const;
