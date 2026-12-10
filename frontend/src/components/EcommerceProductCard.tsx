import { useState } from "react"
import ArrowUpRight from "lucide-react/icons/arrow-up-right"
import { SiteImage } from "./SiteImage.tsx"

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=800&q=80",
] as const

export type EcommerceProductCardProps = {
  title?: string
  subtitle?: string
  description?: string
  price?: string
  images?: readonly string[]
  buyLabel?: string
  onBuyClick?: () => void
  className?: string
}

export function EcommerceProductCard({
  title = "Full Force Low Sneakers",
  subtitle = "Own the Court",
  description = "Step back to classic hoop style with a durable leather.",
  price = "Rs. 14,999.00",
  images = DEFAULT_IMAGES,
  buyLabel = "Buy Now",
  onBuyClick,
  className = "",
}: EcommerceProductCardProps) {
  const slides = images.length > 0 ? images : DEFAULT_IMAGES
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = Math.min(activeIndex, slides.length - 1)
  const activeImage = slides[safeIndex] ?? slides[0]

  return (
    <article
      className={`w-full max-w-[340px] overflow-hidden rounded-[28px] border border-line bg-surface p-3.5 shadow-sm lg:max-w-none ${className}`}
    >
      <div className="group relative aspect-square w-full overflow-hidden rounded-[20px] bg-cream">
        <SiteImage
          src={activeImage}
          alt={title}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 340px"
          className="h-full w-full object-cover"
        />

        {slides.length > 1 ? (
          <div className="absolute inset-x-0 bottom-3.5 flex items-center justify-center gap-1.5">
            {slides.map((slide, index) => (
              <button
                key={`${slide}-${index}`}
                type="button"
                aria-label={`Show image ${index + 1}`}
                aria-current={index === safeIndex}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  index === safeIndex ? "bg-white" : "bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="px-2 pt-4 pb-2">
        <h3 className="font-display text-xl font-bold tracking-wide text-ink">{title}</h3>
        {subtitle ? (
          <p className="mt-1 font-display text-sm font-medium tracking-wide text-muted">{subtitle}</p>
        ) : null}
        {description ? (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
        <span className="rounded-full bg-cream px-4 py-2.5 font-display text-xs font-bold tracking-tight text-ink">
          {price}
        </span>
        <button
          type="button"
          onClick={onBuyClick}
          className="group/btn flex items-center gap-2.5 rounded-full bg-brand py-1.5 pr-1.5 pl-4 text-white transition-colors hover:bg-brand-deep"
        >
          <span className="font-display text-xs font-semibold tracking-[0.12em] uppercase">{buyLabel}</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ochre">
            <ArrowUpRight
              className="text-ink transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
              size={14}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </article>
  )
}
