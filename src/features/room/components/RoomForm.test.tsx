import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ModeChoice from './ModeChoice'
import RoomForm from './RoomForm'
import WaitingRoom from './WaitingRoom'

describe('room presentation', () => {
  it('forwards the selected game mode', () => {
    const onStartLocal = vi.fn()
    const onStartOnline = vi.fn()
    render(<ModeChoice eyebrow="Jogo da Velha" title="Joguem juntos." subtitle="Escolha uma opção." localLabel="Jogar localmente" onlineLabel="Jogar online" onStartLocal={onStartLocal} onStartOnline={onStartOnline} />)

    fireEvent.click(screen.getByRole('button', { name: 'Jogar localmente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Jogar online' }))

    expect(onStartLocal).toHaveBeenCalledOnce()
    expect(onStartOnline).toHaveBeenCalledOnce()
  })

  it('forwards room form and invitation actions while retaining pending state', () => {
    const onNameChange = vi.fn()
    const onSubmit = vi.fn()
    const onBack = vi.fn()
    const onCopy = vi.fn()
    render(<><RoomForm mode="create" title="Criar sala" subtitle="Faça sua jogada." nameLabel="Seu nome" namePlaceholder="Digite seu nome" name="" error="" isPending={false} backLabel="Voltar" submitLabel="Criar sala" pendingLabel="Criando sala…" onNameChange={onNameChange} onBack={onBack} onSubmit={onSubmit} /><WaitingRoom message="Aguardando o outro jogador entrar." copyLabel="Copiar link" scanLabel="Escaneie o QR code." qrCodeLabel="QR code" inviteUrl="https://example.com/room/abc" onCopy={onCopy} /></>)

    fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Bia' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Criar sala' }).closest('form')!)
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Copiar link' }))

    expect(onNameChange).toHaveBeenCalledWith('Bia')
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onBack).toHaveBeenCalledOnce()
    expect(onCopy).toHaveBeenCalledOnce()
  })
})
