type BrandLogoProps = {
  /** Full circular mark with “Strong Livestock” (default) or icon-only crop */
  variant?: "full" | "mark"
  /** Footer / admin dark surfaces */
  onDark?: boolean
  className?: string
}

const LOGO_SRC = "/logo.png"

export function BrandLogo({ variant = "full", onDark = false, className = "" }: BrandLogoProps) {
  const sizeClass =
    variant === "mark" ? "h-10 w-10 object-contain" : "h-12 w-auto max-w-[11.5rem] object-contain sm:h-14 sm:max-w-[13rem]"
  const surfaceClass = onDark ? "rounded-full bg-white p-1 shadow-sm" : ""

  return (
    <img
      src={LOGO_SRC}
      alt="Strong Livestock"
      width={variant === "mark" ? 40 : 160}
      height={variant === "mark" ? 40 : 56}
      decoding="async"
      className={`${sizeClass} ${surfaceClass} ${className}`}
    />
  )
}