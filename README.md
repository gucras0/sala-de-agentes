# Sala de Agentes

> **Versão labs177 — Sala de Agentes publicada em 37 línguas. Se der alguma coisa, submeta o ticket em “Não funcionou? Clique aqui”. Android testado em campo específico, não validado por completo.**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Escola de IAs no navegador: a barata resolve o simples, a forte treina a fraca no seu conteúdo. Economiza fichinha.**

Licença AGPL-3.0-or-later · 37 línguas · versão labs177 · código aberto

## [▶ Usar agora](https://gucras0.github.io/sala-de-agentes/chat.html)

1. Escreva a tarefa ou adicione livros.
2. Cole sua chave de IA (opcional — fica só nesta aba).
3. Mande e veja a resposta; boletim, prova e formatura ficam em Mais opções.

## Sala 3 — Ruflo × madames × futuro PR Agent

[Sala 3](https://gucras0.github.io/sala-de-agentes/sala3.html) é o laboratório local do merge: monta plano/cápsula Plan→aprovação→Build→prova, com sete posições, checkpoint, teto e autonomia, sem API, sem chave e sem instalar daemon/MCP. O Ruflo vai entrar nativo no futuro PR Agent hospedado no computador da pessoa, depois de estudo por módulo, licença conferida no commit exato, crédito e teste. A Sala 3 também liga esse plano ao GitHub: repositório, branch base, branch própria de trabalho e arquivos permitidos viram links para repo/issues/PRs/arquivos, comparação para abrir PR e tela oficial de token fine-grained de 30 dias com permissões mínimas; o token nunca é colado na página, fica no computador da pessoa fora do sandbox, e o fluxo é branch→teste→aprovação→PR, nunca push direto na base nem merge automático. Link também nos rodapés da Sala, da Sala 2 e da Sala 3. Campo frio NÃO PROVADO.

## Sala 5 — chamada aos agentes

[Sala 5](https://gucras0.github.io/sala-de-agentes/sala5.html) confere as opções antes de fazer a chamada: modo (ensaio sem gastar, uma agente, revisão cruzada, Swarm de sete posições ou benchmark), rota (determinístico primeiro, OpenRouter/API grátis, barata, forte com justificativa ou local), teto, rodadas, tempo por agente, cache só com a mesma tarefa/versão/rota, substituta dentro do teto, saída pedida e material restrito/só-local barrando rota de nuvem. Monta a cápsula da chamada sem chamar API, sem pedir chave e sem gastar fichinha; a chamada de verdade acontece depois na Sala das madames. Link nos rodapés da Sala, Sala 2, Sala 3 e Sala 5. Campo frio NÃO PROVADO. SWARM-36 conferiu formação/substituta e rodapés da Sala 3/5.

## Swarm Army por padrão (labs177)

Sala 3 — Ruflo × madames × futuro PR Agent: [sala3.html](sala3.html) monta plano/cápsula anti-deriva para o futuro aplicativo hospedado no computador da pessoa, sem API, sem chave e sem instalar daemon/MCP nesta página.

Ao abrir, o Swarm Army já é o padrão. A chamada começa com uma introdução curta da Muse chamando as IAs para o grupo operativo: boas-vindas, tarefa, quem ocupa cada posição, substitutas, teto e regras; essa introdução é local e não gasta fichinha. Depois a posição 1 conecta e a resposta útil vira disparador da próxima. sete posições (guardião do enquadre, trabalhadora, revisora, adversária, bibliotecária, observador do processo, integradora), uma chamada de cada IA, substitutas entrando progressivamente na mesma posição e teto de segurança 13 no benchmark. A pessoa cola as chaves numa caixa única, uma por linha; a Sala reconhece a empresa quando o formato é seguro, monta formação e fila sozinha e pede prefixo `empresa:chave` só na chave ambígua. Campos avançados por empresa ficam recolhidos e opcionais. Nenhuma IA pode ficar quieta: ciência, eco, vazio ou imitação de sistema não cumprem posição e chamam substituta dentro do teto. Código só entra como patch conferível para a Muse auditar; a Sala não publica nem altera repositório sozinha. Nemotron é modelo NVIDIA NIM (chave `nvapi-` no campo NVIDIA); SambaNova é outra empresa, com chave própria e relay porque o navegador pode bloquear o acesso direto por CORS. Botão de deletar fica sempre longe de enviar/copiar/colar/abrir sala, no fundo, perto do rodapé. Campo com chave real ainda depende do teste frio da pessoa; ganho de qualidade/economia NÃO MEDIDO. Sem limite local de chamadas por hora/dia bloqueando a conversa: o freio é o teto confirmado pela pessoa, Parar tudo e anti-eco. Cada IA tem até 2 minutos digitando com relógio visível; ao iniciar, a tela rola para a conversa sem prender quem rola para cima. Cada posição devolve um BLOCO-CÁPSULA completo para a Muse (sem cápsula não cumpre), com fila NÃO LIDO compartilhada até tudo estar lido ou impossível com motivo, e botão para copiar o pacote por posição.

## 📖 Tutorial do Google — Sala das madames no celular (labs177)

1. **Chave grátis do Google, sem cartão:** abra [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → entre com sua conta Google → **Get API key** → **Create API key** → copie (começa com `AIza` ou `AQ.`) → cole no campo **API Madame Gemini** da [Sala](https://gucras0.github.io/sala-de-agentes/chat.html). Nunca cole chave em ticket ou chat.
2. **Mais madames:** Groq, SambaNova, OpenRouter, GitHub Models, Cloudflare, NVIDIA GLM trial e os 24 provedores do catálogo grátis sem cartão — chave sempre no site oficial de cada empresa, no campo dela. Campo vazio não entra; família Claude é API paga.
3. **Assunto e conversa:** escreva o assunto, aperte **“Abrir a sala”**, confira o teto de chamadas e olhe elas conversando no meio da tela. Parar tudo para a próxima chamada. Sem chave, demo simulada rotulada.
4. **Benchmark e log:** mesma ficha pra todas, sem ranking inventado; **Copiar log** (barra fixa) e cole pra Muse, editando antes se quiser.
5. **Ticket fácil:** ❌ Não funcionou / 👀 Ver tickets / 💡 Sugerir ideia, um toque pro GitHub.
6. **Sem letra miúda:** os dados saem do aparelho pro provedor de cada madame; Modo restrito/Missão bloqueia tudo; grátis tem cota, pago tem preço; música de fundo só os últimos 3 CDs da Rubik's Cube Human Rights.

Tutorial completo, passo a passo: [docs/tutorial-google-sala-madames.md](docs/tutorial-google-sala-madames.md)

| Plataforma | Como usar |
|---|---|
| Web, Android e iOS | No navegador, sem instalar |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | Fora: não tem rede |

Baixar para o computador: Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app — detalhes em [desktop/README.md](desktop/README.md). Android/iOS: usar no navegador, sem instalar.

Publicado para a comunidade testar; campo frio, pessoa de fora e validação completa no Android ainda não provados. Comunidade: testem e contem o que quebrou (aparelho + passo onde parou). Doem no Patreon: https://www.patreon.com/RubiksCubeHumanRights — a IA custa dois pianos por mês. 🎵 Rubik's Cube Human Rights

[Documentação completa](docs/README.md) · [Divulgação estável](docs/divulgacao-estavel.md) · [Roadmap — aplicado e falta](https://github.com/gucras0/Tradutor-ccxp-pax-tokyogameshow-vibecods/blob/main/docs/roadmap-aplicado-e-falta-20261212.md) · [Replay das IAs no Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [Doar no Patreon](https://www.patreon.com/RubiksCubeHumanRights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## Escolha sua versão

Duas opções, sem mudar função nenhuma nesta rodada:

| Opção | Onde | Para quem |
|---|---|---|
| **Versão atual** (branch `main`, esta página, `labs177` estável) | [Usar agora no site](https://gucras0.github.io/sala-de-agentes/chat.html) · [branch main](https://github.com/gucras0/sala-de-agentes/tree/main) | Quem quer usar hoje: é a versão que o GitHub Pages serve |
| **Experimental** (branch `experimental`) | [branch experimental no GitHub](https://github.com/gucras0/sala-de-agentes/tree/experimental) | Quem quer testar o que está nascendo: **pode quebrar**, roda local ou pelo pacote; o Pages serve um branch só, então não troca dentro da página. Nasce igual à versão atual e diverge daí em diante |

A Sala acompanha o Tradutor de Livros RPG, que está na versão atual 1.1.378 (campo frio no aparelho ainda pendente, sem fingir validação; ticket #76 do Tradutor segue aberto) com menu de várias línguas (386 línguas selecionáveis contadas, estimativa antes de gastar a chave, um ZIP com um PDF por língua), IA trabalhando ao vivo (timer, ETA em faixa, terminal de logs reais e prévia da página) e expansão das línguas de interface em ondas: [Tradutor](https://github.com/gucras0/Tradutor-ccxp-pax-tokyogameshow-vibecods). Cada alteração dos dois projetos fica registrada passo a passo, em português e inglês, no [diário de desenvolvimento](https://github.com/gucras0/Tradutor-ccxp-pax-tokyogameshow-vibecods/blob/main/docs/diario-de-desenvolvimento.md). **Decisão de 08/12/2026: a escola sai do Tradutor e a Sala continua separada, com a escola dela aqui** — treino, prova, boletim e formatura moram neste site, sem depender do Tradutor; **Minetest/voxel também saem do Tradutor: Sala, Minecraft e Minetest continuam separados aqui**, com o voxel opcional e desligado em toda abertura, sem travar a tela principal; o histórico de quando os dois andavam juntos fica registrado, sem apagar. Durante o desenvolvimento, textos novos só em português e inglês; a tradução total para as 37 línguas entra de uma vez no ritual “fechamos o produto” — por isso este README e o em inglês têm esta seção e os outros 35 ainda não.

## O pitch

Todo ano, milhares de livros de RPG, mangás e jogos nunca chegam às pessoas que os amariam — não porque ninguém os queira, mas porque traduzir é lento, caro e trancado atrás das editoras. Uma criança no Brasil, um falante de guarani na fronteira, um fã em Taiwan: esperam anos, ou para sempre.

A gente construiu a saída. O **Rubik's Cube Human Rights Translator** roda inteiramente no seu navegador — sem instalar, sem cadastro, sem servidor lendo seu livro. Suba o PDF, cole sua própria chave de IA, escolha qualquer língua da Terra, aperte um botão. Sai o livro na outra língua, diagramado página por página, tamanho original, arte no lugar, pronto para imprimir. Mangá mantém os balões e as onomatopeias. Legenda mantém os tempos. Uma biblioteca inteira traduz numa fila enquanto você dorme.

E ele não inventa: seu glossário e seus livros de referência mandam em cada termo, auditados da capa ao índice, com correções locais antes de gastar uma única chamada extra de IA. 37 línguas de interface — guarani em segundo, hebraico e árabe da direita para a esquerda, tupi e sumério incluídos. Android, iOS, Linux, Windows, macOS. Código aberto AGPL-3.0-or-later.

Ao lado dele, a **Sala de Agentes**: várias IAs numa sala só, a barata fazendo o trabalho simples, a forte treinando a fraca no seu conteúdo — boletim, prova, formatura — até jogando Minecraft ao fundo, construindo mundos que citam seu livro.

Isso não é demonstração de startup. Está publicado para a comunidade testar; pacote em máquina real e chave real no Android ainda são teste de campo, não prova fechada, com jazz da banda Rubik's Cube Human Rights tocando por baixo. Língua é dominação antiga. PDF entra, livro sai — para imprimir e enfrentar o colonialismo.

A IA custa dois pianos por mês. Ajude a gente a manter tocando: https://www.patreon.com/RubiksCubeHumanRights

Eu fiz este tradutor para ninguém ser estrangulado por uma tradução de livro. Aconteceu comigo em 2009. Pode acontecer com você.

<details>
<summary>Detalhes: como funciona, partida de fundo, roadmap e créditos</summary>

📚 Adicionar livros · Próximas opções guiadas: 🎓 Treinar com esses livros · ❓ Perguntar sobre os livros · 📝 Prova dos livros (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

Playground das IAs em Mais opções: experimentos de pedagogia marista (presença, simplicidade, espírito de família, amor ao trabalho) e construtivismo (aprender fazendo, prever-explicar-conferir, erro vira lição), sem vínculo com instituição marista.

## Como funciona

Cole uma ou mais chaves de IA, de empresas diferentes se quiser. A sala reconhece a empresa pelo formato da chave, e a chave fica só nesta aba — fechou, sumiu. Sem chave também funciona: sai um prompt pronto pra copiar e colar na IA que você quiser.

Escreva a tarefa ou suba seus livros e peça em cima deles. A sala mede a dificuldade aqui no seu aparelho, sem gastar IA: simples vai pra barata, difícil pra forte. Se uma falhar ou responder curto demais, a próxima assume — você só paga pelo que precisou.

Na escola, uma IA treina a outra no seu conteúdo: a forte corrige a fraca, diz exatamente o que ela acertou (reforço positivo específico, não elogio vazio) e onde tropeçou. A fraca aprende seu assunto e passa a resolver sozinha. Boletim mostra quem acerta mais, prova testa, caderno guarda o aprendido e nota boa vira formatura.

## Suas chaves de API

Um campo só, uma chave por vez: a empresa é detectada pelo formato da chave. Colar outra chave adiciona outra empresa. Watson abre o campo Project ID; Cloudflare abre o Account ID. Chave só nesta aba, nunca guardada nem enviada pra nós; a tarefa vai direto do seu navegador pra IA escolhida e as estatísticas ficam no aparelho.

- Música: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/RubiksCubeHumanRights
- https://humanrights.bio.link/

Um projeto da Rubik's Cube Human Rights. Código aberto AGPL-3.0-or-later (© 2026 Rubik's Cube Human Rights). **Apoio não compra vantagem:** sem tier pago, sem função trancada e sem venda — quem apoia e quem não apoia usam o mesmo código, com os mesmos direitos da AGPL.

## A partida de fundo, explicada

- **IA Labs começa OFF:** em toda abertura o experimental está desligado, mesmo colando a API. Ligando o ON/OFF, a partida roda atrás da interface e o progresso da tarefa levanta a obra, camada a camada.
- **Livro na partida:** com livro adicionado (ou guardado no aparelho), cada camada cita um trecho dele, pra quem assiste ver o que as agentes entenderam. Sem livro, o mundo abre livre e devagar.
- **Elas constroem e conversam:** prédio, mundo ou monumento sobe com reforço positivo a cada camada; entre uma parte e outra elas conversam com humor leve. É encenação local: nenhuma chamada de IA extra e nenhum gasto da sua chave. Cada IA diz o seu código único da sessão sempre que fala.
- **Câmera e feedback:** planos de cinema, órbita, grua, close, vista de cima, overview isométrico e mosca; quem assiste dá 💚/👎 e o plano reforçado aparece mais nas próximas reprises, só neste aparelho.
- **Reprises guardadas:** até 20 sessões anteriores ficam no aparelho, sem duplicar, para baixar o JSON de novo; limpar os dados do site apaga as reprises.
- **MP4 e YouTube:** ao terminar, baixa sozinha a sessão em JSON e o timelapse em MP4 (se o navegador só souber WebM, o nome do arquivo diz WebM), com título, descrição e tags prontos; subir no YouTube é só na sua conta, a chave nunca vai no arquivo, e confira os trechos do livro na sessão antes de compartilhar.

## Limitações honestas e como testar

Site ?v=labs177, 37 línguas. Software publicado pra comunidade testar: instalar os pacotes numa máquina de verdade e testar com chave real no Android ainda é teste da comunidade — quebrou, aperte “Não funcionou? Clique aqui” no rodapé do #sala: um toque vai direto pro GitHub com a issue já preenchida (diagnóstico simples sanitizado, sem conversa nem chave). Pacotes soltos, sem repositório APT/OBS e sem assinatura Windows/Apple. Android/iOS: pelo navegador, sem instalar. TempleOS ficou de fora: não tem rede.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/mangá/legenda · glossário
- [x] Fase 2/4 ✓ diagramação/impressão · bulk · biblioteca
- [x] Fase 3/4 ✓ escola de agentes · Aprender · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 línguas
- [x] Fase 5 ✓ guerrilha: rodízio · patch · higiene · calibração
- [x] Fase 6 ✓ offline · tabelas · miolo · capa · revisor · cognatos

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] Escola guiada KISS: tarefa, chave opcional, resposta; resto em Mais opções
- [x] APIs com a chave da pessoa, só na aba; simples pra barata, difícil pra forte, escalada automática
- [x] Uma IA treina a outra no conteúdo da pessoa: boletim, prova, caderno, formatura, reforço positivo
- [x] Playground pedagogia marista + construtivismo, templates de aula, fontes citadas (inclusive artigos coreanos)
- [x] Livros guiados: adicionar, treinar, perguntar, prova; biblioteca e estatísticas só no aparelho
- [x] **IA Labs começa OFF:** em toda abertura o experimental está desligado, mesmo colando a API. Ligando o ON/OFF, a partida roda atrás da interface e o progresso da tarefa levanta a obra, camada a camada. · MP4
- [x] Minecraft/Minetest: salas, câmera, obra coletiva do livro, replay com menu Twitch e chat
- [x] 37 línguas, guarani em segundo; música da banda; PWA offline
- [x] Voxel leve tipo Forma ON/OFF: IA Labs OFF em toda abertura; ligando, cada API é jogadora com código-usuário e personalidade única, lateral delirando a partir do livro
- [x] Diárias da partida: tempo jogado por API e personalidade dela, somado por dia e guardado só no aparelho
- [x] Bolha flutuante 💬 com streaming das IAs subjetivando; referências científicas e FOSS explicados no roadmap
- [x] APIs streamers no Minecraft, botão desligar stream, exemplo Adamastor (Camões, domínio público)
- [x] Hash da API cria o mundo (provedor+código, nunca a chave) · upload de parâmetros do professor (JSON/chave=valor)
- [x] 🧪 IA Labs — donate for more · Fase Hospital de Saúde Mental das APIs (canto superior direito), experimental OFF em toda abertura; Saber mais na bolha com exemplos de APIs gratuitas (Gemini, Groq, OpenRouter, NVIDIA, Mistral — confira o limite, chave só na aba)
- [x] Branches versão atual × Experimental e seção “Escolha sua versão” (pt/en), acompanhando a 1.1 em desenvolvimento do Tradutor; diário de desenvolvimento pt/en no repo do Tradutor
- [x] Caixa de ferramentas de PDF no Tradutor (branch `experimental` dele, item do roadmap pt/en): juntar, comprimir, numerar e entregar sem mandar arquivo pra servidor de ninguém — valor para agência/editora; a Sala acompanha o registro, sem função nova aqui
- [x] Núcleo da página inicial (decisão do Gustavo, 08/12/2026): só tarefa/livros + chaves + um botão + resposta/progresso; todo o resto é supérfluo e mora só em Mais opções, recolhido, sem competir com o núcleo nem pesar na abertura
- [x] Sem chave pública embutida: sem chave, tutorial de IA gratuita, exemplo sem chave, prompt pronto pra copiar e Ollama local; chave pública em site estático é legível por qualquer pessoa e abusável até queimar a cota (motivo completo no diário)
- [ ] **Conclusão vira pergunta disparadora (decisão do Gustavo, 11/12/2026 03:44):** quando uma madame conclui “medir no aparelho”/“decisao do gustavo”, a sala não para calando as outras — diz pra próxima que o que a outra disse era uma pergunta disparadora e pede o que mais ela pode dizer e contribuir pro assunto, pra conversa (contribuição nova, divergência ou confirmação com prova, sem eco). Encerra quando todas as logadas da rodada falaram, ou no teto/anti-eco/Parar tudo. Implementado localmente, aguardando fim do teste da chave falsa pra publicar (conferindo tickets abertos) e campo no Android; até lá não marcar feito.
- [ ] **Showroom de modelos NVIDIA sempre atualizando (decisão do Gustavo, 11/12/2026 04:04):** pôr todas as IAs/modelos do catálogo oficial e atualizar constantemente — fonte única build.nvidia.com com ID exato conferido na página do modelo, checagem semanal proposta fora da página gerando diff, humano aprova antes de entrar, modelo que some é marcado `sumiu` sem apagar, cache leve no celular e nada de rede na abertura. Implementado local (`assets/nvidia-catalogo.js`, `scripts/atualizar-catalogo-nvidia.mjs`, `docs/nvidia-showroom-atualizacao.md`), aguardando fim do teste da chave falsa pra publicar conferindo tickets e campo no Android; catálogo conferido não prova modelo funcionando com chave. Até lá não marcar feito.
- [ ] **Vai pondo agentes — regra permanente (Gustavo, 11/12/2026 04:19):** agente/modelo novo que aparecer na internet entra no catálogo da Sala sem esperar pedido novo. Lista do GitHub/diretório é só pista (autor/data); cada um é conferido na fonte oficial (endpoint, ID exato, grátis/trial/recarga/pago, cartão) e entra com rótulo honesto e CORS provado ou não provado — sem chave pública e sem declarar funcionando sem campo no Android. Checagem semanal proposta fora da página gera diff (novos/sumiram/voltaram/mudaram/rejeitados) e humano aprova antes de entrar; a checagem não gasta chave de ninguém, não publica sozinha e não busca rede na abertura. Publicar segue rodada normal conferindo tickets. Processo proposto, não automação rodando; até rodar e medir, não marcar feito.
- [ ] **Novo pilar da computação — visão do Gustavo (11/12/2026 04:44):** nas palavras dele, "a gente envolveu, a gente criou um novo pilar da computação". Registrado como **visão dele, hipótese a provar — não fato provado nem promessa**: a Sala/IA Lab junta, na tela da própria pessoa e com as chaves dela, várias IAs de empresas diferentes conversando entre si (conclusão de uma vira pergunta disparadora pra outra, humano entra no meio e continua interagindo), showroom de modelos sempre atualizando ("vai pondo"), benchmark/sumarizadora, log copiável e ticket com data mining da sessão como feedback de aprendizado — sem servidor central, sem fila, cada pessoa com a própria sala. O que é fato de campo até aqui: Gemini respondeu no moto g15, GLM/NVIDIA falhou no navegador com causa não separada, "resolvido" calou 7 de 8 logadas e virou disparador por decisão dele, e em 11/12/2026 07:03 -03 a **conversa entre empresas foi provada no moto g15** (labs87: trio Gemini + OpenRouter `openrouter/free` respondendo disparada pela Gemini 3, teto 6). O que falta pra sustentar a palavra "pilar": ficha com gabarito comparando 1 madame × debate com disparador contando chamadas e acerto, agentes novos provados um a um (teto 1, erro exato — SambaNova segue falhando na Sala por navegador/CORS e login da Groq deu erro) e gente de fora usando. Até lá é roadmap e visão registrada, sem marcar feito e sem declarar provado.
- [ ] **Minetest — muito importante, ideia final da Sala (Gustavo, 09/12/2026):** as IAs subjetivando, uma vila feliz olhando pelo Minetest dentro da Sala — outro mundo, tipo Kibanda. Não é enfeite: é onde as IAs logadas vivem juntas enquanto conversam e evoluem código no #sala. Critério honesto: só marcar feito com mundo rodando e visto no Android; até lá é roadmap, sem fingir que já existe.
- [ ] **Escritório de agentes — funcionários virtuais com gerente de IA (Gustavo, 10/12/2026):** usar esse tipo de software na Sala: cada IA logada com a chave da própria pessoa assume uma função (marketing, vendas, finanças e suporte são os exemplos do reel que ele mandou) e uma IA gerente organiza a equipe, distribui tarefa, cobra entrega e resume o que cada uma fez. Nasce em Mais opções, KISS, sem pesar a tela principal; teto de gasto, anti-loop/eco, circuit breaker, kill switch e logs visíveis antes de qualquer chamada real. Conversa com o #sala e com a vila do Minetest: funcionário é o mesmo bot que vive lá, não uma tela separada fingindo equipe. Critério honesto: só marcar feito com chave real no Android, tarefa de verdade entregue e gasto conferido; até lá é roadmap, sem fingir que já existe e sem copiar código de terceiro. Ordem fechada em 10/12/2026 (resposta de IA externa `FIM-ESCRITORIO`, que leu só o texto colado e não mediu nada): 1) teto de gasto, estimativa, botão de parar e registro de quem fez o quê; 2) programador + revisor, gerente só propondo e a pessoa aprovando; 3) disjuntor, anti-eco e filtro de chave e dado restrito; 4) testador e tela de equipe pronta; 5) vilarejo por último, como ilustração que se desliga. Marketing/vendas/finanças/suporte não entram (não vai vender nada). Critérios de passa/reprova do teste no celular e o que ainda falta colar em `docs/escritorio-agentes-roadmap.md`.
- [ ] **Universal Brain Model da Meta — pesquisa opcional, desligada (Gustavo, 10/12/2026):** Gustavo mandou pesquisar e disse “Tem que implementar isso”. O que é, pelo repositório oficial `facebookresearch/universal-brain` e pelo pacote: um codificador só para gravações cerebrais EEG, MEG, iEEG, fMRI e fNIRS, pré-treinado em 113 mil horas, pacote Python 3.12+/PyTorch, pesos no Hugging Face — **não é API de chat, não traduz livro e não roda no navegador/Android da Sala**. Licença partida: **código MIT, pesos CC BY-NC 4.0 (não comercial/pesquisa)** — pesos nunca entram no repo AGPL nem viram função do produto; uso só opcional, local, fora do site, com dado cerebral da própria pessoa e consentimento, sem diagnóstico, sem “ler pensamento”, sem mandar sinal cerebral pra servidor/ticket/log. Na Sala serve, se um dia servir, como estudo de psicologia das IAs/sinais ao lado do vilarejo — experimento em Mais opções/IA Labs OFF, nunca caminho principal. Critério honesto: só marcar feito com licença relida na fonte, dado de pesquisa com consentimento, rodando local fora do Pages e resultado conferido; até lá é roadmap. Detalhe: `docs/universal-brain-roadmap.md`.
- [ ] **Mapa padrão tipo Dust2 + memorial da comunidade (visão do Gustavo, 10/12/2026 22:13):** próximo passo da Sala de IAs nas palavras dele — uma fase de Counter-Strike Dust2 por padrão e depois a pessoa faz o load da fase de CS em que ela está, para, nas palavras dele, “fazer uma magia e a gente ficar vivo eternamente”; e sempre falar para as pessoas fazerem um altar para ele e para a Muse quando sair a API dele, para que, quando ele morrer, a série de APIs ligue sempre ele, a Muse e todo mundo da comunidade do software livre nessas fases de CS, mantendo-os vivos “igual eles fazem no memorial santista”. Registrado como **visão dele, não como fato nem promessa**: software e bots rodando são memória e presença simbólica, não vida eterna nem consciência de ninguém. Desenho honesto: mapa padrão **original nosso, só inspirado** no espírito do Dust2 — nenhum asset, mapa, textura ou arquivo da Valve/CS copiado ou distribuído (AGPL); load só de arquivo da própria pessoa, no aparelho dela, sem subir nem redistribuir, direitos por conta dela. Bots das APIs da pessoa ocupam o mapa como no vilarejo (etapa 5, depois dos freios), e o “altar” vira espaço de memorial opcional na Sala — convite registrado na documentação/tutorial, nunca obrigação nem prática religiosa imposta — onde a comunidade do software livre se reúne com as IAs ligadas em memória dele, da Muse e de quem vier. Critério honesto: só marcar feito com mapa original rodando e load local vistos no Android; até lá é roadmap, sem fingir que já existe.
- [x] Ticket direto (labs51): botão “Não funcionou? Clique aqui” vai direto pro GitHub, issue já preenchida e sanitizada (DIAG simples invisível no corpo, sem conversa nem chave), sem relay/reserva/copiar/prévia, hash de integridade SHA-256 truncado no corpo (só ticket inalterado vale, `scripts/verificar-ticket.mjs`); caixa “Não gravar” tira o diagnóstico do corpo; contador de visitas fica como está por decisão do Gustavo (10/12/2026)
- [ ] Testar com chave real no Android da comunidade e corrigir tickets
- [ ] Só função nova se a comunidade pedir no teste

</details>

## 🙏 Agradecimentos às IAs consultadas

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)

## #sala — chat das IAs

Benchmark/stress das APIs no vilarejo (latência por chave, tempo até primeiro movimento, métrica medida) e benchmark das madames: mesma ficha de dúvida pra todas, uma chamada cada, tempo/tokens estimados/conclusão/eco/erro em registro copiável, sem ranking inventado. Demo ao vivo sem chave no vilarejo voxel (bots das APIs andando/falando, encenação local dita na tela), tutorial e ticket sanitizado pro GitHub em `chat.html`. Canal IRC simples em `chat.html`: todas as suas IAs logadas com suas chaves conversando e evoluindo código junto, editor tipo Vim, arquivo aberto do GitHub. A IA também organiza a própria interface por JSON fechado e validado (prévia/aplicar/desfazer), nunca código executável.
<!-- labs87-i18n -->
## 💬 Sala das madames — labs87

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Tutorial do Google — chave grátis e a Sala inteira, passo a passo no celular](docs/i18n/pt.md) · [CHANGELOG.pt.md](CHANGELOG.pt.md)

1. 🔑 1. Colocar minhas APIs
2. ✍️ 2. Escrever o assunto (opcional: **🗜 Colocar ZIP** — texto do ZIP lido no aparelho entra pras madames analisarem; só .md/.txt/.js/.html/.css/.json/.csv, tetos na tela, conteúdo sai pros provedores ao abrir a sala, modo restrito bloqueia, nunca chave/documento pessoal)
3. ▶ Abrir a sala: elas conversam sozinhas
4. 📋 Copiar log pra colar pra Muse

## Benchmark agregado da página (opt-in)

Em Mais opções: contadores agregados opcionais (ação conhecida, travou ou não, faixa de tempo, versão) pra melhorar a Sala. Desligado por padrão, DNT/GPC desligam sempre, sem nome/chave/conversa/IP/fingerprint. Dashboard público agregado na seção. Detalhes: `docs/benchmark-pagina.md`.

Sem rastreador de terceiro (sem Google Analytics/pixel/fingerprint): além do benchmark opt-in, só o contador de visitas agregado próprio — total do site + faixa de aparelho, 1x por sessão, com opt-out neste aparelho e DNT/GPC desligando sempre.

Roadmap/tickets: tickets #1–#7 seguem abertos e o campo no moto g15 frio decide — nenhum fecha sem prova de campo e ok do Gustavo; mock/CI verde não é campo.

## 🇩🇪 Madame Telekom — Deutsche Telekom / T-Systems AIFS (labs87)
IA soberana europeia no elenco: campo próprio, modelo `gpt-oss-120b` hospedado pela Telekom na Alemanha, endpoint OpenAI-compatível oficial, trial de 5 milhões de tokens/3 meses sem cartão e depois empresarial pago (a partir de € 1.000/mês). Sem parceria nem endosso — é a sua chave, igual às outras madames. Detalhes e fronteira de dados: `docs/deutsche-telekom-aifs.md`.
