import { useEffect, useRef } from 'react'
import { subscribeToRoom, type OnlineRoom } from '../../../lib/online-game'

type UseRoomSubscriptionOptions = {
  roomId?: string
  userId?: string | null
  onRoomChange: (room: OnlineRoom) => void
  onOpponentLeave: () => void
}

export function useRoomSubscription({ roomId, userId, onRoomChange, onOpponentLeave }: UseRoomSubscriptionOptions) {
  const callbacks = useRef({ onRoomChange, onOpponentLeave })
  callbacks.current = { onRoomChange, onOpponentLeave }

  useEffect(() => {
    if (!roomId || !userId) return
    let isActive = true

    const unsubscribe = subscribeToRoom(
      roomId,
      userId,
      (room) => { if (isActive) callbacks.current.onRoomChange(room) },
      () => { if (isActive) callbacks.current.onOpponentLeave() },
    )

    return () => {
      isActive = false
      unsubscribe()
    }
  }, [roomId, userId])
}
