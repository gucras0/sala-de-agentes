# Benchmark agregado da página da Sala

Pedido do Gustavo (11/12/2026 02:27): manter informações agregadas pra
melhorar o site e ter mais views — sem vigiar ninguém.

## Como funciona

- **Opt-in claro, desligado por padrão** (`#bench-pagina-optin` em Mais
  opções). Nada sai sem a pessoa ligar. Do Not Track e Global Privacy
  Control desligam sempre, nem o opt-in liga.
- **Só contadores fechados:** ação conhecida (abriu-pagina,
  clicou-abrir-sala, clicou-copiar-log, clicou-ticket, clicou-demo,
  clicou-benchmark, clicou-tutorial, travou-erro, travou-longo,
  tempo-sessao), faixa de tempo (ate-10s, 10s-1min, 1-5min,
  5min-mais) e versão (`labsNN`). Esquema fechado no cliente
  (`assets/benchmark-pagina.js`) e re-saneado no Worker
  (`assets/estatisticas.js` do Tradutor): campo fora da lista não entra.
- **Nunca:** nome, chave, conversa, assunto, IP, fingerprint,
  user-agent, mensagem de erro, texto digitado. Erro conta só o fato
  "travou-erro"; tarefa longa (>200ms, no máximo 1x/min) conta
  "travou-longo", sem detalhe.
- **Lote a cada 5 minutos** (e ao esconder/fechar a aba): visita não
  custa operação no plano gratuito.
- **Ticket só no clique da pessoa.** Benchmark não abre ticket, não
  marca sessão de ninguém, não identifica usuário.
- **Dashboard público agregado** na própria seção e em
  https://tradutor-livros-rpg-api.guca0.workers.dev/statistics
  (ações, tempo na página, versões da Sala). Sem dado individual:
  quem lê vê só totais.
- Contador de visitas antigo continua como o Gustavo decidiu
  (agregado, opt-out/DNT/GPC); o benchmark novo é opt-in separado.
- Uso pra melhorar: onde trava, onde clica, quanto tempo fica, em qual
  versão — decisão de tela com número agregado, não com vigilância.
  Machine learning aqui é leitura de contador pra priorizar conserto;
  nenhum modelo é treinado com dado de pessoa.
