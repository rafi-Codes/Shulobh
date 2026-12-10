"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";

export type StepIndicatorStep = {
  id: string;
  label: string;
  icon: IconType;
};

export type StepIndicatorState = "completed" | "current" | "upcoming";

type StepIndicatorProps = {
  ariaLabel: string;
  currentIndex: number;
  steps: readonly StepIndicatorStep[];
  stateLabels: Record<StepIndicatorState, string>;
  tooltipDelay?: number;
  onStepChange?: (index: number) => void;
};

type TooltipPosition = {
  clipPath: string;
  translateX: number;
};

export function StepIndicator({
  ariaLabel,
  currentIndex,
  steps,
  stateLabels,
  tooltipDelay = 0,
  onStepChange,
}: StepIndicatorProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [position, setPosition] = useState<TooltipPosition>({ clipPath: "", translateX: 0 });
  const [isEntering, setIsEntering] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const timeoutRef = useRef<number | null>(null);

  if (steps.length === 0) throw new RangeError("StepIndicator requires at least one step.");
  if (!Number.isInteger(currentIndex) || currentIndex < 0 || currentIndex >= steps.length) {
    throw new RangeError(`StepIndicator currentIndex must be between 0 and ${steps.length - 1}.`);
  }

  const calculatePosition = (index: number): TooltipPosition | null => {
    const activeLabel = measureRefs.current[index];
    const activeButton = buttonRefs.current[index];
    const frame = frameRef.current;
    if (!activeLabel || !activeButton || !frame) return null;

    const totalWidth = measureRefs.current.reduce((total, label) => total + (label?.offsetWidth ?? 0), 0);
    if (totalWidth === 0) return null;

    const labelLeft = activeLabel.offsetLeft;
    const labelWidth = activeLabel.offsetWidth;
    const clipLeft = (labelLeft / totalWidth) * 100;
    const clipRight = 100 - ((labelLeft + labelWidth) / totalWidth) * 100;
    const buttonBounds = activeButton.getBoundingClientRect();
    const frameBounds = frame.getBoundingClientRect();
    const labelCenter = labelLeft + labelWidth / 2;
    const buttonCenter = buttonBounds.left - frameBounds.left + buttonBounds.width / 2;
    const desiredX = buttonCenter - labelCenter;
    const minX = -labelLeft;
    const maxX = frameBounds.width - labelLeft - labelWidth;

    return {
      clipPath: `inset(0 ${clipRight}% 0 ${clipLeft}% round 9999px)`,
      translateX: maxX >= minX ? Math.max(minX, Math.min(maxX, desiredX)) : desiredX,
    };
  };

  const showStep = (index: number) => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    const update = () => {
      const nextPosition = calculatePosition(index);
      if (nextPosition) {
        setPosition(nextPosition);
        setActiveIndex(index);
      }
    };

    if (activeIndex === null) {
      setIsEntering(true);
      if (tooltipDelay > 0) timeoutRef.current = window.setTimeout(update, tooltipDelay);
      else update();
    } else {
      setIsEntering(false);
      update();
    }
  };

  const hideTooltip = () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setActiveIndex(null);
    setPosition({ clipPath: "", translateX: 0 });
    setIsEntering(true);
  };

  useEffect(() => () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="step-indicator">
        <div className="step-indicator-frame" ref={frameRef}>
          <ol className="step-indicator-track" aria-label={ariaLabel} onMouseLeave={hideTooltip}>
            {steps.map((step, index) => {
              const state: StepIndicatorState = index < currentIndex
                ? "completed"
                : index === currentIndex
                  ? "current"
                  : "upcoming";

              return (
                <li className="step-indicator-item" key={step.id}>
                  <button
                    ref={(element) => { buttonRefs.current[index] = element; }}
                    className={`step-indicator-button step-indicator-${state}`}
                    type="button"
                    aria-label={`${step.label} · ${stateLabels[state]}`}
                    aria-current={state === "current" ? "step" : undefined}
                    onMouseEnter={() => showStep(index)}
                    onFocus={() => showStep(index)}
                    onBlur={(event) => {
                      const nextTarget = event.relatedTarget;
                      if (!(nextTarget instanceof Node) || !frameRef.current?.contains(nextTarget)) {
                        hideTooltip();
                      }
                    }}
                    onClick={() => {
                      showStep(index);
                      onStepChange?.(index);
                    }}
                  >
                    <span className="step-indicator-mark" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>

          <AnimatePresence>
            {activeIndex !== null && position.clipPath !== "" && (
              <motion.div
                className="step-indicator-tooltip"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  className="step-indicator-tooltip-track"
                  animate={{ clipPath: position.clipPath, x: position.translateX }}
                  transition={{ type: "spring", bounce: 0, duration: isEntering ? 0 : 0.4 }}
                  onAnimationComplete={() => setIsEntering(false)}
                >
                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <motion.span
                        key={step.id}
                        className="step-indicator-label"
                        animate={{
                          opacity: activeIndex === index ? 1 : 0,
                          filter: activeIndex === index ? "blur(0px)" : "blur(4px)",
                        }}
                        transition={{ duration: 0.4 }}
                      >
                        <Icon aria-hidden="true" />
                        <span>{step.label}</span>
                      </motion.span>
                    );
                  })}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="step-indicator-measures" aria-hidden="true">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <span
                className="step-indicator-label"
                key={step.id}
                ref={(element) => { measureRefs.current[index] = element; }}
              >
                <Icon aria-hidden="true" />
                <span>{step.label}</span>
              </span>
            );
          })}
        </div>
      </div>
    </MotionConfig>
  );
}
