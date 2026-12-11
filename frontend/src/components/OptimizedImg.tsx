import { SiteImage } from "./SiteImage.tsx"

type OptimizedImgProps = {
  src: string
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
}

/** Performance-oriented image wrapper (eager + high fetch priority when `priority`). */
export function OptimizedImg(props: OptimizedImgProps) {
  return <SiteImage {...props} />
}