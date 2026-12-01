// Pulpo geométrico: cada forma sale de círculos y rectas (estilo silueta plana con cortes en negativo).
import fs from 'fs';
import { spine } from './gen2.mjs';
const R = (d) => (d * Math.PI) / 180;
const f = (n) => n.toFixed(1);

// Tentáculo = franja que sigue una espiral (centro fijo, radio que decrece) y se afina hasta la punta.
function tentacle({ cx, cy, r0, r1, a0, a1, w0, w1 = 2, steps = 60 }) {
  const L = [], Rr = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = R(a0 + (a1 - a0) * t);
    const r = r0 + (r1 - r0) * t;
    const w = w1 + (w0 - w1) * Math.pow(1 - t, 0.9);
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    L.push([cx + (r + w / 2) * Math.cos(a), cy + (r + w / 2) * Math.sin(a)]);
    Rr.push([cx + (r - w / 2) * Math.cos(a), cy + (r - w / 2) * Math.sin(a)]);
  }
  const pts = [...L, ...Rr.reverse()];
  return 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}
// Delantero: espiral de Euler, baja recto y se enrosca hacia afuera en la punta
export const FRONT = { x: 288, y: 366, h0: 94, L: 270, k0: -0.2, k1: 2.0, w0: 40 };
function front(o) {
  const p = spine(o), n = p.length - 1, A = [], B = [];
  p.forEach(([x, y, th], i) => {
    const w = 3 + (o.w0 - 3) * Math.pow(1 - i / n, 1.1);
    const nx = -Math.sin(th), ny = Math.cos(th);
    A.push([x + nx * w / 2, y + ny * w / 2]); B.push([x - nx * w / 2, y - ny * w / 2]);
  });
  return 'M' + [...A, p[n], ...B.reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}
const mirror = (d) => d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (_, c, x, y) => `${c}${f(600 - +x)} ${y}`);

export function octopus({ ink, bg, guides = false }) {
  // Manto en arco ojival: dos círculos que se cruzan en la punta (eco del pulpo facetado original)
  const A = { r: 150, dx: 32, cy: 252 };
  const apexY = A.cy - Math.sqrt(A.r ** 2 - A.dx ** 2);
  const side = (sgn, deg) => [300 - sgn * A.dx + sgn * A.r * Math.cos(R(deg)), A.cy + A.r * Math.sin(R(deg))];
  const [lx, ly] = side(-1, 156).map((v, i) => (i === 0 ? 300 + A.dx + A.r * Math.cos(R(156)) : v));
  const rx = 600 - lx, ry = ly;
  const head = `M258 374 L${f(lx)} ${f(ly)} A${A.r} ${A.r} 0 0 1 300 ${f(apexY)} A${A.r} ${A.r} 0 0 1 ${f(rx)} ${f(ry)} L342 374 Z`;
  const C = { x: 300, y: A.cy, r: A.r };
  const left = [
    // exterior: sale hacia el lado y se enrosca hacia arriba
    { cx: 158, cy: 300, r0: 112, r1: 52, a0: 28, a1: 262, w0: 50 },
    // medio: baja y se enrosca hacia afuera
    { cx: 132, cy: 384, r0: 146, r1: 54, a0: -10, a1: 150, w0: 46 },
  ];
  const fr = front(FRONT);
  const tents = [...left.flatMap((s) => { const d = tentacle(s); return [d, mirror(d)]; }), fr, mirror(fr)];
  const cut = `stroke="${bg}" stroke-width="10" paint-order="stroke" stroke-linejoin="round"`;

  // Ojos: cuñas en negativo, inclinadas hacia el centro (mirada seria)
  const eyeL = 'M214 286 L282 318 L276 334 L224 312 Z';
  const eyeR = mirror(eyeL);
  // Faceta: corte en V en la cabeza, eco del pulpo poligonal original
  const facet = 'M300 118 L300 238';

  let g = '';
  if (guides) {
    const circ = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#7c3aed" stroke-width="1.2" opacity=".55"/>`;
    g += circ(300 + A.dx, A.cy, A.r) + circ(300 - A.dx, A.cy, A.r);
    g += (()=>{const sp='M'+spine(FRONT).map(([x,y])=>`${f(x)} ${f(y)}`).join('L');return `<path d="${sp}" fill="none" stroke="#7c3aed" stroke-width="1.4" opacity=".7"/><path d="${mirror(sp)}" fill="none" stroke="#7c3aed" stroke-width="1.4" opacity=".7"/>`})();
    for (const s of left) { g += circ(s.cx, s.cy, s.r0) + circ(s.cx, s.cy, s.r1) + circ(600 - s.cx, s.cy, s.r0) + circ(600 - s.cx, s.cy, s.r1); }
    g += `<line x1="0" y1="368" x2="600" y2="368" stroke="#7c3aed" stroke-width="1.2" opacity=".55"/><line x1="300" y1="60" x2="300" y2="560" stroke="#7c3aed" stroke-width="1.2" opacity=".55"/>`;
  }
  return `<g>
  ${tents.map((d) => `<path d="${d}" fill="${ink}" ${cut}/>`).join('\n  ')}
  <path d="${head}" fill="${ink}"/>
  <path d="${eyeL}" fill="${bg}"/><path d="${eyeR}" fill="${bg}"/>
  ${g}
</g>`;
}

if (process.argv[2] === 'test') {
  const svg = (o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 60 540 520" width="540" height="520"><rect x="0" y="0" width="600" height="700" fill="${o.bg}"/>${octopus(o)}</svg>`;
  fs.writeFileSync('t1.svg', svg({ ink: '#0d0b14', bg: '#ece9f7' }));
  fs.writeFileSync('t2.svg', svg({ ink: '#0d0b14', bg: '#ece9f7', guides: true }));
}
