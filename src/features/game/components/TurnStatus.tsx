import type { TurnStatusProps } from '../types'

function TurnStatus({ token, message, timer, winner }: TurnStatusProps) {
  return (
    <div className={`turn-status ${winner ? `winner-${winner.toLowerCase()}` : ''}`} aria-live="polite">
      <span className={`turn-token ${winner ?? (token === '—' ? '' : token.toLowerCase())}`} aria-hidden="true">{token}</span><span>{message}</span>
      {timer && <span className="turn-timer">{timer}</span>}
    </div>
  )
}

export default TurnStatus
