// Each open issue has its own address, e.g. .../orbit/#/issue/ORB-4.
// A hash route needs no server setup, so it works on GitHub Pages and survives a reload.

const ISSUE_HASH = /^#\/issue\/(orb-\d+)\/?$/i

// '#/issue/ORB-4' -> 'ORB-4'. Anything else (empty, other paths, bad ids) -> null.
export function issueIdFromHash(hash: string): string | null {
  let decoded: string
  try {
    decoded = decodeURIComponent(hash)
  } catch {
    return null // malformed %-escape in a hand-typed link: treat as no issue rather than crash
  }
  const m = ISSUE_HASH.exec(decoded)
  return m ? m[1].toUpperCase() : null
}

// 'ORB-4' -> '#/issue/ORB-4'; null -> '' (no hash, i.e. no issue open).
export function hashForIssue(id: string | null): string {
  return id ? `#/issue/${id}` : ''
}

// Full shareable link for an issue, based on wherever the app is hosted.
export function issueLink(id: string, location: { origin: string; pathname: string }): string {
  return location.origin + location.pathname + hashForIssue(id)
}
