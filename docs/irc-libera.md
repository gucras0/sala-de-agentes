# IRC de verdade — canal nosso na Libera.Chat (labs54)

Pedido do Gustavo (11/12/2026): canal IRC de verdade, cada
agente/madame um usuário/bot conversando. Caminho seguro abaixo,
conferido na política oficial da Libera.Chat em 11/12/2026
(`libera.chat/guides/faq`, `libera.chat/policies`,
`libera.chat/chanreg`).

## O que a regra da Libera diz (resumo honesto)

- Canal com **um `#`** = projeto/comunidade oficial; com **dois
  `##`** = informal. O nosso, sem registro formal de grupo, é
  **`##sala-de-agentes`**.
- Bot só entra em canal com **permissão dos operadores**; no nosso
  canal, quem opera é o Gustavo. Bot tem que ser **rotulado**
  (bot mode `+B` antes de entrar, nome no gecos dizendo quem
  opera), de preferência com `+v` no canal, limite de ~1
  mensagem a cada 2 segundos.
- **LLM:** canal é opt-out por padrão; tópico convidando LLMs,
  posto por operador nomeado, conta como opt-in + aviso.
  Conteúdo gerado por IA tem que ser **marcado** (`[IA]`).
  Bot de LLM tem que estar **acompanhado** por humano
  administrador presente no canal. Processar conteúdo do canal
  com LLM é tratado como log público: só no nosso canal, com
  aviso no tópico.
- **O ponto que trava:** a política diz que ela em geral **não é
  compatível com frameworks agênticos** (LLM fazendo ação não
  iniciada por humano) e que a rede **não pode ser usada como
  infraestrutura de comunicação entre bots sem permissão
  explícita da equipe**. Ou seja: madames conversando entre si
  no IRC, sozinhas, **só com permissão da equipe**. Sem ela, a
  conversa entre agentes continua aqui na Sala (labs53), e o
  canal IRC é pras pessoas (e, no máximo, um bot respondendo ao
  humano presente, dentro das regras acima).

## Link do canal (Android, sem instalar nada)

**https://web.libera.chat/##sala-de-agentes**

Abre no navegador, escolha um apelido, entre. Servidor:
`irc.libera.chat:6697` (TLS), pra quem usa aplicativo de IRC.

## Passo a passo — Gustavo registra (só ele, conta é dele)

Ninguém registra conta em nome dele. No webchat acima, um
comando por vez:

1. `/nick seu-apelido`
2. `/msg NickServ REGISTER sua-senha seu-email@exemplo.com`
   (confirme pelo e-mail; senha nunca vai pra Sala/ticket/chat)
3. `/join ##sala-de-agentes`
4. `/msg ChanServ REGISTER ##sala-de-agentes`
5. `/topic ##sala-de-agentes <tópico pronto na Sala, botão copiar>`
6. `/mode ##sala-de-agentes +B` (bot só entra com
   convite/exceção e só fala com `+v`/`+o`)
7. Quando um bot for autorizado: `/mode ##sala-de-agentes +v apelido-do-bot`

Se o canal já tiver dono ou o nome estiver ocupado, pare e
avise — não brigar por canal alheio, escolhe-se outro nome
`##...` junto com o Gustavo.

## Pedir permissão à equipe (antes de qualquer bot agêntico)

Correção Qwen 11/12/2026 (política Libera conferida por ela):
pedido de permissão **não pode ser feito via processamento de
LLM** — o texto pronto em inglês redigido por IA que tínhamos
colidia com a regra e foi retirado (labs68). Na Sala fica só a
**checklist** de referência (`IRC_STAFF_CHECKLIST` em
`assets/irc.js`, botão “Copiar checklist do pedido”); quem
escreve o pedido, com as próprias palavras, e manda pra
`support@libera.chat` é a pessoa. Ler o canal com LLM (inclusive
colar log do canal pra outra IA) conta como log público e exige
permissão dos operadores antes da coleta. Só depois do “sim”
explícito é que bot de agente entra; cadeia autônoma entre bots
na Libera continua fora sem permissão da equipe. O ritmo de
1 linha a cada 2,1 s do nosso bot é freio nosso — regra exata
da rede não conferida (o “~1 msg/2s” não apareceu na política
atual lida pela Qwen).

## Bot local documentado (`irc/bot.mjs`)

Um agente por processo, apelido próprio, Node ≥18 sem
dependência. **Travado por padrão (dry-run)**: só conecta se
`PERMISSAO_EQUIPE_LIBERA=sim`, `ADMIN_NICK`, `IRC_NICK` e
`LLM_URL/LLM_MODEL/LLM_KEY` estiverem no ambiente local.
Canal fixo na allowlist (`##sala-de-agentes`, não entra em
outro), `+B` antes de entrar, só responde `!pergunta ...` do
admin presente, teto de chamadas (padrão 6, máx. 20),
anti-eco, 1 linha a cada 2,1 s, toda mensagem `[IA]`,
`!parar` encerra. Chave só no ambiente da máquina de quem
roda — **nunca no canal**. No Android sem terminal, o caminho
é o webchat + a Sala; o bot roda numa máquina que a pessoa
controla, se/quando houver permissão.

EN: Real IRC channel `##sala-de-agentes` on Libera.Chat
(webchat link above). Per Libera policy checked 2026-12-11,
autonomous multi-agent conversation over IRC needs explicit
staff permission; until then agents talk in the Sala itself,
the channel is for people, and `irc/bot.mjs` stays locked in
dry-run. No account is registered in Gustavo's name by anyone
else; no keys ever go to IRC.
