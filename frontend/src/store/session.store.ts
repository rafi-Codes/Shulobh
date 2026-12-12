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
  accessToken: typeof window === "undefined"
    ? null
    : window.localStorage.getItem("shulobh-access-token"),
  role: typeof window === "undefined"
    ? null
    : (() => {
        const role = window.localStorage.getItem("shulobh-session-role");
        return role === "household"
          || role === "entrepreneur"
          || role === "delivery_staff"
          || role === "wholesaler"
          || role === "admin"
          ? role
          : null;
      })(),
  setSession: (accessToken, role) => {
    window.localStorage.setItem("shulobh-access-token", accessToken);
    window.localStorage.setItem("shulobh-session-role", role);
    set({ accessToken, role });
  },
  clearSession: () => {
    window.localStorage.removeItem("shulobh-access-token");
    window.localStorage.removeItem("shulobh-session-role");
    set({ accessToken: null, role: null });
  },
}));
