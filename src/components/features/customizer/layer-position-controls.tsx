export function LayerPositionControls({ x, y, onChange }: {
  x: number; y: number; onChange: (point: { x?: number; y?: number }) => void;
}) {
  return <div className="mt-4 grid grid-cols-2 gap-4">
    <label className="text-xs font-semibold">Horizontal position
      <input aria-label="Horizontal position" type="range" min={0} max={400} value={x}
        onChange={event => onChange({ x: Number(event.target.value) })} className="mt-2 w-full accent-[var(--brand)]" />
    </label>
    <label className="text-xs font-semibold">Vertical position
      <input aria-label="Vertical position" type="range" min={0} max={300} value={y}
        onChange={event => onChange({ y: Number(event.target.value) })} className="mt-2 w-full accent-[var(--brand)]" />
    </label>
  </div>;
}
