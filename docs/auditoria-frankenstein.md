# Auditoria Frankenstein — Sala de Agentes (labs48, 09/12/2026)

Pedido do Gustavo: olhar todo o GitHub, recompilar o Frankenstein limpo e
caçar piadinha escondida (inclusive “ISO sete mil”), mock fingido e
afirmação falsa. Método: inventário + busca por arquivo:linha, sem
reconstruir nada cortado.

## Inventário

- GitHub de `gucras0`: 4 repositórios — Tradutor
  (`Tradutor-ccxp-pax-tokyogameshow-vibecods`), o repo antigo de nome
  longo da CCXP/PAX/Tokyo Game Show (06/12, parado), `sala-de-agentes` e
  `carrodogolpe.com` (linha de notícia **parada** por decisão do Gustavo
  em 09/12 — inventariada, não revivida).
- Sala local: 171 arquivos, 4,5 MB; código web em `index.html`,
  `chat.html`, `assets/*.js` (2.712 linhas); 37 dicionários e 37 READMEs
  (a contagem “37 línguas” confere); pacotes desktop `.b64` antigos.

## Achados corrigidos nesta versão (labs48)

1. **Licença contraditória**: `LICENSE:1` era MIT e `README.md:7,47`
   diziam MIT, mas `chat.html:92` declarava AGPL-3.0. Decisão do autor é
   AGPL sem venda: `LICENSE` agora é o texto AGPL-3.0 (mesmo do
   Tradutor) e README pt/en dizem AGPL-3.0-or-later. Resíduo declarado:
   `minecraft/LICENSE` continua MIT — é o mod Java separado; trocar é
   decisão do autor, registrada aqui, não feita no escuro.
2. **Versão divergente**: código em labs47, README pt/en em labs41,
   manifest em labs39. Agora site, manifest e README pt/en em labs48.
   Os outros 35 READMEs e os pacotes `.b64` (1.0.0+labs39) continuam
   antigos: tradução total e pacotes novos entram no ritual
   “fechamos o produto”; até lá, não fingir que estão atuais.
3. **Fala falsa na demo**: `assets/chat.js:105` dizia “testei no
   Android: coube, sem travar” — teste que não foi feito. Trocado por
   aviso honesto de que falta testar.
4. **Overclaim**: `README.md:51` “pronto, testado, publicado” virou
   “publicado para a comunidade testar”, com o teste de campo declarado.
5. **“Evolui sozinho”**: `chat.html:71` virou “evolui por ticket” — o
   fluxo é ticket → assistente corrige/testa/publica; nada roda sozinho.

## Não encontrado (verificado)

- ISO 7000 / “7000”: 0 ocorrências. Rickroll: 0. Lorem ipsum: 0.
  TODO/FIXME/XXX/HACK: 0.
- Unicode oculto (zero-width, bidi override, tag chars, BOM): nenhum.
  Só legítimos: ZWNJ no persa, RLM em ar/fa/he, seletor de emoji.
- Mock/fake só em testes, fora do produto. Demo do vilarejo, stream e
  replay rotulados como encenação local na mesma tela.
- `console.*`: zero no produto web.

## Teste que trava a recaída

`tests/auditoria-frankenstein-labs48.test.mjs`: licença única AGPL,
sem unicode oculto/rickroll/ISO 7000, demo sem fingir teste.

EN: Frankenstein audit, labs48 — license unified to AGPL-3.0-or-later
(site + PT/EN README; the separate Minecraft mod LICENSE stays MIT,
recorded as an author decision), version unified at labs48 in site,
manifest and PT/EN README (other 35 READMEs and old .b64 packages stay
old until the closing ritual), demo line no longer claims an Android
test that never happened, “ready and tested” overclaim and “evolves by
itself” removed. No ISO 7000, rickroll, lorem, TODO or hidden unicode
found. News line (carrodogolpe) inventoried only, not revived.
