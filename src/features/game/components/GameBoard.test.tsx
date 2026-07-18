import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import GameActions from './GameActions'
import GameBoard from './GameBoard'
import Scoreboard from './Scoreboard'
import TurnStatus from './TurnStatus'

describe('game presentation', () => {
  it('renders accessible squares and forwards an available move', () => {
    const onSquareActivate = vi.fn()
    render(<GameBoard label="Tabuleiro" onSquareActivate={onSquareActivate} squares={[{ index: 0, value: null, label: 'Casa 1: vazia', isWinning: false, isPending: false, isDisabled: false }]} />)

    fireEvent.click(screen.getByRole('gridcell', { name: 'Casa 1: vazia' }))

    expect(onSquareActivate).toHaveBeenCalledWith(0)
  })

  it('preserves score editing, status timer, and action callbacks', () => {
    const onPlayerNameChange = vi.fn()
    const onPrimaryAction = vi.fn()
    const onSecondaryAction = vi.fn()
    render(<><Scoreboard players={[{ symbol: 'X', name: '', placeholder: 'Jogador X', score: 2, isNameEditable: true }, { symbol: 'O', name: 'Ana', placeholder: 'Jogador O', score: 1, isNameEditable: true }]} playerNameLabel={(player) => `Nome de ${player}`} onPlayerNameChange={onPlayerNameChange} /><TurnStatus token="X" message="Vez de X" timer="15s" /><GameActions secondaryLabel="Zerar placar" primaryLabel="Nova rodada" onSecondaryAction={onSecondaryAction} onPrimaryAction={onPrimaryAction} /></>)

    fireEvent.change(screen.getByLabelText('Nome de X'), { target: { value: 'Bia' } })
    fireEvent.click(screen.getByRole('button', { name: 'Zerar placar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Nova rodada' }))

    expect(onPlayerNameChange).toHaveBeenCalledWith('X', 'Bia')
    expect(screen.getByText('Vez de X')).toBeTruthy()
    expect(screen.getByText('15s')).toBeTruthy()
    expect(onSecondaryAction).toHaveBeenCalledOnce()
    expect(onPrimaryAction).toHaveBeenCalledOnce()
  })
})
