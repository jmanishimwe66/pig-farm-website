import { useState } from "react"
import {
  fetchOrderItemsAdmin,
  updateOrderStatus,
  type DbOrderItemRow,
  type DbOrderRow,
  type OrderStatus,
} from "../../lib/shopApi.ts"
import { compactFieldClass } from "../../ui.ts"
import { formatRwf } from "./adminShared.ts"

const ORDER_STATUSES: readonly OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]

type AdminOrdersPanelProps = {
  orders: DbOrderRow[]
  onStatusChanged: () => Promise<void>
}

export function AdminOrdersPanel({ orders, onStatusChanged }: AdminOrdersPanelProps) {
  const [orderItems, setOrderItems] = useState<Record<string, DbOrderItemRow[]>>({})
  const [error, setError] = useState<string | null>(null)

  async function expandOrder(orderId: string) {
    if (orderItems[orderId]) return
    try {
      const items = await fetchOrderItemsAdmin(orderId)
      setOrderItems((current) => ({ ...current, [orderId]: items }))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load order items")
    }
  }

  async function changeStatus(orderId: string, status: OrderStatus) {
    try {
      await updateOrderStatus(orderId, status)
      await onStatusChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed")
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <h2 className="font-display text-3xl font-bold text-ink">Orders</h2>
        <p className="mt-2 text-sm text-muted">{orders.length} shop requests from the Buy form.</p>
      </header>

      {error ? (
        <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        {orders.length === 0 ? (
          <p className="text-sm text-muted">No orders yet.</p>
        ) : (
          orders.map((order) => (
            <article key={order.id} className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-display text-lg font-bold text-ink">{order.customer_name}</p>
                  <p className="text-sm text-muted">{order.customer_phone}</p>
                  <p className="mt-1 text-xs text-muted">
                    {new Date(order.created_at).toLocaleString()} · {order.interest}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-ink">{formatRwf(order.total_rwf)}</p>
                  {order.notes ? <p className="mt-2 text-sm text-muted">{order.notes}</p> : null}
                </div>
                <div className="flex flex-col gap-2 sm:items-end">
                  <select
                    className={compactFieldClass}
                    value={order.status}
                    onChange={(event) => void changeStatus(order.id, event.target.value as OrderStatus)}
                    aria-label={`Status for order ${order.id}`}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="text-sm font-semibold text-brand"
                    onClick={() => void expandOrder(order.id)}
                  >
                    {orderItems[order.id] ? "Items loaded" : "Load items"}
                  </button>
                </div>
              </div>
              {orderItems[order.id] ? (
                <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                  {orderItems[order.id].map((item) => (
                    <li key={item.id} className="flex justify-between gap-3">
                      <span>
                        {item.qty} × {item.product_name}
                      </span>
                      <span className="font-semibold">{formatRwf(item.line_total_rwf)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))
        )}
      </div>
    </div>
  )
}