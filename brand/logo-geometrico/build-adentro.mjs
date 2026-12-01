import fs from 'fs';
import { octopus } from './gen-adentro.mjs';
const V = {
  claro:  { ink: '#0d0b14', bg: '#ece9f7', word: '#0d0b14' },
  oscuro: { ink: '#ffffff', bg: '#0d0b14', word: '#ffffff' },
  violeta:{ ink: '#ffffff', bg: '#6d28d9', word: '#ffffff' },
};
// Solo el isotipo (SVG vectorial puro, sin fuentes)
for (const [k, o] of Object.entries(V)) {
  fs.writeFileSync(`exxacorp-pulpo-adentro-${k}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 70 540 470" width="540" height="470"><rect x="30" y="70" width="540" height="470" fill="${o.bg}"/>${octopus(o)}</svg>`);
}
fs.writeFileSync('exxacorp-pulpo-adentro-transparente.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 70 540 470" width="540" height="470">${octopus({ ink: '#0d0b14', bg: '#ffffff' })}</svg>`);
// Lockups (isotipo + nombre) como HTML para renderizar con Sora
const lock = (o, guides = false) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Sora;src:url(sora700.woff2) format('woff2');font-weight:700}
html,body{margin:0;background:${o.bg}}
.w{width:800px;height:800px;display:flex;flex-direction:column;align-items:center;justify-content:center}
svg{width:540px;height:470px}
h1{font:700 104px/1 Sora;letter-spacing:-3px;color:${o.word};margin:24px 0 0}
</style><div class="w"><svg viewBox="30 70 540 470">${octopus({ ...o, guides })}</svg><h1>Exxacorp</h1></div>`;
for (const [k, o] of Object.entries(V)) fs.writeFileSync(`lockup-adentro-${k}.html`, lock(o));
fs.writeFileSync('lockup-adentro-construccion.html', lock(V.claro, true));
