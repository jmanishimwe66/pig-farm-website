export const primaryButtonClass =
  "inline-flex items-center justify-center rounded-full bg-brand px-6 py-3 font-display text-[12px] font-semibold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(23,61,43,0.28)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-deep hover:shadow-[0_12px_24px_rgba(15,42,30,0.32)]"

export const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-full border-2 border-brand bg-transparent px-6 py-3 font-display text-[12px] font-semibold uppercase tracking-[0.14em] text-brand transition duration-300 hover:-translate-y-0.5 hover:bg-brand hover:text-white"

export const fieldClass =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink transition duration-300 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"

export const compactFieldClass =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink transition duration-300 placeholder:text-muted/70 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"

/** Number inputs without browser spin buttons; pair with empty string instead of 0 when unset. */
export const compactNumberFieldClass = `${compactFieldClass} [appearance:textfield] [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`
