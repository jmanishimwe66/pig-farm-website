import { FARM_EMAIL, FARM_LOCATION, FARM_NAME } from "../data.ts"
import type { ShopProduct } from "../types.ts"
import { formatProductPrice, formatRwf, isPerKgSaleType, isRangeSaleType } from "./productPricing.ts"

export type FarmEmailPayload = {
  subject: string
  replyTo?: string
  fields: Record<string, string>
}

function line(label: string, value: string | number | null | undefined) {
  const text = value == null ? "" : String(value).trim()
  return text ? `${label}: ${text}` : ""
}

function block(title: string, rows: string[]) {
  return [`*${title}*`, ...rows.filter(Boolean)].join("\n")
}

export function consultationWhatsAppMessage(input: {
  bookingRef?: string | null
  name: string
  phone: string
  email?: string
  days: number
  ratePerDayUsd: number
  estimatedTotalUsd: number
  preferredStart?: string
  notes?: string
}) {
  const dayLabel = `${input.days} day${input.days === 1 ? "" : "s"}`
  return [
    block(`${FARM_NAME} — consultation booking`, [
      line("Booking ref", input.bookingRef),
      line("Name", input.name),
      line("Phone / WhatsApp", input.phone),
      line("Email", input.email),
      line("Length of stay", dayLabel),
      line("Rate", `$${input.ratePerDayUsd} / farm day`),
      line("Estimated total", `$${input.estimatedTotalUsd}`),
      line("Preferred start", input.preferredStart),
      line("Focus", input.notes),
      line("Farm", FARM_LOCATION),
    ]),
    "",
    "Please confirm availability, start date, and payment.",
  ].join("\n")
}

export function consultationEmailPayload(input: {
  bookingRef?: string | null
  name: string
  phone: string
  email?: string
  days: number
  ratePerDayUsd: number
  estimatedTotalUsd: number
  preferredStart?: string
  notes?: string
}): FarmEmailPayload {
  return {
    subject: `${FARM_NAME} consultation booking${input.bookingRef ? ` · ${input.bookingRef.slice(0, 8)}` : ""}`,
    replyTo: input.email,
    fields: {
      "Booking ref": input.bookingRef ?? "Saved on the website",
      Name: input.name,
      "Phone / WhatsApp": input.phone,
      Email: input.email || "Not provided",
      "Length of stay": `${input.days} day${input.days === 1 ? "" : "s"}`,
      Rate: `$${input.ratePerDayUsd} / farm day`,
      "Estimated total": `$${input.estimatedTotalUsd}`,
      "Preferred start": input.preferredStart || "Not specified",
      Focus: input.notes || "Not specified",
      Farm: FARM_LOCATION,
      "Farm desk": FARM_EMAIL,
    },
  }
}

export function quantityUnit(product: ShopProduct) {
  if (isPerKgSaleType(product.saleType)) return "kg"
  if (product.category === "regen") return "visit"
  return "animal"
}

export function defaultOrderQty(product: ShopProduct) {
  return Math.max(1, product.minKg ?? 1)
}

export function estimateOrderTotal(product: ShopProduct, qty: number) {
  const safeQty = Math.max(1, Math.round(qty))
  const min = product.priceRwf * safeQty
  if (isRangeSaleType(product.saleType)) {
    const maxUnit = product.priceRwfMax ?? product.priceRwf
    return {
      min,
      max: maxUnit * safeQty,
      label:
        maxUnit > product.priceRwf
          ? `${formatRwf(min)} – ${formatRwf(maxUnit * safeQty)}`
          : formatRwf(min),
    }
  }
  return { min, max: min, label: formatRwf(min) }
}

export function shopOrderWhatsAppMessage(input: {
  orderRef?: string | null
  product: ShopProduct
  qty: number
  photoUrl: string
  name: string
  phone: string
  email?: string
  notes?: string
}) {
  const unit = quantityUnit(input.product)
  const estimate = estimateOrderTotal(input.product, input.qty)
  return [
    block(`${FARM_NAME} — shop request`, [
      line("Order ref", input.orderRef),
      line("Product", input.product.name),
      line("Price shown", formatProductPrice(input.product)),
      line("Quantity", `${input.qty} ${unit}${input.qty === 1 ? "" : unit === "kg" ? "" : "s"}`),
      line("Estimated total", estimate.label),
      line("Photo", input.photoUrl),
      line("Name", input.name),
      line("Phone / WhatsApp", input.phone),
      line("Email", input.email),
      line("Notes", input.notes),
      line("Farm", FARM_LOCATION),
    ]),
    "",
    "Please confirm availability and the final price.",
  ].join("\n")
}

export function shopOrderEmailPayload(input: {
  orderRef?: string | null
  product: ShopProduct
  qty: number
  photoUrl: string
  name: string
  phone: string
  email?: string
  notes?: string
}): FarmEmailPayload {
  const unit = quantityUnit(input.product)
  const estimate = estimateOrderTotal(input.product, input.qty)
  return {
    subject: `${FARM_NAME} shop request · ${input.product.name}`,
    replyTo: input.email,
    fields: {
      "Order ref": input.orderRef ?? "Saved on the website",
      Product: input.product.name,
      "Price shown": formatProductPrice(input.product),
      Quantity: `${input.qty} ${unit}`,
      "Estimated total": estimate.label,
      Photo: input.photoUrl,
      Name: input.name,
      "Phone / WhatsApp": input.phone,
      Email: input.email || "Not provided",
      Notes: input.notes || "None",
      Farm: FARM_LOCATION,
    },
  }
}

export function contactWhatsAppMessage(input: {
  name: string
  phone: string
  email?: string
  interest: string
  notes?: string
}) {
  return [
    block(`${FARM_NAME} — contact request`, [
      line("Name", input.name),
      line("Phone / WhatsApp", input.phone),
      line("Email", input.email),
      line("Interest", input.interest),
      line("Notes", input.notes),
      line("Farm", FARM_LOCATION),
    ]),
    "",
    "Please get back to me about this request.",
  ].join("\n")
}

export function contactEmailPayload(input: {
  name: string
  phone: string
  email?: string
  interest: string
  notes?: string
}): FarmEmailPayload {
  return {
    subject: `${FARM_NAME} contact · ${input.interest}`,
    replyTo: input.email,
    fields: {
      Name: input.name,
      "Phone / WhatsApp": input.phone,
      Email: input.email || "Not provided",
      Interest: input.interest,
      Notes: input.notes || "None",
      Farm: FARM_LOCATION,
    },
  }
}

export function newsletterEmailPayload(email: string): FarmEmailPayload {
  return {
    subject: `${FARM_NAME} farm updates request`,
    replyTo: email,
    fields: {
      Email: email,
      Request: "Please add this address to farm updates.",
      Farm: FARM_LOCATION,
    },
  }
}
