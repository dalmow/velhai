import type { Player, Square } from '../../lib/game'

export type ScoreboardPlayer = {
  symbol: Player
  name: string
  placeholder: string
  score: number
  isNameEditable: boolean
}

export type ScoreboardProps = {
  players: readonly ScoreboardPlayer[]
  playerNameLabel: (player: Player) => string
  onPlayerNameChange: (player: Player, name: string) => void
}

export type GameBoardSquare = {
  index: number
  value: Square
  label: string
  isWinning: boolean
  isPending: boolean
  isDisabled: boolean
}

export type GameBoardProps = {
  label: string
  squares: readonly GameBoardSquare[]
  onSquareActivate: (index: number) => void
}

export type TurnStatusProps = {
  token: Player | '—'
  message: string
  timer?: string
  winner?: Player | null
}
