import { FARM_EMAIL, FARM_NAME } from "../data.ts"
import type { FarmEmailPayload } from "./messageTemplates.ts"

const FORM_ENDPOINT = `https://formsubmit.co/ajax/${encodeURIComponent(FARM_EMAIL)}`

export async function sendFarmEmail(payload: FarmEmailPayload): Promise<void> {
  const body = new FormData()
  body.set("_subject", payload.subject)
  body.set("_template", "table")
  body.set("_captcha", "false")
  body.set("Farm", FARM_NAME)
  if (payload.replyTo) body.set("_replyto", payload.replyTo)
  for (const [key, value] of Object.entries(payload.fields)) {
    body.set(key, value)
  }

  body.set("_url", typeof window === "undefined" ? "https://stronglivestock.rw" : window.location.href)

  let response: Response
  try {
    response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
    })
  } catch {
    throw new Error("Could not send the farm email")
  }

  if (!response.ok) {
    throw new Error("Could not send the farm email")
  }

  const result = (await response.json().catch(() => null)) as { success?: string | boolean; message?: string } | null
  const failed = result?.success === false || result?.success === "false"
  if (failed) {
    throw new Error(result?.message || "Could not send the farm email")
  }
}
