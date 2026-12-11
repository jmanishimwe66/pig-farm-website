import { useEffect, useState } from "react"
import { useActiveSection } from "../hooks.ts"
import { goToContactSection, goToView, isAppRoute, navigateHref, viewFromPath } from "../navigation.ts"
import { AgriTechNavBar, type AgriTechNavId } from "./AgriTechNavBar.tsx"
import { heroBandClass } from "./heroBand.ts"

type HeaderProps = {
  onGetInTouch: () => void
  onGoHome?: () => void
}

function useActiveNavId(sectionId: string): AgriTechNavId {
  const [pageView, setPageView] = useState(() => viewFromPath())

  useEffect(() => {
    function onNavigate() {
      setPageView(viewFromPath())
    }
    window.addEventListener("popstate", onNavigate)
    window.addEventListener("app:navigation", onNavigate)
    return () => {
      window.removeEventListener("popstate", onNavigate)
      window.removeEventListener("app:navigation", onNavigate)
    }
  }, [])

  if (pageView === "about") return "about"
  if (pageView === "farm-life") return "farm-life"
  if (pageView === "shop" || pageView === "cart" || pageView === "checkout") return "shop"
  if (pageView === "consultation") return "consultation"
  if (sectionId === "farm-life") return "farm-life"
  if (sectionId === "shop") return "shop"
  return "home"
}

export function Header({ onGetInTouch, onGoHome }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const sectionId = useActiveSection()
  const active = useActiveNavId(sectionId)

  function handleSectionNav(href: string) {
    if (href === "#contact" || href === "/#contact") {
      onGetInTouch()
      goToContactSection()
      return
    }
    if (isAppRoute(href)) {
      navigateHref(href)
      return
    }
    onGoHome?.()
    window.setTimeout(() => {
      window.location.hash = href.replace(/^#/, "")
    }, 0)
  }

  return (
    <header className={`sticky top-0 z-40 ${heroBandClass}`}>
      <AgriTechNavBar
        active={active}
        mobileOpen={menuOpen}
        onToggleMobile={() => setMenuOpen((open) => !open)}
        onCloseMobile={() => setMenuOpen(false)}
        onNavigate={handleSectionNav}
        brandAction={() => {
          onGoHome?.()
          goToView("home")
        }}
      />
    </header>
  )
}