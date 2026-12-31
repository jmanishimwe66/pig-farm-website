import type { LucideIcon } from "lucide-react"
import ClipboardList from "lucide-react/icons/clipboard-list"
import Clock from "lucide-react/icons/clock"
import Droplets from "lucide-react/icons/droplets"
import Home from "lucide-react/icons/home"
import MapPin from "lucide-react/icons/map-pin"
import { consultationCopy, FARM_HOURS, FARM_LOCATION } from "../data.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { ConsultationBookingForm } from "./ConsultationBookingForm.tsx"

const FOCUS_ICONS: Record<(typeof consultationCopy.focusAreas)[number]["id"], LucideIcon> = {
  housing: Home,
  "water-feed": Droplets,
  records: ClipboardList,
}

export function ConsultationPage() {
  return (
    <div id="consultation-page" className="bg-canvas">
      <AgriTechHeroSection
        title={consultationCopy.pageTitle}
        lead={consultationCopy.heroLead}
        ctaLabel="Book dates"
        ctaHref="#book-consultation"
        imageSrc="https://res.cloudinary.com/efzpryhb/image/upload/v1798709380/Farm_assessment_-_Original_timber_structures_-_P1013395_cdbxno.jpg"
        imageAlt="Visitors learning practical pig farming at Strong Livestock, Rugerero"
        priority
      />

      <section className="border-t border-line px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-ochre uppercase">
              On-site learning
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-wide text-ink uppercase sm:text-3xl lg:text-4xl">
              {consultationCopy.introHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">{consultationCopy.introText}</p>
          </div>

          <ul className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-3 sm:gap-6">
            {consultationCopy.focusAreas.map((area) => {
              const Icon = FOCUS_ICONS[area.id]
              return (
                <li
                  key={area.id}
                  className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-7"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold text-ink">{area.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{area.description}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section
        id="book-consultation"
        className="scroll-mt-24 border-t border-line px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-14">
          <aside className="lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-bold tracking-wide text-ink uppercase sm:text-3xl">
              {consultationCopy.bookingHeading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{consultationCopy.bookingAside}</p>

            <div className="mt-8 rounded-2xl border border-line bg-cream p-6">
              <p className="font-display text-3xl font-bold text-brand">
                ${consultationCopy.ratePerDayUsd}
                <span className="text-base font-semibold text-muted"> / farm day</span>
              </p>
              <p className="mt-2 text-sm text-muted">
                {consultationCopy.minDays}–{consultationCopy.maxDays} days · presets or custom length in the form
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink">
                <li className="flex gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  {FARM_LOCATION}
                </li>
                <li className="flex gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  {FARM_HOURS}
                </li>
              </ul>
            </div>
          </aside>

          <ConsultationBookingForm formId="consultation-booking-form" />
        </div>
      </section>
    </div>
  )
}