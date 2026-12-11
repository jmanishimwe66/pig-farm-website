import { type FormEvent, type ReactNode, useState } from "react"
import Mail from "lucide-react/icons/mail"
import MessageCircle from "lucide-react/icons/message-circle"
import Phone from "lucide-react/icons/phone"
import { FARM_EMAIL, FARM_LOCATION, FARM_NAME } from "../data.ts"
import { useShopSettings } from "../context/ShopSettingsContext.tsx"
import { whatsappUrl } from "../lib/shopSettings.ts"
import { goToConsultationSection, goToContactSection, goToView } from "../navigation.ts"
import { BrandLogo } from "./BrandLogo.tsx"

const year = new Date().getFullYear()

type SiteFooterProps = {
  onOpenShop?: () => void
  onOpenAbout?: () => void
  onOpenFarmLife?: () => void
}

const socialIconClass =
  "grid h-10 w-10 place-items-center rounded-full bg-ochre text-brand transition hover:bg-cream"

function FooterLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-left text-sm text-white/75 transition hover:text-white">
      {children}
    </button>
  )
}

export function SiteFooter({
  onOpenShop,
  onOpenAbout,
  onOpenFarmLife,
}: SiteFooterProps) {
  const { settings } = useShopSettings()
  const [email, setEmail] = useState("")

  function goSection(href: string) {
    goToView("home")
    window.setTimeout(() => {
      window.location.hash = href.replace(/^#/, "")
    }, 50)
  }

  function handleNewsletter(event: FormEvent) {
    event.preventDefault()
    const value = email.trim()
    const subject = encodeURIComponent(`${FARM_NAME} — farm updates request`)
    const body = encodeURIComponent(
      value
        ? `Please add me to farm updates.\n\nEmail: ${value}`
        : "Please add me to farm updates.",
    )
    window.location.href = `mailto:${FARM_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <footer className="bg-brand-deep text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-10 xl:gap-16">
          <div id="contact" className="scroll-mt-24 shrink-0">
            <div className="flex items-center gap-3">
              <BrandLogo onDark />
              <div>
                <p className="font-display text-base font-bold tracking-tight">{FARM_NAME}</p>
                <p className="text-xs text-white/60">{FARM_LOCATION}</p>
              </div>
            </div>
          </div>

          <div className="grid flex-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            <div>
              <p className="text-sm font-semibold text-white">Explore</p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <FooterLink onClick={() => onOpenAbout?.()}>About us</FooterLink>
                </li>
                <li>
                  <FooterLink onClick={() => goSection("#services")}>Services</FooterLink>
                </li>
                <li>
                  <FooterLink onClick={() => onOpenFarmLife?.()}>Farm life</FooterLink>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-white">Shop &amp; orders</p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <FooterLink onClick={() => onOpenShop?.()}>Farm shop</FooterLink>
                </li>
                <li>
                  <FooterLink onClick={() => onOpenShop?.()}>Browse products</FooterLink>
                </li>
                <li>
                  <FooterLink onClick={() => goToConsultationSection()}>Book consultation</FooterLink>
                </li>
                <li>
                  <FooterLink onClick={() => goToContactSection()}>Get in touch</FooterLink>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-white">Farm desk</p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <a href={`tel:${settings.phoneE164}`} className="transition hover:text-white">
                    {settings.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${FARM_EMAIL}`} className="transition hover:text-white">
                    {FARM_EMAIL}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappUrl(settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    WhatsApp desk
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="w-full max-w-[17rem] shrink-0 sm:max-w-xs lg:max-w-[15rem]">
            <div className="flex flex-wrap gap-2">
              <a
                href={whatsappUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className={socialIconClass}
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href={`tel:${settings.phoneE164}`} className={socialIconClass} aria-label="Call farm desk">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href={`mailto:${FARM_EMAIL}`} className={socialIconClass} aria-label="Email farm desk">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-6 text-sm font-semibold text-white">Stay in touch with the farm</p>
            <form onSubmit={handleNewsletter} className="mt-3">
              <div className="flex overflow-hidden rounded-full border border-white/20 bg-white/5 focus-within:border-white/40">
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Your email"
                  className="min-w-0 flex-1 border-0 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 border-l border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Subscribe
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-white/45">
                We will reply from {FARM_EMAIL} — no spam, just farm news and availability.
              </p>
            </form>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {FARM_NAME}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li>
              <button type="button" onClick={() => goToContactSection()} className="transition hover:text-white/80">
                Contact
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onOpenShop?.()} className="transition hover:text-white/80">
                Shop
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onOpenAbout?.()} className="transition hover:text-white/80">
                About
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}