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
  const defaultSize = isMark ? "h-12 w-12" : "h-16 w-16"
  const sizeClass = /\b(?:h|w|size)-/.test(className) ? "" : defaultSize
  const surfaceClass = onDark ? "rounded-full bg-white shadow-md ring-2 ring-white/90" : ""

  return (
    <img
      src={isMark ? LOGO_MARK_SRC : LOGO_SRC}
      alt="Strong Livestock"
      width={512}
      height={512}
      decoding="async"
      className={`object-contain ${surfaceClass} ${sizeClass} ${className}`}
    />
  )
}
