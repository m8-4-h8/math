// Паралельність у просторі (10 клас). Моделі з життя: двері біля стіни (край дверей паралельний стіні за будь-якого кута) і
// два рівні на дошці, яку нахиляють (одного напрямку замало). Готові малюнки до задач: трикутник або трапеція, які
// перетинає площина, паралельна стороні, і дві прямі через точку S, що перетинають дві паралельні площини.
// Повертає SVG-рядки: їх вставляють і компоненти Dveri, DvaRivni, Ploshchyny, і тренажери (поле `malunok`). Малюнок показує
// лише те, що дано в умові. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { mizh, ploshchynyIPriami } from './pererizy.ts';
import { type Ramka, bukvaBilia } from './pidpysy.ts';
import { type V3, proektsiia } from './prostir.ts';
import { type P, napys, svg, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const kolir = (k = 0) => (k ? `var(--ill-${k})` : 'var(--ill-ink)');
/** Обведення букви кольором паперу: лінії її не перекреслюють. */
const halo = (s: string) => s.replace('text-anchor="middle"', 'text-anchor="middle" stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"');
/** Многокутник: заливка кольором `k` і, якщо треба, контур. */
const mnohokutnyk = (tt: P[], k: number | 'paper', prozorist: number, tovshch = 0) =>
  `<path d="${tt.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${k === 'paper' ? 'var(--ill-paper)' : kolir(k)}" fill-opacity="${prozorist}" stroke="${tovshch ? kolir(k as number) : 'none'}" stroke-width="${tovshch}" stroke-linejoin="round"/>`;
/** Екран для сталого набору точок простору: рамка не залежить від положення повзунка. */
function ekran(mezhi: V3[], k: number, pole: number) {
  const pt = mezhi.map(proektsiia);
  const [x0, x1] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [y0, y1] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  return {
    m: (p: V3): P => {
      const [x, y] = proektsiia(p);
      return [pole + (x - x0) * k, pole + (y1 - y) * k];
    },
    W: Math.round((x1 - x0) * k + 2 * pole),
    H: Math.round((y1 - y0) * k + 2 * pole),
  };
}

// ——— Двері: край паралельний стіні ———

/** Ширина дверей — 80 см, висота — 2 м. */
const SHYRYNA = 0.8;
const VYSOTA = 2;

/** Що видно, коли двері відчинено на `kut` градусів: відстань від вільного краю до площини стіни (см) і висновок. */
export function dveriDani(kut: number) {
  const vidstan = Math.round(100 * SHYRYNA * Math.sin((kut * Math.PI) / 180));
  return {
    vidstan,
    vysnovok:
      kut === 0
        ? 'Двері зачинено: край a лежить у площині стіни α. Паралельним їй він зараз не є.'
        : `Двері відчинено на ${kut}°. Від краю a до площини стіни і вгорі, і внизу ${vidstan} см. Спільних точок немає, тож a ∥ α.`,
  };
}

/** Стіна (площина α) з прорізом, двері, відчинені на `kut` градусів: завіси — пряма b, вільний край — пряма a. */
export function dveri(kut: number) {
  const g = (kut * Math.PI) / 180;
  const [x0, x1, hlyb, verkh] = [-1.55, 0.55, 1, 2.35];
  const { m, W, H } = ekran([[x0, 0, verkh], [x1, 0, verkh], [x0, -hlyb, 0], [x1, -hlyb, 0]], 104, 10);
  const krai = (z: number): V3 => [-SHYRYNA * Math.cos(g), -SHYRYNA * Math.sin(g), z];
  const naStini = (z: number): V3 => [-SHYRYNA * Math.cos(g), 0, z];
  // Підлога, стіна, проріз.
  let tilo = mnohokutnyk(([[x0, 0, 0], [x1, 0, 0], [x1, -hlyb, 0], [x0, -hlyb, 0]] as V3[]).map(m), 0, 0.05, 1);
  tilo += mnohokutnyk(([[x0, 0, 0], [x1, 0, 0], [x1, 0, verkh], [x0, 0, verkh]] as V3[]).map(m), 3, 0.17, 1.6);
  tilo += mnohokutnyk(([[-SHYRYNA, 0, 0], [0, 0, 0], [0, 0, VYSOTA], [-SHYRYNA, 0, VYSOTA]] as V3[]).map(m), 'paper', 1);
  for (const [p, q] of [[[-SHYRYNA, 0, 0], [-SHYRYNA, 0, VYSOTA]], [[-SHYRYNA, 0, VYSOTA], [0, 0, VYSOTA]]] as [V3, V3][]) tilo += vidrizok(m(p), m(q), { k: 3, tovshch: 1.6 });
  // Слід нижнього кута дверей на підлозі.
  const duha = Array.from({ length: 19 }, (_, i) => (i * Math.PI) / 36).map((u) => m([-SHYRYNA * Math.cos(u), -SHYRYNA * Math.sin(u), 0]));
  tilo += `<path d="${duha.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')}" fill="none" stroke="var(--ill-muted)" stroke-width="1.3" stroke-dasharray="2 4" stroke-linecap="round"/>`;
  // Двері.
  tilo += mnohokutnyk([[0, 0, 0] as V3, krai(0), krai(VYSOTA), [0, 0, VYSOTA] as V3].map(m), 2, 0.22, 1.6);
  const ruchka = m(mizh([0, 0, 1], krai(1), 0.86));
  tilo += `<circle cx="${f(ruchka[0])}" cy="${f(ruchka[1])}" r="3.6" fill="var(--ill-2)"/>`;
  const linii: [P, P][] = [[m(krai(0)), m(krai(VYSOTA))], [m([0, 0, 0]), m([0, 0, VYSOTA])]];
  if (kut > 0) for (const z of [0, VYSOTA]) {
    tilo += vidrizok(m(krai(z)), m(naStini(z)), { k: 0, tovshch: 1.6, shtrykh: true });
    linii.push([m(krai(z)), m(naStini(z))]);
  }
  tilo += vidrizok(...linii[1], { k: 1, tovshch: 4 }) + vidrizok(...linii[0], { k: 4, tovshch: 4 });
  // Букви прямих — назовні від дверей: a ліворуч, b праворуч.
  const zboku = ([p, q]: [P, P], dx: number): P => [p[0] + dx, p[1] + (q[1] - p[1]) * 0.42];
  tilo += halo(napys(zboku(linii[0], -13), 'a', { rozmir: 18, kursyv: true, k: 4 })) + halo(napys(zboku(linii[1], 13), 'b', { rozmir: 18, kursyv: true, k: 1 }));
  tilo += halo(napys(m([x0 + 0.14, 0, verkh - 0.15]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  return svg(W, H, `Стіна — площина α, у ній двері, відчинені на ${kut}°. Завіси — пряма b, вільний край дверей — пряма a`, tilo);
}

// ——— Два рівні на дошці ———

/** Найбільший нахил дошки, градуси. */
export const NAKHYL = 12;

export const rivniDani = (nakhyl: number) =>
  nakhyl === 0
    ? 'Обидві бульбашки посередині: прямі a і b паралельні підлозі. Вони перетинаються, тож і вся дошка паралельна підлозі.'
    : 'Рівень уздовж a каже «рівно», хоча дошка похила: пряма a паралельна підлозі за будь-якого нахилу. Нахил видає лише рівень уздовж b.';

/** Дошка над підлогою, нахилена на `nakhyl` градусів навколо прямої a. На ній два рівні: уздовж прямих a і b. */
export function dvaRivni(nakhyl: number) {
  const g = (nakhyl * Math.PI) / 180;
  const h = 0.62;
  const naDoshtsi = (x: number, y: number): V3 => [x * Math.cos(g), y, h + x * Math.sin(g)];
  const { m, W, H } = ekran([[-1.45, -1, 0], [1.45, 1, 0], [-1.2, 0.8, h + 0.3], [1.2, 0.8, h + 0.3], [1.45, -1, 0]], 92, 12);
  let tilo = mnohokutnyk(([[-1.45, -1, 0], [1.45, -1, 0], [1.45, 1, 0], [-1.45, 1, 0]] as V3[]).map(m), 3, 0.15, 1.5);
  // Тінь дошки на підлозі — щоб було видно, що вона висить над нею.
  tilo += mnohokutnyk(([[-1.15, -0.75], [1.15, -0.75], [1.15, 0.75], [-1.15, 0.75]] as P[]).map(([x, y]) => m([x * Math.cos(g), y, 0])), 0, 0.09);
  const kuty = ([[-1.15, -0.75], [1.15, -0.75], [1.15, 0.75], [-1.15, 0.75]] as P[]).map(([x, y]) => m(naDoshtsi(x, y)));
  tilo += mnohokutnyk(kuty, 'paper', 0.75) + mnohokutnyk(kuty, 2, 0.2, 1.8);
  const A: [P, P] = [m(naDoshtsi(0, -0.75)), m(naDoshtsi(0, 0.75))];
  const B: [P, P] = [m(naDoshtsi(-1.15, 0)), m(naDoshtsi(1.15, 0))];
  tilo += vidrizok(...A, { k: 1, tovshch: 2.8 }) + vidrizok(...B, { k: 4, tovshch: 2.8 });
  // Рівень: корпус уздовж прямої, у ньому бульбашка; вона тікає до вищого кінця.
  const riven = (vzdovzhA: boolean, zsuv: number, k: number) => {
    const na = (s: number, t: number) => m(vzdovzhA ? naDoshtsi(t, 0.4 + s) : naDoshtsi(0.62 + s, t));
    const [dl, sh] = vzdovzhA ? [0.27, 0.075] : [0.34, 0.1];
    const [x, y] = na(zsuv * dl * 0.72, 0);
    return mnohokutnyk([na(-dl, -sh), na(dl, -sh), na(dl, sh), na(-dl, sh)], 'paper', 1) + mnohokutnyk([na(-dl, -sh), na(dl, -sh), na(dl, sh), na(-dl, sh)], k, 0.25, 1.4) + `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="${kolir(k)}"/>`;
  };
  tilo += riven(true, 0, 1) + riven(false, nakhyl / NAKHYL, 4);
  const linii = [A, B, ...kuty.map((p, i): [P, P] => [p, kuty[(i + 1) % 4]])];
  const zainiati: Ramka[] = [];
  tilo += halo(bukvaBilia(A[0], 'a', linii, zainiati, { rozmir: 18, k: 1 })) + halo(bukvaBilia(B[0], 'b', linii, zainiati, { rozmir: 18, k: 4 }));
  return svg(W, H, 'Дошка над підлогою, на ній дві прямі a і b, що перетинаються, і вздовж кожної лежить рівень', tilo);
}

/** Збільшений рівень: трубка з двома рисками й бульбашкою. `nakhyl` — нахил уздовж рівня, градуси. */
export function shkalaRivnia(nakhyl: number, k: number) {
  const x = 65 + (nakhyl / NAKHYL) * 38;
  return svg(
    130,
    34,
    nakhyl === 0 ? 'Бульбашка між рисками' : 'Бульбашка не між рисками',
    `<rect x="4" y="5" width="122" height="24" rx="12" fill="${kolir(k)}" fill-opacity="0.18" stroke="${kolir(k)}" stroke-width="1.8"/>` +
      [51, 79].map((v) => `<line x1="${v}" y1="5" x2="${v}" y2="29" stroke="var(--ill-ink)" stroke-width="1.6"/>`).join('') +
      `<ellipse cx="${f(x)}" cy="17" rx="11.5" ry="7.5" fill="var(--ill-paper)" stroke="${kolir(k)}" stroke-width="2"/>`,
  );
}

// ——— Площина, паралельна стороні многокутника ———

export interface FihuraIPloshchynaOpts {
  /** Частка шляху від C до A (і від C до B), на якій площина перетинає сторони трикутника. */
  t: number;
  /** Підписи: AB, MN, а також CM, MA, CA, CN, NB, CB. */
  pidpysy?: Partial<Record<'AB' | 'MN' | 'CM' | 'MA' | 'CN' | 'NB', string>>;
  W?: number;
}

/** Трикутник ABC, який площина α, паралельна AB, перетинає по відрізку MN: M — на AC, N — на BC. C — під площиною. */
export function trykutnykIPloshchyna({ t, pidpysy = {}, W = 310 }: FihuraIPloshchynaOpts) {
  const [M, N]: V3[] = [[0.42, 0.7, 0], [1.12, 0.98, 0]];
  // Висоту ділимо так, щоб обидві частини трикутника було добре видно.
  const vys = 1.5;
  const C: V3 = [0.86, 0.6, -vys * t];
  const vid = (p: V3): V3 => mizh(C, p, 1 / t);
  const tochky: Record<string, V3> = { A: vid(M), B: vid(N), C, M, N };
  const l = (a: string, b: string, k: number, pidpys?: string) => ({ vid: [a, b] as [string, string], k, pidpys });
  return ploshchynyIPriami({
    ploshchyny: [{ kut: [0, 0, 0], u: [1.6, 0, 0], v: [0, 1.7, 0], nazva: 'α' }],
    tochky,
    fihury: [{ tochky: ['A', 'B', 'C'], k: 1 }],
    linii: [l('A', 'B', 1, pidpysy.AB), l('C', 'M', 1, pidpysy.CM), l('M', 'A', 1, pidpysy.MA), l('C', 'N', 1, pidpysy.CN), l('N', 'B', 1, pidpysy.NB), l('M', 'N', 4, pidpysy.MN)],
    W,
  });
}

// ——— Дві паралельні площини і дві прямі через точку S ———

export interface PriamiCherezSOpts {
  /** Відношення SA₁ : SB₁, де A₁ — на площині α, B₁ — на β. */
  t: number;
  /** S — між площинами (інакше обидві площини по один бік від S). */
  mizhPloshchynamy?: boolean;
  /** Підписи відрізків. */
  pidpysy?: Partial<Record<'SA' | 'AB' | 'SB' | 'SA2' | 'AB2' | 'SB2' | 'A' | 'B', string>>;
  W?: number;
}

/**
 * Прямі через точку S перетинають паралельні площини α і β: одна — в точках A₁ і B₁, друга — в A₂ і B₂. Підписи: `SA`, `AB`,
 * `SB` — на першій прямій, `SA2`, `AB2`, `SB2` — на другій, `A` — відрізок A₁A₂, `B` — відрізок B₁B₂.
 */
export function priamiCherezS({ t, mizhPloshchynamy = false, pidpysy: p = {}, W = 310 }: PriamiCherezSOpts) {
  const l = (a: string, b: string, k: number, pidpys?: string) => ({ vid: [a, b] as [string, string], k, pidpys });
  const [u, v]: V3[] = [[1.7, 0, 0], [0, 1.45, 0]];
  const tochky: Record<string, V3> = {};
  let ploshchyny;
  if (mizhPloshchynamy) {
    // α вгорі, β внизу, S між ними на висоті, що ділить відстань у відношенні t. Довший з відрізків A₁A₂, B₁B₂ — завжди 1,1.
    const h = 1.5;
    const zS = h / (1 + t);
    const S: V3 = [0.95, 0.72, zS];
    const d = Math.min(1, 1 / t);
    const [B1, B2]: V3[] = [[0.95 - 0.55 * d, 0.72 - 0.16 * d, 0], [0.95 + 0.5 * d, 0.72 + 0.12 * d, 0]];
    Object.assign(tochky, { S, 'B₁': B1, 'B₂': B2, 'A₁': mizh(S, B1, -t), 'A₂': mizh(S, B2, -t) });
    ploshchyny = [{ kut: [0, 0, 0] as V3, u, v, nazva: 'β', k: 1 }, { kut: [0.1, 0, h] as V3, u, v, nazva: 'α', k: 3 }];
  } else {
    // S угорі, α ближче до S, β внизу. Ближче ніж на третину α не малюємо: підпис над A₁A₂ не вліз би між прямими.
    const vys = 1.75;
    const k = Math.max(t, 1 / 3);
    const S: V3 = [0.95, 0.72, vys];
    const [B1, B2]: V3[] = [[0.3, 0.48, 0], [1.42, 0.8, 0]];
    Object.assign(tochky, { S, 'A₁': mizh(S, B1, k), 'A₂': mizh(S, B2, k), 'B₁': B1, 'B₂': B2 });
    ploshchyny = [{ kut: [0, 0, 0] as V3, u, v, nazva: 'β', k: 1 }, { kut: [0.05, 0, vys * (1 - k)] as V3, u, v, nazva: 'α', k: 3 }];
  }
  return ploshchynyIPriami({
    ploshchyny,
    tochky,
    linii: [
      l('S', 'A₁', 2, p.SA),
      l('S', 'A₂', 2, p.SA2),
      ...(mizhPloshchynamy ? [l('S', 'B₁', 2, p.SB), l('S', 'B₂', 2, p.SB2)] : [l('A₁', 'B₁', 2, p.AB), l('A₂', 'B₂', 2, p.AB2)]),
      l('A₁', 'A₂', 4, p.A),
      l('B₁', 'B₂', 4, p.B),
    ],
    W,
  });
}

// ——— Паралельні прямі між паралельними площинами ———

export interface ParalelniMizhOpts {
  /** Підписи: AB — на площині α, AA — на прямій a (відрізок AA₁), BB — на прямій b (відрізок BB₁), AB1 — на площині β. */
  pidpysy?: Partial<Record<'AB' | 'AA' | 'BB' | 'AB1', string>>;
  W?: number;
}

/** Дві паралельні прямі перетинають площину α в точках A і B, а паралельну їй β — у точках A₁ і B₁. */
export function paralelniMizhPloshchynamy({ pidpysy: p = {}, W = 310 }: ParalelniMizhOpts = {}) {
  const h = 1.3;
  const vnyz = ([x, y]: V3): V3 => [x + 0.22, y - 0.12, 0];
  const [A, B]: V3[] = [[0.32, 0.55, h], [1.22, 0.92, h]];
  const l = (a: string, b: string, k: number, pidpys?: string) => ({ vid: [a, b] as [string, string], k, pidpys });
  return ploshchynyIPriami({
    ploshchyny: [
      { kut: [0.1, 0, 0], u: [1.6, 0, 0], v: [0, 1.4, 0], nazva: 'β', k: 1 },
      { kut: [0, 0, h], u: [1.6, 0, 0], v: [0, 1.4, 0], nazva: 'α', k: 3 },
    ],
    tochky: { A, B, 'A₁': vnyz(A), 'B₁': vnyz(B) },
    linii: [l('A', 'A₁', 2, p.AA), l('B', 'B₁', 2, p.BB), l('A', 'B', 4, p.AB), l('A₁', 'B₁', 4, p.AB1)],
    W,
  });
}

// ——— Трапеція і площина, паралельна її основам ———

export interface TrapetsiiaIPloshchynaOpts {
  /** Частка шляху від A до B (і від D до C), на якій площина перетинає бічні сторони. */
  t: number;
  /** Довжини основ AD і BC: важить лише відношення. */
  ad: number;
  bc: number;
  pidpysy?: Partial<Record<'AD' | 'BC' | 'MN', string>>;
  W?: number;
}

/** Трапеція ABCD з основами AD (під площиною) і BC (над нею); площина α, паралельна основам, перетинає AB у точці M, CD — у N. */
export function trapetsiiaIPloshchyna({ t, ad, bc, pidpysy = {}, W = 310 }: TrapetsiiaIPloshchynaOpts) {
  const vys = 1.35;
  const k = 1.3 / Math.max(ad, bc);
  /** Відрізок завдовжки `d` на висоті `z`: напрям у всіх один, тож вони паралельні. */
  const osnova = (d: number, z: number): [V3, V3] => {
    const [x, y] = [0.8 - 0.12 * z, 0.84 - 0.1 * z];
    return [[x - 0.48 * d * k, y - 0.13 * d * k, z], [x + 0.48 * d * k, y + 0.13 * d * k, z]];
  };
  const [A, D] = osnova(ad, -vys * t);
  const [B, C] = osnova(bc, vys * (1 - t));
  const l = (a: string, b: string, kk: number, pidpys?: string) => ({ vid: [a, b] as [string, string], k: kk, pidpys });
  return ploshchynyIPriami({
    ploshchyny: [{ kut: [-0.05, 0, 0], u: [1.7, 0, 0], v: [0, 1.7, 0], nazva: 'α' }],
    tochky: { A, B, C, D, M: mizh(A, B, t), N: mizh(D, C, t) },
    fihury: [{ tochky: ['A', 'B', 'C', 'D'], k: 1 }],
    linii: [l('A', 'D', 1, pidpysy.AD), l('B', 'C', 1, pidpysy.BC), l('A', 'M', 1), l('M', 'B', 1), l('D', 'N', 1), l('N', 'C', 1), l('M', 'N', 4, pidpysy.MN)],
    W,
  });
}

// ——— Три паралельні площини і дві прямі ———

export interface TryPloshchynyOpts {
  /** Відстані між сусідніми площинами знизу вгору: важить лише відношення. */
  h: [number, number];
  /** Підписи: A12, A23 — на прямій a, B12, B23 — на прямій b. */
  pidpysy?: Partial<Record<'A12' | 'A23' | 'B12' | 'B23', string>>;
  W?: number;
}

/** Паралельні площини α, β, γ (знизу вгору) перетинають пряму a в точках A₁, A₂, A₃, а пряму b — у точках B₁, B₂, B₃. */
export function tryPloshchyny({ h, pidpysy: p = {}, W = 310 }: TryPloshchynyOpts) {
  const H = 1.9;
  const z = [0, (H * h[0]) / (h[0] + h[1]), H];
  const [a1, a3]: V3[] = [[0.28, 0.45, 0], [0.62, 0.62, H]];
  const [b1, b3]: V3[] = [[1.5, 0.75, 0], [1.02, 0.5, H]];
  const [A1, A2, A3] = z.map((x) => mizh(a1, a3, x / H));
  const [B1, B2, B3] = z.map((x) => mizh(b1, b3, x / H));
  const l = (a: string, b: string, k: number, pidpys?: string) => ({ vid: [a, b] as [string, string], k, pidpys });
  return ploshchynyIPriami({
    ploshchyny: z.map((x, i) => ({ kut: [0.05 * i, 0, x] as V3, u: [1.7, 0, 0] as V3, v: [0, 1.15, 0] as V3, nazva: 'αβγ'[i], k: [1, 3, 2][i] })),
    tochky: { 'A₁': A1, 'A₂': A2, 'A₃': A3, 'B₁': B1, 'B₂': B2, 'B₃': B3 },
    linii: [l('A₁', 'A₂', 4, p.A12), l('A₂', 'A₃', 4, p.A23), l('B₁', 'B₂', 4, p.B12), l('B₂', 'B₃', 4, p.B23)],
    W,
  });
}
