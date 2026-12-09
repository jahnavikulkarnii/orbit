import { describe, expect, it } from 'vitest'
import { hashForIssue, issueIdFromHash, issueLink } from './route'

describe('issue links', () => {
  it('reads the issue id from the address', () => {
    expect(issueIdFromHash('#/issue/ORB-4')).toBe('ORB-4')
    expect(issueIdFromHash('#/issue/ORB-12/')).toBe('ORB-12')
  })

  it('accepts any letter case and normalises it', () => {
    expect(issueIdFromHash('#/issue/orb-7')).toBe('ORB-7')
  })

  it('ignores addresses that are not an issue link', () => {
    for (const hash of ['', '#', '#/', '#/issue/', '#/issue/ORB-', '#/issue/ABC-1', '#/board', '#/issue/ORB-4/extra']) {
      expect(issueIdFromHash(hash)).toBeNull()
    }
  })

  it('handles encoded addresses', () => {
    expect(issueIdFromHash('#%2Fissue%2FORB-3')).toBe('ORB-3')
  })

  it('does not crash on a malformed link', () => {
    expect(issueIdFromHash('#/issue/%E0%A4%A')).toBeNull()
  })

  it('builds the hash and the full link', () => {
    expect(hashForIssue('ORB-4')).toBe('#/issue/ORB-4')
    expect(hashForIssue(null)).toBe('')
    expect(issueLink('ORB-4', { origin: 'https://jahnavikulkarnii.github.io', pathname: '/orbit/' }))
      .toBe('https://jahnavikulkarnii.github.io/orbit/#/issue/ORB-4')
  })

  it('round-trips: id -> hash -> id', () => {
    expect(issueIdFromHash(hashForIssue('ORB-99'))).toBe('ORB-99')
  })
})
