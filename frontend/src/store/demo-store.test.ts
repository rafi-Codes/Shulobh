import { afterEach, describe, expect, it } from "vitest";
import { resetDemo, useDemoStore } from "@/store/demo-store";

describe("client-only demo store flow", () => {
  afterEach(() => resetDemo());

  it("keeps admin demo authentication separate from role selection and clears it on role switch", () => {
    expect(useDemoStore.getState().adminAuthenticated).toBe(false);
    useDemoStore.getState().setRole("admin");
    useDemoStore.getState().setSignedIn(true);
    expect(useDemoStore.getState().adminAuthenticated).toBe(false);

    useDemoStore.getState().setAdminAuthenticated(true);
    expect(useDemoStore.getState().adminAuthenticated).toBe(true);

    useDemoStore.getState().setRole("household");
    expect(useDemoStore.getState().adminAuthenticated).toBe(false);

    useDemoStore.getState().setRole("admin");
    useDemoStore.getState().setAdminAuthenticated(true);
    useDemoStore.getState().setSignedIn(false);
    expect(useDemoStore.getState().adminAuthenticated).toBe(false);
  });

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
    useDemoStore.getState().setWholesalerVerified(false);
    useDemoStore.getState().resetDemo();

    expect(useDemoStore.getState().demoFlow).toMatchObject({
      stage: "collecting",
      confirmedUnits: 62,
      pledgedQuantity: 0,
    });
    expect(useDemoStore.getState().pledged).toBe(false);
    expect(useDemoStore.getState().wholesalerVerified).toBe(true);
    expect(useDemoStore.getState().wholesalerDocumentStatuses).toEqual({
      tradeLicence: "done",
      taxIdentification: "done",
      qualityDeclaration: "done",
    });
  });

  it("tracks document statuses independently and resets them when verification changes", () => {
    const store = useDemoStore.getState();
    store.setWholesalerVerified(false);
    expect(useDemoStore.getState().wholesalerDocumentStatuses).toEqual({
      tradeLicence: "not-submitted",
      taxIdentification: "not-submitted",
      qualityDeclaration: "not-submitted",
    });

    useDemoStore.getState().setWholesalerDocumentStatus("taxIdentification", "in-progress");
    expect(useDemoStore.getState().wholesalerDocumentStatuses).toEqual({
      tradeLicence: "not-submitted",
      taxIdentification: "in-progress",
      qualityDeclaration: "not-submitted",
    });
    useDemoStore.getState().setWholesalerDocumentStatus("taxIdentification", "cancelled");
    expect(useDemoStore.getState().wholesalerDocumentStatuses.taxIdentification).toBe("cancelled");

    useDemoStore.getState().setWholesalerVerified(true);
    expect(useDemoStore.getState().wholesalerDocumentStatuses).toEqual({
      tradeLicence: "done",
      taxIdentification: "done",
      qualityDeclaration: "done",
    });
  });

  it("tracks notification reads idempotently and clears them on demo reset", () => {
    const store = useDemoStore.getState();
    store.markNotificationRead("household-pool");
    store.markNotificationRead("household-pool");
    useDemoStore.getState().markNotificationsRead(["household-order", "household-savings"]);

    expect(useDemoStore.getState().notificationReadIds).toEqual([
      "household-pool",
      "household-order",
      "household-savings",
    ]);

    useDemoStore.getState().resetDemo();
    expect(useDemoStore.getState().notificationReadIds).toEqual([]);
  });

  it("tracks notification preferences independently by role and resets them", () => {
    useDemoStore.getState().setNotificationPreference("household", "sms", false);
    useDemoStore.getState().setNotificationPreference("wholesaler", "inApp", false);

    expect(useDemoStore.getState().notificationPreferences.household).toEqual({ sms: false, inApp: true });
    expect(useDemoStore.getState().notificationPreferences.wholesaler).toEqual({ sms: true, inApp: false });

    useDemoStore.getState().resetDemo();
    expect(useDemoStore.getState().notificationPreferences.household).toEqual({ sms: true, inApp: true });
    expect(useDemoStore.getState().notificationPreferences.wholesaler).toEqual({ sms: true, inApp: true });
  });

  it("keeps rider profile changes local and resets the seeded verified demo rider", () => {
    const profile = useDemoStore.getState().deliveryRiderProfile;
    useDemoStore.getState().updateDeliveryRiderProfile({
      ...profile,
      name: "Sample Rider",
      areaId: "mohammadpur",
      verificationStatus: "pending",
      avatarDataUrl: "data:image/png;base64,c2FtcGxl",
    });

    expect(useDemoStore.getState().deliveryRiderProfile).toMatchObject({
      name: "Sample Rider",
      areaId: "mohammadpur",
      verificationStatus: "pending",
      avatarDataUrl: "data:image/png;base64,c2FtcGxl",
    });
    expect(useDemoStore.getState().deliveryRiderVerificationDocumentStatuses).toEqual({
      identityCheck: "not-submitted",
      referenceCheck: "not-submitted",
    });

    useDemoStore.getState().setDeliveryRiderVerificationDocumentStatus("identityCheck", "done");
    useDemoStore.getState().setDeliveryRiderVerificationDocumentStatus("referenceCheck", "done");
    useDemoStore.getState().updateDeliveryRiderProfile({
      ...useDemoStore.getState().deliveryRiderProfile,
      verificationStatus: "changes-requested",
    });
    expect(useDemoStore.getState().deliveryRiderVerificationDocumentStatuses).toEqual({
      identityCheck: "not-submitted",
      referenceCheck: "not-submitted",
    });

    useDemoStore.getState().setDeliveryRiderVerificationDocumentStatus("identityCheck", "done");
    useDemoStore.getState().setDeliveryRiderVerificationDocumentStatus("referenceCheck", "done");
    useDemoStore.getState().updateDeliveryRiderProfile({
      ...useDemoStore.getState().deliveryRiderProfile,
      name: "Updated Rider",
    });
    expect(useDemoStore.getState().deliveryRiderVerificationDocumentStatuses).toEqual({
      identityCheck: "done",
      referenceCheck: "done",
    });

    useDemoStore.getState().updateDeliveryRiderProfile({
      ...useDemoStore.getState().deliveryRiderProfile,
      verificationStatus: "pending",
    });
    expect(useDemoStore.getState().deliveryRiderVerificationDocumentStatuses).toEqual({
      identityCheck: "done",
      referenceCheck: "done",
    });

    useDemoStore.getState().resetDemo();
    expect(useDemoStore.getState().deliveryRiderProfile).toEqual({
      name: "Rafiq (demo)",
      phone: "01XXX-XXXXXX",
      areaId: "mirpur-10",
      verificationStatus: "verified",
      avatarDataUrl: null,
    });
    expect(useDemoStore.getState().deliveryRiderVerificationDocumentStatuses).toEqual({
      identityCheck: "done",
      referenceCheck: "done",
    });
  });

  it("records a bounded shortage against the selected product total and resets it", () => {
    expect(() => useDemoStore.getState().reportDeliveryShortage("milk", 11)).toThrow(
      "Shortage quantity must be within the selected pickup quantity.",
    );
    useDemoStore.getState().reportDeliveryShortage("oil", 6);
    expect(useDemoStore.getState().deliveryShortageReport).toEqual({
      productId: "oil",
      quantity: 6,
    });

    resetDemo();
    expect(useDemoStore.getState().deliveryShortageReport).toBeNull();
  });

  it("preserves rider pickup checks and failed-delivery progress until demo reset", () => {
    expect(() => useDemoStore.getState().confirmDeliveryPickup()).toThrow(
      "Complete the seal and expiry checks before confirming pickup.",
    );
    useDemoStore.getState().setDeliveryPickupCheck("seal", true);
    useDemoStore.getState().setDeliveryPickupCheck("expiry", true);
    useDemoStore.getState().confirmDeliveryPickup();
    for (let attempt = 0; attempt < 4; attempt += 1) {
      useDemoStore.getState().recordDeliveryAttempt();
    }
    useDemoStore.getState().requestDeliveryReschedule();

    expect(useDemoStore.getState()).toMatchObject({
      deliveryPickupChecks: { seal: true, expiry: true },
      deliveryPickupConfirmed: true,
      deliveryAttempts: 3,
      deliveryRescheduleRequested: true,
    });

    resetDemo();
    expect(useDemoStore.getState()).toMatchObject({
      deliveryPickupChecks: { seal: false, expiry: false },
      deliveryPickupConfirmed: false,
      deliveryShortageReport: null,
      deliveryAttempts: 0,
      deliveryRescheduleRequested: false,
    });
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
