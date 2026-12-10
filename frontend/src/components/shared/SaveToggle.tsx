"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { BsCheckCircleFill } from "react-icons/bs";
import { forwardRef, useState, type MouseEvent } from "react";

export type SaveButtonStatus = "idle" | "loading" | "success" | "saved";
type SaveButtonSize = "sm" | "md" | "lg";

type SaveToggleProps = {
  idleText: string;
  savedText: string;
  onSave: () => boolean | void | Promise<boolean | void>;
  onStatusChange?: (status: SaveButtonStatus) => void;
  size?: SaveButtonSize;
  loadingDuration?: number;
  successDuration?: number;
  type?: "button" | "submit";
  onError?: (error: unknown) => void;
  full?: boolean;
  className?: string;
  disabled?: boolean;
};

const SIZE_CONFIG: Record<SaveButtonSize, { height: number; circleWidth: number; minWidth: number; iconSize: string }> = {
  sm: { height: 44, circleWidth: 44, minWidth: 112, iconSize: "1.25rem" },
  md: { height: 52, circleWidth: 52, minWidth: 128, iconSize: "1.5rem" },
  lg: { height: 60, circleWidth: 60, minWidth: 144, iconSize: "1.75rem" },
};

const wait = (duration: number) => new Promise<void>((resolve) => window.setTimeout(resolve, duration));

export const SaveToggle = forwardRef<HTMLButtonElement, SaveToggleProps>(function SaveToggle({
  idleText,
  savedText,
  onSave,
  onStatusChange,
  size = "sm",
  loadingDuration = 350,
  successDuration = 450,
  type = "button",
  onError,
  full = false,
  className = "",
  disabled,
  ...buttonProps
}, ref) {
  const [status, setStatus] = useState<SaveButtonStatus>("idle");
  const config = SIZE_CONFIG[size];
  const isCircle = status === "loading" || status === "success";

  const transitionTo = (nextStatus: SaveButtonStatus) => {
    setStatus(nextStatus);
    onStatusChange?.(nextStatus);
  };

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (status === "saved") {
      transitionTo("idle");
      return;
    }
    if (status !== "idle" || disabled) return;

    transitionTo("loading");
    try {
      const result = await onSave();
      if (result === false) {
        transitionTo("idle");
        return;
      }
      await wait(loadingDuration);
      transitionTo("success");
      await wait(successDuration);
      transitionTo("saved");
    } catch (error) {
      transitionTo("idle");
      if (onError) {
        onError(error);
        return;
      }
      throw error;
    }
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 360, damping: 28 }}>
      <motion.button
        ref={ref}
        {...buttonProps}
        type={type}
        onClick={handleClick}
        disabled={disabled || status === "loading" || status === "success"}
        aria-busy={status === "loading"}
        aria-label={status === "idle" ? idleText : status === "saved" ? savedText : `${idleText}…`}
        data-save-status={status}
        initial={false}
        layout="size"
        animate={{
          width: isCircle ? config.circleWidth : full ? "100%" : "auto",
          height: config.height,
        }}
        style={{ minWidth: isCircle ? config.circleWidth : full ? 0 : config.minWidth }}
        className={`button save-toggle save-toggle-${size}${isCircle ? " is-circle" : ""} ${className}`.trim()}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === "idle" && (
            <motion.span
              key="idle"
              className="save-toggle-content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {idleText}
            </motion.span>
          )}
          {status === "loading" && (
            <motion.span
              key="loading"
              className="save-toggle-content"
              initial={{ opacity: 0, scale: 0.75, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.75 }}
            >
              <svg className="save-toggle-spinner" viewBox="0 0 26 26" aria-hidden="true">
                <circle cx="13" cy="13" r="10" />
                <path d="M13 3 A10 10 0 0 1 23 13" />
              </svg>
            </motion.span>
          )}
          {(status === "success" || status === "saved") && (
            <motion.span
              key="saved"
              className="save-toggle-content"
              initial={status === "success" ? { opacity: 0, scale: 0.6 } : { opacity: 1 }}
              animate={{ opacity: 1, scale: status === "success" ? 1.12 : 1 }}
              exit={{ opacity: 0, y: 8 }}
            >
              <BsCheckCircleFill aria-hidden="true" style={{ fontSize: config.iconSize }} />
              {status === "saved" && <span>{savedText}</span>}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </MotionConfig>
  );
});
