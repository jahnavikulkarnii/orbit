import { useEffect, useRef, useState, type RefObject } from 'react'
import { TABBABLE, trapTarget } from './focus'

interface Options {
  // Keep Tab inside the box (for modal dialogs). Off for the side panel, which isn't modal.
  trap?: boolean
  // Where focus should go on close, if not back to the element that opened the box.
  returnTo?: () => HTMLElement | null
}

// When one box closes because another opens (e.g. a palette command opens the shortcuts help),
// the closing box hands its return target to the new one instead of stealing focus from it.
let handoff: HTMLElement | null = null

// Keyboard focus for dialogs and panels:
// - remembers what had focus when the box opened,
// - optionally keeps Tab / Shift+Tab inside the box,
// - puts focus back when the box closes, so keyboard and screen-reader users don't lose their place.
export function useDialogFocus(box: RefObject<HTMLElement | null>, { trap = true, returnTo }: Options = {}) {
  // Read during render, before autoFocus inside the box has moved focus.
  const [initial] = useState(() => document.activeElement as HTMLElement | null)
  const returnToRef = useRef(returnTo)
  useEffect(() => { returnToRef.current = returnTo })

  useEffect(() => {
    const usable = (el: HTMLElement | null) => !!el && el.isConnected && el !== document.body
    // If what had focus is already gone (it was inside a box that just closed), take that box's target.
    const opener = usable(initial) ? initial : usable(handoff) ? handoff : null
    handoff = null

    const onKey = (e: KeyboardEvent) => {
      if (!trap || e.key !== 'Tab' || !box.current) return
      // Only visible items (offsetParent is null for hidden ones).
      const items = [...box.current.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => el.offsetParent !== null)
      const next = trapTarget(items.indexOf(document.activeElement as HTMLElement), items.length, e.shiftKey)
      if (next === null) return
      e.preventDefault()
      items[next].focus()
    }
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      const target = returnToRef.current?.() ?? (usable(opener) ? opener : null)
      // Focus is "lost" when the focused element was inside this box and has been removed.
      const lost = !document.activeElement || document.activeElement === document.body
      if (lost) target?.focus({ preventScroll: true })
      else handoff = target // something else (a new dialog) already has focus: don't take it
    }
  }, [box, trap, initial])
}

// Where focus should land for an issue: its board card, or the title button of its list row.
export function issueElement(id: string): HTMLElement | null {
  const el = document.querySelector<HTMLElement>(`[data-issue-id="${id}"]`)
  if (!el) return null
  return el.tabIndex >= 0 ? el : el.querySelector<HTMLElement>('[data-open-issue]')
}
