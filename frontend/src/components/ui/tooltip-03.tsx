"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import type { FocusEventHandler, MouseEventHandler, ReactElement } from "react";

type TooltipTriggerProps = {
  "aria-describedby"?: string;
  onBlur?: FocusEventHandler<HTMLElement>;
  onFocus?: FocusEventHandler<HTMLElement>;
  onMouseEnter?: MouseEventHandler<HTMLElement>;
  onMouseLeave?: MouseEventHandler<HTMLElement>;
};

type Tooltip03Props = {
  children: (triggerProps: TooltipTriggerProps) => ReactElement;
  label: string;
  placement?: "top" | "bottom";
};

type TooltipPosition = {
  left: number;
  top: number;
};

export default function Tooltip03({ children, label, placement = "top" }: Tooltip03Props) {
  const tooltipId = useId();
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<TooltipPosition | null>(null);

  const updatePosition = useCallback((target: HTMLElement) => {
    const bounds = target.getBoundingClientRect();
    const margin = Math.min(132, window.innerWidth / 2);
    setPosition({
      left: Math.max(margin, Math.min(window.innerWidth - margin, bounds.left + bounds.width / 2)),
      top: placement === "top" ? bounds.top - 8 : bounds.bottom + 8,
    });
  }, [placement]);

  function show(target: HTMLElement) {
    setTriggerElement(target);
    updatePosition(target);
  }

  function hide() {
    setTriggerElement(null);
    setPosition(null);
  }

  useEffect(() => {
    if (!triggerElement) return;
    const reposition = () => {
      updatePosition(triggerElement);
    };
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [triggerElement, updatePosition]);

  const triggerProps: TooltipTriggerProps = {
    "aria-describedby": tooltipId,
    onMouseEnter: (event) => {
      show(event.currentTarget);
    },
    onMouseLeave: hide,
    onFocus: (event) => {
      show(event.currentTarget);
    },
    onBlur: (event) => {
      if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
      hide();
    },
  };

  return (
    <>
      {children(triggerProps)}
      {position && typeof document !== "undefined" && createPortal(
        <span
          id={tooltipId}
          className="tooltip-03-content"
          data-placement={placement}
          role="tooltip"
          style={{ left: position.left, top: position.top }}
        >
          {label}
        </span>,
        document.body,
      )}
    </>
  );
}
