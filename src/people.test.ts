import { describe, expect, it } from 'vitest'
import { avatarTone, initials, memberById } from './people'
import { MEMBERS } from './types'

describe('avatars', () => {
  it('uses first and last initials for full names', () => {
    expect(initials('Meera Iyer')).toBe('MI')
    expect(initials('Jahnavi Suraj Kulkarni')).toBe('JK')
  })

  it('uses two letters for a single name', () => {
    expect(initials('Rohan')).toBe('RO')
  })

  it('ignores extra spaces and letter case', () => {
    expect(initials('  ada   lovelace ')).toBe('AL')
  })

  it('shows ? when there is no name', () => {
    expect(initials('')).toBe('?')
    expect(initials('   ')).toBe('?')
  })

  it('gives the same person the same colour every time, from 1 to 5', () => {
    expect(avatarTone('mi')).toBe(avatarTone('mi'))
    for (const id of ['jk', 'am', 'mi', 'rd', 'x', '']) {
      expect(avatarTone(id)).toBeGreaterThanOrEqual(1)
      expect(avatarTone(id)).toBeLessThanOrEqual(5)
    }
  })

  it('no two team members share a colour', () => {
    const tones = MEMBERS.map((m) => avatarTone(m.id))
    expect(new Set(tones).size).toBe(MEMBERS.length)
  })

  it('finds team members by id', () => {
    expect(memberById('am')?.name).toBe('Aarav Mehta')
    expect(memberById(null)).toBeNull()
    expect(memberById('nobody')).toBeNull()
  })
})
