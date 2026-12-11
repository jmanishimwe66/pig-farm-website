import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { AboutPage } from "./components/AboutPage.tsx"
import { CartPage } from "./components/CartPage.tsx"
import { CheckoutPage } from "./components/CheckoutPage.tsx"
import { ConsultationPage } from "./components/ConsultationPage.tsx"
import { FarmLifePage } from "./components/FarmLifePage.tsx"
import { FarmStoryPage } from "./components/FarmStoryPage.tsx"
import { Header } from "./components/Header.tsx"
import { HeroWithBookingBar } from "./components/HeroWithBookingBar.tsx"
import { ImpactStrip } from "./components/ImpactStrip.tsx"
import { ProductsBlogContact } from "./components/ProductsBlogContact.tsx"
import { ServicesOccasionsGrid } from "./components/ServicesOccasionsGrid.tsx"
import { ShopSection } from "./components/ShopSection.tsx"
import { SiteFooter } from "./components/SiteFooter.tsx"
import {
  goToContactSection,
  goToView,
  migrateLegacyHashRoute,
  migrateDeprecatedShopPath,
  adminSectionFromPath,
  farmStoryFromPath,
  shopCategoryFromPath,
  viewFromPath,
  type AppView,
  type ShopCategoryParam,
} from "./navigation.ts"
import type { CatalogItem, OrderLine } from "./types.ts"

const AdminPage = lazy(() =>
  import("./components/admin/AdminPage.tsx").then((mod) => ({ default: mod.AdminPage })),
)

const CART_STORAGE_KEY = "strong-livestock-cart-v1"

function readStoredCart(): OrderLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as OrderLine[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (line) => line && typeof line.id === "string" && typeof line.name === "string" && typeof line.qty === "number",
    )
  } catch {
    return []
  }
}

function syncRoute(
  setView: (view: AppView) => void,
  setShopCategory: (category: ShopCategoryParam) => void,
  setFarmStoryId: (id: string | null) => void,
) {
  migrateLegacyHashRoute()
  migrateDeprecatedShopPath()
  const path = window.location.pathname.replace(/\/+$/, "") || "/"
  if (path === "/contact") {
    window.history.replaceState(null, "", "/#contact")
    setView(viewFromPath())
    setShopCategory(shopCategoryFromPath())
    setFarmStoryId(farmStoryFromPath())
    window.setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 50)
    return
  }
  setView(viewFromPath())
  setShopCategory(shopCategoryFromPath())
  setFarmStoryId(farmStoryFromPath())
  const hash = window.location.hash
  if (hash === "#contact") {
    window.setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 50)
    return
  }
  if (hash === "#consultation") {
    window.history.replaceState(null, "", "/consultation")
    setView("consultation")
    window.scrollTo(0, 0)
    return
  }
  window.scrollTo(0, 0)
}

export default function App() {
  const [view, setView] = useState<AppView>(() => {
    migrateLegacyHashRoute()
    migrateDeprecatedShopPath()
    return viewFromPath()
  })
  const [shopCategory, setShopCategory] = useState<ShopCategoryParam>(() => {
    migrateDeprecatedShopPath()
    return shopCategoryFromPath()
  })
  const [farmStoryId, setFarmStoryId] = useState<string | null>(() => farmStoryFromPath())
  const isAdminView = view === "admin"
  const [lines, setLines] = useState<OrderLine[]>(() => readStoredCart())

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  useEffect(() => {
    function onNavigate() {
      syncRoute(setView, setShopCategory, setFarmStoryId)
    }
    window.addEventListener("popstate", onNavigate)
    window.addEventListener("app:navigation", onNavigate)
    return () => {
      window.removeEventListener("popstate", onNavigate)
      window.removeEventListener("app:navigation", onNavigate)
    }
  }, [])

  const openCart = useCallback(() => {
    goToView("cart")
  }, [])

  const openCheckout = useCallback(() => {
    goToView("checkout")
  }, [])

  const openFullShop = useCallback(() => {
    goToView("shop")
  }, [])

  const openContactSection = useCallback(() => {
    goToContactSection()
  }, [])

  const openAboutPage = useCallback(() => {
    goToView("about")
  }, [])

  const addItem = useCallback((item: CatalogItem, qty = 1) => {
    const amount = Math.max(1, Math.min(qty, 5000))
    setLines((current) => {
      const found = current.find((line) => line.id === item.id)
      if (!found) return [...current, { ...item, qty: amount }]
      return current.map((line) =>
        line.id === item.id ? { ...line, qty: Math.min(line.qty + amount, 5000) } : line,
      )
    })
    goToView("cart")
  }, [])

  const changeQty = useCallback((id: string, nextQty: number) => {
    setLines((current) => {
      if (nextQty <= 0) return current.filter((line) => line.id !== id)
      return current.map((line) => (line.id === id ? { ...line, qty: Math.min(nextQty, 5000) } : line))
    })
  }, [])

  return (
    <>
      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="min-h-screen bg-canvas text-ink">
        {isAdminView ? null : (
          <Header
            onGetInTouch={openContactSection}
            onGoHome={() => goToView("home")}
          />
        )}
        <main>
          {view === "home" ? (
            <>
              <HeroWithBookingBar />
              <ImpactStrip />
              <ServicesOccasionsGrid onBrowseAll={openFullShop} />
              <ProductsBlogContact onAdd={addItem} onOpenFullShop={openFullShop} />
            </>
          ) : null}

          {view === "about" ? <AboutPage /> : null}

          {view === "farm-life" ? (
            farmStoryId ? <FarmStoryPage storyId={farmStoryId} /> : <FarmLifePage />
          ) : null}

          {view === "shop" ? (
            <ShopSection onAdd={addItem} variant="full" category={shopCategory} />
          ) : null}

          {view === "consultation" ? <ConsultationPage /> : null}

          {view === "cart" ? (
            <CartPage lines={lines} onChangeQty={changeQty} onCheckout={openCheckout} />
          ) : null}

          {view === "checkout" ? <CheckoutPage lines={lines} onEditCart={openCart} /> : null}

          {view === "admin" ? (
            <Suspense fallback={<div className="min-h-screen bg-canvas p-8 text-sm text-muted">Loading admin…</div>}>
              <AdminPage key={adminSectionFromPath()} />
            </Suspense>
          ) : null}
        </main>
        {isAdminView ? null : (
          <SiteFooter
            onOpenShop={openFullShop}
            onOpenAbout={openAboutPage}
            onOpenFarmLife={() => goToView("farm-life")}
          />
        )}
      </div>
    </>
  )
}
