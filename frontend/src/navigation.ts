import { shopFilterFromPathSegment } from "./lib/shopFilters.ts"
import type { ShopToolbarFilterId } from "./types.ts"

export type AppView =
  | "home"
  | "about"
  | "farm-life"
  | "shop"
  | "cart"
  | "checkout"
  | "consultation"
  | "admin"

export type ShopCategoryParam = ShopToolbarFilterId | null

export type AdminSection = "overview" | "products" | "orders" | "consultations"

function normalizePath(pathname = window.location.pathname): string {
  const trimmed = pathname.replace(/\/+$/, "") || "/"
  return trimmed
}

/** Old shop URLs that should not exist as separate pages. */
const DEPRECATED_PATH_REDIRECTS: Record<string, string> = {
  "/shop/pigs": "/shop",
  "/story": "/about",
}

export function migrateDeprecatedShopPath(pathname = window.location.pathname) {
  const value = normalizePath(pathname)
  const next = DEPRECATED_PATH_REDIRECTS[value]
  if (next) {
    window.history.replaceState(null, "", next)
  }
}

/** Migrate old hash routes (#/farm-life) to real paths (/farm-life). */
export function migrateLegacyHashRoute() {
  const hash = window.location.hash
  if (!hash.startsWith("#/")) return
  const path = hash.slice(1)
  window.history.replaceState(null, "", path)
}

export function viewFromPath(pathname = window.location.pathname): AppView {
  const value = normalizePath(pathname)
  if (value === "/about") return "about"
  if (value === "/farm-life" || /^\/farm-life\/[^/]+$/.test(value)) return "farm-life"
  if (value === "/cart") return "cart"
  if (value === "/checkout") return "checkout"
  if (value === "/consultation") return "consultation"
  if (value === "/admin" || value.startsWith("/admin/")) return "admin"
  if (value === "/contact") return "home"
  if (value === "/shop" || value.startsWith("/shop/")) return "shop"
  return "home"
}

/** /shop/piglet | /shop/b2b | /shop/breeding-household | /shop/other-farm (+ legacy segments) */
export function adminSectionFromPath(pathname = window.location.pathname): AdminSection {
  const value = normalizePath(pathname)
  if (value === "/admin/products") return "products"
  if (value === "/admin/orders") return "orders"
  if (value === "/admin/consultations") return "consultations"
  return "overview"
}

export function pathForAdminSection(section: AdminSection): string {
  if (section === "products") return "/admin/products"
  if (section === "orders") return "/admin/orders"
  if (section === "consultations") return "/admin/consultations"
  return "/admin"
}

export function goToAdminSection(section: AdminSection) {
  const path = pathForAdminSection(section)
  if (normalizePath(window.location.pathname) === path) {
    window.scrollTo(0, 0)
    window.dispatchEvent(new Event("app:navigation"))
    return
  }
  window.history.pushState(null, "", path)
  window.dispatchEvent(new Event("app:navigation"))
}

export function farmStoryFromPath(pathname = window.location.pathname): string | null {
  const value = normalizePath(pathname)
  const match = value.match(/^\/farm-life\/([^/]+)$/)
  return match ? match[1] : null
}

export function pathForFarmStory(storyId: string): string {
  return `/farm-life/${storyId}`
}

export function goToFarmStory(storyId: string) {
  const path = pathForFarmStory(storyId)
  if (normalizePath(window.location.pathname) === normalizePath(path)) {
    window.scrollTo(0, 0)
    window.dispatchEvent(new Event("app:navigation"))
    return
  }
  navigateHref(path)
}

export function shopCategoryFromPath(pathname = window.location.pathname): ShopCategoryParam {
  const value = normalizePath(pathname)
  const match = value.match(/^\/shop\/([^/]+)$/)
  if (!match) return null
  return shopFilterFromPathSegment(match[1])
}

export function pathForView(view: AppView, shopCategory?: ShopCategoryParam): string {
  if (view === "about") return "/about"
  if (view === "farm-life") return "/farm-life"
  if (view === "shop") return shopCategory ? `/shop/${shopCategory}` : "/shop"
  if (view === "cart") return "/cart"
  if (view === "checkout") return "/checkout"
  if (view === "consultation") return "/consultation"
  if (view === "admin") return "/admin"
  return "/"
}

/** Scroll to footer contact (Call / WhatsApp) — available on every page. */
export function goToContactSection() {
  window.setTimeout(() => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" })
    const path = normalizePath(window.location.pathname)
    if (window.location.hash !== "#contact") {
      window.history.replaceState(null, "", `${path === "/" ? "/" : path}#contact`)
    }
  }, 0)
}

/** Farm consultation booking page (`/consultation`). */
export function goToConsultationSection() {
  goToView("consultation")
}

export function goToView(view: AppView, shopCategory?: ShopCategoryParam) {
  const path = pathForView(view, shopCategory)
  if (normalizePath(window.location.pathname) === path && !window.location.hash) {
    window.scrollTo(0, 0)
    window.dispatchEvent(new Event("app:navigation"))
    return
  }
  window.history.pushState(null, "", path)
  window.dispatchEvent(new Event("app:navigation"))
}

/** Page routes like /about or legacy #/about */
export function isAppRoute(href: string): boolean {
  if (href.startsWith("#/")) return true
  if (!href.startsWith("/")) return false
  return (
    href === "/" ||
    /^\/(about|farm-life|shop|cart|checkout|consultation|admin|contact)(\/|$)/.test(href) ||
    /^\/farm-life\/[^/]+$/.test(href)
  )
}

/** @deprecated use isAppRoute */
export function isPageHash(href: string): boolean {
  return isAppRoute(href)
}

export function navigateHref(href: string) {
  if (href === "/contact" || href === "/#contact" || href === "#contact") {
    goToContactSection()
    return
  }
  if (href === "/#consultation" || href === "#consultation") {
    goToConsultationSection()
    return
  }
  if (href.startsWith("#/")) {
    window.history.pushState(null, "", href.slice(1))
    window.dispatchEvent(new Event("app:navigation"))
    return
  }
  if (isAppRoute(href)) {
    window.history.pushState(null, "", href)
    window.dispatchEvent(new Event("app:navigation"))
    return
  }
  window.location.hash = href.replace(/^#/, "")
}
