import { create } from "zustand";

export type SessionRole =
  | "household"
  | "entrepreneur"
  | "delivery_staff"
  | "wholesaler"
  | "admin";

type SessionState = {
  accessToken: string | null;
  role: SessionRole | null;
  setSession: (accessToken: string, role: SessionRole) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: null,
  role: null,
  setSession: (accessToken, role) => set({ accessToken, role }),
  clearSession: () => set({ accessToken: null, role: null }),
}));
