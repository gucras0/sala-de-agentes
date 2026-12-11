## labs121 — 11/12/2026

- JS lesson incorporated: single cap-enforcing registration before fetch across chat/benchmark/summarizer/key-test/interface (day+pocket+window; over cap, no call leaves), plus 30s idle timeout on local generation (silent worker is shut down, queue never deadlocks). Android unproven.

## labs120 — 11/12/2026

- Fichinha call sites: IBM Watson IAM token request now registers like the chat request (2 fetches = 2 records; cached token = no IAM fetch, no record), and callProvider refuses to fetch without onChamada registration. Android unproven.

## labs118 — 11/12/2026

- 🆓 Local madame field fixes: streaming progress (chars/elapsed/first chunk), 4500-char prompt cap with marked cut, 400-token reply cap, ready announced once, idempotent sanitizer. Android unproven.

## labs117 — 11/12/2026

- 🆓 Free, no quota — local madame on your device: SmolLM2 360M (~210 MB) · Qwen2.5 0.5B (~270 MB) · Qwen2.5 1.5B (~880 MB), Apache-2.0, WebGPU, zero API. Android unproven.

## labs116 — 11/12/2026

- PT: labs116 — API local no computador/celular: provedor próprio aceita http em localhost e IP privado da rede local (192.168/10/172.16–31) pra celular chamar Ollama/LM Studio no computador no mesmo Wi-Fi; endereço público continua https. Chamada declara espaço local/loopback pro Chrome pedir permissão de rede local; guia docs/api-local-computador-celular.md com CORS, firewall, autenticação, Termux/moto g15 e teste teto 1. Android/CORS/LAN não validados sem campo.
- EN: labs116 — local API on computer/phone: own provider accepts http on localhost and private LAN IPs so a phone can call Ollama/LM Studio on a computer on the same Wi-Fi; public addresses still require https. Calls declare local/loopback address space for Chrome local-network permission; guide covers CORS, firewall, authentication, Termux/moto g15 and ceiling-1 test. Android/CORS/LAN unproven.

## labs115 — 11/12/2026

- EN: labs115 — cap messages in human language (“your key already used X of Y calls today (local day) on this device”), real capDia from the planner, plural wording for two keys from the same provider, and baseline corrected: scenario A is cost of producing speeches (unequal speeches), coordination only when speeches are equal; sequential growing pool, estimated tokens labeled separately, prefix-cache limitation written, quality outside the mock. Proof order: baseline > outside person > mock > human reading > 3-and-3. Android unproven.
- PT: labs115 — mensagens de limite em linguagem de pessoa (“sua chave já usou X de Y chamadas hoje (dia local) neste aparelho”), capDia real do planner, plural para duas chaves do mesmo provedor, e baseline corrigida: cenário A é custo de produzir falas (falas desiguais), coordenação só igualando falas; pool sequencial crescente, token estimado rotulado separado, limitação de cache de prefixo escrita, qualidade fora do mock. Ordem de prova: baseline > pessoa de fora > mock > leitura humana > 3 e 3. Android não validado por CI.

## labs114 — 11/12/2026

- EN: labs114 — ask the server for quota before talking, only where official docs report it without generation (OpenRouter key/free-model remaining, DeepSeek balance); other providers say not reported instead of inventing. Touch consent, restricted mode blocks, dedupe and 12-query cap, erase clears status. Android/CORS unproven.
- PT: labs114 — perguntar cota ao servidor antes de conversar, só onde a documentação oficial informa sem gerar texto (OpenRouter chave/modelos grátis restantes, DeepSeek saldo); outros provedores dizem que não informam em vez de inventar. Toque é consentimento, modo restrito bloqueia, dedupe e teto de 12 consultas, apagar limpa o status. Android/CORS não provados.

## labs113 — 11/12/2026
- Camadas com critérios antes: aviso 80% do cap do bolso/dia na UI não bloqueia; sub-orçamento esgotado pula madame e bolso segue só no normal, não batch; utilidade/repetição de intenção é heurística local 0 chamada; topologia grupos/contexto esparso muda entrada, leitura separada, saída token separada e não finge economia de requisição; teto de latência mock desperdiça sem contar útil; Retry-After vale porque callProvider expõe header desde labs112. Benchmark saída separada requisições × tokens. Android não validado por CI.
- EN: labs113 — 80% pocket-cap warning without blocking; mock layers for sub-budget skipping, latency ceiling, sparse topology token output separate from requests, and local utility/intent-repetition stop. Android unproven.

## labs112 — 11/12/2026
- Docs APIs auditado: callProvider já lia Retry-After numérico e usage/cache real; defeito era Retry-After em data HTTP ignorado e header exato perdido se mensagem dissesse retry sem tempo. Agora header manda, mensagem é fallback, erro carrega retryAfterSegundos e rate-limit restante/reset quando provedor manda. Mock local: sub-orçamento/custo por madame somando teto, parada por utilidade local 0 chamada, cache prefixo só conta com usage real + preço fornecido; sem usage custo=null, sem promessa. Cache economiza token/preço, não requisição. Android não validado por CI.
- EN: labs112 — Retry-After header now wins over message fallback, including HTTP-date values; mock per-madame sub-budget, local utility stop, and prefix-cache cost only from real usage plus supplied prices. Android unproven.

## labs111 — 11/12/2026
- NegotiationGym/IBM governança só mock, não ligado ao real: teto parada primária, auto-ajuste local de prompt por novidade com 0 chamada extra, parse isolado tolerante, canal público com resumo local e privado fora, contrato orçamento prioridade/confiança, planner classifica uma-resolve×debate por regra local, sobra realoca só no mesmo bolso sem furar cap, confiança de novidade bloqueia terceira chamada. IBM oficial confirma governança/controle de custo/política em watsonx Orchestrate/governance; contrato prioridade/confiança da Sala é desenho nosso, não produto IBM. Real só com leitura humana e medição. Android não validado por CI.
- EN: labs111 — NegotiationGym/IBM governance lessons as mock only, not wired to real conversations: ceiling-first stop, local novelty prompt adjustment with zero extra calls, tolerant isolated parsing, public/private local summary, budget priority/confidence contract, local one-vs-debate classification, same-pocket reallocation under cap, novelty-confidence blocking a third call. Android unproven.

## labs110 — 11/12/2026
- Auditoria storage/hash (DeepSeek): chaveBloqueioMadame nunca foi chave crua — provedor+endpoint+impressão; impressão vira FNV-1a 64-bit sem comprimento (antes 32-bit com comprimento). Apagar chaves também remove o registro do bolso daquela impressão em sala-orcamento-bolsos (janela é só timestamp, fica). Log guardado agora sanea na entrada: chave colada por engano não entra crua em sala-chat-log. Benchmark/opt-in, reprise, interface/sessão auditados: sem chave crua por desenho; cópia conhecida saneada ao apagar (labs109). Tickets #1–#7 conferidos antes, todos do Gustavo. Android não validado por CI.
- EN: labs110 — key fingerprint is 64-bit without length, delete-keys also removes that pocket record, and the stored log is sanitized on entry. Android unproven.

## labs110 — 11/12/2026
- Literatura MAD/NegotiationGym auditada e mock baseline de coordenação: madame única com todo o contexto × debate N madames com contexto distribuído, mesmo orçamento rodadas/teto, contando requisições tentadas/úteis e desperdício. Mock 1/4: única 1 chamada, debate 3, custo de coordenação +2; batch debate 1 chamada/3 falas, custo em requisição 0. Não mede qualidade/acerto/voz própria. Cascata/cache scheduler reais não entram sem medição: cache economiza token/preço, não requisição; cascata pode somar chamada. Android não validado por CI.
- EN: labs110 — mock coordination baseline: single madame with all context vs N-madame debate with distributed context under the same round/ceiling budget, counting attempted/useful requests and waste. No real cascade/cache scheduler without measurement. Android unproven.

## labs109 — 11/12/2026
- Apagar chaves de verdade (DeepSeek fechou escopo: usuário paga a própria chave, sem Pix/venda, AGPL): aviso na tela diz que extensão, script ou cópia falsa do site pode ler a chave guardada e que vazamento se revoga no provedor (37 línguas). “Apagar chaves guardadas” remove o cofre e sanea valor conhecido/padrões de chave em log, meta/sessão, reprise, benchmark, rascunho de atualização, interface e código guardados neste aparelho (registros sala-*), além dos campos/caixas na tela e do log em memória. Download/cópia fora do aparelho não apaga — dito na tela. Benchmark útil já é requisição desde labs104 (recorder labs107: batch 1 chamada/3 vozes = úteis 1, falas 3), provado em teste. Tickets #1–#7 conferidos antes, todos do Gustavo. Android não validado por CI; pessoa de fora sem ajuda continua a prova que falta.
- EN: labs109 — delete-keys now also sanitizes known key copies in on-device log/session/replay/benchmark/draft/interface/code records; screen warns extensions/scripts/fake site copies can read saved keys and leaks must be revoked at the provider. Android unproven.

## labs108 — 11/12/2026
- Correção do cap (DeepSeek): preflight hard cap é POR BOLSO/empresa, não total do aparelho — planned daquele bolso maior que o restante conhecido (500/dia por bolso neste aparelho) bloqueia só aquele bolso antes de chamar, sem gastar chamada dele; outro bolso livre (outra empresa/custom) segue e planned recalcula. Benchmark útil já é requisição desde labs104; guarda labs105 era suave confirmar porque outro bolso é outro bolso — agora duro por bolso, sem bloquear o outro. Mock: orçamento 500 planned 3 mesmo bolso = 0 calls; outro bolso livre segue com planned 2. Breaker de janela do aparelho e throttle eco local (anti-eco/nada-muda) intactos; júri fora de escopo. Android não validado por CI.
- EN: labs108 — hard-cap preflight is per pocket/company: a pocket whose planned calls exceed its known remaining daily budget is blocked before calling, other pockets continue. Android unproven.

## labs107 — 11/12/2026
- Executor/recorder/transporte puros (ideia transporte≠orquestração de Parley/Pantalk/Zchat/AgentChat/Muaddib/Smalltalk, código reimplementado, nada copiado sem licença): planner labs106 + executor de uma tentativa com callProvider injetado (classifica útil/vazio/formato/eco, erro sobe intacto) + recorder do benchmark (requisição útil ≠ fala útil, desperdício cota/erro/eco separado, uso real × estimativa) + transporte como interface (DOM ligado como antes; memória p/ teste; IRC só desenho desligado, sem socket/servidor/cloud e sem madame autônoma no Libera sem permissão da equipe). Tela/comportamento iguais. Mock: batch 1/3, vazio/formato desperdício, 429 primeira + outra livre assume mesma rodada no teto, default 1/4 planned 3 × 2/6 planned 6. Breaker local clean-room: preflight hard cap dia 500 + janela 20/h antes de chamar, conversa que não cabe bloqueia com 0 chamadas (mock 498+3 bloqueia; 3 conversas×3 cap 6/h bloqueia a 3ª). Tickets #1–#7 conferidos antes, todos do Gustavo. Android não validado por CI.
- EN: labs107 — pure executor/recorder/transport modules (transport≠orchestration idea, clean-room reimplementation, no unlicensed code copied): injected callProvider, useful-request vs useful-speech recorder, DOM transport unchanged, IRC interface off by design with no socket/server and no autonomous Libera agents without staff permission. Mock-tested. Android unproven.

## labs106 — 11/12/2026
- EN: labs106 — pure planner + mock lab (no DOM/network/key): planning used by chat, 3-madame mock 1/4 vs 2/6 vs batch counting attempted/useful/wasted requests, blind round same call count. Fixes labs105 call to unimported planned function. Android unproven.

## labs105 — 11/12/2026
- EN: labs105 — sanitizer/custom-provider audit: letters-only company keys and URL token parameters are redacted in log/ticket/replay/IRC; own-provider Base URL rejects credentials/query/fragment; benchmark input fingerprint distinguishes custom endpoints. Android unproven.

## labs104 — 11/12/2026
- EN: labs104 — Madame Meta / Muse Spark field: own API key field, muse-spark-1.3, official api.meta.ai endpoint, LLM_ key detection and meta: prefix, sanitizers, tutorial, honest pay-as-you-go pricing, 37 languages. Browser CORS and Android unproven without field test.
- EN: labs104 quota audit fixes: useful requests split from useful speeches (batch 1 call/3 voices = 1 useful request), empty/off-format replies count as waste, same-denominator summary, decide on clean debates, before/after never mixes batch with normal, batch generator quota death hands the round to another company inside the ceiling, daily budget counts conversation/summary/benchmark/key test/interface after local validation.

## labs103 — 11/12/2026
- EN: labs103 — version aligned in one place (CHAT_VERSION) and tests no longer pin version/string counts, only to measure quota saving 3x3. Site unchanged in scope per Gustavo. Android unproven.

## labs102 — 11/12/2026
- Recorded-conversation replay, always labeled not live, zero requests/key, sanitizer and delete; demo badge now just DEMO. Android unproven.

## labs101 — 2026-12-11
- Optional batch: whole round in one call, rotating between companies, honestly represented voices, no quota bypass. Android unproven.

## labs100 — 11/12/2026
- Real usage/cache tokens; cache>0 criterion. Android unproven.

## labs96 — 2026-12-11
- Audited benchmark shipped together with the parallel front already in the tree. Android unproven.

## labs95 — 2026-12-11
- Debate benchmark audited: useful vs wasted requests (quota/error/echo), same input repeated 3× to decide, variation shown, configs never mixed, zero-call debates excluded, before/after only with 3+ clean debates each side, real API tokens incl. cached when reported (else labelled estimate), quality as pass/fail gatekeeper, not a grade. Android unproven.

## labs94 — 11/12/2026
- 📊 labs94 · 710+162

## labs93 — 11/12/2026
- 🪙 Daily budget on this device · 704+162

## labs92 — 11/12/2026
- ⛔ quota exhausted for a long time on this model — out until the stated time, without waiting or retrying. · 700+162

## labs91 — 11/12/2026
- ⏳ Quota full — waiting to resume on its own. Stop everything cancels the wait. · 699+162

## labs90 — 11/12/2026
- i18n: 🧹 Clear dialogue · ZIP · 698+162

# CHANGELOG — labs89

## labs89 — 11/12/2026

- labs89 — final version, full interface translation in 37 languages, Portuguese/Guarani/English selector first, Hebrew RTL.

## labs79 — 11/12/2026
- **Resolvido dispara as outras (decisão do Gustavo 04:42):** campo labs78 com 8 madames logadas, teto 6 e 1 chamada só — `CONCLUSAO: resolvido` encerrou a cadeia, as outras 7 não falaram e parecia consenso sem ninguém mais opinar. Agora `resolvido` vira pergunta disparadora igual a `medir no aparelho`/`decisao do gustavo`: enquanto houver madame logada que ainda não falou na rodada e teto sobrando, a próxima recebe o disparador e o log diz "ainda não há consenso, faltam N madame(s) falar(em)". Consenso só é dito depois que todas da rodada falaram; teto de chamadas, anti-eco, erro da última e Parar tudo param a cadeia registrando "sem consenso". Consenso na conversa segue não sendo prova — prova é medição/teste. Junto: caixa visível **Você entra na conversa** — humano coloca input depois, no meio ou no fim, e continua interagindo: conversando, o texto entra como turno humano entre chamadas/rodadas e as madames respondem dentro do teto; parada, o botão reabre a sala com o texto como novo turno humano, com confirmação de teto/custo; Parar tudo segue mandando. Tickets abertos conferidos antes: #1, #2 e #3, todos do Gustavo, labs76, sem chave. Mesmo link de sempre. Android/moto g15 não validado sem campo dele.
- EN: labs79 — "resolved" now triggers the others (Gustavo's decision): field labs78 had 8 logged-in madames, cap 6, 1 call, and `CONCLUSAO: resolvido` ended the chain with 7 silent, looking like consensus nobody else voted on. Now resolved becomes a trigger question like the other conclusions while a logged-in madame has not spoken this round and cap remains; the log says there is no consensus yet. Consensus is only stated after everyone in the round spoke; cap, anti-echo, last-madame error and stop-all end the chain marked "no consensus". Consensus in conversation is still not proof. Also: a visible **You join the conversation** box — the human adds input later, mid- or post-conversation, and keeps interacting: while running it lands as a human turn between calls/rounds and the madames answer within the cap; when stopped, the button reopens the room with it as a new human turn; stop-all still rules. Same link as always. Android unproven.

## labs78 — 11/12/2026
- **Agentes faltantes + tutorial de chave de cada madame (Gustavo: vai pondo, vai atualizando; tutorial como o do Google):** campos novos Madame Perplexity (⚠️ paga, sem API grátis hoje), Madame Qwen (trial Singapura relatado), Madame Kimi (⚠️ recarga, sem tier grátis relatado), Madame MiniMax (trial relatado, não é grátis garantido), Madame Fireworks (trial incerto) e Madame Scaleway (trial relatado, cartão pode ser exigido) — todos com CORS não provado dito na tela, nenhum declarado funcionando sem campo no moto g15 com teto 1. Listas GitHub de APIs grátis foram pista, não prova; cruzado com fonte oficial/relato datado em `docs/agentes-faltantes-github-oficial.md`. Junto: seção buscável “Tutorial de chave de cada madame” dentro de Madames e chaves, carregada só ao abrir, 37 entradas (campos da tela, catálogo FreeLLMs, SambaNova/OpenRouter/Watson/Ollama local e provedor próprio) com site oficial, passo curto, onde colar, custo honesto e cartão/pagamento; chave nunca em chat/ticket/print. Tickets abertos conferidos antes: #1, #2 e #3, todos do Gustavo, labs76, sem chave. Mesmo link de sempre. Android/moto g15 não validado sem campo dele.
- EN: labs78 — missing agents plus a key tutorial for every madame: new fields for Perplexity (paid), Qwen (reported Singapore trial), Kimi (top-up), MiniMax (reported trial), Fireworks (uncertain trial) and Scaleway (reported trial, card may be required), all with unproven CORS stated on screen and none declared working without on-device field proof. GitHub free-API lists were hints, not proof. Searchable per-madame key tutorial (37 entries, lazy-loaded) with official site, short steps, honest cost and card notes. Same link as always. Android unproven.

## labs77 — 11/12/2026
- **Mais data mining da sessão no ticket (Gustavo 03:30 e 04:13: plugin de diagnóstico e no mínimo heat map):** diagnóstico próprio com whitelist fechada (etapa, classe de erro, contagens, provedores contados, faixas de tela/memória/tempo, família de navegador/SO, língua, restrito/benchmark) e heatmap 3×3 só por zona em memória da sessão, invisível na tela, sem conteúdo/coordenada fina/elemento; clique em campo de chave/texto não conta. Só sai no ticket clicado pela pessoa (seção humana + linha minerável DIAGX, integridade cobre o corpo) ou benchmark agregado opt-in (só zona mais clicada). Interruptor visível no rodapé; não-gravar, plugin desligado ou DNT/GPC param e zeram. Junto: saneador não apaga mais nome de IA seguido de dois-pontos, conclusão de uma madame vira pergunta disparadora pra outra que ainda não falou, botões copiar/colar/apagar/parar embaixo do assunto, sumarizadora lista todas as logadas e marca resumo velho, campo Madame NVIDIA com showroom buscável de modelos conferidos. Tickets abertos conferidos antes: #1, #2 e #3, todos do Gustavo, íntegros e sem chave. Teste da chave falsa fechado como passe parcial com ressalva (URL não conferida); reabertura com salvar ligado voltou preenchida. Android/moto g15 não validado sem campo dele.
- EN: labs77 — more session data mining in the ticket: own diagnostics plugin with closed whitelist plus 3x3 zone heatmap in session memory only, invisible, no content/fine coordinates/element, key/text field clicks never counted; leaves only in the clicked ticket (human section + minerable DIAGX line, integrity covers body) or opt-in aggregate benchmark. Footer switch; do-not-record, plugin off or DNT/GPC stop and zero it. Also: sanitizer no longer erases AI names before a colon, one madame's conclusion becomes a trigger question for another who has not spoken, copy/paste/erase/stop buttons below the topic, summarizer lists all logged-in madames and marks stale summaries, Madame NVIDIA field with searchable showroom of verified models. Android unproven.

# CHANGELOG — labs71

## labs71 — 11/12/2026

- 💬 The madames' room: 37 · 📖 Google tutorial — free key and the whole Room, step by step on a phone
- ❌ Didn't work? Click here · 👀 See tickets · 💡 Suggest an idea
- 🏁 Madames benchmark (same card, spends token)

[CHANGELOG pt/en](CHANGELOG.md)
