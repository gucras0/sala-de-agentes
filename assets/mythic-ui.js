// Ligacao visivel Mythic x Swarm (Sala 2, local, NAO publicado).
// Pagina separada (sala2.html); a Sala 1 (chat.html) nao importa isto.
// Botao unico liga/desliga num toque; desligado = painel removido da tela.
// Sem rede, sem fichinha: o dado e o da ponte deterministica.
import { criarPonte, salvarEstado, restaurarEstado } from './mythic-ponte.js';
import { validarFolha } from './mythic-folha.js';
import { criarMotor, MODULOS, FONTES, promptSwarm, exportarMarkdown } from './mythic-motor.js';

export const TEXTOS = {
  desligado: 'Oráculo Mythic (desligado)',
  ligado: 'Oráculo Mythic (ligado)',
  campo: 'Semente (verbo + substantivo)',
  consultar: 'Consultar oráculo',
  salvar: 'Salvar estado',
  restaurar: 'Restaurar estado',
  fechar: 'Fechar oráculo',
  campoFio: 'Fio (personagem ou assunto)',
  abrirFio: 'Abrir fio',
  fecharFio: 'Fechar fio',
  campoFolha: 'Folha de decisão P1 a P4 (colar aqui)',
  validarFolha: 'Validar folha (não executa nada)',
  checklist: 'Checklist campo frio (6 passos)',
  campoTema: 'Tema da história (opcional)',
  campoPergunta: 'Pergunta sim/não ou cena esperada',
  testarCena: 'Testar cena esperada',
  evento: 'Evento aleatório',
  explorar: 'Explorar uma área',
  promptSwarm: 'Montar prompt Swarm',
  exportar: 'Exportar estado (Markdown)',
};

export const CHECKLIST_FRIO = [
  '1/6 Toque em Oráculo Mythic (desligado) para ligar.',
  '2/6 Consulte a semente abrir baú e toque em Salvar estado.',
  '3/6 Feche o navegador (não limpar dados nem chaves).',
  '4/6 Reabra a Sala 2 com o celular frio.',
  '5/6 Ligue o oráculo e toque em Restaurar estado.',
  '6/6 Confira: mesma semente e mesmo caos. Igual = PASS; diferente = FAIL, sem gastar fichinha.',
];

const rotuloBonito = r => r.replace('nao', 'não');

export function montarOraculo({ documento, raiz, armazenamento }) {
  const ponte = criarPonte();
  const motor = criarMotor({ semente: 'sala2-local' });
  const botao = documento.createElement('button');
  botao.textContent = TEXTOS.desligado;
  botao.setAttribute('aria-pressed', 'false');
  raiz.append(botao);

  const ui = { botao, painel: null, painelRemovido: null, campo: null, saida: null,
               consultar: null, salvar: null, restaurar: null, fechar: null, campoFio: null, abrirFio: null, fecharFio: null, campoFolha: null, validarFolha: null, checklist: null, ponte, motor,
               campoTema: null, campoPergunta: null, testarCena: null, evento: null, explorar: null, promptSwarm: null, exportar: null };

  function desligar() {
    ponte.desligar();
    if (ui.painel) { ui.painel.remove(); ui.painelRemovido = ui.painel; ui.painel = null; }
    botao.textContent = TEXTOS.desligado;
    botao.setAttribute('aria-pressed', 'false');
  }

  function ligar() {
    ponte.ligar();
    const painel = documento.createElement('section');
    painel.setAttribute('aria-label', 'Oráculo Mythic da Sala 2');
    const campo = documento.createElement('input');
    campo.setAttribute('aria-label', TEXTOS.campo);
    campo.setAttribute('placeholder', 'Ex.: abrir baú');
    const consultar = documento.createElement('button'); consultar.textContent = TEXTOS.consultar;
    const salvar = documento.createElement('button'); salvar.textContent = TEXTOS.salvar;
    const restaurar = documento.createElement('button'); restaurar.textContent = TEXTOS.restaurar;
    const fechar = documento.createElement('button'); fechar.textContent = TEXTOS.fechar;
    const campoFio = documento.createElement('input');
    campoFio.setAttribute('aria-label', TEXTOS.campoFio);
    campoFio.setAttribute('placeholder', 'Ex.: baú');
    const abrirFio = documento.createElement('button'); abrirFio.textContent = TEXTOS.abrirFio;
    const fecharFio = documento.createElement('button'); fecharFio.textContent = TEXTOS.fecharFio;
    const campoFolha = documento.createElement('textarea');
    campoFolha.setAttribute('aria-label', TEXTOS.campoFolha);
    campoFolha.setAttribute('placeholder', 'Data: AAAA-MM-DD\nP1 [ ] assino [ ] recuso\nP2 [ ] assino [ ] recuso Teto: __ chamadas\nP3 [ ] assino [ ] recuso\nP4 [ ] assino [ ] recuso');
    const validar = documento.createElement('button'); validar.textContent = TEXTOS.validarFolha;
    const checklist = documento.createElement('button'); checklist.textContent = TEXTOS.checklist;
    const campoTema = documento.createElement('input');
    campoTema.setAttribute('aria-label', TEXTOS.campoTema);
    campoTema.setAttribute('placeholder', 'Ex.: mistério na torre');
    const campoPergunta = documento.createElement('input');
    campoPergunta.setAttribute('aria-label', TEXTOS.campoPergunta);
    campoPergunta.setAttribute('placeholder', 'Ex.: entrar no salão');
    const testarCena = documento.createElement('button'); testarCena.textContent = TEXTOS.testarCena;
    const evento = documento.createElement('button'); evento.textContent = TEXTOS.evento;
    const explorar = documento.createElement('button'); explorar.textContent = TEXTOS.explorar;
    const promptBtn = documento.createElement('button'); promptBtn.textContent = TEXTOS.promptSwarm;
    const exportar = documento.createElement('button'); exportar.textContent = TEXTOS.exportar;
    const saida = documento.createElement('p');
    saida.setAttribute('aria-live', 'polite');
    saida.textContent = 'Motor local: ' + MODULOS.length + ' módulos de ' + FONTES.length + ' fontes citadas. Sem fichinha, sem rede.';
    consultar.addEventListener('click', () => {
      const r = ponte.consultar(campo.value);
      saida.textContent = r.ok
        ? `Resposta do oráculo: ${rotuloBonito(r.resultado.rotulo)}`
        : `Não deu: ${r.motivo}.`;
    });
    salvar.addEventListener('click', () => {
      const r = armazenamento ? salvarEstado(armazenamento, ponte.estado()) : { ok: false, motivo: 'sem armazenamento' };
      saida.textContent = r.ok ? 'Estado salvo neste aparelho.' : `Não salvou: ${r.motivo}.`;
    });
    restaurar.addEventListener('click', () => {
      const r = armazenamento ? restaurarEstado(armazenamento, ponte) : { ok: false, motivo: 'sem armazenamento' };
      saida.textContent = r.ok
        ? `Estado restaurado: ${ponte.estado().semente ?? 'sem semente'} (caos ${ponte.estado().caos}).`
        : `Não restaurou: ${r.motivo}.`;
    });
    abrirFio.addEventListener('click', () => {
      const fio = campoFio.value.trim();
      const r = fio ? ponte.abrirFio(fio) : { ok: false, motivo: 'escreva o fio' };
      saida.textContent = r.ok ? `Fio aberto: ${fio} (${ponte.estado().abertos.length}/3).` : `Não abriu: ${r.motivo}.`;
    });
    fecharFio.addEventListener('click', () => {
      const fio = campoFio.value.trim();
      const r = ponte.fecharFio(fio);
      saida.textContent = r.ok ? `Fio fechado: ${fio} (caos ${ponte.estado().caos}).` : `Não fechou: ${r.motivo}.`;
    });
    validar.addEventListener('click', () => {
      const v = validarFolha(campoFolha.value);
      saida.textContent = v.ok
        ? `Folha válida: ${v.registro}. Assinar não executou nada; D1 ${v.d1FixtureValida ? 'liberado p/ depois' : 'segue travado'}.`
        : `Folha recusada: ${v.motivo}. Nada destravado.`;
    });
    checklist.addEventListener('click', () => { saida.textContent = CHECKLIST_FRIO.join(' '); });
    testarCena.addEventListener('click', () => {
      const r = motor.testarCena({ esperada: campoPergunta.value.trim() || 'cena esperada' });
      saida.textContent = `Cena ${r.cena}: ${r.tipo} (caos ${r.caos}/9)` +
        (r.evento ? `. Evento: foco ${r.evento.foco}, ${r.evento.par.join(' + ')}.` : '. Segue a expectativa (PASSO).');
    });
    evento.addEventListener('click', () => {
      const fio = campoFio.value.trim();
      if (fio) motor.adicionarElemento({ lista: 'fios', nome: fio });
      const r = motor.eventoAleatorio();
      saida.textContent = `Evento: foco ${r.foco}, ${r.par.join(' + ')}. ${r.nota}.`;
    });
    explorar.addEventListener('click', () => {
      const r = motor.explorarArea({ regiao: campoTema.value.trim() || 'cidade', escala: 'vila' });
      saida.textContent = `Área ${r.numero}: ${r.lugar}; ${r.encontro}; ${r.objeto} (conector ${r.conector}).`;
    });
    promptBtn.addEventListener('click', () => {
      saida.textContent = promptSwarm({ estado: motor.estado(), cena: campoPergunta.value.trim() || 'cena' });
    });
    exportar.addEventListener('click', () => { saida.textContent = exportarMarkdown(motor.estado()); });
    fechar.addEventListener('click', desligar);
    painel.append(campo, consultar, campoTema, campoPergunta, testarCena, evento, explorar, promptBtn, exportar, campoFio, abrirFio, fecharFio, salvar, restaurar, campoFolha, validar, checklist, fechar, saida);
    raiz.append(painel);
    Object.assign(ui, { painel, campo, saida, consultar, salvar, restaurar, fechar, campoFio, abrirFio, fecharFio, campoFolha, validarFolha: validar, checklist, campoTema, campoPergunta, testarCena, evento, explorar, promptSwarm: promptBtn, exportar });
    botao.textContent = TEXTOS.ligado;
    botao.setAttribute('aria-pressed', 'true');
  }

  botao.addEventListener('click', () => (ponte.ligada() ? desligar() : ligar()));
  return ui;
}
