import { useEffect, useRef, type ReactNode } from "react"
import X from "lucide-react/icons/x"

type AdminDrawerProps = {
  open: boolean
  title: string
  titleId: string
  onClose: () => void
  children: ReactNode
}

export function AdminDrawer({ open, title, titleId, onClose, children }: AdminDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current()
    }
    window.addEventListener("keydown", onKey)
    const focusTarget = panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")
    focusTarget?.focus()

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close panel"
        className="absolute inset-0 bg-[#0f1a14]/70 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full justify-end pointer-events-none">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="drawer-in pointer-events-auto flex h-full w-full max-w-lg flex-col bg-surface shadow-2xl outline-none sm:max-w-xl"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
            <h2 id={titleId} className="font-display text-lg font-bold text-ink">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-cream hover:text-brand"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        </div>
      </div>
    </div>
  )
}