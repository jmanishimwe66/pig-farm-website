type SiteImageProps = {
  src: string
  alt: string
  className?: string
  /** Above-the-fold hero / LCP image */
  priority?: boolean
  sizes?: string
}

export function SiteImage({ src, alt, className, priority = false, sizes }: SiteImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      sizes={sizes}
    />
  )
}