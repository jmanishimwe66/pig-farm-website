import { beforeEach, describe, expect, it, vi } from "vitest"
import type { DbProductRow } from "./shopApi.ts"
import {
  deleteProduct,
  fetchAllProductsAdmin,
  mapDbProduct,
  normalizeProductInput,
  productInputToDbRow,
  recentProductsFromCatalog,
  slugifyProductId,
  upsertProduct,
} from "./shopApi.ts"

const upsert = vi.fn()
const deleteEq = vi.fn()
const selectOrder = vi.fn()

const supabase = {
  from: vi.fn((table: string) => {
    if (table !== "products") throw new Error(`Unexpected table ${table}`)
    return {
      upsert,
      delete: () => ({ eq: deleteEq }),
      select: () => ({ order: selectOrder }),
    }
  }),
}

vi.mock("./supabase.ts", () => ({
  getSupabase: () => supabase,
  isSupabaseConfigured: () => true,
}))

const baseInput = {
  id: "x",
  name: " Pig ",
  detail: "",
  image_url: "",
  alt: "",
  category: "pigs" as const,
  sale_type: "fixed" as const,
  pricing_mode: "fixed" as const,
  price_rwf: 12.8,
  price_rwf_max: null,
  min_kg: 5,
  reviews: -1,
  stock_qty: null,
  is_active: true,
  is_featured: false,
  sort_order: 0,
}

describe("product helpers", () => {
  it("slugifyProductId", () => {
    expect(slugifyProductId("  Test Product!! ")).toBe("test-product")
  })

  it("normalizeProductInput clears min_kg for fixed pricing", () => {
    const result = normalizeProductInput(baseInput)
    expect(result.name).toBe("Pig")
    expect(result.price_rwf).toBe(13)
    expect(result.reviews).toBe(0)
    expect(result.min_kg).toBeNull()
  })

  it("normalizeProductInput keeps range max for piglet", () => {
    const result = normalizeProductInput({
      ...baseInput,
      sale_type: "piglet",
      price_rwf: 10000,
      price_rwf_max: 25000,
    })
    expect(result.price_rwf).toBe(10000)
    expect(result.price_rwf_max).toBe(25000)
    expect(result.pricing_mode).toBe("fixed")
  })

  it("mapDbProduct maps fields and featured flag", () => {
    const row: DbProductRow = {
      id: "household-pigs",
      name: "Household pigs",
      detail: "detail",
      image_url: "",
      alt: "alt",
      category: "pigs",
      sale_type: "per_kg",
      pricing_mode: "per_kg",
      price_rwf: 2200,
      price_rwf_max: null,
      min_kg: 15,
      reviews: 10,
      stock_qty: null,
      is_active: true,
      is_featured: true,
      sort_order: 2,
    }
    const mapped = mapDbProduct(row)
    expect(mapped.saleType).toBe("per_kg")
    expect(mapped.isFeatured).toBe(true)
    expect(mapped.image.length).toBeGreaterThan(0)
  })

  it("recentProductsFromCatalog picks newest by createdAt", () => {
    const list = recentProductsFromCatalog(
      [
        { id: "a", createdAt: "2024-01-01T00:00:00Z", name: "", detail: "", image: "", alt: "", category: "pigs", saleType: "fixed", pricingMode: "fixed", priceRwf: 1, reviews: 0 },
        { id: "b", createdAt: "2025-06-01T00:00:00Z", name: "", detail: "", image: "", alt: "", category: "pigs", saleType: "fixed", pricingMode: "fixed", priceRwf: 1, reviews: 0 },
        { id: "c", createdAt: "2025-01-01T00:00:00Z", name: "", detail: "", image: "", alt: "", category: "pigs", saleType: "fixed", pricingMode: "fixed", priceRwf: 1, reviews: 0 },
        { id: "d", createdAt: "2023-01-01T00:00:00Z", name: "", detail: "", image: "", alt: "", category: "pigs", saleType: "fixed", pricingMode: "fixed", priceRwf: 1, reviews: 0 },
      ],
      3,
    )
    expect(list.map((p) => p.id)).toEqual(["b", "c", "a"])
  })
})

describe("product CRUD api", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    upsert.mockResolvedValue({ error: null })
    deleteEq.mockResolvedValue({ error: null })
    selectOrder.mockResolvedValue({ data: [{ id: "a" }], error: null })
  })

  it("upsertProduct sends normalized row", async () => {
    const input = {
      ...baseInput,
      id: "",
      name: "New item",
      sale_type: "per_kg" as const,
      pricing_mode: "per_kg" as const,
      price_rwf: 100,
      min_kg: 2,
      sort_order: 1,
    }
  const row = productInputToDbRow(input)
    await upsertProduct(input)
    expect(upsert).toHaveBeenCalledWith(row)
  })

  it("deleteProduct calls delete eq", async () => {
    await deleteProduct("test-id")
    expect(deleteEq).toHaveBeenCalledWith("id", "test-id")
  })

  it("fetchAllProductsAdmin returns rows", async () => {
    const rows = await fetchAllProductsAdmin()
    expect(rows).toEqual([{ id: "a" }])
  })
})