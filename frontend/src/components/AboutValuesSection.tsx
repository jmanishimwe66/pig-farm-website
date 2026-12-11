import type { LucideIcon } from "lucide-react"
import Focus from "lucide-react/icons/focus"
import RefreshCw from "lucide-react/icons/refresh-cw"
import Sparkles from "lucide-react/icons/sparkles"
import { aboutPage } from "../data.ts"

const ICONS: Record<(typeof aboutPage.valuesSection.cards)[number]["id"], LucideIcon> = {
  clarity: Focus,
  adaptability: RefreshCw,
  focus: Sparkles,
}

export function AboutValuesSection() {
  const { headingParts, cards } = aboutPage.valuesSection

  return (
    <section className="bg-canvas px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20" aria-labelledby="about-values-heading">
      <div className="mx-auto max-w-7xl">
        <h2
          id="about-values-heading"
          className="max-w-4xl font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.65rem]"
        >
          {headingParts.map((part) => (
            <span key={part.text} className={part.emphasis ? "text-muted" : "text-ink"}>
              {part.text}
            </span>
          ))}
        </h2>

        <ul className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = ICONS[card.id]
            return (
              <li
                key={card.id}
                className="flex min-h-[15rem] flex-col rounded-2xl bg-surface p-6 shadow-sm sm:min-h-[16.5rem] sm:p-7"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand text-white">
                  <Icon className="h-[1.15rem] w-[1.15rem] stroke-[2.25]" aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-ink">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{card.description}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}