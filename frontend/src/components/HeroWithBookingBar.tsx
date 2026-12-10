import { useEffect, useState } from "react"
import { heroCopy } from "../data.ts"
import { goToView } from "../navigation.ts"
import { primaryButtonClass } from "../ui.ts"

export function HeroWithBookingBar() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) return

    const start = () => setVideoSrc(heroCopy.video)

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = window.setTimeout(start, 400)
    return () => window.clearTimeout(t)
  }, [])

  function openServices() {
    goToView("home")
    window.setTimeout(() => {
      document.getElementById("services")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 50)
  }

  return (
    <section id="home" className="relative scroll-mt-0">
      <h1 className="sr-only">{heroCopy.title}</h1>
      <div className="relative min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[#141412] sm:min-h-[calc(100dvh-5rem)]">
        <img
          src={heroCopy.poster}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className={`absolute inset-0 h-full w-full max-w-none object-cover transition-opacity duration-700 ${
            videoSrc ? "opacity-0" : "opacity-100"
          }`}
        />
        {videoSrc ? (
          <video
            className="absolute inset-0 h-full w-full max-w-none object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={heroCopy.poster}
            aria-label={heroCopy.videoLabel}
          >
            <source src={videoSrc} type="video/webm" />
          </video>
        ) : null}
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,18,0.35)_0%,rgba(20,20,18,0.55)_45%,rgba(20,20,18,0.82)_100%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-7xl flex-col items-center justify-end px-4 pb-14 pt-24 text-center sm:min-h-[calc(100dvh-5rem)] sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
          <p className="max-w-3xl font-display text-3xl font-bold tracking-wide text-white uppercase sm:text-4xl lg:text-5xl lg:leading-tight">
            {heroCopy.title}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => goToView("shop")} className={primaryButtonClass}>
              {heroCopy.primaryCta}
            </button>
            <button
              type="button"
              onClick={openServices}
              className="inline-flex items-center justify-center rounded-full border-2 border-white bg-transparent px-6 py-3 font-display text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition duration-300 hover:bg-white hover:text-brand"
            >
              {heroCopy.secondaryCta}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}