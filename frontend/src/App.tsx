import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { AboutPage } from "./components/AboutPage.tsx"
import { ConsultationPage } from "./components/ConsultationPage.tsx"
import { FarmLifePage } from "./components/FarmLifePage.tsx"
import { FarmStoryPage } from "./components/FarmStoryPage.tsx"
import { Header } from "./components/Header.tsx"
import { NotFoundPage } from "./components/NotFoundPage.tsx"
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

const AdminPage = lazy(() =>
  import("./components/admin/AdminPage.tsx").then((mod) => ({ default: mod.AdminPage })),
)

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
      const target = document.getElementById("contact-page") ?? document.getElementById("contact")
      target?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 50)
    return
  }
  setView(viewFromPath())
  setShopCategory(shopCategoryFromPath())
  setFarmStoryId(farmStoryFromPath())
  const hash = window.location.hash
  if (hash === "#contact") {
    window.setTimeout(() => {
      const target = document.getElementById("contact-page") ?? document.getElementById("contact")
      target?.scrollIntoView({ behavior: "smooth", block: "start" })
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

  useEffect(() => {
    function onNavigate() {
      syncRoute(setView, setShopCategory, setFarmStoryId)
    }
    window.addEventListener("popstate", onNavigate)
    window.addEventListener("app:navigation", onNavigate)
    onNavigate()
    return () => {
      window.removeEventListener("popstate", onNavigate)
      window.removeEventListener("app:navigation", onNavigate)
    }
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
              <ProductsBlogContact onOpenFullShop={openFullShop} />
            </>
          ) : null}

          {view === "about" ? <AboutPage /> : null}

          {view === "farm-life" ? (
            farmStoryId ? <FarmStoryPage storyId={farmStoryId} /> : <FarmLifePage />
          ) : null}

          {view === "shop" ? (
            <ShopSection variant="full" category={shopCategory} />
          ) : null}

          {view === "consultation" ? <ConsultationPage /> : null}

          {view === "not-found" ? <NotFoundPage /> : null}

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
