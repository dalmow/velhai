import Intro from '../../../components/shared/Intro'

type ModeChoiceProps = {
  eyebrow: string
  title: string
  subtitle: string
  localLabel: string
  onlineLabel: string
  onStartLocal: () => void
  onStartOnline: () => void
}

function ModeChoice({ eyebrow, title, subtitle, localLabel, onlineLabel, onStartLocal, onStartOnline }: ModeChoiceProps) {
  return (
    <div className="mode-choice">
      <Intro eyebrow={eyebrow} title={title} subtitle={subtitle} />
      <div className="mode-actions">
        <button className="button primary-button" type="button" onClick={onStartLocal}>{localLabel}</button>
        <button className="button secondary-button" type="button" onClick={onStartOnline}>{onlineLabel}</button>
      </div>
    </div>
  )
}

export default ModeChoice
