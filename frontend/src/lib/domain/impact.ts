import { assertDateString, assertNonNegativeSafeInteger, assertPositiveSafeInteger } from "@/lib/domain/validation";
import { householdSavings } from "@/lib/domain/campaign";

export type ImpactReferenceSource = "DAM" | "TCB";
export type VolumeUnit = "kg" | "L";

export type ImpactCampaign = {
  retailPricePaisa: number;
  finalPricePaisa: number;
  householdQuantity: number;
  householdOrders: number;
  totalDeliverySharePaisa: number;
  totalPlatformFeePaisa: number;
  source: ImpactReferenceSource;
  asOf: string;
};

export type VulnerabilitySurveyAggregate = {
  vulnerableHouseholds: number;
  surveyedHouseholds: number;
  asOf: string;
};

export type DeliveredFoodVolume = {
  quantity: number;
  unit: VolumeUnit;
  asOf: string;
};

export type EntrepreneurImpact = {
  unlockedMoq: boolean;
  marginSavedPaisa: number;
  asOf: string;
};

export type ImpactMetric<T> = {
  value: T;
  formulaKey: string;
  source: string;
  asOf: string | null;
};

export type ImpactMetricsInput = {
  campaigns: readonly ImpactCampaign[];
  survey?: VulnerabilitySurveyAggregate;
  deliveredFood: readonly DeliveredFoodVolume[];
  entrepreneurs: readonly EntrepreneurImpact[];
};

export type ImpactMetrics = {
  perUnitPriceReduction: ImpactMetric<{
    averagePaisa: number;
    percent: number;
  } | null>;
  householdSavings: ImpactMetric<{
    totalPaisa: number;
    perHouseholdPaisa: number;
  } | null>;
  vulnerableHouseholds: ImpactMetric<{
    count: number;
    surveyedCount: number;
    percentOfSurveyed: number;
  } | null>;
  essentialFoodVolume: ImpactMetric<Array<{
    quantity: number;
    unit: VolumeUnit;
  }> | null>;
  microEntrepreneursEnabled: ImpactMetric<{
    count: number;
    averageMarginSavedPaisa: number;
  } | null>;
};

function getLatestDate(dates: readonly string[]): string | null {
  if (dates.length === 0) return null;
  const sorted = dates.slice().sort();
  return sorted[sorted.length - 1];
}

function assertCampaign(campaign: ImpactCampaign): void {
  assertPositiveSafeInteger(campaign.retailPricePaisa, "Retail price");
  assertPositiveSafeInteger(campaign.finalPricePaisa, "Final price");
  assertPositiveSafeInteger(campaign.householdQuantity, "Household quantity");
  assertPositiveSafeInteger(campaign.householdOrders, "Household order count");
  assertNonNegativeSafeInteger(campaign.totalDeliverySharePaisa, "Total delivery share");
  assertNonNegativeSafeInteger(campaign.totalPlatformFeePaisa, "Total platform fee");
  assertDateString(campaign.asOf, "Campaign reference date");
  if (campaign.source !== "DAM" && campaign.source !== "TCB") {
    throw new TypeError("Impact campaign source must be DAM or TCB.");
  }
}

export function impactMetrics(input: ImpactMetricsInput): ImpactMetrics {
  input.campaigns.forEach(assertCampaign);
  input.deliveredFood.forEach((item) => {
    assertPositiveSafeInteger(item.quantity, "Delivered food quantity");
    assertDateString(item.asOf, "Delivered food date");
    if (item.unit !== "kg" && item.unit !== "L") {
      throw new TypeError("Delivered food unit must be kg or L.");
    }
  });
  input.entrepreneurs.forEach((item) => {
    assertNonNegativeSafeInteger(item.marginSavedPaisa, "Entrepreneur margin saved");
    assertDateString(item.asOf, "Entrepreneur data date");
  });
  if (input.survey) {
    assertNonNegativeSafeInteger(input.survey.vulnerableHouseholds, "Vulnerable household count");
    assertNonNegativeSafeInteger(input.survey.surveyedHouseholds, "Surveyed household count");
    assertDateString(input.survey.asOf, "Survey date");
    if (input.survey.vulnerableHouseholds > input.survey.surveyedHouseholds) {
      throw new RangeError("Vulnerable household count cannot exceed survey responses.");
    }
  }

  const campaignUnits = input.campaigns.reduce((sum, item) => sum + item.householdQuantity, 0);
  const retailTotal = input.campaigns.reduce(
    (sum, item) => sum + item.retailPricePaisa * item.householdQuantity,
    0,
  );
  const reductionTotal = input.campaigns.reduce(
    (sum, item) => sum + (item.retailPricePaisa - item.finalPricePaisa) * item.householdQuantity,
    0,
  );
  const totalSavingsPaisa = input.campaigns.reduce((sum, item) => {
    const saved = householdSavings(
      "household",
      item.retailPricePaisa,
      item.finalPricePaisa,
      item.householdQuantity,
      item.totalDeliverySharePaisa,
      item.totalPlatformFeePaisa,
    );
    return sum + (saved ?? 0);
  }, 0);
  const householdCount = input.campaigns.reduce((sum, item) => sum + item.householdOrders, 0);
  const campaignSources = Array.from(new Set(input.campaigns.map(({ source }) => source))).sort();
  const campaignDates = input.campaigns.map(({ asOf }) => asOf);
  const campaignSource = campaignSources.length > 0 ? campaignSources.join(" + ") : "no reference data";
  const campaignAsOf = getLatestDate(campaignDates);
  const campaignsAreValid = input.campaigns.length > 0
    && campaignUnits > 0
    && Number.isSafeInteger(retailTotal)
    && Number.isSafeInteger(reductionTotal)
    && Number.isSafeInteger(totalSavingsPaisa)
    && Number.isSafeInteger(householdCount);

  const volumes = new Map<VolumeUnit, number>();
  input.deliveredFood.forEach(({ quantity, unit }) => {
    volumes.set(unit, (volumes.get(unit) ?? 0) + quantity);
  });
  const volumeRows = Array.from(volumes, ([unit, quantity]) => ({ unit, quantity }))
    .sort((a, b) => a.unit.localeCompare(b.unit));

  const unlockedEntrepreneurs = input.entrepreneurs.filter(({ unlockedMoq }) => unlockedMoq);
  const averageMarginSaved = unlockedEntrepreneurs.length > 0
    ? Math.round(
      unlockedEntrepreneurs.reduce((sum, item) => sum + item.marginSavedPaisa, 0)
        / unlockedEntrepreneurs.length,
    )
    : 0;

  return {
    perUnitPriceReduction: {
      value: campaignsAreValid
        ? {
            averagePaisa: Math.round(reductionTotal / campaignUnits),
            percent: Math.round((reductionTotal / retailTotal) * 10000) / 100,
          }
        : null,
      formulaKey: "retail_minus_final_price_weighted_by_household_units",
      source: campaignSource,
      asOf: campaignAsOf,
    },
    householdSavings: {
      value: campaignsAreValid
        ? {
            totalPaisa: totalSavingsPaisa,
            perHouseholdPaisa: householdCount > 0
              ? Math.round(totalSavingsPaisa / householdCount)
              : 0,
          }
        : null,
      formulaKey: "price_reduction_times_units_minus_delivery_and_platform_fee",
      source: campaignSource,
      asOf: campaignAsOf,
    },
    vulnerableHouseholds: {
      value: input.survey
        ? {
            count: input.survey.vulnerableHouseholds,
            surveyedCount: input.survey.surveyedHouseholds,
            percentOfSurveyed: input.survey.surveyedHouseholds > 0
              ? Math.round(
                (input.survey.vulnerableHouseholds / input.survey.surveyedHouseholds) * 10000,
              ) / 100
              : 0,
          }
        : null,
      formulaKey: "aggregated_vulnerable_households_from_unlinked_post_delivery_survey",
      source: input.survey ? "unlinked post-delivery survey aggregate" : "no survey data",
      asOf: input.survey?.asOf ?? null,
    },
    essentialFoodVolume: {
      value: input.deliveredFood.length > 0 ? volumeRows : null,
      formulaKey: "sum_household_delivered_quantity_grouped_by_mass_or_volume_unit",
      source: input.deliveredFood.length > 0 ? "household delivery records" : "no delivery data",
      asOf: getLatestDate(input.deliveredFood.map(({ asOf }) => asOf)),
    },
    microEntrepreneursEnabled: {
      value: input.entrepreneurs.length > 0
        ? {
            count: unlockedEntrepreneurs.length,
            averageMarginSavedPaisa: averageMarginSaved,
          }
        : null,
      formulaKey: "count_unlocked_b2b_moqs_and_average_margin_saved",
      source: input.entrepreneurs.length > 0 ? "B2B campaign records" : "no B2B data",
      asOf: getLatestDate(input.entrepreneurs.map(({ asOf }) => asOf)),
    },
  };
}
