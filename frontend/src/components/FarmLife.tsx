import { useEffect, useState } from "react"
import { farmLife } from "../data.ts"
import { goToView } from "../navigation.ts"
import type { FarmBlogPost } from "../types.ts"
import { secondaryButtonClass } from "../ui.ts"
import { FarmStoryCards } from "./FarmStoryCards.tsx"
import { FarmStoryDialog } from "./SiteDialogs.tsx"

export function FarmLife() {
  const [activePost, setActivePost] = useState<FarmBlogPost | null>(null)

  useEffect(() => {
    if (!activePost) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [activePost])

  return (
    <section
      id="farm-life"
      className="scroll-mt-24 bg-canvas px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="max-w-xl font-display text-2xl font-bold tracking-wide text-ink uppercase sm:text-3xl lg:leading-tight">
            {farmLife.title}
          </h2>
          <button
            type="button"
            onClick={() => goToView("farm-life")}
            className={`${secondaryButtonClass} w-fit shrink-0 self-end px-5 py-2.5`}
          >
            All farm stories
          </button>
        </div>

        <div className="mt-10 sm:mt-12 lg:mt-14">
          <FarmStoryCards compact onReadMore={setActivePost} />
        </div>
      </div>

      <FarmStoryDialog open={activePost !== null} post={activePost} onClose={() => setActivePost(null)} />
    </section>
  )
}
