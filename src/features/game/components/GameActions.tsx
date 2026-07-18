type GameActionsProps = {
  secondaryLabel: string
  primaryLabel?: string
  onSecondaryAction: () => void
  onPrimaryAction?: () => void
}

function GameActions({ secondaryLabel, primaryLabel, onSecondaryAction, onPrimaryAction }: GameActionsProps) {
  return (
    <div className="actions">
      <button className="button secondary-button" type="button" onClick={onSecondaryAction}>{secondaryLabel}</button>
      {primaryLabel && onPrimaryAction && <button className="button primary-button" type="button" onClick={onPrimaryAction}>{primaryLabel}</button>}
    </div>
  )
}

export default GameActions
