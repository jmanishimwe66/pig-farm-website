import { useState } from "react"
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
  price?: string
  images?: readonly string[]
  buyLabel?: string
  onBuyClick?: () => void
  className?: string
}

export function EcommerceProductCard({
  title = "Full Force Low Sneakers",
  price = "Rs. 14,999.00",
  images = DEFAULT_IMAGES,
  buyLabel = "Buy",
  onBuyClick,
  className = "",
}: EcommerceProductCardProps) {
  const slides = images.length > 0 ? images : DEFAULT_IMAGES
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = Math.min(activeIndex, slides.length - 1)
  const activeImage = slides[safeIndex] ?? slides[0]

  return (
    <article
      className={`flex w-full max-w-[340px] flex-col overflow-hidden rounded-[28px] border border-line bg-surface p-3.5 text-ink shadow-sm lg:max-w-none ${className}`}
    >
      <div className="relative overflow-hidden rounded-[20px] bg-cream">
        <SiteImage
          src={activeImage}
          alt={title}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 340px"
          className="aspect-[3/4] w-full object-cover lg:aspect-[100/129]"
        />

        {slides.length > 1 ? (
          <div className="absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5">
            {slides.map((slide, index) => (
              <button
                key={`${slide}-${index}`}
                type="button"
                aria-label={`Show image ${index + 1}`}
                aria-current={index === safeIndex}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  index === safeIndex ? "bg-white" : "bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="px-1 pt-4">
        <h3 className="font-display text-[1.05rem] leading-tight font-bold tracking-wide text-ink uppercase">
          {title}
        </h3>
        <p className="mt-1 font-display text-[13px] leading-snug font-semibold whitespace-nowrap text-brand">
          {price}
        </p>
      </div>

      <button
        type="button"
        onClick={onBuyClick}
        className="mt-4 w-full rounded-full bg-brand px-4 py-3.5 font-display text-[12px] font-bold tracking-[0.14em] text-white uppercase transition hover:bg-brand-deep"
      >
        {buyLabel}
      </button>
    </article>
  )
}
