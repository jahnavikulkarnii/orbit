import { LABEL_NAME, LABELS, type Label } from '../types'

// Dot colour per label. Written out in full so Tailwind can find the class names;
// the colours themselves are design tokens in index.css.
const DOT: Record<Label, string> = {
  bug: 'bg-label-bug',
  feature: 'bg-label-feature',
  improvement: 'bg-label-improvement',
  design: 'bg-label-design',
  docs: 'bg-label-docs',
}

function Chip({ label }: { label: Label }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border border-border px-2 text-[11px] text-muted">
      <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[label]}`} />
      {LABEL_NAME[label]}
    </span>
  )
}

// Read-only label pills, shown on list rows and board cards.
export function LabelChips({ labels, className = '' }: { labels: Label[]; className?: string }) {
  if (labels.length === 0) return null
  return (
    <span className={`flex items-center gap-1 ${className}`} aria-label={`Labels: ${labels.map((l) => LABEL_NAME[l]).join(', ')}`}>
      {labels.map((l) => (<Chip key={l} label={l} />))}
    </span>
  )
}

// Toggle buttons for choosing labels. Each is a real button with aria-pressed,
// so it works with mouse, Tab + Space/Enter, and screen readers.
export function LabelPicker({ value, onChange }: { value: Label[]; onChange: (labels: Label[]) => void }) {
  function toggle(l: Label) {
    onChange(value.includes(l) ? value.filter((x) => x !== l) : [...value, l])
  }
  return (
    <div role="group" aria-label="Labels" className="flex flex-wrap gap-1">
      {LABELS.map((l) => {
        const on = value.includes(l)
        return (
          <button
            key={l}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(l)}
            className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-[11px] transition-colors ${on ? 'border-faint bg-hover text-text' : 'border-border text-faint hover:text-muted'}`}
          >
            <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[l]} ${on ? '' : 'opacity-40'}`} />
            {LABEL_NAME[l]}
          </button>
        )
      })}
    </div>
  )
}
