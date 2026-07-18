import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import HeaderControls from './HeaderControls'
import Intro from './Intro'

describe('shared shell presentation', () => {
  it('forwards language and theme actions', () => {
    const onLanguageChange = vi.fn()
    const onThemeToggle = vi.fn()

    render(<HeaderControls language="pt-BR" languageLabel="Idioma" theme="light" darkLabel="escuro" lightLabel="claro" switchThemeLabel="Mudar para tema escuro" onLanguageChange={onLanguageChange} onThemeToggle={onThemeToggle} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Idioma' }), { target: { value: 'es' } })
    fireEvent.click(screen.getByRole('button', { name: 'Mudar para tema escuro' }))

    expect(onLanguageChange).toHaveBeenCalledWith('es')
    expect(onThemeToggle).toHaveBeenCalledOnce()
  })

  it('renders the existing intro heading structure', () => {
    render(<Intro eyebrow="Jogo da Velha" title="Joguem juntos." subtitle="Escolha como jogar." />)

    expect(screen.getByText('Jogo da Velha')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Joguem juntos.' })).toBeTruthy()
    expect(screen.getByText('Escolha como jogar.')).toBeTruthy()
  })
})
