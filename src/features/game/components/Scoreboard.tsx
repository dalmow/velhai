import { Fragment } from 'react'
import type { ScoreboardProps } from '../types'

function Scoreboard({ players, playerNameLabel, onPlayerNameChange }: ScoreboardProps) {
  return (
    <div className="scoreboard" aria-label="Scoreboard">
      {players.map((player, index) => <Fragment key={player.symbol}>
        <div className={`score score-${player.symbol.toLowerCase()}`}>
          <label className="score-player" htmlFor={`player-${player.symbol.toLowerCase()}-name`}>
            <span className="visually-hidden">{playerNameLabel(player.symbol)}</span>
            <input id={`player-${player.symbol.toLowerCase()}-name`} value={player.name} onChange={(event) => onPlayerNameChange(player.symbol, event.target.value)} placeholder={player.placeholder} maxLength={20} readOnly={!player.isNameEditable} />
          </label>
          <strong>{player.score}</strong><span className="score-mark" aria-hidden="true">{player.symbol}</span>
        </div>
        {index === 0 && <div className="score-divider" aria-hidden="true">–</div>}
      </Fragment>)}
    </div>
  )
}

export default Scoreboard
