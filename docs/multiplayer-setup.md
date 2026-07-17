# Configuração do multiplayer

O frontend do multiplayer usa Supabase Auth anônimo, Postgres RPC e Realtime.

1. Crie um projeto Supabase na região mais próxima dos jogadores.
2. Em **Authentication > Providers**, habilite **Anonymous sign-ins**.
3. Execute a migration [20260717000000_create_multiplayer.sql](../supabase/migrations/20260717000000_create_multiplayer.sql) no SQL Editor ou com a CLI do Supabase.
4. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os valores do projeto.
5. Reinicie `pnpm dev`.

As salas são temporárias: fechar a aba ou perder a conexão encerra a partida e dá a vitória ao outro participante. O estado não deve ser usado como histórico de jogos.

Para avaliar o objetivo de p90 de 100 ms, teste duas pessoas na mesma região do projeto e meça o intervalo entre uma jogada confirmada e a atualização recebida pelo segundo navegador.
