# Escritório de agentes — roadmap em 5 etapas

Registro de 10/12/2026. Origem: reel do @sudipchaudharynp (legenda lida pelo
conector; vídeo não assistido quadro a quadro) e resposta de IA externa
convidada (palavra final `FIM-ESCRITORIO`), que declarou ter lido só o texto
colado — não viu o reel, site, código da Sala, e não mediu aparelho. As
referências que ela citou vieram da memória dela e **não foram abertas nem
conferidas nesta rodada**: Anthropic, “Building effective agents” (2024);
ChatDev (Qian et al., 2023); MetaGPT (Hong et al., 2023); AutoGen
(Wu et al., 2023); CAMEL (Li et al., 2023); TheAgentCompany (Xu et al., 2024);
“Why Do Multi-Agent LLM Systems Fail?” (Cemri et al., 2025); Nygard,
*Release It!* (2007); Greshake et al. (2023) e OWASP Top 10 for LLM
Applications (2025) sobre injeção de comando; Generative Agents
(Park et al., 2023); Voyager (Wang et al., 2023). Conferir cada uma antes de
confiar ou citar como prova.

Nada disto existe ainda na Sala. É roadmap aberto, sem fingir funcionário
virtual como gente, sem venda (AGPL, decisão do Gustavo), sem anúncio, e sem
quebrar o Tradutor, que é projeto separado e foco atual.

## Papéis que fazem sentido aqui

Cada papel é uma instrução de texto, não uma pessoa. Começar com dois ou três.

- **Gerente:** só propõe o plano — quebra o pedido em tarefas pequenas, sugere
  quem faz cada uma e junta os resultados **com a prova anexada** (o texto que
  cada funcionário devolveu), sem resumir por cima sem mostrar a fonte. Não
  cria tarefa nem gasta sem aprovação da pessoa. Não “cobra prazo” sozinho:
  IA não tem relógio; quem cobra é a Sala, com contador de tempo.
- **Programador** e **revisor** (de preferência outra empresa, para não
  concordar por hábito).
- **Testador** (etapa 4) e **escriba**: anota quem fez o quê no registro.
- Marketing, vendas, finanças de empresa e suporte a cliente **não** fazem
  sentido para quem não vai vender nada — eram exemplos do reel. “Suporte”, se
  um dia entrar, vira ajudante de tutorial para quem chega com dúvida.

## As 5 etapas, nesta ordem

- [ ] **1. Freios primeiro:** teto de gasto da equipe inteira escolhido antes,
  estimativa mostrada antes de gastar, botão de parar tudo sempre visível
  (corta antes da próxima chamada) e registro de quem fez o quê. É o chão de
  tudo; testar com uma IA só, sem gerente, antes de qualquer equipe.
- [ ] **2. Programador + revisor, gerente só propondo:** a Sala mostra plano,
  estimativa e teto; a pessoa toca em aprovar. Tarefa nunca cria outra tarefa
  sem passar pela pessoa. Resultado sempre com prova conferível.
- [ ] **3. Disjuntor, anti-eco e filtro:** IA que falha duas vezes ou passa do
  preço combinado sai da rodada e a Sala avisa (circuit breaker); máximo de
  voltas por tarefa (começar com 3 — regra de bom senso, sem artigo provando
  que 3 é o número certo; o teste confirma ou corrige); tempo máximo por
  tarefa; duas respostas seguidas quase iguais param a rodada (anti-eco).
  Filtro de chave e dado restrito: a chave nunca entra no texto que a IA lê —
  só a Sala a usa ao chamar a API; cada funcionário vê só o recorte que a
  tarefa pede, recortado pela Sala, não pelo gerente; livro/dado marcado “só
  no aparelho” bloqueia IA externa com aviso; ticket e log público passam por
  filtro que apaga chave e dado marcado, com o texto exato mostrado antes de
  enviar. Texto vindo de fora é dado, nunca ordem (injeção de comando).
- [ ] **4. Testador e tela de equipe pronta:** cartões prontos (Dupla, Trio,
  Trio com revisor), a Sala diz quais chaves faltam, uma caixa de tarefa,
  estimativa e teto já preenchidos com valor baixo, uma tela só acompanhando
  quem faz, quanto gastou e o botão de parar. Avançado atrás de “mais”.
  Android primeiro, KISS, sem terminal, sem cinquenta opções na cara.
- [ ] **5. Vilarejo por último, como ilustração que se desliga:** bot é só
  desenho do estado da tarefa — parado = esperando, andando até a bancada =
  trabalhando, sinal vermelho = falhou ou disjuntor parou. Bot nunca decide
  nada. Rótulo claro: “personagem de IA, não é gente”. Não há estudo conhecido
  (na resposta consultada) provando que ver IAs andando melhora entender o
  trabalho; é hipótese e não pode pesar o celular nem vir antes dos freios.

## Prova honesta no celular — passa / reprova

Teste pequeno: uma tarefa real e pequena (ex.: achar e explicar um erro numa
função curta), dupla programador + revisor, teto bem baixo, no máximo 3
voltas. Testar também de propósito uma IA falhando (chave errada) para ver o
disjuntor agir. Quem mede tempo e gasto é a pessoa no aparelho, não a IA
convidada.

**Passa se:** estimativa apareceu antes e o gasto final ficou dentro do teto;
parou sozinho no limite de voltas; resultado trouxe prova conferível; a chave
não aparece em nenhum log nem ticket (procurar o texto da chave nos
registros); “parar tudo” cortou na hora, testado no meio da tarefa.

**Reprova na hora:** gastou sem estimativa; entrou em loop ou eco; disse que
fez e não fez; vazou chave ou dado restrito; não parou quando mandado;
gerente criou tarefa ou gastou sem aprovação.

Só marcar etapa como feita com chave real no Android do Gustavo, tarefa de
verdade entregue e gasto conferido.

## O que não fazer de jeito nenhum

- Gerente criando tarefa ou gastando sem aprovação da pessoa.
- Chave dentro do texto que a IA lê, em ticket ou em log público.
- Chamar funcionário de “pessoa”, “contratado” ou “vivo”, ou prometer que “a
  equipe resolve tudo” / substitui departamento / trabalha sem erro.
- Mandar livro ou dado restrito para fora do aparelho.
- Vilarejo antes dos freios; misturar código da Sala com o do Tradutor.

## O que ainda falta colar / conferir

Pedido da IA externa, ainda aberto:

1. Lista do que Tradutor e Sala compartilham. Parcial já conferido no código
   local em 10/12/2026: `assets/qualidade.js` e `assets/avaliacao.js` são
   idênticos nos dois repos (sha256 igual; o `ci-local.mjs` da Sala já barra
   divergência do `qualidade.js`); `app.js`, `app.css`, `musica.js` e
   `voxel.js` existem nos dois com conteúdo diferente. Falta confirmar se há
   compartilhamento fora de `assets/` antes de afirmar a lista completa.
2. Fluxo de chamada de API da Sala em texto, sem a chave.
3. Depois do teste no celular: o log, para conferir gasto, voltas e parada.
4. Conferir as referências citadas de memória (lista no topo) nas fontes
   oficiais/artigos antes de usá-las como prova.

## EN summary

Agent-office roadmap in 5 steps (2026-12-10), from an Instagram reel caption
and an external AI answer (`FIM-ESCRITORIO`) that read only the pasted text and
measured nothing; its citations are from memory and unverified here. Nothing
exists yet. Order: (1) spending cap, estimate, stop-all button and who-did-what
log, tested with one AI and no manager; (2) programmer + reviewer with the
manager only proposing and the person approving, results always with proof;
(3) circuit breaker, anti-echo, max rounds/time, key and restricted-data
filter (key never in the text an AI reads); (4) tester role and ready-made
team screen, Android-first KISS; (5) village last, as a switchable illustration
of task state, never deciding anything. Marketing/sales/finance/customer
support do not fit a no-sale AGPL project. Honest proof: one small real task on
Gustavo's Android, low cap, ≤3 rounds — fails instantly on spending without an
estimate, looping, claiming done without proof, leaking a key, or not stopping.
Still missing: full shared-modules list between Tradutor and Sala (partially
checked above), the Sala API-call flow in text without keys, the field-test
log, and verification of the cited references.
