import type { ProductSaleType, ShopProduct } from "../types.ts"

/** Admin-facing pig lines (maps to sale_type in the database). */
export type PigLine = "piglet" | "b2b_live" | "household" | "breeding"

export const PIG_LINE_LABELS: Record<PigLine, string> = {
  piglet: "Piglet",
  b2b_live: "B2B live pig",
  household: "Household pig",
  breeding: "Breeding stock",
}

export const PIG_LINE_OPTIONS: readonly PigLine[] = ["piglet", "b2b_live", "household", "breeding"]

export function pigLineToSaleType(line: PigLine): ProductSaleType {
  if (line === "b2b_live") return "commercial_live"
  if (line === "piglet") return "piglet"
  if (line === "breeding") return "range_quote"
  return "household"
}

export function saleTypeToPigLine(saleType: ProductSaleType): PigLine {
  if (saleType === "commercial_live") return "b2b_live"
  if (saleType === "piglet") return "piglet"
  if (saleType === "range_quote") return "breeding"
  return "household"
}

export const SALE_TYPE_LABELS: Record<ProductSaleType, string> = {
  commercial_live: "B2B live pig (per kg)",
  per_kg: "Per kg (fixed RWF/kg)",
  piglet: "Piglet (price range)",
  household: "Household pig (price range)",
  range_quote: "Price range",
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

/** Public URL so WhatsApp can preview the product photo in the chat. */
export function productImageLink(src: string): string {
  const trimmed = src.trim()
  if (!trimmed) return ""
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const configured = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.replace(/\/$/, "")
  const origin = configured || (typeof window === "undefined" ? "" : window.location.origin)
  if (!origin) return trimmed
  try {
    return new URL(trimmed, origin).href
  } catch {
    return trimmed
  }
}