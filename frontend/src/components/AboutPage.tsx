import ArrowRight from "lucide-react/icons/arrow-right"
import { AboutValuesSection } from "./AboutValuesSection.tsx"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { aboutPage, shopCategories } from "../data.ts"
import { goToConsultationSection, goToView, navigateHref } from "../navigation.ts"
import { primaryButtonClass, secondaryButtonClass } from "../ui.ts"

const aboutSectionPhotoClass =
  "h-[min(80dvh,480px)] w-full object-cover object-center motion-safe:transition-transform motion-safe:duration-700 hover:scale-[1.03] sm:h-[min(75dvh,520px)] lg:h-[min(70dvh,480px)]"

export function AboutPage() {
  return (
    <div id="about-page" className="bg-surface">
      <AgriTechHeroSection
        title={aboutPage.heroTitle}
        lead={aboutPage.heroLead}
        imageSrc={aboutPage.heroImages[0]?.src}
        imageAlt={aboutPage.heroImages[0]?.alt ?? "Strong Livestock farm"}
        imageFit="cover"
        imagePosition="faces"
        imageFrameClassName="relative isolate h-[52dvh] min-h-[280px] max-h-[420px] w-full overflow-hidden sm:h-[58dvh] sm:max-h-[520px] sm:min-h-[360px] lg:h-[62dvh] lg:max-h-[560px]"
        priority
      />

      <AboutValuesSection />

      {/* Expertise — text left, image right; tops aligned */}
      <section className="px-4 pt-10 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8 lg:pt-14 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-[2.35rem] lg:leading-tight">
              {aboutPage.expertise.title}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">{aboutPage.expertise.text}</p>
            <ul className="mt-6 space-y-2.5">
              {aboutPage.improvements.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink/80">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ochre" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => goToConsultationSection()}
              className={`${primaryButtonClass} mt-8 gap-2`}
            >
              Visit the farm
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <figure className="overflow-hidden">
            <img
              src={aboutPage.expertise.image.src}
              alt={aboutPage.expertise.image.alt}
              loading="lazy"
              className={aboutSectionPhotoClass}
            />
          </figure>
        </div>
      </section>

      {/* Offerings — stacked category rows */}
      <section className="bg-canvas px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <figure className="order-2 overflow-hidden lg:order-1">
            <img
              src={aboutPage.offerings.image.src}
              alt={aboutPage.offerings.image.alt}
              loading="lazy"
              className={aboutSectionPhotoClass}
            />
          </figure>
          <div className="order-1 lg:order-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-[2.35rem] lg:leading-tight">
              {aboutPage.offerings.title}
            </h2>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {shopCategories.map((category, index) => (
                <li key={category.id}>
                  <a
                    href={category.href}
                    onClick={(event) => {
                      event.preventDefault()
                      navigateHref(category.href)
                    }}
                    className="group flex items-start gap-4 py-5 transition duration-300 hover:bg-surface/70 sm:gap-5 sm:py-6"
                  >
                    <span className="font-display text-sm font-bold tabular-nums text-ochre">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-3">
                        <span className="font-display text-base font-bold tracking-wide text-ink uppercase transition group-hover:text-brand sm:text-lg">
                          {category.label}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-muted transition duration-300 group-hover:translate-x-0.5 group-hover:text-brand"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted">{category.description}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => goToView("shop")}
              className={`${secondaryButtonClass} mt-8 gap-2`}
            >
              Open the shop
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

    </div>
  )
}
