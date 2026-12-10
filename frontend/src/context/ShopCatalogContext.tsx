import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { fetchActiveProducts } from "../lib/shopApi.ts"
import { isSupabaseConfigured } from "../lib/supabase.ts"
import type { ShopProduct } from "../types.ts"

type ShopCatalogContextValue = {
  products: ShopProduct[]
  loading: boolean
  source: "supabase" | "static"
  refresh: () => Promise<void>
  featuredProducts: ShopProduct[]
  productMap: Map<string, ShopProduct>
}

const ShopCatalogContext = createContext<ShopCatalogContextValue | null>(null)

export function ShopCatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<"supabase" | "static">("static")

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const next = await fetchActiveProducts()
      setProducts(next)
      setSource(isSupabaseConfigured() && next.length > 0 ? "supabase" : "static")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<ShopCatalogContextValue>(() => {
    const productMap = new Map(products.map((product) => [product.id, product]))
    const flagged = products.filter((product) => product.isFeatured)
    const featured = flagged.length > 0 ? flagged.slice(0, 6) : products.slice(0, 3)
    return { products, loading, source, refresh, featuredProducts: featured, productMap }
  }, [products, loading, source, refresh])

  return <ShopCatalogContext.Provider value={value}>{children}</ShopCatalogContext.Provider>
}

export function useShopCatalog() {
  const ctx = useContext(ShopCatalogContext)
  if (!ctx) throw new Error("useShopCatalog must be used within ShopCatalogProvider")
  return ctx
}