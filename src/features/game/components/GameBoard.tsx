import type { GameBoardProps } from '../types'

function GameBoard({ label, squares, onSquareActivate }: GameBoardProps) {
  return (
    <div className="board" role="grid" aria-label={label}>
      {squares.map((square) => <button className={`square ${square.value ? `square-${square.value.toLowerCase()}` : ''} ${square.isWinning ? 'winning-square' : ''} ${square.isPending ? 'square-loading' : ''}`} key={square.index} type="button" role="gridcell" onClick={() => onSquareActivate(square.index)} disabled={square.isDisabled} aria-label={square.label}>{square.isPending ? <span className="square-spinner" aria-hidden="true" /> : square.value}</button>)}
    </div>
  )
}

export default GameBoard
