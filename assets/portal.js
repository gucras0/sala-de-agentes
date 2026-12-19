// Portal da banda: liga a música sempre (padrão da Sala) e o botão
// pausar/retomar. Integração labs169: trocar o import abaixo por
// './musica.js' se quiser usar o player real da Sala — a assinatura
// createMusic({ enabled }) é a mesma; nesse caso a playlist sorteada
// passa a ser a da Sala, não a do portal.
import { createMusic } from './musica-portal.js?v=labs173';

const music = createMusic({ enabled: true }); // tocando sempre, sem opt-in

const btn = document.getElementById('music-toggle');
btn?.addEventListener('click', () => {
  const on = !music.enabled;
  music.setEnabled(on);
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = on ? '⏸️ Pausar a música' : '▶️ Retomar a música';
});
