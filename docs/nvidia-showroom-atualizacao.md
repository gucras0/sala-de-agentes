# Showroom de modelos NVIDIA — atualização constante sem inventar

Decisão do Gustavo (11/12/2026): a Sala é showroom de modelos de
IA — pôr todas e atualizar constantemente. Local, sem deploy:
teste da chave falsa aberto; publicar depois conferindo tickets.

## Fonte oficial única

- Catálogo: https://build.nvidia.com/models
- Modelo só entra com página oficial em `build.nvidia.com/...`
  mostrando o **ID exato** no payload de
  `integrate.api.nvidia.com/v1/chat/completions`.
- Lista completa não conferível pela página pública não se
  inventa: entra o conferido, o resto a pessoa digita rotulado
  sem prova. Não-chat (rerank/embed/imagem/classificação) fora
  do seletor de conversa.

## Checagem periódica proposta

- **Semanal**, fora da página (manual ou cron do mantenedor):
  conferir catálogo oficial, montar `candidato.json`
  `{fonte, conferidoEm, modelos:[{id,nome,pagina}]}` e rodar
  `node scripts/atualizar-catalogo-nvidia.mjs candidato.json`.
- O script só imprime o **diff**: novos, sumiram, voltaram,
  mudaram nome/página e rejeitados sem fonte oficial.
- **Humano aprova** com `--aprovar id,...` e
  `--aprovar-sumidos id,...`; sem aprovação nada muda. Com
  aprovação ele imprime o catálogo resultante pra revisão —
  nunca edita a fonte sozinho.
- Nada busca rede na abertura da Sala: sem gasto, sem peso no
  celular, sem chave envolvida na checagem.

## Modelo que some

Marcado `status:'sumiu'` com `sumiuEm`, **nunca apagado em
silêncio**: some da busca padrão, continua no registro e pode
voltar como `voltaram` se reaparecer no catálogo oficial.
Chave guardada da pessoa não é mexida.

## Cache leve no celular

`serializarCatalogoNVIDIA` guarda só id/nome/página/status em
JSON compacto, teto de 32 KB (`cacheMaxBytes`), chave proposta
`sala-nvidia-catalogo-v1`. Catálogo atual cabe folgado; se um
dia estourar, o erro é explícito, não corte silencioso.

## Limites honestos

- Catálogo conferido ≠ modelo funcionando com chave: trial,
  CORS do navegador e conta seguem incertos; campo no moto g15
  decide, modelo a modelo.
- Atualização constante é processo proposto, não automação
  rodando: sem cron publicado e sem aprovação humana, o
  showroom fica na última conferência datada
  (`NVIDIA_CATALOGO_META.conferidoEm`).
