"use client";

import { useEffect, useRef, useState } from "react";

type AccountRole = "wholesaler" | "household" | "entrepreneur" | "rider";

export function AccountLineDrawing({ role }: { role: AccountRole }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setIsVisible(false);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsVisible(true);
      observer.disconnect();
    }, { threshold: 0.35 });

    observer.observe(container);
    return () => observer.disconnect();
  }, [role]);

  return (
    <div
      ref={containerRef}
      className={`account-line-drawing account-line-drawing-${role}${isVisible ? " is-visible" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 240 150" role="presentation">
        {role === "wholesaler" ? (
          <>
            <g className="account-line-drawing-primary">
              <path pathLength="1" d="M32 62h176v72H32z" />
              <path pathLength="1" d="M24 62 44 28h152l20 34" />
              <path pathLength="1" d="M44 28h152" />
              <path pathLength="1" d="M24 62c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18" />
              <path pathLength="1" d="M68 134V98h44v36" />
              <path pathLength="1" d="M132 134V98h48v36" />
              <path pathLength="1" d="M132 98h48" />
              <path pathLength="1" d="M76 106h28" />
            </g>
            <g className="account-line-drawing-accent">
              <path pathLength="1" d="M188 118h34v16h-34z" />
              <path pathLength="1" d="m188 118 17-10 17 10" />
              <path pathLength="1" d="M205 108v26" />
            </g>
          </>
        ) : role === "household" ? (
          <>
            <g className="account-line-drawing-primary">
              <path pathLength="1" d="M35 72 120 20l85 52" />
              <path pathLength="1" d="M51 64v70h138V64" />
              <path pathLength="1" d="M89 134V91h62v43" />
              <path pathLength="1" d="M104 91h32" />
              <path pathLength="1" d="M65 82h18v22H65z" />
              <path pathLength="1" d="M157 82h18v22h-18z" />
              <path pathLength="1" d="M120 20v18" />
            </g>
            <g className="account-line-drawing-accent">
              <path pathLength="1" d="M169 112h42v22h-42z" />
              <path pathLength="1" d="m169 112 21-13 21 13" />
              <path pathLength="1" d="M190 99v35" />
            </g>
          </>
        ) : role === "entrepreneur" ? (
          <>
            <g className="account-line-drawing-primary">
              <path pathLength="1" d="M35 62h170v72H35z" />
              <path pathLength="1" d="M26 62 47 28h146l21 34" />
              <path pathLength="1" d="M47 28h146" />
              <path pathLength="1" d="M26 62c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18" />
              <path pathLength="1" d="M68 134V95h44v39" />
              <path pathLength="1" d="M132 134V95h43v39" />
              <path pathLength="1" d="M76 105h28" />
              <path pathLength="1" d="M140 105h27" />
            </g>
            <g className="account-line-drawing-accent">
              <path pathLength="1" d="M184 114h32v20h-32z" />
              <path pathLength="1" d="m184 114 16-10 16 10" />
              <path pathLength="1" d="M200 104v30" />
            </g>
          </>
        ) : (
          <>
            <g className="account-line-drawing-primary">
              <circle pathLength="1" cx="62" cy="119" r="18" />
              <circle pathLength="1" cx="178" cy="119" r="18" />
              <path pathLength="1" d="M62 119h35l23-43h31l27 43" />
              <path pathLength="1" d="M97 119 82 90h28" />
              <path pathLength="1" d="M120 76h31l14 20" />
              <path pathLength="1" d="M151 76h21" />
              <path pathLength="1" d="M107 63h28" />
              <path pathLength="1" d="M119 63v13" />
              <path pathLength="1" d="M178 119h-27" />
            </g>
            <g className="account-line-drawing-accent">
              <path pathLength="1" d="M42 55h68" />
              <path pathLength="1" d="M54 43h44" />
              <path pathLength="1" d="m102 55-12-12" />
              <path pathLength="1" d="M188 62h23" />
              <path pathLength="1" d="M199 51v22" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
