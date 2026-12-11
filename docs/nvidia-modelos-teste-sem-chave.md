# NVIDIA — quais funcionam? Teste sem chave (11/12/2026)

Pedido do Gustavo: pôr todas as IAs/modelos do print de
`build.nvidia.com/models` (95 models, Free Endpoint) na Sala e ver
qual funciona. Teste **sem chave e sem gastar**: catálogo oficial,
página de cada modelo, endpoint público. Nada aqui declara que
funciona com chave — isso só o campo no moto g15 dele prova.

## O que foi conferido

- Catálogo oficial `https://build.nvidia.com/models` responde e
  lista modelos com Free Endpoint. Lista completa dos 95 **não**
  conferível pela página pública (paginação/filtros) — não inventamos.
- Endpoint oficial nas páginas: `POST https://integrate.api.nvidia.com/v1/chat/completions`,
  `Authorization: Bearer $NVIDIA_API_KEY` (chave `nvapi-…` da pessoa).
- GET sem credencial nesse endpoint: **405** (método não permitido) —
  endpoint existe e espera POST; não prova CORS nem conta.
- Preflight CORS sem credencial: **não medido nesta rodada** (a
  ferramenta de leitura não faz OPTIONS). Evidência anterior: fórum
  oficial 2024 sem `Access-Control-Allow-Origin`; relatos 2026 com
  `access-control-allow-origin: *`. CORS hospedado = **incerto**.
- Campo dele 03:56: GLM/NVIDIA falhou do navegador, causa não
  separada (CORS × conta × modelo × rede).

## Tabela honesta — modelos de chat com ID exato conferido

| Modelo (ID exato) | Página oficial | Estrutura | Funciona com chave? |
|---|---|---|---|
| `z-ai/glm-5.3-flash` | build.nvidia.com/z-ai/glm-5-3-flash | chat/completions | não provado |
| `thinkingmachines/inkling-2-mini` | build.nvidia.com/thinkingmachines/inkling-2-mini | chat/completions | não provado |
| `moonshotai/kimi-k3.1-pro` | build.nvidia.com/moonshotai/kimi-k3_1-pro | chat/completions | não provado |
| `minimaxai/minimax-m3.1-flash` | build.nvidia.com/minimaxai/minimax-m3.1-flash | chat/completions | não provado |
| `nvidia/nemotron-3.5-bolt-e4b` | build.nvidia.com/nvidia/nemotron-3.5-bolt-e4b | chat/completions | não provado |
| `poolside/laguna-xs-2.1` | build.nvidia.com/poolside/laguna-xs-2.1 | chat/completions | não provado |
| `mistralai/mistral-large-4-1t-a52b` | build.nvidia.com/mistralai/mistral-large-4-1t-a52b | chat/completions | não provado |
| `z-ai/glm-5.2` | campo anterior, referência oficial anterior | chat/completions | falhou 1× em campo, causa não separada |

Modelos que não são chat (rerank, embed, transcribe, imagem,
proteína, classificação) ficaram fora do seletor da Sala: a Sala
conversa por chat/completions. Outro ID do catálogo pode digitar
na busca — entra como digitado, sem prova.

## Implementado local, sem deploy

Campo **Madame NVIDIA** com busca/seletor (`assets/nvidia-catalogo.js`),
chave `nvapi-…` da pessoa, campo vazio não entra, só chama logada
dentro do teto, aviso trial/CORS incerto/conta. Publicar depois de
fechar o teste da chave falsa, conferindo tickets abertos.
