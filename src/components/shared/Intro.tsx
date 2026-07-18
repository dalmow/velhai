type IntroProps = {
  title: string
  subtitle: string
  eyebrow?: string
}

function Intro({ title, subtitle, eyebrow }: IntroProps) {
  return (
    <div className="intro">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 id="game-title">{title}</h1>
      <p className="subtitle">{subtitle}</p>
    </div>
  )
}

export default Intro
