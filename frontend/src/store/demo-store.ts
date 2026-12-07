"use client";

import { create } from "zustand";
import { scoreBids } from "@/lib/domain/bidding";
import {
  enforceCap,
  isLockedIn,
  resolveFinalPrice,
  type PledgeStatus,
  type QuantityRole,
} from "@/lib/domain/campaign";
import type { ImpactMetrics } from "@/lib/domain/impact";
import {
  demoScenario,
  getDemoImpactMetrics,
} from "@/mock/demo-scenario";
import { PERISHABLE_PAYMENT_WINDOW_HOURS } from "@/mock/assumptions";

export type Locale = "bn" | "en";
export type Theme = "light" | "dark";
export type DemoRole = "household" | "entrepreneur" | "delivery" | "wholesaler" | "admin";
export type DemoFlowStage =
  | "collecting"
  | "locked"
  | "bidding"
  | "price_confirmation"
  | "awarded"
  | "out_for_delivery"
  | "delivered"
  | "opted_out";

export type DemoFlow = {
  stage: DemoFlowStage;
  confirmedUnits: number;
  pledgedQuantity: number;
  neighborUnitsJoined: number;
  winningBidId: string | null;
  finalPricePaisa: number | null;
};

export type LastPledge = {
  campaignId: string;
  quantity: number;
  status: PledgeStatus;
  perishable: boolean;
  paymentExpiresAt: number | null;
  paid: boolean;
};

type DemoState = {
  locale: Locale;
  theme: Theme;
  role: DemoRole;
  signedIn: boolean;
  campaignQuery: string;
  quantity: number;
  pledged: boolean;
  delivered: boolean;
  quoteSubmitted: boolean;
  awardAccepted: boolean;
  demoFlow: DemoFlow;
  impact: ImpactMetrics;
  lastPledge: LastPledge | null;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  setRole: (role: DemoRole) => void;
  setSignedIn: (signedIn: boolean) => void;
  setCampaignQuery: (campaignQuery: string) => void;
  setQuantity: (quantity: number) => void;
  setPledged: (pledged: boolean) => void;
  setDelivered: (delivered: boolean) => void;
  setQuoteSubmitted: (quoteSubmitted: boolean) => void;
  setAwardAccepted: (awardAccepted: boolean) => void;
  recordPledge: (
    campaignId: string,
    pool: QuantityRole,
    quantity: number,
    status: PledgeStatus,
    perishable: boolean,
  ) => void;
  completeMockPayment: () => void;
  expirePerishablePayment: (now?: number) => void;
  pledge: (quantity: number) => void;
  simulateNeighborsJoin: () => void;
  lockIn: () => void;
  submitDemoBids: () => void;
  autoAward: () => void;
  respondToRevisedPrice: (accept: boolean) => void;
  dispatch: () => void;
  handoverDeliveryCode: (code: string) => void;
  resetDemo: () => void;
  reset: () => void;
};

function createInitialState() {
  return {
    locale: "bn" as Locale,
    theme: "light" as Theme,
    role: "household" as DemoRole,
    signedIn: false,
    campaignQuery: "",
    quantity: 2,
    pledged: false,
    delivered: false,
    quoteSubmitted: false,
    awardAccepted: false,
    demoFlow: {
      stage: "collecting" as const,
      confirmedUnits: demoScenario.startingConfirmedUnits,
      pledgedQuantity: 0,
      neighborUnitsJoined: 0,
      winningBidId: null,
      finalPricePaisa: null,
    },
    impact: getDemoImpactMetrics(false),
    lastPledge: null,
  };
}

export const useDemoStore = create<DemoState>((set, get) => ({
  ...createInitialState(),
  setLocale: (locale) => set({ locale }),
  setTheme: (theme) => set({ theme }),
  setRole: (role) => set({ role }),
  setSignedIn: (signedIn) => set({ signedIn }),
  setCampaignQuery: (campaignQuery) => set({ campaignQuery }),
  setQuantity: (quantity) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new RangeError("Pledge quantity must be a positive safe integer.");
    }
    set({ quantity });
  },
  setPledged: (pledged) => set({ pledged }),
  setDelivered: (delivered) => set({ delivered }),
  setQuoteSubmitted: (quoteSubmitted) => set({ quoteSubmitted }),
  setAwardAccepted: (awardAccepted) => set({ awardAccepted }),
  recordPledge: (campaignId, pool, quantity, status, perishable) => {
    const state = get();
    if (state.pledged) {
      throw new Error("A demo pledge has already been recorded.");
    }
    const cap = enforceCap(pool, campaignId, quantity, {});
    if (!cap.allowed) {
      throw new RangeError("The demo pledge exceeds the configured quantity cap.");
    }
    const paymentExpiresAt = perishable
      ? Date.now() + PERISHABLE_PAYMENT_WINDOW_HOURS * 60 * 60 * 1000
      : null;
    const isScriptedCampaign = campaignId === "mirpur-oil";
    if (isScriptedCampaign && (state.demoFlow.stage !== "collecting" || state.pledged)) {
      throw new Error("A pledge can only be made once while the demo pool is collecting.");
    }
    const confirmedUnits = isScriptedCampaign
      ? state.demoFlow.confirmedUnits + status.confirmedUnits
      : state.demoFlow.confirmedUnits;
    if (!Number.isSafeInteger(confirmedUnits)) {
      throw new RangeError("Confirmed demo units exceed the safe integer range.");
    }
    set({
      pledged: true,
      quantity,
      lastPledge: {
        campaignId,
        quantity,
        status,
        perishable,
        paymentExpiresAt,
        paid: false,
      },
      ...(isScriptedCampaign
        ? {
            demoFlow: {
              ...state.demoFlow,
              pledgedQuantity: quantity,
              confirmedUnits,
            },
          }
        : {}),
    });
  },
  completeMockPayment: () => {
    const pledge = get().lastPledge;
    if (!pledge?.perishable || pledge.paid || pledge.paymentExpiresAt === null) {
      throw new Error("There is no unpaid perishable demo pledge.");
    }
    if (Date.now() >= pledge.paymentExpiresAt) {
      throw new Error("The demo payment window has expired.");
    }
    set({ lastPledge: { ...pledge, paid: true } });
  },
  expirePerishablePayment: (now = Date.now()) => {
    if (!Number.isFinite(now)) {
      throw new RangeError("Payment check time must be finite.");
    }
    const pledge = get().lastPledge;
    if (
      !pledge?.perishable
      || pledge.paid
      || pledge.paymentExpiresAt === null
      || pledge.status.state === "waitlisted"
      || now < pledge.paymentExpiresAt
    ) return;
    set({
      lastPledge: {
        ...pledge,
        status: {
          state: "waitlisted",
          confirmedUnits: 0,
          waitlistedUnits: pledge.quantity,
          rejectedUnits: 0,
          rank: pledge.status.rank ?? 1,
        },
      },
    });
  },
  pledge: (quantity) => {
    const state = get();
    if (state.demoFlow.stage !== "collecting" || state.pledged) {
      throw new Error("A pledge can only be made once while the demo pool is collecting.");
    }
    const cap = enforceCap("household", demoScenario.productSku, quantity, {});
    if (!cap.allowed) {
      throw new RangeError("The demo pledge exceeds the household per-SKU cap.");
    }
    set({
      pledged: true,
      quantity,
      demoFlow: {
        ...state.demoFlow,
        pledgedQuantity: quantity,
        confirmedUnits: state.demoFlow.confirmedUnits + quantity,
      },
    });
  },
  simulateNeighborsJoin: () => {
    const state = get();
    if (state.demoFlow.stage !== "collecting" || !state.pledged) {
      throw new Error("Simulate neighbors after placing the demo pledge.");
    }
    const joined = Math.max(0, demoScenario.moq - state.demoFlow.confirmedUnits);
    set({
      demoFlow: {
        ...state.demoFlow,
        confirmedUnits: state.demoFlow.confirmedUnits + joined,
        neighborUnitsJoined: state.demoFlow.neighborUnitsJoined + joined,
      },
    });
  },
  lockIn: () => {
    const state = get();
    if (state.demoFlow.stage !== "collecting") {
      throw new Error("The demo pool is not in the collecting stage.");
    }
    const poolPct = (state.demoFlow.confirmedUnits / demoScenario.moq) * 100;
    if (!isLockedIn(poolPct, Date.now(), Date.parse(demoScenario.deadline))) {
      throw new Error("The demo pool has not reached its lock-in condition.");
    }
    set({ demoFlow: { ...state.demoFlow, stage: "locked" } });
  },
  submitDemoBids: () => {
    const state = get();
    if (state.demoFlow.stage !== "locked") {
      throw new Error("Lock the demo pool before submitting bids.");
    }
    set({
      quoteSubmitted: true,
      demoFlow: { ...state.demoFlow, stage: "bidding" },
    });
  },
  autoAward: () => {
    const state = get();
    if (state.demoFlow.stage !== "bidding") {
      throw new Error("Submit the demo bids before awarding a wholesaler.");
    }
    const allAboveCeiling = demoScenario.bids.every(
      ({ pricePaisa }) => pricePaisa > demoScenario.ceilingPricePaisa,
    );
    if (allAboveCeiling) {
      const revisedPrice = resolveFinalPrice(
        demoScenario.ceilingPricePaisa,
        demoScenario.bids.map(({ pricePaisa }) => pricePaisa),
      );
      set({
        awardAccepted: false,
        demoFlow: {
          ...state.demoFlow,
          stage: "price_confirmation",
          finalPricePaisa: revisedPrice.price,
        },
      });
      return;
    }

    const eligibleBids = demoScenario.bids.filter(
      ({ pricePaisa }) => pricePaisa <= demoScenario.ceilingPricePaisa,
    );
    const winnerId = scoreBids(eligibleBids).ranked[0]?.bidId;
    const winner = eligibleBids.find(({ id }) => id === winnerId);
    if (!winner) {
      throw new Error("No eligible demo bid could be awarded.");
    }
    const finalPrice = resolveFinalPrice(
      demoScenario.ceilingPricePaisa,
      [winner.pricePaisa],
    );
    set({
      awardAccepted: true,
      demoFlow: {
        ...state.demoFlow,
        stage: "awarded",
        winningBidId: winner.id,
        finalPricePaisa: finalPrice.price,
      },
    });
  },
  respondToRevisedPrice: (accept) => {
    const state = get();
    if (state.demoFlow.stage !== "price_confirmation") {
      throw new Error("There is no revised demo price awaiting a response.");
    }
    if (!accept) {
      set({
        awardAccepted: false,
        demoFlow: { ...state.demoFlow, stage: "opted_out" },
      });
      return;
    }
    const revisedBids = demoScenario.bids.filter(
      ({ pricePaisa }) => pricePaisa === state.demoFlow.finalPricePaisa,
    );
    const ranked = scoreBids(revisedBids).ranked;
    const winningBidId = ranked[0]?.bidId;
    if (!winningBidId) throw new Error("No demo bid is available for acceptance.");
    set({
      awardAccepted: true,
      demoFlow: {
        ...state.demoFlow,
        stage: "awarded",
        winningBidId,
      },
    });
  },
  dispatch: () => {
    const state = get();
    if (state.demoFlow.stage !== "awarded" || !state.awardAccepted) {
      throw new Error("Only an accepted demo award can be dispatched.");
    }
    set({ delivered: false, demoFlow: { ...state.demoFlow, stage: "out_for_delivery" } });
  },
  handoverDeliveryCode: (code) => {
    const state = get();
    if (state.demoFlow.stage !== "out_for_delivery") {
      throw new Error("The demo order is not out for delivery.");
    }
    if (!/^\d{4}$/.test(code) || code !== demoScenario.deliveryCode) {
      throw new Error("The demo delivery code is incorrect.");
    }
    set({
      delivered: true,
      impact: getDemoImpactMetrics(true),
      demoFlow: { ...state.demoFlow, stage: "delivered" },
    });
  },
  resetDemo: () => set(createInitialState()),
  reset: () => set(createInitialState()),
}));

export function resetDemo(): void {
  useDemoStore.getState().resetDemo();
}
