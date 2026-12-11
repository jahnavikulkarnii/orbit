import { describe, expect, it } from 'vitest'
import { trapTarget } from './focus'

describe('focus trap', () => {
  it('Tab on the last item wraps to the first', () => {
    expect(trapTarget(2, 3, false)).toBe(0)
  })

  it('Shift+Tab on the first item wraps to the last', () => {
    expect(trapTarget(0, 3, true)).toBe(2)
  })

  it('in the middle, Tab works normally', () => {
    expect(trapTarget(1, 3, false)).toBeNull()
    expect(trapTarget(1, 3, true)).toBeNull()
  })

  it('if focus has escaped the dialog, it is brought back in', () => {
    expect(trapTarget(-1, 3, false)).toBe(0)
    expect(trapTarget(-1, 3, true)).toBe(2)
  })

  it('a single item keeps focus on itself', () => {
    expect(trapTarget(0, 1, false)).toBe(0)
    expect(trapTarget(0, 1, true)).toBe(0)
  })

  it('does nothing when there is nothing to focus', () => {
    expect(trapTarget(-1, 0, false)).toBeNull()
  })
})
