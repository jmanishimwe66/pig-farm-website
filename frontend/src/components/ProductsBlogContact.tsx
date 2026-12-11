import type { CatalogItem } from "../types.ts"
import { FarmLife } from "./FarmLife.tsx"
import { ShopSection } from "./ShopSection.tsx"

type ProductsBlogContactProps = {
  onAdd: (item: CatalogItem, qty?: number) => void
  onOpenFullShop: () => void
}

export function ProductsBlogContact({ onAdd, onOpenFullShop }: ProductsBlogContactProps) {
  return (
    <>
      <ShopSection onAdd={onAdd} variant="landing" onOpenFullShop={onOpenFullShop} />
      <FarmLife />
    </>
  )
}
