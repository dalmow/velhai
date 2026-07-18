# Pesquisa da base de código

## Escopo e resumo executivo

Análise realizada em 2026-07-18 sobre a aplicação React existente. Nenhum arquivo de código foi
alterado. A aplicação é uma SPA pequena de jogo da velha para duas pessoas, com modo local e modo
online em tempo real. O frontend usa React 19, TypeScript e Vite; o multiplayer usa Supabase Auth
anônimo, funções Postgres chamadas por RPC e Supabase Realtime.

A base já separa três áreas úteis em `src/lib`: regras puras do jogo, acesso ao multiplayer e
logging. A principal concentração de responsabilidades está em `src/App.tsx`, que reúne navegação,
traduções, estado local e remoto, efeitos, comandos assíncronos e toda a renderização. Uma evolução
incremental pode preservar essa arquitetura geral e extrair apenas fronteiras estáveis, uma por vez.

> Nota de atualização (2026-07-18): as seções históricas abaixo registram a linha de base anterior
> à refatoração. O mapa pós-refatoração e os riscos vigentes estão em
> [Atualização pós-refatoração](#atualização-pós-refatoração), ao final deste documento.

## Estrutura atual de diretórios

```text
.
├── .agents/                         # Skills do Spec Kit para os agentes
├── .specify/                        # Configuração, scripts e templates do Spec Kit
├── docs/
│   ├── codebase-research.md         # Este documento
│   ├── multiplayer-setup.md         # Instruções operacionais do Supabase
│   └── features/
│       └── multiplayer-game.md      # Especificação original do multiplayer
├── public/
│   ├── favicon.svg                  # Favicon referenciado pelo index.html
│   └── icons.svg                    # Asset estático sem referência encontrada no código
├── src/
│   ├── assets/
│   │   ├── hero.png                 # Asset sem referência encontrada no código
│   │   ├── react.svg                # Asset inicial do Vite, sem referência encontrada
│   │   └── vite.svg                 # Asset inicial do Vite, sem referência encontrada
│   ├── lib/
│   │   ├── game.ts                  # Tipos e regras puras do jogo da velha
│   │   ├── logger.ts                # Logging estruturado sobre console
│   │   └── online-game.ts           # Cliente Supabase, RPCs e assinatura Realtime
│   ├── App.css                      # Todo o estilo específico da aplicação
│   ├── App.tsx                      # Único componente da aplicação e orquestrador de estado
│   ├── index.css                    # Reset mínimo e tokens globais de tema
│   └── main.tsx                     # Bootstrap React com StrictMode
├── supabase/
│   └── migrations/
│       └── 20260717000000_create_multiplayer.sql
├── index.html                       # Shell HTML da SPA
├── package.json                     # Scripts e dependências
├── pnpm-lock.yaml                   # Lockfile do pnpm
├── tsconfig.app.json                # TypeScript do frontend
├── tsconfig.node.json               # TypeScript da configuração Vite
├── tsconfig.json                    # Project references
├── vercel.json                      # Rewrite de todas as URLs para index.html
└── vite.config.ts                   # Vite com plugin React
```

Diretórios locais ignorados, como `node_modules/`, `dist/`, `.pnpm-store/` e `supabase/.temp/`, não
fazem parte da estrutura versionada da aplicação.

## Páginas, rotas e navegação

Não existe biblioteca de roteamento nem componentes de página separados. `App` escolhe a tela por
meio do estado `screen`, cujo domínio é `choose | local | create | join | online`.

| URL/estado | Tela efetiva | Como é alcançada |
|---|---|---|
| `/` + `choose` | Escolha entre jogo local e online | Estado inicial sem convite |
| `/` + `local` | Tabuleiro local | Botão “jogar localmente” |
| `/` + `create` | Formulário para criar sala | Botão “jogar online” |
| `/room/:inviteCode` + `join` | Formulário para entrar em sala | Abertura direta do link de convite |
| `/room/:inviteCode` + `online` | Sala online, espera ou partida | Criação/entrada concluída |

O código reconhece somente o padrão `/room/([^/]+)/?`. A navegação usa
`window.history.replaceState`; não há tratamento de `popstate`. O rewrite do Vercel envia qualquer
URL para `index.html`, mas um caminho desconhecido que não corresponda ao padrão de sala abre a tela
inicial. As telas `local` e `create` não possuem URLs próprias.

## Componentes existentes

Há apenas um componente React declarado:

- `App`: monta o shell inteiro, cabeçalho, seletor de idioma, tema, escolha de modo, formulário de
  sala, placar, sala de espera, QR code, status do turno, cronômetro, tabuleiro, erros, revanche,
  ações e confete.

`main.tsx` apenas monta `<App />` dentro de `<StrictMode>`. Os blocos visuais dentro de `App` são
JSX inline, não componentes independentes. `QRCodeSVG` é o único componente visual importado de
terceiros.

## Componentes grandes e múltiplas responsabilidades

`App.tsx` tem 494 linhas e concentra responsabilidades de naturezas diferentes:

1. Catálogo completo de traduções para `en`, `pt-BR` e `es`.
2. Seleção manual de tela e sincronização parcial com a URL.
3. Estado e regras de interação do jogo local.
4. Estado da sala online e coordenação dos RPCs do Supabase.
5. Assinatura Realtime e reação à saída de participantes.
6. Cronômetro de 15 segundos e expiração do turno.
7. Persistência de idioma e tema em `localStorage`.
8. Clipboard, QR code, mensagens de erro, loading e confete.
9. Cálculo de valores derivados e de textos de status.
10. Renderização de todas as telas e controles.

Essa concentração aumenta o acoplamento entre mudanças visuais e comportamentais. A parte de JSX
também possui expressões condicionais e elementos inteiros em uma única linha, o que torna diffs e
revisões mais difíceis mesmo quando a alteração é localizada.

## Lógica de negócio misturada com renderização

### Já separada

- `src/lib/game.ts` define `Player`, `Square`, as oito linhas vencedoras, `getWinningLine` e
  `nextPlayer`. É lógica pura, pequena e sem dependência de React.
- `src/lib/online-game.ts` encapsula criação do cliente Supabase, autenticação anônima, chamadas RPC,
  assinatura Realtime e geração do link de convite.
- A migration SQL valida no servidor capacidade da sala, identidade do participante, turno, casa
  livre, limite de 15 segundos, vitória, empate, pontuação, revanche e encerramento.

### Ainda dentro de `App`

- Mutação do tabuleiro local, detecção do resultado e atualização do placar.
- Escolha entre o estado local e o estado online para formar `activeBoard`, vencedor, empate, turno
  e fim de jogo.
- Determinação do símbolo do usuário online e dos estados de revanche.
- Formatação das mensagens e resolução dos nomes dos jogadores.
- Regras de habilitação das casas do tabuleiro.
- Orquestração dos fluxos de criar, entrar, jogar, sair, copiar convite e confirmar rodada.
- Cálculo e disparo da expiração do cronômetro.

Há duplicação intencional de certas regras entre cliente e servidor: o cliente oferece resposta
imediata e o banco mantém a autoridade. Uma refatoração não deve transformar as validações do
cliente em substitutas das garantias SQL.

## Chamadas HTTP, APIs do navegador e integrações externas

Não há chamadas diretas com `fetch`, Axios ou outra biblioteca HTTP. O tráfego externo ocorre por
meio do SDK do Supabase:

- `auth.getSession()` reutiliza uma sessão existente.
- `auth.signInAnonymously()` cria a identidade anônima quando necessário.
- `rpc()` chama `create_room`, `join_room`, `play_move`, `confirm_new_round`, `expire_turn` e
  `close_room`.
- `channel()` assina alterações da tabela `public.rooms` e presença/saída de participantes.

O cliente é configurado por `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Sem ambas, o modo
online é bloqueado com mensagem de erro. A migration habilita RLS, restringe leitura aos
participantes e concede execução das funções a usuários autenticados.

Outras integrações:

- `qrcode.react`: renderiza o link da sala como SVG.
- `navigator.clipboard`: copia o convite.
- History e Location APIs: identificam e atualizam a rota da sala.
- `localStorage`: persiste idioma e tema nas chaves existentes.
- `console`: destino do logger estruturado.
- `performance.now()`: mede duração dos RPCs.
- Timers do navegador: cronômetro, feedback de cópia e duração do confete.

## Gerenciamento de estado

Todo o estado React é local a `App`; não há store externo nem reducer. Existem 16 chamadas a
`useState`, agrupáveis assim:

| Grupo | Estados |
|---|---|
| Navegação | `screen` |
| Jogo local | `board`, `currentPlayer`, `scores`, `playerNames` |
| Multiplayer | `onlineRoom`, `onlineUserId`, `onlineName`, `onlineError` |
| Estado transitório de UI | `roomPending`, `pendingMoveIndex`, `copied`, `secondsLeft`, `showConfetti` |
| Preferências | `language`, `theme` |

O objeto `onlineRoom` é o snapshot principal do jogo remoto; atualizações vêm tanto da resposta de
RPC quanto do Realtime. O estado local do jogo não é persistido. Apenas idioma e tema sobrevivem a
recarregamentos.

Valores como vencedor, empate, fim de jogo, tabuleiro ativo, jogador ativo e texto de status são
derivados em cada renderização, sem `useMemo`. Para o tamanho atual isso mantém a lógica direta e o
custo computacional é irrelevante.

## Hooks existentes

São usados somente hooks nativos do React:

- `useState`: 16 instâncias.
- `useRef`: uma instância, `expiredTurn`, para impedir que o mesmo cliente solicite mais de uma vez
  a expiração de um turno.
- `useEffect`: cinco efeitos:
  1. aplica/persiste o tema;
  2. aplica/persiste o idioma e o atributo `lang` do documento;
  3. assina e remove a assinatura Realtime da sala;
  4. atualiza o cronômetro online a cada 250 ms e solicita a expiração;
  5. exibe e remove o confete após uma vitória.

Não existem hooks customizados. Também não são usados `useReducer`, `useContext`, `useMemo`,
`useCallback` ou APIs de estado do React 19.

## Contextos e providers

Não existem contextos da aplicação nem providers de estado, tema, idioma ou Supabase. O único
wrapper é `React.StrictMode` em `main.tsx`. Tema e idioma são passados implicitamente pelo escopo de
`App`, e o cliente Supabase é um singleton de módulo em `online-game.ts`.

## Estilos e design system

Não existe uma biblioteca ou pacote formal de design system. Há, porém, uma base visual consistente:

- `index.css` contém fonte global, reset mínimo e tokens CSS para cores, superfícies, bordas, foco,
  botões, marcas X/O e sombras.
- Os temas claro e escuro são conjuntos paralelos de custom properties sob
  `:root[data-theme='light']` e `:root[data-theme='dark']`.
- `App.css`, com 513 linhas, define os padrões visuais da aplicação e classes reutilizadas como
  `button`, `primary-button`, `secondary-button`, `spinner`, `visually-hidden`, `actions` e `intro`.
- O layout principal tem largura máxima de 720 px; o tabuleiro, 392 px.
- Há responsividade específica abaixo de 440 px.
- O foco visível é estilizado, mensagens usam `role="status"`/`role="alert"`, o tabuleiro usa
  `role="grid"` e animações de confete respeitam `prefers-reduced-motion`.

Os tokens constituem um design system informal, mas os elementos visuais ainda não são componentes
React reutilizáveis. Algumas cores do QR code são literais porque o SVG precisa manter contraste
fixo; as cores do confete também são constantes TypeScript, fora dos tokens CSS.

## Testes e validação existentes

Não existe framework de testes, script `test`, diretório de testes nem arquivos `*.test.*` ou
`*.spec.*` da aplicação. `package.json` oferece:

- `pnpm lint`, executado por Oxlint;
- `pnpm build`, que executa `tsc -b` e a build Vite;
- `pnpm dev` e `pnpm preview` para validação manual.

O guia do repositório pede validação manual de jogadas, vitórias, empates, placar, persistência do
tema, troca de idioma e acesso por teclado. A configuração do Oxlint ativa plugins de React,
TypeScript e Oxc, trata violações das regras de hooks como erro e avisa sobre exports incompatíveis
com Fast Refresh.

## Dependências importantes

| Dependência | Papel |
|---|---|
| React 19 / React DOM 19 | Renderização e estado da SPA |
| `@supabase/supabase-js` | Auth anônimo, RPC, Realtime e presença |
| `qrcode.react` | QR code SVG do convite |
| Vite 8 + plugin React | Desenvolvimento, HMR e build |
| TypeScript 7 | Tipagem e verificação sem emissão |
| Oxlint | Lint de TypeScript e React |

O projeto exige Node.js 22 ou posterior e usa pnpm. Não há React Router, biblioteca de formulários,
cliente de cache, biblioteca de estado, CSS-in-JS ou framework de componentes.

## Padrões e convenções observados

- TypeScript com tipos de domínio explícitos (`Player`, `Square`, `OnlineRoom`, `RoomStatus`).
- Componentes em PascalCase; funções e variáveis em camelCase; classes CSS em kebab-case.
- Dois espaços, aspas simples, ausência de ponto e vírgula e vírgulas finais em estruturas
  multilinha.
- Imports de tipo com `type` e módulos ESM.
- Funções guard clause para ignorar ações inválidas ou indisponíveis.
- `async/await` com `try/catch/finally` nos fluxos que exibem loading ou erro.
- Logging por nomes de evento hierárquicos, como `supabase.rpc.failed` e `game.move.failed`.
- Textos de interface centralizados em um objeto de traduções, em vez de espalhados no JSX.
- CSS global organizado por blocos de componente visual e tokens para temas.

## Atualização pós-refatoração

### Mapa de módulos atual

`App.tsx` permanece como raiz de composição e única proprietária do estado local, das traduções,
das rotas manuais, da persistência de preferências e dos comandos de jogo/sala. O JSX visual foi
movido sem alterar as classes CSS, textos, atributos ARIA ou contratos externos:

- `src/components/shared/HeaderControls.tsx` renderiza apenas idioma e tema;
- `src/components/shared/Intro.tsx` renderiza título, subtítulo e eyebrow;
- `src/features/game/components/` contém placar, status, tabuleiro e ações;
- `src/features/room/components/` contém escolha de modo, formulário e espera/QR;
- `src/features/room/hooks/useRoomSubscription.ts` concentra inscrição e cleanup Realtime;
- `src/features/room/hooks/useTurnCountdown.ts` concentra o intervalo de 250 ms e a expiração única;
- `src/types/app.ts` e `src/features/game/types.ts` definem os limites de dados de apresentação.

`src/lib/game.ts`, `src/lib/logger.ts` e `src/lib/online-game.ts` permanecem as fronteiras de regra
pura, logging e integração. Componentes de apresentação não importam Supabase, persistence APIs ou
o logger.

### Estado, testes e convenções atuais

O estado ainda está em `App`; hooks de sala recebem callbacks e devolvem apenas o ciclo de vida ou o
tempo exibido. Isso evita provider, store, router ou camada de serviço adicional. Vitest, jsdom e
React Testing Library foram adicionados como dependências de desenvolvimento. A suíte caracteriza
regras puras, preferências, componentes de apresentação, partidas locais, operações online mockadas,
inscrição e cronômetro. O comando é `pnpm test --run`.

### Riscos de regressão remanescentes

- Uma alteração de props pode mudar classes, ordem DOM, labels ou bloqueio de casas; preservar os
  testes de componente e de `App` antes de mover markup novamente.
- Os hooks de sala dependem de `roomId`, identidade, status e `turn_started_at`; alterações nas
  dependências dos efeitos podem duplicar inscrições ou expirações.
- A suíte usa mocks do serviço; criação/entrada, Realtime, presença, clipboard e responsividade ainda
  exigem validação manual com Supabase configurado e duas sessões.
- Contratos RPC, chaves de `localStorage`, URLs de convite e o formato de `OnlineRoom` continuam
  externos e não devem ser alterados numa refatoração visual.
- Commits recentes seguem Conventional Commits.
- Regras críticas do multiplayer protegidas novamente no banco, dentro de transações com
  `SELECT ... FOR UPDATE`.

## Possíveis componentes reutilizáveis

Estas são fronteiras de extração incremental, não uma proposta de reescrita. Cada item pode ser
extraído mantendo estado e handlers em `App` inicialmente:

| Candidato | Responsabilidade atual | Por que a fronteira é estável |
|---|---|---|
| `HeaderControls` | Marca, idioma e tema | Bloco visual isolado, com poucas props |
| `Intro` | Título, eyebrow e subtítulo | Repetido nas telas de escolha, formulário e jogo |
| `ModeChoice` | Escolha local/online | Corresponde diretamente ao estado `choose` |
| `RoomForm` | Nome, criar/entrar, loading e erro | Corresponde aos estados `create` e `join` |
| `Scoreboard` / `PlayerScore` | Nomes, placar e marcas | Estrutura repetida para X e O |
| `GameBoard` / `SquareButton` | Grade, casas, acessibilidade e loading | Recebe tabuleiro e callbacks sem precisar conhecer Supabase |
| `TurnStatus` | Resultado, turno e cronômetro | Apresentação de valores já derivados |
| `WaitingRoom` | Link, cópia e QR code | Fluxo visual próprio do status `waiting` |
| `GameActions` | Sair, revanche, nova rodada e reset | Pode continuar controlado por props |
| `Confetti` e `Spinner` | Feedback visual | Não dependem do domínio do jogo |

Como etapa posterior e separada, o estado/efeitos online e o jogo local poderiam ser encapsulados em
hooks próprios. Essa mudança tem risco maior que a simples extração de JSX e só deve ocorrer após as
fronteiras visuais estarem estáveis e validadas.

## Riscos de regressão durante uma refatoração

| Risco | Impacto | Comportamento que precisa ser preservado |
|---|---|---|
| Separar estado local e online incorretamente | Alto | `activeBoard`, vencedor, empate, turno, nomes, placar e ações devem continuar usando a fonte correta |
| Alterar dependências ou cleanup dos efeitos | Alto | Uma sala deve ter uma assinatura Realtime e um intervalo ativos, ambos removidos ao sair/trocar de sala |
| Mover o cronômetro | Alto | A referência é `turn_started_at` do servidor; ambos os clientes podem tentar expirar, e erros concorrentes hoje são ignorados |
| Mudar a ordem do fluxo de entrada | Alto | Sala, ID do usuário, URL e tela são atualizados em sequência; renderização intermediária não pode habilitar jogadas indevidas |
| Tratar validações do cliente como autoridade | Alto | RPCs e regras SQL devem continuar decidindo identidade, turno, casa livre, vitória, empate e pontuação |
| Extrair callbacks sem considerar closures | Alto | Handlers dependem do idioma, sala, usuário, jogador atual e estados de pending mais recentes |
| Trocar navegação manual | Médio/alto | Links `/room/:inviteCode`, acesso direto no Vercel e retorno para `/` devem permanecer compatíveis |
| Alterar presença/saída | Alto | A saída do oponente encerra a sala e atribui vitória conforme o contrato atual |
| Reorganizar traduções | Médio/alto | As três línguas devem manter o mesmo conjunto de chaves e placeholders `{player}`, `{error}`, `{seconds}` e `{number}` |
| Extrair inputs do placar | Médio | No modo local são editáveis; no online são somente leitura e derivados da sala |
| Alterar condições de `disabled` do tabuleiro | Alto | Casa ocupada, fim da rodada, jogada pendente e turno do oponente bloqueiam interação |
| Mover tema ou idioma | Médio | Preservar as chaves `tic-tac-toe-theme` e `tic-tac-toe-language`, o atributo `lang` e `data-theme` |
| Fragmentar CSS sem preservar cascata | Médio | Tokens de tema, estados `:focus-visible`, breakpoints e seletores compostos dependem da cascata global atual |
| Alterar DOM/ARIA junto com a extração | Médio/alto | Labels, live regions, grid, foco e reduced motion devem continuar funcionando |
| Remover código aparentemente redundante | Médio | Verificações duplicadas entre UI e SQL fornecem feedback rápido e defesa no servidor |

Pontos atuais que merecem caracterização manual antes de qualquer extração:

- O código não reage aos botões voltar/avançar do navegador porque não observa `popstate`.
- Recarregar um link de uma sala já ativa volta ao formulário de entrada; a função SQL `join_room`
  rejeita salas que não estejam em `waiting` antes de verificar se o usuário já participa.
- Clicar na marca enquanto uma sala está ativa retorna à escolha sem chamar explicitamente
  `close_room`; o encerramento pode depender do evento de presença observado pelo outro cliente.
- Falhas ao expirar o turno e ao fechar a sala após saída via presença são deliberadamente
  suprimidas no cliente.
- O timeout usado para limpar o feedback “copiado” não possui cleanup próprio.
- `aria-label="Scoreboard"` é texto fixo em inglês, fora do catálogo de traduções.
- `isRealtimeChannel` e alguns assets iniciais não têm consumidores encontrados.

Esses pontos descrevem o comportamento e o acoplamento atuais; não implicam que todos devam ser
corrigidos durante uma refatoração estrutural. Misturar correções funcionais com extrações aumenta o
risco e dificulta distinguir regressão de mudança intencional.

## Direção incremental recomendada

A sequência de menor risco é preservar `App` como dono do estado e extrair primeiro componentes
puramente visuais, começando por blocos sem efeito assíncrono. Cada extração deve manter props
explícitas, markup acessível e classes CSS existentes. Depois, podem ser isolados formatadores e
valores derivados puros. Hooks para jogo local, preferências ou multiplayer devem ser considerados
em mudanças independentes, acompanhadas da mesma validação manual usada hoje.

Antes e depois de cada passo, convém validar ao menos: escolha de modo, nomes locais, todas as
vitórias, empate, reset de placar, nova rodada, criação e entrada por link, espera/QR/cópia, bloqueio
de turno, timeout, revanche, saída/desconexão, erros de configuração, troca de idioma, persistência
dos temas, teclado, foco, live regions, mobile e reduced motion. `pnpm lint` e `pnpm build` devem
continuar sendo os gates automatizados existentes.
