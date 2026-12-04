import { useEffect } from 'react'

export interface ToastData {
  id: number
  message: string
  action?: { label: string; run: () => void }
}

// Small notification at the bottom of the screen; disappears after 4 seconds.
export function Toast({ toast, onDone }: { toast: ToastData; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 4000)
    return () => clearTimeout(t)
  }, [toast.id, onDone])

  return (
    <div role="status" aria-live="polite" className="animate-pop fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-border bg-raised px-4 py-2.5 shadow-xl">
      <span>{toast.message}</span>
      {toast.action && (
        <button
          onClick={() => { toast.action!.run(); onDone() }}
          className="rounded px-1.5 font-medium text-accent hover:bg-hover"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  )
}
