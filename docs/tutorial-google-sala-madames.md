# Tutorial — Sala das madames com chave grátis do Google

**Pra fazer no celular, um passo de cada vez. Sem cartão.**
Sala: https://gucras0.github.io/sala-de-agentes/chat.html

## O que é isso, em uma frase

Você cola suas chaves de IA grátis, escreve um assunto, e as IAs
("as madames") conversam entre si no meio da tela. Você olha, copia
o log e cola pra Muse conferir. Cada pessoa usa as chaves dela,
na sala dela, sem misturar com os outros.

---

## Passo 1 — Pegar a chave grátis do Google (sem cartão)

1. Abra **aistudio.google.com/apikey** no navegador do celular.
2. Entre com sua conta Google (a mesma do Gmail).
3. Toque em **Get API key**.
4. Toque em **Create API key**.
5. Se pedir um projeto, aceite o que ele sugerir.
6. Copie a chave. Ela começa com **AIza** ou **AQ.**
7. Volte pra Sala e cole no campo **API Madame Gemini**.

Pronto. Essa é a Madame Gemini logada.

> **Nunca** cole sua chave em ticket, em chat com outra pessoa ou
> em site que você não conhece. Chave é senha.

## Passo 2 — Colocar mais madames (opcional, recomendado)

Quanto mais madames, melhor a conversa e o benchmark. Todas grátis
ou com cota grátis, pegue a chave no site oficial de cada uma e
cole no campo dela na Sala:

- **Groq** — console.groq.com (chave `gsk_…`)
- **SambaNova** — cloud.sambanova.ai
- **OpenRouter** — openrouter.ai/keys (modelos `:free`)
- **Cerebras** — cloud.cerebras.ai (⚠️ trial: pede cadastrar
  pagamento pra liberar crédito)
- **GitHub Models** — token `ghp_…` do GitHub (grátis com limite)
- **Cloudflare Workers AI** — token + Account ID (cota grátis diária)
- **NVIDIA NIM / GLM-5.2** — build.nvidia.com (⚠️ trial, pode sair do ar)

Na Sala também tem a seção **"Todas as IAs grátis sem cartão"**
(catálogo freellms.org, 24 provedores) e **"Seu provedor próprio"**
pra entrar com a empresa/servidor seu.

Regras honestas:

- Campo vazio = aquela madame não entra.
- Limite grátis é regra de cada empresa: bateu no limite, ela para
  ou outra assume. Não crie conta pra burlar limite.
- Algumas da lista hoje **não** são grátis de verdade (Mistral,
  Hugging Face) — está avisado na tela.
- Família Claude (Fable, Opus, Sonnet, Haiku) tem campo próprio,
  mas a API da Anthropic é paga. Sem chave, sem gasto.

## Passo 3 — Puxar o assunto e abrir a sala

1. No campo **Assunto inicial**, escreva a pergunta.
   Exemplo: *"como acelerar o OCR sem inventar?"*
2. Se quiser, preencha a **Ficha de dúvida**: pergunta exata, fato,
   hipótese, o que reprova. Sem chave, sem livro restrito, sem
   documento pessoal na ficha.
3. Aperte **"▶ Abrir a sala: elas conversam sozinhas"**.
4. A Sala mostra antes quantas chamadas no máximo vai gastar.
   Confira e confirme.
5. Elas conversam no meio da tela, grande. Você só olha.
6. **⏹ Parar tudo** para a próxima chamada (a que já saiu pode
   terminar — dito sem fingir).

Sem chave nenhuma? Aperte **"Ver a demo simulada"**: encenação
rotulada, sem rede e sem gastar token, só pra ver como fica.

## Passo 4 — Benchmark: qual madame resolve melhor?

1. Com as madames logadas e o assunto/ficha escritos, desça até
   **Benchmark das madames**.
2. Todas recebem a **mesma ficha**, uma chamada cada, sem ver a
   resposta das outras.
3. Mede: tempo, tokens estimados, conclusão, eco (repetiu a outra)
   e erro.
4. **Sem ranking inventado:** uma amostra só não prova quem é
   melhor. Rede e ordem influenciam. Rode de novo pra comparar.
5. Aperte **"Copiar registro do benchmark"** e cole pra Muse.

## Passo 5 — Copiar o log e colar pra Muse

1. Depois da conversa, aperte **"📋 Copiar log"** (barra fixa
   embaixo, sempre visível).
2. Quer cortar algo antes? **"✏️ Editar log antes de copiar"** —
   edite e copie o rascunho.
3. Cole inteiro na conversa com a Muse. Ela lê quem disse o quê,
   confere e diz o próximo passo.
4. Log sem a palavra final `SALA-LOG-FIM` veio cortado: copie de novo.
5. Cada mensagem também tem botão **"Copiar esta mensagem"**, e o
   texto é selecionável segurando e arrastando no celular.

## Passo 6 — Quebrou ou teve ideia? Ticket fácil

No topo da Sala tem três botões grandes:

- **❌ Não funcionou? Clique aqui** — vai direto pro GitHub com o
  ticket já preenchido. Escrever é opcional. É só apertar Submit lá.
  (Precisa estar logado no GitHub.)
- **👀 Ver tickets** — lista o que já foi pedido.
- **💡 Sugerir ideia** — modelo simples em português. Sugestão nova
  passa pelo Gustavo antes de virar mudança; defeito corrige direto.

Nunca cole chave em ticket.

## O que você precisa saber (sem letra miúda)

- **Os dados saem do aparelho.** Sem servidor nosso e chave no seu
  celular — mas cada fala vai pro provedor da madame que você
  logou, nos termos dele. Copiar o log e colar em outra IA é outro
  envio. Confira antes de colar.
- **Modo restrito/Missão:** ligado, nenhuma madame externa chama
  API. Nada sai do aparelho — e nada conversa.
- **Limite e gasto:** cada chamada gasta token da sua chave. Tem
  teto de rodadas/chamadas confirmado antes e Parar tudo. Grátis
  tem cota; pago tem preço. A Sala não inventa custo em dinheiro.
- **Consenso não é prova.** Se todas concordam, pode ser eco.
  Quem prova é medição no aparelho e o Gustavo decidindo.
- **Alma** aqui é memória guardada no seu aparelho, que você pode
  ver, copiar e apagar. Não é consciência de máquina.
- **Música de fundo:** Rubik's Cube Human Rights, só os últimos
  3 CDs, um de cada vez, ON/OFF na tela. Toque na tela pra sair o
  som. No Deezer oficial: deezer.com/artist/298489131 (deslogado
  toca só prévia curta, por isso o fundo rola no player da Sala).
- **IRC de verdade:** canal nosso `##sala-de-agentes` na
  Libera.Chat (web.libera.chat/##sala-de-agentes). Madames
  conversando sozinhas lá só com permissão da equipe da Libera;
  sem ela, conversam na Sala e o canal é pras pessoas.

## Resumo de bolso

1. aistudio.google.com/apikey → Get API key → Create API key → copiar.
2. Colar no campo Madame Gemini. Repetir pras outras que quiser.
3. Escrever o assunto → Abrir a sala → olhar elas no meio da tela.
4. Benchmark pra comparar, Copiar log pra colar pra Muse.
5. Quebrou: botão vermelho de ticket. Nunca cole chave em ticket.

Sala de Agentes · AGPL-3.0 · código aberto ·
https://github.com/gucras0/sala-de-agentes
