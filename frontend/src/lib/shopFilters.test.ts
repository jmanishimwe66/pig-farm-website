import { describe, expect, it } from "vitest"
import type { ShopProduct } from "../types.ts"
import { productMatchesShopRoute, shopFilterFromPathSegment, shopToolbarBucket } from "./shopFilters.ts"

const base = {
  name: "Test",
  detail: "d",
  image: "/x.jpg",
  alt: "a",
  category: "pigs" as const,
  pricingMode: "fixed" as const,
  priceRwf: 1,
  reviews: 0,
}

describe("shopToolbarBucket", () => {
  it("maps sale types and farm categories", () => {
    expect(shopToolbarBucket({ ...base, id: "1", saleType: "piglet" })).toBe("piglet")
    expect(shopToolbarBucket({ ...base, id: "2", saleType: "commercial_live" })).toBe("b2b")
    expect(shopToolbarBucket({ ...base, id: "3", saleType: "household" })).toBe("breeding-household")
    expect(shopToolbarBucket({ ...base, id: "4", saleType: "range_quote" })).toBe("breeding-household")
    expect(
      shopToolbarBucket({ ...base, id: "5", category: "manure", saleType: "per_kg", pricingMode: "per_kg" }),
    ).toBe("other-farm")
  })
})

describe("shopFilterFromPathSegment", () => {
  it("accepts new and legacy paths", () => {
    expect(shopFilterFromPathSegment("piglet")).toBe("piglet")
    expect(shopFilterFromPathSegment("b2b")).toBe("b2b")
    expect(shopFilterFromPathSegment("piglets")).toBe("piglet")
    expect(shopFilterFromPathSegment("manure")).toBe("other-farm")
    expect(shopFilterFromPathSegment("unknown")).toBeNull()
  })
})

describe("productMatchesShopRoute", () => {
  it("filters by bucket", () => {
    const piglet: ShopProduct = { ...base, id: "p", saleType: "piglet" }
    expect(productMatchesShopRoute(piglet, "piglet")).toBe(true)
    expect(productMatchesShopRoute(piglet, "b2b")).toBe(false)
  })
})