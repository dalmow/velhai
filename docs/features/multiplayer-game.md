# Multiplayer Game Specification

## Goal

Nosso objetivo é criar a possibilidade de ter jogos rodando em tempo real entre jogadores que não estão no mesmo dispositivo.

## User Story

Como um jogador, eu quero poder criar uma sala, enviar o link de convite à outra pessoa e podermos jogar juntos até fecharmos a sala.

## Scope

### Included

O jogo tem que ser em tempo real para ambos os jogadores.
A plataforma tem que permitir que uma sala seja criada e o link enviado para outra pessoa poder acessar a sala.
A sala permite somente 2 jogadores.
A mesma pessoa não pode ter duas sala simultaneas, ou seja, crie um identificador para aquela pessoa que ira barrar ela de criar várias salas.

## Player Experience

### Game Setup

Criar sala -> enviar link para outra pessoa -> jogador entra no link -> preenche o nome -> jogo começa

### Joining a Game

Via convite de sala usando link criado pela plataforma.

### During a Game

O jogo deve acontecer como acontece atualmente, mesma interface, contador, etc, a sala fecha quando um dos jogadores sair ou a conexão cair.

## Rules and Edge Cases

A regra segue sendo a mesma do jogo atual, tic tac toe padrão.

## UI and Accessibility

UI segue sendo a atual, podendo ter internacionalização entre EN e PT-BR, modo dark e light, cores permanecem o mesmo. 

## Technical Notes

### Multiplayer Model

- [ ] Local two-player game
- [ ] Online real-time game
- [ ] Asynchronous / turn-based game
- [ ] Turn-based with time to play, limited to 15 seconds

### State and Persistence

Sem persistência, ou seja, fechou a aba, conexão, etc, o jogo é perdido e a outra pessoa vence.
O estado deve ser compartilhado entre as duas pessoas que estão jogando.

## Acceptance Criteria

- [ ] p90 sendo 100ms de resposta
- [ ] Sala sendo criada pela pessoa e link criado de convite
- [ ] Game segue o padrão atual
- [ ] Temos multiplayer local e online

## Open Questions

Usaremos qual tecnologia para isso?
O tempo de resposta entre uma jogada e outra será uma média de quanto?
