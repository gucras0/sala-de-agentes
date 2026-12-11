// Contador de visitas agregado e anônimo (modalidade jovem: estatística
// pública agregada). Só o total do site: sem IP, nome, fingerprint,
// conteúdo ou chave. Respeita "não enviar estatística" deste aparelho,
// Do Not Track e Global Privacy Control. Uma visita por sessão; o
// número na tela atualiza a cada minuto conforme o pessoal entra.
const API = 'https://tradutor-livros-rpg-api.guca0.workers.dev';
export function contadorVisitas(site, el) {
  if (!el || !site) return;
  const cn = navigator.connection;
  if (cn && (cn.saveData || /^(slow-)?2g$/.test(cn.effectiveType || ''))) return;
  const desligado = () => {
    try {
      if (localStorage.getItem(site + '-sem-estatisticas') === '1') return true;
      if (localStorage.getItem('tradutor-sem-estatisticas') === '1') return true;
    } catch {}
    return navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  };
  const mostrar = n => {
    if (typeof n !== 'number' || !isFinite(n)) return;
    el.textContent = '👁 ' + n.toLocaleString('pt-BR') + (n === 1 ? ' visita' : ' visitas');
    el.title = 'Contador agregado e anônimo: só o total, sem IP nem fingerprint.';
  };
  const ler = () => fetch(API + '/v1/visitas', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(j => mostrar(j?.porSite?.[site]?.visitas))
    .catch(() => {});
  try {
    if (!desligado() && !sessionStorage.getItem(site + '-visita-contada')) {
      sessionStorage.setItem(site + '-visita-contada', '1');
      const aparelho = innerWidth < 700 ? 'celular' : innerWidth < 1100 ? 'tablet' : 'computador';
      fetch(API + '/v1/stats/event', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ events: [{ event: 'visita', site, dia: new Date().toISOString().slice(0, 10), aparelho }] })
      }).then(() => setTimeout(ler, 25000)).catch(() => {});
    }
  } catch {}
  ler();
  setInterval(() => { if (!document.hidden) ler(); }, 60000);
}
