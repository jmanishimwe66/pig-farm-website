import { useCallback, useEffect, useState } from "react"
import { fetchConsultationsAdmin, type DbConsultationBookingRow } from "../../lib/consultationApi.ts"
import { fetchAllProductsAdmin, fetchOrdersAdmin, type DbOrderRow, type DbProductRow } from "../../lib/shopApi.ts"
import { useAdminAuth } from "../../hooks/useAdminAuth.ts"
import { useShopCatalog } from "../../context/ShopCatalogContext.tsx"
import { adminSectionFromPath, goToView, type AdminSection } from "../../navigation.ts"
import { secondaryButtonClass } from "../../ui.ts"
import { AdminLayout } from "./AdminLayout.tsx"
import { AdminLogin } from "./AdminLogin.tsx"
import { AdminOverview } from "./AdminOverview.tsx"
import { AdminOrdersPanel } from "./AdminOrdersPanel.tsx"
import { AdminProductsPanel } from "./AdminProductsPanel.tsx"
import { AdminConsultationsPanel } from "./AdminConsultationsPanel.tsx"

export function AdminPage() {
  const auth = useAdminAuth()
  const { refresh: refreshCatalog } = useShopCatalog()
  const [section, setSection] = useState<AdminSection>(() => adminSectionFromPath())
  const [products, setProducts] = useState<DbProductRow[]>([])
  const [orders, setOrders] = useState<DbOrderRow[]>([])
  const [consultations, setConsultations] = useState<DbConsultationBookingRow[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    function onNavigate() {
      setSection(adminSectionFromPath())
    }
    window.addEventListener("popstate", onNavigate)
    window.addEventListener("app:navigation", onNavigate)
    return () => {
      window.removeEventListener("popstate", onNavigate)
      window.removeEventListener("app:navigation", onNavigate)
    }
  }, [])

  const loadAdminData = useCallback(async () => {
    if (!auth.isAdmin) return
    setLoadError(null)
    const parts = await Promise.allSettled([
      fetchAllProductsAdmin(),
      fetchOrdersAdmin(),
      fetchConsultationsAdmin(),
    ])
    const labels = ["Products", "Orders", "Consultations"] as const
    const errors: string[] = []
    const values: [DbProductRow[], DbOrderRow[], DbConsultationBookingRow[]] = [[], [], []]
    parts.forEach((result, index) => {
      if (result.status === "fulfilled") {
        values[index] = result.value as never
      } else {
        const message = result.reason instanceof Error ? result.reason.message : String(result.reason)
        errors.push(`${labels[index]}: ${message}`)
      }
    })
    setProducts(values[0])
    setOrders(values[1])
    setConsultations(values[2])
    if (errors.length) {
      setLoadError(
        errors.join(" · ") +
          (errors.some((e) => e.includes("consultation")) 
            ? " — run migrations through 20251209130000_consultation_bookings.sql if needed."
            : ""),
      )
    }
  }, [auth.isAdmin])

  useEffect(() => {
    void loadAdminData()
  }, [loadAdminData])

  async function onDataChanged() {
    await loadAdminData()
    await refreshCatalog()
  }

  if (!auth.configured) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-canvas px-4 py-20">
        <div className="max-w-lg rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-bold text-ink">Admin dashboard</h1>
          <p className="mt-3 text-sm text-muted">
            Set <code className="text-ink">VITE_SUPABASE_URL</code> and <code className="text-ink">VITE_SUPABASE_ANON_KEY</code>{" "}
            in <code className="text-ink">frontend/.env</code>, then run all SQL files in{" "}
            <code className="text-ink">supabase/migrations/</code> in your Supabase project.
          </p>
          <button type="button" onClick={() => goToView("home")} className={`${secondaryButtonClass} mt-6`}>
            Back to site
          </button>
        </div>
      </section>
    )
  }

  if (auth.loading) {
    return <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">Loading…</div>
  }

  if (!auth.session || !auth.isAdmin) {
    return (
      <AdminLogin onSignIn={auth.signIn} onSignOut={() => void auth.signOut()} />
    )
  }

  return (
    <AdminLayout section={section} userEmail={auth.user?.email} onSignOut={() => void auth.signOut()}>
      {loadError ? (
        <p className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {loadError}
        </p>
      ) : null}

      {section === "overview" ? (
        <AdminOverview products={products} orders={orders} consultations={consultations} onRefresh={onDataChanged} />
      ) : null}
      {section === "products" ? <AdminProductsPanel products={products} onChanged={onDataChanged} /> : null}
      {section === "orders" ? <AdminOrdersPanel orders={orders} onStatusChanged={loadAdminData} /> : null}
      {section === "consultations" ? (
        <AdminConsultationsPanel bookings={consultations} onStatusChanged={loadAdminData} />
      ) : null}
    </AdminLayout>
  )
}