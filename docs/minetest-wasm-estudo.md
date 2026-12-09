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
