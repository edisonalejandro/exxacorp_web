// Pulpo geométrico v2: tentáculos como espirales de Euler (la curvatura crece de forma lineal),
// para que salgan del cuerpo y se enrosquen hacia afuera en la punta.
import fs from 'fs';
const R = (d) => (d * Math.PI) / 180;
const f = (n) => n.toFixed(1);

export function spine({ x, y, h0, L, k0, k1, steps = 160 }) {
  const pts = [[x, y, R(h0)]]; let th = R(h0); const ds = L / steps;
  for (let i = 1; i <= steps; i++) {
    const s = (i - 0.5) * ds; const k = k0 + (k1 - k0) * (s / L);
    th += R(k) * ds; x += Math.cos(th) * ds; y += Math.sin(th) * ds; pts.push([x, y, th]);
  }
  return pts;
}
function tentacle(o) {
  const p = spine(o), n = p.length - 1, A = [], B = [];
  p.forEach(([x, y, th], i) => {
    const t = i / n; const w = (o.w1 ?? 3) + (o.w0 - (o.w1 ?? 3)) * Math.pow(1 - t, o.e ?? 1.1);
    const nx = -Math.sin(th), ny = Math.cos(th);
    A.push([x + nx * w / 2, y + ny * w / 2]); B.push([x - nx * w / 2, y - ny * w / 2]);
  });
  const [ex, ey] = p[n];
  return 'M' + [...A, [ex, ey], ...B.reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}
const mirror = (d) => d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (_, c, x, y) => `${c}${f(600 - +x)} ${y}`);

export const LEFT = [
  { name: 'superior', x: 232, y: 326, h0: 206, L: 320, k0: 1.05, k1: -2.7, w0: 46 },
  { name: 'lateral',  x: 246, y: 372, h0: 160, L: 290, k0: -0.35, k1: 2.6, w0: 46 },
  { name: 'frontal',  x: 284, y: 396, h0: 100, L: 260, k0: -0.45, k1: 2.2, w0: 42 },
];

export function octopus({ ink, bg, left = LEFT, cut = 9, guides = false }) {
  const A = { r: 150, dx: 32, cy: 252 };
  const apexY = A.cy - Math.sqrt(A.r ** 2 - A.dx ** 2);
  const lx = 300 + A.dx + A.r * Math.cos(R(156)), ly = A.cy + A.r * Math.sin(R(156));
  const head = `M266 398 L${f(lx)} ${f(ly)} A${A.r} ${A.r} 0 0 1 300 ${f(apexY)} A${A.r} ${A.r} 0 0 1 ${f(600 - lx)} ${f(ly)} L334 398 Z`;
  const eyeL = 'M214 290 L282 322 L276 338 L224 316 Z';
  const st = `stroke="${bg}" stroke-width="${cut}" paint-order="stroke" stroke-linejoin="round"`;
  // De atrás hacia adelante: el superior queda al fondo y el frontal encima; los cortes separan solo tentáculo de tentáculo.
  const t = left.map((s) => tentacle(s));
  const paths = t.flatMap((d) => [d, mirror(d)]).map((d) => `<path d="${d}" fill="${ink}" ${st}/>`).join('');
  let g = '';
  if (guides) for (const s of left) { const p = spine(s); const sp = 'M' + p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L'); g += `<path d="${sp}" fill="none" stroke="#7c3aed" stroke-width="1.4"/><path d="${mirror(sp)}" fill="none" stroke="#7c3aed" stroke-width="1.4"/>`; }
  return `<g>${paths}<path d="${head}" fill="${ink}"/><path d="${eyeL}" fill="${bg}"/><path d="${mirror(eyeL)}" fill="${bg}"/>${g}</g>`;
}

if (process.argv[2] === 'test') {
  const svg = (o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 20 640 640" width="640" height="640"><rect x="0" y="0" width="600" height="700" fill="${o.bg}"/>${octopus(o)}</svg>`;
  fs.writeFileSync('v2.svg', svg({ ink: '#0d0b14', bg: '#ece9f7' }));
  fs.writeFileSync('v2g.svg', svg({ ink: '#0d0b14', bg: '#ece9f7', guides: true }));
}
