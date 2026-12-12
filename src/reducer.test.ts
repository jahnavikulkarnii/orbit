import { describe, expect, it } from 'vitest'
import { cleanAssignee, cleanLabels, parseSaved, reducer, type State } from './reducer'
import { SEED_ISSUES } from './seed'

// A fresh starting state for every test: the 8 demo issues, no undo history.
function start(): State {
  return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1, past: [], future: [] }
}

describe('issue store', () => {
  it('creates an issue with the next ID at the top of the list', () => {
    const s = reducer(start(), { type: 'create', title: '  Write tests  ', description: '', status: 'todo', priority: 2 })
    expect(s.issues).toHaveLength(9)
    expect(s.issues[0].id).toBe('ORB-9')
    expect(s.issues[0].title).toBe('Write tests') // extra spaces trimmed
    expect(s.nextNumber).toBe(10)
  })

  it('updates only the issue that was changed', () => {
    const s = reducer(start(), { type: 'update', id: 'ORB-5', changes: { status: 'done' } })
    expect(s.issues.find((i) => i.id === 'ORB-5')?.status).toBe('done')
    expect(s.issues.find((i) => i.id === 'ORB-6')?.status).toBe('todo')
  })

  it('deletes an issue', () => {
    const s = reducer(start(), { type: 'delete', id: 'ORB-1' })
    expect(s.issues.some((i) => i.id === 'ORB-1')).toBe(false)
    expect(s.issues).toHaveLength(7)
  })

  it('undo restores the state before the last change', () => {
    const deleted = reducer(start(), { type: 'delete', id: 'ORB-1' })
    const undone = reducer(deleted, { type: 'undo' })
    expect(undone.issues).toHaveLength(8)
    expect(undone.past).toHaveLength(0)
  })

  it('undo with no history changes nothing', () => {
    const s = start()
    expect(reducer(s, { type: 'undo' })).toBe(s)
  })

  it('keeps at most 50 undo steps', () => {
    let s = start()
    for (let n = 0; n < 60; n++) s = reducer(s, { type: 'update', id: 'ORB-3', changes: { priority: n % 2 === 0 ? 1 : 2 } })
    expect(s.past).toHaveLength(50)
  })

  it('reset brings back the demo issues and can be undone', () => {
    const empty = reducer(start(), { type: 'delete', id: 'ORB-1' })
    const reset = reducer(empty, { type: 'reset' })
    expect(reset.issues).toHaveLength(8)
    expect(reducer(reset, { type: 'undo' }).issues).toHaveLength(7)
  })

  it('a new issue keeps the status and priority it was created with', () => {
    const s = reducer(start(), { type: 'create', title: 'My test', description: '', status: 'backlog', priority: 1 })
    expect(s.issues[0].status).toBe('backlog')
    expect(s.issues[0].priority).toBe(1)
  })

  it('redo brings back what undo removed', () => {
    const deleted = reducer(start(), { type: 'delete', id: 'ORB-1' })
    const undone = reducer(deleted, { type: 'undo' })
    const redone = reducer(undone, { type: 'redo' })
    expect(redone.issues).toHaveLength(7)
    expect(redone.issues.some((i) => i.id === 'ORB-1')).toBe(false)
    expect(redone.future).toHaveLength(0)
    expect(redone.past).toHaveLength(1)
  })

  it('a new change after undo clears the redo history', () => {
    const undone = reducer(reducer(start(), { type: 'delete', id: 'ORB-1' }), { type: 'undo' })
    expect(undone.future).toHaveLength(1)
    const changed = reducer(undone, { type: 'update', id: 'ORB-2', changes: { priority: 1 } })
    expect(changed.future).toHaveLength(0)
    expect(reducer(changed, { type: 'redo' })).toBe(changed)
  })

  it('several undos can be redone in order', () => {
    let s = reducer(start(), { type: 'delete', id: 'ORB-1' })
    s = reducer(s, { type: 'delete', id: 'ORB-2' })
    s = reducer(reducer(s, { type: 'undo' }), { type: 'undo' })
    expect(s.issues).toHaveLength(8)
    s = reducer(s, { type: 'redo' })
    expect(s.issues.some((i) => i.id === 'ORB-1')).toBe(false)
    expect(s.issues.some((i) => i.id === 'ORB-2')).toBe(true)
    s = reducer(s, { type: 'redo' })
    expect(s.issues).toHaveLength(6)
  })
})

describe('edge cases', () => {
  it('ignores a new issue with an empty title', () => {
    const s = start()
    expect(reducer(s, { type: 'create', title: '   ', description: '', status: 'todo', priority: 0 })).toBe(s)
  })

  it('updating or deleting an unknown issue changes nothing and adds no undo step', () => {
    const s = start()
    expect(reducer(s, { type: 'update', id: 'ORB-999', changes: { title: 'x' } })).toBe(s)
    expect(reducer(s, { type: 'delete', id: 'ORB-999' })).toBe(s)
  })

  it('setting a field to the value it already has adds no undo step', () => {
    const s = start()
    const first = s.issues[0]
    expect(reducer(s, { type: 'update', id: first.id, changes: { status: first.status } })).toBe(s)
  })
})

describe('loading saved data', () => {
  const good = { id: 'ORB-3', title: 'A', description: '', status: 'todo', priority: 2, labels: ['bug'], assignee: 'mi', createdAt: 1, updatedAt: 1 }

  it('returns null for empty or broken JSON, so the app falls back to demo data', () => {
    expect(parseSaved(null)).toBeNull()
    expect(parseSaved('{not json')).toBeNull()
    expect(parseSaved('"hello"')).toBeNull()
    expect(parseSaved('{"issues":"nope"}')).toBeNull()
  })

  it('drops invalid issues but keeps the valid ones', () => {
    const raw = JSON.stringify({ issues: [good, { id: 'ORB-4', title: 5 }, { ...good, id: 'x', status: 'weird' }], nextNumber: 9 })
    expect(parseSaved(raw)).toEqual({ issues: [good], nextNumber: 9 })
  })

  it('keeps only the first copy of a duplicated id', () => {
    const raw = JSON.stringify({ issues: [good, { ...good, title: 'B' }], nextNumber: 4 })
    expect(parseSaved(raw)?.issues).toEqual([good])
  })

  it('raises nextNumber past the highest id so new issues never reuse one', () => {
    const raw = JSON.stringify({ issues: [{ ...good, id: 'ORB-12' }], nextNumber: 2 })
    expect(parseSaved(raw)?.nextNumber).toBe(13)
    expect(parseSaved(JSON.stringify({ issues: [] }))?.nextNumber).toBe(1)
  })
})

describe('labels', () => {
  it('a new issue keeps its labels, once each and in the fixed order', () => {
    const s = reducer(start(), { type: 'create', title: 'T', description: '', status: 'todo', priority: 0, labels: ['docs', 'bug', 'docs'] })
    expect(s.issues[0].labels).toEqual(['bug', 'docs'])
  })

  it('a new issue without labels gets an empty list', () => {
    const s = reducer(start(), { type: 'create', title: 'T', description: '', status: 'todo', priority: 0 })
    expect(s.issues[0].labels).toEqual([])
  })

  it('changing labels saves them and can be undone', () => {
    const s = reducer(start(), { type: 'update', id: 'ORB-5', changes: { labels: ['bug', 'feature'] } })
    expect(s.issues.find((i) => i.id === 'ORB-5')?.labels).toEqual(['bug', 'feature'])
    expect(reducer(s, { type: 'undo' }).issues.find((i) => i.id === 'ORB-5')?.labels).toEqual(['feature'])
  })

  it('setting the same labels in a different order adds no undo step', () => {
    const s = reducer(start(), { type: 'update', id: 'ORB-7', changes: { labels: ['design', 'improvement'] } })
    expect(s.past).toHaveLength(1)
    expect(reducer(s, { type: 'update', id: 'ORB-7', changes: { labels: ['improvement', 'design'] } })).toBe(s)
  })

  it('cleanLabels drops unknown values and non-lists', () => {
    expect(cleanLabels(['bug', 'nope', 3, 'design'])).toEqual(['bug', 'design'])
    expect(cleanLabels('bug')).toEqual([])
    expect(cleanLabels(undefined)).toEqual([])
  })

  it('issues saved before labels existed load with no labels', () => {
    const old = { id: 'ORB-1', title: 'Old', description: '', status: 'todo', priority: 0, createdAt: 1, updatedAt: 1 }
    expect(parseSaved(JSON.stringify({ issues: [old], nextNumber: 2 }))?.issues[0].labels).toEqual([])
  })
})

describe('assignees', () => {
  it('a new issue can be assigned when created', () => {
    const s = reducer(start(), { type: 'create', title: 'T', description: '', status: 'todo', priority: 0, assignee: 'rd' })
    expect(s.issues[0].assignee).toBe('rd')
  })

  it('a new issue without an assignee is unassigned', () => {
    const s = reducer(start(), { type: 'create', title: 'T', description: '', status: 'todo', priority: 0 })
    expect(s.issues[0].assignee).toBeNull()
  })

  it('reassigning saves, can be undone, and unassigning works', () => {
    const s = reducer(start(), { type: 'update', id: 'ORB-3', changes: { assignee: 'rd' } })
    expect(s.issues.find((i) => i.id === 'ORB-3')?.assignee).toBe('rd')
    expect(reducer(s, { type: 'undo' }).issues.find((i) => i.id === 'ORB-3')?.assignee).toBe('am')
    expect(reducer(s, { type: 'update', id: 'ORB-3', changes: { assignee: null } }).issues.find((i) => i.id === 'ORB-3')?.assignee).toBeNull()
  })

  it('assigning the same person again adds no undo step', () => {
    const s = start()
    expect(reducer(s, { type: 'update', id: 'ORB-3', changes: { assignee: 'am' } })).toBe(s)
  })

  it('an unknown person becomes unassigned', () => {
    expect(cleanAssignee('zz')).toBeNull()
    expect(cleanAssignee(undefined)).toBeNull()
    expect(cleanAssignee('jk')).toBe('jk')
  })

  it('issues saved before assignees existed load as unassigned', () => {
    const old = { id: 'ORB-1', title: 'Old', description: '', status: 'todo', priority: 0, labels: [], createdAt: 1, updatedAt: 1 }
    expect(parseSaved(JSON.stringify({ issues: [old], nextNumber: 2 }))?.issues[0].assignee).toBeNull()
  })
})
