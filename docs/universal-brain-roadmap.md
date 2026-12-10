# Universal Brain Model da Meta — roadmap de pesquisa opcional (10/12/2026)

Pedido do Gustavo: pesquisar o “Universal Brain” da Meta e implementar.
Registro honesto: **nada disso existe ainda na Sala** — item aberto de
roadmap, experimento opcional e desligado, fora do caminho principal.

## O que é (fonte oficial conferida na busca, 10/12/2026)

- Repositório oficial: `facebookresearch/universal-brain` (GitHub);
  pacote Python `universal-brain` 0.1.0 (PyPI, Meta FAIR Brain & AI
  team, Python >=3.12, PyTorch).
- Um codificador (encoder) só para cinco tipos de gravação cerebral:
  EEG, MEG, iEEG, fMRI e fNIRS, pré-treinado em 113 mil horas de
  gravações públicas; devolve embeddings (números) da gravação.
- Tamanhos liberados: xtiny/tiny/small/base (1,6M a 85M de parâmetros
  do codificador); pesos no Hugging Face.
- **Não é API de chat, não é modelo de linguagem, não traduz livro,
  não conversa com as IAs da Sala e não roda no navegador/GitHub
  Pages nem no Android** — é Python/PyTorch local, com dado cerebral
  de verdade como entrada. Sem gravação cerebral, não há o que ele
  processar; fingir sinal seria encenação, e encenação aqui é
  proibida pelo risco de parecer “ler pensamento”.

## Licença — o ponto que manda

- **Código: MIT. Pesos: CC BY-NC 4.0 — não comercial, pesquisa.**
- A Sala é AGPL e distribuída sem venda, mas isso **não** transforma
  peso CC BY-NC em peso livre: peso nunca entra neste repositório,
  nunca é embutido no site, nunca vira função do produto nem é
  redistribuído por nós. Quem quiser estudar baixa da fonte oficial,
  lê a licença lá e roda local, por conta própria.
- Antes de qualquer uso: reler LICENSE e o cartão do modelo na fonte
  oficial no dia do uso (licença pode mudar; este documento não é
  parecer jurídico).

## Privacidade e limites duros

- Sinal cerebral é dado pessoal sensível: só dado da própria pessoa,
  com consentimento explícito, processado local, fora do site.
- Nunca mandar gravação/embedding cerebral pra servidor, API de IA,
  ticket, log público, estatística ou outra pessoa.
- Sem diagnóstico médico, sem promessa de “ler pensamento”, sem usar
  pra vigiar, selecionar, punir ou perfilar ninguém.
- Na Sala, se um dia entrar, é estudo ao lado do vilarejo/escritório
  (psicologia das IAs e de sinais), em Mais opções/IA Labs OFF em
  toda abertura, KISS, sem pesar a tela principal e sem quebrar o
  Tradutor (projeto separado, sem código compartilhado novo).

## Ordem, se um dia implementar

1. Reler licença oficial (código e pesos) e registrar a data da leitura.
2. Rodar o tutorial oficial local, fora do Pages, com dado público de
   pesquisa ou dado próprio consentido; anotar aparelho, tempo e erro.
3. Só então desenhar a ponte opcional pra Sala (arquivo de embeddings
   gerado local, importado pela pessoa, sem rede) — ou concluir que
   não serve e fechar o item com o motivo registrado.
4. Marcar feito só com essa prova; Reprova na hora: peso no repo,
   sinal cerebral saindo do aparelho, promessa de diagnóstico ou de
   leitura de pensamento, função ligada por padrão.

EN summary: Meta's Universal Brain Model is a research encoder for
EEG/MEG/iEEG/fMRI/fNIRS recordings (Python/PyTorch, weights on
Hugging Face), not a chat API and not browser/Android software.
Code is MIT; weights are CC BY-NC 4.0 (non-commercial/research), so
weights never enter this AGPL repo or the product. Optional, off by
default, local-only with the person's own consented brain data, no
diagnosis and no mind-reading claims. Nothing is implemented yet.
