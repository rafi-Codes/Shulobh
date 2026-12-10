"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const tick = (time: number) => lenis?.raf(time * 1000);
    const updateScrollTriggers = () => ScrollTrigger.update();

    const start = () => {
      if (lenis || motionPreference.matches) return;
      lenis = new Lenis({ autoRaf: false, syncTouch: false });
      lenis.on("scroll", updateScrollTriggers);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };

    const stop = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      lenis.off("scroll", updateScrollTriggers);
      lenis.destroy();
      lenis = null;
    };

    const onMotionPreferenceChange = () => {
      if (motionPreference.matches) stop();
      else start();
    };

    onMotionPreferenceChange();
    motionPreference.addEventListener("change", onMotionPreferenceChange);

    return () => {
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      stop();
    };
  }, []);

  return <>{children}</>;
}
