// Періодичні функції (10 клас, § 12): графік і його копія, зсунута праворуч (збіглися — зсув є періодом), хвилі y = sin kx і їх
// період, ламана з періодом на сітці, з якої період читають. Беруть компоненти ZsuvHrafika, HvyliSynusa і тренажери.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { hrafikSvg } from './sitka.ts';

const W = 344;
const LIVO = 14;
const PRAVO = 14;
const r1 = (v: number) => v.toFixed(1);
const TLO = 'stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';
export const napys = (x: number, y: number, t: string, kolir = 'var(--ill-ink)', rozmir = 13, yakir = 'middle', zhyrnyi = true) =>
  `<text x="${r1(x)}" y="${r1(y)}" font-size="${rozmir}"${zhyrnyi ? ' font-weight="700"' : ''} text-anchor="${yakir}" fill="${kolir}" ${TLO}>${t}</text>`;
/** Крива y = f(x) на [a; b]: x у кроках, X і Y — у пікселі. */
export function kryva(f: (x: number) => number, a: number, b: number, X: (x: number) => number, Y: (y: number) => number, styl: string) {
  const n = 480;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return `${r1(X(x))},${r1(Y(f(x)))}`;
  });
  return `<polyline points="${pts.join(' ')}" fill="none" ${styl} stroke-linejoin="round" stroke-linecap="round"/>`;
}
/** Стрілка з двома кінцями між x1 і x2 на висоті y (коротку малюємо без кінців). */
function rozmirna(x1: number, x2: number, y: number, kolir: string) {
  const k = x2 - x1 > 18 ? `<path d="M ${r1(x1)} ${y} l 8 -4.5 v 9 z M ${r1(x2)} ${y} l -8 -4.5 v 9 z" fill="${kolir}"/>` : '';
  return `<line x1="${r1(x1)}" y1="${y}" x2="${r1(x2)}" y2="${y}" stroke="${kolir}" stroke-width="2"/>${k}`;
}

const horb = (u: number, tsentr: number, shyryna: number) => Math.exp(-(((u - tsentr) / shyryna) ** 2));
const zalyshok = (x: number, t: number) => ((x % t) + t) % t;

export type Vyd = 'puls' | 'synus' | 'stezhka';
interface VydHrafika {
  nazva: string;
  /** x — у кроках повзунка. */
  f: (x: number) => number;
  /** Найменший додатний період у кроках; null — функція не періодична, а `forma` — через скільки кроків повторюється лише форма. */
  T: number | null;
  forma?: number;
  /** Скільки кроків на малюнку і до скількох зсуваємо. */
  krokiv: number;
  maks: number;
  yMin: number;
  yMax: number;
  /** Де вершина, від якої міряємо зсув. */
  vershyna: number;
  /** Підписи на осі: [крок, текст]. */
  podilky: [number, string][];
  /** Зсув словами. */
  zapys: (s: number) => string;
}
const chverti = (n: number) => {
  // n · π/4 текстом: 3 → «3π/4», 4 → «π», 6 → «3π/2».
  if (!n) return '0';
  const d = n % 4 === 0 ? 1 : n % 2 === 0 ? 2 : 4;
  const c = (n * d) / 4;
  return `${c === 1 ? '' : c}π${d === 1 ? '' : `/${d}`}`;
};
const desiati = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
export const VYDY: Record<Vyd, VydHrafika> = {
  puls: {
    nazva: 'Кардіограма',
    f: (x) => {
      const u = zalyshok(x, 4);
      return 0.16 * horb(u, 0.75, 0.2) - 0.14 * horb(u, 1.3, 0.08) + horb(u, 1.5, 0.09) - 0.26 * horb(u, 1.7, 0.09) + 0.3 * horb(u, 2.6, 0.3);
    },
    T: 4,
    krokiv: 12,
    maks: 8,
    yMin: -0.35,
    yMax: 1.05,
    vershyna: 1.5,
    podilky: [[4, '0,8 с'], [8, '1,6 с'], [12, '2,4 с']],
    zapys: (s) => `${desiati(s / 5)} с`,
  },
  synus: {
    nazva: 'Синус',
    f: (x) => Math.sin((x * Math.PI) / 4),
    T: 8,
    krokiv: 20,
    maks: 16,
    yMin: -1.1,
    yMax: 1.1,
    vershyna: 2,
    podilky: [[4, 'π'], [8, '2π'], [12, '3π'], [16, '4π'], [20, '5π']],
    zapys: chverti,
  },
  stezhka: {
    nazva: 'Стежка в гору',
    f: (x) => 0.11 * x + 0.32 * (1 - Math.cos((x * Math.PI) / 2)) / 2,
    T: null,
    forma: 4,
    krokiv: 12,
    maks: 8,
    yMin: 0,
    yMax: 1.6,
    vershyna: 2,
    podilky: [[4, '4 км'], [8, '8 км'], [12, '12 км']],
    zapys: (s) => `${s} км`,
  },
};

const H1 = 214;
const HORA = 52;
const NYZ = 184;
/** Графік (синій) і його копія, зсунута праворуч на s кроків: пунктир, а коли збіглися — зелена суцільна. */
export function zsuvHrafika(vyd: Vyd, s: number, opys: string): string {
  const v = VYDY[vyd];
  const X = (x: number) => LIVO + (x * (W - LIVO - PRAVO)) / v.krokiv;
  const Y = (y: number) => NYZ - ((y - v.yMin) * (NYZ - HORA)) / (v.yMax - v.yMin);
  const zbih = v.T !== null && s > 0 && s % v.T === 0;
  const kopiia = zbih ? 'var(--ill-3)' : 'var(--ill-2)';
  let g = '';
  for (const [k] of v.podilky) g += `<line x1="${r1(X(k))}" y1="${HORA - 6}" x2="${r1(X(k))}" y2="${NYZ}" stroke="var(--ill-line)" stroke-width="1" opacity="0.45"/>`;
  g += `<line x1="4" y1="${r1(Y(0))}" x2="${W - 8}" y2="${r1(Y(0))}" stroke="var(--ill-ink)" stroke-width="1.6"/><path d="M ${W - 3} ${r1(Y(0))} l -9 -4.5 v 9 z" fill="var(--ill-ink)"/>`;
  g += kryva(v.f, 0, v.krokiv, X, Y, `stroke="var(--ill-1)" stroke-width="${zbih ? 6 : 3}"${zbih ? ' opacity="0.45"' : ''}`);
  // Стежка починається на висоті 0, тож її копію малюємо від початку, а повторювані графіки — на всю ширину.
  if (s) g += kryva((x) => v.f(x - s), v.T === null ? s : 0, v.krokiv, X, Y, `stroke="${kopiia}" stroke-width="${zbih ? 2.6 : 2.4}"${zbih ? '' : ' stroke-dasharray="7 5"'}`);
  // Зсув міряємо між вершиною та її копією.
  if (s) {
    const [x1, x2] = [X(v.vershyna), X(v.vershyna + s)];
    const [y1, y2] = [Y(v.f(v.vershyna)), Y(v.f(v.vershyna))];
    g += `<path d="M ${r1(x1)} 34 V ${r1(y1)} M ${r1(x2)} 34 V ${r1(y2)}" stroke="${kopiia}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    g += `<circle cx="${r1(x1)}" cy="${r1(y1)}" r="4.5" fill="var(--ill-1)"/><circle cx="${r1(x2)}" cy="${r1(y2)}" r="4.5" fill="${kopiia}"/>`;
    g += rozmirna(x1, x2, 34, kopiia);
    const t = `зсув ${v.zapys(s)}`;
    const vuzko = x2 - x1 < t.length * 7.5;
    g += napys(vuzko ? x1 - 2 : (x1 + x2) / 2, 22, t, kopiia, 14, vuzko ? 'start' : 'middle');
  }
  for (const [k, t] of [[0, '0'] as [number, string], ...v.podilky]) g += napys(Math.min(X(k), W - 4 - t.length * 3.6), NYZ + 18, t, 'var(--ill-muted)', 12.5, 'middle', false);
  return `<svg viewBox="0 0 ${W} ${H1}" width="${W}" height="${H1}" role="img" aria-label="${opys}">${g}</svg>`;
}
/** Що сталося після зсуву: два рядки під малюнком. */
export function opysZsuvu(vyd: Vyd, s: number): { stan: string; vysnovok: string } {
  const v = VYDY[vyd];
  if (!s) return { stan: 'Копія лежить на графіку.', vysnovok: 'Посунь її праворуч і стеж, коли графіки знову збіжаться.' };
  const z = v.zapys(s);
  if (v.T !== null && s % v.T === 0)
    return s === v.T
      ? { stan: `Зсув ${z}: збіглися!`, vysnovok: `${z} — період. Менші зсуви не підійшли, тож він найменший.` }
      : { stan: `Зсув ${z}: знову збіглися!`, vysnovok: `${z} — теж період, але найменший — ${v.zapys(v.T)}.` };
  if (v.forma && s % v.forma === 0) return { stan: `Зсув ${z}: форма та сама, а висота інша.`, vysnovok: 'Копія всюди нижче, графіки не збіглися. Це не період.' };
  if (vyd === 'synus' && s % v.T! === v.T! / 2) return { stan: `Зсув ${z}: не збігаються.`, vysnovok: 'Навпаки: де в графіка гребінь, там у копії западина.' };
  return { stan: `Зсув ${z}: не збігаються.`, vysnovok: vyd === 'stezhka' ? 'Стежка весь час піднімається. Чи збіжаться графіки колись?' : 'Рухай далі.' };
}

// ——— Хвилі y = sin kx ———

const H2 = 172;
/** Значення k на повзунку: [k, запис аргументу, період текстом]. */
export const HVYLI: { k: number; arh: string; T: string; skilky: string }[] = [
  { k: 0.5, arh: '(x/2)', T: '4π', skilky: 'на відрізку від 0 до 2π — лише пів хвилі' },
  { k: 1, arh: 'x', T: '2π', skilky: 'на відрізку від 0 до 2π — одна хвиля' },
  { k: 2, arh: '2x', T: 'π', skilky: 'на відрізку від 0 до 2π — дві хвилі' },
  { k: 3, arh: '3x', T: '2π/3', skilky: 'на відрізку від 0 до 2π — три хвилі' },
  { k: 4, arh: '4x', T: 'π/2', skilky: 'на відрізку від 0 до 2π — чотири хвилі' },
];
/** Графік y = sin kx на [0; 4π], перша хвиля виділена й має розмірну лінію «T», блідим — y = sin x. */
export function hvyli(i: number, opys: string): string {
  const { k, T } = HVYLI[i];
  const [hora, nyz] = [44, 150];
  const X = (x: number) => LIVO + (x * (W - LIVO - PRAVO)) / 4; // x — у частках π
  const Y = (y: number) => (hora + nyz) / 2 - (y * (nyz - hora)) / 2.1;
  const f = (x: number) => Math.sin(k * x * Math.PI);
  let g = `<rect x="${r1(X(0))}" y="${hora - 4}" width="${r1(X(2) - X(0))}" height="${nyz - hora + 8}" fill="var(--ill-1)" opacity="0.08"/>`;
  for (let x = 1; x <= 4; x++) g += `<line x1="${r1(X(x))}" y1="${hora - 4}" x2="${r1(X(x))}" y2="${nyz + 4}" stroke="var(--ill-line)" stroke-width="1" opacity="0.45"/>`;
  g += `<line x1="4" y1="${r1(Y(0))}" x2="${W - 8}" y2="${r1(Y(0))}" stroke="var(--ill-ink)" stroke-width="1.6"/><path d="M ${W - 3} ${r1(Y(0))} l -9 -4.5 v 9 z" fill="var(--ill-ink)"/>`;
  if (k !== 1) g += kryva((x) => Math.sin(x * Math.PI), 0, 4, X, Y, 'stroke="var(--ill-muted)" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.7"');
  g += kryva(f, 0, 4, X, Y, 'stroke="var(--ill-1)" stroke-width="2.6"');
  g += kryva(f, 0, 2 / k, X, Y, 'stroke="var(--ill-4)" stroke-width="4.5"');
  g += `<path d="M ${r1(X(0))} 28 V ${r1(Y(0))} M ${r1(X(2 / k))} 28 V ${r1(Y(0))}" stroke="var(--ill-4)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
  g += rozmirna(X(0), X(2 / k), 28, 'var(--ill-4)');
  const t = `T = ${T}`;
  const vuzko = X(2 / k) - X(0) < t.length * 7.5;
  g += napys(vuzko ? X(0) : X(1 / k), 17, t, 'var(--ill-4)', 14, vuzko ? 'start' : 'middle');
  ['0', 'π', '2π', '3π', '4π'].forEach((p, x) => (g += napys(x === 4 ? X(4) - 2 : X(x), nyz + 18, p, 'var(--ill-muted)', 12.5, 'middle', false)));
  return `<svg viewBox="0 0 ${W} ${H2}" width="${W}" height="${H2}" role="img" aria-label="${opys}">${g}</svg>`;
}

// ——— Ламана на сітці ———

/** Функція з цілими вузлами: значення одного періоду повторюються, а `pidiom` піднімає кожен наступний повтор. */
export const zNaboru = (znachennia: number[], pidiom = 0) => (x: number) => znachennia[zalyshok(x, znachennia.length)] + pidiom * Math.floor(x / znachennia.length);
/** Ламана через точки (x; f(x)) з цілими x — малюнок для поля `malunok`. `opys` не має видавати відповідь. */
export function lamana(f: (x: number) => number, opys: string, { vid = -1, do_ = 11 }: { vid?: number; do_?: number } = {}) {
  const vuzly: [number, number][] = [];
  for (let x = vid; x <= do_; x++) vuzly.push([x, f(x)]);
  const ys = vuzly.map(([, y]) => y);
  return hrafikSvg({ xMin: vid, xMax: do_, yMin: Math.min(-1, ...ys), yMax: Math.max(2, ...ys) }, [{ vuzly }], opys);
}
/** Чи справді найменший період набору — його довжина: [1, 3, 1, 3] повторюється вже через 2. */
export const naimenshyi = (z: number[]) => !Array.from({ length: z.length - 1 }, (_, i) => i + 1).some((d) => z.length % d === 0 && z.every((y, i) => y === z[(i + d) % z.length]));
