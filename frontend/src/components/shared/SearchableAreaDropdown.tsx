"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type SearchableAreaOption = {
  id: string;
  label: string;
};

type SearchableAreaDropdownProps = {
  ariaLabel: string;
  options: readonly SearchableAreaOption[];
  value: string;
  placeholder: string;
  searchPlaceholder: string;
  noResultsLabel: string;
  onValueChange: (value: string) => void;
};

export function SearchableAreaDropdown({
  ariaLabel,
  options,
  value,
  placeholder,
  searchPlaceholder,
  noResultsLabel,
  onValueChange,
}: SearchableAreaDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuId = useId();
  const selected = options.find((option) => option.id === value);
  const filteredOptions = options.filter((option) =>
    option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setQuery("");
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setQuery("");
        triggerRef.current?.focus();
      }
    };
    const frame = window.requestAnimationFrame(() => searchRef.current?.focus());
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (value && !selected) {
    throw new RangeError(`SearchableAreaDropdown value "${value}" must match an option.`);
  }

  const closeMenu = () => {
    setIsOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  };

  return (
    <div className="searchable-area-select" ref={containerRef}>
      <MotionConfig reducedMotion="user">
        <motion.button
          ref={triggerRef}
          className={`searchable-area-trigger${selected ? "" : " is-placeholder"}${isOpen ? " is-open" : ""}`}
          type="button"
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={menuId}
          onClick={() => {
            setQuery("");
            setIsOpen((open) => !open);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setIsOpen(true);
            }
          }}
          whileTap={{ scale: 0.99 }}
          layout="size"
        >
          <span>{selected?.label ?? placeholder}</span>
          <motion.span className="searchable-area-chevron" animate={{ rotate: isOpen ? 180 : 0 }}>
            <ChevronDown size={20} aria-hidden="true" />
          </motion.span>
        </motion.button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              className="searchable-area-popover"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ type: "spring", damping: 22, stiffness: 280 }}
            >
              <label className="searchable-area-search-wrap">
                <Search size={18} aria-hidden="true" />
                <input
                  ref={searchRef}
                  className="searchable-area-search"
                  type="search"
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      containerRef.current?.querySelector<HTMLButtonElement>('[role="option"]')?.focus();
                    }
                  }}
                />
              </label>
              <div id={menuId} className="searchable-area-options" role="listbox" aria-label={ariaLabel}>
                {filteredOptions.length ? filteredOptions.map((option) => {
                  const isSelected = option.id === value;
                  return (
                    <motion.button
                      key={option.id}
                      className={`searchable-area-option${isSelected ? " is-selected" : ""}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onValueChange(option.id);
                        closeMenu();
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span>{option.label}</span>
                      {isSelected && <Check size={18} aria-hidden="true" />}
                    </motion.button>
                  );
                }) : (
                  <p className="searchable-area-empty" role="status">{noResultsLabel}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
