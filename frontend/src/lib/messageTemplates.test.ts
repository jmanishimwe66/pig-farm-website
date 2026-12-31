import { describe, expect, it } from "vitest"
import type { ShopProduct } from "../types.ts"
import {
  consultationWhatsAppMessage,
  defaultOrderQty,
  estimateOrderTotal,
  shopOrderWhatsAppMessage,
} from "./messageTemplates.ts"

const manure: ShopProduct = {
  id: "organic-manure",
  name: "Organic Manure",
  detail: "Sold by the kilogram",
  image: "https://example.com/manure.jpg",
  alt: "Manure",
  category: "manure",
  saleType: "per_kg",
  pricingMode: "per_kg",
  priceRwf: 150,
  minKg: 1,
  reviews: 0,
}

describe("message templates", () => {
  it("builds a consultation WhatsApp template", () => {
    const message = consultationWhatsAppMessage({
      bookingRef: "abc-123",
      name: "Aline",
      phone: "0780000000",
      email: "aline@example.com",
      days: 3,
      ratePerDayUsd: 15,
      estimatedTotalUsd: 45,
      preferredStart: "2026-01-12",
      notes: "Pen layout",
    })
    expect(message).toContain("consultation booking")
    expect(message).toContain("Booking ref: abc-123")
    expect(message).toContain("3 days")
    expect(message).toContain("$45")
  })

  it("estimates a per-kg shop order", () => {
    expect(defaultOrderQty(manure)).toBe(1)
    expect(estimateOrderTotal(manure, 20).label).toBe("3,000 RWF")
    const message = shopOrderWhatsAppMessage({
      orderRef: "order-1",
      product: manure,
      qty: 20,
      photoUrl: manure.image,
      name: "Aline",
      phone: "0780000000",
    })
    expect(message).toContain("Organic Manure")
    expect(message).toContain("20 kg")
    expect(message).toContain("Photo: https://example.com/manure.jpg")
  })
})
