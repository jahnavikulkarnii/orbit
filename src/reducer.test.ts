import { describe, expect, it } from 'vitest'
import { reducer, type State } from './reducer'
import { SEED_ISSUES } from './seed'

// A fresh starting state for every test: the 8 demo issues, no undo history.
function start(): State {
  return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1, past: [] }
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
})
