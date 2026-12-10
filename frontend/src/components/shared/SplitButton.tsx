"use client";

import { AnimatePresence, motion, MotionConfig, type Transition } from "motion/react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { useRef, useState } from "react";

const SPRING: Transition = {
  type: "spring",
  bounce: 0.55,
  duration: 0.8,
};

export type SplitButtonOption = {
  id: string;
  label: string;
};

type SplitButtonProps = {
  ariaLabel: string;
  prompt: string;
  backLabel: string;
  options: readonly SplitButtonOption[];
  value: string;
  onValueChange: (value: string) => void;
};

export function SplitButton({
  ariaLabel,
  prompt,
  backLabel,
  options,
  value,
  onValueChange,
}: SplitButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const selected = options.find((option) => option.id === value);

  if (value && !selected) {
    throw new RangeError(`SplitButton value "${value}" must match an option.`);
  }

  const openOptions = () => {
    setIsOpen(true);
    window.requestAnimationFrame(() => backRef.current?.focus());
  };

  const closeOptions = () => {
    setIsOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const selectOption = (optionValue: string) => {
    onValueChange(optionValue);
    closeOptions();
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="signup-split-button" layout transition={SPRING}>
        <AnimatePresence mode="sync" initial={false}>
          {isOpen ? (
            <motion.div
              key="options"
              className="split-button-options"
              role="group"
              aria-label={ariaLabel}
              initial={{ opacity: 0, scaleX: 0.2, scaleY: 0.9, filter: "blur(8px)" }}
              animate={{ opacity: 1, scaleX: 1, scaleY: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scaleX: 1.15, scaleY: 0.9, filter: "blur(8px)" }}
              transition={SPRING}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  closeOptions();
                }
              }}
            >
              <motion.button
                ref={backRef}
                className="split-button-back"
                type="button"
                aria-label={backLabel}
                onClick={closeOptions}
                whileTap={{ scale: 1.08 }}
              >
                <ArrowLeft size={18} aria-hidden="true" />
              </motion.button>
              {options.map((option) => (
                <motion.button
                  key={option.id}
                  className={`split-button-option${option.id === value ? " is-selected" : ""}`}
                  type="button"
                  aria-pressed={option.id === value}
                  onClick={() => selectOption(option.id)}
                  whileTap={{ scale: 1.05 }}
                >
                  {option.label}
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.button
              ref={triggerRef}
              key="trigger"
              className="split-button-trigger"
              type="button"
              aria-label={selected ? `${ariaLabel}: ${selected.label}` : ariaLabel}
              aria-expanded={false}
              onClick={openOptions}
              initial={{ opacity: 0, scaleX: 1.2, scaleY: 0.9, filter: "blur(8px)" }}
              animate={{ opacity: 1, scaleX: 1, scaleY: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scaleX: 1.5, scaleY: 0.9, filter: "blur(8px)" }}
              transition={SPRING}
              whileTap={{ scale: 1.08 }}
            >
              <span>{selected?.label ?? prompt}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}
