// Стереометрія (9 клас): прямокутний паралелепіпед ABCDA₁B₁C₁D₁ у косокутній проєкції з виділеними прямими й гранню,
// площина з точками на ній і поза нею, перпендикуляром і похилими, кілька площин через одну пряму; призма, піраміда,
// циліндр, конус, куля, складене тіло обертання і розгортки. Невидимі лінії — пунктиром. Також «геометрія» для задач:
// взаємне розміщення двох прямих і прямої та площини за координатами вершин.
// Повертає SVG-рядок: його вставляють і компонент Prostir, і тренажери (поле `malunok`). Малюнок не видає відповідь:
// він показує лише те, що дано в умові. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, napys, priamyi, svg, tochka, vidrizok } from './trykutnyky.ts';

export type V3 = [number, number, number];

const f = (v: number) => v.toFixed(1);
const kolir = (k = 0) => (k ? `var(--ill-${k})` : 'var(--ill-ink)');

/** Косокутна проєкція: x — праворуч, y — углиб (праворуч угору під 40°, скорочено вдвічі), z — угору. */
export const proektsiia = ([x, y, z]: V3): P => [x + 0.5 * y * Math.cos(0.7), z + 0.5 * y * Math.sin(0.7)];
/** Площа многокутника на малюнку: майже нуль, якщо його площину видно з ребра. */
export const ploshchaNaMalunku = (tt: V3[]) => {
  const t = tt.map(proektsiia);
  return Math.abs(t.reduce((s, [x, y], i) => s + x * t[(i + 1) % t.length][1] - t[(i + 1) % t.length][0] * y, 0)) / 2;
};

/** «A1» → «A₁» для підпису на малюнку. */
export const nazva = (v: string) => v.replace('1', '₁');
/** «A1» → «A_1» для формули. */
export const tnazva = (v: string) => v.replace('1', '_1');
/** Пряма через дві вершини для формули: ['A', 'C1'] → «AC_1». */
export const tpriama = ([a, b]: [string, string]) => `${tnazva(a)}${tnazva(b)}`;

// ——— Паралелепіпед ———

export const VERSHYNY = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'] as const;
export type Vershyna = (typeof VERSHYNY)[number];

/** Координати вершини: нижня основа ABCD (A — ліворуч спереду, B — праворуч спереду, D — ліворуч ззаду), верхня — A₁B₁C₁D₁. */
export function vershyna(v: string, a = 1, b = 1, c = 1): V3 {
  const i = 'ABCD'.indexOf(v[0]);
  const [x, y] = [[0, 0], [a, 0], [a, b], [0, b]][i];
  return [x, y, v.endsWith('1') ? c : 0];
}

export const REBRA: [Vershyna, Vershyna][] = [
  ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
  ['A1', 'B1'], ['B1', 'C1'], ['C1', 'D1'], ['D1', 'A1'],
  ['A', 'A1'], ['B', 'B1'], ['C', 'C1'], ['D', 'D1'],
];

export const GRANI: Vershyna[][] = [
  ['A', 'B', 'C', 'D'], ['A1', 'B1', 'C1', 'D1'], ['A', 'B', 'B1', 'A1'],
  ['B', 'C', 'C1', 'B1'], ['C', 'D', 'D1', 'C1'], ['D', 'A', 'A1', 'D1'],
];

// Видимі грані: передня, верхня, права. Невидима вершина — D.
const VYDYMI: string[][] = [['A', 'B', 'B1', 'A1'], ['A1', 'B1', 'C1', 'D1'], ['B', 'C', 'C1', 'B1']];
const vydymyi = (p: string, q: string) => VYDYMI.some((g) => g.includes(p) && g.includes(q));

export const riz = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vekt = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const skal = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const nul = (a: V3) => a.every((x) => Math.abs(x) < 1e-9);

export type RozmishchenniaPriamykh = 'збігаються' | 'перетинаються' | 'паралельні' | 'мимобіжні';

/** Взаємне розміщення прямих p1p2 і q1q2 у просторі. */
export function rozmishchennia(p1: V3, p2: V3, q1: V3, q2: V3): RozmishchenniaPriamykh {
  const [u, w] = [riz(p2, p1), riz(q2, q1)];
  if (nul(vekt(u, w))) return nul(vekt(u, riz(q1, p1))) ? 'збігаються' : 'паралельні';
  return Math.abs(skal(vekt(u, w), riz(q1, p1))) < 1e-9 ? 'перетинаються' : 'мимобіжні';
}

/** Те саме для прямих через вершини паралелепіпеда: ['A', 'D'], ['C', 'C1']. */
export const rozmishchenniaVershyn = (p: [string, string], q: [string, string]) =>
  rozmishchennia(vershyna(p[0]), vershyna(p[1]), vershyna(q[0]), vershyna(q[1]));

/** Чи перпендикулярні напрямки прямих (у прямокутному паралелепіпеді з ребрами a, b, c). */
export const perpendykuliarniVershyny = (p: [string, string], q: [string, string], a = 2, b = 3, c = 5) =>
  Math.abs(skal(riz(vershyna(p[1], a, b, c), vershyna(p[0], a, b, c)), riz(vershyna(q[1], a, b, c), vershyna(q[0], a, b, c)))) < 1e-9;

export type PriamaIPloshchyna = 'лежить у площині' | 'паралельна площині' | 'перетинає площину';

/** Пряма p1p2 і площина через точки g1, g2, g3. */
export function priamaIPloshchyna(p1: V3, p2: V3, [g1, g2, g3]: V3[]): PriamaIPloshchyna {
  const n = vekt(riz(g2, g1), riz(g3, g1));
  const [d1, d2] = [skal(n, riz(p1, g1)), skal(n, riz(p2, g1))];
  if (Math.abs(d1) < 1e-9 && Math.abs(d2) < 1e-9) return 'лежить у площині';
  return Math.abs(d1 - d2) < 1e-9 ? 'паралельна площині' : 'перетинає площину';
}

/** Чи перпендикулярна пряма p1p2 до площини через g1, g2, g3. */
export function perpendykuliarnaDoPloshchyny(p1: V3, p2: V3, [g1, g2, g3]: V3[]) {
  return nul(vekt(riz(p2, p1), vekt(riz(g2, g1), riz(g3, g1))));
}

export interface ParalelepipedOpts {
  /** Пропорції ребер для малюнка (не підписуються). */
  a?: number;
  b?: number;
  c?: number;
  /** Прямі через дві вершини, виділені кольором k (1–4). */
  vydileni?: { vid: [string, string]; k: number }[];
  /** Зафарбована грань (площина) і її назва, наприклад α. */
  hran?: { vershyny: string[]; nazva?: string; k?: number };
  /** Кілька зафарбованих площин через вершини (грані чи діагональні перерізи), кожна своїм кольором. */
  hrani?: { vershyny: string[]; nazva?: string; k?: number }[];
  /** Підписи довжин ребер: { 'AB': '4 см' }. */
  pidpysy?: Record<string, string>;
  W?: number;
}

export function paralelepiped(o: ParalelepipedOpts = {}) {
  const { a = 1.6, b = 1.1, c = 1, W: W0 = 300 } = o;
  const svit = (v: string) => proektsiia(vershyna(v, a, b, c));
  const pt = VERSHYNY.map(svit);
  const [xmin, xmax] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  const pole = 30;
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 190 / (ymax - ymin));
  const W = (xmax - xmin) * k + 2 * pole;
  const H = (ymax - ymin) * k + 2 * pole;
  const m = (v: string): P => {
    const [x, y] = svit(v);
    return [pole + (x - xmin) * k, pole + (ymax - y) * k];
  };
  const tsentr: P = [W / 2, H / 2];

  let tilo = '';
  const opys: string[] = ['Прямокутний паралелепіпед ABCDA₁B₁C₁D₁'];
  for (const hran of [...(o.hran ? [o.hran] : []), ...(o.hrani ?? [])]) {
    const t = hran.vershyny.map(m);
    const kk = hran.k ?? 3;
    tilo += `<path d="${t.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(kk)}" fill-opacity="0.18" stroke="none"/>`;
    const shcho = GRANI.some((g) => g.length === hran.vershyny.length && g.every((v) => hran.vershyny.includes(v))) ? 'грань' : 'площину';
    if (hran.nazva) {
      // Назва площини — ближче до першої вершини грані, всередині неї.
      const s: P = [t.reduce((q, p) => q + p[0], 0) / t.length, t.reduce((q, p) => q + p[1], 0) / t.length];
      const p: P = [t[0][0] + 0.7 * (s[0] - t[0][0]), t[0][1] + 0.7 * (s[1] - t[0][1])];
      tilo += napys(p, hran.nazva, { k: kk, rozmir: 16, kursyv: true });
      opys.push(`${shcho} ${hran.vershyny.map(nazva).join('')} зафарбовано — площина ${hran.nazva}`);
    } else opys.push(`${shcho} ${hran.vershyny.map(nazva).join('')} зафарбовано`);
  }
  for (const [p, q] of REBRA) {
    tilo += vidrizok(m(p), m(q), vydymyi(p, q) ? { k: 0, tovshch: 1.8 } : { k: 0, tovshch: 1.3, shtrykh: true });
  }
  for (const { vid: [p, q], k: kk } of o.vydileni ?? []) {
    // Пряму трохи продовжуємо за вершини, щоб було видно, що це пряма, а не відрізок.
    const [A, B] = [m(p), m(q)];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const [ux, uy] = [(B[0] - A[0]) / d, (B[1] - A[1]) / d];
    const e = 16;
    tilo += vidrizok([A[0] - ux * e, A[1] - uy * e], [B[0] + ux * e, B[1] + uy * e], { k: kk, tovshch: 3, shtrykh: !vydymyi(p, q) });
    opys.push(`виділено пряму ${nazva(p)}${nazva(q)}`);
  }
  for (const [r, t] of Object.entries(o.pidpysy ?? {})) {
    const [p, q] = r.match(/[A-D]1?/g)!;
    const [A, B] = [m(p), m(q)];
    const s: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const [dx, dy] = [s[0] - tsentr[0], s[1] - tsentr[1]];
    const d = Math.hypot(dx, dy) || 1;
    tilo += napys([s[0] + (dx / d) * 16, s[1] + (dy / d) * 12], t, { k: 0, rozmir: 12 });
    opys.push(`${nazva(p)}${nazva(q)} = ${t}`);
  }
  for (const v of VERSHYNY) {
    const p = m(v);
    const [dx, dy] = [p[0] - tsentr[0], p[1] - tsentr[1]];
    const d = Math.hypot(dx, dy) || 1;
    // Обведення кольором паперу: виділена пряма, продовжена за вершину, не перекреслює букву.
    tilo += tochka(p) + napys([p[0] + (dx / d) * 14, p[1] + (dy / d) * 12], nazva(v), { k: 0, rozmir: 14, kursyv: true })
      .replace('<text ', '<text stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ');
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

// ——— Площина з точками ———

export interface TochkaPl {
  nazva: string;
  /** Положення на площині: u — уздовж переднього краю, v — углиб, обидва від 0 до 1. */
  u: number;
  v: number;
  /** Висота над площиною (від’ємна — під нею), у ширинах площини. */
  h?: number;
}

export interface PloshchynaOpts {
  tochky: TochkaPl[];
  /** Відрізки між точками за назвами; `podovzhyty` — пряма, а не відрізок. */
  vidrizky?: { vid: [string, string]; k?: number; pidpys?: string; podovzhyty?: boolean }[];
  /** Прямий кут: [вершина, точка на одному промені, точка на іншому]. */
  priamyiKut?: [string, string, string][];
  nazva?: string;
  /** Друга площина, паралельна першій, на висоті h (точки на ній мають ту саму h), з назвою, наприклад β. */
  druha?: { h: number; nazva?: string };
  W?: number;
}

export function ploshchyna(o: PloshchynaOpts) {
  const W0 = o.W ?? 300;
  const [Lx, Ly] = [1, 1.5];
  const svit = (u: number, v: number, h = 0): P => proektsiia([u * Lx, v * Ly, h * Lx]);
  const kuty: P[] = [svit(0, 0), svit(1, 0), svit(1, 1), svit(0, 1)];
  const hd = o.druha?.h ?? 0;
  const kutyD: P[] = o.druha ? [svit(0, 0, hd), svit(1, 0, hd), svit(1, 1, hd), svit(0, 1, hd)] : [];
  const tt = o.tochky.map((t) => svit(t.u, t.v, t.h));
  const vsi = [...kuty, ...kutyD, ...tt];
  const [xmin, xmax] = [Math.min(...vsi.map((p) => p[0])), Math.max(...vsi.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...vsi.map((p) => p[1])), Math.max(...vsi.map((p) => p[1]))];
  const pole = 26;
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 200 / (ymax - ymin));
  const W = (xmax - xmin) * k + 2 * pole;
  const H = (ymax - ymin) * k + 2 * pole;
  const m = ([x, y]: P): P => [pole + (x - xmin) * k, pole + (ymax - y) * k];
  const za = (n: string) => o.tochky.find((t) => t.nazva === n)!;
  const ekran = (t: TochkaPl) => m(svit(t.u, t.v, t.h));

  const opys: string[] = [`Площина ${o.nazva ?? ''}`.trim()];
  let tilo = `<path d="${kuty.map(m).map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="var(--ill-3)" fill-opacity="0.15" stroke="var(--ill-3)" stroke-width="1.5"/>`;
  if (o.nazva) tilo += napys(m(svit(0.08, 0.86)), o.nazva, { k: 3, rozmir: 17, kursyv: true });
  if (o.druha) {
    tilo += `<path d="${kutyD.map(m).map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="var(--ill-1)" fill-opacity="0.12" stroke="var(--ill-1)" stroke-width="1.5"/>`;
    if (o.druha.nazva) tilo += napys(m(svit(0.08, 0.86, hd)), o.druha.nazva, { k: 1, rozmir: 17, kursyv: true });
    opys[0] = `Паралельні площини ${o.nazva ?? ''} і ${o.druha.nazva ?? ''}`.replace(/ +/g, ' ').trim();
  }
  for (const { vid: [p, q], k: kk = 1, pidpys, podovzhyty } of o.vidrizky ?? []) {
    const [A, B] = [za(p), za(q)];
    const [ha, hb] = [A.h ?? 0, B.h ?? 0];
    const lin = (t1: TochkaPl, t2: TochkaPl, shtrykh: boolean, prodA = 0, prodB = 0) => {
      const [X, Y] = [ekran(t1), ekran(t2)];
      const d = Math.hypot(Y[0] - X[0], Y[1] - X[1]) || 1;
      const [ux, uy] = [(Y[0] - X[0]) / d, (Y[1] - X[1]) / d];
      return vidrizok([X[0] - ux * prodA, X[1] - uy * prodA], [Y[0] + ux * prodB, Y[1] + uy * prodB], { k: kk, tovshch: 2.6, shtrykh });
    };
    const e = podovzhyty ? 18 : 0;
    if (ha * hb < 0) {
      // Пряма проходить крізь площину: частина під площиною — пунктиром.
      const t = ha / (ha - hb);
      const X: TochkaPl = { nazva: '', u: A.u + t * (B.u - A.u), v: A.v + t * (B.v - A.v), h: 0 };
      tilo += lin(A, X, ha < 0, e, 0) + lin(X, B, hb < 0, 0, e);
      tilo += `<circle cx="${f(ekran(X)[0])}" cy="${f(ekran(X)[1])}" r="3" fill="${kolir(kk)}"/>`;
    } else tilo += lin(A, B, ha < 0 && hb < 0, e, e);
    if (pidpys) {
      const [X, Y] = [ekran(A), ekran(B)];
      const s: P = [(X[0] + Y[0]) / 2, (X[1] + Y[1]) / 2];
      const [dx, dy] = [Y[0] - X[0], Y[1] - X[1]];
      const d = Math.hypot(dx, dy) || 1;
      // Підпис збоку від відрізка — з того боку, де більше місця (праворуч чи ліворуч від центра малюнка).
      let [nx, ny] = [-dy / d, dx / d];
      if ((s[0] - W / 2) * nx + (s[1] - H / 2) * ny < 0) [nx, ny] = [-nx, -ny];
      tilo += napys([s[0] + nx * 16, s[1] + ny * 12], pidpys, { k: kk, rozmir: 12 });
      opys.push(`${p}${q} = ${pidpys}`);
    }
  }
  for (const [v, a, b] of o.priamyiKut ?? []) tilo += priamyi(ekran(za(v)), ekran(za(a)), ekran(za(b)), 0);
  for (const t of o.tochky) {
    const p = ekran(t);
    // Букву ставимо з того боку, де немає відрізків із цієї точки (пряму з `podovzhyty` не враховуємо — уздовж неї
    // буква лягла б на саму пряму).
    const susidy = (o.vidrizky ?? [])
      .filter((v) => !v.podovzhyty)
      .flatMap(({ vid: [a, b] }) => (a === t.nazva ? [b] : b === t.nazva ? [a] : []))
      .map((n) => ekran(za(n)));
    let [dx, dy] = susidy.reduce<P>(([sx, sy], q) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [sx - (q[0] - p[0]) / d, sy - (q[1] - p[1]) / d];
    }, [0, 0]);
    let d = Math.hypot(dx, dy);
    if (d < 0.3) [dx, dy, d] = (t.h ?? 0) > 0 ? [0, -1, 1] : [0.68, 0.73, 1];
    tilo += tochka(p) + napys([p[0] + (dx / d) * 14, p[1] + (dy / d) * 13], t.nazva, { k: 0, rozmir: 14, kursyv: true });
  }
  const naDruhii = (t: TochkaPl) => !!o.druha && !!t.h && Math.abs(t.h - hd) < 1e-9;
  const naPl = o.tochky.filter((t) => !t.h).map((t) => t.nazva);
  const naD = o.tochky.filter(naDruhii).map((t) => t.nazva);
  const poza = o.tochky.filter((t) => t.h && !naDruhii(t)).map((t) => t.nazva);
  const [pershaN, druhaN] = [o.nazva ? ` ${o.nazva}` : '', o.druha?.nazva ? ` ${o.druha.nazva}` : ' (другій)'];
  if (naPl.length) opys.push(`у площині${o.druha ? pershaN : ''}: ${naPl.join(', ')}`);
  if (naD.length) opys.push(`у площині${druhaN}: ${naD.join(', ')}`);
  if (poza.length) opys.push(`поза площиною: ${poza.join(', ')}`);
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

// ——— Кілька площин через одну пряму ———

export function ploshchynyCherezPriamu(n = 3, W0 = 300) {
  // Пряма AB уздовж осі x; площина i містить її і напрямок (0, cos θ, sin θ).
  const L = 1.4;
  const kuty = [0.05, 1.5, -1.25, 2.6].slice(0, n);
  const ploshchyny = kuty.map((th) => {
    const w: V3 = [0, 0.75 * Math.cos(th), 0.75 * Math.sin(th)];
    return [[0, 0, 0], [L, 0, 0], [L + w[0], w[1], w[2]], [w[0], w[1], w[2]]].map((p) => proektsiia(p as V3));
  });
  const pr = [proektsiia([-0.15, 0, 0]), proektsiia([L + 0.15, 0, 0])];
  const vsi = [...ploshchyny.flat(), ...pr];
  const [xmin, xmax] = [Math.min(...vsi.map((p) => p[0])), Math.max(...vsi.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...vsi.map((p) => p[1])), Math.max(...vsi.map((p) => p[1]))];
  const pole = 22;
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 190 / (ymax - ymin));
  const W = (xmax - xmin) * k + 2 * pole;
  const H = (ymax - ymin) * k + 2 * pole;
  const m = ([x, y]: P): P => [pole + (x - xmin) * k, pole + (ymax - y) * k];
  const nazvy = ['α', 'β', 'γ', 'δ'];
  let tilo = '';
  ploshchyny.forEach((t, i) => {
    const s = t.map(m);
    tilo += `<path d="${s.map((p, j) => `${j ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(i + 1)}" fill-opacity="0.14" stroke="${kolir(i + 1)}" stroke-width="1.5"/>`;
    tilo += napys([s[3][0] + 0.25 * (s[2][0] - s[3][0]), s[3][1] + 0.25 * (s[2][1] - s[3][1])], nazvy[i], { k: i + 1, rozmir: 15, kursyv: true });
  });
  tilo += vidrizok(m(pr[0]), m(pr[1]), { k: 0, tovshch: 2.6 });
  const [A, B] = [m(proektsiia([0.25, 0, 0])), m(proektsiia([L - 0.25, 0, 0]))];
  tilo += tochka(A) + tochka(B) + napys([A[0], A[1] + 14], 'A', { k: 0, kursyv: true }) + napys([B[0], B[1] + 14], 'B', { k: 0, kursyv: true });
  return svg(Math.round(W), Math.round(H), `Пряма AB і ${n} площини ${nazvy.slice(0, n).join(', ')}, що через неї проходять`, tilo);
}

// ——— Три попарно перпендикулярні прямі AB, AC, AD ———

/** «Кут кімнати»: AB — праворуч, AC — углиб, AD — угору, прямі кути при A; підписи відрізків: { AB: '16 см', CD: '?' }. */
export function tryPerpendykuliarni(pidpysy: Record<string, string> = {}, W0 = 300) {
  // Пропорції підібрано так, щоб точка C на малюнку не падала на відрізок DB.
  const T: Record<string, V3> = { A: [0, 0, 0], B: [1.6, 0, 0], C: [0, 1.4, 0], D: [0, 0, 1.3] };
  const pt = Object.values(T).map(proektsiia);
  const [xmin, xmax] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  const pole = 34;
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 180 / (ymax - ymin));
  const W = (xmax - xmin) * k + 2 * pole;
  const H = (ymax - ymin) * k + 2 * pole;
  const m3 = (t: V3): P => {
    const [x, y] = proektsiia(t);
    return [pole + (x - xmin) * k, pole + (ymax - y) * k];
  };
  const m = (n: string) => m3(T[n]);
  let tilo = '';
  for (const [p, q] of [['A', 'B'], ['A', 'C'], ['A', 'D']]) tilo += vidrizok(m(p), m(q), { k: 0, tovshch: 2.2 });
  for (const [p, q] of [['B', 'C'], ['B', 'D'], ['C', 'D']]) tilo += vidrizok(m(p), m(q), { k: 1, tovshch: 2.2 });
  // Прямі кути при A — три грані маленького кубика в куті, як позначка прямого кута в просторі.
  const rk = 0.12;
  const kuty: [V3, V3][] = [[[rk, 0, 0], [0, 0, rk]], [[rk, 0, 0], [0, rk, 0]], [[0, rk, 0], [0, 0, rk]]];
  for (const [u, w] of kuty) {
    const [p1, p2, p3] = [u, [u[0] + w[0], u[1] + w[1], u[2] + w[2]] as V3, w].map(m3);
    tilo += `<path d="M ${f(p1[0])} ${f(p1[1])} L ${f(p2[0])} ${f(p2[1])} L ${f(p3[0])} ${f(p3[1])}" fill="none" stroke="${kolir(4)}" stroke-width="1.6"/>`;
  }
  const opys = ['Прямі AB, AC і AD попарно перпендикулярні; відрізки BC, BD, CD'];
  for (const [r, t] of Object.entries(pidpysy)) {
    const [p, q] = [r[0], r[1]];
    const [X, Y] = [m(p), m(q)];
    const s: P = [(X[0] + Y[0]) / 2, (X[1] + Y[1]) / 2];
    // Ребра кута: AB — під відрізком, AD — праворуч, AC — праворуч нижче. Відрізки BC, BD, CD — просто
    // на середині, з обведенням кольором паперу: між похилими лініями місця збоку немає.
    const zsuv: Record<string, P> = { AB: [0, 12], AD: [20, 0], AC: [11, 10] };
    const [zx, zy] = zsuv[r] ?? [0, 0];
    tilo += napys([s[0] + zx, s[1] + zy], t, { k: p === 'A' ? 0 : 1, rozmir: 12 })
      .replace('<text ', '<text stroke="var(--ill-paper)" stroke-width="5" stroke-linejoin="round" paint-order="stroke" ');
    opys.push(`${r} = ${t}`);
  }
  for (const n of ['A', 'B', 'C', 'D']) {
    const p = m(n);
    const zsuv: Record<string, P> = { A: [-12, 10], B: [12, 8], C: [10, -8], D: [-12, -6] };
    tilo += tochka(p) + napys([p[0] + zsuv[n][0], p[1] + zsuv[n][1]], n, { k: 0, rozmir: 14, kursyv: true });
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

// ——— Взаємне розміщення площин (для задач на паралелепіпеді) ———

/** Площини паралелепіпеда через вершини: 6 граней і 6 діагональних прямокутників, вершини — по колу. */
export const PLOSHCHYNY_PAR: Vershyna[][] = [
  ...GRANI,
  ['A', 'C', 'C1', 'A1'], ['B', 'D', 'D1', 'B1'], ['A', 'B', 'C1', 'D1'],
  ['D', 'C', 'B1', 'A1'], ['A', 'D', 'C1', 'B1'], ['B', 'C', 'D1', 'A1'],
];

const normal = ([g1, g2, g3]: V3[]) => vekt(riz(g2, g1), riz(g3, g1));

export type RozmishchenniaPloshchyn = 'збігаються' | 'паралельні' | 'перетинаються';

/** Взаємне розміщення площин через точки a1a2a3 і b1b2b3. */
export function rozmishchenniaPloshchyn(a: V3[], b: V3[]): RozmishchenniaPloshchyn {
  const [n1, n2] = [normal(a), normal(b)];
  if (nul(vekt(n1, n2))) return Math.abs(skal(n1, riz(b[0], a[0]))) < 1e-9 ? 'збігаються' : 'паралельні';
  return 'перетинаються';
}

/** Чи перпендикулярні площини (кут між нормалями прямий). */
export const perpendykuliarniPloshchyny = (a: V3[], b: V3[]) => Math.abs(skal(normal(a), normal(b))) < 1e-9;

/** Те саме для площин через вершини прямокутного паралелепіпеда з ребрами 2, 3, 5 (не куб). */
export const ploshchynyVershyn = (p: string[], q: string[]) =>
  rozmishchenniaPloshchyn(p.slice(0, 3).map((v) => vershyna(v, 2, 3, 5)), q.slice(0, 3).map((v) => vershyna(v, 2, 3, 5)));
export const perpendykuliarniVershynyPl = (p: string[], q: string[]) =>
  perpendykuliarniPloshchyny(p.slice(0, 3).map((v) => vershyna(v, 2, 3, 5)), q.slice(0, 3).map((v) => vershyna(v, 2, 3, 5)));

/** «ACC1A1» → «ACC_1A_1» для формули. */
export const tploshchyna = (p: string[]) => p.map(tnazva).join('');

// ——— Пряма призма ———

export interface PryzmaOpts {
  /** Вершини основи в її площині: x — праворуч, y — углиб. */
  osnova: [number, number][];
  /** Висота (бічне ребро) у тих самих одиницях. */
  h: number;
  /** Назви вершин нижньої основи; верхня — з індексом 1. За замовчуванням A, B, C, … */
  nazvy?: string[];
  /** Підписи ребер: { AB: '5 см', AA1: '10 см' }. */
  pidpysy?: Record<string, string>;
  /** Зафарбувати основи. */
  osnovy?: boolean;
  /** Не підписувати вершини (для задач, де важлива лише форма). */
  bezNazv?: boolean;
  W?: number;
}

/** Пряма призма з довільною опуклою основою: невидимі ребра пунктиром (за гранями, поверненими від глядача). */
export function pryzma(o: PryzmaOpts) {
  const { osnova, h, W0 = 300 } = { ...o, W0: o.W ?? 300 };
  const n = osnova.length;
  const nazvy = o.nazvy ?? 'ABCDEFGHKLMN'.slice(0, n).split('');
  const plosha = osnova.reduce((s, [x, y], i) => s + x * osnova[(i + 1) % n][1] - osnova[(i + 1) % n][0] * y, 0);
  const znak = plosha > 0 ? 1 : -1;
  // Напрямок погляду: точки вздовж нього проєктуються в одну точку. Грань видна, якщо її зовнішня нормаль дивиться на нас.
  const pohliad: V3 = [-0.5 * Math.cos(0.7), 1, -0.5 * Math.sin(0.7)];
  const vydna = (nv: V3) => skal(nv, pohliad) < -1e-9;
  const bichna = (i: number): V3 => {
    const [[x1, y1], [x2, y2]] = [osnova[i], osnova[(i + 1) % n]];
    return [znak * (y2 - y1), -znak * (x2 - x1), 0];
  };
  const [nyzVydna, verkhVydna] = [vydna([0, 0, -1]), vydna([0, 0, 1])];
  const nyz: V3[] = osnova.map(([x, y]) => [x, y, 0]);
  const verkh: V3[] = osnova.map(([x, y]) => [x, y, h]);
  const pt = [...nyz, ...verkh].map(proektsiia);
  const [xmin, xmax] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  // Поле під найдовший підпис ребра: відступ від ребра плюс уся ширина напису (≈ 6,8 px на символ).
  const pole = Math.max(30, ...Object.values(o.pidpysy ?? {}).map((t) => 12 + t.length * 6.8));
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 200 / (ymax - ymin));
  const W = (xmax - xmin) * k + 2 * pole;
  const H = (ymax - ymin) * k + 2 * pole;
  const m = (t: V3): P => {
    const [x, y] = proektsiia(t);
    return [pole + (x - xmin) * k, pole + (ymax - y) * k];
  };
  const tsentr: P = [W / 2, H / 2];
  const imia = (v: string) => (v.endsWith('1') ? verkh : nyz)[nazvy.indexOf(v.replace(/1$/, ''))];

  let tilo = '';
  const opys = [`Пряма ${n}-кутна призма`];
  if (o.osnovy) {
    for (const t of [nyz, verkh]) {
      tilo += `<path d="${t.map(m).map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="var(--ill-1)" fill-opacity="0.15" stroke="none"/>`;
    }
  }
  const rebro = (a: V3, b: V3, vydne: boolean) => vidrizok(m(a), m(b), vydne ? { k: 0, tovshch: 1.8 } : { k: 0, tovshch: 1.3, shtrykh: true });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const bi = vydna(bichna(i));
    tilo += rebro(nyz[i], nyz[j], bi || nyzVydna);
    tilo += rebro(verkh[i], verkh[j], bi || verkhVydna);
    tilo += rebro(nyz[i], verkh[i], bi || vydna(bichna((i + n - 1) % n)));
  }
  for (const [r, t] of Object.entries(o.pidpysy ?? {})) {
    const [p, q] = r.match(/[A-Z]1?/g)!;
    const [A, B] = [m(imia(p)), m(imia(q))];
    const s: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    // Перпендикуляр до ребра на екрані — назовні від центра; відступ враховує ширину напису, щоб він не ліг на ребро.
    const dl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    let [nx, ny] = [-(B[1] - A[1]) / dl, (B[0] - A[0]) / dl];
    if ((s[0] - tsentr[0]) * nx + (s[1] - tsentr[1]) * ny < 0) [nx, ny] = [-nx, -ny];
    const vidstup = 5 + Math.abs(nx) * t.length * 3.4 + Math.abs(ny) * 8;
    tilo += napys([s[0] + nx * vidstup, s[1] + ny * vidstup], t, { k: 0, rozmir: 12 })
      .replace('<text ', '<text stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ');
    opys.push(`${nazva(p)}${nazva(q)} = ${t}`);
  }
  if (!o.bezNazv) {
    nazvy.forEach((v, i) => {
      for (const [t, v2, vhoru] of [[nyz[i], v, false], [verkh[i], `${v}1`, true]] as [V3, string, boolean][]) {
        const p = m(t);
        // Від центра своєї основи — убік, і трохи вниз (нижня) чи вгору (верхня).
        const tsO = m([osnova.reduce((s, q) => s + q[0], 0) / n, osnova.reduce((s, q) => s + q[1], 0) / n, vhoru ? h : 0]);
        let [dx, dy] = [p[0] - tsO[0], p[1] - tsO[1]];
        const d = Math.hypot(dx, dy) || 1;
        [dx, dy] = [dx / d, dy / d + (vhoru ? -0.6 : 0.6)];
        const d2 = Math.hypot(dx, dy) || 1;
        tilo += tochka(p) + napys([p[0] + (dx / d2) * 14, p[1] + (dy / d2) * 12], nazva(v2), { k: 0, rozmir: 14, kursyv: true })
          .replace('<text ', '<text stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ');
      }
    });
    opys[0] += ` ${nazvy.join('')}${nazvy.map((v) => nazva(`${v}1`)).join('')}`;
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

/** Правильний n-кутник радіуса 1 з горизонтальною передньою стороною (для основи призми). */
export function pravylnyi(n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
    return [Math.cos(t), Math.sin(t)] as [number, number];
  });
}

// ——— Розгортка прямої призми ———

export interface RozghortkaOpts {
  /** Основа, як у pryzma (вершини по колу). */
  osnova: [number, number][];
  h: number;
  /** Підписи сторін основи по черзі (під смугою бічних граней), наприклад ['5', '12', '13']. */
  storony?: string[];
  /** Підпис висоти збоку смуги, наприклад 'h' або '10 см'. */
  vysota?: string;
  /** Підпис усієї довжини смуги (периметр основи), наприклад 'P = 30 см'. */
  perymetr?: string;
  W?: number;
}

/**
 * Розгортка прямої n-кутної призми: смуга з n бічних граней-прямокутників (ширини — сторони основи, висота h)
 * і дві основи, прикладені до першої грані зверху й знизу. Під смугою — дужка завдовжки з периметр основи.
 */
export function rozghortkaPryzmy(o: RozghortkaOpts) {
  const { osnova, h } = o;
  const n = osnova.length;
  const storony = osnova.map(([x1, y1], i) => Math.hypot(osnova[(i + 1) % n][0] - x1, osnova[(i + 1) % n][1] - y1));
  const P = storony.reduce((s, a) => s + a, 0);
  // Основа в системі першої сторони: вершина 0 — початок, сторона 0 — уздовж осі x; решта вершин — по один бік.
  const [x0, y0] = osnova[0];
  const [ux, uy] = [(osnova[1][0] - x0) / storony[0], (osnova[1][1] - y0) / storony[0]];
  let lok = osnova.map(([x, y]): P => [(x - x0) * ux + (y - y0) * uy, -(x - x0) * uy + (y - y0) * ux]);
  if (lok.some(([, y]) => y < -1e-9)) lok = lok.map(([x, y]) => [x, -y]);
  const hOsn = Math.max(...lok.map(([, y]) => y));
  const [lMin, lMax] = [Math.min(0, ...lok.map(([x]) => x)), Math.max(storony[0], ...lok.map(([x]) => x))];
  const [xMin, xMax] = [Math.min(0, lMin), Math.max(P, lMax)];
  const pole = { l: 14 + (o.vysota ? o.vysota.length * 7 + 8 : 0), r: 14, t: 14, b: 14 + (o.perymetr ? 26 : 0) };
  const W0 = o.W ?? 340;
  const k = Math.min((W0 - pole.l - pole.r) / (xMax - xMin), 260 / (h + 2 * hOsn));
  const W = (xMax - xMin) * k + pole.l + pole.r;
  const yS = pole.t + hOsn * k; // верх смуги
  const H = yS + (h + hOsn) * k + pole.b;
  const X = (x: number) => pole.l + (x - xMin) * k;
  const shliakh = (pt: P[]) => `M ${pt.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')} Z`;
  const halo = (s: string) => s.replace('<text ', '<text stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ');

  let tilo = '';
  // Основи: зверху (дзеркально, назовні від смуги) і знизу.
  tilo += `<path d="${shliakh(lok.map(([x, y]) => [X(x), yS - y * k]))}" fill="var(--ill-1)" fill-opacity="0.2" stroke="var(--ill-1)" stroke-width="1.8"/>`;
  tilo += `<path d="${shliakh(lok.map(([x, y]) => [X(x), yS + h * k + y * k]))}" fill="var(--ill-1)" fill-opacity="0.2" stroke="var(--ill-1)" stroke-width="1.8"/>`;
  // Бічні грані.
  let x = 0;
  storony.forEach((a, i) => {
    tilo += `<rect x="${f(X(x))}" y="${f(yS)}" width="${f(a * k)}" height="${f(h * k)}" fill="var(--ill-3)" fill-opacity="${i % 2 ? 0.28 : 0.16}" stroke="var(--ill-3)" stroke-width="1.8"/>`;
    if (o.storony?.[i]) tilo += halo(napys([X(x + a / 2), yS + h * k - 11], o.storony[i], { k: 0, rozmir: 12 }));
    x += a;
  });
  if (o.vysota) tilo += halo(napys([X(0) - 6 - o.vysota.length * 3.5, yS + (h * k) / 2], o.vysota, { k: 0, rozmir: 12 }));
  if (o.perymetr) {
    // Дужка — під нижньою основою (вона прикладена до першої грані знизу).
    const yb = yS + (h + hOsn) * k + 8;
    tilo += `<path d="M ${f(X(0))} ${f(yb - 5)} L ${f(X(0))} ${f(yb)} L ${f(X(P))} ${f(yb)} L ${f(X(P))} ${f(yb - 5)}" fill="none" stroke="var(--ill-2)" stroke-width="1.8"/>`;
    tilo += halo(napys([X(P / 2), yb + 12], o.perymetr, { k: 2, rozmir: 13 }));
  }
  const opys = `Розгортка прямої ${n}-кутної призми: дві основи і смуга з ${n} бічних граней-прямокутників`;
  return svg(Math.round(W), Math.round(H), opys, tilo);
}

// ——— Піраміда ———

export interface PiramidaOpts {
  /** Основа: вершини по колу в її площині (x — праворуч, y — углиб). */
  osnova: [number, number][];
  /** Висота піраміди. */
  h: number;
  /** Основа висоти O (проєкція вершини); за замовчуванням — центр основи (середнє вершин). */
  tsentr?: [number, number];
  /** Назви вершин основи; за замовчуванням A, B, C, … Вершина піраміди — Q. */
  nazvy?: string[];
  /** Провести висоту QO (пунктиром, з прямим кутом). */
  vysota?: boolean;
  /** Провести апофему QK до середини сторони з цим номером (0 — перша сторона основи). */
  apofema?: number;
  /** Провести відрізок від O до вершини основи з цим номером (наприклад, OA — половина діагоналі). */
  doVershyny?: number;
  /** Підписи відрізків: { AB: '6 см', QA: '5 см', QO: '?', QK: '4 см', OK: '3 см', OA: '…' }. */
  pidpysy?: Record<string, string>;
  /** Зафарбувати основу. */
  osnovaKolir?: boolean;
  /** Показати призму з тією самою основою й висотою (тонкими сірими лініями). */
  pryzma?: boolean;
  /** Не підписувати точки. */
  bezNazv?: boolean;
  W?: number;
}

/** Напрям погляду: точки вздовж нього проєктуються в одну. Грань видна, якщо її зовнішня нормаль дивиться на нас. */
const POHLIAD: V3 = [-0.5 * Math.cos(0.7), 1, -0.5 * Math.sin(0.7)];
const vydnaNormal = (nv: V3) => skal(nv, POHLIAD) < -1e-9;
const HALO = '<text stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ';

/** Піраміда QABC… з будь-якою опуклою основою: невидимі ребра пунктиром, висота й апофема на вибір. */
export function piramida(o: PiramidaOpts) {
  const { osnova, h } = o;
  const W0 = o.W ?? 300;
  const n = osnova.length;
  const nazvy = o.nazvy ?? 'ABCDEFGHKLMN'.slice(0, n).split('');
  const [cx, cy] = o.tsentr ?? [osnova.reduce((s, p) => s + p[0], 0) / n, osnova.reduce((s, p) => s + p[1], 0) / n];
  const nyz: V3[] = osnova.map(([x, y]) => [x, y, 0]);
  const Q: V3 = [cx, cy, h];
  const O: V3 = [cx, cy, 0];
  const G: V3 = [cx, cy, h / 4];
  const tochky: Record<string, V3> = { Q, O };
  nazvy.forEach((v, i) => (tochky[v] = nyz[i]));
  const K: V3 | null = o.apofema === undefined ? null : nyz[o.apofema].map((c, j) => (c + nyz[(o.apofema! + 1) % n][j]) / 2) as V3;
  if (K) tochky.K = K;

  // Бічна грань i: вершини i, i + 1 і Q; нормаль — назовні від центра тіла.
  const bichna = (i: number): V3 => {
    let nv = vekt(riz(nyz[(i + 1) % n], nyz[i]), riz(Q, nyz[i]));
    if (skal(nv, riz(nyz[i], G)) < 0) nv = [-nv[0], -nv[1], -nv[2]];
    return nv;
  };
  const vydni = Array.from({ length: n }, (_, i) => vydnaNormal(bichna(i)));

  const vsi = [...nyz, Q, ...(o.pryzma ? nyz.map(([x, y]): V3 => [x, y, h]) : [])];
  const pt = vsi.map(proektsiia);
  const [xmin, xmax] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  const pole = Math.max(30, ...Object.values(o.pidpysy ?? {}).map((t) => 12 + t.length * 6.8));
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 210 / (ymax - ymin));
  const W = (xmax - xmin) * k + 2 * pole;
  const H = (ymax - ymin) * k + 2 * pole;
  const m = (t: V3): P => {
    const [x, y] = proektsiia(t);
    return [pole + (x - xmin) * k, pole + (ymax - y) * k];
  };
  const rebro = (a: V3, b: V3, vydne: boolean, kk = 0) =>
    vidrizok(m(a), m(b), vydne ? { k: kk, tovshch: 1.8 } : { k: kk, tovshch: 1.3, shtrykh: true });

  let tilo = '';
  const opys = [`${n === 3 ? 'Трикутна' : n === 4 ? 'Чотирикутна' : `${n}-кутна`} піраміда ${o.bezNazv ? '' : `Q${nazvy.join('')}`}`.trim()];
  if (o.pryzma) {
    // Призма з тією самою основою і висотою: верхня основа і бічні ребра — тонкі сірі лінії.
    const verkh: V3[] = osnova.map(([x, y]) => [x, y, h]);
    const ploshcha = osnova.reduce((s, [x, y], i) => s + x * osnova[(i + 1) % n][1] - osnova[(i + 1) % n][0] * y, 0);
    const znak = ploshcha > 0 ? 1 : -1;
    const bichnaPr = (i: number): V3 => {
      const [[x1, y1], [x2, y2]] = [osnova[i], osnova[(i + 1) % n]];
      return [znak * (y2 - y1), -znak * (x2 - x1), 0];
    };
    const sire = (a: V3, b: V3, vydne: boolean) =>
      `<line x1="${f(m(a)[0])}" y1="${f(m(a)[1])}" x2="${f(m(b)[0])}" y2="${f(m(b)[1])}" stroke="var(--ill-muted)" stroke-width="1.2"${vydne ? '' : ' stroke-dasharray="4 4"'}/>`;
    for (let i = 0; i < n; i++) {
      tilo += sire(verkh[i], verkh[(i + 1) % n], true);
      tilo += sire(nyz[i], verkh[i], vydnaNormal(bichnaPr(i)) || vydnaNormal(bichnaPr((i + n - 1) % n)));
    }
    opys.push('усередині призми з тією самою основою і висотою');
  }
  if (o.osnovaKolir) {
    tilo += `<path d="${nyz.map(m).map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="var(--ill-1)" fill-opacity="0.15" stroke="none"/>`;
  }
  for (let i = 0; i < n; i++) {
    tilo += rebro(nyz[i], nyz[(i + 1) % n], vydni[i]);
    tilo += rebro(nyz[i], Q, vydni[i] || vydni[(i + n - 1) % n]);
  }
  if (o.vysota) {
    tilo += rebro(Q, O, false, 4);
    const druha = K ?? nyz[o.doVershyny ?? 0];
    tilo += priamyi(m(O), m(Q), m(druha), 4);
    opys.push('QO — висота');
  }
  if (K) {
    tilo += rebro(Q, K, vydni[o.apofema!], 2);
    tilo += priamyi(m(K), m(Q), m(nyz[o.apofema!]), 2);
    if (o.vysota) tilo += rebro(O, K, false, 2);
    opys.push(`QK — апофема`);
  }
  if (o.doVershyny !== undefined) {
    tilo += rebro(O, nyz[o.doVershyny], false, 1);
  }
  for (const [r, t] of Object.entries(o.pidpysy ?? {})) {
    const [p, q] = r.match(/[A-Z]1?/g)!;
    const [A, B] = [m(tochky[p]), m(tochky[q])];
    // На стороні з апофемою середину займає точка K — підпис зсуваємо ближче до кінця.
    const t0 = K && [p, q].every((v) => [nazvy[o.apofema!], nazvy[(o.apofema! + 1) % n]].includes(v)) ? 0.27 : 0.5;
    const s: P = [A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0];
    const dl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    let [nx, ny] = [-(B[1] - A[1]) / dl, (B[0] - A[0]) / dl];
    // Висоту QO підписуємо з боку, де немає апофеми, решту — назовні від основи висоти O.
    const tsO = m(O);
    if (r === 'QO' || r === 'OQ') {
      const vlivo = K ? m(K)[0] > tsO[0] : false;
      if ((nx < 0) !== vlivo) [nx, ny] = [-nx, -ny];
    } else if ((s[0] - tsO[0]) * nx + (s[1] - tsO[1]) * ny < 0) [nx, ny] = [-nx, -ny];
    const vidstup = 5 + Math.abs(nx) * t.length * 3.4 + Math.abs(ny) * 8;
    tilo += napys([s[0] + nx * vidstup, s[1] + ny * vidstup], t, { k: 0, rozmir: 12 }).replace('<text ', HALO);
    opys.push(`${r} = ${t}`);
  }
  if (!o.bezNazv) {
    const tsO = m(O);
    nazvy.forEach((v, i) => {
      const p = m(nyz[i]);
      let [dx, dy] = [p[0] - tsO[0], p[1] - tsO[1]];
      const d = Math.hypot(dx, dy) || 1;
      [dx, dy] = [dx / d, dy / d + 0.5];
      const d2 = Math.hypot(dx, dy) || 1;
      tilo += tochka(p) + napys([p[0] + (dx / d2) * 14, p[1] + (dy / d2) * 12], v, { k: 0, rozmir: 14, kursyv: true }).replace('<text ', HALO);
    });
    const q = m(Q);
    tilo += tochka(q) + napys([q[0], q[1] - 13], 'Q', { k: 0, rozmir: 14, kursyv: true }).replace('<text ', HALO);
    if (o.vysota || o.doVershyny !== undefined) {
      const p = m(O);
      tilo += tochka(p) + napys([p[0] - 11, p[1] + 10], 'O', { k: 0, rozmir: 14, kursyv: true }).replace('<text ', HALO);
    }
    if (K) {
      const p = m(K);
      let [dx, dy] = [p[0] - tsO[0], p[1] - tsO[1]];
      const d = Math.hypot(dx, dy) || 1;
      [dx, dy] = [dx / d, dy / d];
      tilo += tochka(p) + napys([p[0] + dx * 13, p[1] + dy * 12], 'K', { k: 0, rozmir: 14, kursyv: true }).replace('<text ', HALO);
    }
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

// ——— Циліндр ———

export interface TsylindrOpts {
  r: number;
  h: number;
  /** Підписи: радіус (на верхній основі), висота (праворуч), діаметр (замість радіуса). */
  pidpysy?: { r?: string; h?: string; d?: string };
  /** Вісь OO₁ пунктиром і центри основ. */
  vis?: boolean;
  /** Зафарбувати основи. */
  osnovy?: boolean;
  W?: number;
}

/** Циліндр: основи — еліпси, задня половина нижньої основи пунктиром, радіус чи діаметр на верхній основі. */
export function tsylindr(o: TsylindrOpts) {
  const { r, h } = o;
  const W0 = o.W ?? 300;
  const sh = 0.3; // сплющення еліпса основи
  const poleX = 30 + Math.max(0, ...[o.pidpysy?.h ?? ''].map((t) => t.length * 6.8));
  const poleY = 30;
  const k = Math.min((W0 - 2 * poleX) / (2 * r), 200 / (h + 2 * sh * r));
  const [rx, ry] = [r * k, sh * r * k];
  const W = 2 * rx + 2 * poleX;
  const H = h * k + 2 * ry + 2 * poleY;
  const cx = W / 2;
  const yT = poleY + ry;
  const yB = yT + h * k;
  const opys = ['Циліндр'];
  let tilo = '';
  const elips = (y: number) => `<ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}"`;
  if (o.osnovy) {
    tilo += `${elips(yB)} fill="var(--ill-1)" fill-opacity="0.12" stroke="none"/>`;
    tilo += `<path d="M ${f(cx - rx)} ${f(yT)} L ${f(cx - rx)} ${f(yB)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yB)} L ${f(cx + rx)} ${f(yT)} Z" fill="var(--ill-3)" fill-opacity="0.1" stroke="none"/>`;
    tilo += `${elips(yT)} fill="var(--ill-1)" fill-opacity="0.2" stroke="none"/>`;
  }
  // Нижня основа: передня половина суцільна, задня — пунктиром.
  tilo += `<path d="M ${f(cx - rx)} ${f(yB)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yB)}" fill="none" stroke="var(--ill-ink)" stroke-width="1.8"/>`;
  tilo += `<path d="M ${f(cx - rx)} ${f(yB)} A ${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(yB)}" fill="none" stroke="var(--ill-ink)" stroke-width="1.3" stroke-dasharray="6 5"/>`;
  tilo += `${elips(yT)} fill="none" stroke="var(--ill-ink)" stroke-width="1.8"/>`;
  tilo += vidrizok([cx - rx, yT], [cx - rx, yB], { k: 0, tovshch: 1.8 }) + vidrizok([cx + rx, yT], [cx + rx, yB], { k: 0, tovshch: 1.8 });
  if (o.vis) {
    tilo += vidrizok([cx, yT], [cx, yB], { k: 4, tovshch: 1.3, shtrykh: true });
    tilo += tochka([cx, yT]) + tochka([cx, yB]);
    tilo += napys([cx - 12, yT - 9], 'O₁', { k: 0, rozmir: 14, kursyv: true }).replace('<text ', HALO);
    tilo += napys([cx - 12, yB + 11], 'O', { k: 0, rozmir: 14, kursyv: true }).replace('<text ', HALO);
    opys.push('OO₁ — вісь');
  }
  if (o.pidpysy?.d) {
    tilo += vidrizok([cx - rx, yT], [cx + rx, yT], { k: 2, tovshch: 1.8 });
    tilo += napys([cx + rx / 2, yT - 9], o.pidpysy.d, { k: 0, rozmir: 12 }).replace('<text ', HALO);
    opys.push(`діаметр ${o.pidpysy.d}`);
  } else if (o.pidpysy?.r) {
    tilo += vidrizok([cx, yT], [cx + rx, yT], { k: 2, tovshch: 1.8 });
    tilo += napys([cx + rx / 2, yT - 9], o.pidpysy.r, { k: 0, rozmir: 12 }).replace('<text ', HALO);
    opys.push(`радіус ${o.pidpysy.r}`);
  }
  if (o.pidpysy?.h) {
    tilo += napys([cx + rx + 6 + o.pidpysy.h.length * 3.4, (yT + yB) / 2], o.pidpysy.h, { k: 0, rozmir: 12 }).replace('<text ', HALO);
    opys.push(`висота ${o.pidpysy.h}`);
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

export interface RozghortkaTsylindraOpts {
  r: number;
  h: number;
  /** Підписи: висота збоку, довжина прямокутника (довжина кола основи) під ним, радіус у крузі. */
  pidpysy?: { h?: string; dovzhyna?: string; r?: string };
  W?: number;
}

/** Розгортка циліндра: прямокутник (бічна поверхня) завдовжки з довжину кола основи і два круги-основи. */
export function rozghortkaTsylindra(o: RozghortkaTsylindraOpts) {
  const { r, h } = o;
  const W0 = o.W ?? 320;
  const L = 2 * Math.PI * r;
  const pole = { l: 14 + (o.pidpysy?.h ? o.pidpysy.h.length * 7 + 8 : 0), r: 14, t: 12, b: 12 + (o.pidpysy?.dovzhyna ? 26 : 0) };
  const k = Math.min((W0 - pole.l - pole.r) / L, 280 / (h + 4 * r));
  const W = L * k + pole.l + pole.r;
  const x0 = pole.l;
  const yS = pole.t + 2 * r * k;
  const H = yS + h * k + 2 * r * k + pole.b;
  const xc = x0 + (L * k) / 2;
  let tilo = '';
  tilo += `<rect x="${f(x0)}" y="${f(yS)}" width="${f(L * k)}" height="${f(h * k)}" fill="var(--ill-3)" fill-opacity="0.18" stroke="var(--ill-3)" stroke-width="1.8"/>`;
  for (const cy of [yS - r * k, yS + h * k + r * k]) {
    tilo += `<circle cx="${f(xc)}" cy="${f(cy)}" r="${f(r * k)}" fill="var(--ill-1)" fill-opacity="0.2" stroke="var(--ill-1)" stroke-width="1.8"/>`;
  }
  if (o.pidpysy?.r) {
    const cy = yS - r * k;
    tilo += tochka([xc, cy]) + vidrizok([xc, cy], [xc + r * k, cy], { k: 2, tovshch: 1.6 });
    tilo += napys([xc + (r * k) / 2, cy - 9], o.pidpysy.r, { k: 0, rozmir: 12 }).replace('<text ', HALO);
  }
  if (o.pidpysy?.h) tilo += napys([x0 - 6 - o.pidpysy.h.length * 3.5, yS + (h * k) / 2], o.pidpysy.h, { k: 0, rozmir: 12 }).replace('<text ', HALO);
  if (o.pidpysy?.dovzhyna) {
    const yb = yS + h * k + 8;
    // Дужка під прямокутником; нижній круг посередині — підпис ставимо праворуч від нього.
    tilo += `<path d="M ${f(x0)} ${f(yb - 5)} L ${f(x0)} ${f(yb)} L ${f(x0 + L * k)} ${f(yb)} L ${f(x0 + L * k)} ${f(yb - 5)}" fill="none" stroke="var(--ill-2)" stroke-width="1.8"/>`;
    const xt = Math.min(x0 + L * k - 4 - o.pidpysy.dovzhyna.length * 3.6, Math.max(xc + r * k + 8 + o.pidpysy.dovzhyna.length * 3.6, x0 + (L * k) * 0.78));
    tilo += napys([xt, yb + 12], o.pidpysy.dovzhyna, { k: 2, rozmir: 13 }).replace('<text ', HALO);
  }
  return svg(Math.round(W), Math.round(H), 'Розгортка циліндра: прямокутник — бічна поверхня — і два круги-основи', tilo);
}

// ——— Конус ———

const SPLIUSHCH = 0.3; // сплющення еліпса основи — той самий кут огляду, що й у циліндра
const zHalo = (p: P, t: string, o: { k?: number; rozmir?: number; kursyv?: boolean } = {}) =>
  napys(p, t, { k: 0, rozmir: 12, kursyv: /^[a-z]$/i.test(t), ...o }).replace('<text ', HALO.replace('"4"', '"6.5"'));

/** Дуга еліпса від [x1, y1] до [x2, y2]: velyka — більша з двох дуг, znyzu — іде через нижню (передню) частину. */
const dugaElipsa = (a: P, b: P, rx: number, ry: number, o: { velyka?: boolean; znyzu?: boolean; shtrykh?: boolean; k?: number; sira?: boolean; tovshch?: number }) =>
  `<path d="M ${f(a[0])} ${f(a[1])} A ${f(rx)} ${f(ry)} 0 ${o.velyka ? 1 : 0} ${o.znyzu ? 0 : 1} ${f(b[0])} ${f(b[1])}" fill="none" stroke="${o.sira ? 'var(--ill-muted)' : kolir(o.k)}" stroke-width="${o.tovshch ?? (o.shtrykh ? 1.3 : 1.8)}"${o.shtrykh ? ' stroke-dasharray="6 5"' : ''}/>`;

/** Основа тіла обертання, якщо дивитися згори: передня половина суцільна, задня — пунктиром (або вся суцільна чи вся пунктирна). */
const elipsOsnovy = (cx: number, y: number, rx: number, vyd: 'nyz' | 'verkh' | 'skhovana', sira = false) => {
  const [a, b, ry]: [P, P, number] = [[cx - rx, y], [cx + rx, y], SPLIUSHCH * rx];
  const t = sira ? 1.2 : undefined;
  return dugaElipsa(a, b, rx, ry, { znyzu: true, shtrykh: vyd === 'skhovana', sira, tovshch: t })
    + dugaElipsa(a, b, rx, ry, { shtrykh: vyd !== 'verkh', sira, tovshch: t });
};
const zalyvkaElipsa = (cx: number, y: number, rx: number, k = 1, prozorist = 0.14) =>
  `<ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(SPLIUSHCH * rx)}" fill="${kolir(k)}" fill-opacity="${prozorist}" stroke="none"/>`;
const siryi = (a: P, b: P, shtrykh = false) =>
  `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="var(--ill-muted)" stroke-width="1.2"${shtrykh ? ' stroke-dasharray="4 4"' : ''}/>`;

/** Стрілка обертання навколо вертикальної осі: сплющене коло з вістрям, центр — [x, y]. */
const strilkaObertannia = ([x, y]: P, rx = 17) => {
  const [ry, g] = [rx * SPLIUSHCH, 0.35];
  const [a, b]: P[] = [[x - rx * Math.cos(g), y - ry * Math.sin(g)], [x + rx * Math.cos(g), y - ry * Math.sin(g)]];
  const n = Math.atan2(ry * Math.cos(g), rx * Math.sin(g)); // напрям «назад» уздовж дуги біля вістря
  const vus = (d: number) => `L ${f(b[0] + 7 * Math.cos(n + d))} ${f(b[1] + 7 * Math.sin(n + d))} M ${f(b[0])} ${f(b[1])}`;
  return dugaElipsa(a, b, rx, ry, { velyka: true, znyzu: true, k: 4, tovshch: 1.6 })
    + `<path d="M ${f(b[0])} ${f(b[1])} ${vus(0.55)} ${vus(-0.55)}" fill="none" stroke="var(--ill-4)" stroke-width="1.6" stroke-linecap="round"/>`;
};

export interface KonusOpts {
  r: number;
  h: number;
  /** Підписи: висота BO, радіус OA (або діаметр основи замість нього), твірна BA. Невідоме — «?». */
  pidpysy?: { h?: string; r?: string; d?: string; l?: string };
  /** Провести висоту BO (пунктиром, з прямим кутом при O). */
  vysota?: boolean;
  /** Букви: B — вершина, O — центр основи, A — точка кола основи. */
  nazvy?: boolean;
  /** Зафарбувати прямокутний трикутник AOB, обертанням якого утворено конус. */
  trykutnyk?: boolean;
  /** Виділити відрізок товстою лінією (для завдань «як називають цей відрізок»). */
  vydileno?: 'BO' | 'OA' | 'BA';
  /** Зафарбувати основу й бічну поверхню. */
  osnovy?: boolean;
  /** Циліндр з тією самою основою і висотою (тонкими сірими лініями). */
  tsylindr?: boolean;
  W?: number;
}

/** Конус: трикутник AOB лежить у площині малюнка, тож прямий кут, катети r і h та гіпотенузу-твірну l видно без спотворень. */
export function konus(o: KonusOpts) {
  const { r, h } = o;
  const p = o.pidpysy ?? {};
  const W0 = o.W ?? 300;
  const poleX = 34;
  const k = Math.min((W0 - 2 * poleX) / (2 * r), 190 / (h + SPLIUSHCH * r));
  const [rx, ry] = [r * k, SPLIUSHCH * r * k];
  const verkh = o.trykutnyk ? 40 : 28 + (o.tsylindr ? Math.max(0, ry - 12) : 0);
  const vuzka = ry < 19 && Boolean(p.r || p.d); // у вузьку основу напис не вміщується — ставимо під нею
  const W = 2 * rx + 2 * poleX;
  const H = verkh + h * k + ry + (vuzka ? 26 : 14);
  const cx = W / 2;
  const [B, O, A]: P[] = [[cx, verkh], [cx, verkh + h * k], [cx + rx, verkh + h * k]];
  const Al: P = [cx - rx, O[1]];
  const tvirna = Boolean(p.l || o.nazvy || o.trykutnyk || o.vydileno);
  // Контур — дотичні з вершини до еліпса основи; праворуч, якщо проведено твірну BA, контуром служить вона сама.
  const t = Math.min(0.95, ry / (h * k));
  const Tl: P = [cx - rx * Math.sqrt(1 - t * t), O[1] - ry * t];
  const Tr: P = tvirna ? A : [cx + rx * Math.sqrt(1 - t * t), O[1] - ry * t];
  const opys = ['Конус'];
  let tilo = '';
  if (o.tsylindr) {
    tilo += elipsOsnovy(cx, B[1], rx, 'verkh', true) + siryi([cx - rx, B[1]], Al) + siryi([cx + rx, B[1]], A);
    opys.push('усередині циліндра з тією самою основою і висотою');
  }
  if (o.osnovy) {
    tilo += zalyvkaElipsa(cx, O[1], rx);
    tilo += `<path d="M ${f(Tl[0])} ${f(Tl[1])} L ${f(B[0])} ${f(B[1])} L ${f(Tr[0])} ${f(Tr[1])} A ${f(rx)} ${f(ry)} 0 1 1 ${f(Tl[0])} ${f(Tl[1])} Z" fill="var(--ill-3)" fill-opacity="0.12" stroke="none"/>`;
  }
  if (o.trykutnyk) {
    tilo += `<path d="M ${f(A[0])} ${f(A[1])} L ${f(O[0])} ${f(O[1])} L ${f(B[0])} ${f(B[1])} Z" fill="var(--ill-2)" fill-opacity="0.2" stroke="none"/>`;
    opys.push('трикутник AOB, який обертали навколо катета BO, зафарбовано');
    tilo += vidrizok([cx, B[1] - 34], B, { k: 4, tovshch: 1.4, shtrykh: true }) + strilkaObertannia([cx, B[1] - 22]);
  }
  tilo += dugaElipsa(Tl, Tr, rx, ry, { velyka: true, znyzu: true });
  tilo += dugaElipsa(Tl, Tr, rx, ry, { shtrykh: true });
  tilo += vidrizok(B, Tl, { k: 0, tovshch: 1.8 });
  const vyd = (v: 'BO' | 'OA' | 'BA') => o.vydileno === v;
  const kol = (v: 'BO' | 'OA' | 'BA', k0: number) => (o.vydileno ? (vyd(v) ? 2 : 0) : k0);
  tilo += vidrizok(B, Tr, tvirna ? { k: kol('BA', p.l || o.trykutnyk ? 2 : 0), tovshch: vyd('BA') ? 4 : o.vydileno ? 1.8 : 2.2 } : { k: 0, tovshch: 1.8 });
  if (o.vysota || p.h || o.vydileno) {
    tilo += vidrizok(B, O, { k: kol('BO', 4), tovshch: vyd('BO') ? 4 : 1.5, shtrykh: !vyd('BO') });
    tilo += priamyi(O, B, A, kol('BO', 4));
  }
  if (p.d) {
    tilo += vidrizok(Al, A, { k: 1, tovshch: 1.8 });
    tilo += zHalo([cx, O[1] + (vuzka ? ry + 11 : Math.max(9, ry * 0.5))], p.d);
    opys.push(`діаметр основи ${p.d}`);
  } else if (p.r || o.nazvy || o.trykutnyk || o.vydileno) {
    tilo += vidrizok(O, A, { k: kol('OA', 1), tovshch: vyd('OA') ? 4 : 1.8 });
    if (p.r) {
      tilo += zHalo([cx + rx / 2, O[1] + (vuzka ? ry + 11 : Math.max(9, ry * 0.45))], p.r);
      opys.push(`радіус основи ${p.r}`);
    }
  }
  if (p.h) {
    // У плаского конуса — вище, щоб підпис не ліг на задню дугу основи.
    tilo += zHalo([cx - 7 - p.h.length * 3.5, Math.max(B[1] + h * k * 0.4, Math.min(B[1] + h * k * 0.58, O[1] - ry - 11))], p.h);
    opys.push(`висота ${p.h}`);
  }
  if (p.l) {
    const dl = Math.hypot(rx, h * k);
    const [nx, ny] = [(h * k) / dl, -rx / dl];
    const v = 6 + nx * p.l.length * 3.5 + Math.abs(ny) * 8;
    tilo += zHalo([cx + rx * 0.5 + nx * v, B[1] + h * k * 0.5 + ny * v], p.l);
    opys.push(`твірна ${p.l}`);
  }
  if (o.vydileno) opys.push(`виділено відрізок ${o.vydileno}`);
  if (o.nazvy || o.vydileno) {
    const l = (q: P, dx: number, dy: number, b: string) => tochka(q) + zHalo([q[0] + dx, q[1] + dy], b, { rozmir: 14, kursyv: true });
    tilo += (o.trykutnyk ? l(B, 14, -2, 'B') : l(B, 0, -13, 'B')) + l(O, -12, 10, 'O') + l(A, 13, 3, 'A');
    if (!o.vydileno) opys.push('B — вершина, O — центр основи, A — точка кола основи');
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

export interface RozghortkaKonusaOpts {
  r: number;
  /** Твірна (радіус сектора); має бути більшою за r. */
  l: number;
  /** Підписи: твірна — біля сторони сектора, duha — під дугою, r — у крузі-основі. */
  pidpysy?: { l?: string; duha?: string; r?: string };
  /** Підписати вершину конуса B — тепер це центр сектора. */
  nazvy?: boolean;
  W?: number;
}

/** Розгортка конуса: сектор радіуса l з дугою завдовжки 2πr і круг-основа. Дуга й коло основи — одного кольору: вони рівні. */
export function rozghortkaKonusa(o: RozghortkaKonusaOpts) {
  const { r, l } = o;
  const p = o.pidpysy ?? {};
  const W0 = o.W ?? 300;
  const pol = (Math.PI * r) / l; // половина кута сектора: 2πr : l — весь кут у радіанах
  const pivshyr = pol >= Math.PI / 2 ? l : l * Math.sin(pol);
  const verkhY = Math.min(0, l * Math.cos(pol));
  const pole = { x: 16 + (p.l && pol < Math.PI / 2 ? p.l.length * 4 : 0), t: o.nazvy ? 26 : 12, b: 12 };
  const k = Math.min((W0 - 2 * pole.x) / (2 * pivshyr), 250 / (l + 2 * r - verkhY));
  const W = 2 * pivshyr * k + 2 * pole.x;
  const H = (l + 2 * r - verkhY) * k + pole.t + pole.b;
  const S: P = [W / 2, pole.t - verkhY * k];
  const naDuzi = (kut: number, d = 0): P => [S[0] + (l * k + d) * Math.sin(kut), S[1] + (l * k + d) * Math.cos(kut)];
  const [P1, P2] = [naDuzi(-pol), naDuzi(pol)];
  const velyka = pol > Math.PI / 2;
  const L = f(l * k);
  let tilo = `<path d="M ${f(S[0])} ${f(S[1])} L ${f(P1[0])} ${f(P1[1])} A ${L} ${L} 0 ${velyka ? 1 : 0} 0 ${f(P2[0])} ${f(P2[1])} Z" fill="var(--ill-3)" fill-opacity="0.18" stroke="none"/>`;
  tilo += vidrizok(S, P1, { k: 2, tovshch: 2 }) + vidrizok(S, P2, { k: 2, tovshch: 2 });
  const C: P = [S[0], S[1] + (l + r) * k];
  tilo += `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${f(r * k)}" fill="var(--ill-1)" fill-opacity="0.18" stroke="var(--ill-1)" stroke-width="2.2"/>`;
  tilo += dugaElipsa(P1, P2, l * k, l * k, { velyka, znyzu: true, k: 1, tovshch: 2.6 });
  tilo += tochka(S);
  const opys = ['Розгортка конуса: сектор — бічна поверхня — і круг-основа'];
  if (o.nazvy) tilo += zHalo([S[0], S[1] - 13], 'B', { rozmir: 14, kursyv: true });
  if (p.r) {
    tilo += tochka(C) + vidrizok(C, [C[0] + r * k, C[1]], { k: 1, tovshch: 1.8 });
    tilo += zHalo([C[0] + (r * k) / 2, C[1] - 9], p.r);
    opys.push(`радіус основи ${p.r}`);
  }
  if (p.l) {
    // Підпис твірної — назовні від сектора, біля лівої сторони (у великого сектора — над нею).
    const s: P = [(S[0] + P1[0]) / 2, (S[1] + P1[1]) / 2];
    const [nx, ny] = [-Math.cos(pol), -Math.sin(pol)];
    const v = 6 + Math.abs(nx) * p.l.length * 3.6 + Math.abs(ny) * 8;
    tilo += zHalo([s[0] + nx * v, s[1] + ny * v], p.l);
    opys.push(`радіус сектора ${p.l}`);
  }
  if (p.duha) {
    const q = naDuzi(-pol * 0.58, 12);
    tilo += zHalo([Math.max(p.duha.length * 3.7 + 2, q[0] - p.duha.length * 2.2), q[1] + 4], p.duha, { k: 1, rozmir: 13 });
    opys.push(`дуга сектора ${p.duha}`);
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

// ——— Куля ———

export interface KuliaOpts {
  /** Підпис радіуса або діаметра. Невідоме — «?». */
  pidpysy?: { r?: string; d?: string };
  /** Півкруг, обертанням якого навколо діаметра AB утворено кулю, з буквами A, B, C, O. */
  pivkruh?: boolean;
  /** Циліндр, у який куля щільно входить: той самий радіус, висота — діаметр кулі (тонкими сірими лініями). */
  tsylindr?: boolean;
  W?: number;
}

const kuliaTilo = (c: P, R: number) =>
  `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(R)}" fill="var(--ill-3)" fill-opacity="0.12" stroke="var(--ill-ink)" stroke-width="1.8"/>`;

/** Куля з центром O: «екватор» (задня половина пунктиром) і радіус чи діаметр — або півкруг, який обертали. */
export function kulia(o: KuliaOpts = {}) {
  const p = o.pidpysy ?? {};
  const R = Math.min(82, ((o.W ?? 300) - 80) / 2);
  const poleX = 40;
  const verkh = o.pivkruh ? 42 : o.tsylindr ? 16 + SPLIUSHCH * R : 14;
  const W = 2 * R + 2 * poleX;
  const H = 2 * R + verkh + (o.pivkruh ? 26 : verkh);
  const O: P = [W / 2, verkh + R];
  const opys = ['Куля'];
  let tilo = '';
  if (o.tsylindr) {
    tilo += elipsOsnovy(O[0], O[1] - R, R, 'verkh', true) + elipsOsnovy(O[0], O[1] + R, R, 'nyz', true);
    tilo += siryi([O[0] - R, O[1] - R], [O[0] - R, O[1] + R]) + siryi([O[0] + R, O[1] - R], [O[0] + R, O[1] + R]);
    opys.push('у циліндрі, який вона щільно заповнює: торкається обох основ і бічної поверхні');
  }
  tilo += kuliaTilo(O, R);
  if (o.pivkruh) {
    // Вигляд збоку: вісь обертання AB вертикальна, півкруг повернуто до нас — його дуга сплющена.
    const m = 0.42 * R;
    const [A, B]: P[] = [[O[0], O[1] - R], [O[0], O[1] + R]];
    tilo += `<path d="M ${f(A[0])} ${f(A[1])} A ${f(m)} ${f(R)} 0 0 0 ${f(B[0])} ${f(B[1])}" fill="var(--ill-1)" fill-opacity="0.22" stroke="var(--ill-ink)" stroke-width="1.6"/>`;
    tilo += `<path d="M ${f(A[0])} ${f(A[1])} A ${f(m)} ${f(R)} 0 0 1 ${f(B[0])} ${f(B[1])}" fill="none" stroke="var(--ill-ink)" stroke-width="1.3" stroke-dasharray="6 5"/>`;
    tilo += vidrizok([A[0], A[1] - 34], [B[0], B[1] + 20], { k: 4, tovshch: 1.4, shtrykh: true }) + strilkaObertannia([A[0], A[1] - 24]);
    const g = 0.55;
    const C: P = [O[0] - m * Math.cos(g), O[1] + R * Math.sin(g)];
    tilo += vidrizok(O, C, { k: 2, tovshch: 2 });
    if (p.r) tilo += zHalo([(O[0] + C[0]) / 2 - 4, (O[1] + C[1]) / 2 - 11], p.r);
    const l = (q: P, dx: number, dy: number, b: string) => tochka(q) + zHalo([q[0] + dx, q[1] + dy], b, { rozmir: 14, kursyv: true });
    tilo += l(A, 13, -9, 'A') + l(B, 13, 10, 'B') + l(C, -12, 8, 'C') + l(O, 13, 2, 'O');
    opys.push('утворена обертанням півкруга навколо діаметра AB; O — центр, OC — радіус');
  } else {
    tilo += zalyvkaElipsa(O[0], O[1], R, 1, 0.14) + elipsOsnovy(O[0], O[1], R, 'nyz');
    if (p.d) {
      tilo += vidrizok([O[0] - R, O[1]], [O[0] + R, O[1]], { k: 2, tovshch: 2 });
      tilo += zHalo([O[0], O[1] - 10], p.d) + tochka(O);
      opys.push(`діаметр ${p.d}`);
    } else {
      if (p.r) {
        tilo += vidrizok(O, [O[0] + R, O[1]], { k: 2, tovshch: 2 });
        tilo += zHalo([O[0] + R / 2, O[1] - 10], p.r);
        opys.push(`радіус ${p.r}`);
      }
      tilo += tochka(O);
    }
  }
  return svg(Math.round(W), Math.round(H), opys.join('; '), tilo);
}

/** Поверхня кулі — чотири круги того самого радіуса: дослід з апельсиновою шкіркою. */
export function kuliaIKruhy(o: { r?: string; W?: number } = {}) {
  const W = o.W ?? 316;
  const R = (W - 56) / 6.2;
  const r = o.r ?? 'r';
  const H = 4 * R + 6 + 20;
  const yc = H / 2;
  const K: P = [8 + R, yc];
  let tilo = kuliaTilo(K, R) + zalyvkaElipsa(K[0], K[1], R, 1, 0.22) + elipsOsnovy(K[0], K[1], R, 'nyz');
  tilo += vidrizok(K, [K[0] + R, K[1]], { k: 2, tovshch: 2 }) + tochka(K) + zHalo([K[0] + R / 2, K[1] - 9], r);
  tilo += napys([8 + 2 * R + 17, yc], '=', { k: 0, rozmir: 22 });
  const x0 = 8 + 2 * R + 34;
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const c: P = [x0 + R + i * (2 * R + 6), 10 + R + j * (2 * R + 6)];
    tilo += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(R)}" fill="var(--ill-1)" fill-opacity="0.2" stroke="var(--ill-1)" stroke-width="1.8"/>`;
    tilo += vidrizok(c, [c[0] + R, c[1]], { k: 2, tovshch: 2 }) + tochka(c) + zHalo([c[0] + R / 2, c[1] - 9], r);
  }
  return svg(Math.round(x0 + 4 * R + 6 + 8), Math.round(H), 'Поверхню кулі покривають чотири круги того самого радіуса', tilo);
}

/** Конус + куля = циліндр: радіус у всіх r, висота конуса й циліндра 2r; об'єми відносяться як 1 : 2 : 3. */
export function konusKuliaTsylindr(o: { W?: number; pidpysy?: string[] } = {}) {
  const W = o.W ?? 316;
  const prom = 26;
  const R = (W - 2 * prom - 16) / 6;
  const ry = SPLIUSHCH * R;
  const [yT, yB] = [10 + ry, 10 + ry + 2 * R];
  const xs = [0, 1, 2].map((i) => 8 + R + i * (2 * R + prom));
  const H = yB + ry + 44;
  let tilo = '';
  // Конус.
  tilo += zalyvkaElipsa(xs[0], yB, R);
  tilo += `<path d="M ${f(xs[0] - R)} ${f(yB)} L ${f(xs[0])} ${f(yT)} L ${f(xs[0] + R)} ${f(yB)} A ${f(R)} ${f(ry)} 0 0 1 ${f(xs[0] - R)} ${f(yB)} Z" fill="var(--ill-2)" fill-opacity="0.22" stroke="none"/>`;
  tilo += elipsOsnovy(xs[0], yB, R, 'nyz') + vidrizok([xs[0], yT], [xs[0] - R, yB], { k: 0, tovshch: 1.8 }) + vidrizok([xs[0], yT], [xs[0] + R, yB], { k: 0, tovshch: 1.8 });
  // Куля.
  tilo += `<circle cx="${f(xs[1])}" cy="${f(yT + R)}" r="${f(R)}" fill="var(--ill-1)" fill-opacity="0.24" stroke="var(--ill-ink)" stroke-width="1.8"/>`;
  tilo += elipsOsnovy(xs[1], yT + R, R, 'nyz');
  // Циліндр: нижня третина — кольору конуса, решта — кольору кулі.
  const ym = yB - (2 * R) / 3;
  const smuha = (y1: number, y2: number, k: number, prozorist: number) =>
    `<path d="M ${f(xs[2] - R)} ${f(y1)} L ${f(xs[2] - R)} ${f(y2)} A ${f(R)} ${f(ry)} 0 0 0 ${f(xs[2] + R)} ${f(y2)} L ${f(xs[2] + R)} ${f(y1)} A ${f(R)} ${f(ry)} 0 0 1 ${f(xs[2] - R)} ${f(y1)} Z" fill="${kolir(k)}" fill-opacity="${prozorist}" stroke="none"/>`;
  tilo += smuha(ym, yB, 2, 0.24) + smuha(yT, ym, 1, 0.26) + zalyvkaElipsa(xs[2], yT, R, 1, 0.14);
  tilo += dugaElipsa([xs[2] - R, ym], [xs[2] + R, ym], R, ry, { znyzu: true, tovshch: 1.2 });
  tilo += elipsOsnovy(xs[2], yB, R, 'nyz') + elipsOsnovy(xs[2], yT, R, 'verkh');
  tilo += vidrizok([xs[2] - R, yT], [xs[2] - R, yB], { k: 0, tovshch: 1.8 }) + vidrizok([xs[2] + R, yT], [xs[2] + R, yB], { k: 0, tovshch: 1.8 });
  tilo += napys([(xs[0] + xs[1]) / 2, yT + R], '+', { k: 0, rozmir: 22 }) + napys([(xs[1] + xs[2]) / 2, yT + R], '=', { k: 0, rozmir: 22 });
  const niz = o.pidpysy ?? ['1 частина', '2 частини', '3 частини'];
  const TILA = ['конус', 'куля', 'циліндр'];
  TILA.forEach((t, i) => {
    tilo += napys([xs[i], yB + ry + 14], t, { k: 0, rozmir: 13 }) + napys([xs[i], yB + ry + 31], niz[i], { k: 0, rozmir: 12 });
  });
  return svg(W, Math.round(H), `Конус і куля разом мають такий об'єм, як циліндр. Радіус у всіх однаковий, висота конуса й циліндра — діаметр кулі. ${TILA.map((t, i) => (niz[i] ? `${t} — ${niz[i]}` : t)).join(', ')}`, tilo);
}

// ——— Складене тіло обертання ———

export interface ChastynaTila {
  vyd: 'konus' | 'tsylindr' | 'pivkulia';
  /** Радіус основи. */
  r: number;
  /** Висота; у півкулі не вказуємо — вона дорівнює радіусу. */
  h?: number;
  /** Підпис висоти — збоку, розмірною лінією. */
  pidpysH?: string;
  /** Підпис радіуса чи діаметра на основі цієї частини. */
  pidpysR?: string;
  pidpysD?: string;
}

/**
 * Тіло з конусів, циліндрів і півкуль на спільній осі: частини — згори вниз. Перший конус чи півкуля — вершиною вгору,
 * останні — донизу, між ними лише циліндри. Нижня частина не ширша за верхню: те, що закриває край верхньої, — пунктиром.
 */
export function tiloObertannia(o: { chastyny: ChastynaTila[]; W?: number }) {
  const ch = o.chastyny;
  const n = ch.length;
  const W0 = o.W ?? 300;
  const vysoty = ch.map((c) => (c.vyd === 'pivkulia' ? c.r : c.h ?? 1));
  const Rmax = Math.max(...ch.map((c) => c.r));
  const zboku = Math.max(0, ...ch.map((c) => (c.pidpysH ? c.pidpysH.length * 7.2 + 26 : 0)));
  const suma = vysoty.reduce((a, b) => a + b, 0);
  const zverkhu = ch[0].vyd === 'tsylindr' ? SPLIUSHCH * ch[0].r : 0;
  const znyzu = ch[n - 1].vyd === 'tsylindr' ? SPLIUSHCH * ch[n - 1].r : 0;
  const k = Math.min((W0 - 2 * Math.max(16, zboku)) / (2 * Rmax), 230 / (suma + zverkhu + znyzu));
  const pole = Math.max(16, zboku);
  const W = 2 * Rmax * k + 2 * pole;
  const H = (suma + zverkhu + znyzu) * k + 28;
  const cx = W / 2;
  const rivni = [14 + zverkhu * k];
  for (const v of vysoty) rivni.push(rivni[rivni.length - 1] + v * k);
  const NAZVA = { konus: 'конус', tsylindr: 'циліндр', pivkulia: 'півкуля' };
  let zal = '';
  let lin = '';
  let pid = '';
  const zeleno = 'fill="var(--ill-3)" fill-opacity="0.12" stroke="none"';
  ch.forEach((c, i) => {
    const [y1, y2, rx] = [rivni[i], rivni[i + 1], c.r * k];
    const dohory = i === 0 && c.vyd !== 'tsylindr';
    const [l, p] = [cx - rx, cx + rx];
    // Бік нижчої, вужчої частини починається під краєм верхньої: до краю — пунктир.
    const Rv = i > 0 ? ch[i - 1].r : 0;
    const skhov = Rv > c.r + 1e-9 ? SPLIUSHCH * k * Math.sqrt(Rv * Rv - c.r * c.r) : 0;
    const bik = (a: P, b: P) => {
      if (!skhov) return vidrizok(a, b, { k: 0, tovshch: 1.8 });
      const t = Math.min(1, Math.max(0, y1 + skhov - a[1]) / (b[1] - a[1]));
      const s: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return vidrizok(a, s, { k: 0, tovshch: 1.3, shtrykh: true }) + vidrizok(s, b, { k: 0, tovshch: 1.8 });
    };
    if (c.vyd === 'tsylindr') {
      const dno = i === n - 1 ? `A ${f(rx)} ${f(SPLIUSHCH * rx)} 0 0 0 ${f(p)} ${f(y2)}` : `L ${f(p)} ${f(y2)}`;
      zal += `<path d="M ${f(l)} ${f(y1)} L ${f(l)} ${f(y2)} ${dno} L ${f(p)} ${f(y1)} Z" ${zeleno}/>`;
      if (i === 0) zal += zalyvkaElipsa(cx, y1, rx, 1, 0.2);
      if (i === n - 1) zal += zalyvkaElipsa(cx, y2, rx, 1, 0.12);
      lin += bik([l, y1], [l, y2]) + bik([p, y1], [p, y2]);
      if (i === 0) lin += elipsOsnovy(cx, y1, rx, 'verkh');
      if (i === n - 1) lin += elipsOsnovy(cx, y2, rx, 'nyz');
    } else if (c.vyd === 'konus') {
      // Контур — дотичні з вершини до еліпса основи, як в окремого конуса.
      const [v, yo]: [P, number] = dohory ? [[cx, y1], y2] : [[cx, y2], y1];
      const ry = SPLIUSHCH * rx;
      const t = Math.min(0.95, ry / (y2 - y1));
      const [dx, dy] = [rx * Math.sqrt(1 - t * t), dohory ? -ry * t : ry * t];
      const [Tl, Tr]: P[] = [[cx - dx, yo + dy], [cx + dx, yo + dy]];
      zal += `<path d="M ${[[l, yo], Tl, v, Tr, [p, yo]].map(([a, b]) => `${f(a)} ${f(b)}`).join(' L ')} Z" ${zeleno}/>`;
      lin += bik(Tl, v) + bik(Tr, v);
      if (dohory) lin += dugaElipsa([l, yo], Tl, rx, ry, {}) + dugaElipsa(Tr, [p, yo], rx, ry, {});
    } else {
      const yo = dohory ? y2 : y1;
      const d = `M ${f(l)} ${f(yo)} A ${f(rx)} ${f(rx)} 0 0 ${dohory ? 1 : 0} ${f(p)} ${f(yo)}`;
      zal += `<path d="${d} Z" ${zeleno}/>`;
      lin += `<path d="${d}" fill="none" stroke="var(--ill-ink)" stroke-width="1.8"/>`;
    }
    // Стик з наступною частиною.
    if (i < n - 1) {
      const [Ru, Rd] = [c.r * k, ch[i + 1].r * k];
      zal += zalyvkaElipsa(cx, y2, Math.max(Ru, Rd));
      lin += elipsOsnovy(cx, y2, Ru, 'nyz');
      if (Rd < Ru - 0.5) lin += elipsOsnovy(cx, y2, Rd, 'skhovana');
    }
    // Підписи: радіус чи діаметр — на основі, висота — розмірною лінією праворуч.
    const yo = i === n - 1 && n > 1 ? y1 : y2;
    if (c.pidpysD) {
      pid += vidrizok([l, yo], [p, yo], { k: 2, tovshch: 2 }) + zHalo([cx, yo - 9], c.pidpysD);
    } else if (c.pidpysR) {
      pid += vidrizok([cx, yo], [p, yo], { k: 2, tovshch: 2 }) + tochka([cx, yo]) + zHalo([cx + rx / 2, yo - 9], c.pidpysR);
    }
    if (c.pidpysH) {
      const x = cx + Rmax * k + 12;
      pid += siryi([x, y1 + 1], [x, y2 - 1]) + siryi([x - 4, y1 + 1], [x + 4, y1 + 1]) + siryi([x - 4, y2 - 1], [x + 4, y2 - 1]);
      pid += zHalo([x + 8 + c.pidpysH.length * 3.5, (y1 + y2) / 2], c.pidpysH);
    }
  });
  const opys = ch.map((c) => [NAZVA[c.vyd], c.pidpysR && `радіус ${c.pidpysR}`, c.pidpysD && `діаметр ${c.pidpysD}`, c.pidpysH && `висота ${c.pidpysH}`].filter(Boolean).join(', '));
  return svg(Math.round(W), Math.round(H), `Тіло згори вниз: ${opys.join('; ')}`, zal + lin + pid);
}
