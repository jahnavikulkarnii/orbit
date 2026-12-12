import { avatarTone, initials, memberById } from '../people'

// Written out in full so Tailwind can find the class names; colours are tokens in index.css.
const TONE = ['', 'bg-avatar-1', 'bg-avatar-2', 'bg-avatar-3', 'bg-avatar-4', 'bg-avatar-5']

// Round avatar with the person's initials, or a dashed empty circle when unassigned.
// The name is in the label and tooltip, so it is never shown by colour alone.
export function Avatar({ id, size = 20 }: { id: string | null; size?: number }) {
  const member = memberById(id)
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) }
  if (!member) {
    return <span role="img" aria-label="Unassigned" title="Unassigned" style={style} className="inline-block shrink-0 rounded-full border border-dashed border-faint" />
  }
  return (
    <span
      role="img"
      aria-label={`Assigned to ${member.name}`}
      title={member.name}
      style={style}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold leading-none text-white ${TONE[avatarTone(member.id)]}`}
    >
      {initials(member.name)}
    </span>
  )
}
