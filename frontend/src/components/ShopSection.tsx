import { shopCategories, shopIntro } from "../data.ts"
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
import type { CatalogItem, ShopCategoryId, ShopProduct } from "../types.ts"
import { secondaryButtonClass } from "../ui.ts"
import { EcommerceProductCard } from "./EcommerceProductCard.tsx"

type ShopSectionProps = {
  onAdd: (item: CatalogItem, qty?: number) => void
  /** Landing shows 3 featured products; full shop shows the complete catalog. */
  variant?: "landing" | "full"
  onOpenFullShop?: () => void
  /** Category from /shop/:id — filtering UI comes after design; all products still shown. */
  category?: ShopCategoryId | null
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
  const { products: catalog, featuredProducts, loading } = useShopCatalog()
  const catalogFiltered = category ? catalog.filter((product) => product.category === category) : catalog
  const products = variant === "full" ? catalogFiltered : featuredProducts
  const isFull = variant === "full"
  const activeCategory = shopCategories.find((entry) => entry.id === category) ?? null
  const heroTitle = activeCategory?.label ?? shopIntro.pageTitle
  const heroParagraphs = activeCategory
    ? [activeCategory.description, ...shopIntro.pageParagraphs]
    : shopIntro.pageParagraphs

  if (isFull) {
    return (
      <div id="shop-page" className="bg-canvas">
        <section className="w-full">
          <div className="mx-auto flex min-h-[calc(100dvh-4.5rem)] w-full max-w-7xl items-center px-4 py-16 sm:min-h-[calc(100dvh-5rem)] sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid w-full items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-20 xl:gap-28">
              <h1 className="font-display text-4xl font-bold tracking-tight text-brand sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                {heroTitle}
              </h1>
              <div className="mt-10 space-y-6 sm:mt-14 sm:space-y-8 lg:mt-20">
                {heroParagraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="max-w-xl text-base leading-[1.75] text-brand sm:text-lg sm:leading-[1.8]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          {loading ? (
            <p className="mx-auto max-w-7xl text-sm text-muted">Loading products…</p>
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
        <div className="mt-10 grid justify-items-center gap-6 sm:mt-12 sm:grid-cols-2 sm:justify-items-stretch sm:gap-8 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={onAdd} />
          ))}
        </div>
      </div>
    </section>
  )
}