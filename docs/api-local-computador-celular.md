# API local no computador ou no celular — Sala de Agentes

Guia simples, conferido em 11/12/2026. A ideia: rodar um modelo
pequeno no seu aparelho e plugar na Sala como **Seu provedor
próprio**. Não gasta fichinha de empresa nenhuma. Gasta seu
computador/celular, sua bateria e seu tempo.

> Segurança primeiro: **nunca abra a porta pra internet** (nada de
> redirecionar porta no roteador, nada de túnel público sem senha).
> Servidor local sem senha só em rede que você controla. Se sair do
> aparelho, ligue autenticação quando o programa tiver.

## O que preencher na Sala

Em **🏢 Seu provedor próprio**:

- Nome: `Ollama local` ou `LM Studio local`
- Apelido: `Madame Local`
- Base URL: conforme o caso abaixo
- Modelo: ID exato que o programa mostra
- Sua chave: local sem autenticação aceita chave fictícia —
  `ollama` no Ollama, `lm-studio` no LM Studio. Não é senha de
  verdade; é só porque o campo pede uma. Se você ligou
  autenticação, cole o token que o programa gerou.

Teste sempre com **teto 1** primeiro: uma chamada, assunto curto.
Funcionou, aí sobe o teto.

Chave fictícia curta (`ollama`, `lm-studio`) normalmente aparece
como ela mesma no log/reprise saneados — o saneador mascara
padrão de chave de verdade e token longo. Se você ligou
autenticação e o token aparecer como `[chave apagada]` no log ou
na reprise, é esperado: é o saneador protegendo o token, não
erro da conversa.

## Caso 1 — Sala e modelo no mesmo computador

### Ollama

1. Instale do site oficial e baixe um modelo pequeno, por exemplo:
   `ollama pull llama3.2:3b` (troque pelo modelo que couber).
2. Deixe o Ollama rodando.
3. Na Sala: Base URL `http://localhost:11434/v1`, modelo
   `llama3.2:3b`, chave `ollama`.
4. Se der erro de CORS: o Ollama só aceita origens locais por
   padrão. Libere só a Sala e reinicie o Ollama:
   - Linux/macOS: `OLLAMA_ORIGINS=https://gucras0.github.io ollama serve`
   - Windows: crie a variável de usuário `OLLAMA_ORIGINS` com
     `https://gucras0.github.io`, feche e reabra o Ollama.
   Não use `*` se puder evitar: qualquer site poderia chamar seu
   modelo local.

### LM Studio

1. Baixe um modelo pequeno e carregue ele.
2. Aba **Developer** → ligue o servidor (porta 1234).
3. Em **Server Settings**, ligue **Enable CORS**.
4. Na Sala: Base URL `http://localhost:1234/v1`, modelo = ID que o
   LM Studio mostra, chave `lm-studio`.

`localhost` é o próprio aparelho: a página https da Sala pode
chamar `http://localhost` porque o navegador trata localhost como
confiável. O Chrome pode pedir permissão de rede local — aceite
só pra Sala.

## Caso 2 — Modelo no computador, Sala no celular (mesmo Wi-Fi)

Aqui o celular chama o computador pelo IP da rede local, por
exemplo `http://192.168.0.10:11434/v1`. Três coisas precisam
estar certas:

1. **Servidor ouvindo na rede**, não só em localhost:
   - Ollama: `OLLAMA_HOST=0.0.0.0:11434` e
     `OLLAMA_ORIGINS=https://gucras0.github.io`, depois reinicie.
   - LM Studio: ligue **Serve on Local Network**, **Enable CORS**
     e **Require Authentication** (crie o token e cole na Sala).
2. **Firewall do computador** liberando a porta (11434 ou 1234)
   só na rede privada/doméstica. Se o Windows perguntar, permita
   só em rede privada.
3. **IP certo do computador**: Windows `ipconfig`, macOS/Linux
   `ifconfig` ou `ip addr`. Use o `192.168.x.x` (ou `10.x.x.x`).

Na Sala do celular: Base URL `http://192.168.0.10:11434/v1`
(troque pelo seu IP), modelo exato, chave fictícia ou token.

Avisos honestos:

- A Sala aceita `http` só em localhost e IP privado
  (`192.168.*`, `10.*`, `172.16–31.*`). Endereço público continua
  exigindo `https`.
- O Chrome pode pedir permissão de **rede local** e, dependendo
  do navegador/versão, ainda bloquear página https chamando http
  na rede (conteúdo misto). Se bloquear: use a Sala no computador
  (localhost), ou ponha https no servidor local com proxy e
  certificado válido. Não desligue a segurança do navegador —
  inclusive a proteção de rede privada do Chrome
  (`chrome://flags/#block-insecure-private-network-requests`) é
  proteção, não obstáculo pra remover; o caminho é localhost ou
  https válido, nunca flag desligada.
- Quem está no mesmo Wi-Fi pode tentar usar seu modelo. Por isso:
  autenticação ligada quando houver, firewall só rede privada,
  desligar o servidor quando acabar. Ollama local não tem senha
  própria: sem autenticação, trate a rede como a senha.
- IP muda quando o roteador reinicia. Se parar, confira o IP de
  novo antes de mexer no resto.

## Caso 3 — Modelo no próprio celular (Android)

Dá, mas é o caminho mais fraco. Num moto g15 (4 GB RAM), espere
modelo bem pequeno, resposta lenta, calor e bateria indo embora.
Serve pra provar, não pra conversar o dia inteiro.

Caminho conhecido: **Termux + llama.cpp**.

1. Instale o Termux pela fonte oficial (F-Droid ou GitHub do
   Termux; a versão da Play pode estar velha).
2. No Termux: `pkg install llama-cpp` quando o pacote existir no
   seu aparelho; senão, compilar do fonte é caminho de nerd e
   demora.
3. Baixe um modelo GGUF pequeno (1B–3B quantizado, por exemplo
   Q4) de fonte oficial do modelo. Confira licença e tamanho:
   arquivo de 2 GB não cabe folgado em 4 GB de RAM com o Android
   junto.
4. Suba o servidor só no aparelho:
   `llama-server -m ~/modelo.gguf -c 2048 --host 127.0.0.1 --port 8080`
   (confira as opções da sua versão com `llama-server --help`;
   porta padrão pode variar).
5. Na Sala do mesmo celular: Base URL `http://127.0.0.1:8080/v1`,
   modelo = nome que o servidor mostrar, chave fictícia qualquer
   se ele não pedir autenticação.
6. Teste teto 1, assunto curto. Se travar, esquentar demais ou a
   aba morrer: modelo menor, contexto menor, ou desiste do
   celular e usa o computador como servidor (Caso 2).

Limites honestos: Android mata processo em segundo plano, Termux
precisa ficar vivo, e qualidade de modelo 1B–3B em português é
fraca perto das madames grandes. Não é defeito da Sala; é física.

## Se não conectar, nesta ordem

1. O servidor está ligado? Abra no navegador do mesmo aparelho:
   Ollama `http://localhost:11434/v1/models`, LM Studio
   `http://localhost:1234/v1/models`. Tem que listar modelo.
2. Modelo baixado e carregado? ID na Sala igualzinho ao da lista?
3. CORS liberado pra `https://gucras0.github.io`?
4. Celular→computador: mesmo Wi-Fi, IP certo, firewall, servidor
   ouvindo na rede, permissão de rede local aceita?
5. Teto 1 e assunto curto pra separar “não conecta” de “demora”.

## Fontes oficiais

- Ollama — OpenAI compatibility e FAQ (host/origens):
  https://docs.ollama.com/api/openai-compatibility ·
  https://docs.ollama.com/faq
- LM Studio — servidor local, CORS, rede local, autenticação:
  https://lmstudio.ai/docs/developer/core/server/settings ·
  https://lmstudio.ai/docs/developer/openai-compat
- Chrome — Local Network Access (permissão de rede local):
  https://developer.chrome.com/blog/local-network-access
- llama.cpp — servidor OpenAI-compatível e Android/Termux:
  https://github.com/ggml-org/llama.cpp
