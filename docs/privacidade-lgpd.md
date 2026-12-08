# Privacidade (LGPD) — Sala de Agentes

- **Chave de API:** fica só na memória desta aba (`type="password"`, sem
  autocomplete). Não é salva em `localStorage`, cookie nem URL, e só vai
  direto do seu navegador para a empresa reconhecida pelo formato da chave
  (um campo só, sem seletor; Watson abre Project ID, Cloudflare abre
  Account ID) — ou para o
  servidor local (Ollama/LM Studio) que você colou.
- **Tarefa e conteúdo:** vão direto do navegador para a IA da chave colada (sem chave, sai só um prompt pra copiar).
  Livro/tarefa marcado como restrito/só local não sai do aparelho: sem
  candidato local, a escola para antes da fila em vez de mandar para fora.
  Servidor na rede local (192.168…) também é saída do aparelho e é barrado
  no modo restrito; só `localhost`/`127.0.0.1` conta como local.
- **Neste aparelho:** biblioteca, memória de termos, boletim, estatísticas
  e diário da partida ficam no navegador (IndexedDB/localStorage). Apagar
  os dados do site apaga tudo isso. Estatísticas da Sala não saem do
  aparelho.
- **Terceiros visíveis:** música de fundo é um player do YouTube (a
  playlist do Spotify é só um link nos créditos, sem player embutido).
  Abrir PDF/CBZ/ZIP baixa o motor (pdf.js/JSZip) do CDN jsDelivr, com
  versão travada, só nesse momento — o arquivo em si não sai do aparelho.
  A CSP da página limita script, frame e conexão ao necessário.
- **Exemplo Marista:** o Colégio Marista Arquidiocesano aparece só como
  exemplo de organização de matérias, sem vínculo, endosso ou parceria
  com a instituição.
- Direitos de acesso, correção e eliminação (LGPD): como não há conta nem
  servidor nosso guardando seus dados, exercer é no próprio aparelho:
  memória e estatísticas têm botão de apagar, o caderno baixa em Markdown,
  e apagar os dados do site no navegador apaga tudo o que ficou guardado.

Isto é um resumo em linguagem simples, não substitui orientação jurídica.
