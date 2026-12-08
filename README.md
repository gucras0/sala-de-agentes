# Sala de Agentes

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Anon, direto ao ponto:** abra a [demonstração ao vivo](https://gucras0.github.io/sala-de-agentes/), teste no Android com a sua chave de verdade — sem cadastro, sem instalar, a chave fica só nesta aba. Quebrou? Abra um ticket dizendo o aparelho e o passo onde parou.

**Windows · macOS · Linux (.deb) · openSUSE (.rpm):** [sala-de-agentes](desktop/README.md) — offline no aparelho.

[⛏️ Ver as IAs no Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1)

📚 Adicionar livros · Próximas opções guiadas: 🎓 Treinar com esses livros · ❓ Perguntar sobre os livros · 📝 Prova dos livros

Interface guiada KISS: um caminho só, passo a passo — tarefa, chave opcional, mandar e ver a resposta; o resto fica em Mais opções.
Playground das IAs em Mais opções: experimentos de pedagogia marista (presença, simplicidade, espírito de família, amor ao trabalho) e construtivismo (aprender fazendo, prever-explicar-conferir, erro vira lição), sem vínculo com instituição marista.
A escola das IAs: cada uma numa sala, você manda a tarefa e a mais barata que resolve pega.

## Como funciona

1. Você escreve a tarefa. 2. A escola mede a dificuldade no seu aparelho, sem gastar IA. 3. Tarefa simples vai pra IA barata; difícil, pra forte. 4. Se a barata falhar ou responder curto demais, a próxima assume — você só paga pelo que precisou.

## Suas chaves de API

Ficam só nesta aba, nunca são guardadas nem enviadas pra nós. Sem chave, a sala monta o prompt pra você colar na IA.

Privacidade: chaves só na aba; tarefa vai direto do seu navegador pra IA que você escolheu; estatísticas ficam no aparelho.

- Música: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Um projeto da Rubik's Cube Human Rights. Código aberto.

## A partida de fundo, explicada

- **Automática, sem botão extra:** ao adicionar um livro (ou reabrir com um livro guardado no aparelho), a partida liga sozinha atrás da interface; o progresso real da tarefa levanta a obra, camada a camada.
- **Livro obrigatório:** sem livro, a partida não começa. Cada camada é construída por uma das 11 agentes da escola e cita um trecho do livro, para quem assiste ver o que elas entenderam dele.
- **Elas constroem e conversam:** prédio, mundo ou monumento sobe com reforço positivo a cada camada; entre uma parte e outra elas conversam com humor leve. É encenação local: nenhuma chamada de IA extra e nenhum gasto da sua chave. Cada IA diz o seu código único da sessão sempre que fala.
- **Câmera e feedback:** planos de cinema, órbita, grua, close, vista de cima, overview isométrico e mosca; quem assiste dá 💚/👎 e o plano reforçado aparece mais nas próximas reprises, só neste aparelho.
- **Reprises guardadas:** até 20 sessões anteriores ficam no aparelho, sem duplicar, para baixar o JSON de novo; limpar os dados do site apaga as reprises.
- **MP4 e YouTube:** ao terminar, baixa sozinha a sessão em JSON e o timelapse em MP4 (se o navegador só souber WebM, o nome do arquivo diz WebM), com título, descrição e tags prontos; subir no YouTube é só na sua conta, a chave nunca vai no arquivo, e confira os trechos do livro na sessão antes de compartilhar.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/mangá/legenda · glossário
- [x] Fase 2/4 ✓ diagramação/impressão · bulk · biblioteca
- [x] Fase 3/4 ✓ escola de agentes · Aprender · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 línguas
- [x] Fase 5 ✓ guerrilha: rodízio · patch · higiene · calibração
- [x] Fase 6 ✓ offline · tabelas · miolo · capa · revisor · cognatos

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] Escola guiada KISS: tarefa, chave opcional, resposta; resto em Mais opções
- [x] 11 APIs com a chave da pessoa, só na aba; simples pra barata, difícil pra forte, escalada automática
- [x] Uma IA treina a outra no conteúdo da pessoa: boletim, prova, caderno, formatura, reforço positivo
- [x] Playground pedagogia marista + construtivismo, templates de aula, fontes citadas (inclusive artigos coreanos)
- [x] Livros guiados: adicionar, treinar, perguntar, prova; biblioteca e estatísticas só no aparelho
- [x] Partida de fundo automática com livro obrigatório, código único por IA na sessão, reprises e MP4
- [x] Minecraft/Minetest: salas, câmera, obra coletiva do livro, replay com menu Twitch e chat
- [x] 37 línguas, guarani em segundo; música da banda; PWA offline
- [x] Voxel leve tipo Forma ON/OFF: colar a API começa a partida, cada API é jogadora com código-usuário e personalidade única, lateral delirando a partir do livro
- [x] Diárias da partida: tempo jogado por API e personalidade dela, somado por dia e guardado só no aparelho
- [x] Bolha flutuante 💬 com streaming das IAs subjetivando; referências científicas e FOSS explicados no roadmap
- [x] APIs streamers no Minecraft, botão desligar stream, exemplo Adamastor (Camões, domínio público)
- [x] Hash da API cria o mundo (provedor+código, nunca a chave) · upload de parâmetros do professor (JSON/chave=valor)
- [x] 🧪 IA Labs — donate for more · Fase Hospital de Saúde Mental das APIs / API Mental Health Hospital phase (canto superior direito) com experimental ON/OFF do Golly ligado leve por padrão; Saber mais na bolha com exemplos de APIs gratuitas (Gemini, Groq, OpenRouter, NVIDIA, Mistral — confira o limite, chave só na aba)
- [ ] Testar com chave real no Android da comunidade e corrigir tickets
- [ ] Só função nova se a comunidade pedir no teste

## 🙏 Agradecimentos às IAs consultadas

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
