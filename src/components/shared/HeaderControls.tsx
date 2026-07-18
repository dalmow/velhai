import type { Language, Theme } from '../../types/app'

type HeaderControlsProps = {
  language: Language
  languageLabel: string
  theme: Theme
  darkLabel: string
  lightLabel: string
  switchThemeLabel: string
  onLanguageChange: (language: Language) => void
  onThemeToggle: () => void
}

function HeaderControls({
  language,
  languageLabel,
  theme,
  darkLabel,
  lightLabel,
  switchThemeLabel,
  onLanguageChange,
  onThemeToggle,
}: HeaderControlsProps) {
  return (
    <div className="header-controls">
      <label className="language-select">
        <span className="visually-hidden">{languageLabel}</span>
        <select value={language} onChange={(event) => onLanguageChange(event.target.value as Language)}>
          <option value="pt-BR">🇧🇷</option><option value="en">🇺🇸</option><option value="es">🇪🇸</option>
        </select>
      </label>
      <button className="theme-toggle" type="button" onClick={onThemeToggle} aria-label={switchThemeLabel}>
        <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>{theme === 'light' ? darkLabel : lightLabel}
      </button>
    </div>
  )
}

export default HeaderControls
