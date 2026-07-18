import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'
import { getWinningLine, nextPlayer, type Player, type Square } from './lib/game'
import {
  closeOnlineRoom,
  confirmOnlineRound,
  createOnlineRoom,
  expireOnlineTurn,
  getOnlineUserId,
  isOnlineConfigured,
  joinOnlineRoom,
  playOnlineSquare,
  roomInviteUrl,
  subscribeToRoom,
  type OnlineRoom,
} from './lib/online-game'
import { errorMessage, logError, logInfo } from './lib/logger'

type Theme = 'light' | 'dark'
type Language = 'en' | 'es' | 'pt-BR'
type Screen = 'choose' | 'local' | 'create' | 'join' | 'online'

const translations = {
  en: {
    brand: 'Tic Tac Toe',
    title: 'Make your move.',
    subtitle: 'First to align three marks wins the round.',
    chooseTitle: 'Play together.',
    chooseSubtitle: 'Choose a game on this device or invite someone online.',
    playLocal: 'Play locally',
    playOnline: 'Play online',
    createRoom: 'Create room',
    joinRoom: 'Join room',
    creatingRoom: 'Creating room…',
    joiningRoom: 'Joining room…',
    makingMove: 'Making move…',
    yourName: 'Your name',
    namePlaceholder: 'Enter your name',
    waiting: 'Waiting for your opponent to join.',
    copyLink: 'Copy link',
    copied: 'Copied!',
    scanQrCode: 'Scan this QR code to join the room.',
    qrCodeLabel: 'QR code for the room invite link',
    waitingRound: 'Waiting for the other player to start a new round.',
    rematchRequested: '{player} requested a rematch.',
    acceptRematch: 'Accept rematch',
    confirmRound: 'New round',
    leaveRoom: 'Leave room',
    roomUnavailable: 'This room is unavailable. It may be full or already closed.',
    onlineUnavailable: 'Online games need Supabase configuration before they can start.',
    onlineRequestFailed: 'The online action failed: {error}',
    opponentLeft: 'Your opponent left. You win this game.',
    timeout: '{player} ran out of time. {winner} wins!',
    seconds: '{seconds}s',
    playerX: 'Player X',
    playerO: 'Player O',
    playerName: 'Name for {player}',
    turn: "{player}'s turn",
    wins: '{player} wins this round!',
    draw: "It's a draw!",
    resetScore: 'Reset score',
    newRound: 'New round',
    back: 'Back',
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
    title: 'Faça sua jogada.',
    subtitle: 'Quem alinhar três marcas primeiro vence a rodada.',
    chooseTitle: 'Joguem juntos.',
    chooseSubtitle: 'Escolha jogar neste dispositivo ou convide alguém online.',
    playLocal: 'Jogar localmente',
    playOnline: 'Jogar online',
    createRoom: 'Criar sala',
    joinRoom: 'Entrar em uma sala',
    creatingRoom: 'Criando sala…',
    joiningRoom: 'Entrando na sala…',
    makingMove: 'Enviando jogada…',
    yourName: 'Seu nome',
    namePlaceholder: 'Digite seu nome',
    waiting: 'Aguardando o outro jogador entrar.',
    copyLink: 'Copiar link',
    copied: 'Copiado!',
    scanQrCode: 'Escaneie este QR code para entrar na sala.',
    qrCodeLabel: 'QR code do link de convite da sala',
    waitingRound: 'Aguardando o outro jogador iniciar uma nova rodada.',
    rematchRequested: '{player} pediu uma revanche.',
    acceptRematch: 'Aceitar revanche',
    confirmRound: 'Nova rodada',
    leaveRoom: 'Sair da sala',
    roomUnavailable: 'Esta sala não está disponível. Ela pode estar cheia ou já ter sido encerrada.',
    onlineUnavailable: 'Jogos online precisam da configuração do Supabase para começar.',
    onlineRequestFailed: 'A ação online falhou: {error}',
    opponentLeft: 'Seu oponente saiu. Você venceu esta partida.',
    timeout: '{player} ficou sem tempo. {winner} venceu!',
    seconds: '{seconds}s',
    playerX: 'Jogador X',
    playerO: 'Jogador O',
    playerName: 'Nome de {player}',
    turn: 'Vez de {player}',
    wins: '{player} venceu esta rodada!',
    draw: 'Deu velha!',
    resetScore: 'Zerar placar',
    newRound: 'Nova rodada',
    back: 'Voltar',
    passScreen: 'Passe a tela para a outra pessoa após cada jogada.',
    board: 'Tabuleiro de jogo da velha',
    squareFilled: 'Casa {number}: {player}',
    squareEmpty: 'Casa {number}: vazia',
    switchTheme: 'Mudar para tema {theme}',
    dark: 'escuro',
    light: 'claro',
    language: 'Idioma',
  },
  es: {
    brand: 'Tres en raya',
    title: 'Haz tu jugada.',
    subtitle: 'Quien alinee tres marcas primero gana la ronda.',
    chooseTitle: 'Jueguen juntos.',
    chooseSubtitle: 'Elige jugar en este dispositivo o invita a alguien en línea.',
    playLocal: 'Jugar localmente',
    playOnline: 'Jugar en línea',
    createRoom: 'Crear sala',
    joinRoom: 'Unirse a una sala',
    creatingRoom: 'Creando sala…',
    joiningRoom: 'Uniéndose a la sala…',
    makingMove: 'Enviando jugada…',
    yourName: 'Tu nombre',
    namePlaceholder: 'Escribe tu nombre',
    waiting: 'Esperando a que se una tu oponente.',
    copyLink: 'Copiar enlace',
    copied: '¡Copiado!',
    scanQrCode: 'Escanea este código QR para unirte a la sala.',
    qrCodeLabel: 'Código QR del enlace de invitación de la sala',
    waitingRound: 'Esperando a que el otro jugador inicie una nueva ronda.',
    rematchRequested: '{player} pidió una revancha.',
    acceptRematch: 'Aceptar revancha',
    confirmRound: 'Nueva ronda',
    leaveRoom: 'Salir de la sala',
    roomUnavailable: 'Esta sala no está disponible. Puede estar llena o ya cerrada.',
    onlineUnavailable: 'Los juegos en línea necesitan la configuración de Supabase para empezar.',
    onlineRequestFailed: 'La acción en línea falló: {error}',
    opponentLeft: 'Tu oponente salió. ¡Ganas esta partida!',
    timeout: 'A {player} se le acabó el tiempo. ¡{winner} gana!',
    seconds: '{seconds}s',
    playerX: 'Jugador X',
    playerO: 'Jugador O',
    playerName: 'Nombre de {player}',
    turn: 'Turno de {player}',
    wins: '¡{player} gana esta ronda!',
    draw: '¡Empate!',
    resetScore: 'Reiniciar marcador',
    newRound: 'Nueva ronda',
    back: 'Volver',
    passScreen: 'Pasa la pantalla a tu oponente después de cada jugada.',
    board: 'Tablero de tres en raya',
    squareFilled: 'Casilla {number}: {player}',
    squareEmpty: 'Casilla {number}: vacía',
    switchTheme: 'Cambiar al tema {theme}',
    dark: 'oscuro',
    light: 'claro',
    language: 'Idioma',
  },
} as const

const confettiColors = ['#7651e8', '#1fa970', '#f19a3e', '#e05a7d', '#4b8df8']
const confettiPieces = Array.from({ length: 36 }, (_, index) => ({
  color: confettiColors[index % confettiColors.length],
  delay: `${(index % 9) * -0.12}s`,
  left: `${(index * 37) % 100}%`,
  rotation: `${(index * 53) % 180}deg`,
}))

function inviteCodeFromLocation() {
  const match = window.location.pathname.match(/^\/room\/([^/]+)\/?$/)
  return match?.[1] ?? ''
}

function App() {
  const invitationCode = inviteCodeFromLocation()
  const [screen, setScreen] = useState<Screen>(invitationCode ? 'join' : 'choose')
  const [board, setBoard] = useState<Square[]>(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X')
  const [scores, setScores] = useState<Record<Player, number>>({ X: 0, O: 0 })
  const [playerNames, setPlayerNames] = useState<Record<Player, string>>({ X: '', O: '' })
  const [onlineRoom, setOnlineRoom] = useState<OnlineRoom | null>(null)
  const [onlineUserId, setOnlineUserId] = useState<string | null>(null)
  const [onlineName, setOnlineName] = useState('')
  const [onlineError, setOnlineError] = useState('')
  const [roomPending, setRoomPending] = useState(false)
  const [pendingMoveIndex, setPendingMoveIndex] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(15)
  const [showConfetti, setShowConfetti] = useState(false)
  const expiredTurn = useRef('')
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = window.localStorage.getItem('tic-tac-toe-language')
    return savedLanguage === 'en' || savedLanguage === 'es' || savedLanguage === 'pt-BR' ? savedLanguage : 'pt-BR'
  })
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = window.localStorage.getItem('tic-tac-toe-theme')
    return savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light'
  })

  const t = translations[language]
  const localWinningLine = getWinningLine(board)
  const localWinner = localWinningLine ? board[localWinningLine[0]] : null
  const localDraw = !localWinner && board.every(Boolean)
  const localGameOver = Boolean(localWinner || localDraw)
  const isOnline = screen === 'online' && onlineRoom
  const activeBoard = isOnline ? onlineRoom.board : board
  const winningLine = getWinningLine(activeBoard)
  const winner = isOnline ? onlineRoom.winner_symbol : localWinner
  const isDraw = isOnline ? onlineRoom.end_reason === 'draw' : localDraw
  const gameOver = isOnline ? onlineRoom.status !== 'active' : localGameOver
  const activePlayer = isOnline ? onlineRoom.current_symbol : currentPlayer
  const onlineRoomId = onlineRoom?.id
  const onlineRoomStatus = onlineRoom?.status
  const onlineTurnStartedAt = onlineRoom?.turn_started_at

  function format(message: string, values: Record<string, string | number>) {
    return Object.entries(values).reduce(
      (result, [key, value]) => result.replace(`{${key}}`, String(value)),
      message,
    )
  }

  function displayName(player: Player) {
    const onlineNameForPlayer = player === 'X' ? onlineRoom?.x_name : onlineRoom?.o_name
    const name = ((isOnline ? onlineNameForPlayer : playerNames[player]) ?? '').trim()
    return name || (player === 'X' ? t.playerX : t.playerO)
  }

  function myOnlineSymbol() {
    if (!onlineRoom || !onlineUserId) return null
    if (onlineRoom.x_player_id === onlineUserId) return 'X'
    if (onlineRoom.o_player_id === onlineUserId) return 'O'
    return null
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('tic-tac-toe-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language
    window.localStorage.setItem('tic-tac-toe-language', language)
  }, [language])

  useEffect(() => {
    if (!onlineRoomId || !onlineUserId) return
    return subscribeToRoom(
      onlineRoomId,
      onlineUserId,
      setOnlineRoom,
      () => { void closeOnlineRoom(onlineRoomId).catch(() => undefined) },
    )
  }, [onlineRoomId, onlineUserId])

  useEffect(() => {
    if (!onlineRoomId || onlineRoomStatus !== 'active' || !onlineTurnStartedAt) return
    const timerKey = `${onlineRoomId}:${onlineTurnStartedAt}`
    expiredTurn.current = ''
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((new Date(onlineTurnStartedAt).getTime() + 15_000 - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining === 0 && expiredTurn.current !== timerKey) {
        expiredTurn.current = timerKey
        void expireOnlineTurn(onlineRoomId).then(setOnlineRoom).catch(() => undefined)
      }
    }
    updateTimer()
    const interval = window.setInterval(updateTimer, 250)
    return () => window.clearInterval(interval)
  }, [onlineRoomId, onlineRoomStatus, onlineTurnStartedAt])

  useEffect(() => {
    if (!winner) {
      setShowConfetti(false)
      return
    }

    setShowConfetti(true)
    const timeout = window.setTimeout(() => setShowConfetti(false), 3_400)
    return () => window.clearTimeout(timeout)
  }, [winner])

  function startLocalGame() {
    window.history.replaceState({}, '', '/')
    setScreen('local')
  }

  function returnToModes() {
    window.history.replaceState({}, '', '/')
    setOnlineRoom(null)
    setOnlineError('')
    setScreen('choose')
  }

  function playLocalSquare(index: number) {
    if (board[index] || localGameOver) return
    const nextBoard = [...board]
    nextBoard[index] = currentPlayer
    const nextWinningLine = getWinningLine(nextBoard)
    setBoard(nextBoard)
    if (nextWinningLine) {
      setScores((currentScores) => ({ ...currentScores, [currentPlayer]: currentScores[currentPlayer] + 1 }))
      return
    }
    setCurrentPlayer(nextPlayer)
  }

  async function playSquare(index: number) {
    if (!isOnline) {
      playLocalSquare(index)
      return
    }
    if (pendingMoveIndex !== null || onlineRoom.board[index] || onlineRoom.status !== 'active' || myOnlineSymbol() !== onlineRoom.current_symbol) return
    try {
      setPendingMoveIndex(index)
      setOnlineRoom(await playOnlineSquare(onlineRoom.id, index))
    } catch (error) {
      logError('game.move.failed', error, { roomId: onlineRoom.id, square: index })
      setOnlineError(format(t.onlineRequestFailed, { error: errorMessage(error) }))
    } finally {
      setPendingMoveIndex(null)
    }
  }

  function startNewLocalRound() {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
  }

  function resetLocalGame() {
    setScores({ X: 0, O: 0 })
    startNewLocalRound()
  }

  async function submitRoom(action: 'create' | 'join') {
    if (roomPending) return
    setOnlineError('')
    if (!isOnlineConfigured) {
      logInfo('game.room.blocked.missing-configuration')
      setOnlineError(t.onlineUnavailable)
      return
    }
    try {
      setRoomPending(true)
      const room = action === 'create'
        ? await createOnlineRoom(onlineName)
        : await joinOnlineRoom(invitationCode, onlineName)
      setOnlineRoom(room)
      setOnlineUserId(await getOnlineUserId())
      window.history.replaceState({}, '', `/room/${room.invite_code}`)
      setScreen('online')
    } catch (error) {
      logError('game.room.submit.failed', error, { action })
      setOnlineError(format(t.onlineRequestFailed, { error: errorMessage(error) }))
    } finally {
      setRoomPending(false)
    }
  }

  async function copyInvite() {
    if (!onlineRoom) return
    try {
      await navigator.clipboard.writeText(roomInviteUrl(onlineRoom.invite_code))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2_000)
    } catch (error) {
      logError('game.invite.copy.failed', error, { roomId: onlineRoom.id })
      setOnlineError(roomInviteUrl(onlineRoom.invite_code))
    }
  }

  async function leaveRoom() {
    if (onlineRoom) await closeOnlineRoom(onlineRoom.id).catch((error: unknown) => {
      logError('game.room.leave.failed', error, { roomId: onlineRoom.id })
    })
    returnToModes()
  }

  async function confirmRound() {
    if (!onlineRoom) return
    try {
      setOnlineRoom(await confirmOnlineRound(onlineRoom.id))
    } catch (error) {
      logError('game.round.confirm.failed', error, { roomId: onlineRoom.id })
      setOnlineError(format(t.onlineRequestFailed, { error: errorMessage(error) }))
    }
  }

  const status = isOnline && onlineRoom.end_reason === 'disconnected'
    ? t.opponentLeft
    : isOnline && onlineRoom.end_reason === 'timeout' && winner
      ? format(t.timeout, { player: displayName(nextPlayer(winner)), winner: displayName(winner) })
      : winner
        ? format(t.wins, { player: displayName(winner) })
        : isDraw
          ? t.draw
          : format(t.turn, { player: displayName(activePlayer) })

  const onlineWaiting = isOnline && onlineRoom.status === 'waiting'
  const mySymbol = myOnlineSymbol()
  const hasRequestedRematch = isOnline && onlineRoom.status === 'finished' && (mySymbol === 'X' ? onlineRoom.x_ready : mySymbol === 'O' ? onlineRoom.o_ready : false)
  const opponentRequestedRematch = isOnline && onlineRoom.status === 'finished' && (mySymbol === 'X' ? onlineRoom.o_ready : mySymbol === 'O' ? onlineRoom.x_ready : false)

  return (
    <main className="app-shell">
      {showConfetti && <div className="confetti" aria-hidden="true">{confettiPieces.map((piece, index) => <i key={index} className="confetti-piece" style={{ '--confetti-color': piece.color, '--confetti-delay': piece.delay, '--confetti-left': piece.left, '--confetti-rotation': piece.rotation } as CSSProperties} />)}</div>}
      <header className="topbar">
        <a className="brand" href="/" onClick={returnToModes} aria-label={t.brand}>
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          {t.brand}
        </a>
        <div className="header-controls">
          <label className="language-select">
            <span className="visually-hidden">{t.language}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              <option value="pt-BR">🇧🇷</option><option value="en">🇺🇸</option><option value="es">🇪🇸</option>
            </select>
          </label>
          <button className="theme-toggle" type="button" onClick={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} aria-label={format(t.switchTheme, { theme: theme === 'light' ? t.dark : t.light })}>
            <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>{theme === 'light' ? t.dark : t.light}
          </button>
        </div>
      </header>

      <section className="game-card" aria-labelledby="game-title">
        {screen === 'choose' ? (
          <div className="mode-choice">
            <div className="intro"><p className="eyebrow">{t.brand}</p><h1 id="game-title">{t.chooseTitle}</h1><p className="subtitle">{t.chooseSubtitle}</p></div>
            <div className="mode-actions">
              <button className="button primary-button" type="button" onClick={startLocalGame}>{t.playLocal}</button>
              <button className="button secondary-button" type="button" onClick={() => setScreen('create')}>{t.playOnline}</button>
            </div>
          </div>
        ) : screen === 'create' || screen === 'join' ? (
          <form className="room-form" onSubmit={(event) => { event.preventDefault(); void submitRoom(screen === 'create' ? 'create' : 'join') }}>
            <div className="intro"><h1 id="game-title">{screen === 'create' ? t.createRoom : t.joinRoom}</h1><p className="subtitle">{t.subtitle}</p></div>
            <label>{t.yourName}<input autoFocus value={onlineName} onChange={(event) => setOnlineName(event.target.value)} placeholder={t.namePlaceholder} maxLength={20} required disabled={roomPending} /></label>
            {onlineError && <p className="form-message" role="alert">{onlineError}</p>}
            <div className="actions"><button className="button secondary-button" type="button" onClick={returnToModes} disabled={roomPending}>{t.back}</button><button className="button primary-button" type="submit" disabled={roomPending}>{roomPending && <span className="spinner" aria-hidden="true" />}<span>{roomPending ? screen === 'create' ? t.creatingRoom : t.joiningRoom : screen === 'create' ? t.createRoom : t.joinRoom}</span></button></div>
          </form>
        ) : (
          <>
            <div className="intro">
              <h1 id="game-title">{t.title}</h1><p className="subtitle">{t.subtitle}</p>
            </div>
            <div className="scoreboard" aria-label="Scoreboard">
              {(['X', 'O'] as Player[]).map((player, index) => <Fragment key={player}>
                <div className={`score score-${player.toLowerCase()}`}>
                  <label className="score-player" htmlFor={`player-${player.toLowerCase()}-name`}>
                    <span className="visually-hidden">{format(t.playerName, { player: player === 'X' ? t.playerX : t.playerO })}</span>
                    <input id={`player-${player.toLowerCase()}-name`} value={isOnline ? (player === 'X' ? onlineRoom?.x_name ?? '' : onlineRoom?.o_name ?? '') : playerNames[player]} onChange={(event) => !isOnline && setPlayerNames((names) => ({ ...names, [player]: event.target.value }))} placeholder={player === 'X' ? t.playerX : t.playerO} maxLength={20} readOnly={Boolean(isOnline)} />
                  </label>
                  <strong>{isOnline ? onlineRoom?.scores[player] ?? 0 : scores[player]}</strong><span className="score-mark" aria-hidden="true">{player}</span>
                </div>
                {index === 0 && <div className="score-divider" aria-hidden="true">–</div>}
              </Fragment>)}
            </div>
            {onlineWaiting ? <div className="waiting-panel"><p>{t.waiting}</p><button className="button primary-button copy-invite-button" type="button" onClick={copyInvite}>{copied ? t.copied : t.copyLink}</button><p className="qr-code-description">{t.scanQrCode}</p><div className="qr-code"><QRCodeSVG value={roomInviteUrl(onlineRoom.invite_code)} size={180} bgColor="#ffffff" fgColor="#171621" title={t.qrCodeLabel} /></div></div> : <>
              <div className={`turn-status ${winner ? `winner-${winner.toLowerCase()}` : ''}`} aria-live="polite">
                <span className={`turn-token ${winner ?? (isDraw ? '' : activePlayer.toLowerCase())}`} aria-hidden="true">{winner ?? (isDraw ? '—' : activePlayer)}</span><span>{status}</span>
                {isOnline && onlineRoom.status === 'active' && <span className="turn-timer">{format(t.seconds, { seconds: secondsLeft })}</span>}
              </div>
              <div className="board" role="grid" aria-label={t.board}>
                {activeBoard.map((square, index) => <button className={`square ${square ? `square-${square.toLowerCase()}` : ''} ${winningLine?.includes(index) ? 'winning-square' : ''} ${pendingMoveIndex === index ? 'square-loading' : ''}`} key={index} type="button" role="gridcell" onClick={() => void playSquare(index)} disabled={Boolean(square) || gameOver || pendingMoveIndex !== null || (Boolean(isOnline) && mySymbol !== activePlayer)} aria-label={square ? format(t.squareFilled, { number: index + 1, player: displayName(square) }) : format(t.squareEmpty, { number: index + 1 })}>{pendingMoveIndex === index ? <span className="square-spinner" aria-hidden="true" /> : square}</button>)}
              </div>
              {pendingMoveIndex !== null && <p className="loading-message" role="status"><span className="spinner" aria-hidden="true" />{t.makingMove}</p>}
              {onlineError && <p className="form-message" role="alert">{onlineError}</p>}
              {opponentRequestedRematch && mySymbol && <p className="rematch-request" role="status">{format(t.rematchRequested, { player: displayName(nextPlayer(mySymbol)) })}</p>}
              <div className="actions">
                {isOnline ? <><button className="button secondary-button" type="button" onClick={() => void leaveRoom()}>{t.leaveRoom}</button>{onlineRoom.status === 'finished' && <button className="button primary-button" type="button" onClick={() => void confirmRound()}>{hasRequestedRematch ? t.waitingRound : opponentRequestedRematch ? t.acceptRematch : t.confirmRound}</button>}</> : <><button className="button secondary-button" type="button" onClick={resetLocalGame}>{t.resetScore}</button><button className="button primary-button" type="button" onClick={startNewLocalRound}>{t.newRound}</button></>}
              </div>
            </>}
          </>
        )}
      </section>
    </main>
  )
}

export default App
