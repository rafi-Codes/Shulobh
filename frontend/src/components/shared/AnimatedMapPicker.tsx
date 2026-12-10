"use client";

import { motion, MotionConfig } from "motion/react";
import { Map as MapIcon, MapPin, X } from "lucide-react";
import { useId, useState, type MouseEvent } from "react";
import * as Popover from "@radix-ui/react-popover";

export type MapPoint = {
  x: number;
  y: number;
};

function MapArtwork() {
  return (
    <svg className="profile-map-streets" viewBox="0 0 320 180" aria-hidden="true">
      <path d="M-12 42H332M-12 132H332M64-10V190M166-10V190M264-10V190" />
      <path className="profile-map-main-road" d="M-12 92H332M112-10V190M222-10V190" />
      <path d="M8 0 78 54 28 116 96 180M152 0 206 54 150 126 222 180M292 0 238 68 296 122 248 180" />
    </svg>
  );
}

type AnimatedMapPickerProps = {
  area: string;
  point: MapPoint | null;
  help: string;
  openLabel: string;
  closeLabel: string;
  canvasLabel: string;
  selectedLabel: string;
  disabled?: boolean;
  onSelect: (point: MapPoint) => void;
};

export function AnimatedMapPicker({
  area,
  point,
  help,
  openLabel,
  closeLabel,
  canvasLabel,
  selectedLabel,
  disabled = false,
  onSelect,
}: AnimatedMapPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const springConfig = { type: "spring" as const, stiffness: 400, damping: 30, mass: 0.8 };

  const selectMapPoint = (event: MouseEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
    onSelect({
      x: event.detail === 0 ? 50 : clampPercent(((event.clientX - bounds.left) / bounds.width) * 100),
      y: event.detail === 0 ? 50 : clampPercent(((event.clientY - bounds.top) / bounds.height) * 100),
    });
  };

  return (
    <div className="profile-map-picker animated-map-picker">
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <MotionConfig reducedMotion="user" transition={springConfig}>
          <Popover.Trigger asChild>
            <motion.button
              className="button secondary map-picker-toggle"
              type="button"
              aria-controls={panelId}
              disabled={disabled}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="map-picker-preview-map" aria-hidden="true">
                <MapArtwork />
              </span>
              <span className="map-picker-toggle-content">
                <MapIcon size={18} aria-hidden="true" />
                <span>{openLabel}</span>
              </span>
            </motion.button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              id={panelId}
              className="map-picker-popover"
              side="top"
              align="start"
              sideOffset={8}
              collisionPadding={12}
            >
              <motion.div
                className="map-picker-expanded"
                initial={{ opacity: 0, scale: 0.96, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={springConfig}
              >
                <div className="map-picker-expanded-map" aria-hidden="true">
                  <MapArtwork />
                </div>
                <button
                  className="profile-map-canvas"
                  type="button"
                  aria-label={canvasLabel.replace("{area}", area)}
                  onClick={selectMapPoint}
                >
                  {point && (
                    <span
                      className="profile-map-marker"
                      style={{ left: `${point.x}%`, top: `${point.y}%` }}
                      aria-hidden="true"
                    >
                      <MapPin size={24} fill="currentColor" />
                    </span>
                  )}
                </button>
                <span className="map-picker-location-label">{area}</span>
                <button
                  className="map-picker-close"
                  type="button"
                  aria-label={closeLabel}
                  onClick={() => setIsOpen(false)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
                {point && <p className="profile-map-selected" aria-live="polite">{selectedLabel}</p>}
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        </MotionConfig>
      </Popover.Root>
      <p className="map-picker-help muted">{help}</p>
    </div>
  );
}
