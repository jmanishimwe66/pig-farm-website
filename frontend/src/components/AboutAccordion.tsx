import { useRef, useState } from "react"
import ChevronLeft from "lucide-react/icons/chevron-left"
import ChevronRight from "lucide-react/icons/chevron-right"
import { aboutPanels, aboutSectionHeading } from "../data.ts"

export function AboutAccordion() {
  const [activeId, setActiveId] = useState(aboutPanels[0]?.id ?? "housing")
  const activePanel = aboutPanels.find((panel) => panel.id === activeId) ?? aboutPanels[0]
  const scrollerRef = useRef<HTMLDivElement>(null)

  function scrollByCard(direction: -1 | 1) {
    const scroller = scrollerRef.current
    if (!scroller) return
    const card = scroller.querySelector<HTMLElement>("article")
    const amount = (card?.offsetWidth ?? scroller.clientWidth * 0.82) + 16
    scroller.scrollBy({ left: direction * amount, behavior: "smooth" })
  }

  return (
    <section id="about" className="scroll-mt-24 bg-canvas px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="max-w-5xl">
          <h2 className="mb-10 font-display text-3xl font-bold tracking-wide text-ink uppercase sm:text-4xl lg:mb-0 lg:text-[2.65rem] lg:leading-tight">
            {aboutSectionHeading}
          </h2>
        </header>

        {/* Mobile: horizontal sliding cards */}
        <div className="lg:hidden">
          <div
            ref={scrollerRef}
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
            aria-label="Why Strong Livestock highlights"
          >
            {aboutPanels.map((panel) => (
              <article
                key={panel.id}
                className="flex w-[min(82vw,20.5rem)] shrink-0 snap-center flex-col overflow-hidden rounded-[1.5rem] border border-line/90 bg-surface shadow-sm"
              >
                <div className="relative aspect-[5/4] w-full overflow-hidden">
                  <img
                    src={panel.image.src}
                    alt={panel.image.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold tracking-wide text-ink uppercase">
                    {panel.title}
                  </h3>
                  {panel.text ? (
                    <p className="mt-3 text-sm leading-relaxed text-ink/80">{panel.text}</p>
                  ) : null}
                  {panel.items ? (
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/80">
                      {panel.items.map((item) => (
                        <li key={item} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2.5">
            <button
              type="button"
              aria-label="Previous highlight"
              onClick={() => scrollByCard(-1)}
              className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-sm transition duration-300 hover:bg-cream"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next highlight"
              onClick={() => scrollByCard(1)}
              className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-sm transition duration-300 hover:bg-cream"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop / tablet: image + accordion */}
        <div className="mt-10 hidden items-stretch gap-10 sm:mt-10 lg:mt-12 lg:grid lg:grid-cols-2 lg:gap-x-16 lg:gap-y-12">
          <figure
            className="relative mx-auto h-[min(72dvh,26rem)] w-full max-w-xl overflow-hidden rounded-[1.75rem] shadow-md sm:h-[min(76dvh,30rem)] sm:max-w-2xl lg:mx-0 lg:h-[80dvh] lg:max-w-[38rem] lg:justify-self-start"
            aria-label="Farm imagery for mission, vision, and history"
          >
            {aboutPanels.map((panel) => {
              const focused = activeId === panel.id
              return (
                <img
                  key={panel.id}
                  src={panel.image.src}
                  alt={panel.image.alt}
                  width={640}
                  height={800}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-[opacity,transform] motion-safe:duration-500 motion-safe:ease-out ${
                    focused
                      ? "z-10 scale-100 opacity-100"
                      : "pointer-events-none z-0 scale-[1.04] opacity-0"
                  }`}
                />
              )
            })}
            <figcaption className="sr-only">{activePanel?.title}: {activePanel?.image.alt}</figcaption>
          </figure>

          <div className="flex flex-col gap-3 sm:gap-4 lg:max-w-xl lg:justify-self-end lg:pl-2">
            {aboutPanels.map((panel) => {
              const open = activeId === panel.id
              const buttonId = `about-panel-${panel.id}`
              return (
                <div
                  key={panel.id}
                  onMouseEnter={() => setActiveId(panel.id)}
                  className={`overflow-hidden rounded-[1.35rem] border transition-[background-color,border-color,box-shadow] duration-300 ${
                    open
                      ? "border-transparent bg-accent-soft shadow-sm"
                      : "border-line/90 bg-surface shadow-[0_1px_0_rgba(34,39,34,0.04)] hover:border-brand/20"
                  }`}
                >
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={open}
                    aria-controls={`${buttonId}-content`}
                    onClick={() => setActiveId(panel.id)}
                    className={`flex w-full items-center text-left ${
                      open ? "px-6 pb-1 pt-6 sm:px-7 sm:pt-7" : "px-6 py-5 sm:px-7 sm:py-[1.35rem]"
                    }`}
                  >
                    <span className="font-display text-lg font-bold tracking-wide text-ink uppercase sm:text-xl">
                      {panel.title}
                    </span>
                  </button>
                  <div
                    id={`${buttonId}-content`}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    aria-hidden={!open}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-6 sm:px-7 sm:pb-7">
                        {panel.text ? (
                          <p className="text-sm leading-relaxed text-ink/80 sm:text-[15px]">{panel.text}</p>
                        ) : null}
                        {panel.items ? (
                          <ul className="space-y-2 text-sm leading-relaxed text-ink/80 sm:text-[15px]">
                            {panel.items.map((item) => (
                              <li key={item} className="flex gap-2.5">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
