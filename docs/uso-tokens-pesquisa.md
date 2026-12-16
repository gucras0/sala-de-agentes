# Para onde vão os tokens da pesquisa do Gustavo

Texto público em português simples. Estado em 14/12/2026: explicação preparada localmente para a documentação do projeto. Preparar não é publicar. Publicar pede o OK de Gustavo e a conferência do que foi publicado.

## Primeiro: token não é moeda

Neste projeto, **fichinha quer dizer token de provedor de IA**. Token é uma unidade de texto que o modelo lê ou escreve. Não é criptomoeda, não é aposta, não é prêmio e não promete ganho para ninguém.

Uma conversa consome tokens porque a IA precisa receber o pedido, o contexto, as regras e os trechos necessários, e depois escrever a resposta. Quanto mais contexto entra e quanto maior a resposta, maior tende a ser o consumo. O número exato depende do provedor e do modelo. Quando o provedor não devolve o uso, o registro correto é **NÃO MEDIDO**. Uso ausente nunca vira zero.

## A pergunta da pesquisa

A pesquisa pergunta se uma pessoa trabalhando só com um celular consegue construir software livre com ajuda de várias IAs sem perder o trabalho, sem gastar à toa e sem fingir que uma resposta bonita já é prova.

Os tokens são o custo de processamento dessa tentativa. Eles pagam leitura, proposta, revisão, ataque às ideias fracas, auditoria, documentação e correção. Eles **não compram verdade**. Uma resposta pode gastar muitos tokens e continuar errada. Por isso o projeto separa três coisas:

1. **A IA propõe.**
2. **Um validador determinístico, um teste ou uma prova observável confere.**
3. **Gustavo decide** o que fecha, o que publica e o que continua.

## Onde os tokens são usados

### 1. Pedidos de Gustavo

Cada pedido novo pode virar estudo, desenho, código local, resumo, documentação ou uma cápsula para outra IA. O pedido curto na tela muitas vezes carrega um contexto grande por trás: estado do projeto, defeitos conhecidos, regras de segurança, contador da fila e o que já foi tentado.

### 2. Trocas Swarm

No Swarm, a mesma tarefa passa por papéis diferentes: trabalhadora propõe; revisora separa fato, hipótese e invenção; adversária tenta derrubar; bibliotecária cobra fonte; integradora junta só o que sobreviveu. Isso gasta mais tokens do que uma resposta única. A hipótese da pesquisa é que esse gasto extra pode evitar erros caros depois. **Essa economia ainda é NÃO MEDIDA.** Não afirmamos que o Swarm já economiza.

### 3. Cápsulas para outra IA

Cada cápsula leva o contexto inteiro porque a conversa nova não pode depender de memória escondida. A cápsula carrega contador, estado provado, defeitos, lições, proibidos, tarefa única e formato de resposta. Repetir contexto gasta tokens, mas evita que a outra IA invente o estado ou repita trabalho já feito.

### 4. Processamento em paralelo

Quando as frentes são independentes, subagentes investigam em paralelo. Investigação pode ser paralela; estado não. Cada arquivo ou decisão tem um dono por rodada, e o agente principal sintetiza e audita. Paralelo sem independência só multiplica gasto e conflito. Ganho de tempo ou de tokens só pode ser declarado depois de medição comparável.

### 5. Auditoria e correção

Toda resposta externa é conferida. Erro vira lição numerada e teste de regressão local. Na troca seguinte, a lição é cobrada. Se o erro repete, a checagem fica mais forte. Parte dos tokens vai para esse ciclo de aprender a cada troca. Isso não significa treinar os pesos do modelo na conversa. Quem aprende, de forma verificável, é o projeto: regras, testes, roadmap, diário e Fix My Code.

### 6. Documentação e tradução final

Os pedidos de Gustavo e as trocas Swarm viram documentação para o público entender o método. Durante o desenvolvimento, a documentação fica principalmente em português e inglês. No ritual final, a tradução total entra para as línguas do projeto. Traduzir tudo também consumirá tokens e trabalho de revisão; esse custo futuro não deve ser escondido.

## O que os tokens não provam

Gastar tokens não prova qualidade, economia, funcionamento no celular, segurança completa nem aceitação por outra pessoa. Também não fecha G0, ticket ou cânone. Contagem de despacho, de busca na rede ou de chamada não é, sozinha, prova de cobrança. São contadores diferentes:

- **despacho**: tentativa enviada;
- **resposta**: retorno recebido;
- **usage**: uso devolvido pelo provedor, quando ele devolve;
- **cobrança**: fato financeiro, que precisa de evidência própria;
- **resultado aceito**: saída que passou na auditoria e na prova combinada.

Misturar esses contadores produz número bonito e falso. O projeto proíbe isso.

## Como o gasto é controlado

- Uma tarefa por cápsula, com contador visível da fila.
- Teto declarado antes de gastar; estourou, para. Sem renovação automática.
- Retomar só o faltante; parte confirmada não é refeita.
- Duplicado, truncado e ciência sem tarefa não avançam a fila.
- Dúvida vira SUSPEITA e interconsulta, nunca pronta.
- Cada pessoa usa a própria chave, no campo do site. Chave nunca vai para chat, cápsula ou documentação.
- Livro restrito ou pessoal nunca sai do aparelho.
- Sem venda e sem vantagem por apoio. Apoio não compra acesso extra.
- Publicação só com OK de Gustavo e conferência do publicado.

## Como prestar contas ao público

A prestação de contas honesta deve publicar somente dados agregados e seguros: data, tarefa, categoria de uso, provedor/modelo quando isso não expuser ninguém, chamadas, usage devolvido ou NÃO MEDIDO, resultado aceito ou rejeitado, lição gerada e próximo passo. Nunca chave, nome completo, texto de livro restrito, dado pessoal ou segredo.

A conta que interessa não é só “quantos tokens foram gastos”. É **quantos tokens foram gastos por resultado aceito**, comparando rodadas parecidas, com o mesmo critério de aceitação. Sem linha de base e sem denominador, qualquer economia anunciada é chute.

## O que ainda não sabemos

Não sabemos ainda se o Swarm reduz o custo total por resultado aceito. Não sabemos o custo completo de todas as trocas, porque nem todo provedor devolve usage e nem toda conversa externa é medida. Não sabemos se o método funciona para uma pessoa desconhecida sem ajuda. Essas perguntas continuam abertas e são parte da pesquisa.

## Referências e nível de leitura

- Shannon, C. E. (1948), teoria matemática da comunicação. NÃO LIDO nesta rodada; entra como referência de fundo sobre informação, sem link inventado.
- Dung, P. M. (1995), argumentação abstrata. NÃO LIDO nesta rodada; referência de fundo para divergência sem votação.
- Sennrich, R.; Haddow, B.; Birch, A. (2016), segmentação em subpalavras. NÃO LIDO nesta rodada; referência de fundo sobre tokenização.

Documento vivo: atualizar a cada troca quando houver medição nova, erro novo ou decisão de Gustavo. Sem medição nova, não inventar número novo.
