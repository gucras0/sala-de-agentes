# Minetest/Luanti WASM — estudo pra Sala (09/12/2026)

Fontes lidas: wiki oficial Browser Play
(https://wiki.minetest.org/Browser_Play) e busca sobre
paradust7/minetest-wasm e o fork ford442/luanti_wasm (AGENTS.md).
Não compilei nem rodei o WASM aqui; o que segue separa fato da
fonte de hipótese nossa.

## O que é (fato da fonte)
- Browser Play roda Minetest no navegador, sem instalar, baseado
  no repo do paradust7 (snapshot em
  https://git.minetest.org/paradust7/minetest-wasm), em
  https://minetest.org/wasm/ (setas: /awasm/).
- A wiki avisa: pode não ir bem em celular, assume teclado; só
  alguns navegadores (Chrome/Edge com aceleração/WebGL); resolução
  alta pode ser lenta; não salva mundos; multiplayer depende de
  proxy do Paradust (Dustlabs) que pode sumir e sem garantia de
  segurança; "isn't very fast"; pode ser temporário.
- Hospedar cópia pede headers COOP `same-origin` + COEP
  `require-corp` (exemplo nginx na wiki) — é o requisito de
  SharedArrayBuffer/pthreads do Emscripten.
- O fork luanti_wasm (ford442) porta Luanti 5.16-dev via
  Emscripten: cliente no navegador, GLES2/WebGL, SDL2, pthreads
  com COOP/COEP, IDBFS pra persistir, rede UDP impossível no
  navegador (proxy WebSocket planejado), saída
  luanti.{html,js,wasm,data}. É downstream, não upstream oficial.

## Como ligar na Sala — opções
1. **Link pra fora (feito, labs47):** botão no vilarejo abre
   minetest.org/wasm em outra aba. Zero peso, zero risco pro site.
   Limite: sai da Sala, celular pode sofrer, proxy de terceiro.
2. **Iframe embutido:** nossa CSP atual barra frame externo, e a
   página WASM pede COOP/COEP — embutir de outro domínio tende a
   quebrar (cross-origin isolation). Não prometido sem teste real.
3. **Hospedar cópia no GitHub Pages:** Pages não deixa pôr header
   COOP/COEP. Saída conhecida é service worker tipo
   coi-serviceworker reescrevendo headers — hipótese a testar:
   pode quebrar YouTube/CDN (require-corp) e exige spike medido
   no Android do Gustavo antes de qualquer promessa. Binário WASM
   + assets também pesam (tamanho não medido aqui).
4. **Compilar o fork luanti_wasm:** Emscripten/CMake, build grande,
   manutenção contínua de fork C++. Fora do KISS agora; só se a
   vila virar o produto e houver quem mantenha.
5. **Vilarejo voxel nosso (atual):** roda em qualquer Android,
   bots das APIs andando/falando, benchmark medido. Não é
   Minetest de verdade — dito na tela. É o caminho até o item
   "Minetest ideia final" do roadmap virar mundo rodando e visto
   no Android.

## Limites honestos no Android
Teclado assumido, WebGL obrigatório, carregamento lento, sem
salvar mundo (Browser Play), multiplayer via proxy alheio,
bateria/calor não medidos por nós. Nada disso foi testado no
aparelho do Gustavo ainda — próximo passo é ele abrir o link e
mandar print/ticket do que aconteceu.

## Atualização 11/12/2026 02:44 — pacote no GitHub (pedido do Gustavo)
Gustavo: ideia é elas jogarem Minetest; "procura esse pacote no GitHub".
Pesquisa sem instalar/compilar nada pesado. Fato × hipótese separados.

### Pacotes achados (GitHub API conferida 11/12/2026)
| Pacote | O que é | Licença | Tamanho | Android/navegador |
|---|---|---|---|---|
| `luanti-org/luanti` (oficial, ex-Minetest) | engine voxel C++/Lua, cliente+servidor, mods Lua | LGPL-2.1-or-later (engine; partes MIT/zlib/CC) | repo ~144 MB; release 5.18.1: APK arm64 17,0 MB | Android nativo oficial sim; navegador não é o caminho oficial |
| `paradust7/luanti-wasm` | port experimental Luanti→WebAssembly/Emscripten, é o Browser Play | wrapper MIT; engine continua LGPL | repo ~52 MB (não é o download do WASM; tamanho do download não medido) | navegador com COOP/COEP; OPFS persiste mundo; rede só via proxy WebSocket (tem proxy São Paulo `wss://sa1.dustlabs.io/mtproxy`); teclado assumido, celular pode sofrer (wiki) |
| `ford442/luanti_wasm` | fork downstream 5.16-dev, cliente singleplayer, IDBFS | LGPL-2.1-or-later | repo ~239 MB | build Emscripten próprio, rede desativada/proxy planejado; manter fork C++ = pesado |
| `Kaesual/minetest-wasm` | fork do paradust, P2P/docker/iframe | LGPL-2.1 | repo ~51 MB | experimento de terceiro, sem prova no moto g15 |
| `fenomas/noa` (noa-engine) | engine voxel JS leve (Babylon.js), não é Minetest | MIT (+Babylon Apache-2.0) | ~250 KB zipado em produção (README); repo ~6 MB; último push 2023 | navegador/Android leve de verdade, mas mundo nosso, sem compatibilidade Luanti/mods |
| vilarejo nosso (`assets/voxel.js`) | representação atual da Sala | AGPL-3.0 (nosso) | ~25 KB | roda no moto g15 (Gustavo viu elas andando 02:43); não é Minetest, dito na tela |

### Como as agentes jogariam (desenho, não provado)
- **Dentro do Luanti de verdade:** mod Lua no servidor cria NPC/entidade por madame; a Sala (navegador, chave da pessoa) manda decisão de alto nível (andar até X, falar, construir) e o mod executa — chave nunca entra no jogo/servidor. Precisa servidor Luanti ligado (máquina sempre ligada = custo/decisão do Gustavo) ou singleplayer local sem rede pras APIs.
- **Cliente-bot no protocolo:** não achei pacote pronto e mantido tipo mineflayer pra Luanti; mineysocket/miney abre Lua por TCP (perigoso se exposto, exige servidor próprio). Não prometer.
- **No navegador da Sala:** WASM do paradust em outra aba (link já existe) ou iframe/host próprio esbarra em COOP/COEP × GitHub Pages (ver acima). Embutir sem spike medido no moto g15 = não.
- **Leve agora:** vilarejo nosso continua; se um dia quiser 3D de verdade leve, noa-engine é o candidato spike (MIT, ~250 KB), mundo original nosso, agentes como entidades JS com a mesma conversa/log/teto.

### Veredito
Pacote existe e é livre: Luanti oficial LGPL + paradust7/luanti-wasm MIT/LGPL pro navegador. Não é leve no celular nem plug-and-play na Sala: download WASM não medido, COOP/COEP, teclado, proxy de terceiro. Ordem honesta: 1) cinemática da Sala no campo (decisão dele 02:37); 2) ele abre Browser Play no moto g15 e manda print; 3) só então spike noa ou WASM com medição. Nada instalado, nada prometido.

## Gym/Gymnasium na Sala — como implementar (11/12/2026, pedido do Gustavo)

Gustavo sugeriu OpenAI Gym ali no vilarejo/Minetest e perguntou como implementar. Estudo, nada instalado.

### Fato das fontes
- OpenAI Gym virou **Gymnasium** (Farama): API de ambiente RL com `reset(seed)` -> observação inicial e `step(action)` -> observação, recompensa, terminated, truncated, info; espaços de ação/observação declarados. Doc oficial: https://gymnasium.farama.org/api/env/
- **Craftium** (arXiv 2407.03969): framework RL sobre Minetest + Gymnasium, ambientes voxel 3D customizáveis, código em github.com/mikelma/craftium. É Python + engine Minetest modificada — computador/servidor, não navegador leve.
- **Minetester** (EleutherAI): RL aberto sobre Minetest, recompensa via mod, lockstep, headless, wrapper Python, PPO quebrando madeira. Referência já registrada na Sala.
- MineRL é Minecraft+Java/Gym antigo, pesado e proprietário no jogo — não é caminho.

### O que já existe na Sala (código conferido)
`assets/voxel.js` já tem `createMinetesterEnv`: reset/step/replay determinísticos por seed, recompensa por construir/remover/mover/falar, log de ações. Falta formalizar no formato Gymnasium e ligar às madames com teto.

### Desenho leve no navegador (proposta, sem instalar Gym)
Não importar Gymnasium Python no celular. Reimplementar a **interface** em JS puro sobre o vilarejo nosso:
1. **Ambiente** `SalaVillageEnv-v0`: grade voxel pequena, seed fixa, episódio com teto de passos.
2. **Observação** (barata, texto/números, sem imagem): posição de cada madame, blocos vizinhos, objetivo, passos restantes, última fala. LLM lê texto; nada de pixel no moto g15.
3. **Ação** discreta fechada: ficar, andar N/S/L/O, pular, pôr bloco, tirar bloco, falar (texto curto), propor conclusão. Ação inválida = recompensa negativa pequena, registrada.
4. **Recompensa** escrita antes: + chegar no objetivo, + bloco certo no lugar certo, + ajudar outra, - bater parede, - repetir ação/fala (anti-eco), - gastar chamada. Recompensa é regra nossa transparente, não prova de inteligência.
5. **Episódio**: reset(seed) -> madames alternam step; termina no objetivo (terminated) ou no teto de passos/chamadas (truncated). Log numerado igual ao da conversa, replay com mesma seed+ações = mesmo resultado.
6. **Quem joga**: demo sem chave = política simples local rotulada simulada; conversa real = cada madame decide a ação pela API da pessoa, uma chamada por turno dentro do teto, Parar tudo vale. Benchmark: mesma seed/objetivo pra todas, sem ranking de 1 amostra.
7. **Treino de verdade**: Gym não treina LLM de API — pesos são da empresa. O que treina aqui é memória local (alma): guardar episódio, recompensa e correção da pessoa; próxima vez a madame lê o resumo. RL com PPO só faria sentido num modelo nosso pequeno local, fora do celular fraco — roadmap distante, sem promessa.
8. **Minetest de verdade depois**: mesmo contrato observação/ação/recompensa vira ponte: mod Lua no servidor Luanti executa ação e devolve observação; Craftium/Minetester são referência de desenho. Servidor sempre ligado = custo/decisão do Gustavo.

### Ordem
1) Cinemática no moto g15 (decisão 02:37). 2) Formalizar env JS + teste determinístico seed/replay. 3) Demo jogável sem chave. 4) Uma madame real, teto baixo, log. 5) Benchmark mesma seed. 6) Só então ponte Minetest/Craftium.
