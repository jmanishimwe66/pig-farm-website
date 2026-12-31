import { useEffect, useState, type FormEvent } from "react"
import MessageCircle from "lucide-react/icons/message-circle"
import X from "lucide-react/icons/x"
import { useShopSettings } from "../context/ShopSettingsContext.tsx"
import { sendFarmEmail } from "../lib/farmMail.ts"
import {
  defaultOrderQty,
  estimateOrderTotal,
  quantityUnit,
  shopOrderEmailPayload,
  shopOrderWhatsAppMessage,
} from "../lib/messageTemplates.ts"
import { formatProductPrice, isPerKgSaleType, productImageLink } from "../lib/productPricing.ts"
import { placeOrder } from "../lib/shopApi.ts"
import { whatsappUrl } from "../lib/shopSettings.ts"
import type { ShopProduct } from "../types.ts"
import { fieldClass, primaryButtonClass, secondaryButtonClass } from "../ui.ts"

type ProductBuyDialogProps = {
  product: ShopProduct | null
  onClose: () => void
}

function doneMessage(emailed: boolean, whatsappOpened: boolean) {
  if (emailed && whatsappOpened) {
    return "Your request is saved. The farm desk was emailed, and WhatsApp should open with the same order details."
  }
  if (emailed) {
    return "Your request is saved and the farm desk was emailed."
  }
  if (whatsappOpened) {
    return "Your request is saved. WhatsApp should open with the same order details. If the farm email did not go through, send the WhatsApp message so the desk still receives it."
  }
  return "Your request is saved. Call the farm desk if you need a same-day confirmation."
}

export function ProductBuyDialog({ product, onClose }: ProductBuyDialogProps) {
  const { settings } = useShopSettings()
  const [qty, setQty] = useState(() => (product ? defaultOrderQty(product) : 1))
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [emailed, setEmailed] = useState(false)
  const [whatsappOpened, setWhatsappOpened] = useState(false)

  useEffect(() => {
    if (!product) return
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [product, onClose])

  if (!product) return null

  const unit = quantityUnit(product)
  const minQty = defaultOrderQty(product)
  const estimate = estimateOrderTotal(product, qty)
  const photoUrl = productImageLink(product.image)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!product) return
    if (name.trim().length < 2 || phone.trim().length < 3) return
    if (qty < minQty) {
      setError(`Minimum order is ${minQty} ${unit}.`)
      return
    }

    setSubmitting(true)
    setError(null)

    let orderRef: string | null = null
    try {
      orderRef = await placeOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        interest: product.name,
        notes: [
          `Quantity: ${qty} ${unit}`,
          email.trim() ? `Email: ${email.trim()}` : "",
          notes.trim(),
        ]
          .filter(Boolean)
          .join("\n"),
        items: [{ product_id: product.id, qty }],
      })
    } catch (err) {
      setSubmitting(false)
      setError(err instanceof Error ? err.message : "Could not save this order")
      return
    }

    const payload = {
      orderRef,
      product,
      qty,
      photoUrl,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim(),
    }

    let emailSent = false
    try {
      await sendFarmEmail(shopOrderEmailPayload(payload))
      emailSent = true
    } catch {
      emailSent = false
    }

    const openWhatsApp = settings.whatsappCheckoutEnabled
    if (openWhatsApp) {
      window.open(whatsappUrl(settings, shopOrderWhatsAppMessage(payload)), "_blank", "noopener,noreferrer")
    }
    setEmailed(emailSent)
    setWhatsappOpened(openWhatsApp)
    setDone(true)
    setSubmitting(false)
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center" role="presentation">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close buy form" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="buy-dialog-title"
        className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-[11px] font-semibold tracking-[0.14em] text-ochre uppercase">Shop request</p>
            <h2 id="buy-dialog-title" className="mt-1 font-display text-2xl font-bold text-ink">
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-muted">{formatProductPrice(product)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {done ? (
          <div className="mt-6">
            <p className="text-sm leading-relaxed text-ink">
              {doneMessage(emailed, whatsappOpened)}
            </p>
            <button type="button" onClick={onClose} className={`${primaryButtonClass} mt-6`}>
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="buy-qty" className="mb-1.5 block text-sm font-semibold text-ink">
                Quantity ({unit})
              </label>
              <input
                id="buy-qty"
                type="number"
                min={minQty}
                step={1}
                value={qty}
                onChange={(event) => setQty(Math.max(minQty, Number(event.target.value) || minQty))}
                className={fieldClass}
                required
              />
              {isPerKgSaleType(product.saleType) ? (
                <p className="mt-1 text-xs text-muted">Minimum order: {minQty} kg.</p>
              ) : null}
              <p className="mt-2 text-sm font-semibold text-brand">Estimated total: {estimate.label}</p>
            </div>
            <div>
              <label htmlFor="buy-name" className="mb-1.5 block text-sm font-semibold text-ink">
                Full name
              </label>
              <input
                id="buy-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={fieldClass}
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label htmlFor="buy-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                Phone / WhatsApp
              </label>
              <input
                id="buy-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={fieldClass}
                autoComplete="tel"
                required
              />
            </div>
            <div>
              <label htmlFor="buy-email" className="mb-1.5 block text-sm font-semibold text-ink">
                Email <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="buy-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={fieldClass}
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="buy-notes" className="mb-1.5 block text-sm font-semibold text-ink">
                Notes <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="buy-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className={fieldClass}
                placeholder="Preferred size, pickup day, or delivery area"
              />
            </div>
            {error ? (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3 pt-2">
              <button type="submit" disabled={submitting} className={`${primaryButtonClass} gap-2 disabled:opacity-60`}>
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {submitting ? "Sending request…" : "Send request"}
              </button>
              <button type="button" onClick={onClose} className={secondaryButtonClass}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
