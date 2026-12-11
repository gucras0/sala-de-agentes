# Revisão bibliográfica — fichinha, token e o que falta pra ficar online de verdade

Data: 11/12/2026. Escopo fechado por Gustavo: site perfeito, só economizar as fichinhas do usuário; sem redesign, sem cloud novo, sem venda/Pix, AGPL distribuir e parar. Usuário paga a própria chave/projeto; nunca chave pública/compartilhada.

## Palavras e visão de Gustavo (registrado como visão dele, não fato técnico)

> "eu fui até o final e eu quero que isso fique tudo na revisão bibliográfica e nesse diário de desenvolvimento que eu fui até o final pra dar um jeito de cada fichinha valia um tempo de ativador e cada token valia uma vida inteira de uma pessoa processando todas as informações como se aquilo ali fosse só um código do jogo Real Lifes." (Gustavo, 11/12/2026 10:32 -03)

Leitura registrada: para Gustavo, fichinha e token não são número frio; são tempo de vida de uma pessoa processando informação. Isso é a visão que guia o cuidado de não gastar à toa. Não é afirmação técnica sobre ativador, token ou vida, e não vira promessa na tela.

## O que a literatura e as fontes oficiais sustentam

- Cota que acabou em campo é requisição/dia por projeto (Gemini 500/dia no modelo usado), não token. Só menos chamadas garante economia nessa cota; cache/compressão economizam token/preço.
- Debate multiagente pode melhorar resposta e também custar mais e ecoar: Du et al. (2023); Smit et al. (2023/2024) mostram debate nem sempre vence custo/tempo/qualidade. Consenso não é prova.
- Batch prompting (Cheng, Kasai & Yu, 2023) e debate esparso (Li et al., 2024) reduzem custo nas tarefas testadas; na Sala, batch de rodada reduz requisição por construção, mas voz própria/qualidade seguem hipótese até medição.
- Cascata/roteamento (FrugalGPT, Chen et al. 2023; Trust or Escalate, Jung et al., ICLR 2025) economiza custo de modelo/juiz; pode somar requisições. Porteiro local de novidade gasta zero chamada.
- LLMLingua (Jiang et al., 2023) comprime prompt/token; não reduz necessariamente requisição.
- Gymnasium (Towers et al., 2024) reset/step, ChatArena message pool/visibilidade e GovSim (NeurIPS 2024) inspiram laboratório com mock: medir requisição tentada por debate útil sem gastar cota real. Mock prova comportamento do código, não qualidade nem cota do provedor.
- Projetos IRC/arena citados (Parley, Pantalk, Zchat, AgentChat, Muaddib, Smalltalk-channel, ChatArena, orq-arena) são majoritariamente servidor/Python/Go; aproveita-se ideia clean-room (breaker de janela, preflight com trava por bolso, transporte≠orquestração), sem copiar código sem licença.
- Modelo local no navegador (conceito Pocket Arena/WebLLM) troca fichinha de API por download/memória/bateria; no moto g15 é hipótese até spike binário com leitura cega.
- Chave no navegador é risco real (extensão, script, cópia falsa do site). Resposta no escopo: aviso explícito na tela, apagar fácil sem cópia nos registros do site, revogar no provedor se já saiu do aparelho. Sem proxy/cloud novo.

## Estado relatado

Sala labs108 publicada (cap por bolso) e labs109 relatada em seguida (apagar chaves + aviso honesto); prova de campo pendente. Tradutor 1.1.174 relatado publicado. CI local verde não é validação Android.

## O que falta pros dois ficarem online de verdade

### Sala de Agentes
1. Abrir o link de sempre no moto g15 e ver a versão atual (labs108/labs109), sem cache velho.
2. Pessoa de fora usar sem ajuda: abrir, pôr chave grátis, abrir conversa, entender teto/Parar, voltar ou não. Qualitativo antes de declarar produto provado.
3. Medição 3 e 3: mesmo assunto/ZIP/madames/modelo, 3 debates 2/6 × 3 debates 1/4, só chamadas >0, útil × desperdício (cota/erro/formato/vazio/retomada), tokens reais/cache, porteiro de qualidade e leitura humana. n=3 é mínimo prático, não prova estatística forte.
4. Chave: aviso na tela conferido em campo e apagar conferido sem cópia em log/benchmark/reprise/sessão.
5. Batch × normal 3×, reprise 5 min com contador 0 e selo gravada, russo/guarani/árabe sem português vazando.

### Tradutor
1. PDF aleatório qualquer da internet, público e sem restrição, no moto g15: subir → ler texto/scan → traduzir → baixar PDF bom selecionável, sem aba morta.
2. Sidebar 2D20 p.5–6: uma caixa só, sem marcador, sem cabeçalho colado, símbolo legível.
3. Chave automática reconhecendo empresa sem escolher nada; SambaNova/CORS não parar o livro com outra empresa viva.
4. Scanner timeout: página travada marca falha honesta em até 60s e segue; Parar no meio do scan solta na hora.
5. Ticket de estranho e pessoa de fora usando sem ajuda; tickets abertos seguem sem fechar sem prova de campo.

- Nome dado por Gustavo (11/12/2026 10:34 -03): **negotiation gym** — nome dele para o laboratório/roda de negociação das madames. Registro como nome interno/visão dele; não afirma produto externo nem reutilização de código de terceiros.

## Literatura MAD/NegotiationGym auditada (11/12/2026)
- Fato: Motger et al. (2026), Multi-Agent Debate Strategies, arXiv:2607.26212 — 141 estudos, taxonomia participantes/interação/acordo; padrão estreito estático/totalmente conectado/troca literal/memória curta/votação; especificação executável e benchmarking consciente de custo como trabalho futuro. Planner puro da Sala é desenho nessa direção, não prova de qualidade.
- Fato: Mangla et al. (2025), NegotiationGym, arXiv:2510.04368 — simulação multiagente negociação/cooperação, utilidade por agente, auto-otimização por rodadas. Gustavo chamou o laboratório da Sala de Negotiation Gym; nome registrado como dele, sem confundir com o projeto externo.
- Fato: Park et al. (2026), TeamGym, arXiv:2610.37571 — distribuir informação pivotal baixa sucesso 22,9 p.p. vs um modelo com tudo; recuperar da fonte baixa mais 19,9 p.p. Daí baseline mock única todo contexto × debate distribuído mesmo orçamento.
- Fato: Kaesberg et al. (ACL Findings 2025), Voting or Consensus? — votação +13,2% raciocínio, consenso +2,8% conhecimento vs outros protocolos; mais rodadas antes de votar reduz desempenho nas tarefas testadas. Não força consenso na Sala.
- Fato: Chen, Zaharia & Zou, FrugalGPT (arXiv:2305.05176; TMLR 2024) — cascata até 98% menos custo nas tarefas testadas. Custo de modelo, não garantia de menos requisições; escalada pode somar chamada.
- Preprint/não confirmado como fato fechado: cache-aware client-side 2026, até 60% custo cobrado em simulação do autor (DOI Zenodo citado); cache economiza token/preço, não cota de requisição. CostGuard IEEE 2026 33–82%/zero violação não localizado em fonte primária na busca; fica fora até fonte.
- Implementado labs110 só mock baseline coordenação. Sem cascata/cache scheduler real sem medição.
- IBM watsonx Orchestrate/governance (páginas oficiais consultadas 11/12/2026): control plane, policy enforcement, guardrails, controle de custo e auditoria de agentes. Não prova contrato prioridade/confiança da Sala; esse é desenho local testado só em mock labs111, sem ligar real sem leitura humana/medição.
