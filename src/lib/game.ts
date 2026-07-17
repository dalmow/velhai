export type Player = 'X' | 'O'
export type Square = Player | null

export const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export function getWinningLine(board: Square[]) {
  return winningLines.find(([first, second, third]) => {
    return board[first] && board[first] === board[second] && board[first] === board[third]
  })
}

export function nextPlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X'
}
