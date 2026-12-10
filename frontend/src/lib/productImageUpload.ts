import { getSupabase } from "./supabase.ts"

const BUCKET = "product-images"

const ALLOWED = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"])

export async function uploadProductImage(file: File): Promise<string> {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase is not configured")

  if (!ALLOWED.has(file.type)) {
    throw new Error("Use a JPG, PNG, WebP, or GIF image (max 5 MB).")
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.")
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg"
  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  })
  if (error) throw error

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  if (!data.publicUrl) throw new Error("Upload succeeded but public URL is missing.")
  return data.publicUrl
}