# Escola de Agentes no Minecraft e no Minetest 🏫⛏️

Anon, direto ao ponto: é a escola das IAs dentro do jogo. Onze salas,
uma IA em cada uma. A barata resolve o simples, a forte pega o difícil e
treina a fraca. Tem **câmera** pra você ver elas interagindo, **reforço
positivo** (corações, notas musicais e som) quando acertam, **boletim,
prova e formatura** com diploma em livro.

Sem chave nenhuma já roda em **modo demonstração** — respostas simuladas,
ditas como simuladas — pra você ver a escola antes de gastar fichinha.
Com chave, a chave é **do servidor**, fica no arquivo de config, nunca
no chat. Não cole chave no chat do jogo. Nunca.

Versão web da mesma escola: https://gucras0.github.io/sala-de-agentes/

**Versão uniforme `labs39`:** plugin Minecraft (`1.0.0+labs39`), mod
Minetest/Luanti (`1.0.0+labs39`), replay, site e pacotes desktop são a
mesma versão. Jar recompilado da fonte atual com testes Java verdes na
montagem; confira os arquivos no `SHA256SUMS` desta pasta.

---

## Minecraft (Paper 1.21) — 2 minutos

Você precisa de um servidor **Paper 1.21** (não é plugin de Bukkit velho,
não é mod de Forge/Fabric). Java 21.

1. Pegue o jar. Dois jeitos:
   - **Compilar (recomendado):** `mvn package` nesta pasta → sai
     `target/escola-de-agentes-1.0.0+labs39.jar`.
   - **Sem compilar:** o jar pronto está em
     `escola-de-agentes-1.0.0+labs39.jar.b64` (o GitHub aqui só aceita texto,
     então ele vai em base64). Decodifique:
     `base64 -d escola-de-agentes-1.0.0+labs39.jar.b64 > escola-de-agentes-1.0.0+labs39.jar`
     No Windows PowerShell:
     `[IO.File]::WriteAllBytes("escola-de-agentes-1.0.0+labs39.jar",[Convert]::FromBase64String((Get-Content -Raw escola-de-agentes-1.0.0+labs39.jar.b64)))`
   > ✅ O jar em base64 foi recompilado da fonte atual `labs39` (com obra
   > coletiva, sessão/replay/MP4) e os testes Java passaram na montagem.
   > Compilar você mesmo com `mvn package` gera o mesmo plugin.
2. Jogue o `.jar` na pasta `plugins/` do servidor e reinicie.
3. Abra `plugins/EscolaDeAgentes/config.yml` e cole as chaves que você
   tiver (Gemini, ChatGPT, NVIDIA, Claude, Grok/xAI, DeepSeek, Qwen,
   Moonshot/Kimi, Zhipu/GLM). Sem chave = demonstração.
4. Entre no jogo, fique num lugar plano e digite:

```
/escola construir
```

Pronto, a escola sobe onde você está: Matemática, Português, Ciências,
História (DeepSeek), Artes (Qwen), Taiwan (Breeze/MediaTek), Geografia
(Grok), Informática (Kimi), Laboratório (GLM), Academia Sinica (TAIDE)
e a Sala da Professora, com quadro, carteiras, estante e um agente em cada.

## Minetest / Luanti — 2 minutos

Grátis, FOSS, roda até no Android. Precisa de um jogo com `default`
(Minetest Game / Luanti padrão).

1. Jeito pronto: decodifique `escola-agentes-minetest-1.0.0+labs39.zip.b64`
   (`base64 -d escola-agentes-minetest-1.0.0+labs39.zip.b64 > escola-agentes-minetest-1.0.0+labs39.zip`,
   confira no `SHA256SUMS` desta pasta), extraia e copie a pasta
   `escola_agentes` (já com textura e som decodificados) pra `mods/` do
   seu mundo. Ou copie a pasta `minetest/escola_agentes` do repo e
   decodifique textura/som como no passo 2.
2. A textura e o som vão em base64 pelo mesmo motivo. Decodifique dentro
   da pasta do mod:
   `base64 -d textures/escola_agente.png.b64 > textures/escola_agente.png`
   `base64 -d sounds/escola_reforco.ogg.b64 > sounds/escola_reforco.ogg`
3. Ative o mod no mundo.
4. Pra usar IA de verdade, no `minetest.conf` libere o HTTP e cole as
   chaves do servidor:

```
secure.http_mods = escola_agentes
escola_chave_gemini = ...
escola_chave_chatgpt = ...
escola_chave_nvidia = ...
escola_chave_claude = ...
escola_chave_grok = ...
escola_chave_deepseek = ...
escola_chave_qwen = ...
escola_chave_kimi = ...
escola_chave_glm = ...
# Breeze/TAIDE: servidor próprio local, chave pode ficar de fora
```

5. No jogo: `/escola construir`. Mesmos comandos do Minecraft.

---

## Comandos (os dois jogos)

| Comando | O que faz |
|---|---|
| `/escola construir` | levanta as 11 salas onde você está |
| `/escola camera tour` | a câmera passeia pelas salas vendo elas interagindo |
| `/escola camera <sala>` | câmera fixa numa sala |
| `/escola camera sair` | volta pro seu corpo |
| `/escola tarefa <texto>` | manda uma tarefa: a barata tenta primeiro, se falhar ou responder curto a próxima assume sozinha |
| `/escola treinar <tema>` | a aluna tenta, a professora corrige começando pelo que ela acertou, e o termo vai pro caderno |
| `/escola prova [tema]` | a professora pergunta, a aluna responde, nota de 0 a 10 |
| `/escola boletim` | acertos por sala + média das provas |
| `/escola formatura` | média ≥ 7 ou 3 acertos: diploma em livro + fogos |
| `/escola livro <informação do livro>` | **obrigatório antes da obra**: cada IA constrói a camada citando um trecho do livro (trechos separados por `;`) |
| `/escola obra monumento` | biblioteca monumental feita de livros: escadaria, paredes de estante, cúpula dourada e obelisco |
| `/escola camera cinema` | planos de cinema ao vivo em volta da obra |
| `/escola camera gostei` / `nao` | reforço do espectador: o plano reforçado aparece mais |
| `/escola ajuda` | lista os comandos no jogo |
| `/escola obra predio` / `mundo` | **elas construindo o mundo**: prédio de 3 andares ou mundinho com praça, casa, torre e lago — cada camada é de uma IA, em rodízio |
| `/escola camera obra` | câmera vendo a obra subir, bloco a bloco |
| `/escola obra parar` | pausa a obra (o que subiu, ficou) |
| `/escola sessao salvar` | salva a sessão gravada (`escola-sessao.json`) + título/descrição do YouTube |
| `/escola sessao replay` | a obra sobe de novo no jogo |
| `/escola sessao mp4` | como baixar o MP4 pro seu computador |
| `/escola sessao youtube` | título, descrição e tags prontos pra sua conta |

Exemplo rápido pra testar sem chave:

```
/escola construir
/escola camera tour
/escola tarefa quanto é 2+2?
/escola treinar frações
/escola prova
/escola boletim
```


## Obra coletiva, sessão, MP4 e YouTube 🏗️🎬

Elas construindo o mundo: `/escola obra predio` levanta um prédio de
3 andares (fundação, janelas, porta, telhado, jardim) e
`/escola obra mundo` levanta um mundinho (praça com fonte, prédio, casa,
torre, lago, árvores, postes) e `/escola obra monumento` levanta uma
**biblioteca monumental feita de livros** (escadaria, paredes de estante,
cúpula dourada e obelisco). Cada **camada** da obra é de um agente
diferente, em rodízio entre as 11 salas: o agente vai até a obra, diz a
camada dele e coloca os blocos um a um, com partículas e som. Camada
pronta e obra pronta ganham **reforço positivo**; todo mundo ganha acerto
no boletim e o termo vai pro caderno. `/escola camera obra` é a câmera
vendo a obra subir; `/escola obra parar` pausa. Cuidado: a obra
sobrescreve a área (no Minecraft só operador; no Minetest, priv `server`).

Na obra do jogo o livro é regra do plugin/mod (na partida web do IA Labs ele é opcional). Sem livro, sem obra: `/escola livro <informação>` primeiro (ou `livro-info` no `config.yml` / `escola_livro_info` no Minetest). Cada IA constrói a camada **citando um trecho do livro**, obrigatoriamente — a fala e o trecho vão gravados na sessão.

A obra fica **gravada como sessão** (bloco, camada, agente, tempo, fala e livro):

| Comando | O que faz |
|---|---|
| `/escola sessao salvar` | salva `escola-sessao.json` + `escola-youtube.txt` (servidor: `plugins/EscolaDeAgentes/`; Minetest: pasta do mundo) |
| `/escola sessao replay` | a obra sobe de novo no jogo, camada por camada |
| `/escola sessao mp4` | salva e explica como baixar o MP4 |
| `/escola sessao youtube` | salva título/descrição/tags prontos |

**MP4 no seu computador:** baixe o `escola-sessao.json` do servidor, abra
https://gucras0.github.io/sala-de-agentes/minecraft/replay.html , carregue o
arquivo, aperte **Gravar MP4** — é um **timelapse em ritmo humano** (45s;
15s rápido ou 90s bem humano) com **câmera cinematográfica**: dolly de
entrada, órbita, grua subindo e reveal final, com letterbox. Também dá pra
escolher órbita, grua, close na camada ou vista de cima. Dentro do jogo,
`/escola camera cinema` faz os mesmos planos ao vivo em volta da obra. Se o navegador não fizer MP4,
ele baixa WebM e diz isso na tela (o YouTube aceita os dois).

**Feedback do espectador → câmera aprendendo:** no replay, 💚 reforço positivo (ou 👎) em cada plano; o plano reforçado ganha mais tempo no próximo timelapse e o rejeitado aparece menos — aprendizado por reforço simples (bandit por plano, sem fingir rede neural), guardado só no aparelho, com botão pra zerar. No jogo, `/escola camera gostei` / `nao` faz o mesmo com os planos do cinema.

**YouTube na sua conta:** a página do replay e o `escola-youtube.txt` trazem
título, descrição e tags prontos pra copiar. Abra youtube.com/upload, suba o
MP4 na **sua** conta e cole. Ninguém sobe por você; chave do servidor nunca
vai no vídeo nem na descrição.

## Todas as IAs (inclusive China e Taiwan)

Gemini, ChatGPT, NVIDIA, Claude, **Grok (xAI)**, **DeepSeek**,
**Qwen (Alibaba)**, **Moonshot/Kimi**, **Zhipu/GLM** — cada uma na sua
sala, chave do servidor no config. **Taiwan:** **Breeze (MediaTek)** e
**TAIDE (Academia Sinica participa)** são pesos abertos, sem API pública
comercial: rode no seu servidor com vLLM/Ollama/LM Studio (compatível com
OpenAI) e aponte o `endpoint` no config — padrão
`http://localhost:11434/v1/chat/completions` (Ollama), modelo = nome que
o seu servidor serve. Sem servidor local, essas duas salas ficam em
demonstração e o resto funciona igual.

## Como a escola pensa

Não é preço, é **treinamento**: cada IA é treinada numa matéria, uma
treina a outra com o conteúdo que você coloca, e o que ela aprende fica
no caderno pra reusar sem pagar a professora de novo. Acerto ganha
**reforço positivo específico** — corações, notas, som alegre e elogio do
que acertou no processo, não elogio vazio. Erro ganha correção gentil,
sem punição. Pedagogia marista (presença, simplicidade, espírito de
família, amor ao trabalho) + construtivismo (aprender fazendo, erro como
material). Inspiração declarada: sem vínculo com o Colégio Marista
Arquidiocesano nem com a Rede Marista.

## Teste da comunidade (passo exato)

Daqui deu pra compilar o jar da fonte atual e rodar os testes Java, e
conferir a sintaxe Lua do mod — servidor de verdade é com a comunidade:
1. Paper 1.21/Java 21: decodifique o jar, confira no `SHA256SUMS`, jogue
   em `plugins/`, reinicie e rode `/escola construir` num lugar plano.
2. Minetest/Luanti: extraia o zip do mod em `mods/`, ative no mundo e
   rode `/escola construir`.
3. Sem chave tem que rodar em demonstração; com chave do servidor no
   config, `/escola tarefa quanto é 2+2?` tem que responder.
4. Quebrou? Ticket com jogo, versão do servidor, comando e erro do
   console — sem chave no ticket.

## Quebrou?

Abra um ticket dizendo: Minecraft ou Minetest, versão do servidor, o
comando que você digitou e o erro do console. Sem chave no ticket,
obviamente.

## Licença

MIT. Feito por guca0, Rubik's Cube Human Rights.
Patreon: https://www.patreon.com/c/rubikscubehumanrights ·
https://humanrights.bio.link/
