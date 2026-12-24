# chat-frontend

Interface do Chat: salas públicas e conversas privadas 1:1 em tempo real.
Next.js 14 (App Router), Tailwind e Socket.IO. A API está em `chat-backend`.

## Como rodar

Com o backend no ar em `http://localhost:3005`:

```bash
cp .env.example .env.local    # NEXT_PUBLIC_API_URL
npm install
npm run dev                   # http://localhost:3000
```

## O que tem

- **Cadastro, confirmação por código e login.** Sem SMTP no backend, o código
  aparece no log da API. O código vale 15 minutos e pode ser reenviado (uma vez
  por minuto); quem tenta entrar sem ter confirmado vai direto para a
  confirmação.
- **Esqueci minha senha:** código por e-mail e senha nova em `/forgot-password`
  e `/reset-password`.
- **Sessão expirada:** qualquer 401 fora do login avisa e volta para a tela de
  entrar.
- **Conversas:** lista com a última mensagem, contador de não lidas e quem está
  digitando, ordenada pela atividade mais recente.
- **Salas públicas:** diretório com busca, criar sala, ver a sala sem entrar
  (as mensagens chegam ao vivo), entrar e sair.
- **Conversa privada:** busca de pessoas por nome ou e-mail; presença
  online/offline.
- **Mensagens:** tempo real, separadas por dia e agrupadas por autor,
  carregamento das antigas ao rolar para cima, editar e apagar as próprias
  (com confirmação), links clicáveis e aviso de "mensagens novas" quando você
  está lendo o histórico.
- **Participantes da sala:** quem está e quem está online, com atalho para o
  privado.
- O título da aba mostra quantas mensagens não lidas você tem.
- No celular, um painel por vez (lista ou conversa).

A cor indica o tipo de conversa: âmbar e `#` para sala pública, verde-azulado
para o privado e para as suas mensagens.

## Estrutura

- `src/contexts/ChatContext.tsx`: socket, estado das conversas e ações (envio
  por REST, recebimento pelo socket, ressincronização ao reconectar).
- `src/contexts/chatReducer.ts`: estado puro (mensagens deduplicadas por id,
  não lidas, digitando, presença).
- `src/components/chat/*`: barra lateral, diretório de salas, diálogos e a tela
  da conversa.
