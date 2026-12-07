import {
  EXTEND_HOURS,
  MERGE_MAX_ADDED_DELIVERY_PCT_OF_SAVINGS,
  MERGE_MAX_KM,
} from "@/mock/assumptions";
import {
  assertFiniteNonNegative,
  assertNonNegativeSafeInteger,
} from "@/lib/domain/validation";

export type MergeInput = {
  distanceKm: number;
  /** Integer paisa. */
  addedDelivery: number;
  /** Integer paisa. */
  buyerSavings: number;
  extensionUsed?: boolean;
};

export type MergeDecision = "merge" | "extend_once" | "cancel_zero_charge";

export type MergeEvaluation = {
  decision: MergeDecision;
  extensionHours: number | null;
};

export function evaluateMerge({
  distanceKm,
  addedDelivery,
  buyerSavings,
  extensionUsed = false,
}: MergeInput): MergeEvaluation {
  assertFiniteNonNegative(distanceKm, "Merge distance");
  assertNonNegativeSafeInteger(addedDelivery, "Added delivery cost in paisa");
  assertNonNegativeSafeInteger(buyerSavings, "Buyer savings in paisa");

  // ASSUMPTION: confirm with team. Added delivery is assessed against the submitted buyer-savings value.
  const deliveryIsAffordable = buyerSavings > 0
    && addedDelivery / buyerSavings * 100
      < MERGE_MAX_ADDED_DELIVERY_PCT_OF_SAVINGS;
  if (distanceKm <= MERGE_MAX_KM && deliveryIsAffordable) {
    return { decision: "merge", extensionHours: null };
  }
  if (!extensionUsed) {
    return { decision: "extend_once", extensionHours: EXTEND_HOURS };
  }
  return { decision: "cancel_zero_charge", extensionHours: null };
}
