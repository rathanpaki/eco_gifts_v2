interface CheckoutStepActionsProps {
  continueLabel: string;
  onBack?: () => void;
  onContinue: () => void;
}

export function CheckoutStepActions({
  continueLabel,
  onBack,
  onContinue,
}: CheckoutStepActionsProps) {
  return (
    <div className="flex items-center gap-3">
    {onBack ? <button type="button" onClick={onBack} className="min-h-12 rounded-xl border border-[var(--line)] px-5 text-sm font-semibold text-[var(--brand)]">Back</button> : null}
    <button
      type="button"
      onClick={onContinue}
      className="premium-action flex min-h-12 w-full flex-1 items-center justify-center rounded-xl bg-[var(--brand)] px-[22px] text-sm font-semibold text-white sm:min-h-11"
    >
      {continueLabel}
    </button>
    </div>
  );
}
