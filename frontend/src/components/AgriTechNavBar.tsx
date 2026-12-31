import Menu from "lucide-react/icons/menu"
import X from "lucide-react/icons/x"
import { navItems } from "../data.ts"
import { BrandLogo } from "./BrandLogo.tsx"
import { heroBandBorderClass, heroBandLinkActiveClass, heroBandLinkClass } from "./heroBand.ts"

const BOOK_CONSULTATION = {
  id: "consultation",
  label: "Book a Consultation",
  href: "/consultation",
} as const

export type AgriTechNavId = (typeof navItems)[number]["id"] | typeof BOOK_CONSULTATION.id

type AgriTechNavBarProps = {
  active: AgriTechNavId
  mobileOpen: boolean
  onToggleMobile: () => void
  onCloseMobile: () => void
  onNavigate: (href: string) => void
  brandAction: () => void
}

function NavLink({
  href,
  label,
  current,
  onClick,
  className = "",
}: {
  href: string
  label: string
  current?: boolean
  onClick: () => void
  className?: string
}) {
  return (
    <a
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        event.preventDefault()
        onClick()
      }}
      className={`text-xs font-medium transition ${current ? heroBandLinkActiveClass : heroBandLinkClass} ${className}`}
    >
      {label}
    </a>
  )
}

export function AgriTechNavBar({
  active,
  mobileOpen,
  onToggleMobile,
  onCloseMobile,
  onNavigate,
  brandAction,
}: AgriTechNavBarProps) {
  const links: { id: AgriTechNavId; label: string; href: string }[] = [
    ...navItems.map((item) => ({ id: item.id, label: item.label, href: item.href })),
    { id: BOOK_CONSULTATION.id, label: BOOK_CONSULTATION.label, href: BOOK_CONSULTATION.href },
  ]

  function go(href: string) {
    onCloseMobile()
    onNavigate(href)
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 sm:px-8 sm:pt-6 sm:pb-4 md:px-14 md:pt-7">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault()
            onCloseMobile()
            brandAction()
          }}
          className="flex h-10 shrink-0 items-center gap-2.5"
        >
          <BrandLogo variant="full" onDark className="h-10 w-auto max-w-[9.5rem] shrink-0 sm:max-w-[10.5rem]" />
          <span className="sr-only">Strong Livestock</span>
        </a>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <nav
            className="hidden items-center gap-4 text-xs font-medium lg:flex lg:gap-7"
            aria-label="Primary"
          >
            {links.map((link) => (
              <NavLink
                key={link.id}
                href={link.href}
                label={link.label}
                current={active === link.id}
                onClick={() => go(link.href)}
              />
            ))}
          </nav>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] text-white lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="site-mobile-nav"
            onClick={onToggleMobile}
          >
            <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="site-mobile-nav"
          className={`border-t ${heroBandBorderClass} px-4 pb-5 sm:px-8 lg:hidden`}
          aria-label="Primary mobile"
        >
          <ul className="flex flex-col gap-2 pt-3 text-sm font-medium">
            {links.map((link) => (
              <li key={link.id}>
                <NavLink
                  href={link.href}
                  label={link.label}
                  current={active === link.id}
                  onClick={() => go(link.href)}
                  className="block py-2"
                />
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </>
  )
}