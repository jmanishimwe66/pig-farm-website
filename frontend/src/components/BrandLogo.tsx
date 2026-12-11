type BrandLogoProps = {
  /** Full circular mark with “Strong Livestock” (default) or icon-only crop */
  variant?: "full" | "mark"
  /** Footer / admin dark surfaces */
  onDark?: boolean
  className?: string
}

const LOGO_SRC = "/logo.png"
/** Stamp asset was black-on-black; header uses main logo for contrast. */
const LOGO_MARK_SRC = "/logo.png"

export function BrandLogo({ variant = "full", onDark = false, className = "" }: BrandLogoProps) {
  const isMark = variant === "mark"
  const defaultSize = isMark ? "h-10 w-auto max-w-[2.75rem]" : "h-12 w-auto max-w-[11.5rem] sm:h-14 sm:max-w-[13rem]"
  const surfaceClass = onDark ? "rounded-full bg-white p-1 shadow-md ring-2 ring-white/90" : ""

  return (
    <img
      src={isMark ? LOGO_MARK_SRC : LOGO_SRC}
      alt="Strong Livestock"
      width={variant === "mark" ? 40 : 160}
      height={variant === "mark" ? 40 : 56}
      decoding="async"
      className={`object-contain ${surfaceClass} ${className || defaultSize}`}
    />
  )
}