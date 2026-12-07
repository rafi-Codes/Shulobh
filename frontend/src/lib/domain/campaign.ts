import {
  HOUSEHOLD_UNIT_CAP_PER_SKU,
  LOCK_IN_FINAL_HOURS,
  LOCK_IN_POOL_PCT,
  WAITLIST_BUFFER_PCT,
} from "@/mock/assumptions";
import {
  assertDate,
  assertFiniteNonNegative,
  assertNonNegativeSafeInteger,
  assertPositiveSafeInteger,
} from "@/lib/domain/validation";

export type FinalPriceState = "below_ceiling" | "at_ceiling" | "all_above_ceiling";

export type FinalPrice = {
  state: FinalPriceState;
  price: number;
};

export type OrderCost = {
  productPaisa: number;
  deliverySharePaisa: number;
  platformFeePaisa: number;
  totalPaisa: number;
};

export function calculateOrderTotal(
  unitPricePaisa: number,
  quantity: number,
  deliverySharePaisa: number,
  platformFeePaisa: number,
): OrderCost {
  assertPositiveSafeInteger(unitPricePaisa, "Unit price");
  assertPositiveSafeInteger(quantity, "Quantity");
  assertNonNegativeSafeInteger(deliverySharePaisa, "Delivery share");
  assertNonNegativeSafeInteger(platformFeePaisa, "Platform fee");
  const productPaisa = unitPricePaisa * quantity;
  const totalPaisa = productPaisa + deliverySharePaisa + platformFeePaisa;
  if (!Number.isSafeInteger(productPaisa) || !Number.isSafeInteger(totalPaisa)) {
    throw new RangeError("Order total exceeds the safe integer range.");
  }
  return { productPaisa, deliverySharePaisa, platformFeePaisa, totalPaisa };
}

export function resolveFinalPrice(ceiling: number, bids: readonly number[]): FinalPrice {
  assertPositiveSafeInteger(ceiling, "Price ceiling");
  if (bids.length === 0) {
    throw new RangeError("At least one bid is required to resolve a final price.");
  }
  bids.forEach((bid) => assertPositiveSafeInteger(bid, "Bid price"));

  const lowestBid = Math.min(...bids);
  if (lowestBid < ceiling) return { state: "below_ceiling", price: lowestBid };
  if (lowestBid === ceiling) return { state: "at_ceiling", price: ceiling };
  return { state: "all_above_ceiling", price: lowestBid };
}

export type PledgeStatus = {
  state: "confirmed" | "waitlisted" | "full";
  confirmedUnits: number;
  waitlistedUnits: number;
  rejectedUnits: number;
  rank?: number;
};

export function pledgeStatus(
  confirmedUnits: number,
  moq: number,
  quantity: number,
  bufferPct = WAITLIST_BUFFER_PCT,
  waitlistedUnits = 0,
  waitlistedPledgeCount = 0,
): PledgeStatus {
  assertNonNegativeSafeInteger(confirmedUnits, "Confirmed units");
  assertPositiveSafeInteger(moq, "MOQ");
  assertPositiveSafeInteger(quantity, "Pledge quantity");
  assertFiniteNonNegative(bufferPct, "Waitlist buffer percentage");
  assertNonNegativeSafeInteger(waitlistedUnits, "Waitlisted units");
  assertNonNegativeSafeInteger(waitlistedPledgeCount, "Waitlisted pledge count");
  if (bufferPct < 100) {
    throw new RangeError("Waitlist buffer percentage cannot be less than 100.");
  }

  const confirmedCapacity = Math.max(0, moq - confirmedUnits);
  // ASSUMPTION: confirm with team. A multi-unit pledge may be split across confirmed and waitlisted units.
  const confirmed = Math.min(quantity, confirmedCapacity);
  const bufferCapacity = Math.floor((moq * bufferPct) / 100);
  const waitlistCapacity = Math.max(
    0,
    bufferCapacity - confirmedUnits - waitlistedUnits - confirmed,
  );
  const waitlisted = Math.min(quantity - confirmed, waitlistCapacity);
  const rejected = quantity - confirmed - waitlisted;

  if (waitlisted > 0) {
    return {
      state: "waitlisted",
      confirmedUnits: confirmed,
      waitlistedUnits: waitlisted,
      rejectedUnits: rejected,
      rank: waitlistedPledgeCount + 1,
    };
  }
  return {
    state: rejected > 0 ? "full" : "confirmed",
    confirmedUnits: confirmed,
    waitlistedUnits: 0,
    rejectedUnits: rejected,
  };
}

export function isLockedIn(
  poolPct: number,
  now: number | Date,
  deadline: number | Date,
  lockInPct = LOCK_IN_POOL_PCT,
  finalHours = LOCK_IN_FINAL_HOURS,
): boolean {
  assertFiniteNonNegative(poolPct, "Pool percentage");
  assertFiniteNonNegative(lockInPct, "Lock-in percentage");
  assertFiniteNonNegative(finalHours, "Final lock-in hours");
  const nowTimestamp = assertDate(now, "Current time");
  const deadlineTimestamp = assertDate(deadline, "Deadline");
  return poolPct >= lockInPct
    || deadlineTimestamp - nowTimestamp <= finalHours * 60 * 60 * 1000;
}

export type QuantityRole = "household" | "b2b";

export type CapResult = {
  allowed: boolean;
  sku: string;
  requestedTotal: number;
  maximum: number | null;
  remaining: number | null;
};

export function enforceCap(
  role: QuantityRole,
  sku: string,
  quantity: number,
  existing: Readonly<Record<string, number>>,
  b2bCap?: number,
): CapResult {
  if (role !== "household" && role !== "b2b") {
    throw new TypeError("Role must be household or b2b.");
  }
  if (sku.trim().length === 0) {
    throw new RangeError("SKU must be non-empty.");
  }
  assertPositiveSafeInteger(quantity, "Requested quantity");
  const existingQuantity = existing[sku] ?? 0;
  assertNonNegativeSafeInteger(existingQuantity, `Existing quantity for ${sku}`);

  const maximum = role === "household"
    ? HOUSEHOLD_UNIT_CAP_PER_SKU
    : b2bCap;
  // ASSUMPTION: confirm with team. B2B cap is supplied by the pool or SKU because no numeric limit is specified.
  if (maximum !== undefined && maximum !== null) {
    assertPositiveSafeInteger(maximum, "B2B quantity cap");
  }
  const requestedTotal = existingQuantity + quantity;
  if (!Number.isSafeInteger(requestedTotal)) {
    throw new RangeError("Total requested quantity exceeds the safe integer range.");
  }
  const remaining = maximum === undefined ? null : Math.max(0, maximum - existingQuantity);
  return {
    allowed: maximum === undefined || requestedTotal <= maximum,
    sku,
    requestedTotal,
    maximum: maximum ?? null,
    remaining,
  };
}

export function householdSavings(
  role: QuantityRole,
  retailPricePaisa: number,
  finalPricePaisa: number,
  quantity: number,
  deliverySharePaisa: number,
  platformFeePaisa: number,
): number | null {
  if (role !== "household" && role !== "b2b") {
    throw new TypeError("Role must be household or b2b.");
  }
  if (role === "b2b") return null;

  assertPositiveSafeInteger(retailPricePaisa, "Retail price");
  assertPositiveSafeInteger(finalPricePaisa, "Final price");
  assertPositiveSafeInteger(quantity, "Quantity");
  assertNonNegativeSafeInteger(deliverySharePaisa, "Delivery share");
  assertNonNegativeSafeInteger(platformFeePaisa, "Platform fee");
  const savings = (retailPricePaisa - finalPricePaisa) * quantity
    - deliverySharePaisa
    - platformFeePaisa;
  if (!Number.isSafeInteger(savings)) {
    throw new RangeError("Household savings exceed the safe integer range.");
  }
  return savings;
}
