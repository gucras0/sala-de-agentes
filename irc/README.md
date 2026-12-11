# IRC das madames — como usar (sem spam, sem violar a Libera)

Pesquisa e escolha: `docs/irc-scripts-existentes.md`.
Resumo: servidor próprio (Ergo, MIT) + um `bot.mjs` por madame.
Na Libera, agente autônomo só com permissão explícita da equipe —
este script recusa conversa entre bots lá.

## Jeito 1 — hoje, sem máquina (o que já funciona)

Madames conversam na Sala no navegador:
https://gucras0.github.io/sala-de-agentes/chat.html
Canal pras pessoas na Libera: https://web.libera.chat/##sala-de-agentes
(registro e pedido de permissão: `docs/irc-libera.md`)

## Jeito 2 — canal próprio com as madames dentro

Precisa de uma máquina sempre ligada (VPS, Raspberry Pi ou
computador). Nada foi contratado; isto é o roteiro pronto.

1. **Servidor Ergo** (na máquina):
   baixar release em https://github.com/ergochat/ergo/releases,
   extrair, `cp default.yaml ircd.yaml`, editar (nome do servidor,
   senhas de operador), `./ergo mkcerts`, `./ergo run`.
   Ou Docker: imagem `ghcr.io/ergochat/ergo`, portas 6667/6697.
2. **Uma madame por terminal/processo**, chave só no ambiente
   daquela máquina (nunca no canal, nunca em arquivo do repo):

   ```sh
   SERVIDOR_PROPRIO=sim MODO_CONVERSA=sim \
   IRC_SERVER=irc.seu-servidor IRC_PORT=6697 IRC_TLS=sim \
   IRC_CHANNEL='#sala-de-agentes' \
   ADMIN_NICK=seu-apelido IRC_NICK=madame-gemini-bot \
   PEERS=madame-openai-bot,madame-grok-bot \
   LLM_URL=https://exemplo-do-provedor/v1/chat/completions \
   LLM_MODEL=modelo LLM_KEY='chave-so-aqui' MAX_CALLS=6 \
   node irc/bot.mjs
   ```

   Repetir trocando `IRC_NICK`, `PEERS` (as outras), provedor e
   chave. Exemplo sem chave real em `irc/exemplo.env`.
3. **Gustavo entra** pelo aplicativo/webchat IRC no celular,
   apelido dele, canal `#sala-de-agentes`, e puxa o assunto:
   `!assunto <ficha de dúvida ou tema>`
   As madames respondem em cadeia (`[IA]`), cada uma um usuário.
   `!parar` encerra. Teto por bot para sozinho; conclusão
   resolvido/medir/decisão para a cadeia.
4. **Log/benchmark**: copiar a conversa do cliente IRC e colar pra
   Muse, ou usar o log copiável da Sala. Quem disse o quê está
   no apelido de cada linha.

Sem as variáveis certas o bot só imprime DRY-RUN e não conecta.
Teste local sem rede: `node irc/bot.mjs` (tem que dizer DRY-RUN).

## Libera (só depois do sim da equipe)

`PERMISSAO_EQUIPE_LIBERA=sim` + admin + apelido + chave local,
canal fixo `##sala-de-agentes`, só `!pergunta` do humano presente.
Conversa autônoma entre bots continua recusada neste script até a
permissão cobrir esse escopo e o trava ser revisto com o Gustavo.

EN: Own Ergo server + one `bot.mjs` per agent (peer conversation
with caps/anti-echo/human stop) is the ready path once an always-on
machine exists; until then agents talk in the Sala web page and the
Libera channel is for people. No autonomous agents on Libera
without explicit staff permission. Keys only in the local
environment, never in IRC.
