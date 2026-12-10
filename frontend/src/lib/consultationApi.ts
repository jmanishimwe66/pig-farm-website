import { getSupabase, isSupabaseConfigured } from "./supabase.ts"

export type ConsultationStatus = "pending" | "confirmed" | "completed" | "cancelled"

export type DbConsultationBookingRow = {
  id: string
  customer_name: string
  customer_phone: string
  consultation_days: number
  rate_per_day_usd: number
  estimated_total_usd: number
  preferred_start: string
  notes: string
  status: ConsultationStatus
  created_at: string
  updated_at: string
}

export async function submitConsultationBooking(params: {
  customerName: string
  customerPhone: string
  consultationDays: number
  ratePerDayUsd: number
  preferredStart: string
  notes: string
}): Promise<string | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = getSupabase()
  if (!supabase) return null

  const { data, error } = await supabase.rpc("submit_consultation_booking", {
    p_customer_name: params.customerName,
    p_customer_phone: params.customerPhone,
    p_consultation_days: params.consultationDays,
    p_rate_per_day_usd: params.ratePerDayUsd,
    p_preferred_start: params.preferredStart,
    p_notes: params.notes,
  })

  if (error) throw error
  return data as string
}

export async function fetchConsultationsAdmin(): Promise<DbConsultationBookingRow[]> {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { data, error } = await supabase
    .from("consultation_bookings")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as DbConsultationBookingRow[]
}

export async function updateConsultationStatus(bookingId: string, status: ConsultationStatus) {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  const { error } = await supabase.from("consultation_bookings").update({ status }).eq("id", bookingId)
  if (error) throw error
}