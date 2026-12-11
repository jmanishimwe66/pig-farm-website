import { useMemo } from "react"
import Minus from "lucide-react/icons/minus"
import Plus from "lucide-react/icons/plus"
import ShieldCheck from "lucide-react/icons/shield-check"
import Trash2 from "lucide-react/icons/trash-2"
import { useShopCatalog } from "../context/ShopCatalogContext.tsx"
import { productById } from "../lib/shopApi.ts"
import { cartPageHero, FARM_NAME } from "../data.ts"
import { images } from "../assets/images.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { goToContactSection, goToView } from "../navigation.ts"
import type { OrderLine } from "../types.ts"
import { primaryButtonClass, secondaryButtonClass } from "../ui.ts"

type CartPageProps = {
  lines: readonly OrderLine[]
  onChangeQty: (id: string, qty: number) => void
  onCheckout: () => void
}

function formatRwf(amount: number) {
  return `${Math.round(amount).toLocaleString("en-US")} RWF`
}

export function CartPage({ lines, onChangeQty, onCheckout }: CartPageProps) {
  const { productMap } = useShopCatalog()

  function productFor(id: string) {
    return productById([...productMap.values()], id)
  }

  function lineTotal(line: OrderLine) {
    const unit = productFor(line.id)?.priceRwf ?? 0
    return unit * line.qty
  }

  const subTotal = useMemo(
    () =>
      lines.reduce((sum, line) => {
        const unit = productMap.get(line.id)?.priceRwf ?? 0
        return sum + unit * line.qty
      }, 0),
    [lines, productMap],
  )
  const grandTotal = subTotal

  return (
    <div id="cart-page" className="bg-canvas">
      <AgriTechHeroSection
        title={cartPageHero.title}
        lead={cartPageHero.lead}
        ctaLabel={lines.length === 0 ? cartPageHero.ctaLabel : undefined}
        ctaHref={cartPageHero.ctaHref}
        imageSrc={images.pigsPair}
        imageAlt="Order from Strong Livestock"
      />
      <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.9fr)] lg:gap-8 xl:gap-10">
          {/* Cart table */}
          <div className="overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-sm">
            <div className="hidden grid-cols-[minmax(0,1.6fr)_7.5rem_6.5rem_3.5rem] gap-4 border-b border-line px-5 py-4 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase sm:grid lg:px-6">
              <span>Product</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Total</span>
              <span className="text-center">Action</span>
            </div>

            {lines.length === 0 ? (
              <div className="px-5 py-12 text-center sm:px-6">
                <p className="font-display text-lg font-bold text-ink">Your cart is empty</p>
                <p className="mt-2 text-sm text-muted">
                  Add livestock or farm produce from the shop. Final weight and price are confirmed with the farm.
                </p>
                <button
                  type="button"
                  onClick={() => goToView("shop")}
                  className={`${primaryButtonClass} mt-6`}
                >
                  Browse shop
                </button>
              </div>
            ) : (
              <ul>
                {lines.map((line) => {
                  const product = productFor(line.id)
                  const isPerKg = product?.pricingMode === "per_kg"
                  return (
                    <li
                      key={line.id}
                      className="border-b border-line px-4 py-5 last:border-b-0 sm:grid sm:grid-cols-[minmax(0,1.6fr)_7.5rem_6.5rem_3.5rem] sm:items-center sm:gap-4 sm:px-5 lg:px-6"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-cream sm:h-[4.5rem] sm:w-[4.5rem]">
                          {product?.image ? (
                            <img
                              src={product.image}
                              alt={product.alt}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold tracking-wide text-ink sm:text-base">
                            {line.name}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{line.detail}</p>
                          <p className="mt-3 font-display text-base font-bold text-ink sm:hidden">
                            {formatRwf(lineTotal(line))}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 sm:mt-0 sm:justify-center">
                        <div className="flex h-10 items-center overflow-hidden rounded-full border border-line bg-canvas">
                          <button
                            type="button"
                            aria-label={`Decrease ${line.name}`}
                            onClick={() => onChangeQty(line.id, line.qty - 1)}
                            className="grid h-10 w-10 place-items-center text-ink transition hover:bg-cream"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                            {line.qty}
                            {isPerKg ? <span className="text-[10px] text-muted"> kg</span> : null}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${line.name}`}
                            onClick={() => onChangeQty(line.id, line.qty + 1)}
                            className="grid h-10 w-10 place-items-center text-ink transition hover:bg-cream"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${line.name}`}
                          onClick={() => onChangeQty(line.id, 0)}
                          className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-deep sm:hidden"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="hidden text-right font-display text-lg font-bold tracking-tight text-ink sm:block">
                        {formatRwf(lineTotal(line))}
                      </p>

                      <div className="hidden justify-center sm:flex">
                        <button
                          type="button"
                          aria-label={`Remove ${line.name}`}
                          onClick={() => onChangeQty(line.id, 0)}
                          className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-deep"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

          </div>

          {/* Order summary */}
          <aside className="h-fit rounded-[1.75rem] border border-line bg-surface p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-xl font-bold tracking-wide text-ink">Order summary</h2>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Sub total</dt>
                <dd className="font-semibold text-ink">{formatRwf(subTotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Delivery</dt>
                <dd className="font-semibold text-ink">By appointment</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-5">
              <p className="text-sm font-semibold text-muted">Grand total</p>
              <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {formatRwf(grandTotal)}
              </p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Estimate only — final price and weight are confirmed with {FARM_NAME}.
            </p>

            <div className="mt-5 flex gap-2.5 rounded-2xl bg-cream px-3.5 py-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-muted">
                Healthy stock and farm-direct supply. Questions before you buy?{" "}
                <button
                  type="button"
                  onClick={goToContactSection}
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  Contact us
                </button>
              </p>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              disabled={lines.length === 0}
              className={`${primaryButtonClass} mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50`}
            >
              Checkout now
            </button>
          </aside>
        </div>

        {/* Bottom brand CTA */}
        <div className="mt-12 flex flex-col gap-5 rounded-[1.75rem] border border-line bg-surface px-5 py-6 shadow-sm sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-8">
          <div>
            <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-ochre-deep uppercase">
              Need help ordering?
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-wide text-ink uppercase sm:text-3xl">
              Talk to {FARM_NAME}
            </p>
          </div>
          <button type="button" onClick={goToContactSection} className={`${secondaryButtonClass} w-fit shrink-0`}>
            Let&apos;s talk
          </button>
        </div>
      </div>
      </section>
    </div>
  )
}
