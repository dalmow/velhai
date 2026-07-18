import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { OnlineRoom } from '../../../lib/online-game'

const onlineGameMocks = vi.hoisted(() => ({ subscribeToRoom: vi.fn() }))

vi.mock('../../../lib/online-game', () => onlineGameMocks)

import { useRoomSubscription } from './useRoomSubscription'

const room = { id: 'room-1' } as OnlineRoom

describe('useRoomSubscription', () => {
  it('forwards room events and cleans up the active subscription', () => {
    const cleanup = vi.fn()
    const onRoomChange = vi.fn()
    const onOpponentLeave = vi.fn()
    let roomChange: ((value: OnlineRoom) => void) | undefined
    let opponentLeave: (() => void) | undefined
    onlineGameMocks.subscribeToRoom.mockImplementation((_roomId, _userId, onChange, onLeave) => {
      roomChange = onChange
      opponentLeave = onLeave
      return cleanup
    })

    const { unmount } = renderHook(() => useRoomSubscription({ roomId: 'room-1', userId: 'user-1', onRoomChange, onOpponentLeave }))

    expect(onlineGameMocks.subscribeToRoom).toHaveBeenCalledWith('room-1', 'user-1', expect.any(Function), expect.any(Function))
    act(() => roomChange!(room))
    act(() => opponentLeave!())
    expect(onRoomChange).toHaveBeenCalledWith(room)
    expect(onOpponentLeave).toHaveBeenCalledOnce()

    unmount()
    expect(cleanup).toHaveBeenCalledOnce()
  })

  it('ignores callbacks from subscriptions replaced after room or user changes', () => {
    const cleanups = [vi.fn(), vi.fn(), vi.fn()]
    const roomChanges: Array<(value: OnlineRoom) => void> = []
    const opponentLeaves: Array<() => void> = []
    const onRoomChange = vi.fn()
    const onOpponentLeave = vi.fn()
    onlineGameMocks.subscribeToRoom.mockImplementation((_roomId, _userId, onChange, onLeave) => {
      roomChanges.push(onChange)
      opponentLeaves.push(onLeave)
      return cleanups[roomChanges.length - 1]
    })

    const { rerender } = renderHook(
      ({ roomId, userId }) => useRoomSubscription({ roomId, userId, onRoomChange, onOpponentLeave }),
      { initialProps: { roomId: 'room-1', userId: 'user-1' } },
    )

    rerender({ roomId: 'room-2', userId: 'user-1' })
    rerender({ roomId: 'room-2', userId: 'user-2' })

    expect(cleanups[0]).toHaveBeenCalledOnce()
    expect(cleanups[1]).toHaveBeenCalledOnce()
    act(() => roomChanges[0](room))
    act(() => opponentLeaves[1]())
    expect(onRoomChange).not.toHaveBeenCalled()
    expect(onOpponentLeave).not.toHaveBeenCalled()

    act(() => roomChanges[2](room))
    act(() => opponentLeaves[2]())
    expect(onRoomChange).toHaveBeenCalledWith(room)
    expect(onOpponentLeave).toHaveBeenCalledOnce()
  })
})
