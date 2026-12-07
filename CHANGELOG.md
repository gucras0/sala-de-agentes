# Changelog

## 2026-12-07 — bases1
- Avaliados KaibanJS, LangGraph.js e OpenAI Agents SDK (todos MIT) como base FOSS: nenhum coube como dependência no Pages sem bundler (peso/dependências/ambiente de servidor); avaliação com números em `docs/README.md`.
- Conceitos aproveitados em código nosso, sem dependência: grafo de estados com trace, quadro de tentativas por estado, handoff pra próxima sala e guardrail de resposta vazia/curta em `assets/escola.js`. Cache `bases1`, SW v4.

## 2026-12-07 — guia2 (playground)
- Playground das IAs em Mais opções: templates de aula (prever→explicar→conferir; aluna tenta, professora reforça; aprender fazendo; erro vira lição) inspirados na pedagogia marista (presença, simplicidade, espírito de família, amor ao trabalho) e no construtivismo, sem vínculo com instituição marista. Toque preenche a tarefa do passo 1.
- Reforço positivo explícito: a professora começa pelo que a aluna acertou, na correção e na prova.
- Textos nas 34 línguas; READMEs atualizados nas 34. Cache `guia2`, SW v3.

## 2026-12-07 — guia1
- Interface guiada KISS na primeira página: um caminho só em 3 passos (tarefa → chave opcional → mandar e ver a resposta), progresso visível, um botão amarelo por tela; salas recolhidas no passo 2 e treinamento/prova/boletim/caderno/formatura em Mais opções.
- Textos do guia nas 34 línguas (guarani em segundo); READMEs atualizados nas 34.

## 2026-12-07 — escola1
- Sala de Agentes: escola das IAs no navegador (GitHub Pages), modalidade jovem.
- Roteamento que economiza fichinha: simples → IA barata, média → média, difícil → forte; falhou ou respondeu curto, a próxima sala assume.
- Chaves da pessoa (Gemini, Claude, ChatGPT, DeepSeek, Mistral, Groq, NVIDIA, OpenRouter, Grok, IBM Watson com Project ID, API compatível) só na aba, nunca guardadas. Sem chave: prompt pronto pra colar.
- Interface inteira em 34 línguas, português primeiro, guarani em segundo, inglês em terceiro; hebraico/árabe/persa RTL.
- Treinamento: professora (forte) corrige aluna (barata) na matéria; exemplos e termos viram memória+glossário no aparelho e entram nas próximas tarefas.
- Boletim por sala, prova com nota da professora, caderno em Markdown pra baixar e formatura com certificado (nota ≥7 + aula na memória).
- Exemplo Colégio Marista Arquidiocesano: matérias como salas com nível próprio, toque preenche treinamento/prova.
- Música da Rubik's Cube Human Rights rolando (um player só), estatísticas e biblioteca só no aparelho, PWA offline.
