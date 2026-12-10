import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import {
  DEFAULT_SHOP_SETTINGS,
  fetchShopSettings,
  type ShopSettings,
} from "../lib/shopSettings.ts"

type ShopSettingsContextValue = {
  settings: ShopSettings
  loading: boolean
  refresh: () => Promise<void>
}

const ShopSettingsContext = createContext<ShopSettingsContextValue | null>(null)

export function ShopSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      setSettings(await fetchShopSettings())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo(() => ({ settings, loading, refresh }), [settings, loading, refresh])

  return <ShopSettingsContext.Provider value={value}>{children}</ShopSettingsContext.Provider>
}

export function useShopSettings() {
  const ctx = useContext(ShopSettingsContext)
  if (!ctx) throw new Error("useShopSettings must be used within ShopSettingsProvider")
  return ctx
}