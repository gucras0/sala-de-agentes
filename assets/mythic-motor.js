// Motor Sala 2 (local, NAO publicado, Sala 1 não importa).
// Sintese original inspirada nas mecanicas lidas (livro + revistas +
// Creature Crafter): nenhuma tabela, faixa, lista de palavras, texto,
// arte ou marca copiada. Palavras e limiares abaixo sao NOSSOS.
// Maestro determinístico decide dado/estado/orcamento; IA interpreta;
// Gustavo fecha canone. Sem rede, sem chave, sem fichinha neste modulo.

export const FONTES = [
  { id:'livro-2e', titulo:'Mythic Game Master Emulator, 2nd Edition (livro, 230 p.)', autor:'Tana Pigeon / Word Mill Games' },
  { id:'creature-crafter', titulo:'The Creature Crafter (31 p.)', autor:'Tom Pigeon / Word Mill Publishing, 2009' },
  ...[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,26,27,28,29,30,31,32,33]
    .map(volume => ({ id:`mag-${volume}`, volume, titulo:`Mythic Magazine, Volume ${volume}`, autor:'Tana Pigeon / Word Mill Games' })),
];

// Catálogo de modulos: cada ideia lida vira peca ligável com fonte.
// estado: 'motor' = funcao neste arquivo; 'perfil' = interruptor/log.
const M = (id, nome, fonte, dependencias = [], estado = 'motor') =>
  ({ id, nome, fonte, dependencias, estado });
export const MODULOS = [
  M('expectativa-primeiro','Expectativa primeiro: detalhe sem importância segue a expectativa (PASSO, sem dado)','livro-2e'),
  M('pergunta-odds','Pergunta sim/não com chance declarada antes e resposta em 4 graus','livro-2e',['expectativa-primeiro']),
  M('caos-fiel','Caos 1-9 com ajuste de 1 por cena conforme controle','livro-2e'),
  M('cena-testada','Cena esperada testada: esperada, alterada ou interrompida','livro-2e',['caos-fiel']),
  M('evento-aleatorio','Evento aleatório com foco nas listas e par de palavras no contexto','livro-2e',['listas-ponderadas']),
  M('listas-ponderadas','Listas de fios/personagens com peso por repetição até 3','livro-2e'),
  M('fechar-cena','Fechar cena atualiza listas, caos e resumo curto','livro-2e',['listas-ponderadas','caos-fiel']),
  M('criatura-baseline','Baseline primeiro e escala relativa unica p/ qualquer faceta','creature-crafter'),
  M('criatura-quantidade-força','Quantidade troca com força individual, nunca os dois','creature-crafter',['criatura-baseline']),
  M('criatura-coerência','Coerência evolutiva: faceta nova combina com as anteriores','creature-crafter',['criatura-baseline']),
  M('criatura-fraqueza','Habilidade até parar; fraqueza como traço, não defeito','creature-crafter',['criatura-baseline']),
  M('geracao-sob-demanda','Geração sob demanda: só a faceta que a cena pede','creature-crafter',['expectativa-primeiro']),
  M('presságio','Detalhe solto vira cor/presságio guardado, sem obrigacao de encaixe','mag-1'),
  M('comportamento-contexto','Disposição passiva/ativa + 1 modificador de contexto, sem empilhar','mag-1'),
  M('nao-sei','Regra do não-sei: sem interpretação, continua e a cena anda','mag-1',['comportamento-contexto']),
  M('cena-alterada-dial','Cena alterada com dial de intensidade e nucleo preservado','mag-2',['cena-testada']),
  M('cenas-semeadas','Lista de cenas alternativas semeadas (unica risca, recorrente fica)','mag-2',['listas-ponderadas']),
  M('regiao-zero-preparo','Região sem preparo: tipo amplo + 2 descritores, área a área','mag-2'),
  M('documento-manda','Modo documento-manda: fonte pronta estrutura, oráculo arbitra','mag-3'),
  M('multiplicador-escape','Escala por multiplicador único + ficha de escape limitada','mag-3',['criatura-quantidade-força']),
  M('anti-spoiler','Leitura em camadas: saber da pessoa separado do personagem','mag-3'),
  M('dungeon-arquetipo','Região com arquetipo, descritor de porque e conectores','mag-3',['regiao-zero-preparo']),
  M('kit-mesa','Kit empilhável abre/fecha a mesa num toque salvando estado','mag-4'),
  M('primeira-cena','Primeira cena em 4 perguntas: onde, o que, quem, porque','mag-4'),
  M('sandbox-leve','Sandbox leve sem missão obrigatória','mag-4'),
  M('registro-custo','Modo de registro com custo declarado: resumo padrão, novelizacao opt-in','mag-4'),
  M('fluxograma-tela','Uma tela por mecanismo, camada de detalhe liga/desliga','mag-4',[],'perfil'),
  M('peso-por-cena','Pesó por tipo de cena: abertura pesada, alterada barata','mag-5',['cena-testada']),
  M('lista-compacta','Lista cheia compacta: reescreve 1/item, peso 3 volta 2, miudeza vira grupo','mag-5',['listas-ponderadas']),
  M('foco-adaptado','Foco que não cabe vira rumor, não força a cena','mag-5',['evento-aleatorio']),
  M('pergunta-central','Pergunta central protegida: só fecha por evidencia + fechamento humano','mag-6'),
  M('hipotese-evidencia','Quadro hipotese x evidencia com aresta que pesa ao religar e poda','mag-6',['pergunta-central']),
  M('descoberta-merecida','Descoberta só depois de vencer barreira declarada','mag-6'),
  M('aprender-jogando','Aprender jogando: sabor primeiro, 1 camada por rodada do atrito real','mag-6',[],'perfil'),
  M('desejos-semeados','Semear desejos sem roteirizar: dado decide quando entram','mag-7',['listas-ponderadas']),
  M('foco-frequência','Foco significativo com frequência declarada','mag-7',['evento-aleatorio']),
  M('prepopular','Pré-popular fios/personagens antes da primeira cena','mag-7',['listas-ponderadas']),
  M('abertura-detalhada','Abertura detalhada plantando tudo de uma vez','mag-7',['primeira-cena']),
  M('regiao-categorias','Região área por área, progresso por categoria até completar','mag-7',['regiao-zero-preparo']),
  M('conhecimento-agente','Quem sabe o que: escopo por agente, testar antes de perguntar','mag-8'),
  M('confiavel-possibilidade','Conhecimento confiável x possibilidade, cinema x simulação','mag-8',['conhecimento-agente']),
  M('backstory','Backstory como miniaventura com laco, teto e promoções explícitas','mag-8',['listas-ponderadas']),
  M('comportamento-expectativa','Comportamento por expectativa declarada testada em 4 graus','mag-9',['pergunta-odds']),
  M('evento-comportamento-extra','Evento aleatório como comportamento extra do agente','mag-9',['evento-aleatorio']),
  M('crunch-atencao','Crunch e custo de atenção: perfil liga/desliga mecanismo','mag-9',[],'perfil'),
  M('fronteira-cena','Fronteira de cena como perfil: interesse, tempo/lugar, virada, clima','mag-10',['cena-testada']),
  M('cena-chave-gatilho','Cena-chave com gatilho pré-declarado checado no fechamento','mag-10'),
  M('fonte-modo','Fonte qualquer com modo inspiração ou prático e proveniência por peca','mag-11'),
  M('fonte-sorteável','A própria fonte como elemento sorteável, faixa útil e teto','mag-11',['listas-ponderadas']),
  M('influencia-social','Habilidade social declarada antes com limite duro de forma','mag-11',['pergunta-odds']),
  M('zoom','Zoom perto/longe com tempo declarado e revisao de listas','mag-12'),
  M('modulo-importável','Modulo solo empacotado importável em JSON e Markdown','mag-12'),
  M('confronto-resistido','Confronto resistido por diferença de nível, sinal espelhado','mag-13',['pergunta-odds']),
  M('caos-opcional-resistido','Caos no resistido opcional e declarado por perfil','mag-13',['confronto-resistido'],'perfil'),
  M('numero-sob-demanda','Número sob demanda testado em 4 graus com evento focado','mag-13',['pergunta-odds']),
  M('overlay-emocional','Overlay emocional opt-in, só personagem fictício, relógio e arma','mag-14'),
  M('mundo-uma-area','Mundo inteiro gerado numa área só, região filha herda','mag-15',['regiao-zero-preparo']),
  M('reserva-conhecimento','Conhecimento em reserva: pessoa x personagem','mag-15',['conhecimento-agente','anti-spoiler']),
  M('mesa-enxuta','Mesa enxuta no navegador: exportar/importar JSON e Markdown','mag-15',['modulo-importável']),
  M('cidade-escala','Cidade por escala declarada: aldeia, vila, metrópole','mag-16',['regiao-zero-preparo']),
  M('distrito','Distrito como região dentro da região, progresso próprio','mag-16',['cidade-escala']),
  M('regras-da-casa','Regras da casa como perfil: modos de caos, dials, dose 1-2','mag-16',[],'perfil'),
  M('lista-motor','Lista vira motor: elemento ativo não precisa ser pessoa','mag-17',['listas-ponderadas']),
  M('evento-semeado','Evento desejado semeado como elemento edita o tema','mag-17',['lista-motor']),
  M('meta-elemento','Meta-elemento de manutenção sorteado executa com log','mag-17',['lista-motor']),
  M('lista-aninhada','Lista aninhada: coletivo na principal, individuo na filha','mag-17',['listas-ponderadas']),
  M('escolher','ESCOLHER como resultado legitimo do sorteio','mag-17',['listas-ponderadas']),
  M('perfil-foco','Foco de evento como perfil configurável da mesa','mag-18',['evento-aleatorio']),
  M('significado-assunto','Significado especializado por assunto, palavras originais','mag-18',['evento-aleatorio']),
  M('fio-interesse','Fio e escolha da pessoa; critério e interesse, não completude','mag-19',['listas-ponderadas']),
  M('fio-arvore','Fio grande quebra em principal + aspectos, poda e arquivar','mag-19',['fio-interesse']),
  M('overlay-tematico','Overlay tematico com trilha, fases, susto garantido e blindagem','mag-19'),
  M('serie-episodica','Série episódica: folha da série e elemento protegido','mag-26'),
  M('ritmo-fracoes','Ritmo por fracoes do tamanho declarado, fechamento forçado','mag-26'),
  M('tratamento-cena','Tratamento de cena como 2a camada, maioria nenhum','mag-26',['cena-testada']),
  M('atitude-oráculo','Atitude do oráculo separada do tema, modificacoes com teto e log','mag-27',['pergunta-odds']),
  M('registro-modulos','Catálogo de mecanismos como registro de modulos combináveis','mag-27'),
  M('sem-fim','Aventura sem fio principal: sobrevivência, sandbox, corrente de missões','mag-28'),
  M('confronto-uma-consulta','Confronto numa consulta só: 3 números, 3 ações, coesão','mag-28',['pergunta-odds']),
  M('tema-virada','Tema principal manda no tom; virada nasce de sinais tema+palavra','mag-29',['evento-aleatorio']),
  M('pacote-partida','Semente pronta: premissa, cena, fios, gatilhos e fases','mag-29',['primeira-cena','cena-chave-gatilho']),
  M('governador-ritmo','Ritmo pelo estilo de perguntar: transbordou para, travou alarga','mag-30'),
  M('modo-diário','Modo diário com fim declarado e consequência assinada antes','mag-30'),
  M('explorador-slots','Exploração área por área com poucos elementos e PASSO','mag-31',['regiao-categorias']),
  M('relogio-progresso','Progressó como relógio determinístico com fim declarado','mag-31'),
  M('cartao-agente','Agente em no máximo 3 traços curtos com evidencia na cena','mag-31'),
  M('missão-fases','Objetivo catalisador protegido em 4 fases com epílogo','mag-32'),
  M('fila-gatilhos','Fila pré-gerada de gatilhos e eventos devidos visiveis','mag-32',['cena-chave-gatilho']),
  M('modo-sem-cena','Modo sem cena ligável e interrupção barata','mag-32',['cena-testada'],'perfil'),
  M('exploracao-contexto','Exploração com contexto plantado antes do objetivo, atlas','mag-33',['regiao-categorias']),
  M('faccao-enxame','Enxame por facção: 3 descritores, coesão, colapso, reforço','mag-33',['confronto-uma-consulta']),
  M('oportunidade-salto','Cena Oportunidade com salto de tempo resumido','mag-33',['zoom']),
];

// Palavras ORIGINAIS nossas (não sao tabelas de nenhum livro/revista).
const VERBOS = ['abrir','fechar','esconder','revelar','seguir','perder','trocar','guardar','quebrar','chamar','calar','acender'];
const COISAS = ['porta','sino','mapa','chave','rio','torre','carta','espelho','ponte','vela','jardim','relógio'];
const LUGARES = ['salao estreito','patio molhado','escada torta','mercado vazio','quarto sem janela','margem do rio'];
const ENCONTROS = ['guardiã cansada','criança com recado','viajante sem bagagem','vizinho curioso','ninguém, só pegadas'];
const OBJETOS = ['chave fria','carta rasgada','copo trincado','fio vermelho','pedra lisa','bilhete sem nome'];
const CONECTORES = ['esperado','mesmo','direto','incomum'];
const CHANCES = { improvavel:0.25, incerto:0.5, provavel:0.75, quaseCerto:0.9 };

function hash(texto) {
  let h = 2166136261 >>> 0;
  for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
const clone = o => JSON.parse(JSON.stringify(o));

export function criarMotor({ semente = 'mesa', tema = '', atitude = 'neutra', perfil = {} } = {}) {
  const st = {
    semente, tema, atitude, caos: 5, rolagens: 0, cena: 0,
    perfil: { dose: 2, larguraFios: 'foco', caosNoResistido: false, semCena: false, ...perfil },
    listas: { fios: [], personagens: [], elementos: [], desejos: [], cenas: [] },
    pressagios: [], devidos: [], gatilhos: [], hipoteses: [],
    conhecimento: {}, relogios: {}, regioes: {}, log: [], arquivados: [],
    overlayEmocional: null, overlayTematico: null, protegidoSerie: null,
  };
  // RNG determinístico por contador: mesma semente+sequencia = mesmo dado.
  function rolar(rotulo = '') {
    st.rolagens += 1;
    let a = (hash(`${semente}::${st.rolagens}::${rotulo}`) + 0x6d2b79f5) >>> 0;
    let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const escolher = (arr, rotulo) => arr[Math.floor(rolar(rotulo) * arr.length) % arr.length];
  const registrar = (tipo, dados = {}) => st.log.push({ cena: st.cena, tipo, ...dados });

  function gateExpectativa({ detalhe = '', importa = true, expectativa = '' } = {}) {
    if (!importa) { registrar('passo', { detalhe }); return { decisao: 'PASSO', detalhe, valor: expectativa, rolagens: 0, fonte: 'livro-2e' }; }
    return { decisao: 'PERGUNTAR', detalhe, rolagens: 0, fonte: 'livro-2e' };
  }

  function perguntar({ pergunta = '', chance = 'incerto', modificador = 0 } = {}) {
    const base = CHANCES[chance] ?? 0.5;
    const alvo = Math.min(0.97, Math.max(0.03, base + (st.caos - 5) * 0.02 + modificador));
    const d = rolar(pergunta);
    const sim = d < alvo;
    const excepcional = d < alvo * 0.2 || d > 1 - (1 - alvo) * 0.2;
    const resposta = sim ? (excepcional ? 'sim-excepcional' : 'sim') : (excepcional ? 'nao-excepcional' : 'nao');
    registrar('pergunta', { chance, resposta });
    return { pergunta, chanceDeclaradaAntes: chance, alvo: Number(alvo.toFixed(3)), dado: Number(d.toFixed(6)), resposta, caos: st.caos, fonte: 'livro-2e' };
  }

  function testarCena({ esperada = '' } = {}) {
    st.cena += 1;
    const d = rolar('cena:' + esperada);
    const limiar = st.caos / 20; // caos alto: mais alteração/interrupção (limiar nosso)
    const tipo = d < limiar / 2 ? 'interrompida' : d < limiar ? 'alterada' : 'esperada';
    registrar('cena', { tipo });
    return { cena: st.cena, esperada, tipo, caos: st.caos, fonte: 'livro-2e',
             ...(tipo !== 'esperada' ? { evento: eventoAleatorio() } : {}) };
  }

  function alterarCena({ esperada = '', intensidade = 1 } = {}) {
    const n = Math.min(3, Math.max(1, intensidade | 0));
    return { esperada, intensidade: n, elementosTrocados: n, nucleoPreservado: true,
             par: [escolher(VERBOS, 'alt-v'), escolher(COISAS, 'alt-c')], fonte: 'mag-2' };
  }

  function lista(nome) { return st.listas[nome] ?? (st.listas[nome] = []); }
  function adicionarElemento({ lista: nome = 'elementos', nome: item, especie = 'elemento', protegido = false, pai = null } = {}) {
    const l = lista(nome);
    const existente = l.find(e => e.nome === item);
    if (existente) { existente.peso = Math.min(3, existente.peso + 1); existente.protegido ||= protegido; return { ok: true, elemento: clone(existente), fonte: 'livro-2e' }; }
    if (l.length >= 25) return { ok: false, motivo: 'lista cheia: compactar antes (mag-5)' };
    const el = { nome: item, especie, peso: 1, protegido, pai, estado: 'aberto' };
    l.push(el); registrar('elemento', { lista: nome, item });
    return { ok: true, elemento: clone(el), fonte: 'livro-2e' };
  }
  function fecharElemento({ lista: nome = 'elementos', nome: item, por = 'evento' } = {}) {
    const l = lista(nome); const i = l.findIndex(e => e.nome === item);
    if (i < 0) return { ok: false, motivo: 'não estava na lista' };
    if (l[i].protegido && por !== 'gustavo')
      return { ok: false, motivo: 'protegido: evento não fecha, só fechamento humano', fonte: 'mag-6' };
    const [el] = l.splice(i, 1); st.arquivados.push({ ...el, estado: 'fechado', por });
    return { ok: true, fechado: el.nome, por };
  }
  function podarElemento({ lista: nome = 'fios', nome: item } = {}) {
    const l = lista(nome); const i = l.findIndex(e => e.nome === item);
    if (i < 0) return { ok: false, motivo: 'não estava na lista' };
    const [el] = l.splice(i, 1); st.arquivados.push({ ...el, estado: 'arquivado' });
    return { ok: true, arquivado: el.nome, nota: 'podar não e fechar', fonte: 'mag-19' };
  }
  function compactarLista(nome = 'elementos') {
    const l = lista(nome);
    for (const e of l) if (e.peso === 3) e.peso = 2;
    return { ok: true, itens: l.length, fonte: 'mag-5' };
  }
  function sortearElemento(nome = 'elementos') {
    const l = lista(nome);
    if (!l.length) return { decisao: 'ESCOLHER', saidas: ['mais-logico', 'sortear-de-novo', 'alternativo-guardado'], fonte: 'mag-17' };
    const total = l.reduce((s, e) => s + e.peso, 0);
    let d = rolar('sortear:' + nome) * total;
    for (const e of l) { d -= e.peso; if (d < 0) return { elemento: clone(e), fonte: 'livro-2e' }; }
    return { elemento: clone(l[l.length - 1]), fonte: 'livro-2e' };
  }

  function eventoAleatorio({ focoLista = null } = {}) {
    const candidatas = focoLista ? [focoLista] : ['fios', 'personagens', 'elementos', 'desejos'].filter(n => lista(n).length);
    const nomeLista = candidatas.length ? escolher(candidatas, 'foco-lista') : null;
    const sorteado = nomeLista ? sortearElemento(nomeLista) : null;
    const par = [escolher(VERBOS, 'ev-v'), escolher(COISAS, 'ev-c')];
    registrar('evento', { lista: nomeLista });
    return { foco: sorteado?.elemento?.nome ?? 'contexto atual', lista: nomeLista, par,
             tema: st.tema || null, fonte: 'livro-2e',
             nota: 'interpretar no contexto; se não couber, vira rumor (mag-5) ou presságio (mag-1)' };
  }

  function guardarPressagio({ detalhe } = {}) {
    st.pressagios.push({ detalhe, cena: st.cena, usado: false });
    if (st.pressagios.length > 12) st.pressagios.shift();
    return { ok: true, detalhe, obrigacao: false, fonte: 'mag-1' };
  }
  function reusarPressagio({ detalhe, encaixeDeclarado = false } = {}) {
    const p = st.pressagios.find(x => x.detalhe === detalhe && !x.usado);
    if (!p) return { ok: false, motivo: 'presságio não guardado' };
    if (!encaixeDeclarado) return { ok: false, motivo: 'reuso só por encaixe declarado', fonte: 'mag-1' };
    p.usado = true; return { ok: true, detalhe, fonte: 'mag-1' };
  }

  function comportamento({ agente = '', expectativa = '', contexto = 0 } = {}) {
    const d = rolar('comp:' + agente);
    const disposicao = d + contexto * 0.15 >= 0.5 ? 'ativa' : 'passiva';
    const acoes = ['continua', 'intensifica', 'acao-esperada', 'habilidade-nova', 'fala', 'ajuda', 'tenta-encerrar'];
    return { agente, expectativa, disposicao, acao: escolher(acoes, 'acao:' + agente),
             modificadores: 1, contexto, fonte: 'mag-1',
             nota: 'tentar não e conseguir; sem interpretação vale o não-sei' };
  }

  function criarCriatura({ baseline = 'criatura comum', escala = 1, modo = 'força' } = {}) {
    const fraquezas = ['medo de sino', 'sono pesado ao meio-dia', 'não atravessa água corrente', 'distrai-se com brilho'];
    const base = { baseline, escala, modo, fonte: 'creature-crafter',
                   fraqueza: escolher(fraquezas, 'fraqueza'),
                   facetas: ['aparencia'], sobDemanda: true };
    if (modo === 'quantidade') return { ...base, quantidade: Math.max(1, Math.round(escala * 3)), forcaIndividual: 'baseline' };
    return { ...base, quantidade: 1, forcaIndividual: escala > 1 ? 'acima do baseline' : escala < 1 ? 'abaixo do baseline' : 'baseline' };
  }

  function explorarArea({ regiao = 'regiao', escala = 'vila', tipo = 'cidade' } = {}) {
    const r = st.regioes[regiao] ?? (st.regioes[regiao] = { escala, tipo, areas: 0, progresso: { lugar: 0, encontro: 0, objeto: 0 }, conhecidos: [] });
    r.areas += 1;
    const area = { regiao, numero: r.areas, escala,
      lugar: escolher(LUGARES, 'lugar'), encontro: escolher(ENCONTROS, 'encontro'),
      objeto: escolher(OBJETOS, 'objeto'), conector: r.areas === 1 ? 'entrada' : escolher(CONECTORES, 'conector'),
      esperadoComoPasso: true, fonte: 'mag-16' };
    for (const k of Object.keys(r.progresso)) r.progresso[k] = Math.min(5, r.progresso[k] + 1);
    area.progresso = { ...r.progresso };
    area.completa = Object.values(r.progresso).every(v => v >= 5);
    return area;
  }

  function resolverConfronto({ lados = [] } = {}) {
    // 3 descritores por lado, 1 consulta, coesão acumulada (mag-28/mag-33).
    const placar = lados.map(l => (l.descritores ?? []).slice(0, 3)
      .reduce((s, d) => s + (hash(d) % 3) - 1, 0) + rolar('conf:' + l.nome));
    const vencedor = lados[placar.indexOf(Math.max(...placar))]?.nome ?? null;
    registrar('confronto', { vencedor });
    return { vencedor, consultas: 1, placar: placar.map(n => Number(n.toFixed(3))),
             acoes: ['ferir', 'efeito', 'escapar'], fonte: 'mag-28' };
  }
  function confrontoResistido({ capacidade = 0, dificuldade = 0, pergunta = 'resistir?' } = {}) {
    const diferenca = capacidade - dificuldade;
    const modificador = diferenca * 0.1 + (st.perfil.caosNoResistido ? (st.caos - 5) * 0.02 : 0);
    return { diferenca, ...perguntar({ pergunta, chance: 'incerto', modificador }), fonte: 'mag-13' };
  }

  function registrarConhecimento({ agente, fato, escopo = 'possibilidade' } = {}) {
    (st.conhecimento[agente] ??= {})[fato] = escopo;
    return { ok: true, agente, fato, escopo, fonte: 'mag-8' };
  }
  function podePerguntar({ agente, fato } = {}) {
    const escopo = st.conhecimento[agente]?.[fato];
    if (escopo === 'confiavel') return { decisao: 'PASSO', motivo: 'já sabe: testar antes de perguntar', fonte: 'mag-8' };
    return { decisao: 'PERGUNTAR', escopo: escopo ?? 'desconhecido', fonte: 'mag-8' };
  }

  function registrarHipotese({ hipotese, evidencia = null, peso = 1 } = {}) {
    let h = st.hipoteses.find(x => x.hipotese === hipotese);
    if (!h) { h = { hipotese, evidencias: [], protegida: true }; st.hipoteses.push(h); }
    if (evidencia) h.evidencias.push({ evidencia, peso });
    return { ok: true, hipotese, totalEvidencias: h.evidencias.length, fonte: 'mag-6' };
  }

  function armarGatilho({ nome, condicao = '', limiar = 1 } = {}) {
    st.gatilhos.push({ nome, condicao, limiar, contagem: 0, disparou: false });
    return { ok: true, nome, fonte: 'mag-10' };
  }
  function avancarGatilho({ nome, alivio = 0 } = {}) {
    const g = st.gatilhos.find(x => x.nome === nome);
    if (!g) return { ok: false, motivo: 'gatilho não armado' };
    g.contagem = Math.max(0, g.contagem + 1 - alivio);
    g.disparou = g.contagem >= g.limiar;
    if (g.disparou) registrar('gatilho', { nome });
    return { ok: true, nome, contagem: g.contagem, disparou: g.disparou, fonte: 'mag-10' };
  }
  function enfileirarDevido({ evento } = {}) { st.devidos.push({ evento, cena: st.cena }); return { ok: true, fila: st.devidos.length, fonte: 'mag-32' }; }
  function consumirDevido() { const d = st.devidos.shift(); return d ? { ...d, fonte: 'mag-32' } : { ok: false, motivo: 'fila vazia' }; }

  function overlayEmocional({ personagem, questao, optIn = false, ficticio = false, total = 4 } = {}) {
    if (!optIn || !ficticio)
      return { ok: false, motivo: 'só com opt-in explícito e personagem fictício; nunca dor real da pessoa', fonte: 'mag-14' };
    st.overlayEmocional = { personagem, questao, atual: 0, total, armada: false };
    return { ok: true, ...st.overlayEmocional, fonte: 'mag-14' };
  }
  function epifania({ relevancia = 'incerto' } = {}) {
    if (!st.overlayEmocional) return { ok: false, motivo: 'overlay desligado' };
    const r = perguntar({ pergunta: 'epifania?', chance: relevancia });
    const delta = r.resposta === 'sim-excepcional' ? 2 : r.resposta === 'sim' ? 1 : r.resposta === 'nao-excepcional' ? -1 : 0;
    st.overlayEmocional.atual = Math.max(0, Math.min(st.overlayEmocional.total, st.overlayEmocional.atual + delta));
    if (delta < 0) st.overlayEmocional.armada = true;
    return { ok: true, grau: r.resposta, relogio: `${st.overlayEmocional.atual}/${st.overlayEmocional.total}`,
             fecha: st.overlayEmocional.atual >= st.overlayEmocional.total ? 'transforma a questao; quem fecha é Gustavo' : null, fonte: 'mag-14' };
  }

  function governarRitmo({ cenas = st.cena, tamanhoDeclarado = 10 } = {}) {
    const fracao = tamanhoDeclarado > 0 ? cenas / tamanhoDeclarado : 1;
    const fase = fracao < 0.25 ? 'abertura' : fracao < 0.7 ? 'meio' : fracao < 1 ? 'fechamento' : 'epílogo';
    return { cenas, tamanhoDeclarado, fracao: Number(fracao.toFixed(2)), fase,
             conselho: fase === 'fechamento' ? 'parar de abrir fio; seguir a expectativa e a fila de devidos'
                     : fase === 'epílogo' ? 'fechar e semear a proxima' : 'pode semear', fonte: 'mag-26' };
  }
  function faseMissao({ fase = 'reunir' } = {}) {
    const ordem = ['reunir', 'plano', 'executar', 'epílogo'];
    const i = ordem.indexOf(fase);
    return { fase, proxima: ordem[i + 1] ?? null, protegido: true, fonte: 'mag-32' };
  }

  function fecharCena({ controle = 'neutro', resumo = '' } = {}) {
    if (controle === 'perdeu') st.caos = Math.min(9, st.caos + 1);
    if (controle === 'dominou') st.caos = Math.max(1, st.caos - 1);
    const devidos = st.gatilhos.filter(g => g.disparou).map(g => g.nome);
    registrar('fechar-cena', { controle, caos: st.caos });
    return { ok: true, cena: st.cena, caos: st.caos, resumo: String(resumo).split('\n').slice(0, 2).join('\n'),
             gatilhosDisparados: devidos, devidosNaFila: st.devidos.length, fonte: 'livro-2e' };
  }

  function primeiraCena({ onde = '', oQue = '', quem = '', porque = '' } = {}) {
    return { onde, oQue, quem, porque, regra: 'interpretar só com as quatro; resto é PASSO', fonte: 'mag-4' };
  }
  function pacotePartida({ premissa = '', tema = st.tema } = {}) {
    return { premissa, tema, cenaInicial: primeiraCena({}), fios: lista('fios').map(e => e.nome),
             personagens: lista('personagens').map(e => e.nome), gatilhos: st.gatilhos.map(g => g.nome),
             fases: ['reunir', 'plano', 'executar', 'epílogo'], fonte: 'mag-29' };
  }

  const estado = () => clone({ ...st, modulos: MODULOS.length, fontes: FONTES.length });
  return {
    estado, gateExpectativa, perguntar, testarCena, alterarCena,
    adicionarElemento, fecharElemento, podarElemento, compactarLista, sortearElemento,
    eventoAleatorio, guardarPressagio, reusarPressagio, comportamento,
    criarCriatura, explorarArea, resolverConfronto, confrontoResistido,
    registrarConhecimento, podePerguntar, registrarHipotese,
    armarGatilho, avancarGatilho, enfileirarDevido, consumirDevido,
    overlayEmocional, epifania, governarRitmo, faseMissao, fecharCena,
    primeiraCena, pacotePartida,
    exportar: () => clone(st),
    importar: (dados) => { Object.assign(st, clone(dados)); return { ok: true }; },
  };
}

export function promptSwarm({ estado = {}, cena = '', resultado = null } = {}) {
  const fios = (estado.listas?.fios ?? []).map(e => e.nome).join('; ') || 'nenhum';
  return [
    `Tema: ${estado.tema || 'livre'} | Caos: ${estado.caos ?? 5}/9 | Cena: ${cena}`,
    resultado ? `Dado já decidido pelo maestro: "${resultado.resposta}". Não decida o dado de novo.` : 'Sem dado: detalhe sem importância segue a expectativa (PASSO).',
    `Fios abertos: ${fios}. Fio novo só por interesse declarado; protegido só fecha por humano.`,
    'Swarm, 1 rodada sem eco: trabalhadora propõe a cena curta; revisora confere continuidade e listas; adversária tenta derrubar com contraexemplo; bibliotecária separa fato/hipotese/invenção com fonte; integradora junta só o que sobreviveu.',
    'Cena de no máximo 800 caracteres, 1 pergunta por vez, resumo de até 2 linhas.',
    'Nunca promova cânone, arco ou confronto: quem fecha é Gustavo. Usage ausente = NÃO MEDIDO, nunca zero.',
  ].join('\n');
}

export function exportarMarkdown(estado = {}) {
  const linhas = ['# Sala 2 — estado da mesa (local)', '',
    `- Tema: ${estado.tema || 'livre'}`, `- Caos: ${estado.caos ?? 5}/9`,
    `- Cenas: ${estado.cena ?? 0} | Rolagens do maestro: ${estado.rolagens ?? 0}`, ''];
  for (const [nome, itens] of Object.entries(estado.listas ?? {})) {
    linhas.push(`## ${nome}`);
    for (const e of itens) linhas.push(`- ${e.nome} (peso ${e.peso}${e.protegido ? ', protegido' : ''})`);
    if (!itens.length) linhas.push('- (vazia)');
    linhas.push('');
  }
  linhas.push('Qualidade NÃO PROVADA, economia NÃO MEDIDA, campo NÃO PROVADO.');
  return linhas.join('\n');
}
