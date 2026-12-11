// labs124: novidade/eco Unicode (russo/chinês/hebraico) + três
// contadores de storage conferidos (dia/bolso/janela).
// Antes: palavras() apagava tudo fora de [a-z0-9] — fala em russo,
// chinês ou hebraico tinha novidade 0 sempre (parada por "nada
// muda" depois de 2 falas, eco nunca detectado) e a verificação
// pós-escrita só conferia o bolso (dia/janela podiam não salvar).
import assert from 'node:assert/strict';
import { novidadeFala, registrarChamadaComCap, lerOrcamentoDia,
  lerOrcamentoBolso, lerJanelaChamadas, ORCAMENTO_DIA_KEY,
  ORCAMENTO_BOLSOS_KEY, JANELA_KEY } from '../assets/fichinhas.js';
import { normalizeText, isEcho, parseConclusion } from '../assets/chat.js';
import { similarity } from '../assets/benchmark-madames.js';

const RU = 'машинное обучение требует больших данных для обучения модели и проверки результата';
const RU2 = 'океанские глубины скрывают странных рыб растения и древние затонувшие корабли';
const ZH = '机器学习模型需要大量数据进行训练和验证结果';
const ZH2 = '海洋深处生活着许多奇怪的鱼类和植物群落';
const HE = 'למידת מכונה דורשת נתונים רבים לאימון המודל ובדיקת התוצאה';
const HE2 = 'מעמקי האוקיינוס מסתירים דגים מוזרים צמחים וספינות עתיקות';
const HE_NIQQUD = 'לְמִידַת מְכוֹנָה דּוֹרֶשֶׁת נְתוּנִים רַבִּים לְאִמּוּן הַמּוֹדֶל וּבְדִיקַת הַתּוֹצָאָה';

for (const [nome, fala, outra] of [['russo', RU, RU2], ['chinês', ZH, ZH2], ['hebraico', HE, HE2]]) {
  assert.ok(novidadeFala(fala, []) > 0.9, nome + ': fala nova é novidade');
  assert.ok(novidadeFala(fala, [fala]) < 0.15, nome + ': repetir não é novidade');
  assert.ok(novidadeFala(outra, [fala]) > 0.5, nome + ': assunto novo tem novidade');
  assert.equal(isEcho(fala, [fala]), true, nome + ': eco detectado');
  assert.equal(isEcho(outra, [fala]), false, nome + ': fala diferente não é eco');
  assert.ok(similarity(fala, fala) >= 0.85, nome + ': similarity do benchmark enxerga');
  assert.ok(similarity(outra, fala) < 0.85, nome + ': similarity não confunde assunto novo');
}
// hebraico com niqqud (vogais) = mesma fala sem niqqud
assert.ok(novidadeFala(HE_NIQQUD, [HE]) < 0.15, 'niqqud não vira palavra nova');
assert.equal(isEcho(HE_NIQQUD, [HE]), true, 'eco com niqqud detectado');
// russo: ё e е são a mesma palavra pra régua
assert.ok(novidadeFala('ещё один важный результат проверки модели данных сегодня', ['еще один важный результат проверки модели данных сегодня']) < 0.15, 'ё=е');
// português continua igual: acento não vira palavra nova
assert.ok(novidadeFala('tradução automática preserva números nomes datas moedas sempre', ['traducao automatica preserva numeros nomes datas moedas sempre']) < 0.15, 'acento PT igual');
assert.equal(parseConclusion('CONCLUSAO: decisao do gustavo'), 'decisao do gustavo');
assert.ok(normalizeText(RU).includes('машинное'), 'normalizeText guarda cirílico');
assert.ok(normalizeText(ZH).includes('机器学习'), 'normalizeText guarda chinês');
assert.ok(normalizeText(HE).includes('למידת'), 'normalizeText guarda hebraico');

// três contadores: sucesso grava dia+bolso+janela; falha em
// QUALQUER um dos três lança StorageNaoSalvouError (antes só o
// bolso era conferido — dia/janela falhando furava cap silencioso).
const storeFalha = (chaveFalha) => {
  const m = new Map();
  return { m, getItem: k => m.get(k) ?? null,
    setItem: (k, v) => { if (k === chaveFalha) throw new Error('QuotaExceeded'); m.set(k, v); } };
};
for (const chave of [ORCAMENTO_DIA_KEY, ORCAMENTO_BOLSOS_KEY, JANELA_KEY]) {
  const s = storeFalha(chave);
  assert.throws(() => registrarChamadaComCap(s, 'g', { capDia: 99, capJanela: 99 }),
    e => e.name === 'StorageNaoSalvouError' && e.code === 'STORAGE_NAO_SALVOU',
    'falha em ' + chave + ' lança, não mente "salvou"');
}
{
  const s = storeFalha(null);
  const agora = new Date(2026, 11, 11, 12, 0, 0);
  registrarChamadaComCap(s, 'g', { capDia: 99, capJanela: 99, agora });
  registrarChamadaComCap(s, 'g', { capDia: 99, capJanela: 99, agora });
  assert.equal(lerOrcamentoDia(s, agora), 2, 'contador do dia gravou');
  assert.equal(lerOrcamentoBolso(s, 'g', agora), 2, 'contador do bolso gravou');
  assert.equal(lerJanelaChamadas(s, agora.getTime()), 2, 'contador da janela gravou');
}
console.log('unicode-novidade labs124 ok');
