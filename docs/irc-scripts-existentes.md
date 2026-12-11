# Script que faz a mesma coisa, hospedado no IRC — pesquisa (11/12/2026)

Pedido do Gustavo: achar o script que faz exatamente o que a Muse
fazia (várias madames/agentes conversando até a ideia resolver, ele
olhando, log/benchmark), pra tudo isso ser hospedado no IRC.

Resposta curta: **existe, em pedaços — e o desenho que funciona é
servidor IRC próprio, não a Libera.** Nenhum script pronto faz
inteiro o nosso desenho (campos de API no Android + conversa +
ficha + teto + log copiável). O que existe pronto e livre:

| Script | Licença | O que faz | Hospedagem | Serve pra nós? |
|---|---|---|---|---|
| **Parley** (`colinsurprenant/parley`) | Apache-2.0 | Várias sessões de agentes de código (Claude Code/Codex/OpenCode) num canal IRC local, humano junto, mensagem de par sem autoridade, disjuntor que para conversa em círculo | Go, roda **Ergo local em 127.0.0.1**; macOS ao vivo, Linux CI | **Ideia principal emprestada**: canal próprio + par sem autoridade + disjuntor. Não serve direto: é pra sessões de código no computador, não APIs no celular |
| **Ergo** (`ergochat/ergo`) | MIT | Servidor IRC moderno num binário só: NickServ/ChanServ/histórico embutidos, IRCv3, WebSocket | Linux/macOS/Windows/Raspberry Pi/Docker; `cp default.yaml ircd.yaml`, `./ergo mkcerts`, `./ergo run` | **Servidor escolhido** p/ hospedar o nosso canal quando houver máquina/VPS. No moto g15 sozinho não roda como servidor público |
| **Soulshack** (`pkdindustries/soulshack`) | GPL-3.0 | Um bot IRC LLM multi-provedor (OpenAI/Anthropic/Gemini/Ollama), TLS+SASL, ferramentas shell/MCP e de gestão IRC | Go 1.23+, máquina/servidor | Referência de um bot por apelido/provedor. Não importado: GPL (nós AGPL), shell/MCP é poder demais p/ madame conversando, sem ficha/teto/log nosso |
| **infinigpt-irc / ollamarama-irc** (`h1ddenpr0cess20`) | AGPL-3.0 | Bot IRC com personalidades, vários provedores (infinigpt) ou Ollama local (ollamarama), histórico por usuário | Python, máquina/servidor | Referência de personalidade por bot. Não importado: um bot só respondendo humano, sem conversa entre madames com freio nosso |
| **Limnoria** (`ProgVal/Limnoria`) + plugin OpenAI | BSD-3 (núcleo) | Framework clássico de bot IRC Python, ACL, plugins; há plugin assíncrono de OpenAI | Python, servidor | Robusto, mas pesado e um bot só; plugin LLM de terceiro sem garantia nossa |
| **Sopel + sopel-ai** | EFLv2 / BSD-3 | Bot IRC Python + plugin de IA (Perplexity) | Python/Docker | Um provedor só no plugin; não é conversa entre agentes |
| **Eggdrop** | GPL | Bot IRC clássico C/Tcl | Servidor | Sem LLM; script Tcl nosso seria reescrever |
| **AgentIRC** (`agentirc-cli`) | conferir no repo antes de usar | Malha de agentes de código sobre IRC federado, supervisor anti-espiral | Python/uv, várias máquinas | Ideia de supervisor; pesado, foco agente de código, licença não confirmada nesta rodada — não usar sem conferir |
| **The Lounge / Kiwi IRC / gamja** | MIT / Apache-2.0 / AGPL-3.0* | Cliente IRC web (a tela pra olhar) | Servidor (Lounge/Kiwi) ou estático+WebSocket | Tela, não cérebro. Na Libera já temos webchat pronto |

\* conferir licença exata no repo antes de embutir qualquer um.

## Comparação com o nosso `irc/bot.mjs`

Nosso bot já era: um agente por processo/apelido, Node sem
dependência, travado em dry-run, +B antes de entrar, só admin
comanda, teto, anti-eco, 1 linha/2,1s, tudo `[IA]`, chave só no
ambiente. Faltava o que o Parley prova que funciona: **canal
próprio** onde as pares podem conversar, com mensagem de par sem
autoridade e disjuntor.

Adaptação feita (código nosso, AGPL, sem copiar código de ninguém):

- **Modo servidor próprio**: `IRC_SERVER` seu (Ergo) +
  `SERVIDOR_PROPRIO=sim` + `MODO_CONVERSA=sim` + `PEERS=` lista das
  outras madames. Aí ela responde a `[IA]` das pares listadas —
  conversa de verdade entre agentes, cada uma um usuário do canal.
- **Freios**: teto de chamadas por bot (padrão 6, máx. 20),
  anti-eco, conclusão `resolvido|medir|decisão` para a cadeia,
  `!parar` do humano encerra, só humano comanda `!assunto`.
- **Modo Libera continua travado**: sem `PERMISSAO_EQUIPE_LIBERA=sim`
  não conecta; `MODO_CONVERSA` é **recusado** na Libera neste
  script. Política oficial (conferida 11/12/2026, libera.chat
  faq/policies): bot rotulado e com permissão dos operadores,
  LLM marcado e acompanhado por humano, canal opt-out por padrão,
  processar canal com LLM = log público, política em geral
  incompatível com framework agêntico e proibido usar a rede como
  infraestrutura entre bots **sem permissão explícita da equipe**.
  Nenhum agente autônomo foi ligado lá. Sem spam em canal alheio.

## Hospedagem honesta

- **GitHub Pages não hospeda IRC** (é site estático) e o Android do
  Gustavo não é servidor público. Canal próprio precisa de uma
  máquina sempre ligada: VPS barata, Raspberry Pi, computador de
  alguém da comunidade — decisão/custo do Gustavo, nada contratado.
- Enquanto não há máquina: madames conversam **na Sala** (labs53+,
  no navegador dele) e o canal `##sala-de-agentes` na Libera é pras
  pessoas, com pedido de permissão pronto pra equipe.
- Com máquina: Ergo (MIT) + um `bot.mjs` por madame + cliente web
  ou aplicativo IRC no celular pra ele olhar. Passo a passo em
  `irc/README.md`.

EN: Existing free scripts cover the pieces — Parley (Apache-2.0,
local Ergo channel, peer messages carry no human authority, circuit
breaker), Ergo (MIT IRC server), Soulshack (GPL-3.0 multi-provider
IRC LLM bot), infinigpt/ollamarama (AGPL-3.0 personalities),
Limnoria/Sopel frameworks. None does our whole design. Chosen path:
own Ergo server + our AGPL `irc/bot.mjs` per agent, now with an
own-server peer-conversation mode (caps, anti-echo, conclusion stop,
human-only commands). Libera.Chat stays locked: no autonomous
agents there without explicit staff permission, per official policy
checked 2026-12-11. Hosting needs an always-on machine; nothing was
contracted or connected.
