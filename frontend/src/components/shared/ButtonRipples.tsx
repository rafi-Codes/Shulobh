"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

const RIPPLE_DURATION_MS = 600;

type Ripple = {
  id: number;
  left: number;
  top: number;
  width: number;
  height: number;
  borderRadius: string;
  x: number;
  y: number;
  diameter: number;
};

export function ButtonRipples() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const portalRoot = typeof document === "undefined" ? null : document.body;

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("button.button");
      if (!button || button.disabled || button.dataset.ripple === "off") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const bounds = button.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;
      const clientX = event.detail === 0 ? bounds.left + bounds.width / 2 : event.clientX;
      const clientY = event.detail === 0 ? bounds.top + bounds.height / 2 : event.clientY;
      const x = Math.max(0, Math.min(bounds.width, clientX - bounds.left));
      const y = Math.max(0, Math.min(bounds.height, clientY - bounds.top));
      const diameter = Math.ceil(
        Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y)) * 2,
      );
      const id = nextId.current++;
      const ripple: Ripple = {
        id,
        left: bounds.left,
        top: bounds.top,
        width: bounds.width,
        height: bounds.height,
        borderRadius: window.getComputedStyle(button).borderRadius,
        x,
        y,
        diameter,
      };

      setRipples((current) => [...current, ripple]);
      window.setTimeout(() => {
        setRipples((current) => current.filter((item) => item.id !== id));
      }, RIPPLE_DURATION_MS);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  if (!portalRoot || ripples.length === 0) return null;

  return createPortal(
    <div className="button-ripple-portal" aria-hidden="true">
      {ripples.map((ripple) => (
        <span
          className="button-ripple-clip"
          key={ripple.id}
          style={{
            left: ripple.left,
            top: ripple.top,
            width: ripple.width,
            height: ripple.height,
            borderRadius: ripple.borderRadius,
          }}
        >
          <span
            className="button-ripple-circle"
            style={{
              left: ripple.x - ripple.diameter / 2,
              top: ripple.y - ripple.diameter / 2,
              width: ripple.diameter,
              height: ripple.diameter,
            }}
          />
        </span>
      ))}
    </div>,
    portalRoot,
  );
}
