import Intro from '../../../components/shared/Intro'

export type RoomFormMode = 'create' | 'join'

type RoomFormProps = {
  mode: RoomFormMode
  title: string
  subtitle: string
  nameLabel: string
  namePlaceholder: string
  name: string
  error: string
  isPending: boolean
  backLabel: string
  submitLabel: string
  pendingLabel: string
  onNameChange: (name: string) => void
  onBack: () => void
  onSubmit: () => void
}

function RoomForm({
  title,
  subtitle,
  nameLabel,
  namePlaceholder,
  name,
  error,
  isPending,
  backLabel,
  submitLabel,
  pendingLabel,
  onNameChange,
  onBack,
  onSubmit,
}: RoomFormProps) {
  return (
    <form className="room-form" onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <Intro title={title} subtitle={subtitle} />
      <label>{nameLabel}<input autoFocus value={name} onChange={(event) => onNameChange(event.target.value)} placeholder={namePlaceholder} maxLength={20} required disabled={isPending} /></label>
      {error && <p className="form-message" role="alert">{error}</p>}
      <div className="actions">
        <button className="button secondary-button" type="button" onClick={onBack} disabled={isPending}>{backLabel}</button>
        <button className="button primary-button" type="submit" disabled={isPending}>{isPending && <span className="spinner" aria-hidden="true" />}<span>{isPending ? pendingLabel : submitLabel}</span></button>
      </div>
    </form>
  )
}

export default RoomForm
