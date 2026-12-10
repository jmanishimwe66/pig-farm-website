import { FARM_PHONE, FARM_PHONE_DISPLAY, FARM_WHATSAPP } from "../data.ts"
import { getSupabase, isSupabaseConfigured } from "./supabase.ts"

export type ShopSettings = {
  phoneE164: string
  phoneDisplay: string
  whatsappDigits: string
  whatsappCheckoutEnabled: boolean
}

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  phoneE164: FARM_PHONE,
  phoneDisplay: FARM_PHONE_DISPLAY,
  whatsappDigits: FARM_WHATSAPP,
  whatsappCheckoutEnabled: true,
}

type DbShopSettingsRow = {
  phone_e164: string
  phone_display: string
  whatsapp_digits: string
  whatsapp_checkout_enabled: boolean
}

function rowToSettings(row: DbShopSettingsRow): ShopSettings {
  return {
    phoneE164: row.phone_e164,
    phoneDisplay: row.phone_display,
    whatsappDigits: row.whatsapp_digits,
    whatsappCheckoutEnabled: row.whatsapp_checkout_enabled,
  }
}

export function normalizeRwandaPhone(input: string): Pick<ShopSettings, "phoneE164" | "phoneDisplay" | "whatsappDigits"> {
  const trimmed = input.trim()
  let digits = trimmed.replace(/\D/g, "")
  if (digits.startsWith("250")) {
    // ok
  } else if (digits.startsWith("0")) {
    digits = `250${digits.slice(1)}`
  } else if (digits.length >= 9) {
    digits = `250${digits}`
  }
  const phoneE164 = `+${digits}`
  const phoneDisplay =
    digits.length >= 12
      ? `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`
      : trimmed || DEFAULT_SHOP_SETTINGS.phoneDisplay
  return {
    phoneE164,
    phoneDisplay,
    whatsappDigits: digits || DEFAULT_SHOP_SETTINGS.whatsappDigits,
  }
}

export function whatsappUrl(settings: ShopSettings, message?: string) {
  const base = `https://wa.me/${settings.whatsappDigits}`
  if (!message?.trim()) return base
  return `${base}?text=${encodeURIComponent(message)}`
}

export async function fetchShopSettings(): Promise<ShopSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SHOP_SETTINGS

  const supabase = getSupabase()
  if (!supabase) return DEFAULT_SHOP_SETTINGS

  const { data, error } = await supabase.from("shop_settings").select("*").eq("id", 1).maybeSingle()
  if (error || !data) return DEFAULT_SHOP_SETTINGS
  return rowToSettings(data as DbShopSettingsRow)
}

export type ShopSettingsInput = {
  phoneDisplay: string
  whatsappCheckoutEnabled: boolean
}

export async function updateShopSettings(input: ShopSettingsInput) {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const phones = normalizeRwandaPhone(input.phoneDisplay)
  const { error } = await supabase.from("shop_settings").upsert({
    id: 1,
    phone_e164: phones.phoneE164,
    phone_display: phones.phoneDisplay,
    whatsapp_digits: phones.whatsappDigits,
    whatsapp_checkout_enabled: input.whatsappCheckoutEnabled,
  })
  if (error) throw error
}