import { afterEach, describe, expect, it } from "vitest";
import { resetDemo, useDemoStore } from "@/store/demo-store";

describe("client-only demo store flow", () => {
  afterEach(() => resetDemo());

  it("runs pledge, neighbors, lock-in, bidding, award, dispatch, and code handover", () => {
    const store = useDemoStore.getState();
    const initialSavings = store.impact.householdSavings.value;
    expect(store.demoFlow.confirmedUnits).toBe(62);
    store.pledge(2);
    expect(useDemoStore.getState().demoFlow.confirmedUnits).toBe(64);

    useDemoStore.getState().simulateNeighborsJoin();
    expect(useDemoStore.getState().demoFlow.neighborUnitsJoined).toBe(26);
    useDemoStore.getState().lockIn();
    useDemoStore.getState().submitDemoBids();
    useDemoStore.getState().autoAward();

    expect(useDemoStore.getState().demoFlow).toMatchObject({
      stage: "awarded",
      winningBidId: "demo-wholesaler-a",
      finalPricePaisa: 80000,
    });

    useDemoStore.getState().dispatch();
    expect(() => useDemoStore.getState().handoverDeliveryCode("0000")).toThrow(
      "The demo delivery code is incorrect.",
    );
    useDemoStore.getState().handoverDeliveryCode("4729");
    expect(useDemoStore.getState().demoFlow.stage).toBe("delivered");
    expect(useDemoStore.getState().delivered).toBe(true);
    expect(useDemoStore.getState().impact.householdSavings.value).not.toEqual(initialSavings);
  });

  it("rejects out-of-order actions and quantities above the household cap", () => {
    expect(() => useDemoStore.getState().simulateNeighborsJoin()).toThrow(
      "Simulate neighbors after placing the demo pledge.",
    );
    expect(() => useDemoStore.getState().pledge(3)).toThrow(
      "The demo pledge exceeds the household per-SKU cap.",
    );
  });

  it("resetDemo clears the flow and restores seeded impact values", () => {
    useDemoStore.getState().pledge(2);
    useDemoStore.getState().resetDemo();

    expect(useDemoStore.getState().demoFlow).toMatchObject({
      stage: "collecting",
      confirmedUnits: 62,
      pledgedQuantity: 0,
    });
    expect(useDemoStore.getState().pledged).toBe(false);
  });

  it("moves an unpaid perishable pledge to the waitlist when its real payment deadline expires", () => {
    useDemoStore.getState().recordPledge("mirpur-milk", "household", 1, {
      state: "confirmed",
      confirmedUnits: 1,
      waitlistedUnits: 0,
      rejectedUnits: 0,
    }, true);
    const deadline = useDemoStore.getState().lastPledge?.paymentExpiresAt;
    expect(deadline).not.toBeNull();

    useDemoStore.getState().expirePerishablePayment(deadline ?? 0);

    expect(useDemoStore.getState().lastPledge).toMatchObject({
      status: {
        state: "waitlisted",
        confirmedUnits: 0,
        waitlistedUnits: 1,
        rejectedUnits: 0,
        rank: 1,
      },
    });
  });

  it("keeps a completed mock perishable payment confirmed after the deadline", () => {
    useDemoStore.getState().recordPledge("mirpur-milk", "household", 1, {
      state: "confirmed",
      confirmedUnits: 1,
      waitlistedUnits: 0,
      rejectedUnits: 0,
    }, true);
    useDemoStore.getState().completeMockPayment();
    const deadline = useDemoStore.getState().lastPledge?.paymentExpiresAt;

    useDemoStore.getState().expirePerishablePayment(deadline ?? 0);

    expect(useDemoStore.getState().lastPledge).toMatchObject({
      status: { state: "confirmed", confirmedUnits: 1 },
      paid: true,
    });
  });
});
