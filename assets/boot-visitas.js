// Google25: contador de visitas fora do HTML — a CSP da Sala nao
// tem 'unsafe-inline', script inline era bloqueado no navegador.
import { contadorVisitas } from './visitas.js?v=labs177';
contadorVisitas('sala', document.querySelector('[data-visitas]'));
