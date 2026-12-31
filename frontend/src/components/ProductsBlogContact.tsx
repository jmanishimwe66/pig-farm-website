import { ContactSection } from "./ContactSection.tsx"
import { FarmLife } from "./FarmLife.tsx"
import { ShopSection } from "./ShopSection.tsx"

type ProductsBlogContactProps = {
  onOpenFullShop: () => void
}

export function ProductsBlogContact({ onOpenFullShop }: ProductsBlogContactProps) {
  return (
    <>
      <ShopSection variant="landing" onOpenFullShop={onOpenFullShop} />
      <FarmLife />
      <ContactSection />
    </>
  )
}
