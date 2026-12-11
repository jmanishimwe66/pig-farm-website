import type { MouseEvent } from "react"
import { farmLife } from "../data.ts"
import type { FarmBlogPost } from "../types.ts"
import { goToFarmStory, pathForFarmStory } from "../navigation.ts"

type FarmStoryCardsProps = {
  /** Defaults to the first farm story (latest / lead story on home). */
  post?: FarmBlogPost
}

function openFarmStory(event: MouseEvent<HTMLAnchorElement>, storyId: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  goToFarmStory(storyId)
}

export function FarmStoryCards({ post }: FarmStoryCardsProps) {
  const story = post ?? farmLife.posts[0]
  if (!story) return null

  const storyHref = pathForFarmStory(story.id)

  return (
    <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
      <div className="lg:col-span-7">
        <img
          src={story.cover.src}
          alt={story.cover.alt}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-3xl object-cover"
        />
      </div>
      <div className="flex flex-col items-start lg:col-span-5">
        <h3 className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl lg:text-[2rem] lg:leading-tight">
          {story.title}
        </h3>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">{story.excerpt}</p>
        <a
          href={storyHref}
          onClick={(event) => openFarmStory(event, story.id)}
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-ink px-6 py-3 text-sm font-semibold text-white no-underline transition duration-300 hover:bg-brand-deep"
        >
          Read more
        </a>
      </div>
    </article>
  )
}