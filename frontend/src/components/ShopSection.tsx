import { useMemo, useState } from "react"
import { shopIntro, shopToolbarFilters } from "../data.ts"
import { navigateHref, type ShopCategoryParam } from "../navigation.ts"
import { productMatchesShopRoute } from "../lib/shopFilters.ts"
import { useShopCatalog } from "../context/ShopCatalogContext.tsx"
import { formatProductPrice } from "../lib/productPricing.ts"
import type { ShopProduct } from "../types.ts"
import { secondaryButtonClass } from "../ui.ts"
import { images } from "../assets/images.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { EcommerceProductCard } from "./EcommerceProductCard.tsx"
import { ProductBuyDialog } from "./ProductBuyDialog.tsx"

function ShopCatalogToolbar({
  activeCategory,
  categories,
}: {
  activeCategory: ShopCategoryParam
  categories: readonly (typeof shopToolbarFilters)[number][]
}) {
  return (
    <div className="mx-auto mb-10 max-w-7xl sm:mb-12">
      <div>
        <p className="font-display text-[11px] font-semibold tracking-[0.14em] text-ochre uppercase">Category</p>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === null}
            onClick={() => navigateHref("/shop")}
            className={`rounded-full px-4 py-2 font-display text-[11px] font-semibold tracking-[0.1em] uppercase transition ${
              activeCategory === null ? "bg-brand text-white" : "bg-cream text-ink hover:bg-accent-soft"
            }`}
          >
            All
          </button>
          {categories.map((entry) => {
            const selected = activeCategory === entry.id
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => navigateHref(entry.href)}
                className={`rounded-full px-4 py-2 font-display text-[11px] font-semibold tracking-[0.1em] uppercase transition ${
                  selected ? "bg-brand text-white" : "bg-cream text-ink hover:bg-accent-soft"
                }`}
              >
                {entry.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

type ShopSectionProps = {
  /** Landing shows 3 most recently added products; full shop shows the complete catalog. */
  variant?: "landing" | "full"
  onOpenFullShop?: () => void
  /** Category from /shop or /shop/:id — toolbar filters catalog from Supabase. */
  category?: ShopCategoryParam
}

function ProductCard({ product, onBuy }: { product: ShopProduct; onBuy: (product: ShopProduct) => void }) {
  return (
    <EcommerceProductCard
      className="mx-auto sm:mx-0"
      title={product.name}
      price={formatProductPrice(product)}
      images={[product.image]}
      buyLabel="Buy"
      onBuyClick={() => onBuy(product)}
    />
  )
}

export function ShopSection({ variant = "landing", onOpenFullShop, category = null }: ShopSectionProps) {
  const { products: catalog, recentProducts, loading } = useShopCatalog()
  const [buying, setBuying] = useState<ShopProduct | null>(null)
  const isFull = variant === "full"

  const categoriesWithProducts = useMemo(() => {
    return shopToolbarFilters.filter((entry) => catalog.some((product) => productMatchesShopRoute(product, entry.id)))
  }, [catalog])

  const catalogFiltered = useMemo(() => {
    if (!category) return catalog
    return catalog.filter((product) => productMatchesShopRoute(product, category))
  }, [catalog, category])

  const products = isFull ? catalogFiltered : recentProducts
  const activeCategory = category ? (shopToolbarFilters.find((entry) => entry.id === category) ?? null) : null
  const heroTitle = activeCategory?.label ?? shopIntro.pageTitle

  if (isFull) {
    const shopLead = activeCategory?.description ?? shopIntro.pageLead

    return (
      <div id="shop-page" className="bg-canvas">
        <AgriTechHeroSection
          title={heroTitle}
          lead={shopLead}
          ctaLabel={shopIntro.ctaLabel}
          ctaHref="#shop-products"
          imageSrc={images.shopHeroPigs}
          imageAlt="Pigs in the pen at Strong Livestock, Rugerero"
          imagePosition="shop"
          imageFrameClassName="relative isolate h-[42dvh] min-h-[240px] max-h-[340px] w-full overflow-hidden sm:h-[min(48dvh,420px)] sm:max-h-[440px] sm:min-h-[300px]"
          priority
        />

        <section id="shop-products" className="border-t border-line px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <ShopCatalogToolbar activeCategory={category} categories={categoriesWithProducts} />
          {loading ? (
            <p className="mx-auto max-w-7xl text-sm text-muted">Loading products…</p>
          ) : products.length === 0 ? (
            <p className="mx-auto max-w-7xl text-sm text-muted">No products in this category yet.</p>
          ) : (
            <div className="mx-auto grid max-w-7xl justify-items-center gap-8 sm:grid-cols-2 sm:justify-items-stretch lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onBuy={setBuying} />
              ))}
            </div>
          )}
        </section>
        <ProductBuyDialog key={buying?.id ?? "closed"} product={buying} onClose={() => setBuying(null)} />
      </div>
    )
  }

  return (
    <section id="shop" className="scroll-mt-24 bg-surface px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto grid max-w-7xl sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-x-8">
        <h2 className="max-w-xl font-display text-3xl font-bold tracking-wide text-ink uppercase sm:col-start-1 sm:row-start-1 sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
          {shopIntro.title}
        </h2>
        <button
          type="button"
          onClick={onOpenFullShop}
          className={`${secondaryButtonClass} order-3 mt-10 shrink-0 justify-self-start sm:order-none sm:col-start-2 sm:row-start-1 sm:mt-0 sm:justify-self-end`}
        >
          {shopIntro.ctaLabel}
        </button>
        {loading ? (
          <p className="order-2 mt-10 text-sm text-muted sm:order-none sm:col-span-2 sm:row-start-2 sm:mt-12">
            Loading products…
          </p>
        ) : (
          <div className="order-2 mt-10 grid justify-items-center gap-6 sm:order-none sm:col-span-2 sm:row-start-2 sm:mt-12 sm:grid-cols-2 sm:justify-items-stretch sm:gap-8 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onBuy={setBuying} />
            ))}
          </div>
        )}
      </div>
      <ProductBuyDialog key={buying?.id ?? "closed"} product={buying} onClose={() => setBuying(null)} />
    </section>
  )
}