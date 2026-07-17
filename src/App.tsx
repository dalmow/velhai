import { useEffect, useState } from 'react'
import './App.css'

type Player = 'X' | 'O'
type Square = Player | null
type Theme = 'light' | 'dark'
type Language = 'en' | 'pt-BR'

const translations = {
  en: {
    brand: 'Tic Tac Toe',
    localGame: 'Local two-player game',
    title: 'Make your move.',
    subtitle: 'First to align three marks wins the round.',
    playerX: 'Player X',
    playerO: 'Player O',
    playerName: 'Name for {player}',
    turn: "{player}'s turn",
    wins: '{player} wins this round!',
    draw: "It's a draw!",
    resetScore: 'Reset score',
    newRound: 'New round',
    passScreen: 'Pass the screen to your opponent after each move.',
    board: 'Tic tac toe board',
    squareFilled: 'Square {number}: {player}',
    squareEmpty: 'Square {number}: empty',
    switchTheme: 'Switch to {theme} theme',
    dark: 'Dark',
    light: 'Light',
    language: 'Language',
  },
  'pt-BR': {
    brand: 'Jogo da Velha',
    localGame: 'Jogo local para duas pessoas',
    title: 'Faça sua jogada.',
    subtitle: 'Quem alinhar três marcas primeiro vence a rodada.',
    playerX: 'Jogador X',
    playerO: 'Jogador O',
    playerName: 'Nome de {player}',
    turn: 'Vez de {player}',
    wins: '{player} venceu esta rodada!',
    draw: 'Deu velha!',
    resetScore: 'Zerar placar',
    newRound: 'Nova rodada',
    passScreen: 'Passe a tela para a outra pessoa após cada jogada.',
    board: 'Tabuleiro de jogo da velha',
    squareFilled: 'Casa {number}: {player}',
    squareEmpty: 'Casa {number}: vazia',
    switchTheme: 'Mudar para tema {theme}',
    dark: 'escuro',
    light: 'claro',
    language: 'Idioma',
  },
} as const

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function getWinningLine(board: Square[]) {
  return winningLines.find(([first, second, third]) => {
    return (
      board[first] &&
      board[first] === board[second] &&
      board[first] === board[third]
    )
  })
}

function App() {
  const [board, setBoard] = useState<Square[]>(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X')
  const [scores, setScores] = useState<Record<Player, number>>({ X: 0, O: 0 })
  const [playerNames, setPlayerNames] = useState<Record<Player, string>>({ X: '', O: '' })
  const [language, setLanguage] = useState<Language>(() => {
    return window.localStorage.getItem('tic-tac-toe-language') === 'pt-BR' ? 'pt-BR' : 'en'
  })
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = window.localStorage.getItem('tic-tac-toe-theme')
    return savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light'
  })

  const winningLine = getWinningLine(board)
  const winner = winningLine ? board[winningLine[0]] : null
  const isDraw = !winner && board.every(Boolean)
  const gameOver = Boolean(winner || isDraw)
  const t = translations[language]

  function format(message: string, values: Record<string, string | number>) {
    return Object.entries(values).reduce(
      (result, [key, value]) => result.replace(`{${key}}`, String(value)),
      message,
    )
  }

  function displayName(player: Player) {
    const name = playerNames[player].trim()
    return name || (player === 'X' ? t.playerX : t.playerO)
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('tic-tac-toe-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language
    window.localStorage.setItem('tic-tac-toe-language', language)
  }, [language])

  function playSquare(index: number) {
    if (board[index] || gameOver) return

    const nextBoard = [...board]
    nextBoard[index] = currentPlayer
    const nextWinningLine = getWinningLine(nextBoard)

    setBoard(nextBoard)

    if (nextWinningLine) {
      setScores((currentScores) => ({
        ...currentScores,
        [currentPlayer]: currentScores[currentPlayer] + 1,
      }))
      return
    }

    setCurrentPlayer((player) => (player === 'X' ? 'O' : 'X'))
  }

  function startNewRound() {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
  }

  function resetGame() {
    setScores({ X: 0, O: 0 })
    startNewRound()
  }

  const status = winner
    ? format(t.wins, { player: displayName(winner) })
    : isDraw
      ? t.draw
      : format(t.turn, { player: displayName(currentPlayer) })

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label={t.brand}>
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {t.brand}
        </a>
        <div className="header-controls">
          <label className="language-select">
            <span className="visually-hidden">{t.language}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              <option value="en">EN</option>
              <option value="pt-BR">PT-BR</option>
            </select>
          </label>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))}
            aria-label={format(t.switchTheme, { theme: theme === 'light' ? t.dark : t.light })}
          >
            <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            {theme === 'light' ? t.dark : t.light}
          </button>
        </div>
      </header>

      <section className="game-card" aria-labelledby="game-title">
        <div className="intro">
          <p className="eyebrow">{t.localGame}</p>
          <h1 id="game-title">{t.title}</h1>
          <p className="subtitle">{t.subtitle}</p>
        </div>

        <div className="scoreboard" aria-label="Scoreboard">
          <div className="score score-x">
            <label className="score-player" htmlFor="player-x-name">
              <span className="visually-hidden">{format(t.playerName, { player: t.playerX })}</span>
              <input
                id="player-x-name"
                value={playerNames.X}
                onChange={(event) => setPlayerNames((names) => ({ ...names, X: event.target.value }))}
                placeholder={t.playerX}
                maxLength={20}
              />
            </label>
            <strong>{scores.X}</strong>
            <span className="score-mark" aria-hidden="true">X</span>
          </div>
          <div className="score-divider" aria-hidden="true">–</div>
          <div className="score score-o">
            <label className="score-player" htmlFor="player-o-name">
              <span className="visually-hidden">{format(t.playerName, { player: t.playerO })}</span>
              <input
                id="player-o-name"
                value={playerNames.O}
                onChange={(event) => setPlayerNames((names) => ({ ...names, O: event.target.value }))}
                placeholder={t.playerO}
                maxLength={20}
              />
            </label>
            <strong>{scores.O}</strong>
            <span className="score-mark" aria-hidden="true">O</span>
          </div>
        </div>

        <div className={`turn-status ${winner ? `winner-${winner.toLowerCase()}` : ''}`} aria-live="polite">
          <span className={`turn-token ${winner ?? (isDraw ? '' : currentPlayer.toLowerCase())}`} aria-hidden="true">
            {winner ?? (isDraw ? '—' : currentPlayer)}
          </span>
          <span>{status}</span>
        </div>

        <div className="board" role="grid" aria-label={t.board}>
          {board.map((square, index) => {
            const isWinningSquare = winningLine?.includes(index)
            return (
              <button
                className={`square ${square ? `square-${square.toLowerCase()}` : ''} ${isWinningSquare ? 'winning-square' : ''}`}
                key={index}
                type="button"
                role="gridcell"
                onClick={() => playSquare(index)}
                disabled={Boolean(square) || gameOver}
                aria-label={
                  square
                    ? format(t.squareFilled, { number: index + 1, player: displayName(square) })
                    : format(t.squareEmpty, { number: index + 1 })
                }
              >
                {square}
              </button>
            )
          })}
        </div>

        <div className="actions">
          <button className="button secondary-button" type="button" onClick={resetGame}>
            {t.resetScore}
          </button>
          <button className="button primary-button" type="button" onClick={startNewRound}>
            {t.newRound}
          </button>
        </div>
      </section>

      <p className="footer-note">{t.passScreen}</p>
    </main>
  )
}

export default App
