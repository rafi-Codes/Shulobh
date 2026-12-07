import { B2B_WEIGHT_TIERS } from "@/mock/assumptions";
import {
  assertFiniteNonNegative,
  assertNonNegativeSafeInteger,
  assertPositiveSafeInteger,
} from "@/lib/domain/validation";

export type DeliveryMode = "household" | "b2b";

export type DeliveryItem = {
  id: string;
  units: number;
  pledgeOrder: number;
  weightKg?: number;
};

export type DeliveryShare = {
  id: string;
  paisa: number;
};

function b2bTierFee(weightKg: number): number {
  const tier = B2B_WEIGHT_TIERS.find(({ maxWeightKg }) => weightKg <= maxWeightKg);
  if (!tier) {
    throw new RangeError("No B2B delivery tier matches the order weight.");
  }
  return tier.feePaisa;
}

export function splitDelivery(
  totalPaisa: number,
  items: readonly DeliveryItem[],
  mode: DeliveryMode,
): DeliveryShare[] {
  assertNonNegativeSafeInteger(totalPaisa, "Delivery total");
  if (mode !== "household" && mode !== "b2b") {
    throw new TypeError("Delivery mode must be household or b2b.");
  }

  if (items.length === 0) {
    if (totalPaisa === 0) return [];
    throw new RangeError("A non-zero delivery total needs at least one recipient.");
  }

  const seenIds = new Set<string>();
  const weightedItems = items.map((item, index) => {
    if (item.id.trim().length === 0 || seenIds.has(item.id)) {
      throw new RangeError("Delivery item IDs must be non-empty and unique.");
    }
    seenIds.add(item.id);
    assertPositiveSafeInteger(item.units, `Units for ${item.id}`);
    assertNonNegativeSafeInteger(item.pledgeOrder, `Pledge order for ${item.id}`);

    let weight: number;
    if (mode === "household") {
      weight = item.units;
    } else {
      if (item.weightKg === undefined) {
        throw new RangeError(`Weight is required for B2B delivery item ${item.id}.`);
      }
      assertFiniteNonNegative(item.weightKg, `Weight for ${item.id}`);
      if (item.weightKg === 0) {
        throw new RangeError(`Weight for ${item.id} must be greater than zero.`);
      }
      weight = b2bTierFee(item.weightKg);
    }

    return { ...item, index, weight };
  });

  // ASSUMPTION: confirm with team. B2B total delivery is prorated by each order's configured weight-tier fee.
  const totalWeight = weightedItems.reduce((sum, item) => sum + item.weight, 0);
  if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
    throw new RangeError("Delivery allocation weights must have a finite positive sum.");
  }

  const allocations = weightedItems.map((item) => {
    const exactShare = (totalPaisa * item.weight) / totalWeight;
    const floorShare = Math.floor(exactShare);
    return {
      ...item,
      paisa: floorShare,
      remainder: exactShare - floorShare,
    };
  });
  const remainderPaisa = totalPaisa - allocations.reduce((sum, item) => sum + item.paisa, 0);

  const remainderOrder = [...allocations].sort((a, b) =>
    b.remainder - a.remainder
    || a.pledgeOrder - b.pledgeOrder
    || a.index - b.index,
  );
  for (let index = 0; index < remainderPaisa; index += 1) {
    remainderOrder[index].paisa += 1;
  }

  return allocations
    .sort((a, b) => a.index - b.index)
    .map(({ id, paisa }) => ({ id, paisa }));
}

export type WaitlistEntry = {
  id: string;
  quantity: number;
  rank: number;
};

export type WaitlistPromotion = {
  confirmedUnits: number;
  promoted: WaitlistEntry[];
  remaining: WaitlistEntry[];
};

export function promoteFromWaitlist(
  confirmedUnits: number,
  moq: number,
  waitlist: readonly WaitlistEntry[],
): WaitlistPromotion {
  assertNonNegativeSafeInteger(confirmedUnits, "Confirmed units");
  assertPositiveSafeInteger(moq, "MOQ");
  if (confirmedUnits > moq) {
    throw new RangeError("Confirmed units cannot exceed MOQ during promotion.");
  }

  const ids = new Set<string>();
  const ranks = new Set<number>();
  const ordered = waitlist.map((entry, index) => {
    if (entry.id.trim().length === 0 || ids.has(entry.id)) {
      throw new RangeError("Waitlist IDs must be non-empty and unique.");
    }
    if (ranks.has(entry.rank)) {
      throw new RangeError("Waitlist ranks must be unique.");
    }
    ids.add(entry.id);
    ranks.add(entry.rank);
    assertPositiveSafeInteger(entry.quantity, `Waitlist quantity for ${entry.id}`);
    assertPositiveSafeInteger(entry.rank, `Waitlist rank for ${entry.id}`);
    return { ...entry, index };
  }).sort((a, b) => a.rank - b.rank || a.index - b.index);

  // ASSUMPTION: confirm with team. Preserve strict FIFO when the first pledge cannot fit remaining MOQ.
  let availableUnits = moq - confirmedUnits;
  let promotedUnits = 0;
  const promoted: WaitlistEntry[] = [];
  let firstUnfilledIndex = ordered.length;

  for (let index = 0; index < ordered.length; index += 1) {
    const entry = ordered[index];
    if (entry.quantity > availableUnits) {
      firstUnfilledIndex = index;
      break;
    }
    promoted.push({ id: entry.id, quantity: entry.quantity, rank: entry.rank });
    promotedUnits += entry.quantity;
    availableUnits -= entry.quantity;
  }

  const remaining = ordered
    .slice(firstUnfilledIndex)
    .map(({ id, quantity, rank }) => ({ id, quantity, rank }));
  return { confirmedUnits: confirmedUnits + promotedUnits, promoted, remaining };
}
