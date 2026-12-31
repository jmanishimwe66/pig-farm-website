import { images } from "../assets/images.ts"
import { OptimizedImg } from "./OptimizedImg.tsx"
import { heroBandClass, heroBandCtaClass } from "./heroBand.ts"

export type AgriTechHeroSectionProps = {
  framed?: boolean
  title: string
  lead: string
  ctaLabel?: string
  ctaHref?: string
  imageSrc?: string
  imageAlt?: string
  priority?: boolean
  /** `contain` = full photo; `cover` = fill frame (may crop). */
  imageFit?: "cover" | "contain"
  /** Focal point when cropping with `cover` (e.g. `top` keeps heads, trims bottom). */
  imagePosition?: "top" | "center" | "left" | "faces" | "shop"
  /** Replaces the default image-frame height. Use when one page needs a shorter mobile photo. */
  imageFrameClassName?: string
}

export function AgriTechHeroSection({
  framed = false,
  title,
  lead,
  ctaLabel,
  ctaHref,
  imageSrc = images.pigFieldWide,
  imageAlt = "Farmland at Strong Livestock, Rugerero",
  priority = false,
  imageFit = "cover",
  imagePosition = "center",
  imageFrameClassName = "relative isolate h-[max(82dvh,560px)] min-h-[560px] w-full overflow-hidden sm:min-h-[620px] lg:min-h-[680px]",
}: AgriTechHeroSectionProps) {
  const objectPositionClass =
    imagePosition === "top"
      ? "object-top"
      : imagePosition === "left"
        ? "object-left"
        : imagePosition === "faces"
          ? "object-[center_22%]"
          : imagePosition === "shop"
            ? "object-[32%_78%]"
            : "object-center"
  const imageClass =
    imageFit === "contain"
      ? "h-full w-full object-contain object-center"
      : `absolute inset-0 h-full w-full object-cover ${objectPositionClass}`
  const hero = (
    <section className={`flex w-full flex-col overflow-hidden ${framed ? "rounded-t-2xl" : ""}`} aria-label={title}>
      <div className={heroBandClass}>
        <div className="flex min-h-[min(38vh,22rem)] items-center px-4 py-14 sm:min-h-[min(42vh,26rem)] sm:px-8 sm:py-16 md:min-h-[min(44vh,28rem)] md:px-14 md:py-20 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[3.25rem]">
              {title}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/85 sm:mt-5 sm:text-base">{lead}</p>
            {ctaLabel && ctaHref ? (
              <a href={ctaHref} className={`mt-7 sm:mt-8 ${heroBandCtaClass}`}>
                {ctaLabel}
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className={`${imageFrameClassName} ${
          imageFit === "contain" ? "flex items-center justify-center bg-[#141412]" : ""
        }`}
      >
        <OptimizedImg
          src={imageSrc}
          alt={imageAlt}
          priority={priority}
          sizes="100vw"
          className={imageClass}
        />
      </div>
    </section>
  )

  if (!framed) {
    return hero
  }

  return <div className="w-full bg-brand-deep px-6 pt-10 md:px-12">{hero}</div>
}