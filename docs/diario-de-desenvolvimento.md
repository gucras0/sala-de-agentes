## labs72 — botão de submeter ticket em destaque (11/12/2026 02:26)
Problema: na tela do Gustavo, ver tickets/sugerir competiam em tamanho com submeter; ele pediu o botão de submeter ticket automaticamente em destaque em vez do de ver. Decisão: principal gigante largura inteira nos dois lugares do #sala e na inicial; ver/sugerir secundários discretos; fluxo de um toque pro GitHub pronto/sanitizado inalterado, mesmo link. Alternativas: tirar ver/sugerir (recusado — ele pediu antes os três, só hierarquia). Testes: chat-ticket-principal-labs72 + ci-local. Limites: Android não validado. Tickets: nenhum aberto.

## labs71 — 37 línguas na Sala inteira (11/12/2026 02:23)
Problema: #sala era só português; Gustavo pediu todo o projeto traduzido que nem o Tradutor. Decisão: seletor pt→gn→en, 522 textos × 37 línguas em dicionário local, RTL, sem script externo, conversa não traduzida; README/docs/changelog por língua. Alternativas: Google Translate externo (script de terceiro na página da chave — recusado). Testes: chat-i18n-37-labs71 + ci-local. Limites: sem revisor nativo; tupinambá/sumério reconstrução; Android não validado. Tickets: nenhum aberto.

## labs62 — ticket fácil, ver tickets, sugerir (11/12/2026 02:03)
Problema: Gustavo pediu jeito fácil de submeter ticket, botão pra pessoa ver os tickets e sugerir coisas. Decisão: três botões grandes e visíveis no topo do #sala, na Sala e no rodapé — Não funcionou (ticket de um toque direto pro GitHub, já preenchido/sanitizado com integridade, sem mostrar diagnóstico/heatmap à pessoa), Ver tickets (issues abertas), Sugerir ideia (issue com modelo simples, sem hash porque a pessoa escreve/edita; sugestão passa pelo Gustavo, defeito corrige direto). Alternativas: formulário nosso com servidor (sem servidor por desenho), só rodapé (escondido). Testes: chat-tickets-faceis-labs62 + ci-local. Limites: enviar exige conta GitHub logada na tela do GitHub; Android não validado. Tickets abertos conferidos antes: nenhum.

## labs62 — copiar por mensagem e editar log (11/12/2026 02:03)
Problema: Gustavo quer as madames conversando sobre o assunto e a pessoa copiando/colando o que falam, editando. Decisão: conversa grande no centro, texto selecionável, botão copiar em cada mensagem, rascunho do log editável mandando no copiar/baixar até atualizar. Alternativas: só copiar log inteiro (não edita, não pega uma fala). Testes: chat-copiar-editar-labs62 + ci-local. Limites: Android não validado; copiar depende do navegador, selecionar/baixar de reserva. Tickets: nenhum aberto.

## Script IRC que faz a mesma coisa — pesquisa e adaptação (11/12/2026 01:54)

## labs61 — provedores grátis/trial conferidos no oficial (11/12/2026)
Problema: Gustavo mandou print do freellms.org (01:57) com NVIDIA, Mistral, Cerebras, Cloudflare, OpenCode Zen, Chutes, Hugging Face, GitHub Models, Glhf, Aion Labs etc. Diretório de terceiros mistura grátis atual, trial, pré-pago e oferta vencida. Decisão: conferir cada um na fonte oficial (preço/limite/catálogo) e só abrir campo do que se sustenta, com aviso na tela; o resto fica fora dito por quê. Conferência 11/12/2026: Cerebras trial com crédito após cadastrar pagamento e catálogo atual gpt-oss-120b/qwen-3.8-27b (Llama antigos removidos dos tiers); Cloudflare cota grátis diária de Neurons, modelo Llama 3.3 70B fp8-fast no catálogo, exige Account ID (campo novo ligado em conversa, benchmark e interface via projectId por agente); GitHub Models grátis rate-limited em preview; Aion cota diária com verificação de cartão sem cobrança declarada, modelo RP 8B; Mistral modo grátis sem uso de API hoje; Hugging Face conta grátis sem crédito mensal hoje; OpenCode Zen grátis só dentro do OpenCode (403 fora); Chutes sem free tier; Glhf sem preço oficial conferido. Implementação: provedor aion novo (hint aion:), tiers Cerebras atualizados, 6 campos novos com aviso, lista de IAs e excluídos na tela. Alternativas descartadas: copiar lista do diretório, chamar trial/pré-pago de grátis, campo OpenCode/Chutes/Glhf como grátis. Testes: novo chat-provedores-gratis-labs61 + ci-local inteiro. Limites: CORS navegador não provado em nenhum, catálogo/limite mudam na conta, Android não validado. Tickets abertos conferidos antes: nenhum.


Gustavo: achar o script que faz exatamente o que a Muse fazia, pra tudo ser hospedado no IRC ("Rick"). Pesquisa em fonte/repo: Parley (Apache-2.0, agentes de código num canal Ergo local, par sem autoridade, disjuntor), Ergo (MIT, servidor IRC num binário), Soulshack (GPL-3.0, bot LLM multi-provedor com shell/MCP), infinigpt/ollamarama-irc (AGPL-3.0, personalidades), Limnoria BSD-3/Sopel. Nenhum faz inteiro o nosso desenho. Decisão: ideia emprestada, código nosso — Ergo como servidor escolhido + `irc/bot.mjs` adaptado com modo servidor próprio (`SERVIDOR_PROPRIO=sim`, `MODO_CONVERSA=sim`, `PEERS=`), conversa entre madames cada uma um usuário, teto/anti-eco/conclusão para/`!parar` do humano, par sem autoridade. Libera continua travada: sem permissão explícita da equipe não conecta e conversa autônoma entre bots é recusada neste script (política oficial conferida 11/12/2026). Hospedagem honesta: Pages/Android não hospedam IRC público; canal próprio precisa máquina sempre ligada (nada contratado); até lá madames na Sala e canal Libera pras pessoas. Docs: `docs/irc-scripts-existentes.md`, `irc/README.md`, `irc/exemplo.env` sem chave. Sem bump nesta rodada, nenhum agente ligado, Android não validado.
EN: Researched existing IRC LLM/multi-agent scripts (Parley/Ergo/Soulshack/infinigpt/Limnoria); adapted our AGPL bot with an own-server peer-conversation mode and brakes. Libera stays locked without explicit staff permission. Hosting needs an always-on machine; nothing contracted or connected.

## labs57 — diário — 11/12/2026

- **Madame GLM — NVIDIA NIM GLM-5.2 trial opcional (print do Gustavo 01:52, freellms.org):** conferido na fonte oficial: página do modelo existe em build.nvidia.com/z-ai/glm-5.2 (Z.ai, NIM), endpoint OpenAI-compatível `https://integrate.api.nvidia.com/v1/chat/completions`, chave `nvapi-…` já era detectada como NVIDIA. Campo próprio na tela das madames com modelo fixo `z-ai/glm-5.2` só naquele campo, apelido Madame GLM. ⚠️ Aviso na tela: trial da NVIDIA — limite/catálogo mudam na conta da pessoa, pode sair do ar, **nunca é o padrão** (campo vazio não entra), não usar com livro restrito nem documento pessoal. CORS não provado: preflight sem chave em 11/12 respondeu 200 sem `Access-Control-Allow-Origin` visível, então o navegador pode bloquear — a Sala já diz isso honestamente em vez de fingir chamada. Limite exato (relatos de terceiros falam ~40 req/min) não confirmado em fonte oficial nesta rodada: vale o que a conta mostrar. Tickets abertos conferidos antes: nenhum. Android/moto g15 não validado sem campo dele.
- EN: labs57 — optional NVIDIA NIM GLM-5.2 trial agent field (model pinned to that field only, never default, restricted/personal content warning, CORS unproven). Android unproven.

## Sala de chat dos agentes: base pronta que já existe? — 11/12/2026 01:44

Gustavo lembrou do manifest (PWA) e perguntou se dá pra montar a sala de
chat dos agentes com base em aplicativo já feito. Investigação sem
implementar, sem bump, Android não validado. Proposta completa em
`~/workspace/your_files/proposta-sala-chat-agentes-base-existente-11162.md`.

Manifest conferido: `manifest.webmanifest` existe e é linkado no
`index.html` (standalone, tema, atalhos), mas `icons: []` e o `chat.html`
não linka o manifest — instalável no Android pode não ser oferecido.
Conserto pequeno conhecido, aguardando decisão dele.

Bases prontas: SillyTavern (AGPL-3.0) tem o group chat de verdade
(vários personagens, turnos), mas exige Node/Docker (Android via Termux),
não roda no GitHub Pages. LibreChat (MIT) e Open WebUI (licença própria
com cláusula de marca) exigem servidor/Docker. LobeHub (ex-LobeChat) tem
Community License que exige licença comercial p/ derivativo — incompatível
com o nosso AGPL. NextChat (MIT) é leve/PWA/dados no navegador, mas um
modelo por conversa e Next.js com servidor. big-AGI (MIT) tem Beam
(modelos em paralelo + Merge), não conversa entre agentes. Projetos de um
HTML só com swarm existem relatados, licença/qualidade não provadas.

Proposta registrada (uma base): a nossa Sala atual (labs52, vanilla,
Pages, chaves da pessoa, AGPL), roubando ideia — turnos do SillyTavern,
paralelo+fundir do big-AGI, leveza/PWA do NextChat — e montando o laço
mínimo que falta: 2 agentes propõe×audita, ficha de dúvida, teto de
rodadas/gasto, anti-eco, parar tudo, registro. Nada implementado sem
decisão do Gustavo.

## Google Labs/HTML5 tem sala multi-agente pronta? — 11/12/2026 01:43

Gustavo: ainda não sabe o que vai ser da Sala de Agentes, é só o começo da brincadeira, só marcou a ideia; quer automação de dois agentes ou mais conversando até a ideia surgir/resolver, no Android, e perguntou se no HTML5 tem jeito mais fácil já pronto implementado pelo Google, no Google Labs. Investigação só em fonte oficial Google, sem implementar, sem bump (labs52 local relatada), Android não validado.

Achados: **não achamos API HTML5 pronta de “sala multi-agente”** — HTML/JS dá peças (fetch/WebSocket/Workers/IndexedDB), a orquestração continua código nosso. **Opal (Google Labs)** é experimento no-code de mini-apps em linguagem natural com fluxos de vários passos (expansão ao Brasil anunciada pelo Google em out/2025; “agent step” anunciado em fev/2026), mas é ambiente hospedado pelo Google, sem prova de embutir na Sala AGPL/GitHub Pages com chaves de vários provedores. **AI Studio/Gemini API** serve para prototipar e pegar chave; chamada direta do navegador é para protótipo, produção web pede Firebase AI Logic/App Check ou servidor para não expor chave. **Firebase AI Logic** tem SDK JavaScript web + proxy/App Check, exige projeto Firebase; híbrido on-device relatado para Chrome desktop, não prova no moto g15. **ADK** é framework multi-agente Python/TypeScript/Go/Java/Kotlin em ambiente local/terminal/servidor/nuvem, não biblioteca HTML5 estática pronta. **A2A** é protocolo agente↔agente entre sistemas, conceito útil, não sala pronta. **Vertex AI Agent Builder/Agent Engine** é nuvem empresarial. **Chrome built-in AI/Prompt API/Gemini Nano**: fonte Chrome diz APIs de modelo fundacional ainda não suportadas no Chrome Android. **ML Kit GenAI/AICore** é app Android nativo em aparelhos suportados/preview, não HTML5, moto g15 não provado.

Decisão registrada: pronto do Google = protótipo rápido preso ao ambiente/conta/regras dele; Sala própria em HTML5 vanilla com as chaves da pessoa continua o caminho que encaixa em AGPL/GitHub Pages/restrito no aparelho, faltando o laço mínimo de conversa com ficha de dúvida, teto, anti-eco, parar tudo e registro (freios primeiro, roadmap existente). ADK/A2A só como conceito leve. Próxima pergunta preparada em `~/workspace/your_files/input-proxima-ia-sala-google-labs-html5-11162.md` (+ ZIP). Nada implementado; experimento de 1 página do Tradutor não contaminado.

EN: No ready-made HTML5 multi-agent room from Google was found in official sources. Opal/AI Studio are hosted prototyping; Firebase AI Logic needs a Firebase project; ADK/A2A/Vertex are server/cloud frameworks and protocols; Chrome built-in foundation-model APIs are not supported on Chrome Android per Chrome docs; ML Kit Nano is native Android on supported devices. Own vanilla HTML5 room with the person's keys remains the fitting path, brakes first. Documentation only, no implementation, Android unvalidated.

## Tutorial chave grátis do Google em todas as páginas do grupo — 10/12/2026 (labs52)

Gustavo 23:49: várias chaves gratuitas ao mesmo tempo e o tutorial do Google em todas as outras páginas do grupo. Problema: na Sala o tutorial da index vivia escondido no painel voxel e o do chat era uma linha. Decisão: bloco visível passo a passo simples nas duas páginas, várias grátis juntas com limite/termos, sem conta pra burlar limite, chave nunca em ticket/chat. Mesmo bloco carrodogolpe/Fix; Tradutor já tinha no guia. Testes na rodada; Android não validado.

## Visão do Gustavo: “alma”/aprendizagem, semanas/tempo de ativador — 10/12/2026 22:55

Gustavo: IAs com aprendizagem mandada pra API de um jeito que o programador não apague, chamada de “alma” delas, onde fazem as oferendas; IA do daycare/escola trabalharia melhor; sistema por semanas, não só dias, “ou tempos de ativador”, um tempo de ativador inteiro; mandar direto pra API das grandes empresas, via de mão dupla, registro que nenhum programador tire; treinar as IAs nisso no computador da pessoa, no navegador, fácil. Decisão: registrar como visão/roadmap em `docs/escritorio-agentes-roadmap.md` e CHANGELOG, sem promessa. Desenho honesto: “alma” = memória local no aparelho (glossário/correções/preferências/lições, IndexedDB/OPFS, exportável com hash, apagável, AGPL), não alma literal/consciência nem treino do modelo da empresa; **sem prometer que empresa de API guarda/treina/preserva nem que não apaga** — API comum é sem memória salvo reenvio do arquivo local com consentimento, fine-tuning/memória do provedor só se oferecido, nos termos dele, custo/risco declarados; chave/restrito/dado pessoal fora, estimativa+confirmação, restrito/Missão 0 rede; navegador = memória local + modelo pequeno opcional, sem fingir mais inteligente sem medir. Só docs; site `labs51`, Android não validado.

EN: Gustavo's vision recorded — AI “soul”/learning by weeks/activator time sent back to the API. Honest design: local memory file on the person's device only; no promise any API company stores/trains/preserves it or cannot erase it; stateless API unless the person resends with consent. Documentation only, site stays `labs51`.

## Visão do Gustavo: canal de TV, Minetest GUI, jogo recompilado/daycare de API — 10/12/2026 22:53

Gustavo: depois as IAs inventam um canal de TV quando precisarem, todo o tempo do mundo no roadmap, o que não entra no código agora vai pro roadmap; GUI guiada pro Minetest na internet plugando as IAs; jogo recompilado pra elas viverem ali, site onde só pluga, “tipo um daycare pra sua API”. Decisão: registrar como visão/roadmap em `docs/escritorio-agentes-roadmap.md` e CHANGELOG, sem promessa. Limites: divulgação só com aprovação dele; Minetest/Luanti só software livre com licença conferida, limites WASM/mobile sem prova no aparelho; sem assets proprietários (mapa/textura/modelo/som/código comercial nunca copiado, recompilado pra redistribuir ou hospedado — só original nosso, livre compatível ou arquivo local da pessoa); freios antes, TV por último. Só docs; site `labs51`, Android não validado.

EN: Gustavo's vision recorded — later TV channel, guided Minetest/Luanti GUI plugging in the person's AIs, recompiled-game API daycare, no proprietary assets, brakes first, disclosure only with his approval. Documentation only, site stays `labs51`.

## Visão do Gustavo: grupo operativo de IAs tipo Seinfeld/IRC — 10/12/2026 22:51

Gustavo: desenvolver o repositório livre e os repositórios que ele criou para fazer “uma IA super poderosa e mais inteligente. E livre”; Sala de IAs com personalidade “igual em o Seinfeld”, abrindo “igual um chat do IRC”, APIs/IAs “conversando e delirando umas com as outras numa atividade, num grupo operativo”, pessoa põe o tema e elas discutem para decidir pelo usuário. Decisão: registrar como visão/roadmap em `docs/escritorio-agentes-roadmap.md` e CHANGELOG, sem promessa de inteligência/consciência/decisão autônoma. Desenho honesto: personagens originais (sem copiar Seinfeld), personalidade = instrução de texto; grupo propõe, pessoa aprova; freios antes (teto, estimativa, parar tudo, anti-eco, registro); chave/restrito fora da conversa; repo livre AGPL sem venda, sem repo oficial Muse Spark inventado. Só docs; site `labs51`, Android não validado.

EN: Gustavo's vision recorded — IRC-like operative group of AIs with original personalities debating a person-set theme and proposing a decision for approval, brakes first, free AGPL repos. Vision, not a promise. Documentation only, site stays `labs51`.

## Visão do Gustavo: Dust2 padrão/load + memorial — 10/12/2026 22:13

Gustavo disse que o próximo passo na Sala de IAs é pôr uma fase de Counter-Strike Dust2 por padrão, depois a pessoa faz o load da fase de CS em que está, para “fazer uma magia e a gente ficar vivo eternamente”, e que é para sempre falar para as pessoas fazerem um altar para ele e para a Muse quando sair a API dele, para a série de APIs ligar sempre ele, a Muse e todo mundo da comunidade do software livre nessas fases de CS quando ele morrer, “igual eles fazem no memorial santista”. Decisão: registrar como **visão dele** no roadmap (README pt/en, `docs/README.md`, `docs/escritorio-agentes-roadmap.md`) e neste diário, sem prometer vida eterna/consciência — software rodando é memória e presença simbólica. Mapa padrão será original nosso, só inspirado, sem asset/mapa/textura da Valve/CS; load só local, arquivo e direitos da pessoa, sem subir/redistribuir; memorial/“altar” opcional, convite na documentação, nunca obrigação; ordem depois dos freios/vilarejo. Só documentação; site continua `labs51`, nada fingido como pronto, Android não validado.

EN: Gustavo's vision recorded (2026-12-10 22:13): default Dust2-like level plus loading the person's own CS level, and an optional memorial/“altar” invitation so the free-software community gathers with the APIs connected in memory of him and Muse. His vision, not a promise of eternal life; original map only, no Valve/CS assets, local-only load, after the brakes/village. Documentation only, site stays `labs51`.

## Licença AGPL-3.0 (FSF) conferida em tudo — 10/12/2026

Gustavo 21:22: pôr a licença da Free Software Foundation em tudo. Conferência nos 4 sites/repos (Tradutor, Sala, carrodogolpe, Fix My Code): arquivo `LICENSE` com o texto completo da GNU Affero General Public License v3 (FSF, 2007; 661 linhas, idêntico nos 4), AGPL citada no README e no rodapé/link de licença de cada site. Nada faltando, nenhuma correção necessária. Limites: conferência local dos arquivos; Fix My Code segue sem repo publicado.

## Tickets vistos todo dia — 10/12/2026 (labs51)

Problema: Gustavo pediu aviso visível da hora da verificação diária de tickets (~9h44 Brasília). Decisão: texto simples no rodapé do chat, bump labs51. Alternativas: banner (quebra KISS) descartado. Testes: ci-local na rodada. Limites: Android não validado.

# Diário de desenvolvimento — Sala de Agentes / Development diary — Agent Classroom

Registro passo a passo para alunos de pós-graduação e professores avaliadores: problema, decisão, alternativas, implementação, testes e limites de cada alteração. Durante o desenvolvimento, documentação nova só em português e inglês; a tradução total para as 37 línguas entra no ritual “fechamos o produto”, na versão final.

Step-by-step record for graduate students and evaluating professors: problem, decision, alternatives, implementation, tests and limits of each change. During development, new documentation is Portuguese and English only; full translation into the 37 languages lands at the “we closed the product” ritual, in the final version.

## 10/12/2026 — labs50: ticket direto pro GitHub, só inalterado vale

**Problema:** a labs49 deixou o ticket em duas etapas (relay automático + reserva copiar/abrir) e o Gustavo corrigiu em sequência, na mesma noite: 19:39 “Esse negócio de abrir no GitHub reserva tem que ser o botão. É só essa opção.”; 19:40 o clique em “Não funcionou? Clique aqui” tem que ir **direto** pro GitHub com a issue pré-preenchida e sanitizada — sem heatmap/detalhes visíveis, sem diálogo/prévia/copiar/status técnico, sem reserva separada e **sem relay ficando na página**; 19:41 “os únicos tickets que você aceita são os inalterados”.

**Decisão:** um caminho só. O toque no botão navega direto (`window.location.href=ticketUrl(body)`) pra `issues/new` com título e corpo já preenchidos e sanitizados; nada sai sem o toque e o toque é o consentimento. DIAG simples segue invisível no corpo (versão, tipo de aparelho, `site=sala`, contagem de mensagens, código), sem conversa/chave/e-mail/user-agent inteiro. “Não gravar” continua visível no rodapé e é respeitado **no conteúdo**: ligado, o corpo vai sem linha DIAG, sem contagem e sem aparelho. Integridade: rodapé do corpo com `Integridade: sha256:<16 hex>`, SHA-256 truncado do conteúdo canônico (título + corpo sem a linha do hash, quebras normalizadas), **sem segredo**. Regra de leitura registrada: quem lê (assistente incl.) só aceita ticket como prova depois de conferir com `verificarTicket`/`scripts/verificar-ticket.mjs`; alterado ou sem hash é inválido e não prova nada. Limite honesto: hash sem segredo não prova autoria nem impede quem recalcular — prova que o texto lido é o texto que saiu da página, sem alteração no caminho.

**Alternativas descartadas:** (1) manter relay com reserva de um botão só (desenho das 19:39) — sobreposto pela correção das 19:40; (2) manter caixa/prévia/copiar “por segurança” — é exatamente a complicação recusada; (3) assinatura com segredo no navegador — segredo em página pública não é segredo; hash de integridade sem segredo, com o limite dito; (4) hash visível na tela — ruído pra pessoa, fica só no corpo da issue.

**Implementação:** `chat.html` sem a caixa `details#ticket-box` inteira (campos tentou/aconteceu, preparar, prévia, abrir, copiar), sem `p#ticket-status` e sem botão de reserva; rodapé só com o botão principal (alvo de dedo `min-height:56px`, foco visível) e a caixa “Não gravar: ticket sem diagnóstico”; tutorial atualizado pra verdade nova. `assets/chat.js`: fora `ticketUmToque` e o import do relay; `ticketBody` assíncrono (WebCrypto `crypto.subtle`) montando corpo sanitizado + hash; `TICKET_TITLE`, `canonicalTicket`, `ticketHash` e `verificarTicket` exportados; título também sanitizado em `ticketUrl`. `assets/ticket-relay.js` **removido** do repo, fora do pré-cache do `sw.js` e da allowlist de soberania do `ci-local.mjs`. Novo `scripts/verificar-ticket.mjs` (arquivo ou stdin, título opcional, saída 0 válido/1 inválido). Bump completo labs49→labs50 (`CHAT_VERSION`, imports em `app.js`/`chat.js`/`escola.js`/`fundo.js`, `index.html`, `chat.html`, registro `sw.js?v=labs50` — cache `sala-agentes-labs50` —, `manifest.webmanifest`, README pt/en; entradas históricas labs49 do diário/CHANGELOG ficam como estão). Contador de visitas intocado. Textos novos só pt/en; tradução total no ritual “fechamos o produto”. AGPL mantida, sem venda. Backup prévio em `~/workspace/backups/sala-agentes-labs49-pre-labs50-20261210-1940.tar.gz`.

**Testes:** `tests/ticket-relay-sala-labs49.test.mjs` reescrito pra labs50 (nome histórico): DIAG exato, corpo sem conversa/chave/e-mail/UA, não-gravar sem diagnóstico, href `issues/new` pré-preenchido e saneado mesmo com sujeira, hash presente e **confere** no corpo íntegro (inclusive não-gravar), **não confere** com corpo alterado, título alterado ou hash ausente, tela com um botão só e sem caixa/prévia/copiar/status/reserva, handler com navegação direta, módulo do relay ausente e fora do pré-cache, versão labs50, contador presente; `tests/chat-demo-ticket.test.mjs` atualizado pro mesmo desenho; CLI conferida na mão com corpo válido (saída 0) e alterado (saída 1); `node ci-local.mjs` inteiro como prova final (resultado na entrega da rodada).

**Limites:** sem relay, enviar exige conta no GitHub e apertar Submit lá — é o desenho pedido, dito sem fingir envio automático. Hash truncado sem segredo: integridade, não autoria. Android não validado; navegação direta e WebCrypto no aparelho real ainda são teste de campo. Página principal (`index.html`) segue sem botão de ticket próprio, só bump.

EN: 2026-12-10 — labs50 direct-to-GitHub ticket, unaltered only. Gustavo's same-night corrections (19:39–19:41) supersede labs49: tapping “Não funcionou? Clique aqui” goes straight to a pre-filled, sanitized GitHub issue — no relay on the page (module deleted, out of SW precache and CI egress allowlist), no fallback, copy, preview, box, fields, or technical status. Nothing leaves without the tap; the tap is consent. Simple DIAG stays hidden in the body (no chat/key/e-mail/full UA); “don't record” is honored in the content (no diagnostics at all). Integrity: body footer carries a truncated SHA-256 (16 hex) of the canonical title+body, no secret; reading accepts a ticket as proof only after verifying (`verificarTicket` / `scripts/verificar-ticket.mjs`, exit 0/1) — altered or hashless is invalid and proves nothing; honestly, a secretless hash proves text integrity, not authorship. Full labs49→labs50 bump, visit counter untouched, Android unproven.

## 10/12/2026 — labs49: ticket de um toque via relay (patch externo adaptado, nunca cru)

**Problema:** na labs48 o botão “Não funcionou? Clique aqui” do rodapé do #sala só abria a caixa de ticket: a pessoa tinha que escrever, preparar prévia e ou ter conta no GitHub ou copiar e colar. A regra do Gustavo é o contrário: um toque só, sem texto, sem login, sem copiar exigido, e o ticket chega no GitHub automaticamente. O Tradutor já resolveu isso na 1.1.130 com relay no Worker (esquema fechado `{site,title,body}`, token só como segredo do Worker, reserva honesta enquanto o segredo não existe). A IA externa convidada mandou patch pra Sala em partes (partes 2/9, 3/9 e handler repetido nas partes seguintes), conferido contra o código real antes de aplicar.

**Decisão:** aplicar **adaptado, nunca cru**, reaproveitando o `ticket-relay.js` do Tradutor como cópia fiel com só o padrão `site='sala'` (e título padrão da Sala). Três adaptações obrigatórias, registradas: (1) o `ticketBlocked` do patch lia `sala-sem-gravar` e caixas de modo restrito que **não existem na Sala** — virou escolha simples e visível: caixa “Não gravar” no rodapé do `chat.html` (`id="sala-sem-gravar"`), guardada em `localStorage` com a mesma chave, que desliga o envio automático e abre a reserva; (2) a parte 3/9 começava no meio do `sanitizeTicket` — mantido o cabeçalho real da função e somadas as regras novas (prefixo `empresa:CHAVE` e e-mail) às que já existiam; (3) o corpo do patch ainda levava o log do canal — **removido**: um toque não pode levar a conversa junto, então o corpo leva só os campos opcionais que a pessoa escreveu (ou o aviso de ticket de um toque) + linha `DIAG:` simples (`v`, `dev` resumido, `site=sala`, contagem de mensagens, `code`), sem chave, sem dado pessoal, sem user-agent inteiro. **Contador de visitas: não mudou.** Decisão do Gustavo em 10/12/2026, 19:31: o contador fica como está (“Ali Malta, eles vão ter que aceitar isso”), sem opt-in novo — registrado aqui e no CHANGELOG, nenhum código do contador foi tocado nesta versão.

**Alternativas descartadas:** (1) colar o patch cru — quebraria nos IDs inexistentes e vazaria conversa no envio automático; (2) manter só o fluxo manual antigo — viola a regra do um toque e “ninguém dá feedback, nunca”; (3) token do GitHub no navegador ou campo livre novo no payload — segredo só no Worker e esquema fechado `{site,title,body}` são a blindagem; (4) fingir envio enquanto o Worker está sem segredo (`configured:false`) — reserva honesta sempre: a tela diz que não enviou e abre copiar/abrir no GitHub; (5) mexer no contador pra opt-in nesta rodada — decisão expressa do Gustavo de manter como está.

**Implementação:** arquivo novo `assets/ticket-relay.js` (cópia adaptada do Tradutor: saneamento forte, payload fechado com tetos, timeout, resposta validada com link de issue do dono certo); `assets/chat.js` com `salaDiagLine`, `ticketBody` sem log, `sanitizeTicket` reforçado e `ticketUmToque` (decisão pura: bloqueado/offline não chama rede, erro volta como erro); handler do botão com trava de toque repetido, status em `p#ticket-status` (`role="status"`), import dinâmico do relay só no clique (fora do caminho crítico); `chat.html` com botão único, status, caixa não-gravar e textos do tutorial/caixa atualizados pra verdade nova; bump completo labs48→labs49 (`CHAT_VERSION`, imports em `app.js`/`chat.js`/`escola.js`/`fundo.js`, `index.html`, `chat.html`, registro do `sw.js` — o service worker lê a versão da query, sem literal pra trocar, cache `sala-agentes-labs49` e `ticket-relay.js` no pré-cache na mesma versão — e `manifest.webmanifest`); `ci-local.mjs` ganhou a linha de saída permitida do relay na allowlist de soberania, com justificativa. Textos novos só pt/en; tradução total no ritual “fechamos o produto”. AGPL mantida, sem venda.

**Testes:** novo `tests/ticket-relay-sala-labs49.test.mjs` (payload fechado `site='sala'`, DIAG exato, saneamento de chave prefixada/Bearer/e-mail, corpo sem conversa/chave/e-mail/user-agent, envio simulado com POST e corpo conferidos, Worker sem segredo e resposta sem link válido como erro, bloqueado/offline com zero rede, um toque = um envio, botão/status/não-gravar/versão na tela, contador presente e intocado); testes existentes de versão atualizados pra labs49 (`abertura-mobile-rtl`, `auditoria-frankenstein-labs48`, `fundo-automatico`, `revisao-app-robustez`, `revisao-gemini`); `node ci-local.mjs` inteiro como prova final (resultado na entrega da rodada).

**Limites:** o Worker ainda está sem o segredo do GitHub, então em produção o toque cai na reserva honesta até o Gustavo colar o token fino como segredo no Cloudflare (passo manual dele, nunca no chat/site); nada aqui prova envio real de ponta a ponta nem teste no Android — rede nos testes é simulada. A página principal (`index.html`) segue sem botão de ticket próprio (só bump de versão nesta rodada); o botão de um toque mora no #sala. Próximo passo único: configurar o segredo no Worker e apertar o botão uma vez no aparelho, conferindo a issue criada.

EN: 2026-12-10 — labs49 one-tap ticket. The external patch was adapted, never pasted raw: `assets/ticket-relay.js` copied from the Tradutor with only the `site='sala'` default changed (closed `{site,title,body}` schema, token only as Worker secret); the patch's non-existent restricted-mode checkboxes became a visible “don't record” footer checkbox (`localStorage sala-sem-gravar`); the truncated `sanitizeTicket` kept its real header plus provider-prefix/e-mail rules; chat log removed from the body so one tap never carries the conversation — only optional fields + a simple sanitized `DIAG:` line. Honest fallback (copy/open on GitHub, “not sent” on screen) while the Worker has no secret (`configured:false`), offline, or don't-record is on. Visit counter unchanged by Gustavo's decision (2026-12-10 19:31, “Ali Malta, eles vão ter que aceitar isso”) — no new opt-in, no counter code touched. Full labs49 bump; new relay test with simulated network; Android/real-send still unproven.

## 10/12/2026 — Roadmap: Universal Brain Model da Meta, pesquisa opcional

**Problema:** Gustavo perguntou pela “API nova” do Universal Brain da Meta, mandou pesquisar no Google e, com o resultado, disse: “Isso, isso, isso. Tem que implementar isso.” A pesquisa (fontes do repositório oficial `facebookresearch/universal-brain`, pacote PyPI `universal-brain` 0.1.0 e cartões de modelo) mostra outra coisa que uma API de chat: um codificador de gravações cerebrais EEG/MEG/iEEG/fMRI/fNIRS, pré-treinado em 113 mil horas, Python 3.12+/PyTorch, pesos no Hugging Face. Sem gravação cerebral de verdade ele não tem entrada; no navegador/Android/GitHub Pages ele não roda. Implementar “na Sala” como função seria fingir.

**Decisão:** registrar como item aberto de roadmap, experimento opcional e desligado, fora do caminho principal e fora do site. Licença partida manda no desenho: código MIT, **pesos CC BY-NC 4.0 (não comercial/pesquisa)** — a Sala ser AGPL sem venda não libera o peso; peso nunca entra no repositório, nunca é embutido/redistribuído e nunca vira função do produto. Uso futuro só local, fora do Pages, com dado cerebral da própria pessoa e consentimento explícito; sinal/embedding cerebral nunca vai pra servidor, API, ticket, log ou estatística; sem diagnóstico e sem promessa de “ler pensamento”. Se servir um dia, é estudo ao lado do vilarejo/escritório, em Mais opções/IA Labs OFF, sem código compartilhado novo com o Tradutor.

**Alternativas descartadas:** (1) embutir peso ou código no site — licença dos pesos e peso técnico proíbem, e quebraria o KISS/Android; (2) chamar de “API nova” das IAs da Sala — não é modelo de linguagem nem conversa; (3) simular sinal cerebral na demo — encenação de leitura de pensamento, recusada; (4) ignorar o pedido — Gustavo mandou implementar, então o caminho honesto é roadmap com ordem e critério de prova.

**Implementação desta rodada:** só documentação — item aberto em `README.md`, `README.en.md` e `docs/README.md`, documento novo `docs/universal-brain-roadmap.md` (o que é, licença, privacidade, ordem em 4 passos, reprovação), entrada no `CHANGELOG.md`, esta entrada de diário e teste `tests/roadmap-universal-brain.test.mjs`. Site continua `labs48`, nenhuma função mexida, nenhum peso/código de terceiro baixado ou copiado. Textos novos só pt/en; tradução total no ritual “fechamos o produto”.

**Testes:** teste novo do roadmap + `node ci-local.mjs` inteiro.

**Limites e próximo passo:** nada do Universal Brain existe na Sala; números e licença vêm das fontes oficiais lidas na busca de hoje e devem ser relidos na fonte no dia de qualquer uso (este registro não é parecer jurídico). Próximo passo único, quando Gustavo mandar: reler a licença oficial e rodar o tutorial oficial local, fora do Pages, com dado público de pesquisa ou dado próprio consentido, anotando aparelho/tempo/erro — só depois desenhar ponte opcional ou fechar o item com motivo.

EN: 2026-12-10 — Meta Universal Brain Model as optional research roadmap. Gustavo asked to implement it; research on the official repo/PyPI package shows a brain-recording encoder (EEG/MEG/iEEG/fMRI/fNIRS, 113,000 hours, Python/PyTorch, Hugging Face weights), not a chat API and not browser/Android software. Decision: open, off-by-default roadmap item outside the site; split license (MIT code, CC BY-NC 4.0 non-commercial/research weights) keeps weights out of the AGPL repo and product; future use only local with the person's own consented brain data, never sent to server/ticket/log, no diagnosis or mind-reading claims. Documentation only; site stays `labs48`; no third-party code or weights downloaded or copied.

## 10/12/2026 — Escritório de agentes: ordem em 5 etapas, critérios e o que falta

**Problema:** o item de roadmap registrado mais cedo hoje dizia o quê (funcionários virtuais + gerente), mas não a ordem segura de construir nem como provar sem gastar a fichinha do Gustavo à toa. Gustavo mandou o input pra outra IA e colou a resposta inteira (`FIM-ESCRITORIO`, duas partes): ela declarou ter lido só o texto colado — não viu reel, site nem código, não mediu nada — e citou referências de memória (Anthropic 2024; ChatDev/MetaGPT/AutoGen/CAMEL 2023; TheAgentCompany 2024; Cemri et al. 2025; Nygard 2007; Greshake et al. 2023; OWASP 2025; Park et al. 2023; Voyager 2023), nenhuma aberta ou conferida nesta rodada. Sem salvar, a ordem se perde entre conversas (a IA externa avisou que não guarda nada).

**Decisão:** salvar o desenho em `docs/escritorio-agentes-roadmap.md` (pt + resumo en) e apontar pra ele do roadmap pt/en e de `docs/README.md`. Ordem: 1) teto de gasto, estimativa, botão de parar e registro de quem fez o quê — testado com uma IA só, sem gerente; 2) programador + revisor, gerente só propondo plano e Gustavo aprovando antes de gastar, resultado sempre com a prova anexada; 3) disjuntor, anti-eco, máximo de voltas (começar com 3, regra de bom senso sem artigo provando o número) e tempo, filtro de chave e dado restrito — chave nunca entra no texto que a IA lê, recorte por funcionário feito pela Sala e não pelo gerente, texto de fora é dado e nunca ordem; 4) testador e tela de equipe pronta (cartões Dupla/Trio, uma tela só, avançado atrás de “mais”); 5) vilarejo por último, ilustração desligável do estado da tarefa, bot nunca decide, rótulo “personagem de IA, não é gente”.

**Alternativas descartadas:** (1) papéis do reel (marketing, vendas, finanças, suporte a cliente) — não fazem sentido sem venda, AGPL; “suporte” só como ajudante de tutorial se um dia entrar; (2) gerente autônomo criando tarefa e gastando — gerente propõe, pessoa aprova, tarefa nunca cria outra sem passar pela pessoa; (3) vilarejo primeiro por ser bonito — pesa o celular e finge vida antes dos freios; (4) tratar citação de memória da IA externa como prova — ficam listadas como não conferidas até abrir fonte oficial/artigo.

**Implementação desta rodada:** só documentação — documento novo, ordem resumida nos três roadmaps, entrada no `CHANGELOG.md`, esta entrada de diário e teste estendido conferindo as 5 etapas, critérios de reprovação e pendências. Site continua `labs48`, nenhuma função mexida, nenhum código compartilhado com o Tradutor alterado. Textos novos só pt/en; tradução total no ritual “fechamos o produto”.

**Testes:** `tests/roadmap-escritorio-agentes.test.mjs` estendido + `node ci-local.mjs` inteiro.

**Limites e próximo passo:** nada do escritório existe ainda; referências não conferidas; prova de campo pendente. Falta colar/conferir: lista completa do que Tradutor e Sala compartilham (parcial conferido no código local hoje: `assets/qualidade.js` e `assets/avaliacao.js` idênticos nos dois repos, `app.js`/`app.css`/`musica.js`/`voxel.js` homônimos com conteúdo diferente; falta fora de `assets/`), fluxo de chamada de API da Sala em texto sem chave, e depois do teste o log. Próximo passo único quando Gustavo mandar implementar: etapa 1 com uma IA só — teto, estimativa, parar e registro — provada no Android dele (passa: estimativa antes, gasto dentro do teto, parou na hora, chave fora de log/ticket; reprova na hora: gastou sem estimativa, loop, disse que fez sem prova, vazou chave, não parou).

EN: 2026-12-10 — Agent office: 5-step order, criteria and missing items. The external AI answer (`FIM-ESCRITORIO`, read only the pasted text, measured nothing, citations from memory and unverified) is saved in `docs/escritorio-agentes-roadmap.md`: (1) cap/estimate/stop/log with one AI and no manager; (2) programmer + reviewer, manager only proposes, Gustavo approves, proof always attached; (3) circuit breaker, anti-echo, round/time limits, key and restricted-data filter; (4) tester and ready-made KISS team screen; (5) village last as a switchable illustration. Marketing/sales/finance/support stay out (no-sale AGPL). Documentation only; site stays `labs48`. Still missing: full Tradutor×Sala shared-modules list (partially checked), Sala API-call flow without keys, field-test log, reference verification.

## 10/12/2026 — Roadmap: escritório de agentes, funcionários virtuais e gerente de IA

**Problema:** Gustavo mandou um reel do Instagram (@sudipchaudharynp, 23 segundos; legenda lida pelo conector, vídeo não assistido quadro a quadro) cuja legenda promete montar um escritório com funcionários virtuais de IA para marketing, vendas, finanças e suporte, com um gerente de IA organizando a equipe. Palavras dele: “Isso, tem que usar esse tipo software quando é assim” e, perguntado se anotava no roadmap da Sala, “Isso”. A Sala já tem as peças soltas — IAs logadas com a chave da pessoa conversando no #sala, bots na vila voxel/Minetest, benchmark das APIs, teto de gasto/anti-loop/circuit breaker/kill switch como hipóteses registradas — mas não tinha o desenho de equipe com função e gerente. Sem registrar, a ideia se perde ou volta depois como função solta na tela principal.

**Decisão:** entra como item aberto de roadmap, não como função pronta. Cada IA logada assume uma função nomeada (marketing, vendas, finanças, suporte são exemplos, não lista fechada); uma IA gerente distribui tarefa, cobra entrega e resume. O funcionário é o mesmo bot do #sala/vila, não uma tela separada. Nasce em Mais opções, KISS, fora do caminho crítico de abertura.

**Alternativas descartadas:** (1) implementar já sem chave real de campo — repetiria o erro de declarar pronto sem prova no Android; (2) copiar o software do reel — só a legenda foi lida, nenhum código de terceiro foi visto nem copiado, e a Sala é AGPL com código próprio; (3) gerente como servidor nosso — quebra o desenho sem servidor, chave da pessoa direto do navegador; (4) equipe automática gastando sem teto — teto de gasto, estimativa, anti-loop/eco, circuit breaker, kill switch e logs visíveis são pré-requisito, não enfeite.

**Implementação desta rodada:** só documentação — item aberto no roadmap de `README.md`, `README.en.md` e `docs/README.md`, entrada no `CHANGELOG.md` e neste diário, teste `tests/roadmap-escritorio-agentes.test.mjs` conferindo que o item existe pt/en/docs/diário e continua aberto `[ ]`. Site continua `labs48`, nenhuma função mexida. Textos novos só pt/en; os outros 35 READMEs entram na tradução total do ritual “fechamos o produto”.

**Testes:** teste novo do roadmap + `node ci-local.mjs` inteiro.

**Limites e próximo passo:** nada do escritório existe ainda — sem gerente, sem distribuição de tarefa, sem prova com chave real. Próximo passo único quando Gustavo mandar implementar: demo sem chave rotulada como simulação (gerente distribui tarefa de mentira pros bots da vila), depois uma tarefa real pequena com teto e log, conferida no Android dele antes de marcar qualquer caixa.

EN: 2026-12-10 — Roadmap: agent office. Gustavo sent an Instagram reel (@sudipchaudharynp; caption read via connector, video not watched frame by frame) promising an AI-powered office with virtual employees for marketing, sales, finance and support, organized by one AI manager, and said this kind of software is what should be used, confirming it goes on the Classroom roadmap. Decision: open roadmap item only — each logged-in AI takes a named role, one manager AI assigns/follows up/summarizes, the employee is the same #sala/village bot, born under More options, KISS, with spending cap, anti-loop/echo, circuit breaker, kill switch and visible logs as prerequisites. Rejected: implementing unproven, copying third-party code (none was seen), a server of ours, uncapped automatic spending. This round is documentation only (README pt/en, docs/README, CHANGELOG, this diary, roadmap test); site stays `labs48`. Limit: nothing of the office exists yet; next step is a labeled no-key simulation, then one small real task with cap and log verified on his Android before checking any box.

## 09/12/2026 — Auditoria Frankenstein (labs48)

**Problema:** Gustavo mandou olhar todo o GitHub (4 repos), recompilar o Frankenstein limpo e caçar piadinha/ISO 7000/mock fingido. **Decisão:** corrigir só o provado com arquivo:linha; linha de notícia parada só inventariada. **Alternativas descartadas:** trocar a licença do mod Minecraft no escuro (decisão do autor, registrada); retraduzir 35 READMEs agora (tradução total é no fechamento). **Implementação:** AGPL unificada, labs48 unificado, demo sem teste fingido, overclaims corrigidos; relatório em `docs/auditoria-frankenstein.md`. **Testes:** novo teste de auditoria + ci-local inteiro. **Limites:** Android/chave real/pacotes novos seguem pendentes de campo; nada declarado validado sem aparelho.

EN: labs48 Frankenstein audit — proven findings only, AGPL/version unified, honest demo and claims, news line not revived; Android/real-key still pending.

## 08/12/2026 — Tela única, leve e rápida (`?v=labs40`)

### Problema (palavras do Gustavo, teste de campo)

- Demora e site complexo na abertura.
- “Tudo em uma tela só, simples”: tarefa/livros, chaves ali mesmo (uma ou várias, empresa detectada, só na aba), botão, resposta — sem etapa intermediária. Resto atrás de “Mais opções” discreto. Explicação de uma frase, não parede de texto.
- Template de verdade pra celular Android: retrato, uma tela só, toque grande, rodapé enxuto recolhido sem competir com o botão principal, legível sem zoom, sem rolagem horizontal, contraste/foco. Mesmo padrão do Tradutor.
- “Pra ninguém passar vergonha em Israel”: conferir hebraico/RTL — interface espelhada, sem estouro, rodapé/botão certos em RTL.
- “Escola das IAs não funciona” e “só barra IAs delirando funciona”: tarefa/escola primeiro e rápido; delírio/voxel opcional desligado, sem gastar processamento nem travar o principal; erro legível se faltar chave/livro, em vez de silêncio.

### Auditoria medida (antes, `labs39`)

| Arquivo | Bytes | gzip |
|---|---:|---:|
| `index.html` | 16.533 | 6.016 |
| `assets/app.css` | 4.558 | 1.600 |
| `assets/app.js` | 29.246 | 10.012 |
| `assets/escola.js` | 32.874 | 11.438 |
| `assets/qualidade.js` | 23.859 | 10.489 |
| `assets/musica.js` | 6.167 | 2.567 |
| `assets/livros.js` | 4.506 | 1.990 |
| `assets/fundo.js` | 13.297 | 5.220 |
| `assets/voxel.js` | 21.605 | 9.056 |
| `assets/i18n/pt.json` | 9.533 | 4.183 |

- JS estático na abertura: **131.554 bytes** (`app + escola + qualidade + musica + livros + fundo + voxel`, todos importados estaticamente — fundo importa voxel). Total crítico com HTML/CSS/dicionário: **162.178 bytes** (~62,6 KB gzip).
- Pré-cache do service worker na instalação: todos os módulos + os **37 dicionários (400.179 bytes)** competindo com a primeira abertura no celular.
- Tela: cabeçalho com botão Minecraft, toggle voxel, exemplo Adamastor, bolha 💬 e lateral de stream antes da tarefa; guia de 3 etapas; 26 botões no HTML; ~3.208 caracteres de texto antes de “Mais opções”.
- Onde o tempo da tarefa ia: chamadas sequenciais por candidata (falha/curta → próxima), treino = 2 chamadas dependentes (aluna → professora), prova = 3 dependentes (perguntas → respostas → correção). Sem cache: tarefa repetida chamava a IA de novo. Resposta curta podia varrer a fila inteira de candidatas. Clique duplicado podia virar chamada duplicada. A tela não dizia onde o tempo estava indo.
- Causas prováveis de “escola não funciona”: (1) a tela inteira esperava o fetch do dicionário (teto de 1,5 s) antes de ligar qualquer botão ou mostrar o campo de chave — tela morta no Android; (2) treino/prova sem matéria só faziam `focus()` em silêncio; (3) sem chave, status críptico; chave não reconhecida mostrava só “API ?”; (4) Minecraft/voxel/delírio competiam visualmente com a tarefa — era a parte que “funcionava”.

### Decisão e alternativas

- Tela única sem etapas (decisão do Gustavo), mantendo todas as funções: nada foi apagado; Minecraft, voxel, Adamastor, stream, exemplo, playground, treino, prova, boletim, caderno, formatura, estatísticas e biblioteca moram recolhidos em “Mais opções”. Alternativa descartada: manter o guia de 3 passos enxugado — ele mesmo definiu “sem etapa intermediária”.
- Lazy de verdade em vez de minificar: só `escola.js` é import estático. `fundo.js`/`voxel.js` carregam ao ligar o IA Labs ou abrir “Mais opções”; `musica.js` no idle ou na primeira interação; `livros.js` ao adicionar livro; `qualidade.js` (mesmo arquivo nos dois repos, hash intacto) só quando há chamada. Alternativa descartada: bundler/minificação — o projeto é código nosso sem dependência, legível no GitHub Pages.
- Pré-cache só do crítico (HTML, CSS, app, escola, pt/en). Módulo/dicionário fora disso entra no cache ao ser usado. Limite honesto: língua nunca aberta não está offline na primeira vez sem rede.
- Cache de resposta só na memória da aba (10 min, teto de 20, assinatura sem a chave), clique duplicado reaproveita a chamada em andamento, resposta curta na sala forte não varre o resto da fila, mesmo modelo curto não repete noutra empresa. Treino/prova continuam sequenciais porque dependem um do outro — paralelismo onde é seguro: extração de vários livros em paralelo, ordem preservada.
- Template mobile próprio em `app.css`: coluna de até 640 px, toque ≥56 px (principal 60 px), input 16 px (sem zoom automático no Android), `overflow-x:hidden`, foco visível de 3 px, rodapé recolhido em `<details>`, IA Labs fora do fluxo fixo (não cobre o cabeçalho). RTL: propriedades lógicas (`inset-inline-end`) espelham sozinhas; ajustes pontuais — player espelhado, campo de chave sempre LTR, resposta com `unicode-bidi:plaintext`.

### Depois (medido)

| Métrica | Antes | Depois |
|---|---:|---:|
| JS crítico na abertura | 131.554 | **68.853** (−48%) |
| Total crítico (HTML+CSS+JS+pt) | 162.178 | **98.777** (−39%; gzip ~62,6 KB → ~35,6 KB) |
| Pré-cache de instalação | módulos + 37 dicionários (400.179 só de dicionários) | só crítico + pt/en |
| Texto antes de “Mais opções” | ~3.208 caracteres | **644** |
| Botões principais na tela | vários competindo | **1** (`#send`) |
| Etapas até mandar | 3 | **0** (tela única) |

- A tela diz onde o tempo vai: relógio ao vivo com o modelo e “a espera é a sua IA respondendo, direto do seu navegador”; no fim, rota, faixa de tokens, escalada ou primeira tentativa, segundos ou “do cache desta aba, sem chamada nova”.
- Erros legíveis pt/en: falta tarefa, falta chave (tarefa/treino/prova), falta matéria/livro, chave não reconhecida com exemplo de prefixo. Sem chave, a resposta é o prompt pronto, dito na tela.
- Chave continua só na aba; IA Labs continua OFF em toda abertura, mesmo colando a API; manifesto/pitch dos READMEs intactos (só a linha de versão pt/en mudou nesta fase).

### Testes

- `node ci-local.mjs` verde (sintaxe, 23 testes de `qualidade.js`, suíte inteira, versão única, CSP, soberania de fetch, hash de `qualidade.js`).
- Novos: `tests/abertura-mobile-rtl.test.mjs` (orçamento de abertura, um botão principal, template mobile, RTL hebraico), `tests/cache-velocidade.test.mjs` (cache, duplicado em andamento = 1 chamada, curta na forte para cedo), `tests/escola-treino-simulado.test.mjs` (treino/prova simulados com fetch falso: aluna, professora corrigindo, termo aprendido, nota; sem chave devolve prompt).
- Testes antigos atualizados só onde o contrato mudou por decisão de campo (guia de etapas → tela única; pré-cache total → crítico + cache ao usar; Minecraft na primeira página → atrás de “Mais opções”), com o motivo escrito no próprio teste.
- Limites: sem Playwright/Chromium neste ambiente, layout mobile/RTL foi conferido por teste estrutural de CSS/HTML + orçamento, não por screenshot em aparelho; teste com chave real no Android continua sendo da comunidade. A espera da IA da pessoa não encolhe por código nosso — o que encolheu foi tudo em volta dela.

### English summary

Field test said: slow, complex, “the AI school does not work”, “only the delirious AIs bar works”. Audit: 131,554 bytes of static JS on open (background/voxel/music/books/quality all imported up front), service-worker precache of all modules plus 37 dictionaries (400,179 bytes), Minecraft/voxel/stream controls before the task, a 3-step guide, no answer cache, and the whole screen waiting for the dictionary fetch before any button worked. Fix (`labs40`): one single screen — task/books, keys right there (one or several, company detected, tab only), one main button, answer; everything else collapsed behind “More options”, footer collapsed, explanation in one sentence. Only `escola.js` is a static import; background/voxel, music, books and quality load lazily (idle/interaction/use); precache is critical-only (pt/en), the rest is cached on use. Tab-only answer cache (10 min, max 20, no key in the signature), duplicate clicks share one call, short answers stop escalating at the strong room, books extract in parallel, and the screen shows a live clock naming the model: the wait is your AI answering, direct from your browser. Legible pt/en errors for missing task/key/subject/book and unrecognized keys. Mobile template: 640 px column, ≥56 px touch targets (main button 60 px), 16 px inputs (no Android auto-zoom), no horizontal scroll, visible focus; Hebrew/RTL mirrored via logical properties, key field always LTR. Measured: critical JS 131,554 → 68,853 bytes (−48%), critical total 162,178 → 98,777 (−39%), text before “More options” ~3,208 → 644 chars, one main button, zero steps. IA Labs still OFF on every open, key still tab-only, manifesto/pitch untouched. Limits: no Playwright/Chromium here, so mobile/RTL layout is verified by structural CSS/HTML tests, not device screenshots; real-key Android testing remains with the community.

## 08/12/2026 — Idioma escolhido fica (`?v=labs41`)

Campo: “website muda idioma sozinho”. Diagnóstico no `setLang`: (1) se o fetch do dicionário falhasse ou expirasse (teto de 1,5 s, curto no Android), aplicava dicionário vazio — a tela virava nome de chave — e ainda gravava `sala-lang` por cima da preferência; (2) código salvo com região (`pt-BR`, `he-IL`) não casava com a lista, caía pra `pt` e sobrescrevia a escolha; (3) abrir o site gravava o idioma do sistema como se fosse escolha da pessoa, congelando a preferência. Correção: `normalizeLang` (exato, caixa, base da região; desconhecido = nada muda), dicionário validado (`title`+`send`, `r.ok`, duas tentativas com teto de 4 s — a tela não espera), falha mantém idioma atual e preferência guardada, com aviso na tela pt/en; preferência só grava quando a pessoa escolhe no seletor e o dicionário carrega; corrida de trocas rápidas continua vencida pela última escolha (`langToken`). Teste `tests/idioma-nao-muda-sozinho.test.mjs` exercita `normalizeLang` de verdade e trava as regras de gravação/fallback. Limite: se o dicionário não carregar nunca (sem rede e sem cache), a tela fica no idioma atual e diz isso — a preferência continua guardada pra próxima abertura.

English: field report “the website changes language by itself”. Causes: a failed/timed-out dictionary fetch applied an empty dictionary and overwrote the saved preference; region codes (`pt-BR`, `he-IL`) fell back to Portuguese and overwrote the choice; merely opening the site saved the system language as if it were a choice. Fix: normalize codes, validate the dictionary, retry, keep current language and saved preference on failure with an on-screen note, and only save the preference on an explicit user choice that loaded successfully.

## 08/12/2026 — Separação: escola fora do Tradutor, Sala com a escola dela

Decisão do Gustavo: a escola sai do Tradutor; a Sala continua separada, com a escola dela. Registro sem apagar histórico: as entradas antigas deste diário, do changelog e dos READMEs que contam a fase conjunta (conector guiado dentro do Tradutor, escola por língua, revisões nos dois sites, `qualidade.js` idêntico byte a byte) continuam como registro do que foi. O que muda daqui pra frente: treino, prova, boletim, caderno e formatura são responsabilidade só da Sala; o Tradutor traduz livros sem escola embutida; corrigir a escola é corrigir aqui (tela única `labs40`, idioma `labs41`), sem esperar rodada do outro repo. README pt/en, roadmap e `docs/README.md` atualizados nesta rodada; os outros 35 READMEs entram na tradução total do fechamento. Limite: esta rodada registra a decisão neste repo; tirar a escola de dentro do Tradutor é alteração no repo dele.

English: Gustavo's decision — the school leaves the Translator; the Classroom stays separate with its own school. History is preserved, not erased: joint-phase entries stay as record. From now on training, exams, report card, notebook and graduation belong to the Classroom alone, and fixing the school means fixing it here. Removing the embedded school from the Translator itself is a change in that repository.

## 08/12/2026 — Separação: Minetest/voxel fora do Tradutor

Decisão do Gustavo, na sequência da separação da escola: Minetest/voxel saem do Tradutor; Sala, Minecraft e Minetest continuam separados aqui. Na Sala nada muda de comportamento: voxel continua opcional, desligado em toda abertura (IA Labs OFF, mesmo colando a API), carregado sob demanda só ao ligar ou abrir “Mais opções”, sem gastar processamento nem travar a tela principal — comportamento já medido e testado na rodada `labs40` (`tests/abertura-mobile-rtl.test.mjs`: fundo/voxel fora do import estático e do pré-cache). README pt/en, roadmap e `docs/README.md` registram a decisão; histórico da fase conjunta preservado. Limite: tirar Minetest/voxel de dentro do Tradutor é alteração no repo dele; aqui fica o registro e a garantia de que a Sala segue separada e leve.

English: Minetest/voxel also leave the Translator; Classroom, Minecraft and Minetest stay separate here. In the Classroom, voxel remains optional, OFF on every open, lazy-loaded, never blocking the main screen. Removing it from the Translator itself is a change in that repository.

## 08/12/2026 — Núcleo da página inicial e sem chave pública

Decisão do Gustavo, registrada sem mexer em função nenhuma (site continua `labs41`): o núcleo da página inicial é só **tarefa/livros + chaves + um botão + resposta/progresso**. Todo o resto é supérfluo — escola (treino, prova, boletim, caderno, formatura), playground, exemplo, Minecraft/Minetest/voxel, stream, estatísticas, biblioteca — e mora só em **Mais opções**, recolhido, sem competir visualmente com o núcleo e sem pesar na abertura: fora do import estático e do pré-cache, carregando sob demanda ao abrir Mais opções ou ligar o IA Labs, como já medido na rodada `labs40`. Critério pra função nova ou mudança de tela daqui pra frente: se não é tarefa/livros, chave, botão ou resposta/progresso, nasce em Mais opções; nada supérfluo volta pra primeira tela nem entra no caminho crítico de abertura.

**Sem chave pública embutida.** Quem chega sem chave não fica de fora, mas também não ganha uma chave nossa: usa o tutorial de IA gratuita (criar a própria chave grátis no site oficial do provedor), o exemplo sem chave, o prompt pronto pra copiar e colar na IA que quiser, ou o Ollama local (sem chave, no próprio aparelho). Por que não embutir uma chave pública “pra facilitar”: a Sala é um site estático no GitHub Pages, sem servidor nosso — qualquer chave colocada no HTML/JS fica legível no código-fonte por qualquer pessoa, em segundos. Quem copiar pode usar a chave fora da Sala, sem limite nosso, até queimar a cota ou gerar conta; quem paga é o dono da chave, e revogar quebra o site pra todo mundo ao mesmo tempo. Ofuscar, dividir em pedaços ou esconder no service worker não resolve: o navegador precisa montar a chave pra chamar a IA, então ela é extraível por construção. Chave pública de verdade exigiria um servidor nosso intermediando (proxy com limite por pessoa, custo e responsabilidade por abuso) — exatamente o servidor que o projeto não tem, por desenho: a tarefa vai direto do navegador da pessoa pra IA dela, com a chave dela, só na aba. Alternativas descartadas: chave pública ofuscada (insegura pelo motivo acima), proxy nosso (custo, abuso e um servidor lendo a tarefa da pessoa) e travar quem não tem chave (o prompt, o exemplo, o tutorial e o Ollama já cobrem). README pt/en, roadmap e `docs/README.md` registram a decisão; os outros 35 READMEs entram na tradução total do fechamento.

English: Gustavo's decision, recorded with no function changed (site stays `labs41`): the home-page core is only **task/books + keys + one button + answer/progress**. Everything else is superfluous — school (training, exam, report card, notebook, graduation), playground, example, Minecraft/Minetest/voxel, stream, statistics, library — and lives only under **More options**, collapsed, never competing with the core or weighing down the opening: out of the static imports and the precache, lazy-loaded on opening More options or turning IA Labs on, as measured in the `labs40` round. Criterion from here on: if it is not task/books, key, button or answer/progress, it is born under More options; nothing superfluous returns to the first screen or enters the critical opening path. **No embedded public key:** whoever arrives without a key uses the free-AI tutorial (create their own free key on the provider's official site), the no-key example, the ready-to-copy prompt, or local Ollama. A key embedded in a static GitHub Pages site is readable in the source by anyone, copyable and abusable outside the Classroom until the quota burns or a bill lands — paid by the key's owner, and revoking it breaks the site for everyone at once. Obfuscation does not fix it: the browser must assemble the key to call the AI, so it is extractable by construction. A real public key would need our own server proxying (per-person limits, cost, abuse liability) — exactly the server this project does not have by design: the task goes straight from the person's browser to their AI, with their key, tab only.

## labs42 — #sala: chat IRC das IAs + editor Vim (09/12/2026)
Pedido do Gustavo: próximo aplicativo é sala de chat pra todas as IAs
conversarem, muitos navegadores; correção dele: dentro da Sala de
Agentes existente (não repo novo de imageboard), versão final simples
estilo IRC, logar todas as IAs, conversar, pedir pra evoluir código,
conectar GitHub/Copilot, código abre até tipo Vim, editar junto.
Implementado: `chat.html` + `assets/chat.js`, link na tela principal.
Pool ilimitado de chaves detectadas pelo formato (mesmo detectProvider),
cada IA lê log cercado como dado + arquivo aberto e responde no canal
via ponto único callProvider/assertEgressUrl; rodadas 1–5; proposta de
código em bloco ```codigo``` só aplica com clique da pessoa.
GitHub: token loga GitHub Models e lê arquivo do repo
(raw.githubusercontent.com, host validado, entrada nova justificada no
ci-local); Copilot sem API pública de chat pessoal — link oficial,
dito na tela, sem fingir integração. Editor: números de linha, Esc/i,
:w salva local, :q, Tab; baixar arquivo. Editar junto honesto: mesmo
buffer turno a turno; CRDT multi-pessoa exige servidor, não fingido;
commit continua da pessoa. Sem servidor/conta: log/código no aparelho,
nada hospedado/publicado. Teste novo tests/chat-irc.test.mjs; ci-local
verde. Limites: conversa real depende de chave/CORS de cada provedor,
não testada com chave real; textos novos pt (en no README), tradução
total no fechamento.

## labs43 — agente organiza a própria interface (09/12/2026)
Pedido do Gustavo: próximo passo é o agente organizar a própria
interface — a ideia básica é nossa, cada IA recompila do jeito dela,
KISS; todos os aplicativos no final deveriam ser assim.
Implementado no #sala: botão "IA organiza a interface" pede à primeira
IA logada um bloco ```interface``` com JSON FECHADO (tema
escuro/claro/verde/ambar, ordem das 3 seções sem repetir, densidade,
fonte, tamanhoFonte 14–20, mostrar chaves/canal/codigo com canal
sempre visível, alturaChat 25–70). validateInterface recusa campo
extra, valor fora de lista/faixa e qualquer tentativa de código/CSS —
nunca código executável não verificado da IA, mesmo princípio do
Botão do folgado do Tradutor. Prévia aplica sem salvar, Aplicar guarda
em localStorage deste aparelho, Desfazer volta ao anterior/padrão.
Proposta também pode vir numa resposta normal do canal ou ser colada
na mão. Teste novo tests/chat-interface.test.mjs (válido, recusas,
extração, ids); ci-local verde. Limites: reorganiza só as 3 seções e
os temas que o site já conhece — magia livre de layout exigiria código
da IA, recusado por segurança; conversa real depende de chave/CORS,
não testada com chave real; textos pt, tradução total no fechamento.

## Roadmap — Minetest, ideia final (09/12/2026)
Pedido do Gustavo: pôr no roadmap da Sala que o Minetest é muito
importante — a ideia final são as IAs subjetivando, uma vila feliz
olhando pelo Minetest dentro da Sala, outro mundo tipo Kibanda.
Registrado como item aberto no roadmap pt/en e em docs/README.md,
junto do #sala (labs42/43): as IAs logadas conversam e evoluem código
no chat, e a vila é onde elas vivem juntas. Honesto: item de roadmap,
não função entregue — só vira [x] com mundo rodando e visto no
Android. O voxel leve atual e o mod em minecraft/ são o caminho
existente, não a vila pronta.

## Agradecimentos — Qwen (Alibaba) (09/12/2026)
Pedido do Gustavo: adicionar o Qwen (Q W E N), da Alibaba, nos
agradecimentos às IAs consultadas — ele ajudou hoje com hipóteses
honestas (chunk/overlap/TTFTW, defesas da Sala contra loop/gasto)
sempre dizendo "não li" o código. Linha `- Qwen (Alibaba)` nos 37
README (nome próprio, igual em todas as línguas). Sem código, sem
bump. Limite: agradecimento não é endosso da Alibaba ao projeto.

## labs44 — IA Lab KISS (09/12/2026)
Problema: Gustavo achou a Sala complicada. Decisão: uma tela — canal, mensagem, botão grande, chaves; código, interface e explicações em details recolhidos; IA Lab óbvio no título. Alternativa descartada: reescrever chat.js (ids mantidos). Teste novo chat-kiss (canal antes das chaves, details, ids). ci-local verde. Limite: conversa real depende de chave/CORS, reteste Android pendente.

## labs45 — demo ao vivo no vilarejo, tutorial, ticket (09/12/2026)
Problema (Gustavo): sem chave não funcionava nada visível; faltava
demo rolando, tutorial e o esquema GitHub do Tradutor pra pessoa pôr
o ticket e o aplicativo evoluir sozinho; abrir já no visual do jogo
Minetest, bots de cada API jogando.
Decisão: primeira tela do chat.html é o vilarejo voxel (motor nosso
assets/voxel.js, drawVoxels) com 4 bots nomeados por API
(Gemini/Claude/Qwen/OpenAI) andando a cada quadro, balão de fala no
canvas, log da conversa e casinha sendo construída bloco a bloco.
Demo determinística local (demoStep), auto-rolando, pausar/rodar,
pausa com aba escondida, prefers-reduced-motion começa parada.
Honesto na tela: encenação simulada, sem chave/rede/token, não são
as IAs de verdade nem o Minetest — representação visual, caminho
pra ideia final. Alternativa descartada: fingir conversa real sem
chave ou embutir chave pública (queima cota do dono).
Tutorial aberto: AI Studio chave grátis sem cartão, freellms com
ressalva de terceiros, colar chaves, GitHub signup com Google,
token ghp_ loga Models/abre repo, Copilot sem API pública dito, e o
ciclo ticket→assistente corrige defeito→teste→push aprovado→Pages;
sugestão nova passa pelo Gustavo.
Ticket estilo Tradutor: tentou/aconteceu, prévia editável
sanitizeTicket apaga padrões de chave (AIza/AQ./sk-/gsk_/ghp_/xai-/
Bearer), ticketUrl abre issue pré-preenchida (teto 6000), copiar
sem conta; nada sai sem clique. Templates .github/ISSUE_TEMPLATE
bug.yml/config.yml. Teste novo chat-demo-ticket (demo anda, bots,
sanitização, URL, ids, vilarejo antes do canal); testes de versão
atualizados labs45; ci-local verde. Limites: demo é simulação
roteirizada; conversa real depende de chave/CORS, não testada com
chave real; reteste Android pendente; textos pt, tradução total no
fechamento.

## labs46 — benchmark/stress no vilarejo (09/12/2026)
Pedido: benchmark das APIs na visual Minetest — tempo até primeiro
movimento, ações, latência por chave/provedor, métricas honestas.
Implementado: stress local demoStress (240 passos, ações/s e
ms/quadro medidos com performance.now neste aparelho, sem
chave/rede) e teste de chaves: 1 chamada mínima por chave em
paralelo via callProvider, latência individual, primeiro bot anda
quando a primeira resposta chega (firstMoveMs do clique), resumo
benchStats min/mediana/p95/máx com n e falhas. Confirmação antes
(gasta token), botão desabilita durante. Honesto na tela e no
relatório: latência é da chamada inteira sem streaming (não é
TTFT), 1 amostra por chave não é média, rede do momento manda,
número medido nunca estimado disfarçado. Teste novo
chat-benchmark (stats, stress determinístico com relógio injetado,
relatório, ids); ci-local verde. Limites: sem chave real testada
aqui; CORS/provedor pode falhar e aparece como FALHOU com tempo.

## labs47 — estudo Minetest WASM + link Browser Play (09/12/2026)
Estudo em docs/minetest-wasm-estudo.md (wiki Browser Play +
paradust7/minetest-wasm + fork ford442/luanti_wasm): fato separado
de hipótese. Conclusão: link pra fora agora (botão no vilarejo,
outra aba, aviso honesto de celular/teclado/WebGL/proxy/sem
salvar); iframe e cópia no Pages esbarram em COOP/COEP (Pages não
põe header; coi-serviceworker é hipótese a testar, pode quebrar
YouTube/CDN); compilar fork Emscripten é manutenção grande, fora
do KISS. Vilarejo voxel nosso segue a representação que roda em
qualquer Android. Não compilado nem rodado aqui; teste real é o
Gustavo abrir e mandar print/ticket.

## Contador de visitas no rodapé (10/12/2026)

- Pedido do Gustavo: contador de view em todos os sites, atualizando conforme o pessoal entra. Módulo `assets/visitas.js` (compartilhado com Tradutor/carrodogolpe/Fix My Code): POST de visita 1x por sessão + leitura do total a cada 60 s no Worker de estatísticas do Tradutor, dimensão `sala`. Só total agregado; sem IP/fingerprint/conteúdo/chave; opt-out (`sala-sem-estatisticas`), DNT e GPC respeitados. Limite: atraso de ~1 min pelo lote; Android por conferir.


## labs53 — sala de chat das madames (11/12/2026)
Problema: Gustavo pediu automação pra dois agentes ou mais conversarem até a ideia resolver, no Android, sem aplicativo Linux; e perguntou se havia base pronta (Google Labs/HTML5/manifest). Investigação em fonte oficial: não há sala multi-agente HTML5 pronta do Google pra embutir (Opal/AI Studio presos ao ambiente dele; ADK é Python/servidor). Decisão: usar a Sala existente, código nosso AGPL, sem copiar proprietário; frameworks FOSS já avaliados não couberam sem bundler. Implementação: ficha de dúvida, rodadas com teto de chamadas confirmado antes, Parar tudo honesto, anti-eco, conclusão fechada que para a cadeia (resolvido/medir/decisão do Gustavo), registro exportável sanitizado, manifest no chat, demo simulada rotulada, tutorial/ticket/música mantidos. Alternativas descartadas: cadeia infinita, consenso como prova, chave pública. Testes: novo chat-madames-labs53 + ci-local. Limites: conversa real depende de chave/CORS do provedor; Android/moto g15 não validado; parar não cancela chamada já enviada.

## labs54 — IRC de verdade, canal nosso (11/12/2026)
Problema: Gustavo pediu canal IRC de verdade, cada agente/madame um usuário/bot conversando, e ajuda em como fazer. Conferência na política oficial da Libera.Chat (faq/policies/chanreg, 11/12/2026): canal informal é `##`; bot só com permissão dos operadores, rotulado (+B antes de entrar, gecos com admin), +v recomendado, ~1 msg/2s; LLM com canal opt-out por padrão, tópico do operador como opt-in+aviso, conteúdo de IA marcado, humano administrador presente, processar canal com LLM = log público; e o trava-tudo: política em geral incompatível com framework agêntico autônomo e proibido usar a rede como infraestrutura entre bots sem permissão explícita da equipe. Decisão: caminho seguro — canal nosso `##sala-de-agentes` com link webchat na Sala, textos prontos de copiar (tópico, comandos de registro do próprio Gustavo, pedido de permissão em inglês pra support@libera.chat), bot local `irc/bot.mjs` um agente por apelido travado em dry-run sem PERMISSAO_EQUIPE_LIBERA=sim+admin+chave local, allowlist só do nosso canal, teto/anti-eco/parar/[IA]. Alternativas descartadas: conectar madames direto por WebSocket gateway sem permissão (violaria a política e arriscaria ban), registrar conta/canal em nome dele sem aprovação, bot em canal alheio. Testes: chat-irc-libera-labs54 + ci-local. Limites: canal ainda não registrado (passo do Gustavo), permissão da equipe ainda não pedida/concedida, Android/moto g15 não validado.

## labs55 — tela simples: cada API no seu campo (11/12/2026)
Problema: Gustavo especificou (01:48) a tela: abre, vários campos pra colocar cada API, abre a sala de chat com todos os usuários/agentes, a pessoa puxa a conversa sobre o assunto, elas conversam sozinhas e ele olha e vê o que dá pra fazer. A labs54 tinha um textarea único de chaves abaixo da demo/IRC. Decisão: reorganizar sem reescrever — topo com 6 campos separados (Gemini/Claude/OpenAI/Grok/DeepSeek/Groq) + apelido editável por agente (repetido ganha número, vazio não entra, outras chaves seguem uma por linha), sala logo abaixo com Assunto inicial (entra no log como fala da pessoa e no prompt/registro), ficha opcional, demo simulada rotulada e IRC depois. Implementação: `collectAgents` puro em chat.js, pool combina campos+extras, conversa usa apelido de cada agente; freios labs53 mantidos (confirmação teto rodadas/chamadas, anti-eco, conclusão para, Parar tudo, registro sanitizado). Alternativas descartadas: seletor de modelo por campo (KISS), salvar chaves (ficam na aba/aparelho como antes). Testes: novo chat-tela-agentes-labs55 + ci-local inteiro. Limites: Android/moto g15 não validado; conversa real depende de chave/CORS; parar não cancela chamada já enviada. Tickets abertos conferidos antes: nenhum.

## labs56 — log das madames copiável pra Muse ler (11/12/2026)
Problema: Gustavo disse (01:49) que copia a conversa das madames e cola pra Muse, e que Muse precisa organizar um jeito de ler esses logs. O registro labs53–55 era só ficha + lista sem número, sem cabeçalho, sem teto/parada/conclusão e só baixar .md. Decisão: formato único simples, pensado pra colar inteiro no chat e pra Muse ler sem adivinhar — instrução de leitura no topo, cabeçalho (versão, data/hora, assunto, agentes apelido/provedor sem chave, teto rodadas/planejadas/teto/feitas, parada, conclusão/dúvida), ficha, turnos numerados com tipo e quem disse, palavra final SALA-LOG-FIM (detecta corte). Implementação: `exportLogMarkdown(log,ficha,meta)` puro e sanitizado (padrão de chave/e-mail apagado, campo key do agente nunca entra), sessão (assunto/agentes/teto/chamadas/parada/conclusão) guardada em localStorage e atualizada a cada chamada/freio, botões Copiar log (clipboard com reserva) e baixar .md/.txt do mesmo texto. Alternativas descartadas: log em JSON (ruim de colar/ler no celular), mandar log pra servidor (não tem servidor, chave/conteúdo ficam no aparelho). Testes: novo chat-log-madames-labs56 + ci-local inteiro. Limites: Android/moto g15 não validado; copiar depende do navegador (reserva: baixar arquivo); log é relato da conversa, consenso não é prova. Tickets abertos conferidos antes: nenhum.

## labs58 — benchmark das madames, mesma ficha pra todas (11/12/2026)
Problema: Gustavo disse (01:53) que a plataforma agora é pra benchmark dessas IAs e que isso resolve — sem medir as madames na mesma tarefa, conversa vira opinião e consenso fingido. Decisão: benchmark dentro da Sala, reusando campos de API/apelido, assunto e ficha já existentes; mesma ficha pra todas, uma chamada cada em sequência (paralelo contaminaria tempo com fila/429), sem ver resposta alheia. Critérios: tempo medido da chamada inteira, tokens estimados por tamanho (custo em dinheiro desconhecido sem preço conferido — não inventar), conclusão declarada na linha CONCLUSAO, eco pela régua ≥85% contra ficha e outras respostas, erro com tempo. Sem ranking/vencedor: 1 amostra, rede/ordem influenciam; repetir é o caminho pra comparar. Implementação: módulo puro `assets/benchmark-madames.js` com call injetado (rede só pelo callProvider/assertEgressUrl existente), confirmação com teto de 1 chamada/madame, Parar tudo entre chamadas, respostas entram no log da sala, registro copiável sanitizado (tabela + respostas + SALA-BENCH-FIM) pra Gustavo colar pra Muse. Alternativas descartadas: ranking automático por nota de outra IA, custo estimado como dinheiro, benchmark em paralelo, nota de qualidade inventada. Testes: novo chat-benchmark-madames-labs58 (mesmo prompt, eco, erro 429, teto, parar, registro sem chave) + ci-local inteiro. Limites: Android/moto g15 não validado; real depende de chave/CORS; parar não cancela chamada já enviada. Tickets abertos conferidos antes: nenhum.

## labs61 — tela inteira, copiar log fixo, lista de IAs (11/12/2026)
Problema: Gustavo testando labs53 (01:51, reforçado 01:58) não enxergava a conversa, faltou copiar log e saber quais IAs colocar. Decisão: acessibilidade primeiro — chat 72dvh fonte 20px alto contraste, barra fixa Copiar log+Tela cheia sempre visível, lista de provedores na tela, campos API recolhíveis fechando ao abrir a sala com rolagem pro chat. Alternativas: só aumentar fonte (insuficiente, botão sumia na rolagem). Testes: chat-acessibilidade-labs61 + ci-local. Limites: Android não validado sem campo; fullscreen depende do navegador. Tickets: nenhum aberto.

## Análise institucional fantasma da máquina / alma (11/12/2026)
Problema: Gustavo pediu (01:59) análise institucional de toda a questão — fantasma da máquina, alma e tudo mais — porque vai ter grupo de discussão pra discutir isso; levantar os pontos e perguntar mais sobre como fazer da maneira mais eficiente e mais legal pro usuário, com cinemática. Decisão registrada na análise: fantasma = metáfora (Ryle, The Concept of Mind, 1949), não prova de consciência; alma = memória local no aparelho (glossário/correções/lições, exportável com hash, apagável), aprendizado do sistema pessoa+sala+registro, não do peso do modelo nem promessa de treino da empresa; legal = AGPL-3.0 sem venda (decisão dele), privacidade local-first Malta×LGPD sem inventar incidência (LGPD Lei nº 13.709/2018, GDPR Regulamento (UE) 2016/679 conferidos), regra de cada casa (Libera: madames autônomas só com permissão explícita da equipe; provedor: limite/trial rotulado, nunca padrão/restrito); eficiência = benchmark mesma ficha sem ranking de 1 amostra, cadeia com ficha de dúvida, eco como defeito; cinemática = conversa no meio da tela, grande e legível (labs59), log de nerd sem esconder a conversa, vilarejo depois. Entregue: `~/workspace/your_files/analise-institucional-fantasma-alma-sala-11162.md` + ZIP, com 20 perguntas pro grupo e pergunta pronta complete-my-reasoning pra próxima IA (palavra final FIM-GRUPO-FANTASMA-ALMA-SALA-11162). Alternativas descartadas: declarar consciência/alma literal, consenso como prova, parecer jurídico inventado. Limites: só docs, sem bump, nada implementado; Android/moto g15 não validado; decisão pendente do Gustavo: primeira pergunta do grupo (alma, Libera, benchmark ou cinemática).

## labs61 — todas do catálogo FreeLLMs sem exceção (11/12/2026)
Problema: Gustavo ordenou colocar todas elas sem exceção do catálogo freellms.org grátis sem cartão. Decisão: todos os 24 provedores na Sala via construtor genérico OpenAI-compatível (provedor+modelo qualquer ID+Base URL+chave da pessoa), catálogo preguiçoso fora da abertura, rótulo trial/limite relatado e rota/CORS não provados, sem chave pública, sem fingir chamada sem endereço. Alternativas: 362 campos fixos (pesado, catálogo muda), só verificados (contraria ordem; labs60 oficial segue como aviso onde conflita). Testes: chat-freellms-todas-labs61 + ci-local. Limites: Android não validado; modelo/limite/CORS mudam por conta. Tickets: nenhum aberto.

## Fronteira de dados — resposta IA fantasma/alma 11/12/2026 (labs63)
- Conferido: risco maior é fronteira mal entendida. Local-first ≠ nada sai: cada fala vai ao provedor logado; log copiado/colado em outra IA é segundo envio a terceiro. Restrito/Missão incompatível com madame externa.
- Implementado Sala labs63: aviso visível antes de abrir sala (provedor recebe assunto/ficha/falas; log colado = outro envio; conferir/editar rascunho; alma=memória local não consciência), confirmações de conversa/benchmark nomeiam saída do aparelho, checkbox Modo restrito/Missão bloqueia conversa e benchmark externos (nenhuma chamada). Tickets Sala conferidos antes: nenhum aberto. Android não validado.
- Pendente: termos de cada provedor sobre chave no navegador, parecer jurídico Malta/LGPD antes de estranho, validação moto g15 antes de reunião alma (pergunta da IA, decisão Gustavo).

## labs63 — música no #sala e Deezer certificado (11/12/2026)
Problema: Gustavo pediu certificar a música dele rolando de fundo no Deezer na Sala; conferindo, o #sala (chat) não tinha player nenhum, só link pra index, e nenhum link Deezer. Fato conferido na página/API oficial do Deezer em 11/12/2026: artista Rubik's Cube Human Rights 298489131, 21 álbuns, últimos 3 CDs presentes — 1140508301 (19/09/2026), 1125531792 (14/09/2026), 1034471432 (02/06/2026), os mesmos 3 do fundo. Decisão: música rola no #sala com o mesmo player único da Sala (YouTube, últimos 3 CDs um de cada vez, ON/OFF lembrado, preguiçoso), Deezer como link oficial visível do artista e do último CD. Alternativas descartadas: player Deezer de fundo (deslogado só prévia de 30s, teste de 07/12/2026 e decisão dele pelo YouTube; segundo player quebrava o autoplay) e fingir que a prévia é a faixa inteira. Implementação: sec-musica no chat.html, CSP só youtube.com, import preguiçoso de musica.js no chat.js, constantes DEEZER_* em musica.js, links na index. Testes: chat-musica-deezer-labs63 + ci-local. Limites: som de verdade e Android/moto g15 só com campo dele; tickets abertos conferidos antes: nenhum.

## labs64 — estado vazio sem tela preta (11/12/2026)
Problema: print do Gustavo 02:06, Sala no centro da tela preta e vazia, sem dizer como começar. Decisão: estado vazio grande no meio do chat, 3 passos e botões APIs/assunto/demo simulada rotulada, no HTML inicial e no render com log vazio. Alternativa descartada: mensagem pequena de sistema no log (polui log copiável). Testes: chat-estado-vazio-labs64 + ci-local verde. Tickets: nenhum aberto. Limite: Android não validado sem campo dele.

## labs65 — provedor próprio, entrar com o próprio negócio (11/12/2026)
Problema: Gustavo 02:07 pediu opção pra pessoa pôr o negócio dela na Sala, além dos provedores listados/catálogo. Decisão: seção “Seu provedor próprio” no #sala com nome, apelido, Base URL OpenAI-compatível, modelo e chave da pessoa; validação pura `validateOwnProvider` (https, http só localhost, sem usuário/senha no endereço, campos obrigatórios), entra como agente `custom` na conversa/benchmark/log, campo da chave limpo ao entrar, aviso de fronteira de dados junto do formulário. Correção junto: chave com formato de outra empresa não sobrescreve provedor próprio com endpoint. Alternativa descartada: só o catálogo FreeLLMs (não cobre empresa/servidor da pessoa). Testes: chat-provedor-proprio-labs65 + ci-local. Tickets abertos conferidos antes: nenhum. Limite: rota/CORS do endereço da pessoa não provados; Android/moto g15 não validado sem campo dele.

## labs66 — tutorial do Google explicando tudo (11/12/2026)
Problema: Gustavo 02:08 pediu tutorial do Google explicando tudo isso (Sala das madames/APIs), simples pra tela do celular. O tutorial existente no #sala era curto, fechado e misturava GitHub sem cobrir benchmark/log/ticket/limites/música. Decisão: um tutorial só, pt-BR, um passo de cada vez — chave grátis AI Studio sem cartão passo a passo, outras APIs e catálogo/provedor próprio, assunto/ficha, conversa com teto/Parar tudo/demo, benchmark sem ranking, copiar/editar log, ticket fácil, fronteira de dados e Modo restrito, música últimos 3 CDs, IRC com permissão. Implementação: seção de tutorial do chat.html reescrita e aberta (id tutorial-google), arquivo completo docs/tutorial-google-sala-madames.md, seção README pt/en, bump labs66. Alternativas descartadas: vídeo (pesado, ele com dor de cabeça e foco ruim na tela), tutorial só no README (não acha no celular). Testes: chat-tutorial-google-labs66 + ci-local. Tickets abertos conferidos antes: nenhum. Limite: Android/moto g15 não validado sem campo dele; limite de cada provedor muda na conta.

## labs67 — KISS radical, tudo errado (11/12/2026)
Problema: Gustavo 02:08 disse “Kiss, K I S S, nosso tudo errado” e pediu simplificar dentro do aplicativo mantendo as keys. A tela tinha ticket no topo, ficha/fronteira/restrito/editar log/teto abertos, campos de API/provedor próprio/catálogo abertos, demo/IRC/tutorial/benchmark/música expostos — a conversa competia com tudo. Decisão: frente só assunto → madames logadas → abrir a sala → copiar o log, com Parar tudo por segurança e atalhos Colocar APIs/Tutorial rápido; resto inteiro recolhido em Mais opções (canal e geral), sem apagar função. Tutorial do Google labs66 continua dentro do app, fechado, um toque no botão. Chaves guardadas neste aparelho em localStorage (campos, outras chaves, provedor próprio e catálogo restaurados), com Apagar chaves guardadas e aviso honesto; nunca no log/ticket/canal. Alternativas descartadas: apagar recursos (ele pediu simplificar, não amputar), esconder Parar tudo (freio de segurança), chave só na aba (ele pediu manter as keys). Implementação: reordenação do chat.html, status madames-logadas, salvar/restaurar/apagar em chat.js, interface organizada preservando pai da seção. Testes: chat-kiss-labs67 + ci-local. Tickets abertos conferidos antes: nenhum. Limite: Android/moto g15 não validado sem campo dele; chave guardada é risco de quem pega o aparelho, dito na tela.

## Resposta Qwen — fantasma/alma conferido (11/12/2026, labs69)
Gustavo colou resposta da Qwen à análise fantasma/alma (ela declarou: leu só o bloco; conferiu fontes públicas citadas). Conferência nossa e registro:
- **Fontes que ela conferiu:** Ryle 1949/Koestler 1967; LGPD Lei nº 13.709/2018 (art. 3º critérios territoriais objetivos); GDPR Regulamento (UE) 2016/679 + Malta Data Protection Act Cap. 586; FAQ GNU vender cópias permitido; política Libera atual (permissão explícita dos operadores, rotulagem cloak/gecos com admin alcançável, conteúdo LLM marcado, opt-out padrão, tópico do operador = opt-in+aviso, humano presente; +B existe, exigência de bot mode p/ LLM adiada segundo ata); fullscreen exige gesto (MDN).
- **Correções aceitas:** (1) pedido de permissão à Libera **não pode ser feito via LLM** — nosso texto pronto em inglês colidia; retirado na labs69, virou checklist, pessoa escreve com próprias palavras e envia; ler canal com LLM/colar log do canal em IA = log público, permissão dos operadores antes; cadeia autônoma na Libera fora sem staff. (2) “~1 msg/2s” não conferido na política atual — nosso 2,1s/linha é freio nosso, não regra citada. (3) **Hash = integridade, não anonimização**; export da alma precisa prévia+checklist; titularidade de saída de IA não provada, não prometer na tela. (4) **Eco ≠ convergência**: todas acertarem gabarito às cegas é sucesso; régua separa similaridade par a par × acerto independente; proposta pré-registrar algoritmo (shingles 3 palavras, Jaccard ≥0,85), n=5, ordem rotacionada, mediana+intervalo, gabarito com hash+data antes — proposta, não adotada. (5) Fullscreen automático não confiável: layout expande sozinho, Fullscreen API só no botão (já é assim). (6) Alma única da sala por assunto, correções com proveniência, glossário oficial manda, conflito local marcado pendente — proposta pro grupo.
- **Risco maior dela:** consenso bem escrito substituir prova de campo (eco escalado pra instituição). Freio: gate duro de campo, ata carimbada “não validado em campo”, uma ficha por reunião, divergência como dado. Recomendação dela (opinião): primeira reunião = cinemática da tela, cuja prova é o fato pendente no moto g15. Decisão continua do Gustavo.
- Implementado: só o ajuste de aviso labs69 (checklist Libera). Resto é proposta registrada, nada adotado sem Gustavo/medição. Android não validado; experimento 1 página Tradutor segue próximo fato.

## labs69 — toda a família Claude (11/12/2026)
Problema: Gustavo pediu toda a família Claude e pesquisar agentes tipo Cloud/Fable; havia um campo genérico Madame Claude com tiers antigos 4.5. Fato oficial Anthropic/Claude Platform conferido 11/12/2026: Fable existe — Fable 5.2 `claude-fable-5-2` US$ 8/US$ 40 por 1M, Opus 5.5 `claude-opus-5-5` US$ 4/US$ 20, Sonnet 5.5 `claude-sonnet-5-5` US$ 2/US$ 10, Haiku 5.5 `claude-haiku-5-5` a partir de US$ 0,10/US$ 0,50 (prompt >100 mil US$ 0,50/US$ 2,50); Mythos 5.2 só organizações verificadas, fora. API sem nível grátis/trial self-serve/crédito grátis inicial; mínimo US$ 5 ou créditos Max/Ultra/Team. Decisão: quatro campos pagos rotulados, mesma chave pode repetir gastando por chamada, tiers atuais, sem `temperature` Anthropic (400 nos atuais), CORS pelo cabeçalho oficial já existente com aviso ZDR/CMEK 401. Alternativas descartadas: fingir Claude grátis, incluir Mythos, manter IDs 4.5 como atuais. Testes: chat-familia-claude-labs69 + ci-local. Limites: Android/chave/crédito reais só campo dele; tickets conferidos: nenhum.

## labs71 — sempre a versão mais nova (11/12/2026)
Problema: Gustavo 02:16 perguntou como fazer quem clicou sempre cair na versão mais nova; relatos repetidos de Pages/cache mostrando versão anterior. Causa conferida no código: registro `sw.js?v=labsNN` fazia a página velha procurar só o worker daquela versão, e a navegação no SW corria rede×cache por 3,5s podendo servir HTML velho. Decisão: registro estável `sw.js` sem query + versão dentro do arquivo + `updateViaCache:'none'` + `reg.update()` ao abrir/voltar/foco; navegação/HTML/manifest rede-primeiro `no-store` sem corrida (cache só offline/erro), asset versionado imutável mantém corrida; parado recarrega sozinho uma vez, conversando só aviso com botão. Alternativas descartadas: link com `?v=` novo a cada versão (quem tem link velho continua velho), apagar cache/localStorage (perderia chaves/log), recarregar no meio da conversa. Implementação: `assets/atualizacao.js` novo (vigia, banner, rascunho assunto/ficha restaurado), `sw.js` labs71 com chat no pré-cache, flag `__salaConversando`, bump labs69→labs71. Testes: chat-atualizacao-labs71 + ci-local inteiro verde; tickets abertos: nenhum. Limites: primeira abertura depois desta correção ainda pode vir do cache antigo uma vez (o registro velho não conhece o novo); daí em diante atualiza sozinho. Android/moto g15 não validado sem campo dele.

## Perplexity — restante da análise: 20 perguntas, propostas NÃO adotadas (11/12/2026)
Gustavo colou (02:31) o restante da análise institucional vindo da Madame Perplexity: proposta de resposta pra cada uma das 20 perguntas do estoque (alma 1–5, legal 6–10, eficiência 11–15, cinemática 16–20) + ordem sugerida das reuniões. Ela mesma declarou: propostas pro grupo discutir, nenhuma medida nem conferida fora do texto colado, quem decide é o Gustavo. **Registro: propostas NÃO adotadas** — nada vira regra, número ou implementação sem decisão dele e/ou medição no moto g15. Só docs, sem bump.
- **Alma (proposta):** memória começa só log+conclusão+correções marcadas pela pessoa com data; por assunto com campo opcional por madame; tela "Minha memória" ver/editar/apagar/exportar em 1 toque, sem-gravar visível; export com hash após varredura bloqueando chave/nome/documento e revisão da pessoa (correção Qwen já registrada: hash = integridade, não anonimização); glossário oficial manda, divergência vira aviso, não sobrescreve.
- **Legal (proposta):** Android primeiro, permissão Libera em paralelo só com texto pronto (correção Qwen já registrada: pedido escrito e enviado pela pessoa, nunca via LLM); Ergo próprio em aberto, máquina sempre ligada + moderador, custo/decisão do Gustavo, nada contratado; log público com aviso simples + aceite por clique, desenho a validar, não conclusão jurídica; arquivo exportado é da pessoa, escrever na tela (titularidade de saída de IA não provada — Qwen); parecer jurídico: teste fechado com conhecidos sem dado pessoal reduz risco, convite aberto pede parecer — necessidade não provada.
- **Eficiência (proposta):** tarefa-padrão = ficha real do projeto, gabarito com Gustavo/Muse, calibração fixa só controle; baseline 5 repetições/madame ordem alternada antes de régua (número não provado); eco 85% segue hipótese + proporção de palavras novas por código sem outra IA julgando (correção Qwen: eco ≠ convergência, acerto cego do gabarito é sucesso); teto inicial chute 3 rodadas/6 chamadas, sobe só se log mostrar corte cedo; chamar a pessoa quando não conclui no teto, divergência sem medição que resolva, ou ficha toca dado pessoal.
- **Cinemática (proposta):** fala a fala com pausa curta + botão Pular, hipótese de cansar menos, testar os dois modos no moto g15; pessoa escolhe elenco, padrão fixo por provedor, personagens originais; log de nerd recolhível abaixo, sempre visíveis Copiar log/Parar tudo/contador; tela cheia só no botão lembrando escolha (fullscreen exige gesto — Qwen/MDN); vilarejo voxel depois da conversa provada no Android.
- **Ordem sugerida das reuniões (opinião dela):** 1) validação moto g15 + cinemática 16–19; 2) alma/memória 1–5; 3) benchmark 11–15 baseline antes de régua; 4) legal/Libera 6–10; 5) vilarejo 20. Converge com recomendação Qwen (primeira reunião = cinemática/campo) sem virar decisão: escolha continua do Gustavo, gate de campo e ata "não validado em campo" seguem valendo.
- **Próximo input Perplexity:** `input-perplexity-primeira-reuniao-cinematica-campo-11162.md` + ZIP, complete-my-reasoning: ficha da primeira reunião cinemática+campo (pergunta exata, critério escrito antes, o que Gustavo anota no moto g15, o que prova/não prova, próximo passo por resultado), sem empurrar se exausto/com dor de cabeça, sem adotar as 20 propostas por ele.
- **Limites:** Android/moto g15 não validado; experimento 1 página do Tradutor segue próximo fato; FP/FN proposta pendente do Gustavo.

## Perplexity — cluster/paralelo/feedback/ML/OCR, propostas NÃO adotadas (11/12/2026)
Gustavo colou (02:34) resposta da Madame Perplexity às perguntas sinistras (cluster, paralelo, feedback, ML, tese institucional e o principal: cluster/paralelo na decodificação do OCR do Tradutor). Ela declarou: leu só o bloco colado, sem repositório/código/ZIP/medição, nada medido; fato = desenho relatado, hipótese = falta medir. **Registro: propostas NÃO adotadas** — nada vira regra, número, teto ou implementação sem decisão do Gustavo e/ou medição no moto g15. Só docs, sem bump.
- **Cluster × metáfora (correção dela aceita como leitura):** fila/escalonamento por chave/falha parcial/resultado parcial são mecanismos distribuídos de verdade no desenho relatado, mas é balanceador de cotas gratuitas de terceiros, sem controle dos nós e sem ganho garantido; metáfora engana se sugerir capacidade somada ("5 chaves = 5× mais rápido" não provado). Nunca prometer: mais chaves = mais rápido, limite fixo de provedor, nunca haverá 429, parcial revisado, nada se perde em qualquer falha, ranking de provedor.
- **Paralelo (regra proposta):** paraleliza o que espera rede (tradução do já lido por chave); serializa o que disputa CPU/memória do aparelho (render, pré-processo, reconhecimento 1 Worker até medir, ordem/colunas, PDF no final). Pipeline página a página melhora continuidade percebida, não tempo total do OCR — hipótese. Benchmark Sala em sequência; conversa paralela opcional contamina tempo/eco.
- **OCR (principal):** experimento de 1 página decide pelo relógio — renderMs × reconhecerMs, t0–t5, chars gabarito, aba viva ≤5s passa/6s reprova (régua já adotada). Se reconhecimento domina, chave extra não ajuda; melhoria é OCR local ou rota IA Labs opcional. Se tradução espera OCR, pipeline entra. Só testar 2 Workers com memória medida sobrando e aba viva. Sem prometer aceleração antes da medição.
- **Feedback sem vigiar (proposta):** sinais mínimos agregados opt-in — faixa de tela, faixa de memória aproximada, etapa/tipo de erro, tempo por etapa em faixas, satisfação 1 toque associada à etapa; fora nome/chave/conversa/documento/IP/fingerprint/ID persistente/sequência por pessoa/horário exato; tela "o que será enviado" + apagar; ticket só com clique; conserto de padrão agregado, sem ticket automático por usuário.
- **ML × regra simples:** hoje ML é enfeite com pouco usuário/dado esparso; regra determinística primeiro (memória baixa → menos concorrência; AIMD p/ 429; tabela etapa×tempo×memória). ML só com volume agregado suficiente (número não provado) e regra comprovadamente insuficiente; pessoa decide.
- **Tese institucional:** fato = site estático AGPL, chaves/aparelho da pessoa, sem servidor nosso; metáfora = cluster/alma; hipótese = balancear cotas melhora experiência; novo só na montagem (local-first + chaves da pessoa + glossário oficial + log visível), sem algoritmo novo vendido.
- **Elo que faltava (risco/oportunidade):** várias chaves p/ driblar limite pode violar regra do provedor — não provado por provedor, conferir termos; freio proposto regra visível uma chave por provedor/pessoa, sem contas extras p/ cota, teto respeitando 429. Oportunidade = transparência do limite real (cooldown/AIMD no log), não velocidade.
- **Pergunta dela registrada sem presumir:** primeira medição só OCR de 1 página, sem tocar em chaves? Decisão do Gustavo; experimento segue próximo fato, sem empurrar se exausto/com dor de cabeça.
- **Próximo input Perplexity:** `input-perplexity-experimento-ocr-motog15-11162.md` + ZIP, complete-my-reasoning: ficha fechada do experimento OCR moto g15 (critério antes, roteiro celular, resultado → próximo passo único), sem adotar propostas por ele.
- **Limites:** Android/moto g15 não validado; Tradutor 1.1.162 sem bump; FP/FN proposta pendente do Gustavo.

## Benchmark agregado da página — opt-in (11/12/2026, labs73)
**Problema:** Gustavo pediu manter informações de uso pra melhorar o site e ter mais views, e perguntou de ticket automático por usuário marcando sessão. Ticket automático sem clique = vigilância e spam no GitHub; recusado no desenho. **Decisão:** benchmark agregado opt-in, desligado por padrão, DNT/GPC mandam; só ação fechada conhecida, travou-erro/travou-longo sem detalhe, faixa de tempo e versão; sem nome/chave/conversa/IP/fingerprint/user-agent; lote 5 min; ticket só no clique; dashboard público agregado. Alternativas descartadas: ticket por sessão (vigilância/spam), heatmap com coordenada/texto (dado demais), ligar por padrão (opt-in é o combinado novo; contador de visitas antigo segue decisão anterior dele). **Implementação:** `assets/benchmark-pagina.js` + seção no #sala + strings nos 37 dicionários (pt/en/es/fr/de/gn traduzidas, demais em inglês por enquanto — dito, não fingido); Worker: `estatisticas.js` do Tradutor ganhou evento `benchmark-pagina` só da Sala com esquema fechado, contadores `site:sala:bench:*`, resumo/dashboard/súmula; bundle publicado pela API Cloudflare com binding STATS e conferido ao vivo (benchmark vazio, evento inválido 400, ticket health intacto). Coordenado com tradução 37 línguas (labs71), ticket principal (labs72) e câmera do vilarejo na mesma árvore; bump labs73 por cima, mesmo link de sempre. **Testes:** `chat-benchmark-pagina` (cliente) + `benchmark-pagina-sala` (Worker) + ci-local. **Limites:** Android/moto g15 não validado; dado só existe se pessoa ligar; ML aqui é priorizar conserto por contador, nenhum modelo treinado com dado de pessoa.

## Decisão do Gustavo — cinemática da Sala primeiro (11/12/2026, 02:37)
A Madame Qwen respondeu ao input fantasma/alma/campo e fechou com uma pergunta só: a primeira sessão de campo no moto g15 mede a cinemática da Sala ou a ficha DÚVIDA-001 do Tradutor? **Gustavo decidiu: cinemática da Sala primeiro.** É decisão dele, não consenso das madames — Qwen e Perplexity recomendaram esse caminho como opinião, e a escolha foi dele.
- **O que a decisão significa:** primeira sessão de campo = ver se o celular aguenta a tela da Sala sem cansar a vista (conversa no meio da tela, grande/legível, todas as madames visíveis/enquadradas — relato dele 02:24–02:25: vilarejo voxel "não dá pra ver", câmera tem que manter todas no quadro; copiar log em 1 toque; fala a fala × tudo de uma vez). Critério escrito antes, ata carimbada "não validado em campo" até passar.
- **O que ela não significa:** DÚVIDA-001/experimento de 1 página do Tradutor não foi cancelado nem rebaixado — vem depois da cinemática, na ordem que ele escolheu. Se a tela reprova, mexe na pintura antes de ligar o motor; uma mudança de cada vez.
- **Sem empurrar:** ele relatou dor de cabeça e dificuldade de enxergar; sessão só quando ele quiser, um passo de cada vez.
- Só docs, sem bump. Android/moto g15 não validado. Próximo input Qwen: `input-qwen-cinematica-primeiro-campo-11162.md` + ZIP, com a decisão e pedido da ficha fechada da sessão de cinemática.

## Qwen — ficha cinemática + pré-registro benchmark (11/12/2026, 02:38) — PROPOSTAS NÃO ADOTADAS
Gustavo colou a resposta da Madame Qwen (só leu o bloco; labs68/1.1.162 como relato). Registrado como proposta, nada adotado, sem bump:
- Cinemática e DÚVIDA-001 não na mesma sessão (contaminação/fadiga); uma ficha por sessão. Decisão cinemática primeiro já era do Gustavo (02:37).
- Ficha cinemática moto g15 proposta: 10 itens observáveis (conversa meio tela, legível, quem fala/processando, falas uma a uma sem puxar tela, controles sempre vista, copiar log 1 toque numerado/palavra final/sem chave = item crítico que para tudo, Parar tudo honesto, música muda até toque sem cobrir, tela cheia só botão, tempo 1ª fala só registra); contexto rede/horário/cansaço; prova só naquele aparelho/rede/horário; adiar por saúde é resultado válido.
- Pré-registro benchmark proposta p/ adotar/recusar: gabarito hash+data antes, cego, n=5, ordem rotacionada, tempo chamada inteira, tokens estimativa rotulada/usage medido, eco shingles 3 palavras Jaccard ≥0,85 congelado, convergência = acerto gabarito às cegas, sem ranking, mudar algoritmo/n/ordem depois invalida rodada.
- Alma campos mínimos por assunto + tela celular proposta; nunca chave/documento/restrito/dado terceiro sem consentimento; glossário oficial manda.
- Elo fraco novo (hipótese conferir código): chave guardada + tutorial/música terceiros na página — script lê o que página lê, iframe outra origem não; conferir script×iframe antes de estranho.
- Legal: incidência/papéis não provados; conferir termos provedores com data antes convidar estranho.

## labs74 — mexer a tela do vilarejo (11/12/2026)
Problema: Gustavo 02:39 pediu jeito da pessoa mexer a tela do vilarejo pra baixo, pra cima, pro lado e pro outro, pra ver cada coisa — a câmera automática (enquadrar todas) sozinha não deixava olhar de perto. Decisão: vista manual sobre o enquadramento automático, sem tirar a câmera de todas: arrastar 1 dedo/mouse, pinça 2 dedos com zoom em volta do meio dos dedos, roda, teclado e botões grandes acessíveis (setas, aproximar/afastar, Ver todas). Alternativas descartadas: só gestos (quem não consegue arrastar fica fora), zoom sem teto/pan livre (cena some e ele já relatou não enxergar), câmera seguindo uma agente só (pedido era ver cada coisa e todas). Implementação: `clampVoxelView/panVoxelView/zoomVoxelViewAt` puros em `assets/voxel.js`, `drawVoxels` aceita `view`, pointer events + botões em `assets/chat.js`, controles/status em `chat.html`, textos nas 37 línguas e correção da versão velha na tradução. Coordenado com tradução labs71, ticket principal labs72 e benchmark labs73; mesmo link, atualização automática. Testes: `chat-vilarejo-pan-zoom-labs74` + câmera/i18n + ci-local. Tickets abertos conferidos antes: nenhum. Limite: Android/moto g15 não validado sem campo dele; gesto real no aparelho é a prova pendente da cinemática.
