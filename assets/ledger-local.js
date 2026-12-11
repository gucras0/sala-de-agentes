// Ledger local opt-in (labs130): contadores fechados no aparelho,
// para decidir com dado mínimo sem vigiar ninguém. Allowlist dura:
// tipo e resultado são enums; qualquer outro campo (conteúdo, chave,
// nome, conversa, livro, IP, fingerprint, id) é descartado na porta.
// Desligado por padrão; DNT/GPC mandam e nem opt-in liga. Nada sai
// do aparelho: sem fetch, sem cookie, apagável apagando a chave.
export const LEDGER_OPTIN_KEY='sala-benchmark-optin';
export const LEDGER_KEY='sala-ledger-local';
export const LEDGER_TIPOS=['intent','outcome','pending','checkpoint'];
export const LEDGER_RESULTADOS=['ok','erro','429','abortada','pendente','confirmado'];
export function ledgerPrivacidadeBloqueia(nav=globalThis.navigator){
  return nav?.doNotTrack==='1'||nav?.doNotTrack==='yes'||nav?.globalPrivacyControl===true;
}
export function ledgerLigado({store,nav}={}){
  if(ledgerPrivacidadeBloqueia(nav))return false;
  try{return store?.getItem(LEDGER_OPTIN_KEY)==='1';}catch{return false;}
}
// Só enum entra; campo extra nunca é copiado (allowlist, não blacklist).
export function ledgerEvento(ev={}){
  if(!LEDGER_TIPOS.includes(ev.tipo))return null;
  const out={tipo:ev.tipo};
  if(LEDGER_RESULTADOS.includes(ev.resultado))out.resultado=ev.resultado;
  return out;
}
export function lerLedger(store){
  try{const r=JSON.parse(store?.getItem(LEDGER_KEY)||'null');
    if(r&&r.v===1&&r.contadores&&typeof r.contadores==='object')return r;}catch{}
  return {v:1,site:'sala',contadores:{}};
}
// Registra 1 evento allowlist se opt-in ligado e sem DNT/GPC.
// Retorna true só se gravou e conferiu; desligado/bloqueado/inválido
// retorna false sem gravar nada. Pending é contador de intent sem
// outcome: quem chama registra 'pending' ao ver pendente órfão.
export function registrarLedger(store,ev,{nav}={}){
  if(!ledgerLigado({store,nav}))return false;
  const e=ledgerEvento(ev); if(!e)return false;
  const chave=e.resultado?e.tipo+':'+e.resultado:e.tipo;
  const led=lerLedger(store);
  led.contadores[chave]=(+led.contadores[chave]||0)+1;
  try{store.setItem(LEDGER_KEY,JSON.stringify(led));}catch{return false;}
  return lerLedger(store).contadores[chave]===led.contadores[chave];
}
export function apagarLedger(store){try{store?.removeItem(LEDGER_KEY);return true;}catch{return false;}}
