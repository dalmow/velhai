# Plano de remediação — Rodada 1

Fonte: [round-1.md](./round-1.md). Esta tabela consolida as ressalvas, falhas parciais, itens não
verificáveis e riscos pendentes identificados na primeira auditoria.

| ID | Descrição | Severidade | Requisito relacionado | Tarefa original | Arquivos relacionados | Evidência da ressalva | Condição objetiva de resolução |
|---|---|---|---|---|---|---|---|
| R-001 | Remoção de documentação não coberta pela spec de refatoração. | Alta | FR-012, SC-007; Constituição X–XI | Nenhuma — lacuna de escopo | `docs/multiplayer-setup.md`, `docs/features/multiplayer-game.md` | O diff contra `origin/main` remove os arquivos, sem tarefa ou justificativa correspondente. | Restaurar os arquivos ou registrar/aprovar formalmente a remoção em spec/plano/tarefa separada. |
| R-002 | `RoomForm` recebe a prop `mode`, mas não a utiliza. | Média | FR-006, RR-002, SC-004; Constituição III, V e VI | T008–T010, T021, T023 | `src/features/room/components/RoomForm.tsx`, `src/App.tsx`, `src/features/room/components/RoomForm.test.tsx` | `mode: RoomFormMode` consta na interface e é passada por `App`, porém não é lida pelo componente. | Remover `mode` e `RoomFormMode` das três referências, com testes, type-check, lint e build aprovados. |
| R-003 | Não há cobertura para evento Realtime tardio após trocar sala ou usuário. | Média | FR-007, FR-010, RR-003, SC-003 | T026–T031 | `src/features/room/hooks/useRoomSubscription.ts`, `src/features/room/hooks/useRoomSubscription.test.ts` | O teste cobre cleanup no unmount, mas não eventos da inscrição anterior após rerender/troca de identidade. | Adicionar testes de troca de `roomId`/`userId` e garantir que callbacks de inscrição limpa sejam ignorados; todos os gates aprovados. |
| R-004 | Evidência manual não é detalhada por cenário visual, acessível e Realtime. | Média | FR-002, FR-011, SC-001, SC-002; Constituição I e IX | T038 | `specs/001-refactor-react-components/plan.md`, `quickstart.md` | Há confirmação agregada de funcionamento local e online, sem registro por idioma, tema, viewport, reduced motion, clipboard e presença. | Registrar resultados do checklist manual por cenário, ambiente/sessões e resultado observado. |
| R-005 | Metadados e contrato documentado estão parcialmente desatualizados. | Baixa | FR-015 | T035, T038 | `spec.md`, `plan.md`, `src/features/game/components/TurnStatus.tsx` | A spec permanece `Draft`; o plano descreve props de `TurnStatus` com nomes distintos do código. | Atualizar status da spec e alinhar a documentação das props ao componente atual. |

## Registros de resolução

### R-001 — remoção de documentação aprovada

**Decisão**: a remoção de `docs/multiplayer-setup.md` e
`docs/features/multiplayer-game.md` foi intencional e aprovada pelo responsável do projeto em
2026-07-18. Não representa funcionalidade de jogo, alteração visual, contrato de API ou mudança de
comportamento da refatoração.

**Evidência**: confirmação explícita do responsável de que realizou e aprovou a remoção. Esta
decisão resolve a lacuna de escopo registrada em R-001.
