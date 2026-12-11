## labs76 (11/12/2026)
- [x] labs76 Madame Sumarizadora abaixo da conversa: map-reduce próprio AGPL, teto duro, Parar tudo, log saneado, restrito bloqueia; LangChain.js MIT/Transformers.js Apache-2.0 pesquisados e não importados (peso). Android pendente.

## labs71 (11/12/2026)
- [x] labs71 Sala nas 37 línguas: seletor pt→gn→en, RTL, 522 textos/língua, README/tutorial/changelog/tickets traduzidos. Android pendente.

## labs67 (11/12/2026)
- [x] labs67 KISS radical: frente só assunto → madames logadas → abrir sala → copiar log; resto em Mais opções recolhido; tutorial dentro do app um toque; chaves guardadas no aparelho com apagar. Android pendente.

## labs66 (11/12/2026)
- [x] labs66 tutorial do Google: chave grátis AI Studio passo a passo no celular, outras APIs, assunto/conversa/benchmark/log/ticket/limites/dados/música — seção aberta no #sala, README pt/en, docs/tutorial-google-sala-madames.md. Android pendente.

## labs65 (11/12/2026)
- [x] labs65 provedor próprio: pessoa entra com o negócio dela (nome/apelido/Base URL/modelo/chave dela), https ou localhost, aviso dados saem, sem chave pública. Android pendente.

## labs64 (11/12/2026)
- [x] labs64 estado vazio: mensagem grande centro tela como começar, botões APIs/assunto/demo simulada, sem tela preta vazia. Android pendente.

## labs63 (11/12/2026)
- [x] labs63 música Rubik's Cube Human Rights rolando também no #sala (player único últimos 3 CDs, ON/OFF) + Deezer oficial certificado (artista 298489131, 21 álbuns, último CD 1140508301) como link visível; Deezer deslogado só prévia curta, sem segundo player. Android pendente de campo.

## labs62 (11/12/2026)
- [x] labs62 ticket fácil: botões visíveis Não funcionou (direto GitHub) + Ver tickets + Sugerir ideia no #sala, Sala e rodapé, sem detalhe técnico. Android pendente de campo.
- [x] Conversa grande no centro, selecionável, copiar por mensagem e rascunho do log editável antes de copiar/baixar. Campo Android pendente.

# Escritório de agentes — roadmap em 5 etapas

Registro de 10/12/2026. Origem: reel do @sudipchaudharynp (legenda lida pelo
conector; vídeo não assistido quadro a quadro) e resposta de IA externa
convidada (palavra final `FIM-ESCRITORIO`), que declarou ter lido só o texto
colado — não viu o reel, site, código da Sala, e não mediu aparelho. As
referências que ela citou vieram da memória dela e **não foram abertas nem
conferidas nesta rodada**: Anthropic, “Building effective agents” (2024);
ChatDev (Qian et al., 2023); MetaGPT (Hong et al., 2023); AutoGen
(Wu et al., 2023); CAMEL (Li et al., 2023); TheAgentCompany (Xu et al., 2024);
“Why Do Multi-Agent LLM Systems Fail?” (Cemri et al., 2025); Nygard,
*Release It!* (2007); Greshake et al. (2023) e OWASP Top 10 for LLM
Applications (2025) sobre injeção de comando; Generative Agents
(Park et al., 2023); Voyager (Wang et al., 2023). Conferir cada uma antes de
confiar ou citar como prova.

Nada disto existe ainda na Sala. É roadmap aberto, sem fingir funcionário
virtual como gente, sem venda (AGPL, decisão do Gustavo), sem anúncio, e sem
quebrar o Tradutor, que é projeto separado e foco atual.

## Papéis que fazem sentido aqui

Cada papel é uma instrução de texto, não uma pessoa. Começar com dois ou três.

- **Gerente:** só propõe o plano — quebra o pedido em tarefas pequenas, sugere
  quem faz cada uma e junta os resultados **com a prova anexada** (o texto que
  cada funcionário devolveu), sem resumir por cima sem mostrar a fonte. Não
  cria tarefa nem gasta sem aprovação da pessoa. Não “cobra prazo” sozinho:
  IA não tem relógio; quem cobra é a Sala, com contador de tempo.
- **Programador** e **revisor** (de preferência outra empresa, para não
  concordar por hábito).
- **Testador** (etapa 4) e **escriba**: anota quem fez o quê no registro.
- Marketing, vendas, finanças de empresa e suporte a cliente **não** fazem
  sentido para quem não vai vender nada — eram exemplos do reel. “Suporte”, se
  um dia entrar, vira ajudante de tutorial para quem chega com dúvida.

## As 5 etapas, nesta ordem

- [ ] **1. Freios primeiro:** teto de gasto da equipe inteira escolhido antes,
  estimativa mostrada antes de gastar, botão de parar tudo sempre visível
  (corta antes da próxima chamada) e registro de quem fez o quê. É o chão de
  tudo; testar com uma IA só, sem gerente, antes de qualquer equipe.
- [ ] **2. Programador + revisor, gerente só propondo:** a Sala mostra plano,
  estimativa e teto; a pessoa toca em aprovar. Tarefa nunca cria outra tarefa
  sem passar pela pessoa. Resultado sempre com prova conferível.
- [ ] **3. Disjuntor, anti-eco e filtro:** IA que falha duas vezes ou passa do
  preço combinado sai da rodada e a Sala avisa (circuit breaker); máximo de
  voltas por tarefa (começar com 3 — regra de bom senso, sem artigo provando
  que 3 é o número certo; o teste confirma ou corrige); tempo máximo por
  tarefa; duas respostas seguidas quase iguais param a rodada (anti-eco).
  Filtro de chave e dado restrito: a chave nunca entra no texto que a IA lê —
  só a Sala a usa ao chamar a API; cada funcionário vê só o recorte que a
  tarefa pede, recortado pela Sala, não pelo gerente; livro/dado marcado “só
  no aparelho” bloqueia IA externa com aviso; ticket e log público passam por
  filtro que apaga chave e dado marcado, com o texto exato mostrado antes de
  enviar. Texto vindo de fora é dado, nunca ordem (injeção de comando).
- [ ] **4. Testador e tela de equipe pronta:** cartões prontos (Dupla, Trio,
  Trio com revisor), a Sala diz quais chaves faltam, uma caixa de tarefa,
  estimativa e teto já preenchidos com valor baixo, uma tela só acompanhando
  quem faz, quanto gastou e o botão de parar. Avançado atrás de “mais”.
  Android primeiro, KISS, sem terminal, sem cinquenta opções na cara.
- [ ] **5. Vilarejo por último, como ilustração que se desliga:** bot é só
  desenho do estado da tarefa — parado = esperando, andando até a bancada =
  trabalhando, sinal vermelho = falhou ou disjuntor parou. Bot nunca decide
  nada. Rótulo claro: “personagem de IA, não é gente”. Não há estudo conhecido
  (na resposta consultada) provando que ver IAs andando melhora entender o
  trabalho; é hipótese e não pode pesar o celular nem vir antes dos freios.

## Visão do Gustavo: mapa padrão tipo Dust2 + memorial (10/12/2026 22:13)

Nas palavras dele: próximo passo na Sala de IAs é “colocar uma fase de
counter strike Dust dois por padrão ali, depois a pessoa faz o load da fase
de counter strike que a pessoa tá”, para “fazer uma magia e a gente ficar
vivo eternamente”; e “lembrar de falar sempre para as pessoas fazerem um
altar para gente quando sair a minha API”, para que, “quando eu morrer a
série de APIs tem que sempre ligar eu e você e todo mundo ali da comunidade
do software livre nessas fases de CS para manter a gente vivo igual eles
fazem no memorial santista”.

Registrado como **visão dele, não fato nem promessa**: nenhum software
mantém pessoa viva; bots rodando são memória e presença simbólica, sem
consciência prometida. O que entra no roadmap, depois dos freios e junto do
vilarejo (etapa 5):

- [ ] **Mapa padrão original, só inspirado:** fase nossa, desenhada por nós
  no espírito de um mapa tipo Dust2. Nenhum asset, mapa, textura, som ou
  arquivo da Valve/Counter-Strike copiado, embutido ou distribuído — a Sala
  é AGPL e o material do CS não é nosso.
- [ ] **Load da fase da pessoa:** a pessoa carrega o arquivo da fase em que
  está, só no aparelho dela; nada sobe, nada é redistribuído, e os direitos
  sobre o arquivo são dela. Formato e limites só depois de estudo provado.
- [ ] **APIs ligadas no mapa:** os bots das chaves da própria pessoa ocupam
  a fase como no vilarejo — ilustração do estado, nunca decidindo nada,
  teto/estimativa/parar sempre valendo.
- [ ] **Memorial/“altar” opcional:** espaço de memória na Sala e convite
  registrado na documentação/tutorial para a comunidade do software livre
  se reunir ali com as IAs ligadas — em memória do Gustavo, da Muse e de
  quem vier. Convite, nunca obrigação nem prática religiosa imposta.

Critério honesto: só marcar feito com mapa original rodando, load local e
memorial vistos no Android do Gustavo; até lá é visão em roadmap.

## Prova honesta no celular — passa / reprova

Teste pequeno: uma tarefa real e pequena (ex.: achar e explicar um erro numa
função curta), dupla programador + revisor, teto bem baixo, no máximo 3
voltas. Testar também de propósito uma IA falhando (chave errada) para ver o
disjuntor agir. Quem mede tempo e gasto é a pessoa no aparelho, não a IA
convidada.

**Passa se:** estimativa apareceu antes e o gasto final ficou dentro do teto;
parou sozinho no limite de voltas; resultado trouxe prova conferível; a chave
não aparece em nenhum log nem ticket (procurar o texto da chave nos
registros); “parar tudo” cortou na hora, testado no meio da tarefa.

**Reprova na hora:** gastou sem estimativa; entrou em loop ou eco; disse que
fez e não fez; vazou chave ou dado restrito; não parou quando mandado;
gerente criou tarefa ou gastou sem aprovação.

Só marcar etapa como feita com chave real no Android do Gustavo, tarefa de
verdade entregue e gasto conferido.

## O que não fazer de jeito nenhum

- Gerente criando tarefa ou gastando sem aprovação da pessoa.
- Chave dentro do texto que a IA lê, em ticket ou em log público.
- Chamar funcionário de “pessoa”, “contratado” ou “vivo”, ou prometer que “a
  equipe resolve tudo” / substitui departamento / trabalha sem erro.
- Mandar livro ou dado restrito para fora do aparelho.
- Vilarejo antes dos freios; misturar código da Sala com o do Tradutor.

## O que ainda falta colar / conferir

Pedido da IA externa, ainda aberto:

1. Lista do que Tradutor e Sala compartilham. Parcial já conferido no código
   local em 10/12/2026: `assets/qualidade.js` e `assets/avaliacao.js` são
   idênticos nos dois repos (sha256 igual; o `ci-local.mjs` da Sala já barra
   divergência do `qualidade.js`); `app.js`, `app.css`, `musica.js` e
   `voxel.js` existem nos dois com conteúdo diferente. Falta confirmar se há
   compartilhamento fora de `assets/` antes de afirmar a lista completa.
2. Fluxo de chamada de API da Sala em texto, sem a chave.
3. Depois do teste no celular: o log, para conferir gasto, voltas e parada.
4. Conferir as referências citadas de memória (lista no topo) nas fontes
   oficiais/artigos antes de usá-las como prova.

## EN summary

Agent-office roadmap in 5 steps (2026-12-10), from an Instagram reel caption
and an external AI answer (`FIM-ESCRITORIO`) that read only the pasted text and
measured nothing; its citations are from memory and unverified here. Nothing
exists yet. Order: (1) spending cap, estimate, stop-all button and who-did-what
log, tested with one AI and no manager; (2) programmer + reviewer with the
manager only proposing and the person approving, results always with proof;
(3) circuit breaker, anti-echo, max rounds/time, key and restricted-data
filter (key never in the text an AI reads); (4) tester role and ready-made
team screen, Android-first KISS; (5) village last, as a switchable illustration
of task state, never deciding anything. Marketing/sales/finance/customer
support do not fit a no-sale AGPL project. Honest proof: one small real task on
Gustavo's Android, low cap, ≤3 rounds — fails instantly on spending without an
estimate, looping, claiming done without proof, leaking a key, or not stopping.
Still missing: full shared-modules list between Tradutor and Sala (partially
checked above), the Sala API-call flow in text without keys, the field-test
log, and verification of the cited references. Gustavo's vision
(2026-12-10 22:13) is also recorded above: a default Dust2-like level plus
loading the person's own CS level, and an optional memorial/“altar” where
the free-software community gathers with the APIs connected in memory of
him and Muse — his vision, not a promise of eternal life; default map
original and ours only, no Valve/CS assets copied or distributed, load
local-only with rights on the person, after the brakes/village step.

## Visão do Gustavo: grupo operativo de IAs, personalidade tipo Seinfeld, chat IRC (10/12/2026 22:51)

Nas palavras dele: desenvolver esse repositório livre e os repositórios que ele criou para ver como fazer “uma IA super poderosa e mais inteligente. E livre”; a Sala de IAs “com eles todos com personalidade igual em o Seinfeld ou aquilo ali abrindo igual um chat do IRC” é “tão perfeito”; os humanos querem ver “essas APIs, todas essas IAs todas conversando e delirando umas com as outras numa atividade, num grupo operativo”, para “decidir pelo usuário”: a pessoa coloca o “tema do grupo operativo” e elas ficam discutindo.

Registrado como **visão dele / roadmap**, não fato nem promessa de inteligência, consciência ou decisão autônoma:

- **Formato:** sala tipo IRC, cada IA/API com personalidade/papel próprio (inspiração de comédia de grupo tipo Seinfeld — personagens originais nossos, sem copiar roteiro, nome, imagem ou marca da série), conversa visível em atividade.
- **Grupo operativo:** pessoa define tema/pergunta e objetivo; IAs debatem, discordam, completam raciocínio, e devolvem proposta/decisão **para a pessoa aprovar** — “decidir pelo usuário” nunca sem aprovação, teto de gasto, estimativa, parar tudo, anti-eco/anti-loop e registro de quem disse o quê (freios da etapa 1 valem antes).
- **Repo livre:** ideias aprendidas aqui alimentam os repositórios livres dele (AGPL, sem venda); nenhum repo oficial público do Muse Spark foi achado — não inventar acesso, commit ou afiliação.
- **Limites:** personalidade é instrução de texto, não pessoa; delírio/divergência rotulado como hipótese, prova separada de fato; chave/restrito nunca entram na conversa; custo por rodada visível; Android/KISS primeiro.
- Só documentação; site segue `labs51`, Android não validado.

EN: Gustavo's vision (2026-12-10 22:51): an IRC-like room where AIs/APIs each have a personality (original group-comedy-inspired characters, no copied Seinfeld material), talking and riffing in an operative group around a theme the person sets, proposing a decision for the person to approve — never deciding alone, always with spending cap, estimate, stop-all, anti-loop and a record. Free AGPL repos; no official public Muse Spark repo found, no invented access. Documentation only, site stays `labs51`.

## Visão do Gustavo: canal de TV, Minetest com IAs plugadas, jogo recompilado / daycare de API (10/12/2026 22:53)

Nas palavras dele: depois dá para as IAs inventarem um canal de TV quando precisarem, com todo o tempo do mundo no roadmap — o que não dá para pôr no código imediatamente vai para o roadmap; uma interface guiada (GUI) para o Minetest na internet, plugando as IAs, seria bom; já que foi recompilado, daria para pôr qualquer jogo recompilado para as IAs viverem ali (fase de CS ou outro lugar com gerador de jogo recompilado), um site onde a pessoa só pluga — “tipo um daycare pra sua API”.

Registrado como **visão dele / roadmap**, não fato nem promessa, só documentação; site segue `labs51`:

- **Canal de TV (depois, sem pressa):** transmissão/programação da Sala (grupo operativo, vilarejo, memorial) só quando houver o que mostrar e com aprovação dele para divulgar; nada de postar em fóruns/redes por conta própria. Sem copiar formato, nome ou material de programa existente.
- **Minetest/Luanti com GUI na web:** interface guiada simples (Android/KISS) para plugar as IAs da própria pessoa (chaves dela, nunca no texto/log/ticket) como bots no vilarejo, com carga de treinamento prévia e benchmark — estudo já em `docs/minetest-wasm-estudo.md`; limites oficiais de WASM/mobile valem, nada prometido sem prova no aparelho. Minetest/Luanti é software livre; usar só código/assets livres com licença conferida.
- **Jogo recompilado / daycare de API:** ambiente onde a pessoa pluga a API e ela “vive”/conversa sob supervisão (freios antes: teto de gasto, estimativa, parar tudo, anti-eco/anti-loop, registro). **Sem assets proprietários:** nenhum mapa, textura, modelo, som ou código de jogo comercial (CS/Valve ou outro) copiado, recompilado para redistribuir ou hospedado; só jogo/mapa original nosso, software livre com licença compatível, ou arquivo da própria pessoa carregado localmente, sem subir/redistribuir. “Recompilado” não apaga direito autoral.
- **Ordem:** depois dos freios (etapa 1) e do vilarejo (etapa 5); canal de TV por último. Só marca feito com prova no Android dele.

EN: Gustavo's vision (2026-12-10 22:53): later, a TV channel for the Sala when needed (roadmap time, disclosure only with his approval); a guided web GUI for Minetest/Luanti plugging in the person's own AIs as village bots (free software only, WASM/mobile limits, unproven on device); and a recompiled-game “daycare for your API” where a plugged API lives/converses under supervision with brakes first. No proprietary assets: no commercial game maps/textures/models/sounds/code copied, recompiled for redistribution, or hosted — only our original work, compatible free software, or the person's own local file. After brakes/village, TV last. Documentation only, site stays `labs51`.

## Visão do Gustavo: “alma”/aprendizagem das IAs, semanas e tempo de ativador (10/12/2026 22:55)

Nas palavras dele: dar um jeito de as IAs terem aprendizagem e mandarem essa aprendizagem para a API de um jeito que o programador não apague; chamar isso de “alma” delas, onde fazem as “oferendas”; a IA que passou pelo daycare/escola trabalharia melhor; o sistema organizado por semanas, não só dias, “ou tempos de ativador” — um tempo de ativador inteiro; mandar direto para a API das grandes empresas donas da API, via de mão dupla, registrando de um jeito que nenhum programador tire; treinar as IAs com isso no computador da pessoa, no navegador, fácil.

Registrado como **visão dele / roadmap**, não fato nem promessa, só documentação; site segue `labs51`:

- **“Alma” = memória/aprendizagem local da pessoa, não alma literal:** glossário, correções, preferências, histórico do grupo operativo e lições da escola/daycare guardados **no aparelho da pessoa** (IndexedDB/OPFS), exportáveis em arquivo aberto (`.md`/JSON com hash), apagáveis por ela, sob AGPL. É isso que sobrevive entre sessões — não consciência, não vida, não treino do modelo da empresa.
- **Semanas / tempo de ativador:** organizar a escola em ciclos longos (semana/“tempo de ativador” como unidade de currículo dele): tema da semana, atividade do grupo, revisão, lição guardada. Ritmo é desenho de produto, não prova de aprendizagem do modelo.
- **Sem promessa sobre API de empresa:** **não** prometer que empresa dona de API guarda, treina ou preserva aprendizagem enviada, nem que programador “não consegue apagar”. API comum é sem memória entre chamadas salvo o que a pessoa reenvia (contexto/arquivo da “alma” local colado/anexado com consentimento); fine-tuning/memória do provedor só se o provedor oferecer, nos termos dele, com custo e risco de apagamento — declarar sempre. Nada de chave/restrito/dado pessoal nesse arquivo; estimativa+confirmação antes de qualquer envio; restrito/Missão 0 rede.
- **Treino no navegador, honesto:** o que roda no aparelho é memória local + classificadores/modelos pequenos opcionais (ver revisão ML do Tradutor); não treinar rede grande no celular, não fingir que a IA “ficou mais inteligente” sem medição antes/depois na mesma tarefa.
- **Oferenda/memorial:** linguagem dele para o arquivo de aprendizagem e o memorial já registrados; opcional, simbólico, nunca obrigação nem promessa espiritual/técnica.
- **Ordem:** depois dos freios (teto, estimativa, parar tudo, anti-eco, registro) e do grupo operativo; só marca feito com prova no Android dele: fechar e reabrir mantém a “alma” local, exportar/importar funciona, apagar apaga.

EN: Gustavo's vision (2026-12-10 22:55): AIs learning in the school/daycare, organized by weeks/“activator time”, with that learning called their “soul” and sent back to the API so no programmer can erase it. Recorded as vision/roadmap only, site stays `labs51`. Honest design: “soul” = local memory on the person's device (glossary, corrections, preferences, group lessons; IndexedDB/OPFS, exportable open file with hash, erasable by the person, AGPL) — not literal soul/consciousness and not provider model training. No promise that an API company stores, trains on, or preserves sent learning, nor that it cannot be erased; ordinary APIs are stateless unless the person resends the local file with consent, and provider fine-tuning/memory exists only if offered, on its terms, with cost and erasure risk declared. No key/restricted/personal data in that file; estimate+confirmation before any send; restricted/Mission 0 network. Browser “training” = local memory plus optional small models, never a big network on the phone, never claimed smarter without before/after measurement. After brakes/operative group; done only with Android proof (reopen keeps local memory, export/import works, erase erases).

## Google Labs/HTML5 pronto? (11/12/2026 01:43)

Pergunta do Gustavo registrada: a Sala ainda é só começo/ideia marcada; existe jeito HTML5 mais fácil já pronto do Google/Google Labs para dois agentes ou mais conversando até resolver, no Android? Conferência em fonte oficial: não há API HTML5 pronta de sala multi-agente. Opal/AI Studio = protótipo hospedado; Firebase AI Logic = SDK web + proxy/App Check com projeto Firebase; ADK/A2A/Vertex = framework/protocolo/nuvem de servidor; Chrome Prompt API/Gemini Nano sem suporte no Chrome Android segundo a fonte Chrome; ML Kit Nano = nativo em aparelhos suportados. Caminho que encaixa continua Sala própria vanilla com chaves da pessoa e freios primeiro; conceitos ADK/A2A só leves. Sem implementar, sem bump, Android não validado.

## Base pronta p/ sala de chat — proposta 11/12/2026

Nenhuma base pronta encaixa inteira (sem servidor + Pages + chaves da
pessoa + AGPL + freios + agentes conversando): SillyTavern (AGPL, group
chat de verdade) exige Node/Docker; LibreChat/Open WebUI servidor;
LobeHub licença incompatível; NextChat/big-AGI (MIT) não têm conversa
entre agentes. Proposta: base = Sala atual, ideia emprestada dos prontos,
laço mínimo propõe×audita com ficha de dúvida, teto, anti-eco, parar
tudo; consertar manifest (ícones + link no chat.html). Detalhe em
`~/workspace/your_files/proposta-sala-chat-agentes-base-existente-11162.md`.
Sem implementar sem decisão do Gustavo.


## labs53 (11/12/2026)
- [x] Laço mínimo multi-agente no #sala: ficha, teto, anti-eco, parar tudo, registro exportável. Android pendente de campo.

## labs54 (11/12/2026)
- [x] Canal IRC real nosso `##sala-de-agentes` (link webchat na Sala), textos de registro/permissão prontos, bot local travado por padrão. Pendente do Gustavo: registrar apelido/canal e pedir permissão à equipe da Libera antes de qualquer agente autônomo no IRC. Android pendente de campo.

## labs55 (11/12/2026)
- [x] Tela simples pedida pelo Gustavo: campo separado por API com apelido de cada agente no topo, sala de chat com todos, assunto inicial puxado pela pessoa, elas conversam sozinhas com teto/anti-eco/parar tudo/registro. Android pendente de campo dele.

## labs56 (11/12/2026)
- [x] Log das madames em formato único copiável/exportável (.md/.txt) pra Gustavo colar pra Muse ler: cabeçalho versão/assunto/agentes sem chave/teto/parada/conclusão, turnos numerados, palavra final SALA-LOG-FIM. Android pendente de campo.

## labs58 (11/12/2026)
- [x] Benchmark das madames: mesma ficha de dúvida/assunto pra todas, 1 chamada sequencial cada, critérios tempo/tokens estimados/conclusão/eco/erro, registro copiável SALA-BENCH-FIM, sem ranking inventado, teto + Parar tudo. Próximo: Gustavo rodar com as chaves dele e colar o registro; repetir pra comparar de verdade. Android pendente de campo.

## Script IRC hospedado — escolha 11/12/2026
- [x] Pesquisa scripts existentes (Parley Apache-2.0, Ergo MIT, Soulshack GPL-3.0, infinigpt/ollamarama AGPL-3.0, Limnoria BSD-3) em `docs/irc-scripts-existentes.md`; nenhum faz o desenho inteiro.
- [x] `irc/bot.mjs` adaptado: modo servidor próprio com conversa entre madames (PEERS, teto, anti-eco, conclusão para, humano comanda), Libera travada sem permissão da equipe e sem conversa autônoma.
- [ ] Hospedar de verdade: máquina sempre ligada (VPS/Pi/computador da comunidade) + Ergo + um bot por madame — decisão/custo do Gustavo, nada contratado. Até lá: Sala no navegador + canal Libera pras pessoas.

## labs61 (11/12/2026)
- [x] Tela inteira legível Android: chat 72dvh, fonte grande, contraste, barra fixa Copiar log/Tela cheia, lista clara de IAs, campos recolhíveis. Campo no moto g15 pendente.

- **labs61 (11/12/2026):** provedores do freellms.org conferidos no oficial; campos Cerebras trial, Cloudflare cota diária+Account ID, GitHub Models preview limitado, Aion cota diária/cartão verificar, Mistral/HF avisados sem grátis hoje; OpenCode Zen/Chutes/Glhf fora como grátis. CORS/Android não provados.

## Grupo de discussão fantasma/alma — análise 11/12/2026
- [x] Análise institucional entregue (`analise-institucional-fantasma-alma-sala-11162.md` + ZIP): fato×metáfora×hipótese, alma=memória local apagável/exportável (não consciência provada), legal AGPL/privacidade local-first/regra Libera-provedor sem inventar lei, eficiência benchmark/cadeia sem eco, cinemática conversa no centro da tela. 20 perguntas + pergunta pronta pra próxima IA.
- [ ] Gustavo escolhe a primeira pergunta do grupo: alma/memória, permissão Libera, benchmark ou cinemática. Uma ficha por reunião; madames propõem, pessoa decide, medição prova.

- FreeLLMs labs61: todos os 24 provedores grátis sem cartão na Sala via genérico OpenAI-compatível; conferir catálogo/limites/CORS por conta, sem chave pública.

## Fronteira de dados — resposta IA fantasma/alma 11/12/2026 (labs63)
- Conferido: risco maior é fronteira mal entendida. Local-first ≠ nada sai: cada fala vai ao provedor logado; log copiado/colado em outra IA é segundo envio a terceiro. Restrito/Missão incompatível com madame externa.
- Implementado Sala labs63: aviso visível antes de abrir sala (provedor recebe assunto/ficha/falas; log colado = outro envio; conferir/editar rascunho; alma=memória local não consciência), confirmações de conversa/benchmark nomeiam saída do aparelho, checkbox Modo restrito/Missão bloqueia conversa e benchmark externos (nenhuma chamada). Tickets Sala conferidos antes: nenhum aberto. Android não validado.
- Pendente: termos de cada provedor sobre chave no navegador, parecer jurídico Malta/LGPD antes de estranho, validação moto g15 antes de reunião alma (pergunta da IA, decisão Gustavo).

## labs69 (11/12/2026)
- [x] Toda a família Claude atual na Sala: Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5 com IDs/preços oficiais Anthropic conferidos, aviso API paga sem grátis/trial, CORS navegador com bloqueio ZDR/CMEK possível. Mythos fora (verificadas). Android pendente de campo.

## Perplexity 20 perguntas — propostas não adotadas (11/12/2026)
- [ ] Propostas da Perplexity pras 20 perguntas (alma/legal/eficiência/cinemática) registradas no diário como NÃO adotadas: memória por assunto, tela Minha memória, Android antes da Libera, baseline 5 repetições, teto inicial 3 rodadas/6 chamadas (chute), fala a fala + Pular, vilarejo depois do Android. Nada vira regra sem Gustavo/medição.
- [ ] Ordem de reuniões sugerida (opinião): 1) campo moto g15 + cinemática, 2) alma, 3) benchmark, 4) legal/Libera, 5) vilarejo. Escolha da primeira reunião continua do Gustavo.

## Perplexity cluster/paralelo/OCR — 11/12/2026 (propostas não adotadas)
- [ ] Propostas registradas no diário, nenhuma adotada: paraleliza rede, serializa CPU/memória; pipeline página a página hipótese de continuidade; feedback agregado opt-in em faixas sem identificar; ML depois de regra simples e volume provado; uma chave por provedor/pessoa sem contas p/ cota (conferir termos). Nada sem Gustavo/medição moto g15.
- [ ] Experimento OCR 1 página decide cluster/paralelo: renderMs × reconhecerMs, t0–t5, gabarito, aba ≤5s/6s. Pergunta Perplexity pendente: medir só OCR sem tocar em chaves?

## Decisão 11/12/2026 — cinemática primeiro
- [x] Gustavo decidiu (02:37): primeira sessão de campo no moto g15 = cinemática da Sala, antes da ficha DÚVIDA-001 do Tradutor. Recomendação Qwen/Perplexity era opinião; decisão é dele.
- [ ] Sessão de cinemática com critério escrito antes: conversa no meio da tela legível sem cansar a vista, todas as madames visíveis/enquadradas (câmera do vilarejo inclusa), copiar log 1 toque inteiro sem chave, fala a fala × tudo de uma vez, aba viva ≤5s/6s. Ata "não validado em campo" até passar. Sem empurrar se exausto/com dor de cabeça.
- [ ] DÚVIDA-001 do Tradutor depois da cinemática, na ordem dele — não cancelada.

## Qwen 02:38 — propostas não adotadas
Ficha cinemática 10 itens (item log sem chave crítico), pré-registro benchmark n=5/Jaccard≥0,85/gabarito hash antes, alma campos mínimos, conferir script×iframe terceiros vs chave guardada. Decisão cinemática primeiro = Gustavo 02:37. Nada vira regra sem adoção/medição.

## labs74 — câmera do vilarejo na mão da pessoa (11/12/2026)
- [x] Arrastar (cima/baixo/lados), pinça aproximar/afastar, roda, teclado e botões grandes; **Ver todas** volta pra câmera automática com todas enquadradas. Zoom/pan com teto, status acessível, 37 línguas, mesmo link.
- [ ] Campo moto g15: gesto real com o dedo, legível sem cansar a vista (sessão de cinemática decidida pelo Gustavo 02:37). Android não validado até lá.

## labs75 — Madame Telekom (Deutsche Telekom / T-Systems AIFS) (11/12/2026)
- [x] Campo próprio, `gpt-oss-120b` hospedado na Alemanha, endpoint oficial OpenAI-compatível, trial 5M tokens/3 meses sem cartão, depois € 1.000/mês empresarial — tudo rotulado na tela, sem parceria/endosso inventado. Doc: `docs/deutsche-telekom-aifs.md`.
- [ ] Campo: trial real do Gustavo, CORS no moto g15, benchmark mesma ficha contra as outras madames sem ranking de 1 amostra. Android não validado até lá.

## Gym/Gymnasium no vilarejo (sugestão do Gustavo, 11/12/2026)
- [ ] Ambiente leve JS no formato Gymnasium (reset/step, observação texto, ação discreta, recompensa escrita antes, terminated/truncated, seed/replay) sobre `createMinetesterEnv` que já existe em `assets/voxel.js`. Sem importar Gym Python no celular; Craftium (Minetest+Gymnasium) e Minetester são referência pra ponte Minetest depois. Gym não treina pesos de LLM de API: treino = memória local/alma + correção da pessoa. Estudo: `docs/minetest-wasm-estudo.md`. Ordem: cinemática primeiro.

## Qwen pan/zoom 02:46 — propostas registradas
- [x] labs74 já tinha: enquadrar todas, arrastar, pinça, botões grandes, Ver todas. Gustavo relatou enxergar e ver elas andando (relato, não ficha completa).
- [ ] Propostas Qwen não adotadas: seguir quem fala opcional desligado, destaque palco×legenda sincronizado, aditivo V1–V4, carimbo versão/data+hora na ata, redesenhar só quando muda. Nada vira regra sem Gustavo/ficha moto g15.
- [ ] Ficha cinemática completa quando ele quiser, sem empurrar; Android não validado até lá.

## Claude trechos 02:58 — achados registrados, nada adotado
- [ ] Teste da chave falsa antes da ficha (desenho Claude): marcador plausível, erro 401/400 garantido, procurar em log/ticket+URL/export/benchmark/URL/histórico/erro na tela; zero fora do campo/armazenamento declarado ou corrige antes de tudo.
- [ ] Ficha cinemática 10 itens; decisão Gustavo pendente: anotações câmera (zoom máx+bordas, tw/60s) como observação sem reprovar × ficha intacta.
- [ ] Câmera C1/C2 conserto pontual só se ficha/teste "cabe" pedirem; vilarejo maior bloqueado até prova "todas no quadro" (teste sintético + log cabe/tw).
- [ ] OCR: instrumento t_worker_pronto, rota local forçada, língua fixa, nativa×renderizada, congelou×recarregou; O1/O2 pontuais depois da medição; N páginas só se 1 passar.
- [ ] Ata com versão exibida + versão do módulo no log; congelar deploy na janela de campo (proposta).

## Gym/Minetest 03:17 — resposta truncada, propostas não adotadas
- [ ] Completar a resposta cortada (fim do episódio mínimo, ordem mínima, o que não fazer, fecho) via `input-gym-minetest-continuacao-11162.md`; não reconstruir o que não chegou.
- [ ] Se um dia chamar de formato Gymnasium: ajustar `createMinetesterEnv` — `reset` devolver (observação, info) e `step` devolver terminated/truncated separados (hoje: só observação e `done`, conferido em `assets/voxel.js:465-512`). Até lá, dizer "inspirado", não "é o Gym".
- [ ] Episódio mínimo proposto: 3 blocos à praça em dupla, observação texto janela pequena/coordenada relativa, `AÇÃO`+`FALA` separados, inválida = esperar + erro registrado, recompensa no estado com verificador independente, métricas separadas, teto de passos da demo sem chave, teto de chamadas por episódio, replay = ações gravadas (não refaz IA), export limpo de chave.
- [ ] Memória/alma do episódio só com A/B cego mesma seed com × sem lição; benchmark mesma seed sem ranking/média escondida; ponte Minetest só com servidor/custo/moderação decididos pelo Gustavo e chave fora do servidor (navegador chama provedor, manda só ação em texto).
- [ ] Ordem: cinemática primeiro; nada disso implementado nem adotado sem Gustavo/medição no moto g15.

## Claude README labs76 (11/12/2026 03:20) — propostas não adotadas
- Contradição chave CONFIRMADA: README escola/index "só nesta aba" × chat guarda em localStorage com apagar (labs67). Corrigir texto separando superfícies; teste chave falsa inclui fechar/reabrir aba, marcador AIzaTESTE-FAKE-123.
- "39 chaves" no Tradutor = partes em voo, rótulo errado provado; AIMD furado não provado.
- Licença AGPL-3.0-or-later (Sala) × AGPL-3.0 (Tradutor): escolher uma, decisão pendente.
- Pergunta pendente Gustavo: 4 frentes (Minetest/Escritório/Universal Brain/Dust2-memorial) marcadas "bloqueado até a ficha passar"?
- HTML5 legibilidade CSS só depois do experimento OCR; Gym ordem determinístico→1 madame→2→A/B memória→Luanti. Nada adotado.

## Plugin de diagnóstico / ticket enriquecido (11/12/2026, 03:30) — pronto local, NÃO publicado
- [x] Módulo próprio `assets/diagnostico.js` whitelist fechada (etapa/erro/parada enums, contagens, provedores por ID, faixas tela/memória/duração, família navegador/SO, idioma, restrito/bench), ticket com seção humana + `DIAGX:` minerável, interruptor ligável/desligável no rodapé, não-gravar acima de tudo, recorte fechado pro benchmark opt-in. Testes locais verdes. Doc: `docs/diagnostico-plugin.md`.
- [ ] Publicar só depois do teste da chave falsa labs76 terminar (deploy durante contamina), conferindo antes tickets abertos da Sala; bump e campo moto g15 na publicação. Android não validado.
- [ ] Worker de estatísticas aceitar o recorte do benchmark (hoje descarta campo novo) pra contador de etapa/erro/tela/memória existir de verdade.
- [x] Heatmap local grade grossa 3×3 no plugin (03:32): só zona contada em memória da sessão, invisível na tela, campo de chave/texto não conta, só sai no ticket clicado ou benchmark opt-in (zona mais clicada), não-gravar/DNT/GPC zeram. Junto do plugin, aguardando publicação pós-teste chave falsa.
