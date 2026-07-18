import { createClient, type RealtimeChannel } from '@supabase/supabase-js'
import type { Player, Square } from './game'
import { logError, logInfo } from './logger'

export type RoomStatus = 'waiting' | 'active' | 'finished' | 'closed'
export type EndReason = 'win' | 'draw' | 'timeout' | 'disconnected' | null

export type OnlineRoom = {
  id: string
  invite_code: string
  status: RoomStatus
  board: Square[]
  current_symbol: Player
  scores: Record<Player, number>
  x_name: string | null
  o_name: string | null
  x_player_id: string | null
  o_player_id: string | null
  winner_symbol: Player | null
  end_reason: EndReason
  turn_started_at: string
  x_ready: boolean
  o_ready: boolean
}

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isOnlineConfigured = Boolean(url && anonKey)
const supabase = isOnlineConfigured ? createClient(url, anonKey) : null

logInfo('supabase.configuration.checked', {
  hasAnonKey: Boolean(anonKey),
  hasUrl: Boolean(url),
  isOnlineConfigured,
})

function client() {
  if (!supabase) throw new Error('online-not-configured')
  return supabase
}

async function currentUserId() {
  const api = client()
  logInfo('supabase.auth.session.requested')
  const { data: sessionData, error: sessionError } = await api.auth.getSession()
  if (sessionError) {
    logError('supabase.auth.session.failed', sessionError)
    throw sessionError
  }
  if (sessionData.session?.user) {
    logInfo('supabase.auth.session.reused')
    return sessionData.session.user.id
  }

  logInfo('supabase.auth.anonymous.requested')
  const { data, error } = await api.auth.signInAnonymously()
  if (error || !data.user) {
    const authError = error ?? new Error('anonymous-sign-in-failed')
    logError('supabase.auth.anonymous.failed', authError)
    throw authError
  }
  logInfo('supabase.auth.anonymous.succeeded')
  return data.user.id
}

async function callRoomRpc(name: string, args: Record<string, unknown>) {
  const startedAt = performance.now()
  logInfo('supabase.rpc.requested', { rpc: name })
  try {
    await currentUserId()
    const { data, error } = await client().rpc(name, args)
    if (error) throw error
    logInfo('supabase.rpc.succeeded', { durationMs: Math.round(performance.now() - startedAt), rpc: name })
    return data as OnlineRoom
  } catch (error) {
    logError('supabase.rpc.failed', error, { durationMs: Math.round(performance.now() - startedAt), rpc: name })
    throw error
  }
}

export async function createOnlineRoom(name: string) {
  return callRoomRpc('create_room', { p_name: name.trim() })
}

export async function joinOnlineRoom(inviteCode: string, name: string) {
  return callRoomRpc('join_room', { p_invite_code: inviteCode, p_name: name.trim() })
}

export async function playOnlineSquare(roomId: string, square: number) {
  return callRoomRpc('play_move', { p_room_id: roomId, p_square: square })
}

export async function confirmOnlineRound(roomId: string) {
  return callRoomRpc('confirm_new_round', { p_room_id: roomId })
}

export async function expireOnlineTurn(roomId: string) {
  return callRoomRpc('expire_turn', { p_room_id: roomId })
}

export async function closeOnlineRoom(roomId: string) {
  return callRoomRpc('close_room', { p_room_id: roomId })
}

export async function getOnlineUserId() {
  return currentUserId()
}

export function subscribeToRoom(
  roomId: string,
  userId: string,
  onRoomChange: (room: OnlineRoom) => void,
  onOpponentLeave: () => void,
) {
  logInfo('supabase.realtime.subscribe.requested', { roomId })
  const channel = client()
    .channel(`room:${roomId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, (payload) => {
      if (payload.new && Object.keys(payload.new).length) {
        logInfo('supabase.realtime.room.changed', { roomId })
        onRoomChange(payload.new as OnlineRoom)
      }
    })
    .on('presence', { event: 'leave' }, ({ key }) => {
      if (key !== userId) {
        logInfo('supabase.realtime.opponent.left', { roomId })
        onOpponentLeave()
      }
    })
    .subscribe((status) => {
      logInfo('supabase.realtime.subscribe.status', { roomId, status })
      if (status === 'SUBSCRIBED') {
        void channel.track({ userId }).catch((error: unknown) => logError('supabase.realtime.presence.failed', error, { roomId }))
      }
    })

  return () => {
    logInfo('supabase.realtime.unsubscribe.requested', { roomId })
    void client().removeChannel(channel)
  }
}

export function roomInviteUrl(inviteCode: string) {
  return `${window.location.origin}/room/${inviteCode}`
}

export function isRealtimeChannel(value: unknown): value is RealtimeChannel {
  return Boolean(value)
}
