## labs121 — 11/12/2026

- JS lesson incorporated: single cap-enforcing registration before fetch across chat/benchmark/summarizer/key-test/interface (day+pocket+window; over cap, no call leaves), plus 30s idle timeout on local generation (silent worker is shut down, queue never deadlocks). Android unproven.

## labs120 — 11/12/2026

- Fichinha call sites: IBM Watson IAM token request now registers like the chat request (2 fetches = 2 records; cached token = no IAM fetch, no record), and callProvider refuses to fetch without onChamada registration. Android unproven.

## labs118 — 11/12/2026

- 🆓 Local madame field fixes: streaming progress (chars/elapsed/first chunk), 4500-char prompt cap with marked cut, 400-token reply cap, ready announced once, idempotent sanitizer. Android unproven.

## labs117 — 11/12/2026

- 🆓 Mahhala, ngaphandle kwesabelo — umadame wendawo kudivayisi yakho: SmolLM2 360M (~210 MB) · Qwen2.5 0.5B (~270 MB) · Qwen2.5 1.5B (~880 MB), Apache-2.0, WebGPU, zero API. Android unproven.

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

## labs101 — 11/12/2026
- Batch: whole round in one call, rotating companies, honest voices, no quota bypass. Android unproven.

## labs97 — 11/12/2026
- i18n: 📋 Kopisha lo mlayezo · 834+163

## labs100 — 11/12/2026
- Real usage/cache tokens; cache>0 criterion. Android unproven.

## labs96 — 2026-12-11
- Audited benchmark shipped together with the parallel front already in the tree. Android unproven.

## labs95 — 2026-12-11
- Debate benchmark audited: useful vs wasted requests (quota/error/echo), same input repeated 3× to decide, variation shown, configs never mixed, zero-call debates excluded, before/after only with 3+ clean debates each side, real API tokens incl. cached when reported (else labelled estimate), quality as pass/fail gatekeeper, not a grade. Android unproven.

## labs94 — 11/12/2026
- 📊 labs94 · 710+162

## labs93 — 11/12/2026
- 🪙 labs93 · 704+162

## labs92 — 11/12/2026
- ⛔ i-quota iphelile isikhathi eside kule modeli — ngaphandle kuze kube yisikhathi esishiwo, ngaphandle kokulinda noma ukuzama futhi. · 700+162

## labs91 — 11/12/2026
- ⏳ Isabelo sigcwele — silinde ukuqhubeka sodwa. Misa konke kukhansela ukulinda. · 699+162

## labs90 — 11/12/2026
- i18n: 🧹 Hlanza ingxoxo · ZIP · 698+162

# CHANGELOG — labs89

## labs89 — 11/12/2026

- labs89 — inguqulo yokugcina, ukuhumusha okuphelele kwesixhumi esibonakalayo ngezilimi ezingu-37, isikhethi sesiPutukezi/isiGuarani/isiNgisi kuqala, isiHeberu RTL.

# CHANGELOG — labs71

## labs71 — 11/12/2026

- 💬 Igumbi lezintokazi: 37 · 📖 Isifundo se-Google — ukhiye wamahhala neGumbi lonke, isinyathelo ngesinyathelo ocingweni
- ❌ Akusebenzanga? Chofoza lapha · 👀 Bona amathikithi · 💡 Phakamisa umbono
- 🏁 I-benchmark yezintokazi (ikhadi elifanayo, lisebenzisa ithokheni)

[CHANGELOG pt/en](CHANGELOG.md)
