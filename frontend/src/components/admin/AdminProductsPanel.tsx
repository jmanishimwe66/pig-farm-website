import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import {
  catalogImageSrc,
  deleteProduct,
  normalizeProductInput,
  slugifyProductId,
  upsertProduct,
  type DbProductRow,
  type ProductInput,
} from "../../lib/shopApi.ts"
import { uploadProductImage } from "../../lib/productImageUpload.ts"
import {
  derivePricingMode,
  isPerKgSaleType,
  isRangeSaleType,
  PIG_LINE_OPTIONS,
  pigLineToSaleType,
  type PigLine,
  saleTypeToPigLine,
} from "../../lib/productPricing.ts"
import type { ProductSaleType, ShopCategoryId } from "../../types.ts"
import { compactFieldClass, compactNumberFieldClass, primaryButtonClass, secondaryButtonClass } from "../../ui.ts"
import { AdminDrawer } from "./AdminDrawer.tsx"
import { CATEGORY_OPTIONS, emptyProduct, formatRwf, pigLineLabel, productListKindLabel } from "./adminShared.ts"

type AdminProductsPanelProps = {
  products: DbProductRow[]
  onChanged: () => Promise<void>
}

export function AdminProductsPanel({ products, onChanged }: AdminProductsPanelProps) {
  const [editing, setEditing] = useState<ProductInput | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!editing) return
    setSaving(true)
    setError(null)
    try {
      const payload = normalizeProductInput({
        ...editing,
        id: isNew ? editing.id.trim() || slugifyProductId(editing.name) : editing.id,
      })
      await upsertProduct(payload)
      closeForm()
      await onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  function closeForm() {
    setEditing(null)
    setIsNew(false)
    setError(null)
  }

  function openNew() {
    setError(null)
    setEditing({
      ...emptyProduct(),
      is_active: true,
      sort_order: products.length + 1,
    })
    setIsNew(true)
  }

  function openEdit(product: DbProductRow) {
    setError(null)
    setEditing({
      id: product.id,
      name: product.name,
      detail: product.detail,
      image_url: product.image_url,
      alt: product.alt,
      category: product.category,
      sale_type: product.sale_type ?? "fixed",
      pricing_mode: product.pricing_mode,
      price_rwf: product.price_rwf,
      price_rwf_max: product.price_rwf_max,
      min_kg: product.min_kg,
      reviews: product.reviews,
      stock_qty: product.stock_qty,
      is_active: product.is_active,
      is_featured: product.is_featured,
      sort_order: product.sort_order,
    })
    setIsNew(false)
  }

  async function remove(id: string) {
    if (!window.confirm(`Delete product "${id}"?`)) return
    setSaving(true)
    setError(null)
    try {
      await deleteProduct(id)
      await onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed")
    } finally {
      setSaving(false)
    }
  }

  function formatListPrice(product: DbProductRow) {
    if (isRangeSaleType(product.sale_type)) {
      const max = product.price_rwf_max ?? product.price_rwf
      return max > product.price_rwf
        ? `${formatRwf(product.price_rwf)} – ${formatRwf(max)}`
        : formatRwf(product.price_rwf)
    }
    if (isPerKgSaleType(product.sale_type)) return `${formatRwf(product.price_rwf)} / kg`
    return formatRwf(product.price_rwf)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-ink">Products</h2>
          <p className="mt-2 text-sm text-muted">{products.length} catalog rows (including inactive).</p>
        </div>
        <button type="button" onClick={openNew} className={primaryButtonClass}>
          Add product
        </button>
      </header>

      {error && !editing ? (
        <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-surface shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line text-xs font-semibold tracking-wide text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-semibold text-ink">{product.name}</td>
                <td className="px-4 py-3 text-muted">
                  {productListKindLabel(product.category, product.sale_type ?? "fixed")}
                </td>
                <td className="px-4 py-3">{formatListPrice(product)}</td>
                <td className="px-4 py-3">{product.is_featured ? "Yes" : "No"}</td>
                <td className="px-4 py-3">{product.is_active ? "Yes" : "No"}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <button type="button" className="mr-3 font-semibold text-brand" onClick={() => openEdit(product)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="font-semibold text-red-700"
                    disabled={saving}
                    onClick={() => void remove(product.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminDrawer
        open={editing !== null}
        title={isNew ? "New product" : "Edit product"}
        titleId="admin-product-drawer-title"
        onClose={closeForm}
      >
        {editing ? (
          <form onSubmit={save} className="flex h-full flex-col">
            {error ? (
              <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                {error}
              </p>
            ) : null}
            <ProductFields editing={editing} onChange={setEditing} />
            <div className="mt-6 flex shrink-0 flex-wrap gap-3 border-t border-line pt-5">
              <button type="submit" disabled={saving} className={primaryButtonClass}>
                {saving ? "Saving…" : "Save product"}
              </button>
              <button type="button" onClick={closeForm} className={secondaryButtonClass}>
                Cancel
              </button>
            </div>
          </form>
        ) : null}
      </AdminDrawer>
    </div>
  )
}

function ProductFields({
  editing,
  onChange,
}: {
  editing: ProductInput
  onChange: (next: ProductInput) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const perKg = isPerKgSaleType(editing.sale_type)
  const range = isRangeSaleType(editing.sale_type)

  function applySaleType(sale_type: ProductSaleType) {
    onChange({
      ...editing,
      sale_type,
      pricing_mode: derivePricingMode(sale_type),
      price_rwf_max: isRangeSaleType(sale_type) ? editing.price_rwf_max ?? editing.price_rwf : null,
      min_kg: isPerKgSaleType(sale_type) ? editing.min_kg ?? (sale_type === "commercial_live" ? 30 : 1) : null,
    })
  }

  function setCategory(category: ShopCategoryId) {
    if (category === "pigs") {
      const line: PigLine = editing.category === "pigs" ? saleTypeToPigLine(editing.sale_type) : "household"
      const sale_type = pigLineToSaleType(line)
      onChange({
        ...editing,
        category,
        sale_type,
        pricing_mode: derivePricingMode(sale_type),
        min_kg: isPerKgSaleType(sale_type) ? editing.min_kg ?? (sale_type === "commercial_live" ? 30 : 15) : null,
        price_rwf_max: isRangeSaleType(sale_type) ? editing.price_rwf_max ?? editing.price_rwf : null,
      })
      return
    }
    if (category === "manure") {
      onChange({
        ...editing,
        category,
        sale_type: "per_kg",
        pricing_mode: "per_kg",
        min_kg: editing.min_kg ?? 1,
        price_rwf_max: null,
      })
      return
    }
    onChange({
      ...editing,
      category,
      sale_type: "range_quote",
      pricing_mode: "fixed",
      min_kg: null,
      price_rwf_max: editing.price_rwf_max ?? editing.price_rwf,
    })
  }

  function setPigLine(line: PigLine) {
    applySaleType(pigLineToSaleType(line))
  }

  const pigLine = editing.category === "pigs" ? saleTypeToPigLine(editing.sale_type) : null

  async function onImagePick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    setUploading(true)
    setUploadError(null)
    try {
      const url = await uploadProductImage(file)
      onChange({ ...editing, image_url: url, alt: editing.alt || editing.name })
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2 block text-sm">
        <span className="font-semibold text-ink">Name</span>
        <input
          className={`${compactFieldClass} mt-1`}
          value={editing.name}
          data-autofocus
          onChange={(event) => onChange({ ...editing, name: event.target.value })}
          required
        />
      </label>
      <label className="sm:col-span-2 block text-sm">
        <span className="font-semibold text-ink">Detail</span>
        <textarea
          className={`${compactFieldClass} mt-1`}
          rows={2}
          value={editing.detail}
          onChange={(event) => onChange({ ...editing, detail: event.target.value })}
        />
      </label>

      <div className="sm:col-span-2 block text-sm">
        <span className="font-semibold text-ink">Image</span>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start">
          {editing.image_url ? (
            <img
              src={catalogImageSrc(editing.id, editing.image_url)}
              alt={editing.alt || "Preview"}
              className="h-24 w-24 shrink-0 rounded-xl border border-line object-cover"
            />
          ) : (
            <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-dashed border-line bg-cream text-xs text-muted">
              No image
            </span>
          )}
          <div className="min-w-0 flex-1 space-y-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void onImagePick(e)} />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className={`${secondaryButtonClass} w-full sm:w-auto`}
            >
              {uploading ? "Uploading…" : "Upload from device"}
            </button>
            <label className="block">
              <span className="text-xs font-medium text-muted">Or paste image URL</span>
              <input
                className={`${compactFieldClass} mt-1`}
                value={editing.image_url}
                onChange={(event) => onChange({ ...editing, image_url: event.target.value })}
                placeholder="https://…"
              />
            </label>
            {uploadError ? <p className="text-xs text-red-700">{uploadError}</p> : null}
          </div>
        </div>
      </div>

      <label className="sm:col-span-2 block text-sm">
        <span className="font-semibold text-ink">Image alt text</span>
        <input
          className={`${compactFieldClass} mt-1`}
          value={editing.alt}
          onChange={(event) => onChange({ ...editing, alt: event.target.value })}
        />
      </label>

      <label className="block text-sm sm:col-span-2">
        <span className="font-semibold text-ink">Shop category</span>
        <select
          className={`${compactFieldClass} mt-1`}
          value={editing.category}
          onChange={(event) => setCategory(event.target.value as ShopCategoryId)}
        >
          {CATEGORY_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>

      {editing.category === "pigs" ? (
        <label className="block text-sm sm:col-span-2">
          <span className="font-semibold text-ink">Pig type</span>
          <select
            className={`${compactFieldClass} mt-1`}
            value={pigLine ?? "household"}
            onChange={(event) => setPigLine(event.target.value as PigLine)}
          >
            {PIG_LINE_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {pigLineLabel(value)}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted">
            B2B live pigs are priced per kg. Piglets, household pigs, and breeding stock use a price range. Buy opens a
            request form, then email and WhatsApp.
          </p>
        </label>
      ) : null}

      {editing.category === "manure" ? (
        <p className="text-sm text-muted sm:col-span-2">Manure is sold per kg. Buy saves an order, emails the farm, and opens WhatsApp.</p>
      ) : null}

      {editing.category === "regen" ? (
        <p className="text-sm text-muted sm:col-span-2">Farm visits use a price range. Buy saves a request, emails the farm, and opens WhatsApp.</p>
      ) : null}

      <label className="block text-sm">
        <span className="font-semibold text-ink">{perKg ? "Price per kg (RWF)" : range ? "Price from (RWF)" : "Price (RWF)"}</span>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          placeholder={perKg ? "e.g. 2000" : range ? "e.g. 15000" : "e.g. 40000"}
          className={`${compactNumberFieldClass} mt-1`}
          value={editing.price_rwf > 0 ? editing.price_rwf : ""}
          onChange={(event) =>
            onChange({
              ...editing,
              price_rwf: event.target.value === "" ? 0 : Number(event.target.value),
            })
          }
        />
      </label>

      {range ? (
        <label className="block text-sm">
          <span className="font-semibold text-ink">Price to (RWF)</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="e.g. 80000"
            className={`${compactNumberFieldClass} mt-1`}
            value={editing.price_rwf_max && editing.price_rwf_max > 0 ? editing.price_rwf_max : ""}
            onChange={(event) =>
              onChange({
                ...editing,
                price_rwf_max: event.target.value === "" ? null : Number(event.target.value),
              })
            }
          />
        </label>
      ) : null}

      {perKg ? (
        <label className="block text-sm">
          <span className="font-semibold text-ink">Min kg</span>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            placeholder={editing.sale_type === "commercial_live" ? "e.g. 30" : "e.g. 15"}
            className={`${compactNumberFieldClass} mt-1`}
            value={editing.min_kg && editing.min_kg > 0 ? editing.min_kg : ""}
            onChange={(event) =>
              onChange({
                ...editing,
                min_kg: event.target.value === "" ? null : Number(event.target.value),
              })
            }
          />
        </label>
      ) : null}

      <label className="flex items-center gap-2 text-sm font-semibold text-ink sm:col-span-2">
        <input
          type="checkbox"
          checked={editing.is_featured}
          onChange={(event) => onChange({ ...editing, is_featured: event.target.checked })}
        />
        Featured on home
      </label>
    </div>
  )
}