import { describe, expect, it } from "vitest";
import { getBidRankBand, scoreBids } from "@/lib/domain/bidding";

describe("scoreBids", () => {
  it("returns broad rank ranges instead of exact competitor positions", () => {
    expect(getBidRankBand(1, 3)).toBe("top");
    expect(getBidRankBand(2, 3)).toBe("middle");
    expect(getBidRankBand(3, 3)).toBe("bottom");
    expect(getBidRankBand(1, 1)).toBe("top");
  });

  it("scores and ranks using 70/20/10 while exposing rank-only feedback", () => {
    const result = scoreBids([
      { id: "A", pricePaisa: 10000, reliabilityScore: 0.5, distanceKm: 1 },
      { id: "B", pricePaisa: 9000, reliabilityScore: 0.8, distanceKm: 2 },
      { id: "C", pricePaisa: 11000, reliabilityScore: 1, distanceKm: 0 },
    ]);

    expect(result.ranked[0].bidId).toBe("C");
    expect(result.ranked[0].score).toBeCloseTo((9000 / 11000) * 0.7 + 0.2 + 0.1);
    expect(result.rankFor("A")).toEqual({ rank: 3, total: 3 });
    expect(result.rankFor("missing")).toBeUndefined();
    expect(result.ranked[0]).not.toHaveProperty("pricePaisa");
  });

  it("assigns every bidder a full distance score when distances are equal", () => {
    const result = scoreBids([
      { id: "B", pricePaisa: 10000, reliabilityScore: 1, distanceKm: 2 },
      { id: "A", pricePaisa: 10000, reliabilityScore: 1, distanceKm: 2 },
    ]);
    expect(result.ranked.map(({ bidId, distanceScore }) => [bidId, distanceScore])).toEqual([
      ["A", 1],
      ["B", 1],
    ]);
  });

  it("handles an empty bid round without inventing a rank", () => {
    const result = scoreBids([]);
    expect(result.ranked).toEqual([]);
    expect(result.rankFor("any")).toBeUndefined();
  });

  it("rejects invalid normalized reliability scores", () => {
    expect(() => scoreBids([
      { id: "invalid", pricePaisa: 1000, reliabilityScore: 101, distanceKm: 2 },
    ])).toThrow(RangeError);
  });
});
