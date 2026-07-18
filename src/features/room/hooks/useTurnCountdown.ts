import { useEffect, useRef, useState } from 'react'
import { expireOnlineTurn, type OnlineRoom, type RoomStatus } from '../../../lib/online-game'

type UseTurnCountdownOptions = {
  roomId?: string
  roomStatus?: RoomStatus
  turnStartedAt?: string
  onRoomChange: (room: OnlineRoom) => void
}

export function useTurnCountdown({ roomId, roomStatus, turnStartedAt, onRoomChange }: UseTurnCountdownOptions) {
  const [secondsLeft, setSecondsLeft] = useState(15)
  const expiredTurn = useRef('')
  const onRoomChangeRef = useRef(onRoomChange)
  onRoomChangeRef.current = onRoomChange

  useEffect(() => {
    if (!roomId || roomStatus !== 'active' || !turnStartedAt) return
    const timerKey = `${roomId}:${turnStartedAt}`
    expiredTurn.current = ''
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((new Date(turnStartedAt).getTime() + 15_000 - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining === 0 && expiredTurn.current !== timerKey) {
        expiredTurn.current = timerKey
        void expireOnlineTurn(roomId).then(onRoomChangeRef.current).catch(() => undefined)
      }
    }
    updateTimer()
    const interval = window.setInterval(updateTimer, 250)
    return () => window.clearInterval(interval)
  }, [roomId, roomStatus, turnStartedAt])

  return secondsLeft
}
