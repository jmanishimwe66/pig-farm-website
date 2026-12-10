import Activity from "lucide-react/icons/activity"
import CalendarClock from "lucide-react/icons/calendar-clock"
import Package from "lucide-react/icons/package"
import ShoppingBag from "lucide-react/icons/shopping-bag"
import type { DbConsultationBookingRow } from "../../lib/consultationApi.ts"
import type { DbOrderRow, DbProductRow } from "../../lib/shopApi.ts"
import { goToAdminSection } from "../../navigation.ts"
import { primaryButtonClass, secondaryButtonClass } from "../../ui.ts"
import { formatRwf } from "./adminShared.ts"

type AdminOverviewProps = {
  products: DbProductRow[]
  orders: DbOrderRow[]
  consultations: DbConsultationBookingRow[]
  onRefresh: () => Promise<void>
}

export function AdminOverview({ products, orders, consultations, onRefresh }: AdminOverviewProps) {
  const activeProducts = products.filter((product) => product.is_active).length
  const pendingOrders = orders.filter((order) => order.status === "pending").length
  const pendingConsultations = consultations.filter((row) => row.status === "pending").length
  const revenuePending = orders
    .filter((order) => order.status === "pending")
    .reduce((sum, order) => sum + order.total_rwf, 0)

  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <h2 className="font-display text-3xl font-bold text-ink">Overview</h2>
        <p className="mt-2 text-sm text-muted">Products, shop orders, and farm consultation requests.</p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Active products" value={String(activeProducts)} />
        <StatCard icon={ShoppingBag} label="Pending orders" value={String(pendingOrders)} />
        <StatCard icon={CalendarClock} label="Pending consultations" value={String(pendingConsultations)} />
        <StatCard icon={Activity} label="Pending order value" value={formatRwf(revenuePending)} />
      </div>

      <section className="mt-8 rounded-3xl border border-line bg-surface p-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-ink">Quick actions</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => goToAdminSection("products")} className={primaryButtonClass}>
            Manage products
          </button>
          <button type="button" onClick={() => goToAdminSection("orders")} className={secondaryButtonClass}>
            View orders
          </button>
          <button type="button" onClick={() => goToAdminSection("consultations")} className={secondaryButtonClass}>
            Consultations
          </button>
          <button type="button" onClick={() => void onRefresh()} className={secondaryButtonClass}>
            Refresh data
          </button>
        </div>
      </section>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Package
  label: string
  value: string
}) {
  return (
    <article className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cream text-brand">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
          <p className="font-display text-2xl font-bold text-ink">{value}</p>
        </div>
      </div>
    </article>
  )
}