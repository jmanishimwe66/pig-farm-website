import { createClient } from "@supabase/supabase-js"

const url = process.env.VITE_SUPABASE_URL
const anon = process.env.VITE_SUPABASE_ANON_KEY
const password = process.env.ADMIN_TEST_PASSWORD
const email = process.env.ADMIN_TEST_EMAIL ?? "admin@gmail.com"

if (!url || !anon) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY (use: node --env-file=.env scripts/verify-supabase.mjs)")
  process.exit(1)
}

const client = createClient(url, anon)

const { error: productsError } = await client.from("products").select("id", { head: true, count: "exact" })
console.log(productsError ? `products: FAIL — ${productsError.message}` : "products: OK")

if (!password) {
  console.log("admin login: SKIP — add ADMIN_TEST_EMAIL and ADMIN_TEST_PASSWORD to .env")
  process.exit(0)
}

const { data: auth, error: signInError } = await client.auth.signInWithPassword({ email, password })
if (signInError) {
  console.log(`admin login: FAIL — ${signInError.message}`)
  process.exit(1)
}
console.log(`admin login: OK (${auth.user.id})`)

const { data: profile, error: profileError } = await client
  .from("profiles")
  .select("role")
  .eq("id", auth.user.id)
  .maybeSingle()
if (profileError) {
  console.log(`profile: FAIL — ${profileError.message} (run 20251210130000_public_table_grants.sql)`)
} else if (!profile) {
  console.log("profile: MISSING — run promote / fix-admin-profile.sql in the SQL Editor")
} else {
  console.log(`profile: role=${profile.role}`)
}

const { data: isAdmin, error: rpcError } = await client.rpc("is_admin")
if (rpcError) {
  console.log(`is_admin(): FAIL — ${rpcError.message} (run supabase/fix-admin-profile.sql)`)
} else {
  console.log(`is_admin(): ${isAdmin ? "true" : "false"}`)
  if (!isAdmin) {
    console.log("hint: admin@gmail.com needs profiles.role = admin (fix-admin-profile.sql)")
  }
}

const testId = `crud-script-${Date.now()}`
const row = {
  id: testId,
  name: "Verify script",
  detail: "temp",
  image_url: "/images/services-pigs.jpg",
  alt: "x",
  category: "pigs",
  pricing_mode: "fixed",
  price_rwf: 100,
  reviews: 0,
  is_active: false,
  is_featured: false,
  sort_order: 9999,
}

const { error: cErr } = await client.from("products").upsert(row)
const { error: uErr } = await client.from("products").update({ name: "Verify updated" }).eq("id", testId)
const { error: dErr } = await client.from("products").delete().eq("id", testId)
const crudOk = !cErr && !uErr && !dErr
const crudMsg = cErr?.message ?? uErr?.message ?? dErr?.message ?? ""
console.log(
  crudOk
    ? "admin CRUD: OK"
    : `admin CRUD: FAIL — ${crudMsg}${crudMsg.includes("permission denied") ? " (run 20251210130000_public_table_grants.sql)" : ""}`,
)

await client.auth.signOut()
process.exit(crudOk && isAdmin ? 0 : 1)