import type { Priority, Status } from '../types'

// Small SVG icons drawn in code, so no image assets are copied from anywhere.
export function StatusIcon({ status, size = 14 }: { status: Status; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 14 14', 'aria-hidden': true }
  switch (status) {
    case 'backlog':
      return (<svg {...common}><circle cx="7" cy="7" r="5.5" fill="none" style={{ stroke: 'var(--color-muted)' }} strokeWidth="1.5" strokeDasharray="2 2" /></svg>)
    case 'todo':
      return (<svg {...common}><circle cx="7" cy="7" r="5.5" fill="none" style={{ stroke: 'var(--color-text)' }} strokeWidth="1.5" /></svg>)
    case 'in_progress':
      return (<svg {...common}><circle cx="7" cy="7" r="5.5" fill="none" stroke="#f2c94c" strokeWidth="1.5" /><path d="M7 3.5 A3.5 3.5 0 0 1 7 10.5 Z" fill="#f2c94c" /></svg>)
    case 'done':
      return (<svg {...common}><circle cx="7" cy="7" r="6" fill="#5b5bd6" /><path d="M4.3 7.2 6.2 9 9.8 5.2" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>)
    case 'canceled':
      return (<svg {...common}><circle cx="7" cy="7" r="6" fill="#5d6169" /><path d="M5 5l4 4M9 5l-4 4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></svg>)
  }
}

export function PriorityIcon({ priority, size = 14 }: { priority: Priority; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 14 14', 'aria-hidden': true }
  if (priority === 0) return (<svg {...common}><path d="M3 7h1.5M6.25 7h1.5M9.5 7H11" style={{ stroke: 'var(--color-faint)' }} strokeWidth="1.5" strokeLinecap="round" /></svg>)
  if (priority === 1) return (<svg {...common}><rect x="1" y="1" width="12" height="12" rx="3" fill="#eb5757" /><path d="M7 3.8v3.9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /><circle cx="7" cy="10" r="0.9" fill="#fff" /></svg>)
  const filled = priority === 2 ? 3 : priority === 3 ? 2 : 1
  return (
    <svg {...common}>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={2 + i * 3.5} y={9 - i * 3} width="2.5" height={3 + i * 3} rx="0.8" style={{ fill: i < filled ? 'var(--color-text)' : 'var(--color-border)' }} />
      ))}
    </svg>
  )
}
