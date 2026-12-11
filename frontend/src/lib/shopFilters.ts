import type { ShopProduct, ShopToolbarFilterId } from "../types.ts"

export type ShopRouteFilter = ShopToolbarFilterId

/** Which storefront category pill a product belongs to. */
export function shopToolbarBucket(product: ShopProduct): ShopRouteFilter {
  if (product.category === "manure" || product.category === "regen") {
    return "other-farm"
  }
  if (product.category !== "pigs") {
    return "other-farm"
  }

  switch (product.saleType) {
    case "piglet":
      return "piglet"
    case "commercial_live":
    case "per_kg":
      return "b2b"
    case "household":
    case "range_quote":
    case "fixed":
      return "breeding-household"
    default:
      return "breeding-household"
  }
}

export function productMatchesShopRoute(product: ShopProduct, route: ShopRouteFilter): boolean {
  return shopToolbarBucket(product) === route
}

const LEGACY_SHOP_PATH: Record<string, ShopToolbarFilterId> = {
  piglets: "piglet",
  manure: "other-farm",
  regen: "other-farm",
}

export function shopFilterFromPathSegment(segment: string): ShopToolbarFilterId | null {
  const legacy = LEGACY_SHOP_PATH[segment]
  if (legacy) return legacy
  const routes: ShopToolbarFilterId[] = ["piglet", "b2b", "breeding-household", "other-farm"]
  return routes.includes(segment as ShopToolbarFilterId) ? (segment as ShopToolbarFilterId) : null
}