import { getFarmStoryById } from "../data.ts"
import { goToView } from "../navigation.ts"
import { secondaryButtonClass } from "../ui.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"

type FarmStoryPageProps = {
  storyId: string
}

export function FarmStoryPage({ storyId }: FarmStoryPageProps) {
  const post = getFarmStoryById(storyId)

  if (!post) {
    return (
      <div className="bg-canvas px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-2xl font-bold text-ink uppercase">Story not found</h1>
          <p className="mt-3 text-sm text-muted">That farm story may have moved or is no longer published.</p>
          <button type="button" onClick={() => goToView("farm-life")} className={`${secondaryButtonClass} mt-8`}>
            All farm stories
          </button>
        </div>
      </div>
    )
  }

  return (
    <div id="farm-story-page" className="bg-canvas">
      <AgriTechHeroSection
        title={post.title}
        lead={post.excerpt}
        imageSrc={post.cover.src}
        imageAlt={post.cover.alt}
        priority
      />

      <article className="border-t border-line px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-ochre uppercase">Farm story</p>
          <p className="mt-6 text-base leading-relaxed text-ink sm:text-lg sm:leading-relaxed">{post.body}</p>

          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {post.gallery.map((image) => (
              <figure key={image.src} className="overflow-hidden rounded-2xl">
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </figure>
            ))}
          </div>

          <footer className="mt-14 border-t border-line pt-10">
            <button type="button" onClick={() => goToView("farm-life")} className={secondaryButtonClass}>
              ← All farm stories
            </button>
          </footer>
        </div>
      </article>
    </div>
  )
}