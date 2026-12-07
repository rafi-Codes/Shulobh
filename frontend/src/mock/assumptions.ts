// ASSUMPTION: confirm with team. Minimal platform fee per order.
export const PLATFORM_FEE_PAISA = 1000;

// ASSUMPTION: confirm with team. Household unit cap per SKU.
export const HOUSEHOLD_UNIT_CAP_PER_SKU = 2;

// ASSUMPTION: confirm with team. Chosen inside the specified household pledge range.
export const HOUSEHOLD_PLEDGE_WINDOW_HOURS = 30;

// ASSUMPTION: confirm with team. B2B pledge window from the specification.
export const B2B_PLEDGE_WINDOW_HOURS = 48;

export const PERISHABLE_PAYMENT_WINDOW_HOURS = 2;

// ASSUMPTION: confirm with team. Household delivery is allocated at 20 taka per unit.
export const HOUSEHOLD_DELIVERY_SHARE_PAISA = 2000;

// ASSUMPTION: confirm with team. Lock-in occurs at this pool fill percentage.
export const LOCK_IN_POOL_PCT = 90;

// ASSUMPTION: confirm with team. Lock-in occurs within this many final hours.
export const LOCK_IN_FINAL_HOURS = 4;

// ASSUMPTION: confirm with team. Waitlist extends to this percentage of MOQ.
export const WAITLIST_BUFFER_PCT = 110;

// ASSUMPTION: confirm with team. Entrepreneur start-campaign commitment.
export const B2B_START_COMMIT_PCT = 20;

// ASSUMPTION: confirm with team. Sealed bidding window.
export const BIDDING_WINDOW_HOURS = 4;

// ASSUMPTION: confirm with team. Award target after bidding closes.
export const AWARD_WITHIN_HOURS = 2;

// ASSUMPTION: confirm with team. Winning bid binding period.
export const BID_BINDING_HOURS = 12;

// ASSUMPTION: confirm with team. Auto-award scoring weights.
export const AWARD_WEIGHTS = {
  price: 0.7,
  reliability: 0.2,
  distance: 0.1,
} as const;

// ASSUMPTION: confirm with team. Maximum distance for a zone merge.
export const MERGE_MAX_KM = 3;

// ASSUMPTION: confirm with team. Merge delivery must stay strictly below this savings share.
export const MERGE_MAX_ADDED_DELIVERY_PCT_OF_SAVINGS = 30;

// ASSUMPTION: confirm with team. One permitted 24-hour extension.
export const EXTEND_HOURS = 24;

// ASSUMPTION: confirm with team. Maximum failed delivery attempts.
export const FAILED_ATTEMPTS_MAX = 3;

// ASSUMPTION: confirm with team. Dry-goods re-delivery fee for the second attempt.
export const REDELIVERY_FEE_PAISA = 3000;

// ASSUMPTION: confirm with team. Pre-paid cancellation penalty is capped at one delivery share.
export const PREPAID_CANCEL_PENALTY_CAP = 1;

// ASSUMPTION: confirm with team. The 20 kg boundary belongs to the first tier.
export const B2B_WEIGHT_TIERS = [
  { maxWeightKg: 20, feePaisa: 6000 },
  { maxWeightKg: 50, feePaisa: 15000 },
  { maxWeightKg: Number.POSITIVE_INFINITY, feePaisa: 30000 },
] as const;

// ASSUMPTION: confirm with team. Pay model is specified, but monetary amounts are not.
export const DELIVERY_STAFF_PAY = {
  basis: "base_fee_per_stop_plus_distance_band",
  baseFeePerStopPaisa: null,
  distanceBandSupplementPaisa: null,
} as const;

// ASSUMPTION: confirm with team. Product suggestion demand threshold.
export const SUGGEST_PRODUCT_THRESHOLD = 15;
