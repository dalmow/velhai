import { describe, expect, it } from 'vitest'
import { getWinningLine, nextPlayer, type Square } from './game'

describe('getWinningLine', () => {
  it('returns the matching row for a winning board', () => {
    const board: Square[] = ['X', 'X', 'X', null, 'O', null, null, null, 'O']

    expect(getWinningLine(board)).toEqual([0, 1, 2])
  })

  it('returns undefined when the board has no winner', () => {
    const board: Square[] = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']

    expect(getWinningLine(board)).toBeUndefined()
  })
})

describe('nextPlayer', () => {
  it('alternates between X and O', () => {
    expect(nextPlayer('X')).toBe('O')
    expect(nextPlayer('O')).toBe('X')
  })
})
