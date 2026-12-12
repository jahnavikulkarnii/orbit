import { describe, expect, it } from 'vitest'
import { sortIssues, toSortKey } from './sort'
import type { Issue, Priority } from './types'

function issue(n: number, over: Partial<Issue> = {}): Issue {
  return { id: `ORB-${n}`, title: `Issue ${n}`, description: '', status: 'todo', priority: 0, labels: [], assignee: null, createdAt: n, updatedAt: n, ...over }
}
const ids = (list: Issue[]) => list.map((i) => i.id)

describe('sorting', () => {
  it('priority: urgent first, low after high/medium, no priority last', () => {
    const list = ([0, 4, 1, 3, 2] as Priority[]).map((p, n) => issue(n + 1, { priority: p }))
    expect(sortIssues(list, 'priority').map((i) => i.priority)).toEqual([1, 2, 3, 4, 0])
  })

  it('newest: most recently created first', () => {
    const list = [issue(1, { createdAt: 10 }), issue(2, { createdAt: 30 }), issue(3, { createdAt: 20 })]
    expect(ids(sortIssues(list, 'created'))).toEqual(['ORB-2', 'ORB-3', 'ORB-1'])
  })

  it('recently updated: last edited first', () => {
    const list = [issue(1, { updatedAt: 50 }), issue(2, { updatedAt: 5 }), issue(3, { updatedAt: 70 })]
    expect(ids(sortIssues(list, 'updated'))).toEqual(['ORB-3', 'ORB-1', 'ORB-2'])
  })

  it('title: A–Z, ignoring case, with numbers in natural order', () => {
    const list = [issue(1, { title: 'step 10' }), issue(2, { title: 'Beta' }), issue(3, { title: 'Step 2' }), issue(4, { title: 'alpha' })]
    expect(sortIssues(list, 'title').map((i) => i.title)).toEqual(['alpha', 'Beta', 'Step 2', 'step 10'])
  })

  it('ties keep a fixed order: higher issue number first', () => {
    const list = [issue(3), issue(12), issue(7)]
    expect(ids(sortIssues(list, 'priority'))).toEqual(['ORB-12', 'ORB-7', 'ORB-3'])
  })

  it('does not change the original array', () => {
    const list = [issue(1, { priority: 4 }), issue(2, { priority: 1 })]
    sortIssues(list, 'priority')
    expect(ids(list)).toEqual(['ORB-1', 'ORB-2'])
  })

  it('an unknown saved sort falls back to priority', () => {
    expect(toSortKey('updated')).toBe('updated')
    expect(toSortKey('random')).toBe('priority')
    expect(toSortKey(null)).toBe('priority')
  })
})
