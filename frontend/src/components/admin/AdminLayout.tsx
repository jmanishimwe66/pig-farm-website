import type { ReactNode } from "react"
import LayoutDashboard from "lucide-react/icons/layout-dashboard"
import LogOut from "lucide-react/icons/log-out"
import Package from "lucide-react/icons/package"
import CalendarClock from "lucide-react/icons/calendar-clock"
import ShoppingBag from "lucide-react/icons/shopping-bag"
import Store from "lucide-react/icons/store"
import { FARM_NAME } from "../../data.ts"
import { BrandLogo } from "../BrandLogo.tsx"
import { adminSectionFromPath, goToAdminSection, goToView, type AdminSection } from "../../navigation.ts"

type AdminLayoutProps = {
  children: ReactNode
  userEmail?: string | null
  onSignOut: () => void
  section?: AdminSection
}

const NAV: { section: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { section: "overview", label: "Overview", icon: LayoutDashboard },
  { section: "products", label: "Products", icon: Package },
  { section: "orders", label: "Orders", icon: ShoppingBag },
  { section: "consultations", label: "Consultations", icon: CalendarClock },
]

export function AdminLayout({ children, userEmail, onSignOut, section }: AdminLayoutProps) {
  const active = section ?? adminSectionFromPath()

  return (
    <div className="min-h-screen bg-[#0f1a14] text-white">
      <div className="mx-auto flex max-w-[90rem] flex-col lg:flex-row lg:items-start">
        <aside className="z-20 border-b border-white/10 bg-[#13261c] px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-5 lg:py-8">
          <div className="flex items-center justify-between gap-3 lg:block">
            <div>
              <BrandLogo variant="mark" onDark className="mb-4" />
              <p className="text-[10px] font-semibold tracking-[0.2em] text-ochre uppercase">Admin</p>
              <h1 className="mt-1 font-display text-lg font-bold">{FARM_NAME}</h1>
              {userEmail ? <p className="mt-1 truncate text-xs text-white/60">{userEmail}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold lg:mt-6 lg:w-full lg:justify-center"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>

          <nav className="mt-6 flex gap-2 overflow-x-auto lg:mt-8 lg:flex-1 lg:flex-col lg:gap-1" aria-label="Admin sections">
            {NAV.map(({ section: item, label, icon: Icon }) => {
              const isActive = active === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => goToAdminSection(item)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-brand text-white" : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={() => goToView("shop")}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-sm font-semibold text-white/90 hover:bg-white/10"
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            View storefront
          </button>
        </aside>

        <main className="min-h-dvh flex-1 bg-canvas px-4 py-8 text-ink sm:px-6 lg:min-h-0 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}