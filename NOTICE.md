# NOTICE — Sala de Agentes

© 2026 Rubik's Cube Human Rights. A Sala de Agentes é software
livre sob **GNU AGPL-3.0-or-later** (veja [LICENSE](LICENSE)). A
AGPL garante o código a quem recebe ou usa pela rede; não garante
manutenção, hospedagem, marca, API de terceiro nem pesos de
modelo com licença própria. Apoio/doação (Patreon da banda) não
compra vantagem: sem tier pago, sem função trancada, sem venda —
o mesmo código AGPL pra todo mundo, apoiando ou não.

## Dependências carregadas de fora (lazy, só quando o fluxo pede)

| Componente | Versão | Licença | Hash/integridade |
|---|---|---|---|
| WebLLM (`@mlc-ai/web-llm`) | 0.2.89 | Apache-2.0 | SHA-256 do motor conferido antes de importar: `2655840c7eb90cd8b310a3e3394a91fae30d20012fd8274e9291d688e88325b5` |
| PDF.js (`pdfjs-dist`) | 4.2.67 | Apache-2.0 | sem hash fixado pela Sala (CDN jsDelivr) |
| JSZip | 3.10.1 | MIT ou GPL-3.0 (dual) | sem hash fixado pela Sala (CDN jsDelivr) |

## Modelos locais opcionais (download só com confirmação)

Catálogo local com **66 modelos** de chat do WebLLM 0.2.89, um
build por modelo, ordenados por peso/memória estimada, com a
licença escrita em cada item na tela (Apache-2.0/MIT em vários;
Llama, Gemma, LFM, Qwen Research e outros com licença própria —
"ver cartão" no item, e a confirmação de download repete a
licença antes de baixar). Padrão: SmolLM2 360M (exemplos do catálogo: SmolLM2, Qwen2.5, Llama, Gemma). Um por vez.

Limite honesto: o hash do motor WebLLM não fecha a supply chain
inteira — pesos/WASM/tokenizer vêm do Hugging Face pelo próprio
WebLLM, ainda sem hash fixado pela Sala.

## Não livre — opcional, nunca exigido

Provedores de IA (Gemini, Claude, ChatGPT etc.): termos de cada
empresa, chave da própria pessoa. YouTube (música da banda):
termos do Google, player desligável. Nada disso vem embutido.

Verificação: `tests/chat-partes5-8-labs134.test.mjs` reprova se
este arquivo sumir, perder licença ou o hash do motor.

## Analytics: sem rastreador de terceiro

Sem Google Analytics, sem pixel, sem fingerprint. Só contadores
próprios agregados: contador de visitas (total do site + faixa de
aparelho, 1x por sessão, opt-out neste aparelho) e benchmark da
página opt-in desligado por padrão. Do Not Track/Global Privacy
Control desligam sempre. Sem nome, chave, conversa ou IP guardado
pela Sala nesses contadores.

## Créditos

Pessoas e IAs que auditaram ou ajudaram estão citadas em
[CREDITS.md](CREDITS.md), incluindo Qwen, Google/Gemini,
Perplexity e GitHub Copilot. Citar não transfere decisão do
Gustavo nem prova de campo.

## Manifesto Rubik's Cube Human Rights

O manifesto ético do projeto está em [LICENCA-RUBIK.md](LICENCA-RUBIK.md): princípio da necessidade, ticket que aprende com consentimento, não incomodar, cláusula anticartel e autoria citada. É anexo ético; não substitui a AGPL-3.0-or-later nem licenças de terceiros e não acrescenta restrição da Seção 7/10.
