// Стереометрія (9 клас): прямокутний паралелепіпед ABCDA₁B₁C₁D₁ у косокутній проєкції з виділеними прямими й гранню,
// площина з точками на ній і поза нею, перпендикуляром і похилими, кілька площин через одну пряму. Невидимі лінії —
// пунктиром. Також «геометрія» для задач: взаємне розміщення двох прямих і прямої та площини за координатами вершин.
// Повертає SVG-рядок: його вставляють і компонент Prostir, і тренажери (поле `malunok`). Малюнок не видає відповідь:
// він показує лише те, що дано в умові. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, napys, priamyi, svg, tochka, vidrizok } from './trykutnyky.ts';

export type V3 = [number, number, number];

const f = (v: number) => v.toFixed(1);
const kolir = (k = 0) => (k ? `var(--ill-${k})` : 'var(--ill-ink)');

/** Косокутна проєкція: x — праворуч, y — углиб (праворуч угору під 40°, скорочено вдвічі), z — угору. */
const proektsiia = ([x, y, z]: V3): P => [x + 0.5 * y * Math.cos(0.7), z + 0.5 * y * Math.sin(0.7)];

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

const riz = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vekt = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const skal = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nul = (a: V3) => a.every((x) => Math.abs(x) < 1e-9);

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
  if (o.hran) {
    const t = o.hran.vershyny.map(m);
    tilo += `<path d="${t.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(o.hran.k ?? 3)}" fill-opacity="0.18" stroke="none"/>`;
    if (o.hran.nazva) {
      // Назва площини — ближче до першої вершини грані, всередині неї.
      const s: P = [t.reduce((q, p) => q + p[0], 0) / t.length, t.reduce((q, p) => q + p[1], 0) / t.length];
      const p: P = [t[0][0] + 0.7 * (s[0] - t[0][0]), t[0][1] + 0.7 * (s[1] - t[0][1])];
      tilo += napys(p, o.hran.nazva, { k: o.hran.k ?? 3, rozmir: 16, kursyv: true });
      opys.push(`грань ${o.hran.vershyny.map(nazva).join('')} зафарбовано — площина ${o.hran.nazva}`);
    }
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
  W?: number;
}

export function ploshchyna(o: PloshchynaOpts) {
  const W0 = o.W ?? 300;
  const [Lx, Ly] = [1, 1.5];
  const svit = (u: number, v: number, h = 0): P => proektsiia([u * Lx, v * Ly, h * Lx]);
  const kuty: P[] = [svit(0, 0), svit(1, 0), svit(1, 1), svit(0, 1)];
  const tt = o.tochky.map((t) => svit(t.u, t.v, t.h));
  const vsi = [...kuty, ...tt];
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
  const naPl = o.tochky.filter((t) => !t.h).map((t) => t.nazva);
  const poza = o.tochky.filter((t) => t.h).map((t) => t.nazva);
  if (naPl.length) opys.push(`у площині: ${naPl.join(', ')}`);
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
