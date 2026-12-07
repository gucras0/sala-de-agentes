# Documentação — Sala de Agentes

## Quero usar
Abra o site, escreva a tarefa, cole só o trecho de código necessário (contexto curto economiza fichinha), coloque a chave da IA que você tem e aperte **Mandar pra escola**. Sem chave, copie o prompt e cole no chat da IA.

## Como a escola economiza
A dificuldade é medida no seu aparelho, sem gastar IA: tamanho da tarefa, linhas de código e palavras como arquitetura, segurança, refatorar. Simples vai pra sala barata (modelo pequeno), difícil pra sala forte. Se a barata falhar ou responder curto demais, a próxima assume — você só paga pelo que precisou. A estimativa de fichinha economizada compara com mandar tudo pra sala mais cara; é estimativa, não fatura.

## Chaves e privacidade
Chave fica só na memória da aba: fechou, sumiu. A tarefa vai direto do seu navegador pra IA escolhida. Estatísticas (tarefas, chamadas, economia estimada) e biblioteca de tarefas ficam só no seu aparelho; dá pra apagar. Nada é enviado pra nós — não há servidor nosso, é GitHub Pages.

## Provedores
Gemini, Claude, ChatGPT/OpenAI, DeepSeek, Mistral, Groq, NVIDIA, OpenRouter, xAI/Grok, IBM Watson (watsonx.ai, precisa Project ID) e qualquer API compatível com OpenAI (endereço + modelo). Modelo pode ser trocado em cada sala. Alguns provedores bloqueiam chamada direta do navegador (CORS); nesse caso a escola chama a próxima e o prompt continua copiável.

## Línguas
34 línguas, português primeiro, guarani em segundo, inglês em terceiro. Hebraico, árabe e persa em RTL. Até o cara de Israel e um índio guarani na fronteira conseguem usar.

## Roadmap
Feito: escola com roteamento barato→caro, escalada automática, estatísticas locais, biblioteca local, música da banda, 34 línguas, PWA.
Próximo, se a comunidade pedir: revisão por segunda IA só quando a primeira discordar, histórico de respostas na biblioteca, mais provedores.

## Treinamento da escola
Na matéria que você escolher, a aluna (IA barata) responde e a professora (IA forte) corrige, reescreve e lista termos "termo = significado". Exemplo corrigido e termos entram na memória e no glossário do aparelho e são injetados nas próximas tarefas relacionadas — a aluna erra menos e a escola gasta menos fichinha. Dá pra apagar a memória.

## Boletim, prova, caderno e formatura
**Boletim:** cada sala mostra tentativas e acertos no aparelho. **Prova:** na matéria escolhida, a professora faz 3 perguntas, a aluna responde, a professora corrige e dá nota de 0 a 10. **Caderno:** baixa em Markdown o glossário aprendido, as aulas corrigidas, as provas e o boletim. **Formatura:** nota 7 ou mais numa prova + pelo menos uma aula na memória — o certificado aparece na tela com as matérias aprovadas.

## Exemplo: Colégio Marista Arquidiocesano
Um exemplo pronto de escola: Matemática, Português e línguas, História, Ciências, Artes, Informática, Geografia e Sala de prova — cada matéria é uma sala com seu nível (barata, média ou forte). Toque numa matéria e ela preenche o treinamento/prova. É só um exemplo de organização, sem vínculo com a instituição.

## Mais de uma API treinando o seu conteúdo
É aqui que a escola economiza de verdade. Você pode colocar chaves de várias empresas ao mesmo tempo — Gemini, Claude, ChatGPT, DeepSeek, NVIDIA, IBM Watson e outras — e elas trabalham juntas no seu conteúdo:

1. **A aluna barata tenta primeiro** (ex.: Gemini Flash-Lite, DeepSeek, Llama na NVIDIA): custa pouco ou quase nada.
2. **A professora forte de outra API corrige** (ex.: Claude, ChatGPT, Watson): aponta o erro, reescreve certo e lista os termos do seu assunto no formato "termo = significado".
3. **O ensinamento fica no seu aparelho**: exemplo corrigido + glossário entram na memória da escola.
4. **Na próxima tarefa parecida, a barata já recebe a memória** e acerta sozinha — você não paga a professora de novo.

Quem ensina não precisa ser da mesma empresa de quem aprende: a professora pode ser o Claude e a aluna o DeepSeek, ou a professora o Watson e a aluna o Gemini. Cada chave fica só na aba, cada chamada vai direto do seu navegador pra API escolhida, e o boletim mostra qual sala acerta mais no seu conteúdo. Na prova, a professora de uma API examina a aluna de outra — nota 7 ou mais, formatura.
