"use client";

import { create } from "zustand";

export type Locale = "bn" | "en";
export type Theme = "light" | "dark";
export type DemoRole = "household" | "delivery" | "wholesaler" | "admin";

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
  reset: () => void;
};

const initialState = {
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
};

export const useDemoStore = create<DemoState>((set) => ({
  ...initialState,
  setLocale: (locale) => set({ locale }),
  setTheme: (theme) => set({ theme }),
  setRole: (role) => set({ role }),
  setSignedIn: (signedIn) => set({ signedIn }),
  setCampaignQuery: (campaignQuery) => set({ campaignQuery }),
  setQuantity: (quantity) => set({ quantity: Math.min(10, Math.max(1, quantity)) }),
  setPledged: (pledged) => set({ pledged }),
  setDelivered: (delivered) => set({ delivered }),
  setQuoteSubmitted: (quoteSubmitted) => set({ quoteSubmitted }),
  setAwardAccepted: (awardAccepted) => set({ awardAccepted }),
  reset: () => set(initialState),
}));
