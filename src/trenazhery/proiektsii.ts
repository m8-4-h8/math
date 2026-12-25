// Паралельне проєктування (10 клас): сонячна пляма на підлозі від квадратного вікна (сонце можна рухати), плоскі фігури поруч
// зі своїми зображеннями (трикутник, квадрат, трапеція, правильний шестикутник, коло) і зображення на координатній сітці.
// Повертає SVG-рядки: їх вставляють і компоненти SoniachnaPliama, ZobrazhenniaFihur, ZobrazhenniaNaSittsi, і тренажери (поле `malunok`).
// Малюнок показує лише те, що дано в умові. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Ramka, bukvaBilia, ramka } from './pidpysy.ts';
import { type Vikno, masshtab, sitka, tsyfry } from './sitka.ts';
import { type P, svg, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const kolir = (k = 0) => (k ? `var(--ill-${k})` : 'var(--ill-ink)');
/** Обведення букви кольором паперу: лінії й сітка її не перекреслюють. */
const halo = (s: string) => s.replace('text-anchor="middle"', 'text-anchor="middle" stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"');

// ——— Сонячна пляма на підлозі ———

/** Куди падає промінь: зсув на 1 м висоти. `t` від −1 (ранок) до 1 (вечір): опівдні сонце найвище, тож пляма найкоротша. */
const promin = (t: number): P => [0.8 * t, 0.75 + 0.55 * t * t];

/** Що показує пляма: кут при вершині A₁ (у градусах) і довжина сторони A₁D₁ (у метрах); у вікні — 90° і 1 м. */
export function pliamaDani(t: number) {
  const [dx, dy] = promin(t);
  return { kut: Math.round((Math.atan2(dy, dx) * 180) / Math.PI), storona: Math.round(Math.hypot(dx, dy) * 100) / 100 };
}

/** Кімната: задня стіна з квадратним вікном ABCD (сторона 1 м), підлога, промені й сонячна пляма A₁B₁C₁D₁. */
export function soniachnaPliama(t = 0.8) {
  const [shyr, hlyb, vys] = [3.5, 2.3, 1.75];
  const [dx, dy] = promin(t);
  const k = 74;
  // Дивимося трохи згори: x — праворуч, y — углиб (майже прямо вгору на малюнку), z — угору.
  const m = (x: number, y: number, z: number): P => [12 + (x + 0.2 * y) * k, 10 + (vys + 0.62 * hlyb - 0.62 * y - z) * k];
  const vikno: Record<string, [number, number]> = { A: [1.25, 0.5], B: [2.25, 0.5], C: [2.25, 1.5], D: [1.25, 1.5], O: [1.75, 1] };
  const T: Record<string, P> = {};
  for (const [n, [x, z]] of Object.entries(vikno)) {
    T[n] = m(x, hlyb, z);
    T[`${n}₁`] = m(x + dx * z, hlyb - dy * z, 0);
  }
  const mnohokutnyk = (tt: P[], kk: number, prozorist: number, ramkaT = 0) =>
    `<path d="${tt.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(kk)}" fill-opacity="${prozorist}" stroke="${ramkaT ? kolir(kk) : 'none'}" stroke-width="${ramkaT}" stroke-linejoin="round"/>`;
  let tilo = mnohokutnyk([m(0, 0, 0), m(shyr, 0, 0), m(shyr, hlyb, 0), m(0, hlyb, 0)], 3, 0.12, 1.5);
  tilo += mnohokutnyk([m(0, hlyb, 0), m(shyr, hlyb, 0), m(shyr, hlyb, vys), m(0, hlyb, vys)], 0, 0.07, 1.2);
  const vidrizky: [P, P][] = [];
  for (const [s, kk] of [['', 1], ['₁', 2]] as const) {
    const tt = ['A', 'B', 'C', 'D'].map((n) => T[n + s]);
    tilo += mnohokutnyk(tt, kk, s ? 0.3 : 0.18, 2.6);
    for (const [a, b] of [[tt[0], tt[2]], [tt[1], tt[3]]]) tilo += vidrizok(a, b, { tovshch: 1.2, shtrykh: true });
    vidrizky.push([tt[0], tt[2]], [tt[1], tt[3]], ...tt.map((a, i): [P, P] => [a, tt[(i + 1) % 4]]));
  }
  for (const n of ['A', 'B', 'C', 'D']) {
    tilo += `<line x1="${f(T[n][0])}" y1="${f(T[n][1])}" x2="${f(T[`${n}₁`][0])}" y2="${f(T[`${n}₁`][1])}" stroke="var(--ill-2)" stroke-width="1.4" stroke-dasharray="2 4" stroke-linecap="round"/>`;
    vidrizky.push([T[n], T[`${n}₁`]]);
  }
  const zainiati: Ramka[] = Object.values(T).map(([x, y]) => ({ x, y, w: 4, h: 4 }));
  for (const [x, y] of Object.values(T)) tilo += `<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="var(--ill-ink)"/>`;
  for (const [n, p] of Object.entries(T)) tilo += halo(bukvaBilia(p, n, vidrizky, zainiati, { rozmir: 15 }));
  return svg(Math.round(24 + (shyr + 0.2 * hlyb) * k), Math.round(24 + (vys + 0.62 * hlyb) * k), 'Кімната: у задній стіні квадратне вікно ABCD із центром O, на підлозі сонячна пляма A₁B₁C₁D₁ із центром O₁', tilo);
}

// ——— Фігура і її зображення ———

export type VydFihury = 'trykutnyk' | 'kvadrat' | 'trapetsiia' | 'shestykutnyk' | 'kolo';

const naKoli = (n: number, vid = 0) => Array.from({ length: n }, (_, i): P => [Math.cos(vid + (2 * Math.PI * i) / n), Math.sin(vid + (2 * Math.PI * i) / n)]);

interface Fihura {
  opys: string;
  /** Контур: точки по колу (y — угору). */
  kontur: P[];
  /** Допоміжні відрізки між точками. */
  linii: [P, P][];
  /** Позначені точки (кружечки). */
  tochky: P[];
  /** Рівні частини сторін: рисочки. */
  rivni: [P, P][];
  /** Лінійна частина проєкції: [x, y] ↦ [a·x + b·y, c·x + d·y]. */
  m: [number, number, number, number];
}
const s3 = Math.sqrt(3);
const FIHURY: Record<VydFihury, Fihura> = {
  trykutnyk: {
    opys: 'Рівносторонній трикутник з медіаною і його зображення — довільний трикутник з медіаною',
    kontur: [[-1, -0.7], [1, -0.7], [0, s3 - 0.7]],
    linii: [[[0, s3 - 0.7], [0, -0.7]]],
    tochky: [[0, -0.7]],
    rivni: [[[-1, -0.7], [0, -0.7]], [[0, -0.7], [1, -0.7]]],
    m: [0.95, 0.42, 0.18, 0.78],
  },
  kvadrat: {
    opys: 'Квадрат з діагоналями і його зображення — паралелограм з діагоналями',
    kontur: [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]],
    linii: [[[-0.9, -0.9], [0.9, 0.9]], [[0.9, -0.9], [-0.9, 0.9]]],
    tochky: [[0, 0]],
    rivni: [],
    m: [0.95, 0.4, -0.08, 0.68],
  },
  trapetsiia: {
    opys: 'Рівнобічна трапеція, у якої одна основа вдвічі довша за другу, і її зображення — трапеція з тим самим відношенням основ',
    kontur: [[-1.2, -0.7], [1.2, -0.7], [0.6, 0.7], [-0.6, 0.7]],
    linii: [],
    tochky: [[0, -0.7]],
    rivni: [[[-1.2, -0.7], [0, -0.7]], [[0, -0.7], [1.2, -0.7]], [[-0.6, 0.7], [0.6, 0.7]]],
    m: [0.88, 0.5, 0.1, 0.85],
  },
  shestykutnyk: {
    opys: 'Правильний шестикутник із трьома діагоналями і його зображення: протилежні сторони паралельні, діагоналі перетинаються в центрі',
    kontur: naKoli(6),
    linii: [0, 1, 2].map((i): [P, P] => [naKoli(6)[i], naKoli(6)[i + 3]]),
    tochky: [[0, 0]],
    rivni: [],
    m: [0.98, 0.4, -0.05, 0.6],
  },
  kolo: {
    opys: 'Коло з двома перпендикулярними діаметрами і його зображення — еліпс',
    kontur: naKoli(72),
    linii: [[[-1, 0], [1, 0]], [[0, -1], [0, 1]]],
    tochky: [[0, 0]],
    rivni: [],
    m: [0.98, 0.38, 0, 0.55],
  },
};

/** Фігура ліворуч і її зображення праворуч: одна й та сама лінійна відповідність для всіх точок і відрізків. */
export function fihuraIZobrazhennia(vyd: VydFihury) {
  const { opys, kontur, linii, tochky, rivni, m } = FIHURY[vyd];
  const R = 48;
  const [W, H] = [290, 124];
  const livoruch = ([x, y]: P): P => [66 + x * R, H / 2 + 4 - y * R];
  const pravoruch = ([x, y]: P): P => [222 + (m[0] * x + m[1] * y) * R, H / 2 - (m[2] * x + m[3] * y) * R];
  let tilo = '';
  for (const [na, k] of [[livoruch, 1], [pravoruch, 4]] as const) {
    const t = kontur.map(na);
    tilo += `<path d="${t.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(k)}" fill-opacity="0.14" stroke="${kolir(k)}" stroke-width="2.4" stroke-linejoin="round"/>`;
    for (const [a, b] of linii) tilo += vidrizok(na(a), na(b), { tovshch: 1.4, shtrykh: true });
    for (const [a, b] of rivni) {
      const [p, q] = [na(a), na(b)];
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const d = Math.hypot(dx, dy);
      const c: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      tilo += vidrizok([c[0] - (dy / d) * 5, c[1] + (dx / d) * 5], [c[0] + (dy / d) * 5, c[1] - (dx / d) * 5], { tovshch: 2 });
    }
    for (const p of tochky.map(na)) tilo += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="var(--ill-ink)"/>`;
  }
  tilo += `<path d="M 130 ${H / 2} h 24 m -8 -6 l 8 6 l -8 6" fill="none" stroke="var(--ill-muted)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  return svg(W, H, opys, tilo);
}

// ——— Зображення на координатній сітці ———

export interface SitkaZobrazhenniaOpts {
  /** Точки з буквами: { 'A₁': [1, 2] }. */
  tochky: Record<string, P>;
  /** Ламані через точки; `zamknena` — многокутник, `tonka` — допоміжна пунктирна лінія. */
  linii?: { cherez: string[]; zamknena?: boolean; tonka?: boolean; k?: number }[];
  vikno?: Vikno;
}
/** Однакове вікно для всіх завдань: розмір малюнка не підказує, де шукати відповідь. */
export const VIKNO_ZAVDAN: Vikno = { xMin: -6, xMax: 6, yMin: -5, yMax: 6 };

export function zobrazhenniaNaSittsi({ tochky, linii = [], vikno = VIKNO_ZAVDAN }: SitkaZobrazhenniaOpts) {
  const { W, H, X, Y } = masshtab(vikno);
  const na = (n: string): P => [X(tochky[n][0]), Y(tochky[n][1])];
  let tilo = sitka(vikno) + tsyfry(vikno, !Object.values(tochky).some(([x, y]) => !x && !y));
  const vidrizky: [P, P][] = [];
  const opys = [`Координатна сітка; точки ${Object.entries(tochky).map(([n, [x, y]]) => `${n} (${x < 0 ? `−${-x}` : x}; ${y < 0 ? `−${-y}` : y})`).join(', ')}`];
  for (const { cherez, zamknena, tonka, k = 4 } of linii) {
    const t = cherez.map(na);
    if (zamknena) tilo += `<path d="${t.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(k)}" fill-opacity="0.12" stroke="none"/>`;
    const pary = (zamknena ? [...t, t[0]] : t).slice(1).map((p, i): [P, P] => [t[i], p]);
    for (const [a, b] of pary) {
      vidrizky.push([a, b]);
      tilo += vidrizok(a, b, tonka ? { tovshch: 1.6, shtrykh: true } : { k, tovshch: 2.8 });
    }
    opys.push(`${zamknena ? 'многокутник' : tonka ? 'допоміжна лінія' : 'ламана'} ${cherez.join('')}`);
  }
  // Букви не лягають на осі й не вилазять за край малюнка.
  const osi: [P, P][] = [[[0, Y(0)], [W, Y(0)]], [[X(0), 0], [X(0), H]], [[0, 0], [W, 0]], [[W, 0], [W, H]], [[W, H], [0, H]], [[0, H], [0, 0]]];
  const zainiati: Ramka[] = Object.keys(tochky).map((n) => ({ x: na(n)[0], y: na(n)[1], w: 4, h: 4 }));
  // Числа на осях теж займають місце: буква на них не стане.
  for (let x = vikno.xMin; x <= vikno.xMax; x++) if (x) zainiati.push(ramka([X(x), Y(0) + 11], '00', 10));
  for (let y = vikno.yMin; y <= vikno.yMax; y++) if (y) zainiati.push(ramka([X(0) - 11, Y(y)], '00', 10));
  for (const n of Object.keys(tochky)) {
    const p = na(n);
    tilo += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" fill="var(--ill-ink)"/>`;
    tilo += halo(bukvaBilia(p, n, [...vidrizky, ...osi], zainiati, { rozmir: 15 }));
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}
