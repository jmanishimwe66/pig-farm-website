import { farmLife } from "../data.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { FarmStoryCards } from "./FarmStoryCards.tsx"

export function FarmLifePage() {
  return (
    <div id="farm-life-page" className="bg-canvas">
      <AgriTechHeroSection
        title={farmLife.title}
        lead={farmLife.heroLead}
        ctaLabel="Browse stories"
        ctaHref="#farm-life-stories"
        imageSrc={farmLife.posts[0]?.cover.src}
        imageAlt={farmLife.posts[0]?.cover.alt ?? "Farm life at Strong Livestock"}
        priority
      />

      <section id="farm-life-stories" className="border-t border-line bg-canvas px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-16 sm:gap-20 lg:gap-24">
          {farmLife.posts.map((post) => (
            <FarmStoryCards key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  )
}