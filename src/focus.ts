// Small, DOM-free helpers for keyboard focus, so the rules can be unit-tested.

// Everything a keyboard user can Tab to.
export const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Focus trap rule for a dialog with `count` tabbable items, where focus is at index `at`
// (-1 = focus is outside them). Returns the index to jump to, or null to let Tab work normally.
// Tab on the last item wraps to the first; Shift+Tab on the first wraps to the last.
export function trapTarget(at: number, count: number, back: boolean): number | null {
  if (count === 0) return null
  if (at === -1) return back ? count - 1 : 0
  if (!back && at === count - 1) return 0
  if (back && at === 0) return count - 1
  return null
}
