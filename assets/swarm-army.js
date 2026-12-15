// Swarm Army da Sala (labs146): sete posições reais, uma IA por
// posição, duplicada exata só por escolha, teto honesto, nenhuma
// quieta, código liberado com patch conferível e cadeira vazia do
// dono. Módulo puro: sem DOM, sem rede, sem chave guardada aqui.

export const POSICOES_SWARM = [
  {
    id: 'guardiao', nome: 'guardião do enquadre',
    funcao: 'segurar a tarefa, o teto, a segurança e o que não pode sair do aparelho',
    naoDeixoPassar: 'desvio da tarefa, segredo, comando destrutivo, gasto fora do teto ou publicação direta',
    cegueira: 'pode travar uma boa ideia por medo do risco',
    formato: 'risco principal, o que está barrado e o que pode seguir',
    codigo: 'barra segredo, desvio, comando destrutivo e publicação direta; patch fora do enquadre é recusado',
  },
  {
    id: 'trabalhadora', nome: 'trabalhadora',
    funcao: 'propor a solução e escrever o patch completo com teste',
    naoDeixoPassar: 'proposta sem caminho, sem antes literal, sem depois completo ou sem teste',
    cegueira: 'pode se apaixonar pela primeira solução',
    formato: 'patch completo no formato PATCH-SWARM e o que ele muda',
    codigo: 'escreve patch completo e teste vermelho→verde, com caminho e antes literal exato',
  },
  {
    id: 'revisora', nome: 'revisora',
    funcao: 'conferir arquivo, antes literal e separar fato, relato, hipótese e invenção',
    naoDeixoPassar: 'fato misturado com hipótese, linha inventada ou antes que não bate',
    cegueira: 'pode revisar a forma e perder o efeito no aparelho',
    formato: 'fato × relato × hipótese × invenção, com o que bate e o que não bate',
    codigo: 'confere caminho e antes literal; antes que não bate recusa o patch',
  },
  {
    id: 'adversaria', nome: 'adversária',
    funcao: 'tentar quebrar a proposta com contraexemplo concreto',
    naoDeixoPassar: 'proposta que sobrevive sem contraexemplo testado',
    cegueira: 'pode atacar um caso raro e esquecer o caso comum',
    formato: 'contraexemplo, condição que quebra e o que teria que mudar',
    codigo: 'tenta quebrar o patch com caso limite, erro de cota, CORS, chave, vazio, eco e teto',
  },
  {
    id: 'bibliotecaria', nome: 'bibliotecária',
    funcao: 'conferir documentação oficial e declarar LIDO, TRUNCADO ou NÃO LIDO',
    naoDeixoPassar: 'citação fantasma, link inventado ou leitura fingida',
    cegueira: 'pode trazer fonte certa para a pergunta errada',
    formato: 'fonte oficial, LIDO/TRUNCADO/NÃO LIDO e o que ela sustenta ou não sustenta',
    codigo: 'confere documentação oficial do provedor, modelo, limite e CORS antes de aceitar a rota',
  },
  {
    id: 'observador', nome: 'observador do processo',
    funcao: 'contar eco, silêncio, concordância fácil, erro, gasto e informação nova',
    naoDeixoPassar: 'clima de consenso sem informação nova nem medição',
    cegueira: 'pode contar o processo e perder o conteúdo',
    formato: 'placar por posição e por IA, sem ranking de uma amostra',
    codigo: 'registra gasto, loop, eco, silêncio, erro, substituta e informação nova por posição',
  },
  {
    id: 'integradora', nome: 'integradora',
    funcao: 'montar o pacote final para a Muse só com evidência localizada',
    naoDeixoPassar: 'fechamento sem evidência, posição faltante escondida ou consenso fingido',
    cegueira: 'pode fechar bonito um pacote ainda fraco',
    formato: 'pacote final, posições faltantes, riscos e próxima prova',
    codigo: 'monta o pacote final do patch para a Muse auditar, aplicar adaptado, testar e publicar',
  },
];

const texto = v => String(v ?? '').trim();
const nick = a => texto(a?.nick || a?.name || a?.provider || 'IA');
const provedor = a => texto(a?.provider || a?.name || 'desconhecido');
const nomeProvedor = a => texto(a?.name || a?.provider || 'desconhecido');
const modelo = a => texto(a?.model || '');
const endpointHost = a => {
  const e = texto(a?.endpoint);
  if (!e) return '';
  try { return new URL(e).host; } catch { return ''; }
};
// Duplicada exata: mesma empresa, mesmo endereço, mesmo modelo e
// mesmo grupo de chave. O grupo é impressão, nunca a chave; ele não
// entra em confirmação nem log.
export function grupoExatoSwarm(a = {}) {
  return [provedor(a), texto(a.endpoint), modelo(a), texto(a.grupo || a.nick || a.name)].join('|');
}
const clampInt = (v, min, max, padrao) => Math.min(max, Math.max(min, Math.floor(+v) || padrao));

function ordenarCandidatos(agentes, escolhas) {
  const escolhidos = new Set(Object.values(escolhas || {}).map(texto).filter(Boolean));
  const vistosExatos = new Set();
  const unicos = [];
  const duplicadas = [];
  for (const a of agentes || []) {
    if (!a || !a.provider) continue;
    const g = grupoExatoSwarm(a);
    if (vistosExatos.has(g) && !escolhidos.has(nick(a))) { duplicadas.push(a); continue; }
    if (!vistosExatos.has(g)) vistosExatos.add(g);
    unicos.push(a);
  }
  // Primeira passada: uma por empresa. Segunda: mesma empresa com
  // modelo/grupo distinto. Duplicada exata só entra por escolha.
  const porEmpresa = [];
  const resto = [];
  const empresas = new Set();
  for (const a of unicos) {
    if (escolhidos.has(nick(a))) continue;
    if (!empresas.has(provedor(a))) { empresas.add(provedor(a)); porEmpresa.push(a); }
    else resto.push(a);
  }
  const semCartaoPrimeiro = lista => [...lista].sort((a,b)=>(a.cartao?1:0)-(b.cartao?1:0));
  return { candidatos: [...semCartaoPrimeiro(porEmpresa), ...semCartaoPrimeiro(resto)], duplicadas };
}

export function formarSwarmArmy(agentes = [], opcoes = {}) {
  const teto = clampInt(opcoes.teto, 1, 20, 4);
  const rodadas = clampInt(opcoes.rodadas, 1, 5, 1);
  const escolhas = opcoes.escolhas || {};
  const lista = (agentes || []).filter(a => a && a.provider);
  const porNick = new Map(lista.map(a => [nick(a), a]));
  const { candidatos, duplicadas } = ordenarCandidatos(lista, escolhas);
  const usados = new Set();
  const atribuidos = new Map();

  // Escolha explícita da pessoa manda, inclusive duplicada exata.
  for (const pos of POSICOES_SWARM) {
    const escolhido = porNick.get(texto(escolhas[pos.id]));
    if (escolhido && !usados.has(nick(escolhido))) {
      atribuidos.set(pos.id, escolhido);
      usados.add(nick(escolhido));
    }
  }
  const fila = candidatos.filter(a => !usados.has(nick(a)));
  for (const pos of POSICOES_SWARM) {
    if (atribuidos.has(pos.id)) continue;
    const a = fila.shift();
    if (!a) break;
    atribuidos.set(pos.id, a);
    usados.add(nick(a));
  }

  const formacao = POSICOES_SWARM.map((posicao, i) => {
    const agente = atribuidos.get(posicao.id) || null;
    const estado = i >= teto ? 'fora pelo teto' : (!agente ? 'vazia' : 'aguardando');
    return { posicao, agente, estado, ordem: i + 1 };
  });
  const ordem = formacao.filter(x => x.agente && x.ordem <= teto);
  const foraTeto = formacao.filter(x => x.ordem > teto);
  const vazias = formacao.filter(x => !x.agente);
  const reservas = lista.filter(a => !usados.has(nick(a)));
  const planejadas = Math.min(teto, ordem.length * rodadas);
  return {
    formacao, ordem, foraTeto, vazias, reservas, duplicadas,
    teto, rodadas, planejadas,
    completo: formacao.every(x => x.agente) && teto >= POSICOES_SWARM.length,
  };
}

// Benchmark: sete começam, o resto é fila progressiva. Uma chamada
// por IA; teto de segurança visível, aqui 13 por padrão.
export function filaBenchmarkSwarm(agentes = [], opcoes = {}) {
  const teto = clampInt(opcoes.teto, 1, 20, 13);
  const formacao = formarSwarmArmy(agentes, { ...opcoes, teto: Math.max(teto, 7), rodadas: 1 });
  const inicio = formacao.formacao.filter(x => x.agente);
  const usados = new Set(inicio.map(x => nick(x.agente)));
  const fila = [];
  for (const a of agentes || []) {
    if (!a?.provider || usados.has(nick(a))) continue;
    usados.add(nick(a));
    fila.push({ agente: a, estado: 'fila de rotação' });
  }
  return { formacao, inicio, fila, teto, planejadas: Math.min(teto, inicio.length + fila.length) };
}

export function escolherSubstitutaSwarm({
  formacao = [], reservas = [], posicaoId = '', respondidas = [],
  bloqueadas = new Set(), reservasEscolhidas = null, jaTentaram = [],
} = {}) {
  if ((respondidas || []).includes(posicaoId)) return null;
  const entrada = (formacao || []).find(x => x.posicao?.id === posicaoId);
  const falhou = entrada?.agente || null;
  const tentaram = new Set(jaTentaram || []);
  const escolhidas = Array.isArray(reservasEscolhidas)
    ? new Set(reservasEscolhidas.map(texto).filter(Boolean)) : null;
  const atribuidos = new Set((formacao || []).map(x => x.agente && nick(x.agente)).filter(Boolean));
  const candidatos = (reservas || []).filter(a => {
    if (!a?.provider || tentaram.has(nick(a))) return false;
    if (bloqueadas?.has?.(a.grupo) || bloqueadas?.has?.(grupoExatoSwarm(a))) return false;
    if (escolhidas) return escolhidas.has(nick(a));
    return !atribuidos.has(nick(a));
  });
  if (!candidatos.length) return null;
  // Outra empresa primeiro; duplicada exata da que falhou só entra
  // se a pessoa a escolheu como reserva.
  const ordenados = [...candidatos].sort((a, b) => {
    const pa = falhou && provedor(a) === provedor(falhou) ? 1 : 0;
    const pb = falhou && provedor(b) === provedor(falhou) ? 1 : 0;
    return pa - pb;
  });
  for (const a of ordenados) {
    if (falhou && grupoExatoSwarm(a) === grupoExatoSwarm(falhou) && !escolhidas?.has(nick(a))) continue;
    return a;
  }
  return null;
}

export function manifestoLinksSwarm(links = []) {
  const lista = (links || []).map(texto).filter(Boolean);
  return [
    'Manifesto de links públicos:',
    'Autorização explícita de Gustavo para olhar os arquivos públicos nos links abaixo, em todos os Swarms.',
    ...(lista.length ? lista.map(l => '- ' + l) : ['- nenhum link público nesta rodada']),
    'Abra os links se a sua API conseguir. Para cada link, declare LIDO, TRUNCADO ou NÃO LIDO.',
    'Se truncar ou não navegar, declare e use só os trechos exatos colados no pacote. Não invente leitura, arquivo, linha ou teste.',
    'Pacote sem chave, sem livro restrito e sem documento pessoal.',
  ].join('\n');
}

export function fichaPosicaoSwarm(posicao, { achados = [], links = [], benchmark = false } = {}) {
  const p = typeof posicao === 'string'
    ? POSICOES_SWARM.find(x => x.id === posicao || x.nome === posicao) : posicao;
  if (!p) return '';
  const indice = POSICOES_SWARM.findIndex(x => x.id === p.id) + 1;
  const recebidos = (achados || []).length
    ? achados.map(a => `${a.id} [${a.posicao}] ${texto(a.texto).slice(0, 500)}`).join('\n')
    : 'nenhum achado anterior nesta rodada';
  return [
    `=== FICHA DA POSIÇÃO ${indice}/7: ${p.nome} ===`,
    `Posição ${indice}/7: ${p.nome}. Você fala só desta posição.`,
    'Função: ' + p.funcao + '.',
    'Não deixo passar: ' + p.naoDeixoPassar + '.',
    'Cegueira curta: ' + p.cegueira + '.',
    'Código liberado nesta posição: ' + p.codigo + '.',
    'Recebido da mula: o mesmo pacote de contexto das outras posições, mais esta ficha.',
    'Achados numerados anteriores para atacar ou construir em cima:',
    recebidos,
    manifestoLinksSwarm(links),
    'Nenhuma IA fica quieta: ciência, aguardo, eco, “concordo” sem informação nova e resposta vazia não cumprem a posição.',
    'Resposta completa obrigatória, sem monossílabo e sem só conclusão:',
    `Posição: ${p.nome}`,
    'Postura: concordo com motivo e acréscimo | discordo com contraexemplo | parcial dizendo o que falta',
    'Informação nova: uma informação que ainda não estava na rodada',
    'Natureza: fato × relato × hipótese × invenção, separando cada afirmação',
    'Risco ou contraexemplo: o que pode quebrar',
    'Passa para a próxima posição: achado numerado curto para ela atacar ou construir',
    'Leitura dos links: declare LIDO/TRUNCADO/NÃO LIDO por link.',
    'Se escrever código, use exatamente:',
    'PATCH-SWARM',
    'Caminho: caminho/do/arquivo',
    'Antes literal:',
    '```',
    'trecho exato atual',
    '```',
    'Depois completo:',
    '```',
    'trecho completo novo',
    '```',
    'Teste vermelho→verde: comando ou teste que falha antes e passa depois',
    'Risco: o que pode quebrar',
    'Não lido: o que você não leu ou não mediu',
    'Antes que não bate, código cortado, segredo, comando destrutivo ou publicação direta recusa o patch.',
    'Não execute código, não publique, não feche ticket e não gaste além do teto. A Muse audita, aplica adaptado, testa e publica.',
    'DECISAO-GUSTAVO fica em branco: é a cadeira vazia do dono, nunca preenchida por IA.',
    ...(benchmark ? ['Benchmark: uma chamada por IA; se você falhar, outra entra na mesma posição pela rotação, dentro do teto.'] : []),
    '=== FIM DA FICHA DA POSIÇÃO ===',
  ].join('\n');
}

function linhaAgente(a) {
  if (!a) return 'vazia';
  const host = endpointHost(a);
  return `${nick(a)} (${nomeProvedor(a)}${modelo(a) ? ' · ' + modelo(a) : ''}${host ? ' · destino ' + host : ''})`;
}

export function textoConfirmacaoSwarm(resultado, opcoes = {}) {
  const teto = clampInt(opcoes.teto ?? resultado?.teto, 1, 20, 4);
  const rodadas = clampInt(opcoes.rodadas ?? resultado?.rodadas, 1, 5, 1);
  const benchmark = !!opcoes.benchmark;
  const fila = opcoes.fila || [];
  const formacao = resultado?.formacao || [];
  const linhas = [];
  linhas.push(benchmark
    ? `Benchmark Swarm Army: sete posições, uma chamada por IA, rotação progressiva e teto de segurança de ${teto} chamada(s).`
    : `Swarm Army: sete posições, teto de ${teto} chamada(s), ${rodadas} rodada(s).`);
  if (!resultado?.completo && !benchmark) linhas.push('Swarm incompleto: nem todas as sete posições falam dentro deste teto.');
  if (benchmark && formacao.some(x => !x.agente)) linhas.push('Benchmark incompleto no início: posição vazia entra na rotação se houver substituta.');
  linhas.push('Formação exata, nesta ordem:');
  for (const x of formacao) {
    linhas.push(`${x.ordem}. ${x.posicao.nome}: ${linhaAgente(x.agente)} — ${x.estado}`);
  }
  const fora = resultado?.foraTeto || [];
  if (fora.length) linhas.push('Fora pelo teto: ' + fora.map(x => `${x.posicao.nome} (${x.agente ? nick(x.agente) : 'vazia'})`).join(' · '));
  const vazias = resultado?.vazias || [];
  if (vazias.length) linhas.push('Posições vazias: ' + vazias.map(x => x.posicao.nome).join(' · '));
  const reservas = benchmark ? fila.map(x => x.agente || x) : (resultado?.reservas || []);
  if (reservas.length) linhas.push((benchmark ? 'Fila de rotação, nesta ordem: ' : 'Reservas que podem assumir a mesma posição se houver erro: ')
    + reservas.map(linhaAgente).join(' · '));
  const duplicadas = resultado?.duplicadas || [];
  if (duplicadas.length) linhas.push('Duplicadas exatas fora da formação automática: ' + duplicadas.map(nick).join(' · ')
    + ' — só entram se você escolher na formação/reserva.');
  linhas.push(`Máximo de chamadas: ${teto}. Cada chamada de empresa gasta token da sua chave; madame local gera no aparelho sem fichinha.`);
  linhas.push('O assunto, a ficha, o pacote da mula e as falas SAEM do aparelho pros provedores listados acima. Sem chave, livro restrito ou documento pessoal no pacote.');
  linhas.push('Nenhuma posição pode ficar quieta: eco, ciência ou vazio não cumprem; erro chama substituta na mesma posição dentro do teto, ou a posição fica faltante declarada.');
  linhas.push('DECISAO-GUSTAVO: (cadeira vazia do dono — IA não preenche)');
  linhas.push('Começar?');
  return linhas.join('\n');
}

// Abertura do grupo operativo: a Muse convoca antes da primeira
// chamada. É mensagem local da Sala, sem API e sem fichinha; ela
// nomeia quem ocupa cada posição para as IAs conectarem na ordem.
export function textoConvocacaoMuse(resultado, opcoes = {}) {
  const teto = clampInt(opcoes.teto ?? resultado?.teto, 1, 20, 4);
  const tarefa = texto(opcoes.assunto).replace(/\s+/g, ' ').slice(0, 240);
  const formacao = resultado?.formacao || [];
  const reservas = (opcoes.reservas || resultado?.reservas || []).map(a => a?.agente || a).filter(Boolean);
  const linhas = [
    'Bem-vindas ao grupo operativo. Eu sou a Muse e chamo vocês para trabalhar juntas nesta tarefa.',
    'Tarefa: ' + (tarefa || 'a tarefa escrita no assunto e no pacote da mula.'),
    'Formação, nesta ordem:',
    ...formacao.map(x => `${x.ordem}. ${x.posicao.nome}: ${x.agente ? nick(x.agente) : 'posição vazia'} — ${x.estado}`),
  ];
  if (reservas.length) linhas.push('Substitutas na rotação: ' + reservas.map(a => nick(a)).join(' · ') + '.');
  linhas.push(
    `Teto: ${teto} chamada(s). Esta introdução não gasta fichinha.`,
    'Nenhuma fica quieta: resposta completa, com postura, informação nova, natureza, risco ou contraexemplo e disparador.',
    'Erro, falta de API, eco ou monossílabo chama substituta na mesma posição. Resposta útil vira o disparador da próxima.',
    'Gustavo decide. Posição 1, pode conectar e começar.',
  );
  return linhas.join('\n');
}

const normalizar = s => texto(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const palavras = s => new Set(normalizar(s).split(' ').filter(w => w.length > 2));

export function avaliarFalaSwarm(textoFala = '', anteriores = []) {
  const t = texto(textoFala);
  const n = normalizar(t);
  const placar = { eco: 0, silencio: 0, concordanciaFacil: 0, informacaoNova: 0, erro: 0 };
  if (!t) { placar.silencio = 1; return { cumpre: false, motivo: 'vazio', postura: '', informacaoNova: '', eco: false, silencio: true, placar }; }
  if (/^(ciencia|aguardo|aguardando|sem comentarios|nada a acrescentar|concordo|de acordo|ok|sim)[.! ]*$/.test(n)) {
    placar.silencio = 1; placar.concordanciaFacil = /concordo|de acordo/.test(n) ? 1 : 0;
    return { cumpre: false, motivo: 'ciencia-ou-concordancia-vazia', postura: '', informacaoNova: '', eco: false, silencio: true, placar };
  }
  const imitaSistema = /^\s*(\[sistema\]|sistema\s*:|chamada\s+\d+\s*\/\s*\d+|madame local pronta|cota (lotada|esgotada)|high demand|fora desta rodada)/i.test(t)
    || (t.match(/\bsistema\s*:/gi) || []).length >= 2;
  if (imitaSistema) {
    placar.erro = 1;
    return { cumpre: false, motivo: 'imita-sistema', postura: '', informacaoNova: '', eco: false, silencio: false, placar };
  }
  const postura = /\bdiscordo\b/.test(n) ? 'discordo'
    : /\bparcial\b|concordo em parte/.test(n) ? 'parcial'
    : /\bconcordo\b/.test(n) ? 'concordo' : '';
  const mNova = t.match(/informa[cç][aã]o nova\s*:\s*([^\n]+)/i);
  const informacaoNova = texto(mNova?.[1] || '');
  const base = informacaoNova || t;
  const ws = palavras(base);
  let eco = false;
  for (const ant of anteriores || []) {
    const wa = palavras(ant);
    if (ws.size < 4 || wa.size < 4) continue;
    let inter = 0;
    for (const w of ws) if (wa.has(w)) inter++;
    if (inter / Math.min(ws.size, wa.size) >= 0.85) { eco = true; break; }
  }
  if (eco) placar.eco = 1;
  if (!postura) return { cumpre: false, motivo: 'sem-postura', postura, informacaoNova, eco, silencio: false, placar };
  if (informacaoNova.length < 12) {
    placar.concordanciaFacil = postura === 'concordo' ? 1 : 0;
    return { cumpre: false, motivo: 'sem-informacao-nova', postura, informacaoNova, eco, silencio: false, placar };
  }
  if (eco) return { cumpre: false, motivo: 'eco', postura, informacaoNova, eco, silencio: false, placar };
  const secoes = [/natureza\s*:/i, /risco ou contraexemplo\s*:/i, /passa para a pr[oó]xima posi[cç][aã]o\s*:/i, /posi[cç][aã]o\s*:/i]
    .filter(re => re.test(t)).length;
  if (t.length < 140 || secoes < 2) {
    return { cumpre: false, motivo: 'curta-ou-incompleta', postura, informacaoNova, eco, silencio: false, placar };
  }
  placar.informacaoNova = 1;
  return { cumpre: true, motivo: 'ok', postura, informacaoNova, eco: false, silencio: false, placar };
}

const SEGREDO_RE = /(sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|ghp_[A-Za-z0-9]{20,}|nvapi-[A-Za-z0-9_-]{16,}|xai-[A-Za-z0-9_-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
const DESTRUTIVO_RE = /\b(rm\s+-rf|git\s+push\b.*--force|drop\s+table|truncate\s+table|format\s+[a-z]:|del\s+\/[sq]|shutdown\b|mkfs\b)/i;

export function validarPatchSwarm(textoPatch = '', { arquivoAtual = '', caminhoEsperado = '' } = {}) {
  const t = String(textoPatch || '');
  const erros = [];
  const caminho = texto(t.match(/^\s*(?:Caminho|Arquivo)\s*:\s*(.+)$/im)?.[1] || '');
  const antes = t.match(/Antes literal\s*:\s*```[^\n]*\n([\s\S]*?)```/i)?.[1] ?? null;
  const depois = t.match(/Depois completo\s*:\s*```[^\n]*\n([\s\S]*?)```/i)?.[1] ?? null;
  const teste = texto(t.match(/Teste vermelho\s*(?:→|->)\s*verde\s*:\s*(.+)$/im)?.[1] || '');
  const risco = texto(t.match(/^\s*Risco\s*:\s*(.+)$/im)?.[1] || '');
  const naoLido = texto(t.match(/^\s*N[aã]o lido\s*:\s*(.+)$/im)?.[1] || '');
  if (!/PATCH-SWARM|Antes literal\s*:/i.test(t)) erros.push('sem formato PATCH-SWARM');
  if (!caminho) erros.push('sem caminho do arquivo');
  if (caminhoEsperado && caminho && caminho !== caminhoEsperado) erros.push('caminho diferente do esperado');
  if (antes == null || !antes.trim()) erros.push('sem antes literal');
  if (depois == null || !depois.trim()) erros.push('sem depois completo');
  if (!teste) erros.push('sem teste vermelho→verde');
  if (!risco) erros.push('sem risco');
  if (!naoLido) erros.push('sem não lido');
  if (arquivoAtual && antes != null && !String(arquivoAtual).includes(antes.replace(/\n$/, ''))) erros.push('antes literal não bate com o arquivo atual');
  if (SEGREDO_RE.test(t)) erros.push('segredo no patch');
  if (DESTRUTIVO_RE.test(t)) erros.push('comando destrutivo no patch');
  if (/\b(publicar|publish|deploy)\b.*\b(agora|direto|sozinha)\b/i.test(t)) erros.push('publicação direta no patch');
  if (/\[(?:truncado|cortado|continua|omitted|restante)\]/i.test(t)) erros.push('código cortado');
  return { ok: erros.length === 0, erros, caminho, antes: antes || '', depois: depois || '', teste, risco, naoLido };
}
