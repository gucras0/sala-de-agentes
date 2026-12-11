# Deutsche Telekom / T-Systems AIFS na Sala — labs75 (11/12/2026)

Pedido do Gustavo (02:41): adicionar as coisas da Deutsche Telekom na
Sala, algo de nível congresso — **sem inventar parceria**. Este documento
é o registro honesto do que entrou, do que a fonte oficial sustenta e do
que continua não provado.

## O que é (fato, fonte oficial conferida em 11/12/2026)

- **AIFS — AI Foundation Services**, da T-Systems (Deutsche Telekom):
  plataforma empresarial de IA "soberana" europeia. Fonte:
  <https://ai.t-systems.net/en>
- **LLM Serving**: um endpoint **OpenAI-compatível** pra 30+ modelos —
  modelos abertos hospedados pela Telekom na Alemanha (T-Cloud) e modelos
  de fronteira de terceiros (OpenAI/Anthropic/Google/Mistral) em regiões
  da UE. Trocar de modelo = trocar uma string. Fonte:
  <https://ai-data.telekom.com/en/solutions/platform/llm-serving-hub>
- Endpoint oficial do exemplo: base
  `https://llm-server.llmhub.t-systems.net/v2`, modelo de exemplo
  `gpt-oss-120b`. A Sala chama `.../v2/chat/completions`.
- **Trial oficial**: 5 milhões de tokens, 3 meses, sem cartão.
- **Depois do trial é pago empresarial**: self-service a partir de
  € 1.000/mês ou contrato Enterprise. Não é nível grátis permanente.
- Infraestrutura declarada: T-Cloud public, BSI C5 Type 2, ISO 27001,
  GDPR com DPA e contraparte contratual alemã; localização e regime de
  dados publicados por modelo. Modelo operado pela Telekom processa na
  Alemanha; modelo de terceiro segue os termos/região do terceiro
  (a família Gemini, por exemplo, é declarada mundial na página do AIFS).
- **Magenta AI** (aplicativo/assistente de consumidor, Frag Magenta,
  T Phone) é outro produto: não tem API pública pra Sala logar. Quem
  entra aqui é o AIFS/LLM Serving, não a Magenta AI.

## O que entrou na Sala (labs75)

- Campo próprio **"Madame Telekom"** nos Campos das APIs, apelido
  editável, modelo `gpt-oss-120b` (o do exemplo oficial, hospedado pela
  Telekom na Alemanha), entra na conversa, no benchmark e no log como
  qualquer madame. Campo vazio não entra; nunca é padrão.
- Prefixos aceitos no campo de outras chaves: `telekom:CHAVE`,
  `tsystems:CHAVE`, `aifs:CHAVE` (o prefixo é tirado antes de enviar).
- Chave colada no campo dela entra como Telekom mesmo se o formato
  parecer de outra empresa (campo conhecido manda sobre o chute de
  formato; prefixo explícito continua mandando sobre o campo).
- Aviso na tela, sem maquiagem: trial com prazo, preço empresarial
  depois, fronteira de dados por modelo, CORS do navegador **não
  provado**, sem chave pública, sem parceria nem endosso, não usar com
  livro restrito nem documento pessoal.
- Textos novos nos 37 dicionários (pt/en/de/es/fr/gn traduzidos; nas
  demais línguas por enquanto em inglês — dito, não fingido).

## Fronteira de dados (o ponto de congresso)

| Escolha de modelo | Pra onde a fala vai (declarado) | Uso na Sala |
|---|---|---|
| Hospedado pela Telekom (ex.: `gpt-oss-120b`) | Alemanha, T-Cloud; página oficial diz não armazenar, não treinar | É o padrão do campo |
| Fronteira de terceiro via AIFS | Região/termos do terceiro (UE ou mundial, por modelo) | Só se a pessoa trocar o ID sabendo disso |
| Livro restrito / documento pessoal | Não sai do aparelho | Modo restrito/Missão bloqueia; campo avisa |

A tese honesta: a Sala já era "suas chaves, sua sala, sem servidor
nosso". A Telekom acrescenta a opção **soberana europeia** ao elenco —
uma madame cuja fala pode ficar na Alemanha, com contrato e auditoria
declarados — sem a Sala virar revendedora, parceira ou endossada por
ninguém. Quem decide é a pessoa; quem prova é a medição.

## Como testar (quando o Gustavo quiser, sem empurrar)

1. Abrir a fonte oficial e pedir o trial (5M tokens/3 meses, sem cartão).
2. Gerar a chave no portal self-service deles.
3. Colar no campo Madame Telekom (ou `telekom:CHAVE` nas outras chaves).
4. Assunto curto, teto baixo, abrir a sala e olhar: respondeu ou o
   navegador bloqueou (CORS)? O log copiado diz o que aconteceu.
5. Benchmark mesma ficha contra as outras madames, sem ranking de
   1 amostra. Resultado vira ticket/registro, não propaganda.

## O que NÃO foi provado / não prometemos

- CORS do endpoint no navegador (moto g15 ou qualquer um): não provado.
- Chamada real com chave: depende da conta/trial da pessoa.
- Latência, limite de pedidos e qualidade do `gpt-oss-120b` na Sala:
  sem medição, sem número.
- Parceria, endosso, selo ou relação comercial com Deutsche Telekom,
  T-Systems ou Magenta: **não existe**; é integração pela API pública
  documentada, com a chave da pessoa, igual às outras madames.
- Android/moto g15: não validado sem campo do Gustavo.
