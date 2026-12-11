"use client";

export function WholesalerLineDrawing() {
  return (
    <div className="wholesaler-line-drawing" aria-hidden="true">
      <svg viewBox="0 0 240 150" role="presentation">
        <g className="wholesaler-line-drawing-store">
          <path d="M32 62h176v72H32z" />
          <path d="M24 62 44 28h152l20 34" />
          <path d="M44 28h152" />
          <path d="M24 62c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18c0 10 8 18 18 18s18-8 18-18" />
          <path d="M68 134V98h44v36" />
          <path d="M132 134V98h48v36" />
          <path d="M132 98h48" />
          <path d="M76 106h28" />
        </g>
        <g className="wholesaler-line-drawing-box">
          <path d="M188 118h34v16h-34z" />
          <path d="m188 118 17-10 17 10" />
          <path d="M205 108v26" />
        </g>
      </svg>
    </div>
  );
}
