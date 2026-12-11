import { useMemo } from "react"
import { shopIntro, shopToolbarFilters } from "../data.ts"
import { navigateHref, type ShopCategoryParam } from "../navigation.ts"
import { productMatchesShopRoute } from "../lib/shopFilters.ts"
import { useShopCatalog } from "../context/ShopCatalogContext.tsx"
import { useShopSettings } from "../context/ShopSettingsContext.tsx"
import {
  buildProductWhatsAppMessage,
  formatProductPrice,
  isPerKgSaleType,
  productCardSubtitle,
  usesCartCheckout,
} from "../lib/productPricing.ts"
import { whatsappUrl } from "../lib/shopSettings.ts"
import type { CatalogItem, ShopProduct } from "../types.ts"
import { secondaryButtonClass } from "../ui.ts"
import { images } from "../assets/images.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { EcommerceProductCard } from "./EcommerceProductCard.tsx"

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
  onAdd: (item: CatalogItem, qty?: number) => void
  /** Landing shows 3 most recently added products; full shop shows the complete catalog. */
  variant?: "landing" | "full"
  onOpenFullShop?: () => void
  /** Category from /shop or /shop/:id — toolbar filters catalog from Supabase. */
  category?: ShopCategoryParam
}

function ProductCard({
  product,
  onAdd,
}: {
  product: ShopProduct
  onAdd: (item: CatalogItem, qty?: number) => void
}) {
  const { settings } = useShopSettings()
  const minKg = product.minKg ?? (product.saleType === "commercial_live" ? 30 : 1)
  const checkoutOnCart = usesCartCheckout(product.saleType)

  function handleBuy() {
    if (!checkoutOnCart) {
      window.open(whatsappUrl(settings, buildProductWhatsAppMessage(product)), "_blank", "noopener,noreferrer")
      return
    }

    if (isPerKgSaleType(product.saleType)) {
      onAdd(
        {
          id: product.id,
          name: product.name,
          detail: `${formatProductPrice(product)} · min ${minKg} kg`,
        },
        minKg,
      )
      return
    }

    onAdd(
      {
        id: product.id,
        name: product.name,
        detail: formatProductPrice(product),
      },
      1,
    )
  }

  return (
    <EcommerceProductCard
      className="mx-auto sm:mx-0"
      title={product.name}
      subtitle={productCardSubtitle(product)}
      description={product.detail}
      price={formatProductPrice(product)}
      images={[product.image]}
      buyLabel={checkoutOnCart ? "Buy Now" : "WhatsApp"}
      onBuyClick={handleBuy}
    />
  )
}

export function ShopSection({ onAdd, variant = "landing", onOpenFullShop, category = null }: ShopSectionProps) {
  const { products: catalog, recentProducts, loading } = useShopCatalog()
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
                <ProductCard key={product.id} product={product} onAdd={onAdd} />
              ))}
            </div>
          )}
        </section>
      </div>
    )
  }

  return (
    <section id="shop" className="scroll-mt-24 bg-surface px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <h2 className="max-w-xl font-display text-3xl font-bold tracking-wide text-ink uppercase sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            {shopIntro.title}
          </h2>
          <button type="button" onClick={onOpenFullShop} className={`${secondaryButtonClass} shrink-0`}>
            {shopIntro.ctaLabel}
          </button>
        </header>
        {loading ? (
          <p className="mt-10 text-sm text-muted sm:mt-12">Loading products…</p>
        ) : (
          <div className="mt-10 grid justify-items-center gap-6 sm:mt-12 sm:grid-cols-2 sm:justify-items-stretch sm:gap-8 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={onAdd} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}