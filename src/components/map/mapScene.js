// Pueblo ilustrado y tematizado para maquetas, estados de carga y la vista previa del prototipo.
// En producción AppMap usa MapLibre + OpenStreetMap con la misma API (stops, me, mode).
const W = 1000, H = 700;
const VX = [40, 150, 255, 360, 470, 580, 690, 800, 910];
const HY = [50, 140, 230, 320, 410, 500, 590, 680];
const river = 'M1000 470 C 930 500 905 560 940 610 C 960 640 930 690 880 720 L 1000 720 Z';

export function townScene() {
  let s = `<rect x="-1500" y="-1500" width="4000" height="3700" fill="var(--map-ground)"/>`;
  // manzanas
  for (let i = 0; i < VX.length - 1; i++) for (let j = 0; j < HY.length - 1; j++) {
    const x = VX[i] + 9, y = HY[j] + 9, w = VX[i + 1] - VX[i] - 18, h = HY[j + 1] - HY[j] - 18;
    const park = (i === 4 && j === 3) || (i === 1 && j === 5);
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${park ? 'var(--map-park)' : 'var(--map-block)'}"/>`;
    if (park) for (let k = 0; k < 7; k++) s += `<circle cx="${x + 14 + (k * 37) % (w - 24)}" cy="${y + 14 + (k * 23) % (h - 24)}" r="6" fill="var(--map-park)" stroke="var(--map-label)" stroke-opacity=".18"/>`;
  }
  s += `<path d="${river}" fill="var(--map-water)"/><path d="M0 0 L 110 0 C 70 40 40 60 0 70 Z" fill="var(--map-water)"/>`;
  // calles
  const road = (d, w, c) => `<path d="${d}" stroke="var(--map-road-edge)" stroke-width="${w + 3}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  VX.forEach(x => (s += road(`M${x} -900 V ${H + 900}`, 12, 'var(--map-road)')));
  HY.forEach(y => (s += road(`M-900 ${y} H ${W + 900}`, 12, 'var(--map-road)')));
  s += road('M -20 700 L 1020 30', 20, 'var(--map-avenue)');
  s += road(`M-10 ${HY[3]} H ${W + 10}`, 18, 'var(--map-avenue)');
  const lbl = (x, y, t, r) => `<text x="${x}" y="${y}" ${r ? `transform="rotate(${r} ${x} ${y})"` : ''} font-size="13" font-weight="700" letter-spacing="1.5" fill="var(--map-label)" text-anchor="middle" style="text-transform:uppercase;font-family:var(--font-body)">${t}</text>`;
  s += lbl(520, 368, 'Parque principal') + lbl(205, 548, 'Cancha') + lbl(950, 600, 'Río', -60) + lbl(700, 238, 'Av. Santander', -33) + lbl(250, 312, 'Calle 12');
  s += lbl(480, 184, 'Centro') + lbl(210, 95, 'Las Flores') + lbl(790, 470, 'Villa del Río') + lbl(220, 455, 'El Carmen') + lbl(600, 300, 'San Rafael');
  return s;
}

export const STATE_COLOR = { 'al-dia': 'var(--primary)', atrasado: 'var(--warning)', mora: 'var(--danger)', pagado: 'var(--map-done)' };

export function pin(x, y, color, label, size = 1) {
    return `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0 0 C -4 -10 -16 -16 -16 -28 A 16 16 0 1 1 16 -28 C 16 -16 4 -10 0 0 Z" fill="${color}" stroke="var(--card)" stroke-width="3"/><text x="0" y="-28" fill="#fff" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="central">${label}</text></g>`;
}

export function streetPath(points) {
    if (!points.length) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) d += ` L ${points[i].x} ${points[i - 1].y} L ${points[i].x} ${points[i].y}`;
    return d;
}
