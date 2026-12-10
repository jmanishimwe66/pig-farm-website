import type { ProductSaleType, ShopCategoryId } from "../../types.ts"
import type { ProductInput } from "../../lib/shopApi.ts"
import { PIG_LINE_LABELS, SALE_TYPE_LABELS, saleTypeToPigLine, type PigLine } from "../../lib/productPricing.ts"

export function formatRwf(amount: number) {
  return `${Math.round(amount).toLocaleString("en-US")} RWF`
}

export function emptyProduct(): ProductInput {
  return {
    id: "",
    name: "",
    detail: "",
    image_url: "",
    alt: "",
    category: "pigs",
    sale_type: "per_kg",
    pricing_mode: "per_kg",
    price_rwf: 0,
    price_rwf_max: null,
    min_kg: 1,
    reviews: 0,
    stock_qty: null,
    is_active: true,
    is_featured: false,
    sort_order: 0,
  }
}

export const CATEGORY_OPTIONS: readonly ShopCategoryId[] = ["pigs", "manure", "regen"]

export function saleTypeLabel(saleType: ProductSaleType) {
  return SALE_TYPE_LABELS[saleType]
}

export function productListKindLabel(category: ShopCategoryId, saleType: ProductSaleType) {
  if (category === "pigs") return PIG_LINE_LABELS[saleTypeToPigLine(saleType)]
  if (category === "manure") return "Manure (per kg)"
  return "Farm service (WhatsApp)"
}

export function pigLineLabel(line: PigLine) {
  return PIG_LINE_LABELS[line]
}