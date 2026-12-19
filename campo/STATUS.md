# STATUS — local × publicada × campo (Sala de Agentes e Tradutor)

- **Sala `labs177` nesta publicação** critério muita gente/missionários sem mudar marca nem projeto na página Alternativa livre: aparelho simples, página leve, muitas línguas, offline quando der, privacidade por padrão, BYOK, governança visível; rollback labs176 `f0ee224ef0f246725f6f42185e721928bd2a3a14`; sha256 local de `assets/chat.js`: `7600b810debf4e18d3f42e77476ff720356c24cc59e3a19f7a25d9da13eed7b7`; campo frio Moto G15 NÃO PROVADO.
- **Sala `labs176` nesta publicação** página Alternativa livre: fechado -> livre de onde copiar e colar (OpenClaw/OpenCode/goose/UI-TARS/Open Ultron/browser-use/Google ADK/Omega/Hatamoto/Paperless/Nextcloud), BYOK chave da pessoa, circuito e governança; rollback labs175 `c02974599faa5b915fe0fd564a5a49b4d9c07bfd`; sha256 local de `assets/chat.js`: `278224527337f30712d810d3909c7683061af5641f0372783d70054c8b4a4c2d`; campo frio Moto G15 NÃO PROVADO.
- **Sala `labs175` nesta publicação** Sala 7 ferramentas conferidas (TurboVec/SigDigger/F.R.I.D.A.Y/World Monitor/agent-orchestrator/Shan Shui/Jevbox/GeoLibre/BookOrbit/RAG-Anything/Girru/vault kepano/Paperless-ngx) + Sala 8 mapa de perguntas; rollback labs174 `55cc62de9d0004fcf2f008449d2398d9aa0de95e`; sha256 local de `assets/chat.js`: `fa63cadfb68b5a1c649b48519e434f30e855a6b61039cbe4cb1c173b8731f0bc`; campo frio Moto G15 NÃO PROVADO.
## Estado atual — 2026-12-19 America/Sao_Paulo (esta seção manda; abaixo é histórico)

- **Tradutor v1.1.332 nesta publicação** (rollback v1.1.331 `ffd9988e4bfd4b78f1ff65764ddb54794dd07165`): correção do ticket #130, modelos SambaNova alinhados à lista exata do relay e modelo salvo fora da lista migrando antes do fetch. Campo da correção NÃO PROVADO; ticket #130 aberto.
- **Sala `labs168` nesta publicação** PR Agent Grupo de jornalistas paquistaneses + revisão estilo CodeRabbit + auto-desenvolvimento controlado na página Swarm, OpenRouter chave própria/teto/Parar, demo sem chave, campo frio NÃO PROVADO. (rollback labs167 se publicada, senão labs166 `2d1211abae0d8109b67bf3451cfdb7b21e1c877a`): comparação com Ruflo oficial sem copiar código nem instalar daemon/MCP no aparelho; `planoCoordenacaoSwarm` deixa topologia hierárquica curta, teto, checkpoint por posição, memória compartilhada limitada, circuito anti-deriva e roteamento em três degraus visíveis antes de gastar, com consenso sem virar prova e decisão do Gustavo. Sala 3 de plano/cápsula do futuro PR Agent no computador da pessoa, sem API/chave/instalação nesta página. Testes `tests/ruflo-coordenacao-antideriva.test.mjs` e `tests/sala3-ruflo-pr-agent.test.mjs` vermelho→verde. Sala 3 também monta ligação GitHub segura (repo/branches/caminhos validados, links de PR e token fine-grained mínimo de 30 dias, token só no computador fora do sandbox, branch→teste→aprovação→PR sem main direto/merge automático); teste `tests/sala3-github-seguro.test.mjs` vermelho→verde e suíte inteira local verde. sha256 local de `assets/chat.js`: `06f8a4d77d0dc549ca9f670b7f936049cc5754b0b1fd83610c111bd9f4d0fa82`. Tickets ao vivo antes: 10 Sala (mais novo #10); nenhum fechado. Campo frio Moto G15 NÃO PROVADO. SWARM-36 conferida: UI pelo formador/substituta, fora pelo teto/faltante declarados, Sala 3/5 nos rodapés; teste `tests/google36-sala-formacao-sala3.test.mjs` verde. Sala 5 confere opções antes da chamada (modo/rota/teto/cache/substituta/restrito) e monta cápsula sem API/chave/gasto; teste `tests/sala5-chamada-opcoes.test.mjs` vermelho→verde.
- **Sala `labs165` nesta publicação** (rollback labs164 `a9cbb74b5a1f546abbfa11255b7dcd4bc4370def`): varredura de tickets 17/12, defeitos 1/5/6/8 — ticket conta só sessão atual/abertura (erro velho não acusa, números velhos só como sessão anterior), formação curta nomeada `formacao-incompleta`, sensores com etapa e último provedor/modelo reais (sem chave), 400/404 de modelo `modelo-invalido` bloqueia madame/modelo na sessão com substituta. sha256 local de `assets/chat.js`: `52f8a797ca62106346d9a3f1800d97202677628b2bcb5e299069a068bdb27d4b`. Aguardando decisão do Gustavo: dedup 30s, lembrar auth entre aberturas, fora lembrado por empresa sem impressão da chave. Tickets ao vivo antes: 10 Sala (mais novo #10); nenhum fechado. Campo frio Moto G15 NÃO PROVADO.
- **GitHub Actions:** os dois repositórios têm `.github/workflows/ci.yml` rodando em push/pull_request (`node ci-local.mjs`; Tradutor com `npm ci` antes). O conector GitHub desta sessão não expõe ferramenta de Actions, então execução/resultado da suíte no Actions segue **NÃO VERIFICADO** — workflow existir não prova suíte verde. Suíte inteira local rodada em 2026-12-16: ver resultado bruto publicado.
- **Campo Moto G15:** v1.1.331 testada pelo Gustavo em 2026-12-16 e falhou no ticket #130 (SambaNova modelo fora da lista do relay); correção publicada em v1.1.332/labs164, aguarda novo campo. Tickets Tradutor (mais novo #130, aberto) / 10 Sala (mais novo #10) / 0 carrodogolpe, nenhum fechado sem campo e palavra do Gustavo.
- Registros antigos abaixo (1.1.248, 1.1.300, labs137 etc.) são histórico e não descrevem o estado atual.

---
Versão: 1
Atualizado: 2026-12-12 America/Sao_Paulo (frente Sala labs143; fetch da versão publicada pendente)
Responsável pela decisão: Gustavo. Nenhuma IA manda parar o projeto.

Regra-mãe: **nenhuma resposta técnica cita versão sem apontar esta linha.**
"Pronto, verde e publicado" só com hash, saída de execução colada e versão
lida da URL pública. Versão local ≠ versão servida até o fetch provar.
Campo vazio = "sem campo", nunca "estável".
Canal estável decidido pelo Gustavo em 11/12/2026 15:58 -03 não preenche a coluna Campo.

## Estado (uma linha por frente)

| Frente | Local (versão + hash do arquivo de versão) | Publicada (versão lida por fetch da URL pública) | Campo (data, aparelho, resultado) |
|---|---|---|---|
| Sala de Agentes | `labs157` | **não lida por fetch de texto** em 2026-12-11 16:33 UTC: `https://gucras0.github.io/sala-de-agentes/chat.html` respondeu, mas a string de versão não aparece no texto extraído (ela vive no JS). Relato anterior de publicação: labs133 — relato, não fetch. | não — moto g15 pendente para labs157 |
| Tradutor | `1.1.192` — `assets/basico.js` sha256 `20d2b76a7964515988e4ea894a87b2a6df53ddd946f38008c70c338b7a3f873a` | **não lida por fetch de texto** em 2026-12-11 16:33 UTC: `https://gucras0.github.io/Tradutor-ccxp-pax-tokyogameshow-vibecods/` respondeu (com "Ledger opt-in" na tela), mas a string `1.1.x` não aparece no texto extraído. Relato anterior: 1.1.191 publicada / Pages servindo 1.1.185 em conferência anterior — relatos conflitantes, nenhum é fetch da versão. | não — moto g15 pendente para 1.1.192 estável |

## Como atualizar (nunca de memória)

1. **Local:** ler a constante no código (`CHAT_VERSION` em
   `sala/assets/chat.js`; `APP_VERSION` em `tradutor/assets/basico.js`) e
   rodar `sha256sum` nesse arquivo. Árvore local não é repositório git
   aqui — hash de commit só quando quem publica cola o hash real.
2. **Publicada:** fetch da URL pública e ler a versão **da resposta**.
   Se a string de versão não estiver no que o fetch devolve, escrever
   "não lida por fetch" com data/hora — nunca copiar a versão local.
   Para fechar esta lacuna: a versão precisa estar legível no HTML
   servido (rodapé estático atualizado a cada publicação, ou arquivo
   de versão servido), não só dentro do JS.
3. **Campo:** só com sessão real anotada (data, aparelho, tarefa,
   resultado). Sem sessão = "não". CI verde, mock, ensaio e consenso
   de IA não preenchem esta coluna.

## Frases proibidas sem esta linha conferida

- "está pronto, verde e publicado"
- "a versão servida é a local"
- "validado no Android" / "estável" com campo = não

## Lacuna aberta que este arquivo expõe

Hoje o fetch de texto **não consegue** ler a versão servida dos dois
sites. Enquanto isso não mudar, toda afirmação de versão publicada é
relato. Próxima mudança candidata (Gustavo decide): rodapé/arquivo de
versão estático servido, atualizado no mesmo ato de publicar, e teste
que reprova divergência entre constante local e esse arquivo.

## Atualização labs144 — 15/12/2026

- Local: `labs144` — `assets/chat.js` sha256 `52b5c425075c362154aa0a61be65969d92f1117aa01f7f0721cb7eddb5f83a3e` com Swarm Army por padrão, caixa única de chaves, SambaNova com relay e Nemotron NVIDIA separados, deletar longe no rodapé.
- Relay SambaNova: Worker isolado implantado e testado sem chave (origem certa responde ao preflight, origem errada recusa, método errado recusa). Resposta real da SambaNova com chave da pessoa: NÃO PROVADA até campo frio.
- Campo labs144: pendente no celular frio, sem limpar guardado/chaves. Qualidade/economia: NÃO MEDIDAS.

## Atualização labs146 — 15/12/2026

- Local: `labs146` — `assets/chat.js` sha256 `eaca7f1d7d93397d295c8730adc64ae3b07c6f4bff44c407334d0e13075ecf8f` com introdução da Muse convocando o grupo operativo antes da primeira chamada, sem gastar fichinha.
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs146: pendente no celular frio, sem limpar guardado/chaves. Qualidade/economia: NÃO MEDIDAS.

## Atualização labs148 — 15/12/2026

- Local: `labs148` — `assets/chat.js` sha256 `1aaebf63fba6714174929e54cb1e21372dac4ee8dee364ee7645f25fca450b3b` sem limite de 20 chamadas na última hora (Gustavo tirou; ele não pediu), até 2 minutos digitando por IA com relógio visível, scroll direto para a conversa ao iniciar sem prender quem rola para cima, interface pelo heatmap/logs com copiar log/pacote e Parar perto do polegar, BLOCO-CÁPSULA obrigatório por posição e fila NÃO LIDO compartilhada com placar de leitura.
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs148: pendente no celular frio, sem limpar guardado/chaves. Qualidade/economia: NÃO MEDIDAS.

## Atualização labs149 — 15/12/2026

- Local: `labs149` — `assets/chat.js` sha256 `60477436b0f908cdcf9bf3e46530f860ac4fe0bd93dff6e0d2619c99f4ab50a4` placar de leitura sincronizado com a cápsula (lista com hífen aceita, prova aprovada marca mula LIDO, TRUNCADO não vira NÃO LIDO), faltantes com motivo por posição, próximo pacote do log/placar sem repetir respondido, reforço por empresa guardado no aparelho reordenando a formação. Mock reproduzindo o pacote de campo labs148 das 12:39 (2 cápsulas Gemini, placar 0/6 → 2/6).
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs150: pendente no celular frio, sem limpar guardado/chaves. Qualidade/economia: NÃO MEDIDAS.

## Atualização labs150 — 15/12/2026

- Local: `labs150` — `assets/chat.js` sha256 `78e6689a4e538cabff06e825b54b90673a450bb665326afaa9c54f7c5855ce73` boot clássico ligando botões essenciais antes dos módulos, banner de erro com Recarregar sem apagar guardado/chaves, links do rodapé como âncoras simples. Gustavo relatou Sala não abrindo e botões/links mortos às 13:36; causa no aparelho NÃO PROVADA.
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs150: pendente no Moto G15, sem limpar guardado/chaves, sem cobrar teste quente. Qualidade/economia: NÃO MEDIDAS.

## Atualização labs151 — 15/12/2026

- Local: `labs152` — `assets/chat.js` sha256 `cf0bb67dc1003b3a81cd7e0cd6e80bedd206f39997924895a85fb6096765a24f` rotação do benchmark corrigida a partir do log labs150 das 16:44 UTC (6 chamadas, nenhuma cápsula): mesma substituta não é nomeada para duas posições, empresa fora por saldo/CORS/auth nunca é nomeada de novo, pulada sem gastar diz o motivo real (saldo não vira CORS), mesma chave não ocupa duas posições e alta demanda põe empresa+modelo em recuo de 90s com outra empresa assumindo ou espera com relógio. Log seguinte das 16:47 UTC (só duas Gemini, cinco vazias, empresas sumidas): quem está fora por saldo/CORS/auth aparece com empresa, contagem e motivo na confirmação, no log da sessão e na tela, formação curta diz onde colar na caixa única, nada apagado. Mock labs151 reproduzindo os dois logs, vermelho→verde.
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs151: pendente no Moto G15, sem limpar guardado/chaves, sem cobrar teste quente. Qualidade/economia: NÃO MEDIDAS.

## Atualização labs152 — 15/12/2026

- Local: `labs152` — `assets/chat.js` sha256 `cf0bb67dc1003b3a81cd7e0cd6e80bedd206f39997924895a85fb6096765a24f` corrigida a partir do log labs151 das 17:02 UTC (4 chamadas, nenhuma cápsula): retorno depois do recuo de alta demanda dentro do teto com relógio e Parar tudo, formação titular diversa entre empresas vivas com rotação por diversidade dita na confirmação, saldo/CORS lembrados entre sessões com prazo de 24h e reteste manual, DECISAO-GUSTAVO sempre em branco no log, falha longa com tempo decorrido e próximo passo, OpenAI padrão `gpt-6.2-astra` pago sem nível grátis fora da rotação grátis. Mock labs152 reproduzindo o log, vermelho→verde.
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs152: pendente no Moto G15, sem limpar guardado/chaves, sem cobrar teste quente. Qualidade/economia: NÃO MEDIDAS. Ticket #10 aberto.

## Atualização labs154 — 15/12/2026

- Local: `labs154` — `assets/chat.js` sha256 `fa11fc47f693ccee8bf15c623518554a0138bf31c4a76439c3e80a83660ed0d0` os dois modelos OpenAI visíveis e nomeados no campo Madame OpenAI: GPT-6.3 Astra `gpt-6.3-astra` padrão (US$ 8/US$ 40 por 1M) e GPT-6 Luna `gpt-6-luna` opção barata (US$ 0,10/US$ 0,50), IDs/preços da documentação oficial OpenAI conferidos em 15/12/2026; os dois sem nível grátis, saldo pago, fora da rotação grátis, aviso de modelo/preço/saldo na confirmação dentro do teto, sem apagar chave/guardado. Mock labs154 vermelho→verde.
- Publicada: conferir por fetch após o push; até lá, não copiar a versão local como servida.
- Campo labs154: pendente no Moto G15, sem limpar guardado/chaves, sem cobrar teste quente. Qualidade/economia: NÃO MEDIDAS. Ticket #10 aberto.

## Atualização labs157 — 15/12/2026

- Diagnóstico do ticket só acusa erro real do sistema; conversa normal com a palavra erro não vira ERR_CHAT_LOG. Mock vermelho→verde. Campo labs157 pendente no Moto G15. Tickets #1–#10 abertos.
