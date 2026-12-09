import { useCallback, useEffect, useRef, useState } from 'react'
import { hashForIssue, issueIdFromHash } from './route'

// Keeps "which issue is open" in the address bar, so a link opens that issue,
// reload keeps it open, and the browser Back/Forward buttons close and reopen the panel.
export function useIssueRoute(): [string | null, (id: string | null, opts?: { replace?: boolean }) => void] {
  const [openId, setOpenIdState] = useState<string | null>(() => issueIdFromHash(window.location.hash))
  const current = useRef(openId)

  useEffect(() => {
    // Back/Forward, or a hash typed into the address bar.
    const sync = () => {
      current.current = issueIdFromHash(window.location.hash)
      setOpenIdState(current.current)
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const setOpenId = useCallback((id: string | null, opts: { replace?: boolean } = {}) => {
    const prev = current.current
    if (prev === id) return
    current.current = id
    setOpenIdState(id)
    const url = window.location.pathname + window.location.search + hashForIssue(id)
    // Moving between issues (J/K) replaces the entry so Back doesn't step through every one;
    // opening or closing the panel adds an entry so Back undoes it.
    if (opts.replace || (prev && id)) window.history.replaceState(null, '', url)
    else window.history.pushState(null, '', url)
  }, [])

  return [openId, setOpenId]
}
