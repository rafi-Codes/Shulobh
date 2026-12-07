import { describe, expect, it } from "vitest";
import { splitDelivery, promoteFromWaitlist } from "@/lib/domain/delivery";

describe("splitDelivery", () => {
  it("allocates by household units and uses pledge order to break equal remainders", () => {
    const result = splitDelivery(1, [
      { id: "second", units: 1, pledgeOrder: 2 },
      { id: "first", units: 1, pledgeOrder: 1 },
    ], "household");

    expect(result).toEqual([
      { id: "second", paisa: 0 },
      { id: "first", paisa: 1 },
    ]);
  });

  it("allocates B2B delivery by the configured weight-tier fees", () => {
    expect(splitDelivery(51000, [
      { id: "small", units: 1, pledgeOrder: 1, weightKg: 20 },
      { id: "medium", units: 1, pledgeOrder: 2, weightKg: 21 },
      { id: "large", units: 1, pledgeOrder: 3, weightKg: 51 },
    ], "b2b")).toEqual([
      { id: "small", paisa: 6000 },
      { id: "medium", paisa: 15000 },
      { id: "large", paisa: 30000 },
    ]);
  });

  it("preserves the exact total for deterministic generated household allocations", () => {
    let seed = 20261207;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let trial = 0; trial < 250; trial += 1) {
      const count = Math.floor(random() * 12) + 1;
      const total = Math.floor(random() * 500000);
      const items = Array.from({ length: count }, (_, index) => ({
        id: `pledge-${index}`,
        units: Math.floor(random() * 8) + 1,
        pledgeOrder: count - index,
      }));
      const shares = splitDelivery(total, items, "household");
      expect(shares.reduce((sum, share) => sum + share.paisa, 0)).toBe(total);
      expect(shares.map(({ id }) => id)).toEqual(items.map(({ id }) => id));
    }
  });

  it("requires a positive weight for each B2B recipient", () => {
    expect(() => splitDelivery(100, [
      { id: "missing-weight", units: 1, pledgeOrder: 1 },
    ], "b2b")).toThrow(RangeError);
  });
});

describe("promoteFromWaitlist", () => {
  it("promotes complete pledges in rank order without mutating the queue", () => {
    const queue = [
      { id: "later", quantity: 1, rank: 2 },
      { id: "first", quantity: 2, rank: 1 },
      { id: "third", quantity: 1, rank: 3 },
    ];
    const result = promoteFromWaitlist(7, 10, queue);

    expect(result).toEqual({
      confirmedUnits: 10,
      promoted: [
        { id: "first", quantity: 2, rank: 1 },
        { id: "later", quantity: 1, rank: 2 },
      ],
      remaining: [{ id: "third", quantity: 1, rank: 3 }],
    });
    expect(queue[0].id).toBe("later");
  });

  it("keeps FIFO order when the first pledge does not fit", () => {
    const result = promoteFromWaitlist(8, 10, [
      { id: "first", quantity: 3, rank: 1 },
      { id: "second", quantity: 1, rank: 2 },
    ]);
    expect(result.promoted).toEqual([]);
    expect(result.remaining.map(({ id }) => id)).toEqual(["first", "second"]);
  });
});
