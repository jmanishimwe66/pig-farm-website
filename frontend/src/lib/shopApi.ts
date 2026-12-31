import { shopProducts as staticShopProducts } from "../data.ts"
import type { ProductSaleType, ShopCategoryId, ShopPricingMode, ShopProduct } from "../types.ts"
import { derivePricingMode, isPerKgSaleType, isRangeSaleType } from "./productPricing.ts"
import { getSupabase, isSupabaseConfigured } from "./supabase.ts"

export type DbProductRow = {
  id: string
  name: string
  detail: string
  image_url: string
  alt: string
  category: ShopCategoryId
  sale_type: ProductSaleType
  pricing_mode: ShopPricingMode
  price_rwf: number
  price_rwf_max: number | null
  min_kg: number | null
  reviews: number
  stock_qty: number | null
  is_active: boolean
  is_featured: boolean
  sort_order: number
  created_at?: string
}

export type DbOrderRow = {
  id: string
  customer_name: string
  customer_phone: string
  interest: string
  notes: string
  status: OrderStatus
  total_rwf: number
  created_at: string
  updated_at: string
}

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"

export type DbOrderItemRow = {
  id: string
  order_id: string
  product_id: string
  product_name: string
  qty: number
  unit_price_rwf: number
  pricing_mode: ShopPricingMode
  line_total_rwf: number
}

export type ProductInput = {
  id: string
  name: string
  detail: string
  image_url: string
  alt: string
  category: ShopCategoryId
  sale_type: ProductSaleType
  pricing_mode: ShopPricingMode
  price_rwf: number
  price_rwf_max: number | null
  min_kg: number | null
  reviews: number
  stock_qty: number | null
  is_active: boolean
  is_featured: boolean
  sort_order: number
}

const staticById = new Map(staticShopProducts.map((product) => [product.id, product]))

function resolveSaleType(row: Partial<DbProductRow> & Pick<DbProductRow, "id">): ProductSaleType {
  if (row.sale_type) return row.sale_type
  return staticById.get(row.id)?.saleType ?? "fixed"
}

function resolveImageUrl(row: DbProductRow): string {
  if (row.image_url.startsWith("http") || row.image_url.startsWith("/src/") || row.image_url.includes("/assets/")) {
    return row.image_url
  }
  const fallback = staticById.get(row.id)
  if (fallback) return fallback.image
  if (row.image_url.startsWith("/")) return row.image_url
  return row.image_url
}

export function catalogImageSrc(productId: string, imageUrl: string) {
  return resolveImageUrl({
    id: productId,
    name: "",
    detail: "",
    image_url: imageUrl,
    alt: "",
    category: "pigs",
    sale_type: "fixed",
    pricing_mode: "fixed",
    price_rwf: 0,
    price_rwf_max: null,
    min_kg: null,
    reviews: 0,
    stock_qty: null,
    is_active: true,
    is_featured: false,
    sort_order: 0,
  })
}

export function mapDbProduct(row: DbProductRow): ShopProduct {
  const saleType = resolveSaleType(row)
  const staticProduct = staticById.get(row.id)
  return {
    id: row.id,
    name: row.name,
    detail: row.detail,
    image: resolveImageUrl(row),
    alt: row.alt || row.name,
    category: row.category,
    saleType,
    pricingMode: row.pricing_mode ?? derivePricingMode(saleType),
    priceRwf: row.price_rwf,
    priceRwfMax: row.price_rwf_max ?? staticProduct?.priceRwfMax,
    minKg: row.min_kg ?? undefined,
    reviews: row.reviews,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
  }
}

/** Latest additions for the home shop teaser (max `limit`, default 3). */
export function recentProductsFromCatalog(products: readonly ShopProduct[], limit = 3): ShopProduct[] {
  const dated = products.filter((product) => product.createdAt)
  if (dated.length > 0) {
    return [...products]
      .sort((a, b) => Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""))
      .slice(0, limit)
  }
  return [...products].slice(-limit).reverse()
}

export async function fetchActiveProducts(): Promise<ShopProduct[]> {
  if (!isSupabaseConfigured()) return [...staticShopProducts]

  const supabase = getSupabase()
  if (!supabase) return [...staticShopProducts]

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  if (error || !data?.length) return [...staticShopProducts]
  return (data as DbProductRow[]).map(mapDbProduct)
}

export async function fetchAllProductsAdmin(): Promise<DbProductRow[]> {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { data, error } = await supabase.from("products").select("*").order("sort_order", { ascending: true })
  if (error) throw error
  return (data ?? []) as DbProductRow[]
}

export function slugifyProductId(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
}

export function normalizeProductInput(input: ProductInput): ProductInput {
  const saleType = input.sale_type
  const pricing_mode = derivePricingMode(saleType)
  let price_rwf = Math.max(0, Math.round(input.price_rwf))
  let price_rwf_max = input.price_rwf_max != null ? Math.max(0, Math.round(input.price_rwf_max)) : null

  if (isRangeSaleType(saleType)) {
    if (price_rwf_max != null && price_rwf_max < price_rwf) {
      ;[price_rwf, price_rwf_max] = [price_rwf_max, price_rwf]
    }
    if (price_rwf_max == null) price_rwf_max = price_rwf
  } else {
    price_rwf_max = null
  }

  return {
    ...input,
    id: input.id.trim() || slugifyProductId(input.name),
    name: input.name.trim(),
    sale_type: saleType,
    pricing_mode,
    price_rwf,
    price_rwf_max,
    reviews: Math.max(0, Math.round(input.reviews)),
    min_kg: isPerKgSaleType(saleType) ? Math.max(1, input.min_kg ?? 1) : null,
  }
}

export function productInputToDbRow(input: ProductInput) {
  const normalized = normalizeProductInput(input)
  return {
    id: normalized.id,
    name: normalized.name,
    detail: normalized.detail,
    image_url: normalized.image_url,
    alt: normalized.alt,
    category: normalized.category,
    sale_type: normalized.sale_type,
    pricing_mode: normalized.pricing_mode,
    price_rwf: normalized.price_rwf,
    price_rwf_max: normalized.price_rwf_max,
    min_kg: normalized.min_kg,
    reviews: normalized.reviews,
    stock_qty: normalized.stock_qty,
    is_active: normalized.is_active,
    is_featured: normalized.is_featured,
    sort_order: normalized.sort_order,
  }
}

export async function upsertProduct(input: ProductInput) {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { error } = await supabase.from("products").upsert(productInputToDbRow(input))
  if (error) throw error
}

export async function deleteProduct(id: string) {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) throw error
}

export type PlaceOrderItem = {
  product_id: string
  qty: number
}

export async function placeOrder(params: {
  customerName: string
  customerPhone: string
  interest: string
  notes: string
  items: PlaceOrderItem[]
}): Promise<string | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = getSupabase()
  if (!supabase) return null

  const { data, error } = await supabase.rpc("place_order", {
    p_customer_name: params.customerName,
    p_customer_phone: params.customerPhone,
    p_interest: params.interest,
    p_notes: params.notes,
    p_items: params.items,
  })

  if (error) throw error
  return data as string
}

export async function fetchOrdersAdmin(): Promise<DbOrderRow[]> {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []) as DbOrderRow[]
}

export async function fetchOrderItemsAdmin(orderId: string): Promise<DbOrderItemRow[]> {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { data, error } = await supabase.from("order_items").select("*").eq("order_id", orderId)
  if (error) throw error
  return (data ?? []) as DbOrderItemRow[]
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId)
  if (error) throw error
}

export function productById(products: readonly ShopProduct[], id: string) {
  return products.find((product) => product.id === id)
}