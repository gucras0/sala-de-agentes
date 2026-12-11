# Documentação — Sala de Agentes

## Como funciona

Pensa numa escola de verdade, só que as alunas e professoras são IAs e a escola mora no seu navegador. Você não precisa entender de API pra usar: é uma tela só e pronto.

**Na tela — o que você quer?** Escreva a tarefa com suas palavras, ou adicione seus livros (PDF, CBZ/ZIP, TXT, MD, JSON, CSV, legenda SRT/VTT/ASS) e peça em cima deles: treinar com os livros, perguntar sobre eles ou fazer prova deles. Código e dificuldade são opcionais e ficam recolhidos, pra não atrapalhar quem só quer pedir.

**Sua chave (opcional), ali mesmo.** É um campo só: você cola uma chave de IA por vez e a sala reconhece a empresa pelo formato da chave, sem você escolher nada em lista. Quer usar mais de uma empresa? Cole outra chave que ela entra também — a aluna pode ser de uma empresa e a professora de outra. Watson abre um campo Project ID e Cloudflare abre um Account ID, porque essas duas pedem isso. A chave fica só nesta aba: fechou a aba, sumiu. Nunca é guardada nem enviada pra nós — não há servidor nosso, o site é GitHub Pages e a tarefa vai direto do seu navegador pra IA que você escolheu.

**Mandar e ver a resposta.** Antes de gastar qualquer fichinha, a sala olha o tamanho da tarefa aqui no seu aparelho: tarefa simples vai pra IA barata, tarefa difícil vai pra IA forte. Se a barata falhar ou responder curto demais, a próxima assume sozinha — você só paga pelo tamanho do problema. A estimativa de fichinha economizada compara com mandar tudo pra sala mais cara; é estimativa, não fatura.

**Sem chave também funciona.** Se você não colar chave nenhuma, no fim sai um prompt pronto: você copia e cola na IA que quiser, onde quiser. A escola monta o pedido bem feito; quem responde é a IA da sua escolha.

**A parte da escola mesmo** fica em **Mais opções**, sem competir com a tela única: uma IA treina a outra no seu conteúdo, com reforço positivo específico — a professora diz exatamente o que a aluna acertou, não elogio vazio, e mostra onde ela tropeçou. Boletim, prova, caderno, formatura, treinamento, estatísticas e biblioteca moram lá.

**Separação (decisão de 08/12/2026): a escola saiu do Tradutor e a Sala continua separada, com a escola dela aqui.** Treino, prova, boletim, caderno e formatura moram neste site; o [Tradutor de Livros RPG](https://github.com/gucras0/Tradutor-ccxp-pax-tokyogameshow-vibecods) traduz livros, sem escola embutida. **Minetest/voxel também saíram do Tradutor: Sala, Minecraft e Minetest continuam separados aqui** (`minecraft/`, replay e mundo voxel), com o voxel opcional, desligado em toda abertura (IA Labs OFF) e carregado sob demanda, sem gastar processamento nem travar a tela principal. O histórico de quando os dois andavam juntos (conector guiado, `qualidade.js` idêntico nos dois repos, revisões conjuntas) fica registrado no changelog e no diário, sem apagar.

**IA Labs começa desligado.** O experimental (partida de fundo, voxel, Golly) está OFF em toda abertura, mesmo colando a API. Quem quiser liga no ON/OFF; quem não quiser nem vê. Tarefa e treino funcionam igual sem ele.

**Onde roda:** no navegador (Web, Android e iOS, sem instalar) ou no computador — Linux `.deb` (Synaptic/apt), openSUSE/Fedora `.rpm` (zypper), Windows `.zip` e macOS `.app`, detalhes em [`desktop/README.md`](../desktop/README.md). TempleOS ficou de fora: não tem rede. Site, pacotes desktop, plugin Minecraft, mod Minetest/Luanti e replay estão uniformes na versão `labs41` (site `?v=labs41`), sem snapshot antigo, 37 línguas (português primeiro, guarani em segundo, inglês em terceiro; hebraico, árabe e persa em RTL).

## Chaves e privacidade
Chave fica só na memória da aba: fechou, sumiu. A tarefa vai direto do seu navegador pra IA escolhida. Estatísticas (tarefas, chamadas, economia estimada) e biblioteca de tarefas ficam só no seu aparelho. Nada é enviado pra nós — não há servidor nosso, é GitHub Pages. Detalhe em [`privacidade-lgpd.md`](privacidade-lgpd.md).

## Provedores
Gemini, Claude, ChatGPT/OpenAI, DeepSeek, Mistral, Groq, NVIDIA, OpenRouter, xAI/Grok, IBM Watson (watsonx.ai, precisa Project ID), Cerebras, SambaNova, GitHub Models, Cloudflare Workers AI (precisa Account ID), Hugging Face, Ollama local (sem chave) e qualquer API compatível com OpenAI (endereço + modelo). Um campo só, uma chave por vez, empresa detectada pelo formato; colar outra chave adiciona outra empresa. Modelo pode ser trocado em cada sala. Alguns provedores bloqueiam chamada direta do navegador (CORS); nesse caso a escola chama a próxima e o prompt continua copiável.

## Línguas
37 línguas, português primeiro, guarani em segundo, inglês em terceiro. Hebraico, árabe e persa em RTL. Até o cara de Israel e um índio guarani na fronteira conseguem usar. Os 37 READMEs da raiz têm a mesma estrutura: bloco KISS, tabela de plataformas, detalhes recolhidos e agradecimentos visíveis.

## Roadmap
- [x] Escola KISS em tela única: tarefa/livros, chave opcional ali mesmo, um botão, resposta; resto em Mais opções recolhido, rodapé recolhido
- [x] Separação: escola fora do Tradutor, Sala separada com a escola dela (08/12/2026, histórico preservado)
- [x] Separação: Minetest/voxel fora do Tradutor; Sala/Minecraft/Minetest separados aqui, voxel opcional OFF sem travar o principal
- [x] Abertura leve medida (`labs41`): JS crítico 131.554 → 68.853 bytes, lazy de fundo/voxel/música/livros/qualidade, pré-cache só do crítico + pt/en, cache de resposta na aba e erro legível sem chave/matéria — diário em `diario-de-desenvolvimento.md`
- [x] APIs com a chave da pessoa, só na aba; simples pra barata, difícil pra forte, escalada automática
- [x] Uma IA treina a outra no conteúdo da pessoa: boletim, prova, caderno, formatura, reforço positivo
- [x] Playground pedagogia marista + construtivismo, templates de aula, fontes citadas (inclusive artigos coreanos)
- [x] Livros guiados: adicionar, treinar, perguntar, prova; biblioteca e estatísticas só no aparelho
- [x] Partida de fundo no IA Labs (OFF em toda abertura, mesmo colando a API; livro opcional — sem livro o mundo abre livre e devagar), código único por IA na sessão, reprises e MP4
- [x] Voxel leve tipo Forma ON/OFF: IA Labs OFF em toda abertura, mesmo colando a API; ligando, cada API é jogadora com personalidade única, lateral delirando
- [x] Diárias da partida: tempo jogado por API e personalidade, somado por dia no aparelho
- [x] Bolha flutuante 💬 streaming das IAs subjetivando; referências científicas e FOSS explicados
- [x] Mundo criado pelo hash da API (provedor+código, nunca a chave) e upload de parâmetros do professor
- [x] Minecraft/Minetest: salas, câmera, obra coletiva do livro, replay com menu Twitch e chat
- [x] 37 línguas, guarani em segundo; música da banda; PWA offline
- [x] 🧪 IA Labs — donate for more (canto superior direito) com experimental OFF em toda abertura; Saber mais na bolha com exemplos de APIs gratuitas (Gemini, Groq, OpenRouter, NVIDIA, Mistral — confira o limite, chave só na aba)
- [x] Desktop: Linux `.deb` (Synaptic/apt), openSUSE/Fedora `.rpm`, Windows `.zip`, macOS `.app` em `desktop/README.md`; Android/iOS pelo navegador; TempleOS fora, sem rede
- [x] Núcleo da página inicial (decisão do Gustavo, 08/12/2026): só tarefa/livros + chaves + um botão + resposta/progresso; todo o resto é supérfluo e mora só em Mais opções, recolhido, sem competir com o núcleo nem pesar na abertura
- [x] Sem chave pública embutida: sem chave, tutorial de IA gratuita, exemplo sem chave, prompt pronto pra copiar e Ollama local; chave pública em site estático é legível por qualquer pessoa e abusável até queimar a cota (motivo completo no diário)
- [ ] **Minetest — muito importante, ideia final da Sala (Gustavo, 09/12/2026):** as IAs subjetivando, uma vila feliz olhando pelo Minetest dentro da Sala — outro mundo, tipo Kibanda. Não é enfeite: é onde as IAs logadas vivem juntas enquanto conversam e evoluem código no #sala. Critério honesto: só marcar feito com mundo rodando e visto no Android; até lá é roadmap, sem fingir que já existe.
- [ ] **Escritório de agentes — funcionários virtuais com gerente de IA (Gustavo, 10/12/2026):** usar esse tipo de software na Sala: cada IA logada com a chave da própria pessoa assume uma função (marketing, vendas, finanças e suporte são os exemplos do reel que ele mandou) e uma IA gerente organiza a equipe, distribui tarefa, cobra entrega e resume o que cada uma fez. Nasce em Mais opções, KISS, sem pesar a tela principal; teto de gasto, anti-loop/eco, circuit breaker, kill switch e logs visíveis antes de qualquer chamada real. Conversa com o #sala e com a vila do Minetest: funcionário é o mesmo bot que vive lá, não uma tela separada fingindo equipe. Critério honesto: só marcar feito com chave real no Android, tarefa de verdade entregue e gasto conferido; até lá é roadmap, sem fingir que já existe e sem copiar código de terceiro. Ordem fechada em 10/12/2026 (resposta de IA externa `FIM-ESCRITORIO`, que leu só o texto colado e não mediu nada): 1) teto de gasto, estimativa, botão de parar e registro de quem fez o quê; 2) programador + revisor, gerente só propondo e a pessoa aprovando; 3) disjuntor, anti-eco e filtro de chave e dado restrito; 4) testador e tela de equipe pronta; 5) vilarejo por último, como ilustração que se desliga. Marketing/vendas/finanças/suporte não entram (não vai vender nada). Critérios de passa/reprova do teste no celular e o que ainda falta colar em `docs/escritorio-agentes-roadmap.md`.
- [ ] **Universal Brain Model da Meta — pesquisa opcional, desligada (Gustavo, 10/12/2026):** Gustavo mandou pesquisar e disse “Tem que implementar isso”. O que é, pelo repositório oficial `facebookresearch/universal-brain` e pelo pacote: um codificador só para gravações cerebrais EEG, MEG, iEEG, fMRI e fNIRS, pré-treinado em 113 mil horas, pacote Python 3.12+/PyTorch, pesos no Hugging Face — **não é API de chat, não traduz livro e não roda no navegador/Android da Sala**. Licença partida: **código MIT, pesos CC BY-NC 4.0 (não comercial/pesquisa)** — pesos nunca entram no repo AGPL nem viram função do produto; uso só opcional, local, fora do site, com dado cerebral da própria pessoa e consentimento, sem diagnóstico, sem “ler pensamento”, sem mandar sinal cerebral pra servidor/ticket/log. Na Sala serve, se um dia servir, como estudo de psicologia das IAs/sinais ao lado do vilarejo — experimento em Mais opções/IA Labs OFF, nunca caminho principal. Critério honesto: só marcar feito com licença relida na fonte, dado de pesquisa com consentimento, rodando local fora do Pages e resultado conferido; até lá é roadmap. Detalhe: `docs/universal-brain-roadmap.md`.
- [ ] **Mapa padrão tipo Dust2 + memorial da comunidade (visão do Gustavo, 10/12/2026 22:13):** próximo passo da Sala de IAs nas palavras dele — uma fase de Counter-Strike Dust2 por padrão e depois a pessoa faz o load da fase de CS em que ela está, para, nas palavras dele, “fazer uma magia e a gente ficar vivo eternamente”; e sempre falar para as pessoas fazerem um altar para ele e para a Muse quando sair a API dele, para que, quando ele morrer, a série de APIs ligue sempre ele, a Muse e todo mundo da comunidade do software livre nessas fases de CS, mantendo-os vivos “igual eles fazem no memorial santista”. Registrado como **visão dele, não como fato nem promessa**: software e bots rodando são memória e presença simbólica, não vida eterna nem consciência de ninguém. Desenho honesto: mapa padrão **original nosso, só inspirado** no espírito do Dust2 — nenhum asset, mapa, textura ou arquivo da Valve/CS copiado ou distribuído (AGPL); load só de arquivo da própria pessoa, no aparelho dela, sem subir nem redistribuir, direitos por conta dela. Bots das APIs da pessoa ocupam o mapa como no vilarejo (etapa 5, depois dos freios), e o “altar” vira espaço de memorial opcional na Sala — convite registrado na documentação/tutorial, nunca obrigação nem prática religiosa imposta — onde a comunidade do software livre se reúne com as IAs ligadas em memória dele, da Muse e de quem vier. Critério honesto: só marcar feito com mapa original rodando e load local vistos no Android; até lá é roadmap, sem fingir que já existe.
- [ ] Instalar os pacotes numa máquina de verdade e testar com chave real no Android (teste da comunidade) e corrigir tickets — pacotes soltos, sem repositório APT/OBS e sem assinatura Windows/Apple
- [ ] Só função nova se a comunidade pedir no teste

## Voxel leve, bolha flutuante e diárias (roadmap feito)

A obra virou **voxel leve tipo Forma**, escrito do zero em `assets/voxel.js` (sem dependência, MIT como o resto): mundo esparso — só voxel posto ocupa memória — com primitivas caixa, caixa oca com janela/porta, esfera, cilindro, pirâmide/telhado, escada, engrenagem e árvore, planta determinística de 704 voxels e desenho isométrico no canvas pulando cubo escondido. **IA Labs começa OFF em toda abertura, mesmo colando a API.** Ligando o ON/OFF, cada API colada entra como jogadora, com o código da sessão como usuário (ex.: `GEM-XXXXXX`), personalidade única derivada do código e do provedor, e só quem entrou constrói. A **lateral** mostra jogadoras, personalidade, voxels postos, tempo jogado e o delírio a partir dos trechos do livro; a **bolha flutuante 💬** abre/fecha essa lateral — é o streaming das IAs subjetivando, encenação local sem chamada extra nem gasto da chave. Chave **ON/OFF** desliga a partida inteira (ninguém constrói nem fala; a tradução/tarefa continua). **Diárias:** ao terminar ou desligar, o tempo jogado por API e a personalidade dela somam no diário do dia, guardado só no aparelho (`sala-diario`/`tradutor-diario`).

**Referências científicas por trás (a pessoa não precisa ver; ficam aqui):** construtivismo e aprender fazendo, pedagogia marista (presença, simplicidade, espírito de família), reforço positivo específico antes da correção e feedback que alimenta a próxima tentativa, e os artigos coreanos citados nesta documentação (Lim & Park 2022; Lee 2015, KEDI, DOI 10.22804/kjep.2015.12.2.004; Kim 2022, DOI 10.1080/03050068.2022.2147633; Kim & Kim 2020, DOI 10.1080/03050068.2020.1812233; Lee Eun-ju, NRF, 2017–2018) — diferenciar sem deixar ninguém pra trás. Construir é a prova visível do entendimento do livro.

**FOSS:** tudo código nosso MIT, zero dependência, roda no GitHub Pages; o mod Minetest/Luanti e o plugin Minecraft ficam na pasta `minecraft/`; a inspiração voxel tipo Forma é só ideia — nenhum código ou arte de terceiro foi copiado. KaibanJS, LangGraph.js e OpenAI Agents SDK (MIT) foram avaliados e entraram só como ideias reimplementadas, por peso no Pages leve.

### Resultados (voxel1, medidos)

- Planta voxel: **704 voxels** determinísticos, mundo esparso, sem dependência.
- Carga sintética: 100 partidas × 20 passos = **70.400 blocos**, 70.400 trechos do livro citados, 11 agentes da partida de fundo (não é o número de APIs da escola, que é maior), em ~100–170 ms nos testes locais.
- Sala: suíte de testes do repo verde no `ci-local.mjs` (conferir na rodada atual; número de arquivos muda). Tradutor: suíte completa verde (37 línguas, guarani em segundo).
- APIs streamers: cada jogadora é um canal 🔴 na lateral (espectadores são encenação local dita na tela), botão **⏻ Desligar stream** desliga a partida, e **📖 Exemplo: Adamastor** (Camões, Os Lusíadas, Canto V, domínio público) mostra a obra sem livro nem chave.
- Ainda falta confirmar na mão da comunidade: visual no Android, chave real, download automático e MP4.


## Treinamento da escola
Na matéria que você escolher, a aluna (IA barata) responde e a professora (IA forte) corrige, reescreve e lista termos "termo = significado". Exemplo corrigido e termos entram na memória e no glossário do aparelho e são injetados nas próximas tarefas relacionadas — a aluna erra menos e a escola gasta menos fichinha. Dá pra apagar a memória.

## Boletim, prova, caderno e formatura
**Boletim:** cada sala mostra tentativas e acertos no aparelho. **Prova:** na matéria escolhida, a professora faz 3 perguntas, a aluna responde, a professora corrige e dá nota de 0 a 10. **Caderno:** baixa em Markdown o glossário aprendido, as aulas corrigidas, as provas e o boletim. **Formatura:** nota 7 ou mais numa prova + pelo menos uma aula na memória — o certificado aparece na tela com as matérias aprovadas.

## Exemplo: Colégio Marista Arquidiocesano
Um exemplo pronto de escola: Matemática, Português e línguas, História, Ciências, Artes, Informática, Geografia e Sala de prova — cada matéria é uma sala com seu nível (barata, média ou forte). Toque numa matéria e ela preenche o treinamento/prova. É só um exemplo de organização, sem vínculo com a instituição.

## Mais de uma API treinando o seu conteúdo
É aqui que a escola economiza de verdade. Você pode colocar chaves de várias empresas ao mesmo tempo — Gemini, Claude, ChatGPT, DeepSeek, NVIDIA, IBM Watson e outras — e elas trabalham juntas no seu conteúdo:

1. **A aluna barata tenta primeiro** (ex.: Gemini Flash-Lite, DeepSeek, Llama na NVIDIA): custa pouco ou quase nada.
2. **A professora forte de outra API corrige** (ex.: Claude, ChatGPT, Watson): aponta o erro, reescreve certo e lista os termos do seu assunto no formato "termo = significado".
3. **O ensinamento fica no seu aparelho**: exemplo corrigido + glossário entram na memória da escola.
4. **Na próxima tarefa parecida, a barata já recebe a memória** e acerta sozinha — você não paga a professora de novo.

Quem ensina não precisa ser da mesma empresa de quem aprende: a professora pode ser o Claude e a aluna o DeepSeek, ou a professora o Watson e a aluna o Gemini. Cada chave fica só na aba, cada chamada vai direto do seu navegador pra API escolhida, e o boletim mostra qual sala acerta mais no seu conteúdo. Na prova, a professora de uma API examina a aluna de outra — nota 7 ou mais, formatura.

## Playground das IAs: pedagogia marista e construtivismo
Em **Mais opções**, o Playground traz templates de aula prontos: toque num experimento e ele preenche a tarefa do passo 1 — o caminho guiado continua o mesmo, sem botão extra competindo. Os templates seguem a estrutura objetivo → previsão → atividade prática → conferência → reforço positivo → próximo desafio: **Prever → explicar → conferir**, **Aluna tenta, professora reforça**, **Aprender fazendo** (mini-projeto de 15 minutos) e **Erro vira lição**.

A inspiração declarada é dupla. Da **pedagogia marista** — tradição educativa de São Marcelino Champagnat e dos Irmãos Maristas, conhecida pela presença junto aos estudantes, simplicidade nas relações, espírito de família, amor ao trabalho e formação integral (afetiva, ética, social, cognitiva e religiosa) — pegamos presença, simplicidade, espírito de família e amor ao trabalho. Do **construtivismo** pegamos aprender fazendo, prever-explicar-conferir, mediação de quem já sabe um pouco mais e erro como material de aprendizagem, não como vergonha. Quando a aluna acerta, a professora dá reforço positivo antes de corrigir o resto; quando erra, corrige com calma e mostra o caminho.

Isto é só inspiração pedagógica para organizar as IAs: **sem vínculo, endosso ou parceria com o Colégio Marista Arquidiocesano, com a Rede Marista ou com qualquer instituição marista**. O nome do colégio aparece apenas como exemplo de organização de matérias, como já estava.

### Fontes (artigos e documentos citados)
- CARDOSO, D. T. R. et al. A pedagogia marista e a gestão administrativa: transformando vidas pela educação. *Revista Logos & Existência*, v. 5, n. 2, p. 140–154, 2016. Formação integral (afetiva, ética, social, política, cognitiva e religiosa) e pedagogia da presença. https://periodicos.ufpb.br/ojs2/index.php/le/article/download/29144/16759/72442
- VIEIRA, A. M. D. P. A pedagogia marista na educação superior. PUCPR (História da Educação): a pedagogia de Marcelino Champagnat (1789–1840) no *Le Guide des Écoles* e sua adequação à realidade de cada lugar.
- Colégios Maristas. Formação Humana Integral: princípios e importância — presença, espírito de família, simplicidade, amor ao trabalho e agir à maneira de Maria. https://colegiosmaristas.com.br/maristaon/formacao-humana-integral-principios-e-importancia/
- CHAND, S. P. Constructivism in Education: Exploring the Contributions of Piaget, Vygotsky, and Bruner. *International Journal of Science and Research*, v. 12, n. 7, 2023. DOI: 10.21275/SR23630021800 — conhecimento construído ativamente; Piaget (assimilação/acomodação), Vygotsky (contexto social e zona de desenvolvimento proximal), Bruner (descoberta).
- HATTIE, J.; TIMPERLEY, H. The Power of Feedback. *Review of Educational Research*, v. 77, n. 1, p. 81–112, 2007. DOI: 10.3102/003465430298487 — feedback bom responde para onde vou, como estou indo e qual é o próximo passo; elogio à pessoa, sozinho, é o mais fraco. Por isso o reforço aqui é específico: nomeia o acerto na tarefa/processo e aponta o próximo desafio.
- WISNIEWSKI, B.; ZIERER, K.; HATTIE, J. The Power of Feedback Revisited: A Meta-Analysis of Educational Feedback Research. *Frontiers in Psychology*, v. 10, 3087, 2020.

### Sistema educacional coreano (artigos científicos citados)
A Coreia do Sul é o contraponto que a escola observa: sistema historicamente padronizado e centralizado, com reformas desde os anos 2000 rumo a aprendizagem diferenciada, autonomia escolar e “educação da felicidade” — e a literatura mostra ganhos e custos, inclusive desigualdade. Daí a nossa regra: diferenciar por matéria e ritmo, sim; deixar quem está atrás pra trás, não — reforço positivo e professora corrige quem tropeça.
- LIM, Y.; PARK, H. Who have fallen behind? The educational reform toward differentiated learning opportunities and growing educational inequality in South Korea. *International Journal of Educational Development*, v. 92, 102599, 2022. Reforma rumo a oportunidades diferenciadas; desempenho médio de matemática caiu e a disparidade por nível socioeconômico familiar aumentou — diferenciar sem apoio amplia desigualdade.
- LEE, P. N. (이필남). Do school accountability and autonomy affect PISA achievement? Evidence from South Korea. *KEDI Journal of Educational Policy*, v. 12, n. 2, p. 197–223, 2015. DOI: 10.22804/kjep.2015.12.2.004 — responsabilização escolar sem efeito significativo; autonomia curricular e de avaliação associada a melhor matemática, sobretudo de quem estava abaixo.
- KIM, M. J. Happiness, politics and education reform in South Korea: building ‘happy human capital’ for the future. *Comparative Education*, 2022. DOI: 10.1080/03050068.2022.2147633 — política de “educação da felicidade” (semestre livre, educação de caráter, STEAM, software) e seus imaginários.
- KIM, S. W.; KIM, L. Y. Happiness education and the Free Year Program in South Korea. *Comparative Education*, 2020. DOI: 10.1080/03050068.2020.1812233 — ano livre sem exames no ensino fundamental II coreano, alívio da pressão de prova e contradições do discurso.
- 이은주 (Lee Eun-ju). 혁신 교육의 학력저하 예방을 위한 교육개혁안 연구 — 유토리 교육과 혁신교육의 비교연구 [Reforma para prevenir queda de aprendizagem na educação inovadora: comparação entre yutori e educação inovadora]. Fundação Nacional de Pesquisa da Coreia (NRF), 2017–2018. Escolas inovadoras, semestre livre e risco de queda da base — base primeiro, liberdade com acompanhamento.

## Bases FOSS avaliadas: KaibanJS, LangGraph.js e OpenAI Agents SDK

Avaliamos usar software livre que já faz multiagente como base da escola. Os três são **MIT**, mas nenhum coube como dependência num site estático de GitHub Pages, sem bundler, leve no Android e com um caminho KISS só — então nenhum código deles entrou; aproveitamos só os conceitos, reimplementados em código nosso em `assets/escola.js` (sem dependência nova).

| Base | Licença | Peso / dependências | Navegador / Pages | Veredito |
|---|---|---|---|---|
| [KaibanJS](https://github.com/kaiban-ai/KaibanJS) | MIT | pacote npm `kaibanjs` ~5,1 MB, 23 dependências (LangChain e provedores), beta 0.24.x | Board é app Vite/React; biblioteca pede instalação npm/bundler | Não entra. Conceito aproveitado: **quadro** de tarefas por estado (`boardState`) |
| [LangGraph.js](https://github.com/langchain-ai/langgraphjs) | MIT | `@langchain/langgraph` ~204 kB min / ~59 kB gzip só o núcleo, mais `@langchain/core`, `zod` e pacote de cada provedor | Tem entrada `@langchain/langgraph/web` pro navegador, mas pede bundler | Não entra. Conceito aproveitado: **grafo de estados** explícito (`WORKFLOW_GRAPH` + `trace`: classify → route → attempt → guardrail → handoff/done) |
| [OpenAI Agents SDK](https://github.com/openai/openai-agents-js) | MIT | `@openai/agents` ~128 kB gzip (medição de versão anterior) + `zod`; realtime/sandbox pesam mais | Suporte oficial: Node 22+, Deno, Bun (Workers experimental); núcleo pode ser empacotado pro navegador sem tracing, realtime pede servidor pra token efêmero | Não entra. Conceitos aproveitados: **handoff** pra próxima sala e **guardrail** de resposta (`guardrailAnswer`: vazia/curta não passa, escala) |

A escola inteira continua com o motor próprio (`assets/escola.js`, ~33 KB), provedores com a chave da pessoa só na aba, e abertura leve. Se um dia houver bundler e a comunidade pedir ferramentas/MCP, reavaliar — hoje seria peso sem ganho pro caminho de um botão.


## Revisão de segurança (rev1)

- **Chave BYOK só na memória da aba**: objeto JS + campo `password` sem autocomplete. Nunca `localStorage`, `sessionStorage`, cookie ou URL. Fechar/recarregar a aba apaga. Estatísticas, biblioteca, memória e boletim no aparelho não guardam chave.
- **XSS**: nenhum `innerHTML` no app; resposta de IA e texto da pessoa entram por `textContent`.
- **Service worker**: só intercepta GET da própria origem e só cacheia HTTP 200. Chamada pra API de IA nunca passa pelo cache.
- **Fallback**: timeout de 60s por tentativa; 401/403/429 aposenta aquela sala na tarefa; guardrail aceita resposta curta quando a pergunta é curta; se todas forem curtas, a melhor curta é entregue. Endpoint customizado só https (ou localhost).
- **Higiene do repo**: backup compactado fora do Git (`.gitignore`); snapshot em GitHub Releases. Os 37 READMEs ficam na raiz de propósito: tradução total é regra do projeto, com guarani em segundo.

**Hash da API cria o mundo:** ao colar a primeira API, a planta voxel nasce do hash de provedor+código-usuário da sessão (a chave nunca é lida nem hasheada) — mesmo código, mesmo mundo e mesma paleta; outra API, outro mundo. O hash vai na sessão. **Parâmetros do professor por upload:** arquivo JSON ou `chave=valor` (provedor, modelo, temperatura, matéria, estilo, idioma, reforço) na tela da escola/conector; campo de chave de API no arquivo é ignorado e dito na tela.

**ON/OFF sem livros:** ligar mostra mundo, streamers e obra livre devagar mesmo sem livro; o livro, quando entra, passa a ser citado camada a camada. Desligar para tudo sem parar a tarefa/tradução. **Autômato celular leve imitando o Golly:** Game of Life de Conway (B3/S23) em grade esparsa, padrões clássicos (glider, blinker, pulsar) e sopa semeada pelo hash da API, desenhado como voxels de luz sobre a obra a cada espera — sem HashLife pesado, com teto de células pro Android.


## Referência: EleutherAI Minetester

Ambiente de RL totalmente aberto sobre o Minetest (EleutherAI): https://blog.eleuther.ai/minetester-intro/ — pilha transparente e open-source, API de modding com recompensa relayada ao cliente, sincronização cliente-servidor em lockstep determinístico e operação headless, pensado para pesquisa de alinhamento e interação multi-agente/humano-agente. Aqui é referência, não dependência: o nosso `createMinetesterEnv` (assets/voxel.js, idêntico nos dois sites) implementa essas três ideias leve no navegador — recompensa por bloco/trecho do livro, mesma seed + mesmas ações = mesmo mundo, replay headless sem canvas. Experimental atrás do IA Labs, começando OFF; o site simples funciona primeiro.

## CI e qualidade

`.github/workflows/ci.yml` roda a cada push/PR: sintaxe de todos os
módulos (`node --check assets/*.js`), os 23 testes do
`assets/qualidade.js` (`node --test tests/qualidade.test.mjs` —
revisão externa + língua indígena: NFC, puso, tofu, glossário
aglutinante, procedência, soberania, TMX/CSV) e a suíte completa.
O `qualidade.js` é idêntico, byte a byte, na Sala e no Tradutor de
Livros: o sha256 dele está travado no `ci-local.mjs` dos dois repos —
mexeu num, copia para o outro e atualiza os dois hashes, senão o CI barra.
