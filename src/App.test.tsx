import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OnlineRoom } from './lib/online-game'

const onlineGameMocks = vi.hoisted(() => ({
  closeOnlineRoom: vi.fn(),
  confirmOnlineRound: vi.fn(),
  createOnlineRoom: vi.fn(),
  expireOnlineTurn: vi.fn(),
  getOnlineUserId: vi.fn(),
  joinOnlineRoom: vi.fn(),
  playOnlineSquare: vi.fn(),
  subscribeToRoom: vi.fn(),
}))

vi.mock('./lib/online-game', () => ({
  ...onlineGameMocks,
  isOnlineConfigured: true,
  roomInviteUrl: (inviteCode: string) => `http://localhost/room/${inviteCode}`,
}))

import App from './App'

const activeRoom: OnlineRoom = {
  id: 'room-1',
  invite_code: 'invite-1',
  status: 'active',
  board: Array(9).fill(null),
  current_symbol: 'X',
  scores: { X: 0, O: 0 },
  x_name: 'Bia',
  o_name: 'Ana',
  x_player_id: 'user-1',
  o_player_id: 'user-2',
  winner_symbol: null,
  end_reason: null,
  turn_started_at: new Date().toISOString(),
  x_ready: false,
  o_ready: false,
}

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
    window.localStorage.clear()
    vi.clearAllMocks()
    onlineGameMocks.closeOnlineRoom.mockResolvedValue(activeRoom)
    onlineGameMocks.getOnlineUserId.mockResolvedValue('user-1')
    onlineGameMocks.subscribeToRoom.mockReturnValue(vi.fn())
  })

  it('renders the initial mode selection screen', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Joguem juntos.' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Jogar localmente' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Jogar online' })).toBeTruthy()
  })

  it('restores persisted language and theme preferences', () => {
    window.localStorage.setItem('tic-tac-toe-language', 'en')
    window.localStorage.setItem('tic-tac-toe-theme', 'dark')

    render(<App />)

    expect(screen.getByRole('heading', { name: 'Play together.' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('persists changes to language and theme', () => {
    render(<App />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Idioma' }), { target: { value: 'es' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar al tema oscuro' }))

    expect(screen.getByRole('heading', { name: 'Jueguen juntos.' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('es')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem('tic-tac-toe-language')).toBe('es')
    expect(window.localStorage.getItem('tic-tac-toe-theme')).toBe('dark')
  })

  it('preserves local wins, draws, and reset actions', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Jogar localmente' }))
    expect(screen.getByRole('grid', { name: 'Tabuleiro de jogo da velha' })).toBeTruthy()
    expect(screen.getAllByRole('gridcell')).toHaveLength(9)
    expect(screen.getByRole('gridcell', { name: 'Casa 1: vazia' })).toBeTruthy()
    for (const square of [0, 3, 1, 4, 2]) fireEvent.click(screen.getByRole('gridcell', { name: `Casa ${square + 1}: vazia` }))

    expect(screen.getByText('Jogador X venceu esta rodada!')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Nova rodada' }))
    for (const square of [0, 1, 2, 4, 3, 5, 7, 6, 8]) fireEvent.click(screen.getByRole('gridcell', { name: `Casa ${square + 1}: vazia` }))

    expect(screen.getByText('Deu velha!')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Zerar placar' }))
    expect(screen.getByRole('gridcell', { name: 'Casa 1: vazia' })).toBeTruthy()
  })

  it('preserves online room creation, joining, waiting, and move requests', async () => {
    let onSubscribedRoomChange: ((room: typeof activeRoom) => void) | undefined
    onlineGameMocks.subscribeToRoom.mockImplementation((_roomId, _userId, onRoomChange) => {
      onSubscribedRoomChange = onRoomChange
      return vi.fn()
    })
    onlineGameMocks.createOnlineRoom.mockResolvedValue(activeRoom)
    onlineGameMocks.playOnlineSquare.mockResolvedValue({ ...activeRoom, board: ['X', ...Array(8).fill(null)], current_symbol: 'O' })
    const { unmount } = render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Jogar online' }))
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Bia' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Criar sala' }).closest('form')!)

    await waitFor(() => expect(onlineGameMocks.createOnlineRoom).toHaveBeenCalledWith('Bia'))
    await waitFor(() => expect(onlineGameMocks.subscribeToRoom).toHaveBeenCalled())
    act(() => onSubscribedRoomChange!({ ...activeRoom, current_symbol: 'O' }))
    expect(screen.getByText('Vez de Ana')).toBeTruthy()
    act(() => onSubscribedRoomChange!(activeRoom))
    fireEvent.click(screen.getByRole('gridcell', { name: 'Casa 1: vazia' }))
    await waitFor(() => expect(onlineGameMocks.playOnlineSquare).toHaveBeenCalledWith('room-1', 0))
    fireEvent.click(screen.getByRole('button', { name: 'Sair da sala' }))
    await waitFor(() => expect(onlineGameMocks.closeOnlineRoom).toHaveBeenCalledWith('room-1'))

    unmount()
    window.history.replaceState({}, '', '/room/invite-1')
    onlineGameMocks.joinOnlineRoom.mockResolvedValue({ ...activeRoom, status: 'waiting' as const, o_player_id: null })
    render(<App />)
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Ana' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Entrar em uma sala' }).closest('form')!)

    await waitFor(() => expect(onlineGameMocks.joinOnlineRoom).toHaveBeenCalledWith('invite-1', 'Ana'))
    expect(screen.getByText('Aguardando o outro jogador entrar.')).toBeTruthy()
  })

  it('preserves online rematch call arguments', async () => {
    const finishedRoom: OnlineRoom = { ...activeRoom, status: 'finished', end_reason: 'win', winner_symbol: 'X' }
    onlineGameMocks.createOnlineRoom.mockResolvedValue(finishedRoom)
    onlineGameMocks.confirmOnlineRound.mockResolvedValue(activeRoom)
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Jogar online' }))
    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Bia' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Criar sala' }).closest('form')!)

    await waitFor(() => expect(onlineGameMocks.createOnlineRoom).toHaveBeenCalledWith('Bia'))
    fireEvent.click(screen.getByRole('button', { name: 'Nova rodada' }))
    await waitFor(() => expect(onlineGameMocks.confirmOnlineRound).toHaveBeenCalledWith('room-1'))
  })
})
