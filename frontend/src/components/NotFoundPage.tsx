import { goToView } from "../navigation.ts"
import { primaryButtonClass, secondaryButtonClass } from "../ui.ts"

export function NotFoundPage() {
  return (
    <section className="bg-canvas px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl text-center">
        <p className="font-display text-[11px] font-semibold tracking-[0.14em] text-ochre uppercase">Page not found</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">This page is not on the farm site</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          The link may be old or mistyped. You can go back home or open the farm shop.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => goToView("home")} className={primaryButtonClass}>
            Back home
          </button>
          <button type="button" onClick={() => goToView("shop")} className={secondaryButtonClass}>
            Open shop
          </button>
        </div>
      </div>
    </section>
  )
}
