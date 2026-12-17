// Swarm Army da Sala (labs148): sete posições reais, uma IA por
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
// Duplicada exata: mesma empresa e mesma chave (impressão no
// grupo). Campo labs150: Gemini 3 e Gemini 2 com a mesma chave
// ocuparam duas posições e queimaram alta demanda em dobro —
// endereço/modelo diferentes não separam a mesma chave. O grupo
// é impressão, nunca a chave; ele não entra em confirmação nem log.
export function grupoExatoSwarm(a = {}) {
  const grupo = texto(a.grupo);
  if (grupo) {
    // grupo = empresa|endereço|impressão da chave: a impressão manda.
    const partes = grupo.split('|');
    return [provedor(a), partes[partes.length - 1]].join('|');
  }
  return [provedor(a), texto(a.endpoint), modelo(a), texto(a.nick || a.name)].join('|');
}
// labs148 (Gustavo): OpenAI, NVIDIA, Google e DeepSeek primeiro — são as
// que estão funcionando com a API e a Muse tem que fazer
// funcionar. Outras empresas depois, opcionais, sem apagar
// chaves guardadas.
export const PRIORIDADE_FORMACAO = ['chatgpt', 'nvidia', 'gemini', 'deepseek'];
export function rankFormacao(a = {}) {
  const i = PRIORIDADE_FORMACAO.indexOf(provedor(a));
  return i < 0 ? PRIORIDADE_FORMACAO.length : i;
}
const clampInt = (v, min, max, padrao) => Math.min(max, Math.max(min, Math.floor(+v) || padrao));

function ordenarCandidatos(agentes, escolhas, placarReforco = {}) {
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
  const semCartaoPrimeiro = lista => [...lista].sort((a,b)=>(((placarReforco[provedor(b)]||0)-(placarReforco[provedor(a)]||0))||(rankFormacao(a)-rankFormacao(b))||((a.cartao?1:0)-(b.cartao?1:0)))); // labs149: reforço reordena, saldo/CORS vão pro fim
  // labs152 (log labs152): resto intercalado por empresa — ordenar
  // tudo pelo placar empilhava seis da mesma empresa de titular e
  // uma alta demanda derrubava a formação inteira.
  const restoOrdenado = semCartaoPrimeiro(resto);
  const porEmpresaResto = new Map();
  for (const a of restoOrdenado) {
    if (!porEmpresaResto.has(provedor(a))) porEmpresaResto.set(provedor(a), []);
    porEmpresaResto.get(provedor(a)).push(a);
  }
  const restoIntercalado = [];
  let sobrou = true;
  while (sobrou) {
    sobrou = false;
    for (const filaEmpresa of porEmpresaResto.values()) {
      if (filaEmpresa.length) { restoIntercalado.push(filaEmpresa.shift()); sobrou = true; }
    }
  }
  return { candidatos: [...semCartaoPrimeiro(porEmpresa), ...restoIntercalado], duplicadas };
}

export function formarSwarmArmy(agentes = [], opcoes = {}) {
  const teto = clampInt(opcoes.teto, 1, 20, 4);
  const rodadas = clampInt(opcoes.rodadas, 1, 5, 1);
  const escolhas = opcoes.escolhas || {};
  const lista = (agentes || []).filter(a => a && a.provider);
  const porNick = new Map(lista.map(a => [nick(a), a]));
  const { candidatos, duplicadas } = ordenarCandidatos(lista, escolhas, opcoes.placarReforco || {});
  const usados = new Set();
  const gruposUsados = new Set();
  const atribuidos = new Map();

  // labs152 (log labs152 17:02 UTC): titular no máximo 2 da mesma
  // empresa quando há outras empresas vivas — seis Gemini de
  // titular caíram juntas na alta demanda. Sem outra empresa, o
  // teto não deixa posição vazia à toa. Quem sai da titularidade
  // por diversidade fica na rotação, dito na confirmação.
  const empresasVivas = new Set(lista.map(provedor)).size;
  const tetoPorEmpresa = empresasVivas >= 3 ? 2 : empresasVivas === 2 ? 4 : Infinity;
  const titularesPorEmpresa = new Map();
  const rotacaoDiversidade = [];
  const cabeTitular = a => (titularesPorEmpresa.get(provedor(a)) || 0) < tetoPorEmpresa;
  const marcarTitular = a => titularesPorEmpresa.set(provedor(a), (titularesPorEmpresa.get(provedor(a)) || 0) + 1);
  // Escolha explícita da pessoa manda numa posição; a mesma chave
  // não ocupa duas posições nem por escolha salva (labs152), e
  // escolha concentrada além do teto por empresa vai pra rotação.
  for (const pos of POSICOES_SWARM) {
    const escolhido = porNick.get(texto(escolhas[pos.id]));
    if (escolhido && !usados.has(nick(escolhido)) && !gruposUsados.has(grupoExatoSwarm(escolhido))) {
      if (!cabeTitular(escolhido)) { rotacaoDiversidade.push(escolhido); continue; }
      atribuidos.set(pos.id, escolhido);
      usados.add(nick(escolhido));
      gruposUsados.add(grupoExatoSwarm(escolhido));
      marcarTitular(escolhido);
    }
  }
  const fila = candidatos.filter(a => !usados.has(nick(a)) && !gruposUsados.has(grupoExatoSwarm(a)));
  for (const pos of POSICOES_SWARM) {
    if (atribuidos.has(pos.id)) continue;
    let idx = fila.findIndex(cabeTitular);
    if (idx < 0) idx = 0;
    const a = fila.splice(idx, 1)[0];
    if (!a) break;
    atribuidos.set(pos.id, a);
    usados.add(nick(a));
    gruposUsados.add(grupoExatoSwarm(a));
    marcarTitular(a);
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
    formacao, ordem, foraTeto, vazias, reservas, duplicadas, rotacaoDiversidade,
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
  // Auditoria labs157: a mesma chave não ocupa duas posições nem
  // entrando de substituta — reserva com a chave de OUTRA titular
  // (não a que falhou) fica fora, mesmo se escolhida como reserva.
  // Antes só a duplicada de quem falhou era barrada e a reserva
  // queimava a mesma cota da titular em dobro (campo labs150).
  const gruposOutrasTitulares = new Map();
  for (const x of formacao || []) {
    if (!x.agente || x.posicao?.id === posicaoId) continue;
    const g = grupoExatoSwarm(x.agente);
    if (!gruposOutrasTitulares.has(g)) gruposOutrasTitulares.set(g, new Set());
    gruposOutrasTitulares.get(g).add(nick(x.agente));
  }
  const candidatos = (reservas || []).filter(a => {
    if (!a?.provider || tentaram.has(nick(a))) return false;
    // A própria agente fora pelo teto pode se mover pra posição;
    // outra agente com a mesma chave, não.
    const donasDaChave = gruposOutrasTitulares.get(grupoExatoSwarm(a));
    if (donasDaChave && [...donasDaChave].some(n => n !== nick(a))) return false;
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

// Substituta do benchmark (labs152, log labs150): a mesma IA não
// é nomeada para duas posições, empresa fora por saldo/CORS/auth
// nunca é nomeada de novo na sessão, quem já chamou não repete e
// outra empresa viva entra primeiro. Sem empresa viva: null, a
// posição fica faltante declarada, sem fingir fala.
export function escolherSubstitutaBenchmark({
  reservas = [], jaChamaram = [], nomeadas = [], tentaram = [],
  empresasFora = new Set(), empresaFalhou = '', gruposUsados = [],
} = {}) {
  const fora = empresasFora instanceof Set ? empresasFora : new Set(empresasFora || []);
  const chamaram = new Set(jaChamaram || []);
  const jaNomeadas = new Set(nomeadas || []);
  const jaTentaram = new Set(tentaram || []);
  // Auditoria labs157: apelido diferente com a mesma chave de quem
  // já chamou ou já está nomeada não volta — grupo exato usado
  // barra igual ao apelido (uma chamada por chave no benchmark).
  const gruposJaUsados = new Set(gruposUsados || []);
  const candidatos = (reservas || []).filter(a =>
    a?.provider
    && !fora.has(provedor(a))
    && !chamaram.has(nick(a))
    && !jaNomeadas.has(nick(a))
    && !jaTentaram.has(nick(a))
    && !gruposJaUsados.has(grupoExatoSwarm(a)));
  if (!candidatos.length) return null;
  const ordenados = [...candidatos].sort((a, b) =>
    ((empresaFalhou && provedor(a) === empresaFalhou) ? 1 : 0)
    - ((empresaFalhou && provedor(b) === empresaFalhou) ? 1 : 0));
  return ordenados[0];
}

// Formação não perde agente configurado em silêncio (labs152, log
// labs150 16:47 UTC: só duas Gemini na formação, cinco vazias e as
// outras empresas sumiram sem explicação — estavam fora por
// saldo/CORS da rodada anterior e o anúncio era deduplicado).
// Quem está fora aparece com empresa, contagem e motivo real, e
// formação curta diz onde colar mais chaves. Nada é apagado.
export function linhasForaFormacao(fora = [], { titulares = 0, vazias = 0 } = {}) {
  const linhas = [];
  const grupos = new Map();
  for (const a of fora || []) {
    if (!a) continue;
    const empresa = nomeProvedor(a);
    const motivo = texto(a.motivo) || 'fora desta sessão';
    const chave = empresa + '|' + motivo;
    grupos.set(chave, { empresa, motivo, n: (grupos.get(chave)?.n || 0) + 1 });
  }
  if (grupos.size) {
    linhas.push('Fora desta sessão, sem gastar chamada: '
      + [...grupos.values()].map(g => `${g.empresa} ×${g.n} (${g.motivo})`).join(' · ')
      + '. Não sumiram: continuam configuradas e guardadas, nada foi apagado.');
    linhas.push('Para voltar: confira saldo, chave ou relay da empresa, ou cole as chaves de novo na caixa única “cole suas chaves, uma por linha”, no topo da Sala.');
  }
  if (vazias > 0) {
    linhas.push(`Formação curta: ${titulares} IA(s) ligada(s) para 7 posições, ${vazias} vazia(s). Cole mais chaves de outras empresas na caixa única “cole suas chaves, uma por linha” para encher a formação, sem apagar guardado nem chaves.`);
  }
  return linhas;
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

export function fichaPosicaoSwarm(posicao, { achados = [], links = [], benchmark = false, filaLeitura = [] } = {}) {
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
    ...(filaLeitura.length ? [
      'Fila NÃO LIDO compartilhada da formação inteira (todas leem juntas, sem repetir):',
      ...filaLeitura.map(x => '- ' + x.item + ' = ' + x.estado + (x.quem ? ' (' + x.quem + ')' : '') + (x.motivo ? ' — ' + x.motivo : '')),
      'Pegue o primeiro item NÃO LIDO ou TRUNCADO que ninguém leu ainda e leia esse. Declare item a item no formato exato: Leitura: <item> = LIDO | TRUNCADO | NÃO LIDO | IMPOSSÍVEL <motivo>. Não lido vira tarefa da próxima posição/substituta até tudo estar lido ou impossível com motivo. Link sozinho não é leitura.',
    ] : []),
    'Nenhuma IA fica quieta: ciência, aguardo, eco, “concordo” sem informação nova e resposta vazia não cumprem a posição.',
    'Objetivo final: cuspir um pacote Swarm, uma cápsula respondendo à Muse. Resposta sem BLOCO-CÁPSULA completo NÃO cumpre a posição e chama substituta.',
    'Responda só neste formato completo, sem monossílabo e sem só conclusão:',
    'BLOCO-CÁPSULA',
    `ID: SWARM-${p.id.toUpperCase()}-01`,
    `Posição: ${p.nome}`,
    'Recebido: o que você recebeu da mula, da ficha e do disparador',
    'Mudou: o que a sua posição muda ou acrescenta',
    'Passa: achado numerado curto para a próxima posição atacar ou construir',
    'Postura: concordo com motivo e acréscimo | discordo com contraexemplo | parcial dizendo o que falta',
    'Informação nova: uma informação que ainda não estava na rodada',
    'Fato: só o que tem evidência localizada',
    'Relato: o que foi relatado, sem virar fato',
    'Hipótese: o que pode ser, sem prova ainda',
    'Invenção: o que seria inventar e você não afirma',
    'Natureza: fato × relato × hipótese × invenção, separando cada afirmação',
    'Sete níveis: fato; mecanismo; causa; consequência; alternativa; risco/limite; decisão/próxima prova',
    'Patch/teste: PATCH-SWARM completo abaixo quando houver código, ou “sem patch nesta posição” com o teste/prova que falta',
    'Leitura: <item> = LIDO/TRUNCADO/NÃO LIDO ou IMPOSSÍVEL <motivo> (uma linha por item da fila)',
    'PROVA-LEITURA: "<trecho literal curto, copiado exatamente do material que você recebeu>" — a Sala confere o trecho contra o material mandado; se não bater, vira NÃO LIDO e a posição não cumpre. Link sozinho não é leitura.',
    'NÃO LIDO: o que continua faltando ler para a próxima pegar',
    'Risco: o que pode quebrar',
    'Próxima prova: a menor prova que decide',
    'CONCLUSAO: resolvido | nao resolvido | medir no aparelho | decisao do gustavo',
    'DECISAO-GUSTAVO:',
    'pagina',
    'A última linha é exatamente pagina. DECISAO-GUSTAVO fica em branco.',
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
    ...(benchmark ? ['Benchmark: uma chamada por IA; se você falhar, outra entra na mesma posição pela rotação, dentro do teto.'] : []),
    '=== FIM DA FICHA DA POSIÇÃO ===',
  ].join('\n');
}

// Coordenação anti-deriva (auditoria do Ruflo oficial, 17/12/2026;
// ideia geral reimplementada, nenhum código copiado): a Sala já
// tinha sete posições, teto, substituta e fila NÃO LIDO, mas a
// topologia e o checkpoint ficavam implícitos. Aqui viram plano
// puro e visível antes de gastar: hierarquia curta com guardião
// conferindo o enquadre, memória compartilhada só no pacote da
// mula/fila NÃO LIDO, circuito abre em teto/eco/erro sem
// substituta e consenso continua não sendo prova. Gustavo decide.
export function planoCoordenacaoSwarm(resultado = {}, opcoes = {}) {
  const teto = clampInt(opcoes.teto ?? resultado?.teto, 1, 20, 4);
  const rodadas = clampInt(opcoes.rodadas ?? resultado?.rodadas, 1, 5, 1);
  return {
    topologia: 'hierarquica',
    coordenadora: 'guardiao',
    maxAgentes: Math.min(teto, POSICOES_SWARM.length),
    rodadas,
    checkpointAposCadaPosicao: true,
    memoriaCompartilhada: 'pacote-da-mula-e-fila-nao-lido',
    circuitoAbreEm: [
      'teto', 'eco-ou-sem-informacao-nova', 'erro-sem-substituta',
      'parar-tudo',
    ],
    roteamento: [
      'deterministico-local', 'configurada-gratis-ou-barata',
      'forte-so-com-justificativa',
    ],
    consensoEhProva: false,
    decide: 'Gustavo',
    gastaChamadas: 0,
  };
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
  const diversidade = resultado?.rotacaoDiversidade || [];
  if (diversidade.length) linhas.push('Na rotação por diversidade: ' + diversidade.map(linhaAgente).join(' · ')
    + ' — titular no máximo 2 da mesma empresa quando há outras empresas vivas, pra uma alta demanda não derrubar a formação inteira; entram como substitutas na rotação, sem apagar chave nem guardado.');
  const duplicadas = resultado?.duplicadas || [];
  if (duplicadas.length) linhas.push('Duplicadas exatas fora da formação automática: ' + duplicadas.map(nick).join(' · ')
    + ' — só entram se você escolher na formação/reserva.');
  linhas.push(`Máximo de chamadas: ${teto}. Cada chamada de empresa gasta token da sua chave; madame local gera no aparelho sem fichinha.`);
  linhas.push('Coordenação anti-deriva: topologia hierárquica curta, guardião confere o enquadre, checkpoint depois de cada posição e memória compartilhada só no pacote da mula e na fila NÃO LIDO; circuito abre no teto, em eco/sem informação nova ou erro sem substituta. Consenso não é prova; Gustavo decide.');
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
    'Anti-deriva: hierarquia curta, checkpoint por posição; consenso não prova. Gustavo decide.',
    'Nenhuma fica quieta: cada posição devolve um BLOCO-CÁPSULA completo para a Muse, terminando em pagina; sem cápsula não cumpre a posição.',
    'Cada IA tem até 2 minutos digitando, com relógio visível e Parar tudo sempre; depois disso a substituta entra na mesma posição.',
    'Isto é pesquisa e código open-source autorizado pelo Gustavo: podem ler links públicos e declarar LIDO/NÃO LIDO, escrever patch completo e teste, revisar, discordar e procurar documentação oficial, dentro das regras da empresa de cada uma.',
    'Erro, recusa, falta de API, eco ou monossílabo chama substituta na mesma posição, sem brigar. Resposta útil vira o disparador da próxima.',
    'Gustavo decide. Posição 1, pode conectar e começar.',
  );
  return linhas.join('\n');
}

const normalizar = s => texto(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const palavras = s => new Set(normalizar(s).split(' ').filter(w => w.length > 2));

// Fila NÃO LIDO compartilhada: todas veem o que falta ler,
// dividem sem repetir e a próxima pega o não lido da anterior.
// Só fecha quando tudo está LIDO ou IMPOSSÍVEL com motivo.
export function criarFilaLeitura(itens = []) {
  return [...new Set((itens || []).map(texto).filter(Boolean))]
    .map(item => ({ item, estado: 'NÃO LIDO', quem: '', motivo: '' }));
}
export function atualizarFilaLeitura(fila = [], textoFala = '', quem = '', material = '') {
  const t = String(textoFala || '');
  const prova = material ? provaLeitura(t, material) : { ok: false };
  return (fila || []).map(x => {
    if (x.estado === 'LIDO' || x.estado === 'IMPOSSÍVEL') return x;
    // labs149: prova literal aprovada contra o material mandado
    // marca o pacote da mula LIDO, placar e cápsula sem divergir.
    if (prova.ok && x.item === 'pacote da mula')
      return { ...x, estado: 'LIDO', quem: texto(quem) || x.quem, motivo: 'prova de leitura aprovada' };
    const esc = x.item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Aceita "Leitura: item = LIDO" e lista "- item = LIDO"
    // (formato real das cápsulas Gemini de campo 15/12 12:39).
    const m = t.match(new RegExp('(?:Leitura:\\s*|[-*•]\\s*)' + esc + '\\s*=\\s*(LIDO|TRUNCADO|N[ÃA]O LIDO|IMPOSS[ÍI]VEL)\\b([^\\n]*)', 'i'));
    if (!m) return x;
    const bruto = m[1].toUpperCase();
    const estado = bruto.startsWith('IMPOSS') ? 'IMPOSSÍVEL' : bruto.startsWith('N') ? 'NÃO LIDO' : bruto;
    const motivo = texto(m[2]).replace(/^[-—:]\s*/, '');
    if (estado === 'IMPOSSÍVEL' && !motivo) return x; // impossível sem motivo não fecha
    if (estado === 'LIDO' && material && !provaLeitura(t, material).ok)
      return { ...x, estado: 'NÃO LIDO', quem: texto(quem) || x.quem, motivo: 'declarou LIDO sem prova que bate: NÃO LIDO' };
    return { ...x, estado, quem: texto(quem) || x.quem, motivo };
  });
}
export function placarLeitura(fila = []) {
  const lista = fila || [];
  const lidos = lista.filter(x => x.estado === 'LIDO').length;
  const impossiveis = lista.filter(x => x.estado === 'IMPOSSÍVEL').length;
  const faltam = lista.filter(x => x.estado !== 'LIDO' && x.estado !== 'IMPOSSÍVEL');
  return {
    total: lista.length, lidos, impossiveis, faltam,
    fechada: lista.length > 0 && faltam.length === 0,
    texto: 'leitura: ' + lidos + '/' + lista.length + ' lido(s)'
      + (impossiveis ? ', ' + impossiveis + ' impossível(is) com motivo' : '')
      + (faltam.length ? '; faltam ler: ' + faltam.map(x => x.item + ' (' + x.estado + ')').join(' · ') : '; fila de leitura fechada'),
  };
}

// BLOCO-CÁPSULA completo: ID, posição, recebido/mudou/passa,
// fato/relato/hipótese/invenção, sete níveis, patch/teste,
// NÃO LIDO, risco, próxima prova, DECISAO-GUSTAVO em branco e
// pagina como última linha. Faltou um campo = não cumpre.
export function extrairCapsulaSwarm(textoFala = '') {
  const t = texto(textoFala);
  const inicio = t.search(/^BLOCO-C[ÁA]PSULA\s*$/im);
  if (inicio < 0) return '';
  const bloco = t.slice(inicio).trim();
  const linhas = bloco.split('\n').map(l => l.trim()).filter(Boolean);
  if (linhas[linhas.length - 1] !== 'pagina') return '';
  const tem = re => re.test(bloco);
  const decisao = bloco.match(/^DECISAO-GUSTAVO:[ \t]*(.*)$/im);
  const ok = tem(/^ID:\s*\S+/im) && tem(/^Posi[cç][aã]o:\s*\S+/im)
    && tem(/^Recebido:\s*\S+/im) && tem(/^Mudou:\s*\S+/im) && tem(/^Passa:\s*\S+/im)
    && tem(/^Fato:\s*\S+/im) && tem(/^Relato:\s*\S+/im)
    && tem(/^Hip[oó]tese:\s*\S+/im) && tem(/^Inven[cç][aã]o:\s*\S+/im)
    && tem(/sete n[ií]veis\s*:/i) && tem(/patch\/teste\s*:|PATCH-SWARM/i)
    && tem(/N[ÃA]O LIDO\s*:/i) && tem(/^Risco:\s*\S+/im)
    && tem(/^Pr[oó]xima prova:\s*\S+/im)
    && decisao && !decisao[1].trim();
  return ok ? bloco : '';
}

export function montarPacoteCapsulas(pacotes = [], posicoes = [], filaLeitura = []) {
  const lista = (pacotes || []).filter(x => x && texto(x.texto));
  const linhas = ['PACOTE SWARM PARA A MUSE — cápsulas por posição', ''];
  if (!lista.length) linhas.push('Nenhuma cápsula completa ainda nesta sessão.');
  for (const x of lista) {
    linhas.push('## ' + texto(x.posicao || 'posição') + ' · ' + texto(x.agente || 'IA'), '', texto(x.texto), '');
  }
  const comCapsula = new Set(lista.map(x => texto(x.posicao)));
  const faltantes = (posicoes || []).filter(x => { const n = texto(x.nome || x.posicao); return n && !comCapsula.has(n); });
  if (faltantes.length) {
    linhas.push('Posições sem cápsula completa: ' + faltantes.map(x => texto(x.nome || x.posicao)).join(' · '));
    for (const x of faltantes)
      linhas.push('- ' + texto(x.nome || x.posicao) + ' — faltante: ' + (texto(x.motivo || x.mudou) || texto(x.estado) || 'sem substituta viva dentro do teto'));
    linhas.push('');
  }
  if ((filaLeitura || []).length) {
    linhas.push('## Placar de leitura (fila NÃO LIDO compartilhada)');
    for (const x of filaLeitura) linhas.push('- ' + x.item + ' = ' + x.estado + (x.quem ? ' (' + x.quem + ')' : '') + (x.motivo ? ' — ' + x.motivo : ''));
    linhas.push(placarLeitura(filaLeitura).texto, '');
  }
  // labs149 ciclo de pacotes: o próximo nasce do log/placar, com
  // as posições faltantes primeiro e sem repetir o já respondido.
  linhas.push('## Próximo pacote (nasce deste log e do placar)');
  if (faltantes.length) linhas.push('- Primeiro as posições faltantes: ' + faltantes.map(x => texto(x.nome || x.posicao)).join(' · ') + '.');
  if (comCapsula.size) linhas.push('- Sem repetir o já respondido: ' + [...comCapsula].join(' · ') + ' já cuspiram cápsula; só entram de novo como substitutas ou revisando o novo.');
  const restantes = (filaLeitura || []).filter(x => x.estado !== 'LIDO' && x.estado !== 'IMPOSSÍVEL');
  if (restantes.length) linhas.push('- Fila de leitura que continua: ' + restantes.map(x => x.item + ' (' + x.estado + ')').join(' · ') + '.');
  linhas.push('- Quem respondeu cápsula completa com prova aprovada sobe no placar de reforço e entra primeiro; saldo/CORS/erro repetido descem e vão pro fim da fila, sem apagar chave nem guardado.', '');
  linhas.push('DECISAO-GUSTAVO:', 'pagina');
  return linhas.join('\n');
}


// labs148: declaração LIDO sozinha não vale. Quem diz que leu
// cita trecho literal curto do material recebido; a Sala confere
// contra o texto que ela mesma mandou. Não bateu = NÃO LIDO.
export function provaLeitura(textoFala = '', material = '') {
  const m = String(textoFala || '').match(/PROVA-LEITURA\s*:\s*["“]([^"”\n]{24,200})["”]/i);
  if (!m) return { ok: false, trecho: '', motivo: 'sem PROVA-LEITURA com trecho literal' };
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const trecho = norm(m[1]);
  const generico = /^(assunto|tarefa|recebido|pacote|responda)\b/i.test(trecho);
  const ok = trecho.length >= 24 && !generico && norm(material).includes(trecho);
  return { ok, trecho, motivo: ok ? 'trecho bate com o material mandado' : 'trecho não bate com o material mandado: NÃO LIDO' };
}

// labs149 campo 12:42: cápsula completa não é cápsula verdadeira.
// Canal/endereço afirmado que não está no material mandado é
// invenção detectável: não cumpre, penaliza no reforço e o
// próximo pacote corrige sem repetir. Declarar NÃO LIDO não é
// afirmar: linha de leitura fica fora da conferência.
export function detectarInvencaoDetectavel(textoFala = '', material = '') {
  const mat = String(material || '');
  if (!mat) return '';
  const linhas = String(textoFala || '').split('\n')
    .filter(l => !/N[ÃA]O LIDO|TRUNCADO|PROVA-LEITURA/i.test(l));
  const t = linhas.join('\n');
  for (const m of t.matchAll(/#[a-z0-9_-]{2,}/gi))
    if (!mat.includes(m[0])) return 'canal ' + m[0] + ' afirmado sem estar no material mandado';
  for (const m of t.matchAll(/https?:\/\/[^\s)"']+/gi)) {
    const url = m[0].replace(/[.,;:]$/, '');
    if (!mat.includes(url)) return 'endereço ' + url + ' afirmado sem estar no material mandado';
  }
  if (/\bcanal (de )?irc\b/i.test(t) && !/\birc\b/i.test(mat))
    return 'canal IRC afirmado sem estar no material mandado';
  return '';
}

export function avaliarFalaSwarm(textoFala = '', anteriores = [], opcoes = {}) {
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
  // labs148: sem BLOCO-CÁPSULA completo não cumpre a posição.
  const capsula = extrairCapsulaSwarm(t);
  if (!capsula) {
    return { cumpre: false, motivo: 'sem-capsula-completa', postura, informacaoNova, eco, silencio: false, placar };
  }
  if (opcoes.material) {
    const prova = provaLeitura(t, opcoes.material);
    if (!prova.ok) return { cumpre: false, motivo: 'leitura-nao-provada: ' + prova.motivo, postura, informacaoNova, eco: false, silencio: false, placar, prova };
  }
  const invencao = opcoes.material ? detectarInvencaoDetectavel(t, opcoes.material) : '';
  if (invencao) { placar.erro = 1; return { cumpre: false, motivo: 'invencao-detectavel: ' + invencao, postura, informacaoNova, eco: false, silencio: false, placar, capsula }; }
  placar.informacaoNova = 1;
  return { cumpre: true, motivo: 'ok', postura, informacaoNova, eco: false, silencio: false, placar, capsula };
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

// Reforço no placar (labs148): estado=agente/empresa/posição,
// ação=chamar, recompensa=cápsula completa+prova aprovada sobe;
// erro repetido/prova fraca/monossílabo desce e vai pro fim da
// fila. Sem porcentagem inventada, sem apagar chave/guardado.
export function recompensaPlacar(evento = '') {
  return ({ capsulaCompleta: 2, provaAprovada: 2, informacaoNova: 1,
    provaFraca: -2, erroRepetido: -2, invencao: -2, monossilabo: -1, eco: -1, erro: -1 })[evento] ?? 0;
}
export function aplicarReforco(placar = {}, empresa = '', evento = '') {
  const chave = texto(empresa);
  if (!chave) return { ...(placar || {}) };
  return { ...(placar || {}), [chave]: (placar?.[chave] || 0) + recompensaPlacar(evento) };
}
export function ordenarPorPlacar(agentes = [], placar = {}) {
  return [...agentes].sort((a, b) =>
    (placar[b.provider] || 0) - (placar[a.provider] || 0));
}
export function resumoReforco(placar = {}) {
  const linhas = Object.entries(placar).map(([e, p]) => e + ': ' + (p > 0 ? '+' : '') + p);
  return 'Reforço no placar (estado, ação, recompensa): ' +
    (linhas.join(' · ') || 'sem eventos ainda') +
    '. Quem sobe entra primeiro na próxima formação; quem desce vai pro fim da fila, sem apagar chave. Qualidade/economia NÃO MEDIDAS.';
}
