"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useDemoStore } from "@/store/demo-store";
import { useSessionStore } from "@/store/session.store";

type LiveRouteGateProps = {
  role: "buyer" | "delivery" | "wholesaler" | "admin";
  children: ReactNode;
};

export function LiveRouteGate({ role, children }: LiveRouteGateProps) {
  const router = useRouter();
  const signedIn = useDemoStore((state) => state.signedIn);
  const sessionRole = useSessionStore((state) => state.role);
  const accessToken = useSessionStore((state) => state.accessToken);

  const authorized =
    Boolean(accessToken)
    && signedIn
    && (
      role === "buyer"
        ? sessionRole === "household" || sessionRole === "entrepreneur"
        : role === "delivery"
          ? sessionRole === "delivery_staff"
          : role === "wholesaler"
            ? sessionRole === "wholesaler"
            : sessionRole === "admin"
    );

  useEffect(() => {
    if (!authorized) {
      router.replace(
        role === "delivery"
          ? "/delivery/sign-in/"
          : role === "wholesaler"
            ? "/login/"
            : role === "admin"
              ? "/admin/"
              : "/login/",
      );
    }
  }, [authorized, role, router]);

  if (!authorized) return null;
  return children;
}
