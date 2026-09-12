"use client";
import type { MouseEvent, RefObject } from "react";
import type { DesignSide } from "@/types/customizer.types";

interface PreviewProps {
  side: DesignSide;
  onSideChange: (side: DesignSide) => void;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onMouseDown: (event: MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (event: MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp: () => void;
}
export function PersonalizerCanvasPreview({
  side, onSideChange, canvasRef, onMouseDown, onMouseMove, onMouseUp,
}: PreviewProps) {
  return <section aria-labelledby="live-preview-title" className="w-full rounded-3xl bg-[var(--subtle)] p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="live-preview-title" className="text-xs font-semibold uppercase text-[var(--muted)]">Live preview</h2>
      <div className="flex rounded-xl border border-[var(--line)] bg-[var(--page)] p-1" aria-label="Card side">
        {(["front", "back"] as const).map(cardSide => <button key={cardSide} type="button"
          aria-pressed={side === cardSide} onClick={() => onSideChange(cardSide)}
          className={`min-h-10 rounded-lg px-5 text-sm font-semibold capitalize ${side === cardSide ? "bg-[#eef4ee] text-[var(--brand)]" : ""}`}>{cardSide}</button>)}
      </div>
    </div>
    <div className="mt-4 rounded-2xl border border-[#b5c9b6] bg-[var(--page)] p-3 shadow-sm sm:p-5">
      <p className="mb-3 text-center text-xs text-[var(--muted)]">Editing the {side}. Switch sides to personalize both.</p>
      <canvas ref={canvasRef} width={400} height={300} onMouseDown={onMouseDown}
        onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
        className="mx-auto h-auto w-full max-w-[400px] touch-pan-y cursor-move rounded-xl border border-[var(--line)]"
        aria-label={`Interactive ${side} personalization preview`} />
    </div>
    <p className="mt-4 text-xs leading-5 text-[var(--muted)]">Drag with a mouse, or use the position controls below each selected element. Two-sided proofs are saved with the front on the left and the back on the right.</p>
  </section>;
}
