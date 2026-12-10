import type { ProductSaleType, ShopProduct } from "../types.ts"

/** Admin-facing pig lines (maps to sale_type in the database). */
export type PigLine = "piglet" | "b2b_live" | "household"

export const PIG_LINE_LABELS: Record<PigLine, string> = {
  piglet: "Piglet",
  b2b_live: "B2B live pig",
  household: "Household pig",
}

export const PIG_LINE_OPTIONS: readonly PigLine[] = ["piglet", "b2b_live", "household"]

export function pigLineToSaleType(line: PigLine): ProductSaleType {
  if (line === "b2b_live") return "commercial_live"
  if (line === "piglet") return "piglet"
  return "household"
}

export function saleTypeToPigLine(saleType: ProductSaleType): PigLine {
  if (saleType === "commercial_live") return "b2b_live"
  if (saleType === "piglet" || saleType === "range_quote") return "piglet"
  return "household"
}

export const SALE_TYPE_LABELS: Record<ProductSaleType, string> = {
  commercial_live: "B2B live pig (per kg)",
  per_kg: "Per kg (fixed RWF/kg)",
  piglet: "Piglet (price range)",
  household: "Household pig (price range)",
  range_quote: "Price range (WhatsApp)",
  fixed: "Fixed price",
}

export function isPerKgSaleType(saleType: ProductSaleType): boolean {
  return saleType === "commercial_live" || saleType === "per_kg"
}

export function isRangeSaleType(saleType: ProductSaleType): boolean {
  return saleType === "piglet" || saleType === "household" || saleType === "range_quote"
}

export function usesCartCheckout(saleType: ProductSaleType): boolean {
  return !isRangeSaleType(saleType)
}

export function derivePricingMode(saleType: ProductSaleType): "per_kg" | "fixed" {
  return isPerKgSaleType(saleType) ? "per_kg" : "fixed"
}

export function formatRwf(amount: number) {
  return `${Math.round(amount).toLocaleString("en-US")} RWF`
}

export function formatProductPrice(product: ShopProduct): string {
  if (isRangeSaleType(product.saleType)) {
    const max = product.priceRwfMax ?? product.priceRwf
    if (max > product.priceRwf) {
      return `${formatRwf(product.priceRwf)} – ${formatRwf(max)}`
    }
    return `From ${formatRwf(product.priceRwf)}`
  }
  if (isPerKgSaleType(product.saleType)) {
    return `${formatRwf(product.priceRwf)} / kg`
  }
  return formatRwf(product.priceRwf)
}

export function productCardSubtitle(product: ShopProduct): string {
  if (product.saleType === "piglet") return "Piglet · discuss on WhatsApp"
  if (product.saleType === "household") return "Household pig · discuss on WhatsApp"
  if (isRangeSaleType(product.saleType)) return "Discuss on WhatsApp"
  if (product.saleType === "commercial_live") return `B2B live pig · from ${product.minKg ?? 30} kg`
  if (product.saleType === "per_kg") return `From ${product.minKg ?? 1} kg`
  return "Per item"
}

export function buildProductWhatsAppMessage(product: ShopProduct): string {
  const price = formatProductPrice(product)
  return [
    `Hi Strong Livestock,`,
    ``,
    `I'm interested in: ${product.name}`,
    `Price shown: ${price}`,
    product.detail ? product.detail : "",
    ``,
    `Can we discuss availability and final price?`,
  ]
    .filter(Boolean)
    .join("\n")
}