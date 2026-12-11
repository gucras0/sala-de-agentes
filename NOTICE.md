# NOTICE — Sala de Agentes

A Sala de Agentes é software livre sob **GNU AGPL-3.0** (veja
[LICENSE](LICENSE)). A AGPL garante o código a quem recebe ou usa
pela rede; não garante manutenção, hospedagem, marca, API de
terceiro nem pesos de modelo com licença própria.

## Dependências carregadas de fora (lazy, só quando o fluxo pede)

| Componente | Versão | Licença | Hash/integridade |
|---|---|---|---|
| WebLLM (`@mlc-ai/web-llm`) | 0.2.89 | Apache-2.0 | SHA-256 do motor conferido antes de importar: `2655840c7eb90cd8b310a3e3394a91fae30d20012fd8274e9291d688e88325b5` |
| PDF.js (`pdfjs-dist`) | 4.2.67 | Apache-2.0 | sem hash fixado pela Sala (CDN jsDelivr) |
| JSZip | 3.10.1 | MIT ou GPL-3.0 (dual) | sem hash fixado pela Sala (CDN jsDelivr) |

## Modelos locais opcionais (download só com confirmação)

| Modelo | Licença declarada no catálogo | Hash |
|---|---|---|
| SmolLM2 360M (MLC) | Apache-2.0 | pesos/WASM/tokenizer sem hash fixado pela Sala |
| Qwen2.5 0.5B (MLC) | Apache-2.0 | pesos/WASM/tokenizer sem hash fixado pela Sala |
| Qwen2.5 1.5B (MLC) | Apache-2.0 | pesos/WASM/tokenizer sem hash fixado pela Sala |

Limite honesto: o hash do motor WebLLM não fecha a supply chain
inteira — pesos vêm do Hugging Face pelo próprio WebLLM, ainda
sem hash fixado. Llama ficou fora do catálogo (licença própria).

## Não livre — opcional, nunca exigido

Provedores de IA (Gemini, Claude, ChatGPT etc.): termos de cada
empresa, chave da própria pessoa. YouTube (música da banda):
termos do Google, player desligável. Nada disso vem embutido.

Verificação: `tests/chat-partes5-8-labs134.test.mjs` reprova se
este arquivo sumir, perder licença ou o hash do motor.
