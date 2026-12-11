# Plugin de diagnóstico da Sala — ticket enriquecido (local, aguardando publicação)

Pedido do Gustavo (11/12/2026, 03:30): *"data mining melhor nesse
ticket, com mais informação, pra gente saber o que tá acontecendo
com todo o software"* + *"plugin que tira mais informação/
diagnóstico, tipo o outro que parecia ter mais"*.

**Estado: implementado localmente, NÃO publicado.** O teste da
chave falsa labs76 está em andamento no moto g15 e deploy durante
o teste contaminaria a medição (congelar a janela). Publicar só
depois do teste terminar, conferindo antes os tickets abertos da
Sala. Android não validado.

## O que o ticket levava antes (conferido no código)

`assets/chat.js`, `salaDiagLine` + `ticketBody`:

- `DIAG: v=labs76|dev=and-chr|site=sala|logs=<n>|code=<ERR_CHAT_LOG|ERR_USER_REPORT|NO_PROOF>`
- versão da página, tipo de aparelho derivado do user-agent (o UA
  inteiro nunca sai), número de mensagens do log, código genérico.
- integridade SHA-256 truncada; não-gravar = sem diagnóstico.
- faltava: etapa onde parou, tipo de erro de verdade
  (auth/429/CORS), contagens de chamadas/rodadas/teto, madames por
  provedor, versão dos módulos, faixas de tela/memória/tempo,
  idioma, modo restrito, benchmark opt-in.

## Desenho: módulo próprio, whitelist fechada

`assets/diagnostico.js` — código nosso, local, **sem script de
terceiro na página que lê chave** (risco já registrado: script de
terceiro lê o que a página lê). Entra objeto solto da página, sai
só a whitelist; qualquer campo fora da lista é descartado na
coleta, antes de ticket ou benchmark.

Vai no ticket (só com clique da pessoa, nunca automático):

| Campo | Forma | Nunca |
|---|---|---|
| versão da página e dos módulos | `labsNN` | — |
| etapa / parada | enum fechado | texto da sessão |
| erro classificado | `auth`, `rate-429`, `rede-cors`, `timeout`, `servidor-5xx`, `eco`, `teto`, `parado-pessoa`, `sem-erro`, `desconhecido` | corpo/mensagem da resposta do provedor |
| contagens | mensagens, rodadas, chamadas/planejadas, teto, madames | conversa, assunto, ficha |
| madames por provedor | ID conhecido contado (`gemini=1`); nome digitado vira `custom`/`outro` | nome digitado, chave |
| duração da sessão | faixa (`ate-10s` … `5min-mais`) | horário exato |
| tela / memória | faixa (`pequena/media/grande`, `ate-2gb/4gb/6-8gb/mais-8gb/desconhecida`) | resolução exata, modelo do aparelho |
| navegador / sistema | família (`chrome`, `android`…) | user-agent inteiro |
| idioma da interface | código curto ou `outro` | — |
| modo restrito / benchmark opt-in | ligado/desligado | — |

Formato: seção humana curta + linha de máquina `DIAGX: v=…|etapa=…`
minerável, depois do `DIAG:` simples de antes (compatibilidade).
Integridade cobre o corpo inteiro, como antes.

Interruptor na tela (rodapé, ao lado do não-gravar): **plugin de
diagnóstico ligado por padrão, desligável**, escolha guardada no
aparelho. Desligado = ticket volta ao DIAG simples. **Não-gravar
manda acima de tudo**: ligado, diagnóstico nenhum vai.

## Heatmap de zonas de clique (03:32, no mínimo)

Pedido do Gustavo: *"no mínimo adicionar heat map ao diagnóstico
do ticket"*. Regra dele continua: **nada de heatmap/detalhe
técnico mostrado na tela** — é DIAG por trás, invisível pra pessoa.

- Grade **grossa 3×3** da tela (topo/meio/baixo ×
  esquerda/centro/direita), só **contagem por zona**, em memória
  da sessão (nada guardado entre visitas, nada em localStorage).
- Sem conteúdo, sem elemento clicado, sem coordenada fina:
  clique em campo de chave/texto/select/editável **nem entra** na
  contagem.
- Só sai do aparelho se a pessoa clicar no ticket (grade no
  `DIAGX:` como `heat=baixo-centro=4,…`) ou ligar o benchmark
  opt-in (aí vai **só a zona mais clicada**, enum, nunca a grade).
- Não-gravar, plugin desligado ou DNT/GPC: coleta para e o já
  contado zera na hora.
- Sem script de terceiro, como o resto do plugin.

## Benchmark agregado opt-in

O recorte do plugin pro benchmark é ainda mais fechado: etapa,
erro, faixa de tela, faixa de memória — sem navegador/SO (o
benchmark nunca tocou em user-agent e continua sem tocar). Só é
coletado com o opt-in já ligado; DNT/GPC continuam mandando.
**Honesto:** o Worker de estatísticas atual descarta campo novo na
saneação dele, então contador dessas faixas só existe depois que o
esquema do Worker aceitar, em rodada própria pós-teste. O cliente
já manda o recorte validado; hoje ele é descartado no servidor,
sem quebrar o evento.

## Comparação com ferramentas conhecidas (só ideia, nada importado)

- **Sentry** (relato de erro): ideia emprestada = release +
  environment + breadcrumbs fechados. Não importado: SDK de
  terceiro na página da chave, conta/servidor externo, stack
  trace com texto livre.
- **OpenTelemetry**: ideia = atributos fechados e nomeados.
  Não importado: instrumentação pesada pro moto g15 4GB.
- **Plausible** (agregado): ideia = contador sem pessoa, sem
  cookie/fingerprint. É o desenho que o benchmark opt-in já segue.
- **PostHog** (autocapture/replay): **recusado** — capturar clique
  e texto da tela é vigilância do que a pessoa digitou; aqui
  campo livre nunca entra.
- **Template de bug do GitHub**: ideia = seções fixas no corpo.
  O ticket já tinha; agora a seção de diagnóstico é preenchida
  pela máquina, escrever continua opcional.

## Limites firmes (não mudam com o plugin)

Ticket só com clique da pessoa, nunca automático por usuário.
Sem chave, sem conversa/assunto, sem nome, sem IP, sem
fingerprint, sem documento. Campo livre da pessoa continua
opcional e nunca exigido (hoje nem campo há: um toque).
Agregado opt-in continua separado do ticket.

## Testes

`tests/chat-diagnostico-plugin.test.mjs`: whitelist descarta texto
livre/chave/nome, classificação de erro fechada, ticket
enriquecido sem vazamento e com integridade, desligado volta ao
simples, não-gravar acima do plugin, recorte do benchmark válido
e campo estranho derrubando o recorte, interruptor visível, sem
rastreador de terceiro no HTML. Achado do teste: `gemini:1`
colidia com o saneamento `empresa:CHAVE` e comeria a linha —
formato final é `gemini=1`.
