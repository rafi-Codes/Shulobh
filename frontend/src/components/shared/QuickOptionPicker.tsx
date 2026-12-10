"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type QuickOption = {
  id: string;
  label: string;
  icon: LucideIcon;
};

type QuickOptionPickerProps = {
  ariaLabel: string;
  options: readonly QuickOption[];
  value: string;
  prompt?: string;
  onValueChange: (value: string) => void;
};

export function QuickOptionPicker({ ariaLabel, options, value, prompt, onValueChange }: QuickOptionPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasSelectedOption, setHasSelectedOption] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const selected = options.find((option) => option.id === value);
  const showPrompt = prompt !== undefined && !hasSelectedOption;

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!selected) {
    throw new RangeError(`QuickOptionPicker value "${value}" must match an option.`);
  }

  return (
    <div className="quick-option-picker" ref={containerRef}>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", damping: 20, stiffness: 300 }}>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id={menuId}
              className="quick-option-menu"
              role="menu"
              aria-label={ariaLabel}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)", scale: 0.96, rotateX: -45 }}
              animate={{ opacity: 1, y: -5, filter: "blur(0px)", scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: 10, filter: "blur(4px)", scale: 0.96, rotateX: -45 }}
            >
              {options.map((option) => {
                const Icon = option.icon;
                const isSelected = selected.id === option.id;
                return (
                  <motion.button
                    key={option.id}
                    className={`quick-option-item${isSelected ? " is-selected" : ""}`}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      onValueChange(option.id);
                      setHasSelectedOption(true);
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }}
                    whileTap={{ scale: 0.97 }}
                    whileHover={{ y: -1 }}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>{option.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={triggerRef}
          className={`quick-option-trigger${isOpen ? " is-open" : ""}`}
          type="button"
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-controls={menuId}
          onClick={() => setIsOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setIsOpen(true);
            }
          }}
          whileTap={{ scale: 0.98 }}
          layout="size"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={showPrompt ? "prompt" : selected.id}
              className="quick-option-selected"
              initial={{ opacity: 0, scale: 0.85, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.85, filter: "blur(3px)" }}
            >
              {showPrompt ? (
                <span>{prompt}</span>
              ) : (
                <>
                  <selected.icon size={20} aria-hidden="true" />
                  <span>{selected.label}</span>
                </>
              )}
            </motion.span>
          </AnimatePresence>
          <motion.span className="quick-option-chevron" animate={{ rotate: isOpen ? 180 : 0 }}>
            <ChevronDown size={20} aria-hidden="true" />
          </motion.span>
        </motion.button>
      </MotionConfig>
    </div>
  );
}
