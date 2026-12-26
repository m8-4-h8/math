// Перпендикулярність у просторі (10 клас). Моделі: стовп, який нахиляють (однієї прямої на землі замало, двох досить), перенесення
// мимобіжної прямої в кубі (як знайти кут) і ліхтар біля дороги (теорема про три перпендикуляри). Готові малюнки до задач:
// прямокутник, трикутник або квадрат у площині α й перпендикуляр до неї, похилі з точки до площини, два стовпи з тросом.
// Повертає SVG-рядки: їх вставляють і компоненти StovpIPriami, KutMymobizhnykh, LikhtarIDoroha, Perpendykuliary, і тренажери
// (поле `malunok`). Малюнок показує лише те, що дано в умові. У кінці — числа до задач: прямокутні трикутники з цілими сторонами.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import type { Vypadok } from './dopomoha.ts';
import { mizh, mnohohrannyk, ploshchynyIPriami, type PloshchynyOpts } from './pererizy.ts';
import { type Ramka, bukvaBilia } from './pidpysy.ts';
import { type V3, riz, skal } from './prostir.ts';
import { type P, napys, svg, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const RAD = Math.PI / 180;
export const kolir = (k = 0) => (k ? `var(--ill-${k})` : 'var(--ill-ink)');
/** Обведення букви кольором паперу: лінії її не перекреслюють. */
export const halo = (s: string) => s.replace('text-anchor="middle"', 'text-anchor="middle" stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"');
export const shliakh = (tt: P[]) => tt.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ');
export const mnohokutnyk = (tt: P[], k: number, prozorist: number, tovshch = 0) =>
  `<path d="${shliakh(tt)} Z" fill="${kolir(k)}" fill-opacity="${prozorist}" stroke="${tovshch ? kolir(k) : 'none'}" stroke-width="${tovshch}" stroke-linejoin="round"/>`;
export const kryva = (tt: P[], k: number, tovshch: number) => `<path d="${shliakh(tt)}" fill="none" stroke="${kolir(k)}" stroke-width="${tovshch}" stroke-linejoin="round"/>`;
/** Погляд трохи згори: землю видно краще, ніж у звичній проєкції. */
const zverkhu = ([x, y, z]: V3): P => [x + 0.37 * y, z + 0.5 * y];
/** Екран для сталого набору точок простору: рамка не залежить від положення повзунка. */
export function ekran(mezhi: V3[], k: number, pole: number) {
  const pt = mezhi.map(zverkhu);
  const [x0, x1] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [y0, y1] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  return {
    m: (p: V3): P => {
      const [x, y] = zverkhu(p);
      return [pole + (x - x0) * k, pole + (y1 - y) * k];
    },
    W: Math.round((x1 - x0) * k + 2 * pole),
    H: Math.round((y1 - y0) * k + 2 * pole),
  };
}
export const na = (v: V3, d: number): V3 => [v[0] * d, v[1] * d, v[2] * d];
export const suma = (...x: V3[]) => x.reduce((s, y) => [s[0] + y[0], s[1] + y[1], s[2] + y[2]] as V3);
/** Прямий кут при вершині `v` між одиничними напрямами `a` і `b`: малий квадрат зі стороною `s`. */
export const priamyiKut = (m: (p: V3) => P, v: V3, a: V3, b: V3, s: number, k = 0) => kryva([suma(v, na(a, s)), suma(v, na(a, s), na(b, s)), suma(v, na(b, s))].map(m), k, 1.7);

// ——— Стовп і прямі на землі ———

/** Найбільший нахил стовпа, градуси. */
export const NAKHYL_STOVPA = 30;
const napriamStovpa = (n: number): V3 => [Math.sin(n * RAD), 0, Math.cos(n * RAD)];
const napriamX = (x: number): V3 => [Math.cos(x * RAD), Math.sin(x * RAD), 0];
const kutMizh = (a: V3, b: V3) => Math.round(Math.acos(Math.min(1, Math.abs(skal(a, b)))) / RAD);

/** Кути стовпа (прямої a) з прямими b, c, x на землі. Стовп нахиляється вздовж c, тож до b він перпендикулярний завжди. */
export function stovpDani(nakhyl: number, napriam: number) {
  const s = napriamStovpa(nakhyl);
  return {
    b: kutMizh(s, [0, 1, 0]),
    c: kutMizh(s, [1, 0, 0]),
    x: kutMizh(s, napriamX(napriam)),
    vysnovok:
      nakhyl === 0
        ? 'Стовп перпендикулярний і до b, і до c. Повертай пряму x: кут із нею теж завжди 90°.'
        : 'До прямої b стовп перпендикулярний, а стоїть криво. Отже, однієї прямої замало.',
  };
}

/** Стовп a на землі α, нахилений уздовж прямої c, і прямі b, c, x через його основу. */
export function stovp(nakhyl: number, napriam: number) {
  const [X, Y, L] = [1.4, 1.05, 1.35];
  const O: V3 = [0, 0, 0];
  const { m, W, H } = ekran([[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0], [0, 0, L + 0.06]], 90, 8);
  let tilo = mnohokutnyk(([[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0]] as V3[]).map(m), 3, 0.15, 1.5);
  const s = napriamStovpa(nakhyl);
  const nx = napriamX(napriam);
  /** Довжина прямої від основи до краю землі: на кінці лишається місце для букви. */
  const doKraiu = (d: V3) => Math.min((X - 0.22) / Math.max(Math.abs(d[0]), 1e-9), (Y - 0.24) / Math.max(Math.abs(d[1]), 1e-9));
  const priami: { d: V3; k: number; t: string }[] = [
    { d: [0, 1, 0], k: 1, t: 'b' },
    { d: [1, 0, 0], k: 4, t: 'c' },
    { d: nx, k: 2, t: 'x' },
  ];
  for (const { d, k } of priami) tilo += vidrizok(m(na(d, -doKraiu(d))), m(na(d, doKraiu(d))), { k, tovshch: 2.8 });
  // Де стояв би прямий стовп.
  if (nakhyl) tilo += vidrizok(m(O), m([0, 0, L]), { k: 0, tovshch: 1.3, shtrykh: true });
  // Кут із кожною прямою: прямий — квадратиком, інший — дугою на гострому боці.
  priami.forEach(({ d, k }, i) => {
    const sk = skal(s, d);
    const e = sk < -1e-9 ? na(d, -1) : d;
    if (Math.abs(sk) < 1e-9) tilo += priamyiKut(m, O, e, s, i === 2 ? 0.27 : 0.18, k);
    else {
      const kut = Math.acos(Math.abs(sk));
      const r = i === 2 ? 0.52 : 0.36;
      const duha = Array.from({ length: 13 }, (_, j) => (j * kut) / 12).map((u) => m(suma(na(e, (r * Math.sin(kut - u)) / Math.sin(kut)), na(s, (r * Math.sin(u)) / Math.sin(kut)))));
      tilo += kryva(duha, k, 2);
    }
  });
  const verkh = m(na(s, L));
  tilo += vidrizok(m(O), verkh, { k: 0, tovshch: 6 }) + `<circle cx="${f(m(O)[0])}" cy="${f(m(O)[1])}" r="4" fill="var(--ill-ink)"/>`;
  // Букви прямих — за їхніми ближчими до нас кінцями (c — праворуч), буква стовпа — збоку від верхівки.
  for (const { d, k, t } of priami) {
    const [x, y] = m(na(d, (t === 'c' ? 1 : -1) * (doKraiu(d) + 0.12)));
    tilo += halo(napys([x, y + 5], t, { rozmir: 18, kursyv: true, k }));
  }
  tilo += halo(napys([verkh[0] + (nakhyl < 0 ? -15 : 15), verkh[1] + 12], 'a', { rozmir: 18, kursyv: true }));
  tilo += halo(napys(m([X - 0.2, Y - 0.17, 0]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  return svg(W, H, `Стовп a на землі α, нахил ${Math.abs(nakhyl)}°, і три прямі через його основу: b, c, x`, tilo);
}

// ——— Кут між мимобіжними прямими ———

/** Скільки поділок має повзунок. */
export const POZYTSII = 10;
export const mymobizhniDani = (i: number) =>
  i === 0
    ? 'Прямі AB₁ і BC₁ не перетинаються і не паралельні: вони мимобіжні. Який між ними кут?'
    : i === POZYTSII
      ? 'Прямі зустрілися в точці A. Сторони трикутника AB₁D₁ — діагоналі однакових граней, усі рівні. Отже, кут дорівнює 60°.'
      : 'Переносимо пряму BC₁ паралельно самій собі. Її напрям не змінюється, тож не змінюється й кут.';

/** Куб: пряма AB₁ стоїть, а BC₁ переносимо паралельно, доки вона не пройде через точку A (стане прямою AD₁). */
export function kutMymobizhnykh(i: number) {
  const t = i / POZYTSII;
  const kinets = i === POZYTSII;
  return mnohohrannyk({
    vyd: 'kub',
    rozmiry: [1, 1, 1],
    tochky: { P: ['B', 'A', t], Q: ['C1', 'D1', t] },
    bezNazv: ['P', 'Q'],
    linii: [
      { vid: ['A', 'B1'], k: 1 },
      { vid: ['P', 'Q'], k: 4 },
      // Де пряма була спочатку.
      ...(i ? [{ vid: ['B', 'C1'] as [string, string], tonka: true }] : []),
      ...(kinets ? [{ vid: ['B1', 'D1'] as [string, string], tonka: true }] : []),
    ],
    ploshchyny: kinets ? [{ tochky: ['A', 'B1', 'D1'], k: 2 }] : [],
    W: 290,
  });
}

// ——— Ліхтар біля дороги ———

/** Висота ліхтаря AH і відстань від його основи до дороги, метри. */
export const LIKHTAR = { h: 6, d: 8, mezha: 9 };
/** Відстані до точки M на дорозі, що стоїть за `x` метрів від найближчої. */
export function likhtarDani(x: number) {
  const hm = Math.hypot(LIKHTAR.d, x);
  return {
    hm,
    am: Math.hypot(LIKHTAR.h, hm),
    vysnovok: x === 0 ? 'Тут обидва відрізки найкоротші, і обидва перпендикулярні до дороги.' : 'Тут обидва відрізки довші, ніж могли б бути: жоден не перпендикулярний до дороги.',
  };
}

/** Земля α, дорога (її край — пряма a), ліхтар AH, точка M на краю дороги: відрізки HM (на землі) і AM (від лампи). */
export function likhtar(x: number) {
  const k = 1 / LIKHTAR.d;
  const [X, y0, y1] = [1.42, -0.62, 1.3];
  const { m, W, H } = ekran([[-X, y0, 0], [X, y0, 0], [X, y1, 0], [-X, y1, 0], [0, 1, LIKHTAR.h * k + 0.42]], 92, 12);
  let tilo = mnohokutnyk(([[-X, y0, 0], [X, y0, 0], [X, y1, 0], [-X, y1, 0]] as V3[]).map(m), 3, 0.13, 1.5);
  tilo += mnohokutnyk(([[-X, -0.42, 0], [X, -0.42, 0], [X, 0, 0], [-X, 0, 0]] as V3[]).map(m), 0, 0.13);
  tilo += `<path d="${shliakh(([[-X, -0.21, 0], [X, -0.21, 0]] as V3[]).map(m))}" stroke="var(--ill-paper)" stroke-width="2.4" stroke-dasharray="12 9"/>`;
  const [Hh, A, M]: V3[] = [[0, 1, 0], [0, 1, LIKHTAR.h * k], [x * k, 0, 0]];
  const doroha: [P, P] = [m([-X, 0, 0]), m([X, 0, 0])];
  tilo += vidrizok(...doroha, { k: 4, tovshch: 3 });
  tilo += mnohokutnyk([Hh, A, M].map(m), 2, 0.12);
  const linii: [P, P][] = [doroha, [m(Hh), m(M)], [m(A), m(M)], [m(Hh), m(A)]];
  tilo += vidrizok(...linii[1], { k: 1, tovshch: 3 }) + vidrizok(...linii[2], { k: 2, tovshch: 3 }) + vidrizok(...linii[3], { k: 0, tovshch: 5 });
  const odyn = (p: V3, q: V3): V3 => {
    const d = riz(q, p);
    return na(d, 1 / Math.sqrt(skal(d, d)));
  };
  tilo += priamyiKut(m, Hh, odyn(Hh, A), odyn(Hh, M), 0.12);
  if (x === 0) tilo += priamyiKut(m, M, [1, 0, 0], odyn(M, Hh), 0.17, 1) + priamyiKut(m, M, [-1, 0, 0], odyn(M, A), 0.13, 2);
  // Лампа.
  const [ax, ay] = m(A);
  tilo += `<circle cx="${f(ax)}" cy="${f(ay)}" r="15" fill="var(--ill-2)" fill-opacity="0.22"/><circle cx="${f(ax)}" cy="${f(ay)}" r="6.5" fill="var(--ill-2)"/>`;
  for (const p of [Hh, M]) tilo += `<circle cx="${f(m(p)[0])}" cy="${f(m(p)[1])}" r="4" fill="var(--ill-ink)"/>`;
  tilo += halo(napys([ax + 24, ay - 6], 'A', { rozmir: 17, kursyv: true })) + halo(napys([m(Hh)[0] + (m(M)[0] > m(Hh)[0] ? -15 : 15), m(Hh)[1] + 4], 'H', { rozmir: 17, kursyv: true })) + halo(napys([m(M)[0], m(M)[1] + 19], 'M', { rozmir: 17, kursyv: true }));
  tilo += halo(napys([doroha[1][0] - 14, doroha[1][1] - 11], 'a', { rozmir: 18, kursyv: true, k: 4 })) + halo(napys(m([X - 0.16, y1 - 0.2, 0]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  return svg(W, H, 'Ліхтар AH стоїть на землі α біля дороги. На краю дороги, прямій a, точка M. Проведено відрізки HM і AM', tilo);
}

// ——— Готові малюнки до задач ———

type Pidpysy = Record<string, string>;
export interface FihuraOpts {
  /** Довжини відрізків: { AB: '3 см', MA: '12 см' }. */
  pidpysy?: Pidpysy;
  /** Які відрізки з верхньої точки провести. */
  linii?: string[];
  /** Допоміжні відрізки в площині фігури. */
  vPloshchyni?: string[];
  /** Прямі кути: 'MAC' — вершина посередині. */
  kuty?: string[];
  /** Дуги кутів з підписами: { SKO: '45°', SAO: '' }. */
  duhy?: Record<string, string>;
  W?: number;
}
const vidrizkom = (s: string) => s.match(/[A-Z]/g) as [string, string];
/** Кут 'MAC' — вершина A, сторони AM і AC. */
const kutom = (s: string): [string, string, string] => [s[1], s[0], s[2]];

/** Фігура `fihura` і точка над нею: `verh` — відрізок, перпендикулярний до площини фігури. */
function nadFihuroiu(tochky: Record<string, V3>, fihura: string, verh: string, o: FihuraOpts, spershu: string[] = [], kola: PloshchynyOpts['kola'] = []): string {
  const { pidpysy = {}, linii = [], vPloshchyni = [], kuty = [], duhy = {}, W = 310 } = o;
  const storony = [...fihura].map((a, i) => a + fihura[(i + 1) % fihura.length]);
  const pid = (s: string) => pidpysy[s] ?? pidpysy[[...s].reverse().join('')];
  const l = (s: string, k: number, tonka = false): NonNullable<PloshchynyOpts['linii']>[number] => ({ vid: vidrizkom(s), k, tonka, pidpys: pid(s) });
  const vzhe = new Set([...fihura, ...verh, ...linii.join(''), ...vPloshchyni.join('')]);
  return ploshchynyIPriami({
    ploshchyny: [],
    tochky: Object.fromEntries(Object.entries(tochky).filter(([n]) => vzhe.has(n))),
    fihury: [{ tochky: [...fihura], k: 1 }],
    linii: [...storony.map((s) => l(s, 1)), ...vPloshchyni.map((s) => l(s, 1)), l(verh, 4), ...linii.map((s) => l(s, 2))],
    kuty: kuty.map(kutom),
    duhy: Object.entries(duhy).map(([s, t], i) => ({ kut: kutom(s), pidpys: t, k: i ? 3 : 4 })),
    kola,
    spershu: spershu.filter((n) => vzhe.has(n)),
    nazovni: true,
    W,
  });
}

/** Прямокутник ABCD, MA — перпендикуляр до його площини. */
export function priamokutnykIPerpendykuliar(o: FihuraOpts = {}) {
  const t: Record<string, V3> = { A: [0.55, 2.1, 0], B: [0.55, 0.62, 0], C: [1.8, 0.62, 0], D: [1.8, 2.1, 0], M: [0.55, 2.1, 1.4] };
  return nadFihuroiu({ ...t, O: mizh(t.A, t.C, 0.5) }, 'ABCD', 'MA', o);
}

/** Прямокутний трикутник ABC (прямий кут C), MA — перпендикуляр до його площини. */
export function priamokutnyiTrykutnykIPerpendykuliar(o: FihuraOpts = {}) {
  return nadFihuroiu({ A: [0.35, 2.3, 0], C: [0.35, 0.4, 0], B: [1.8, 0.4, 0], M: [0.35, 2.3, 1.45] }, 'ACB', 'MA', o);
}

/** Прямокутний трикутник ABC (прямий кут C), M — середина AB, KC — перпендикуляр до площини трикутника. */
export function serednaHipotenuzy(o: FihuraOpts = {}) {
  const [A, B, C]: V3[] = [[0.4, 0.45, 0], [1.85, 2.15, 0], [0.4, 2.15, 0]];
  return nadFihuroiu({ A, B, C, M: mizh(A, B, 0.5), K: [C[0], C[1], 1.4] }, 'ABC', 'KC', o);
}

/** Рівнобедрений трикутник ABC (AB = AC), K — середина BC, MA — перпендикуляр до площини трикутника. */
export function rivnobedrenyiIPerpendykuliar(o: FihuraOpts = {}) {
  const [B, C, A]: V3[] = [[0.45, 0.75, 0], [1.85, 0.75, 0], [1.15, 2.25, 0]];
  return nadFihuroiu({ A, B, C, K: mizh(B, C, 0.5), M: [A[0], A[1], 1.4] }, 'ABC', 'MA', o, ['K']);
}

/** Квадрат ABCD з центром O, SO — перпендикуляр до його площини, K — середина CD. */
export function kvadratITochka(o: FihuraOpts = {}) {
  const t: Record<string, V3> = { A: [0.5, 0.55, 0], B: [0.5, 2.05, 0], C: [1.75, 2.05, 0], D: [1.75, 0.55, 0] };
  const O = mizh(t.A, t.C, 0.5);
  return nadFihuroiu({ ...t, O, K: mizh(t.C, t.D, 0.5), S: [O[0], O[1], 1.4] }, 'ABCD', 'SO', o, ['O', 'K']);
}

export interface PokhyliOpts {
  /** Підписи: AH, AB, HB, AC, HC. */
  pidpysy?: Pidpysy;
  /** Одна похила (AB) чи дві (AB і AC). */
  dvi?: boolean;
  /** Підпис кута ABH між похилою і площиною: «30°», «?». */
  kut?: string;
  W?: number;
}
/** Перпендикуляр AH до площини α і похилі AB, AC з проєкціями HB, HC. Довша похила — AC. Для підпису кута проєкція довша: інакше він не вліз би. */
export function pokhyliDoPloshchyny({ pidpysy: p = {}, dvi = false, kut, W = 310 }: PokhyliOpts = {}) {
  const t: Record<string, V3> = { A: [0.9, 1.15, 1.4], H: [0.9, 1.15, 0], B: dvi ? [0.5, 0.75, 0] : kut ? [2.02, 0.5, 0] : [1.7, 0.6, 0], C: [2, 0.65, 0] };
  if (!dvi) delete t.C;
  const l = (s: string, k: number) => ({ vid: vidrizkom(s), k, pidpys: p[s] });
  return ploshchynyIPriami({
    ploshchyny: [{ kut: [0, 0, 0], u: [2.25, 0, 0], v: [0, 1.9, 0], nazva: 'α' }],
    tochky: t,
    linii: [l('HB', 1), l('AB', 2), ...(dvi ? [l('HC', 1), l('AC', 2)] : []), l('AH', 4)],
    kuty: [['H', 'A', 'B'], ...(dvi ? [['H', 'A', 'C'] as [string, string, string]] : [])],
    duhy: kut ? [{ kut: ['B', 'A', 'H'], pidpys: kut, k: 2 }] : [],
    W,
  });
}

export interface TryPerpOpts {
  /** Підписи: AH, HM, AM. */
  pidpysy?: Pidpysy;
  /** Які прямі кути позначити: AHM, HMa, AMa. */
  kuty?: ('AHM' | 'HMa' | 'AMa')[];
  W?: number;
}
/** Теорема про три перпендикуляри: AH — перпендикуляр до площини α, пряма a в площині проходить через M, HM — проєкція похилої AM. */
export function tryPerpendykuliary({ pidpysy: p = {}, kuty = ['AHM'], W = 320 }: TryPerpOpts = {}) {
  const l = (s: string, k: number) => ({ vid: vidrizkom(s), k, pidpys: p[s] });
  const usi: Record<string, [string, string, string]> = { AHM: ['H', 'A', 'M'], HMa: ['M', 'H', 'Q'], AMa: ['M', 'A', 'P'] };
  return ploshchynyIPriami({
    ploshchyny: [{ kut: [0, 0, 0], u: [2.45, 0, 0], v: [0, 1.9, 0], nazva: 'α' }],
    tochky: { A: [0.75, 0.95, 1.35], H: [0.75, 0.95, 0], M: [1.9, 0.95, 0], P: [1.9, 1.72, 0], Q: [1.9, 0.18, 0] },
    bezNazv: ['P', 'Q'],
    linii: [{ vid: ['Q', 'P'], k: 0, nazva: 'a' }, l('HM', 1), l('AM', 2), l('AH', 4)],
    kuty: kuty.map((n) => usi[n]),
    W,
  });
}

/** Прямокутний трикутник ABC (прямий кут C) і точка S над центром O вписаного кола; K — точка дотику кола до катета AC. */
export function tochkaNadVpysanym(o: FihuraOpts = {}) {
  const [C, B, A]: V3[] = [[0.4, 0.3, 0], [2.3, 0.3, 0], [0.4, 2.3, 0]];
  const [a, b] = [B[0] - C[0], A[1] - C[1]];
  const r = (a + b - Math.hypot(a, b)) / 2;
  const O: V3 = [C[0] + r, C[1] + r, 0];
  return nadFihuroiu({ A, B, C, O, K: [C[0], O[1], 0], S: [O[0], O[1], 1.4] }, 'ACB', 'SO', o, ['K', 'O'], [{ tsentr: 'O', r, k: 3 }]);
}

/** Прямокутний трикутник ABC (прямий кут C) і точка S над центром O описаного кола, тобто над серединою гіпотенузи. */
export function tochkaNadOpysanym(o: FihuraOpts = {}) {
  const [C, B, A]: V3[] = [[0.55, 0.4, 0], [2.15, 0.4, 0], [0.55, 2.1, 0]];
  const O = mizh(A, B, 0.5);
  return nadFihuroiu({ A, B, C, O, S: [O[0], O[1], 1.45] }, 'ACB', 'SO', o, ['O'], [{ tsentr: 'O', r: Math.hypot(B[0] - A[0], B[1] - A[1]) / 2, k: 3 }]);
}

export interface StovpyOpts {
  /** Висоти стовпів AA₁ і BB₁ та відстань між ними: важить лише відношення. */
  a: number;
  b: number;
  d: number;
  /** Підписи: AA (лівий стовп), BB (правий), AB (відстань), T (трос). */
  pidpysy?: Partial<Record<'AA' | 'BB' | 'AB' | 'T', string>>;
  W?: number;
}
/** Два стовпи AA₁ і BB₁, перпендикулярні до землі α, і трос між їхніми верхівками. */
export function dvaStovpy({ a, b, d, pidpysy: p = {}, W = 320 }: StovpyOpts) {
  const [A, B]: V3[] = [[0.35, 0.6, 0], [1.75, 0.95, 0]];
  // Відношення висот справжнє, але жоден стовп не нижчий за третину другого: інакше підпис не вліз би.
  const k = 1.25 / Math.max(a, b, 0.55 * d);
  const vys = (h: number) => Math.max(h * k, 0.42);
  return ploshchynyIPriami({
    ploshchyny: [{ kut: [0, 0, 0], u: [2.1, 0, 0], v: [0, 1.5, 0], nazva: 'α' }],
    tochky: { A, B, 'A₁': [A[0], A[1], vys(a)], 'B₁': [B[0], B[1], vys(b)] },
    linii: [
      { vid: ['A', 'B'], k: 1, pidpys: p.AB },
      { vid: ['A', 'A₁'], k: 4, pidpys: p.AA },
      { vid: ['B', 'B₁'], k: 4, pidpys: p.BB },
      { vid: ['A₁', 'B₁'], k: 2, pidpys: p.T },
    ],
    kuty: [['A', 'A₁', 'B'], ['B', 'B₁', 'A']],
    W,
  });
}

// ——— Числа до задач ———

/** Трійки «катет, катет, гіпотенуза». */
export const TRIIKY = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [16, 30, 34], [12, 35, 37], [18, 24, 30]] as const;
/** Випадкова трійка; котрий катет перший, теж випадково. */
export const triika = (r: Vypadok): [number, number, number] => {
  const [a, b, c] = r.vybir(TRIIKY);
  return r.shans() ? [a, b, c] : [b, a, c];
};
/** Прямокутні трикутники з катетом p, у яких другий катет і гіпотенуза цілі: [катет, гіпотенуза], гіпотенуза не довша за `naib`. */
export const zKatetom = (p: number, naib = 50): [number, number][] =>
  Array.from({ length: naib }, (_, i) => i + 1)
    .map((q): [number, number] => [q, Math.round(Math.sqrt(p * p + q * q))])
    .filter(([q, c]) => c * c === p * p + q * q && c <= naib);
/** Кінець рівності «$AB = \\sqrt{3^2 + 4^2} = 5$ см»: усе після першого знака «=». */
export const zPifahora = (a: number | string, b: number | string, znak: '+' | '-', c: number | string, od = 'см') => `\\sqrt{${a}^2 ${znak} ${b}^2} = ${c}$ ${od}`;
