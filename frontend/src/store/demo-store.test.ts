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
});
