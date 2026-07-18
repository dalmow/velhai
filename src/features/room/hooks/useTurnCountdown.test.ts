import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { OnlineRoom } from '../../../lib/online-game'

const onlineGameMocks = vi.hoisted(() => ({ expireOnlineTurn: vi.fn() }))

vi.mock('../../../lib/online-game', () => onlineGameMocks)

import { useTurnCountdown } from './useTurnCountdown'

describe('useTurnCountdown', () => {
  afterEach(() => vi.useRealTimers())

  it('updates remaining time and expires an active turn only once', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-18T12:00:00.000Z'))
    const onRoomChange = vi.fn()
    const updatedRoom = { id: 'room-1' } as OnlineRoom
    onlineGameMocks.expireOnlineTurn.mockResolvedValue(updatedRoom)

    const { result, unmount } = renderHook(() => useTurnCountdown({ roomId: 'room-1', roomStatus: 'active', turnStartedAt: '2026-07-18T12:00:00.000Z', onRoomChange }))
    expect(result.current).toBe(15)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000)
    })
    expect(result.current).toBe(10)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000)
    })
    expect(onlineGameMocks.expireOnlineTurn).toHaveBeenCalledTimes(1)
    expect(onlineGameMocks.expireOnlineTurn).toHaveBeenCalledWith('room-1')
    expect(onRoomChange).toHaveBeenCalledWith(updatedRoom)

    unmount()
  })
})
