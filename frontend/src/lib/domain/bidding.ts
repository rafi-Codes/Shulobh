import { AWARD_WEIGHTS } from "@/mock/assumptions";
import { assertFiniteNonNegative, assertPositiveSafeInteger } from "@/lib/domain/validation";

export type BidForScoring = {
  id: string;
  pricePaisa: number;
  reliabilityScore: number;
  distanceKm: number;
};

export type RankedBidScore = {
  bidId: string;
  rank: number;
  score: number;
  priceScore: number;
  reliabilityScore: number;
  distanceScore: number;
};

export type BidRank = {
  rank: number;
  total: number;
};

export type BidRankBand = "top" | "middle" | "bottom";

export function getBidRankBand(rank: number, total: number): BidRankBand {
  if (!Number.isInteger(rank) || !Number.isInteger(total) || rank < 1 || total < 1 || rank > total) {
    throw new RangeError("Bid rank and total must be valid positive integers.");
  }
  if (total === 1) return "top";
  const topEnd = Math.ceil(total / 3);
  const middleEnd = Math.ceil((total * 2) / 3);
  if (rank <= topEnd) return "top";
  if (rank <= middleEnd) return "middle";
  return "bottom";
}

export type BidScores = {
  ranked: RankedBidScore[];
  rankFor: (bidId: string) => BidRank | undefined;
};

export function scoreBids(bids: readonly BidForScoring[]): BidScores {
  const ids = new Set<string>();
  bids.forEach((bid) => {
    if (bid.id.trim().length === 0 || ids.has(bid.id)) {
      throw new RangeError("Bid IDs must be non-empty and unique.");
    }
    ids.add(bid.id);
    assertPositiveSafeInteger(bid.pricePaisa, `Bid price for ${bid.id}`);
    assertFiniteNonNegative(bid.distanceKm, `Distance for ${bid.id}`);
    if (!Number.isFinite(bid.reliabilityScore)
      || bid.reliabilityScore < 0
      || bid.reliabilityScore > 1) {
      throw new RangeError(`Reliability score for ${bid.id} must be between 0 and 1.`);
    }
  });

  if (bids.length === 0) {
    return { ranked: [], rankFor: () => undefined };
  }

  const lowestBid = Math.min(...bids.map(({ pricePaisa }) => pricePaisa));
  const minDistance = Math.min(...bids.map(({ distanceKm }) => distanceKm));
  const maxDistance = Math.max(...bids.map(({ distanceKm }) => distanceKm));
  // ASSUMPTION: confirm with team. Reliability is already 0-1; distance uses min-max normalization, with equal distances scoring 1.
  const ranked = bids.map((bid) => {
    const priceScore = lowestBid / bid.pricePaisa;
    const distanceScore = maxDistance === minDistance
      ? 1
      : (maxDistance - bid.distanceKm) / (maxDistance - minDistance);
    const score = priceScore * AWARD_WEIGHTS.price
      + bid.reliabilityScore * AWARD_WEIGHTS.reliability
      + distanceScore * AWARD_WEIGHTS.distance;
    return {
      bidId: bid.id,
      score,
      priceScore,
      reliabilityScore: bid.reliabilityScore,
      distanceScore,
    };
  }  // ASSUMPTION: confirm with team. Exact score ties use lexical bid ID order for deterministic ranks.
  ).sort((a, b) =>
    b.score - a.score
    || (a.bidId < b.bidId ? -1 : a.bidId > b.bidId ? 1 : 0),
  ).map((bid, index) => ({ ...bid, rank: index + 1 }));

  return {
    ranked,
    rankFor: (bidId) => {
      const bid = ranked.find((entry) => entry.bidId === bidId);
      return bid ? { rank: bid.rank, total: ranked.length } : undefined;
    },
  };
}
