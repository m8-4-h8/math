// Стереометрія, 10 клас: куб, прямокутний паралелепіпед, трикутна призма, тетраедр і чотирикутна піраміда з точками на
// ребрах, прямими через будь-які дві точки (і за межами тіла теж), зафарбованими площинами й перерізом. Що видно, а що
// закрите тілом, рахуємо для кожної точки лінії, тож закрита частина — завжди пунктиром, з якого боку не дивись (`kut`).
// Тут і «геометрія» для задач: точка на ребрі, точка перетину прямих, спільна грань двох точок, переріз через три точки.
// Окремо — шматки площин з точками й прямими (`ploshchynyIPriami`) і відрізок, через кінці якого проведено паралельні прямі.
// Повертає SVG-рядок: його вставляють і компонент Mnohohrannyk, і тренажери (поле `malunok`). Малюнок показує лише те,
// що дано в умові. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Ramka, bukvaBilia, bukvaBiliaZ, nakryvaie, perekhodyt, pidpysKuta, ramka, rozstavyty } from './pidpysy.ts';
import { GRANI, VERSHYNY, type V3, nazva, nul, proektsiia, riz, skal, vekt, vershyna } from './prostir.ts';
import { type P, napys, svg, svgZaVmistom, vidrizok } from './trykutnyky.ts';

export type VydTila = 'kub' | 'paralelepiped' | 'pryzma' | 'tetraedr' | 'piramida';

const korobka = (a: number, b: number, c: number) => Object.fromEntries(VERSHYNY.map((v) => [v, vershyna(v, a, b, c)])) as Record<string, V3>;
const A0: V3 = [-0.4, 1.1, 0];
const B0: V3 = [0.6, 0, 0];
const C0: V3 = [1.1, 1.3, 0];
const verkh = ([x, y]: V3, h: number): V3 => [x, y, h];

/**
 * Вершини й грані (по колу), назва тіла для читача екрана і початок умови задачі. Координати — лише для малюнка й для
 * взаємного розміщення, довжини в задачах рахуємо окремо.
 */
export const TILA: Record<VydTila, { zapys: string; umova: string; vershyny: Record<string, V3>; hrani: string[][] }> = {
  kub: { zapys: 'Куб ABCDA₁B₁C₁D₁', umova: '$ABCDA_1B_1C_1D_1$ — куб', vershyny: korobka(1, 1.1, 1), hrani: GRANI },
  paralelepiped: {
    zapys: 'Прямокутний паралелепіпед ABCDA₁B₁C₁D₁',
    umova: '$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед',
    vershyny: korobka(1.6, 1.2, 1),
    hrani: GRANI,
  },
  pryzma: {
    zapys: 'Трикутна призма ABCA₁B₁C₁',
    umova: '$ABCA_1B_1C_1$ — трикутна призма',
    vershyny: { A: A0, B: B0, C: C0, A1: verkh(A0, 1.15), B1: verkh(B0, 1.15), C1: verkh(C0, 1.15) },
    hrani: [['A', 'B', 'C'], ['A1', 'B1', 'C1'], ['A', 'B', 'B1', 'A1'], ['B', 'C', 'C1', 'B1'], ['C', 'A', 'A1', 'C1']],
  },
  tetraedr: {
    zapys: 'Тетраедр DABC',
    umova: '$DABC$ — тетраедр',
    vershyny: { A: A0, B: B0, C: C0, D: [0.43, 0.8, 1.25] },
    hrani: [['A', 'B', 'C'], ['A', 'B', 'D'], ['B', 'C', 'D'], ['A', 'C', 'D']],
  },
  piramida: {
    zapys: 'Чотирикутна піраміда SABCD',
    umova: '$SABCD$ — піраміда, основа якої — паралелограм $ABCD$',
    vershyny: { S: [0.7, 0.75, 1.35], A: [0, 0, 0], B: [1.4, 0, 0], C: [1.4, 1.5, 0], D: [0, 1.5, 0] },
    hrani: [['A', 'B', 'C', 'D'], ['S', 'A', 'B'], ['S', 'B', 'C'], ['S', 'C', 'D'], ['S', 'D', 'A']],
  },
};

/** Вершини тіла; для куба й паралелепіпеда можна задати справжні ребра [AB, BC, AA₁], тоді малюнок у масштабі. */
const vershynyTila = (vyd: VydTila, rozmiry?: V3) => {
  if (!rozmiry) return TILA[vyd].vershyny;
  if (vyd !== 'kub' && vyd !== 'paralelepiped') throw new Error('розміри можна задати лише для куба й паралелепіпеда');
  return korobka(...rozmiry);
};

/** Назва грані, як у підручнику: з найменшої букви по колу, спершу нижня основа (ADD₁A₁), у піраміди — з вершини S (SAB). */
export function imiaHrani(g: string[]) {
  const kliuch = (v: string) => (v === 'S' ? '00' : `${v.length}${v[0]}`);
  const vsi = [g, [...g].reverse()].flatMap((x) => x.map((_, i) => [...x.slice(i), ...x.slice(0, i)]));
  return vsi.sort((x, y) => x.map(kliuch).join().localeCompare(y.map(kliuch).join()))[0];
}

/** Ребра тіла: сторони граней, кожне один раз. */
export const rebraTila = (vyd: VydTila): [string, string][] => {
  const r = new Map<string, [string, string]>();
  for (const g of TILA[vyd].hrani) g.forEach((v, i) => {
    const p = [v, g[(i + 1) % g.length]].sort() as [string, string];
    r.set(p.join(), p);
  });
  return [...r.values()];
};

/** Букви в порядку вершин тіла, додаткові точки (M, N…) — в кінці. */
export const poPoriadku = (vyd: VydTila, p: string[]) => {
  const V = [...Object.keys(TILA[vyd].vershyny), 'M', 'N'];
  return [...p].sort((a, b) => V.indexOf(a) - V.indexOf(b));
};
/** Ребра по порядку: нижня основа, верхня, бічні; букви — в порядку вершин тіла. */
export const rebraPoPoriadku = (vyd: VydTila) => {
  const de = ([a, b]: [string, string]) => (a.endsWith('1') ? 1 : b.endsWith('1') ? 2 : 0);
  return rebraTila(vyd)
    .map((e) => poPoriadku(vyd, e) as [string, string])
    .sort((x, y) => de(x) - de(y) || (de(x) === 2 ? x[0].localeCompare(y[0]) : 0));
};

// ——— Точки, прямі, перерізи ———

/** Де стоїть точка: на прямій через дві точки (частка шляху від першої: 0,5 — середина, більше 1 — за другою) або на перетині двох прямих. */
export type Mistse = [string, string, number] | [[string, string], [string, string]];

export const mizh = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const taSama = (a: V3, b: V3) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9);

/** Точка перетину прямих p1p2 і q1q2 або null, якщо вони паралельні чи мимобіжні. */
export function peretynPriamykh(p1: V3, p2: V3, q1: V3, q2: V3): V3 | null {
  const [u, w, d] = [riz(p2, p1), riz(q2, q1), riz(q1, p1)];
  const n = vekt(u, w);
  if (nul(n) || Math.abs(skal(n, d)) > 1e-9) return null;
  return mizh(p1, p2, skal(vekt(d, w), n) / skal(n, n));
}

/** Координати точки, заданої місцем, серед уже відомих точок. */
function zaMistsem(t: Record<string, V3>, m: Mistse): V3 {
  if (typeof m[0] === 'string') return mizh(t[m[0]], t[m[1] as string], m[2] as number);
  const [[a, b], [c, d]] = m as [[string, string], [string, string]];
  const x = peretynPriamykh(t[a], t[b], t[c], t[d]);
  if (!x) throw new Error(`прямі ${a}${b} і ${c}${d} не перетинаються`);
  return x;
}
/** Координати всіх точок: вершини тіла і додаткові точки (кожна може спиратися на попередні). */
export function tochkyTila(vyd: VydTila, dodatkovi: Record<string, Mistse> = {}, rozmiry?: V3): Record<string, V3> {
  const t: Record<string, V3> = { ...vershynyTila(vyd, rozmiry) };
  for (const [n, m] of Object.entries(dodatkovi)) {
    if (t[n]) throw new Error(`точка ${n} уже є`);
    t[n] = zaMistsem(t, m);
  }
  return t;
}

/** Чи лежить точка p у площині через три точки. */
export const uPloshchyni = (p: V3, [g1, g2, g3]: V3[]) => Math.abs(skal(vekt(riz(g2, g1), riz(g3, g1)), riz(p, g1))) < 1e-9;

/** Грань, у площині якої лежать усі ці точки, якщо така є. */
export const spilnaHran = (vyd: VydTila, ...tt: V3[]) => {
  const { vershyny, hrani } = TILA[vyd];
  return hrani.find((g) => tt.every((p) => uPloshchyni(p, g.map((v) => vershyny[v]))));
};

/** Переріз тіла площиною через три точки: вершини по колу, для кожної — ребро, на якому вона лежить (для вершини тіла — вона двічі). */
export function pererizTila(vyd: VydTila, [p, q, r]: V3[], rozmiry?: V3): { t: V3; rebro: [string, string] }[] {
  const V = vershynyTila(vyd, rozmiry);
  const n = vekt(riz(q, p), riz(r, p));
  if (nul(n)) throw new Error('три точки на одній прямій не задають площини');
  const vid = (x: V3) => skal(n, riz(x, p));
  const res: { t: V3; rebro: [string, string] }[] = [];
  const dodaty = (t: V3, rebro: [string, string]) => {
    if (!res.some((x) => taSama(x.t, t))) res.push({ t, rebro });
  };
  for (const [a, b] of rebraTila(vyd)) {
    const [da, db] = [vid(V[a]), vid(V[b])];
    if (Math.abs(da) < 1e-9) dodaty(V[a], [a, a]);
    if (Math.abs(db) < 1e-9) dodaty(V[b], [b, b]);
    if (da * db < 0 && Math.min(Math.abs(da), Math.abs(db)) > 1e-9) dodaty(mizh(V[a], V[b], da / (da - db)), [a, b]);
  }
  if (res.length < 3) return [];
  const o = [0, 1, 2].map((i) => res.reduce((s, x) => s + x.t[i], 0) / res.length) as V3;
  const u = riz(res[0].t, o);
  const w = vekt(n, u);
  const kut = (x: V3) => Math.atan2(skal(riz(x, o), w) / Math.sqrt(skal(w, w)), skal(riz(x, o), u) / Math.sqrt(skal(u, u)));
  return res.sort((x, y) => kut(x.t) - kut(y.t));
}

// ——— Малюнок ———

/** Дуга кута: [вершина, точка на одній стороні, точка на другій], підпис («60°», «?») і колір. */
export interface DuhaOpts {
  kut: [string, string, string];
  pidpys?: string;
  k?: number;
  /** Радіус у точках екрана (типово 30). */
  r?: number;
}

export interface MnohohrannykOpts {
  vyd?: VydTila;
  /** Справжні ребра [AB, BC, AA₁] куба чи паралелепіпеда, щоб малюнок був у масштабі. */
  rozmiry?: V3;
  /** Додаткові точки: { M: ['A', 'A1', 0.5], X: [['M', 'N'], ['A', 'B']] }. */
  tochky?: Record<string, Mistse>;
  /** Відрізки між точками; `priama` — продовжити за кінці, `tonka` — допоміжна лінія. */
  linii?: { vid: [string, string]; k?: number; priama?: boolean; tonka?: boolean }[];
  /** Зафарбовані площини: многокутники через точки (по колу). */
  ploshchyny?: { tochky: string[]; k?: number; nazva?: string }[];
  /** Переріз площиною через три точки: многокутник рахуємо самі. Точка — назва або місце (тоді на малюнку її не видно). */
  pereriz?: { cherez: [string | Mistse, string | Mistse, string | Mistse]; k?: number };
  /** Підписи відрізків: { AM: '4 см' }. */
  pidpysy?: Record<string, string>;
  /** Прямі кути: [вершина, точка на одній стороні, точка на другій]. */
  kuty?: [string, string, string][];
  /** Дуги кутів. */
  duhy?: DuhaOpts[];
  /** Позначити кольором ці вершини (додаткові точки кольорові завжди). */
  vydileni?: string[];
  /** Не підписувати ці точки. */
  bezNazv?: string[];
  /** Повернути тіло навколо вертикальної осі, градуси: 0 — звичний вигляд. */
  kut?: number;
  /** Рамка однакова для будь-якого повороту (для малюнка, який обертають). */
  stala?: boolean;
  W?: number;
}

const f = (v: number) => v.toFixed(1);
const kolir = (k = 0) => (k ? `var(--ill-${k})` : 'var(--ill-ink)');
const bukvy = (s: string) => s.match(/[A-Z]1?/g)!;
/** Напрям на око: точки вздовж нього на малюнку збігаються, ближча закриває дальшу. */
const OKO: V3 = [0.5 * Math.cos(0.7), -1, 0.5 * Math.sin(0.7)];
const poverni = ([x, y, z]: V3, g: number): V3 => [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g), z];

/** Відрізок ab частинами [від, до, чи закрита]: де саме закрита частина починається, уточнюємо діленням навпіл. */
function chastyny(a: V3, b: V3, skhovana: (p: V3) => boolean) {
  const N = 160;
  const stan = (t: number) => skhovana(mizh(a, b, t));
  const res: [number, number, boolean][] = [];
  let [poch, teper] = [0, stan(0.5 / N)];
  for (let i = 1; i < N; i++) {
    const s = stan((i + 0.5) / N);
    if (s === teper) continue;
    let [x, y] = [(i - 0.5) / N, (i + 0.5) / N];
    for (let j = 0; j < 30; j++) {
      const c = (x + y) / 2;
      if (stan(c) === teper) x = c;
      else y = c;
    }
    res.push([poch, x, teper]);
    [poch, teper] = [x, s];
  }
  res.push([poch, 1, teper]);
  return res;
}
/** Обведення кольором паперу: лінія, що проходить поруч, не перекреслює напис. */
/** Прямий кут при вершині `v`: малий квадрат у площині двох сторін, тож на екрані він — паралелограм. Повертає дві видимі сторони. */
function znakPriamohoKuta(v: V3, a: V3, b: V3, m: (p: V3) => P, k: number): [P, P, P] {
  const [ea, eb] = [a, b].map((p) => {
    const d = riz(p, v);
    const dovzh = Math.sqrt(skal(d, d));
    return { d: d.map((x) => x / dovzh) as V3, dovzh };
  });
  /** У скільки разів екран стискає цей напрям. */
  const styskaie = (e: V3) => Math.hypot(...proektsiia(e));
  const s = Math.min(Math.max(10, 6.5 / Math.min(styskaie(ea.d), styskaie(eb.d))) / k, 0.4 * ea.dovzh, 0.4 * eb.dovzh);
  const na = (x: number, y: number) => m([0, 1, 2].map((i) => v[i] + s * (x * ea.d[i] + y * eb.d[i])) as V3);
  return [na(1, 0), na(1, 1), na(0, 1)];
}
const lamana = (tt: P[], k = 0, tovshch = 1.5) => `<path d="${tt.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')}" fill="none" stroke="${kolir(k)}" stroke-width="${tovshch}" stroke-linejoin="round"/>`;
/** Дуга кута avb у просторі, точки на екрані: `r` точок екрана, але не довша за 0,45 сторони кута. */
function duhaKuta(v: V3, a: V3, b: V3, m: (p: V3) => P, k: number, r = 30): P[] {
  const [ea, eb] = [a, b].map((p) => {
    const d = riz(p, v);
    const l = Math.sqrt(skal(d, d));
    return { d: d.map((x) => x / l) as V3, l };
  });
  const kut = Math.acos(Math.max(-1, Math.min(1, skal(ea.d, eb.d))));
  const s = Math.min(r / k, 0.45 * ea.l, 0.45 * eb.l) / Math.sin(kut);
  return Array.from({ length: 17 }, (_, i) => (i * kut) / 16).map((u) => m([0, 1, 2].map((i) => v[i] + s * (ea.d[i] * Math.sin(kut - u) + eb.d[i] * Math.sin(u))) as V3));
}
/** Дуги кутів: лінії малюємо одразу, а підписи — коли вже відомо, де стоять точки. */
function namaliuvatyDuhy(duhy: DuhaOpts[], T: Record<string, V3>, m: (p: V3) => P, k: number, vidrizky: [P, P][], opys: string[]) {
  const gotovi = duhy.map((d) => ({ d, tt: duhaKuta(...(d.kut.map((n) => T[n]) as [V3, V3, V3]), m, k, d.r) }));
  for (const { d: { kut: [v, a, b], pidpys: t }, tt } of gotovi) {
    vidrizky.push(...tt.slice(1).map((p, i): [P, P] => [tt[i], p]));
    opys.push(`кут ${nazva(a)}${nazva(v)}${nazva(b)}${t ? (t === '?' ? ' шукаємо' : ` = ${t}`) : ' позначено дугою'}`);
  }
  return {
    linii: gotovi.map(({ d, tt }) => lamana(tt, d.k ?? 4, 2.2)).join(''),
    pidpysy: (zainiati: Ramka[]) =>
      gotovi
        .filter(({ d }) => d.pidpys)
        .map(({ d, tt }) => {
          const [v, a, b] = d.kut.map((n) => m(T[n]));
          return pidpysKuta(v, a, b, d.pidpys!, vidrizky, zainiati, { r: Math.max(...tt.map((p) => Math.hypot(p[0] - v[0], p[1] - v[1]))), k: d.k ?? 4 }).s;
        })
        .join(''),
  };
}

const halo = (s: string) => s.replaceAll('text-anchor="middle"', 'text-anchor="middle" stroke="var(--ill-paper)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"');

/** Опис точки для читача екрана: лише те, що дано. */
function opysTochky(n: string, m: Mistse) {
  if (typeof m[0] !== 'string') {
    const [[a, b], [c, d]] = m as [[string, string], [string, string]];
    return `${nazva(n)} — точка перетину прямих ${nazva(a)}${nazva(b)} і ${nazva(c)}${nazva(d)}`;
  }
  const [a, b, t] = m as [string, string, number];
  const vidr = `${nazva(a)}${nazva(b)}`;
  return t === 0.5 ? `${nazva(n)} — середина ${vidr}` : t > 0 && t < 1 ? `точка ${nazva(n)} на ${vidr}` : `точка ${nazva(n)} на продовженні ${vidr}`;
}

export function mnohohrannyk(o: MnohohrannykOpts = {}) {
  const { vyd = 'kub', kut = 0, W: W0 = 300 } = o;
  const { zapys, hrani } = TILA[vyd];
  const vershyny = vershynyTila(vyd, o.rozmiry);
  const T = tochkyTila(vyd, o.tochky, o.rozmiry);
  const verch = Object.values(vershyny);
  const tsentr = [0, 1, 2].map((i) => verch.reduce((s, v) => s + v[i], 0) / verch.length) as V3;
  const g = (kut * Math.PI) / 180;
  const oko = poverni(OKO, -g);
  // Грані як півпростори: зовнішня нормаль і точка.
  const pivprostory = hrani.map((h) => {
    const [a, b, c] = h.map((v) => vershyny[v]);
    const n = vekt(riz(b, a), riz(c, a));
    return { a, n: (skal(n, riz(a, tsentr)) < 0 ? n.map((x) => -x) : n) as V3 };
  });
  /** Чи закриває тіло точку p: чи проходить промінь від неї до ока крізь тіло. */
  const skhovana = (p: V3) => {
    let [s0, s1] = [0, Infinity];
    for (const { a, n } of pivprostory) {
      const [c, d] = [skal(n, riz(p, a)), skal(n, oko)];
      if (Math.abs(d) < 1e-9) {
        if (c > -1e-9) return false;
      } else if (d > 0) s1 = Math.min(s1, -c / d);
      else s0 = Math.max(s0, -c / d);
    }
    return s1 - s0 > 1e-6;
  };

  // Екран.
  const naEkran = (p: V3) => proektsiia(poverni(riz(p, tsentr), g));
  const per = o.pereriz ? pererizTila(vyd, o.pereriz.cherez.map((n) => (typeof n === 'string' ? T[n] : zaMistsem(T, n))), o.rozmiry) : [];
  const vsi = [...Object.values(T), ...per.map((x) => x.t)];
  let [xmin, xmax, ymin, ymax] = [0, 0, 0, 0];
  if (o.stala) {
    const rad = (p: V3) => Math.hypot(p[0] - tsentr[0], p[1] - tsentr[1]);
    xmax = Math.max(...vsi.map((p) => rad(p) * Math.hypot(1, OKO[0])));
    xmin = -xmax;
    ymax = Math.max(...vsi.map((p) => p[2] - tsentr[2] + rad(p) * OKO[2]));
    ymin = Math.min(...vsi.map((p) => p[2] - tsentr[2] - rad(p) * OKO[2]));
  } else {
    const pt = vsi.map(naEkran);
    [xmin, xmax] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
    [ymin, ymax] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  }
  const pole = 28;
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 215 / (ymax - ymin));
  const m = (p: V3): P => {
    const [x, y] = naEkran(p);
    return [pole + (x - xmin) * k, pole + (ymax - y) * k];
  };

  let tilo = '';
  const opys = [zapys, ...Object.entries(o.tochky ?? {}).filter(([n]) => !o.bezNazv?.includes(n)).map(([n, x]) => opysTochky(n, x))];
  const zainiati: Ramka[] = [];
  const mnohokutnyk = (tt: V3[], kk: number, prozorist: number) =>
    `<path d="${tt.map(m).map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(kk)}" fill-opacity="${prozorist}" stroke="none"/>`;
  const nazvyPloshchyn: string[] = [];
  for (const { tochky, k: kk = 3, nazva: nz } of o.ploshchyny ?? []) {
    const tt = tochky.map((n) => T[n]);
    tilo += mnohokutnyk(tt, kk, 0.18);
    const zapysPl = tochky.map(nazva).join('');
    opys.push(`зафарбовано площину ${zapysPl}${nz ? ` — ${nz}` : ''}`);
    if (nz) {
      const s = [0, 1, 2].map((i) => tt.reduce((q, p) => q + p[i], 0) / tt.length) as V3;
      const p = m(mizh(tt[0], s, 0.6));
      zainiati.push(ramka(p, nz, 17));
      nazvyPloshchyn.push(napys(p, nz, { k: kk, rozmir: 17, kursyv: true }));
    }
  }
  if (per.length) {
    tilo += mnohokutnyk(per.map((x) => x.t), o.pereriz!.k ?? 4, 0.22);
    const cherez = o.pereriz!.cherez;
    opys.push(cherez.every((n) => typeof n === 'string') ? `переріз площиною ${(cherez as string[]).map(nazva).join('')}` : 'зафарбовано переріз');
  }

  // Лінії: ребра (крім тих, які повністю накриє кольорова лінія), проведені відрізки й прямі, контур перерізу.
  const vidrizky: [P, P][] = [];
  const liniia = (a: V3, b: V3, kk: number, tovshch: number, tonshe: number) => {
    vidrizky.push([m(a), m(b)]);
    return chastyny(a, b, skhovana)
      .map(([t0, t1, skh]) => vidrizok(m(mizh(a, b, t0)), m(mizh(a, b, t1)), { k: kk, tovshch: skh ? tonshe : tovshch, shtrykh: skh }))
      .join('');
  };
  const provedeni = (o.linii ?? []).map((l) => {
    let [a, b] = l.vid.map((n) => T[n]);
    if (l.priama) {
      const [A, B] = [m(a), m(b)];
      const e = 18 / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1);
      [a, b] = [mizh(a, b, -e), mizh(a, b, 1 + e)];
    }
    return { a, b, l };
  });
  const naVidrizku = (p: V3, a: V3, b: V3) => {
    const [u, w] = [riz(b, a), riz(p, a)];
    const t = skal(u, w) / skal(u, u);
    return nul(vekt(u, w)) && t > -1e-9 && t < 1 + 1e-9;
  };
  const kontur = per.map((x, i): [V3, V3] => [x.t, per[(i + 1) % per.length].t]);
  const nakryvaiut = [...provedeni.filter((x) => !x.l.tonka).map((x): [V3, V3] => [x.a, x.b]), ...kontur];
  for (const [p, q] of rebraTila(vyd)) {
    if (nakryvaiut.some(([a, b]) => naVidrizku(vershyny[p], a, b) && naVidrizku(vershyny[q], a, b))) vidrizky.push([m(vershyny[p]), m(vershyny[q])]);
    else tilo += liniia(vershyny[p], vershyny[q], 0, 1.8, 1.3);
  }
  for (const [a, b] of kontur) tilo += liniia(a, b, o.pereriz!.k ?? 4, 2.6, 2);
  for (const { a, b, l } of provedeni) tilo += liniia(a, b, l.k ?? (l.tonka ? 0 : 4), l.tonka ? 1.3 : 2.8, l.tonka ? 1.1 : 2.2);
  const priami = (o.linii ?? []).map((l) => `${l.priama ? 'пряму' : 'відрізок'} ${l.vid.map(nazva).join('')}`);
  if (priami.length) opys.push(`проведено ${priami.join(', ')}`);
  for (const [v, a, b] of o.kuty ?? []) {
    const zn = znakPriamohoKuta(...([v, a, b].map((n) => poverni(riz(T[n], tsentr), g)) as [V3, V3, V3]), (p) => {
      const [x, y] = proektsiia(p);
      return [pole + (x - xmin) * k, pole + (ymax - y) * k];
    }, k);
    tilo += lamana(zn);
    vidrizky.push([zn[0], zn[1]], [zn[1], zn[2]]);
    opys.push(`кут ${nazva(a)}${nazva(v)}${nazva(b)} прямий`);
  }
  const duhy = namaliuvatyDuhy(o.duhy ?? [], T, m, k, vidrizky, opys);
  tilo += duhy.linii;

  // Точки, букви й підписи — поверх ліній.
  tilo += halo(nazvyPloshchyn.join(''));
  const bez = new Set(o.bezNazv ?? []);
  const imena = Object.keys(T).filter((n) => !bez.has(n));
  for (const n of imena) {
    const [x, y] = m(T[n]);
    zainiati.push({ x, y, w: 4, h: 4 });
    const zvychaina = vershyny[n] && !o.vydileni?.includes(n);
    tilo += `<circle cx="${f(x)}" cy="${f(y)}" r="${zvychaina ? 2.6 : 3.8}" fill="${kolir(zvychaina ? 0 : 4)}"/>`;
  }
  tilo += halo(duhy.pidpysy(zainiati));
  for (const n of imena) tilo += halo(bukvaBilia(m(T[n]), nazva(n), vidrizky, zainiati, { rozmir: 15 }));
  const pid = Object.entries(o.pidpysy ?? {});
  if (pid.length) {
    const c = m(tsentr);
    tilo += halo(rozstavyty(pid.map(([v, t]) => ({ a: m(T[bukvy(v)[0]]), b: m(T[bukvy(v)[1]]), t, vid: c, obydva: true })), vidrizky, zainiati).s);
    opys.push(...pid.map(([v, t]) => `${bukvy(v).map(nazva).join('')} = ${t}`));
  }
  if (o.stala) return svg(Math.round((xmax - xmin) * k + 2 * pole), Math.round((ymax - ymin) * k + 2 * pole), opys.join('; '), tilo);
  return svgZaVmistom(opys.join('; '), tilo, vidrizky.flat(), 6);
}

// ——— Кубик сиру: ніж під різними кутами ———

export type NapriamNozha = 'hran' | 'rebro' | 'naviskis';
export const NAZVY_PEREROZU: Record<number, string> = { 3: 'трикутник', 4: 'чотирикутник', 5: "п'ятикутник", 6: 'шестикутник' };

/**
 * Куб, який розрізає площина: паралельна грані (`hran`), лише ребру AB (`rebro`) або нахилена до всіх граней (`naviskis`).
 * `t` від 0 до 1 — як далеко просунувся ніж. Для кожного положення — малюнок і скільки сторін у перерізу.
 */
export function rozrizKuba(napriam: NapriamNozha, t: number, W = 270) {
  // Площина відтинає на прямих BA, BC і BB₁ відрізки s/p, s/q, s/r. Нахили різні, тож ніж дає всі види перерізів по черзі.
  const s = 0.22 + 1.8 * t;
  const u = 0.06 + 0.88 * t;
  const w = 0.12 + 1.76 * t;
  const cherez: [Mistse, Mistse, Mistse] =
    napriam === 'hran'
      ? [['B', 'C', u], ['A', 'D', u], ['B1', 'C1', u]]
      : napriam === 'rebro'
        ? [['B', 'C', w], ['A', 'D', w], ['B', 'B1', w]]
        : [['B', 'A', s / 0.75], ['B', 'C', s], ['B', 'B1', s / 0.5]];
  const T = tochkyTila('kub');
  const storin = pererizTila('kub', cherez.map((m) => zaMistsem(T, m))).length;
  return { malunok: mnohohrannyk({ vyd: 'kub', pereriz: { cherez }, bezNazv: [...VERSHYNY], W }), storin };
}

// ——— Площини з точками й прямими ———

export interface PloshchynyOpts {
  /** Шматки площин — паралелограми: кут і дві сторони з нього. Координати: x — праворуч, y — углиб, z — угору. */
  ploshchyny: { kut: V3; u: V3; v: V3; nazva?: string; k?: number }[];
  tochky?: Record<string, V3>;
  /** Зафарбовані многокутники через точки (по колу). */
  fihury?: { tochky: string[]; k?: number }[];
  /** Відрізки між точками; `priama` — продовжити за кінці, `nazva` — мала буква прямої біля її кінця, `pidpys` — довжина (`zboku` — ставити її лише збоку, на тій самій висоті), `tonka` — допоміжна лінія. */
  linii?: { vid: [string, string]; k?: number; priama?: boolean; tonka?: boolean; nazva?: string; pidpys?: string; zboku?: boolean }[];
  /** Прямі кути: [вершина, точка на одній стороні, точка на другій]. */
  kuty?: [string, string, string][];
  /** Дуги кутів. */
  duhy?: DuhaOpts[];
  /** Кола в горизонтальній площині: центр і радіус (у координатах малюнка). */
  kola?: { tsentr: string; r: number; k?: number }[];
  /** Точки, які лише задають прямі: без позначки й букви. */
  bezNazv?: string[];
  /** Ці букви ставимо раніше за підписи довжин: для точки посеред підписаного відрізка. */
  spershu?: string[];
  /** Довжини сторін зафарбованої фігури — назовні від неї. */
  nazovni?: boolean;
  W?: number;
}

export function ploshchynyIPriami({ ploshchyny, tochky: T = {}, fihury = [], linii = [], kuty: priamiKuty = [], duhy: duhyKutiv = [], kola = [], bezNazv = [], spershu = [], nazovni = false, W: W0 = 300 }: PloshchynyOpts) {
  /** Чи закриває точку p котрийсь зі шматків: чи перетинає його промінь від неї до ока. */
  const skhovana = (p: V3) =>
    ploshchyny.some(({ kut, u, v }) => {
      const n = vekt(u, v);
      const s = skal(n, riz(kut, p)) / skal(n, OKO);
      if (!(s > 1e-6)) return false;
      const q = riz([p[0] + s * OKO[0], p[1] + s * OKO[1], p[2] + s * OKO[2]], kut);
      const [a, b] = [skal(vekt(q, v), n) / skal(n, n), skal(vekt(u, q), n) / skal(n, n)];
      return a > 0 && a < 1 && b > 0 && b < 1;
    });
  const suma = (...x: V3[]) => x.reduce((s, y) => [s[0] + y[0], s[1] + y[1], s[2] + y[2]] as V3);
  const kuty = ploshchyny.map(({ kut, u, v }) => [kut, suma(kut, u), suma(kut, u, v), suma(kut, v)]);
  const kolo = ({ tsentr, r }: { tsentr: string; r: number }) => Array.from({ length: 60 }, (_, i) => (i * Math.PI) / 30).map((u): V3 => [T[tsentr][0] + r * Math.cos(u), T[tsentr][1] + r * Math.sin(u), T[tsentr][2]]);
  const pt = [...kuty.flat(), ...Object.values(T), ...kola.flatMap(kolo)].map(proektsiia);
  const [xmin, xmax] = [Math.min(...pt.map((p) => p[0])), Math.max(...pt.map((p) => p[0]))];
  const [ymin, ymax] = [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))];
  const pole = 28;
  const k = Math.min((W0 - 2 * pole) / (xmax - xmin), 215 / (ymax - ymin));
  const m = (p: V3): P => {
    const [x, y] = proektsiia(p);
    return [pole + (x - xmin) * k, pole + (ymax - y) * k];
  };
  const liniia = (a: V3, b: V3, kk: number, tovshch: number) =>
    chastyny(a, b, skhovana)
      .map(([t0, t1, skh]) => vidrizok(m(mizh(a, b, t0)), m(mizh(a, b, t1)), { k: kk, tovshch: skh ? tovshch * 0.8 : tovshch, shtrykh: skh }))
      .join('');

  const opys: string[] = [];
  let tilo = '';
  ploshchyny.forEach(({ k: kk = 3, kut, u, v, nazva: nz = '' }, i) => {
    tilo += `<path d="${kuty[i].map(m).map((p, j) => `${j ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(kk)}" fill-opacity="0.15" stroke="none"/>`;
    kuty[i].forEach((a, j) => (tilo += liniia(a, kuty[i][(j + 1) % 4], kk, 1.5)));
    const u3: V3[] = [kut, suma(kut, u), suma(kut, v)];
    const na = Object.keys(T).filter((n) => !bezNazv.includes(n) && uPloshchyni(T[n], u3));
    opys.push(`Площина ${nz}`.trim() + (na.length ? `, на ній точки ${na.map(nazva).join(', ')}` : ''));
  });
  const poza = Object.keys(T).filter((n) => !bezNazv.includes(n) && !ploshchyny.some(({ kut, u, v }) => uPloshchyni(T[n], [kut, suma(kut, u), suma(kut, v)])));
  if (poza.length) opys.push(`поза площиною: ${poza.map(nazva).join(', ')}`);

  for (const { tochky, k: kk = 4 } of fihury) {
    tilo += `<path d="${tochky.map((n) => m(T[n])).map((p, j) => `${j ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="${kolir(kk)}" fill-opacity="0.22" stroke="none"/>`;
    opys.push(`зафарбовано ${tochky.map(nazva).join('')}`);
  }
  for (const { tsentr: ts, r, k: kk = 1 } of kola) {
    tilo += `<path d="${kolo({ tsentr: ts, r }).map(m).map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')} Z" fill="none" stroke="${kolir(kk)}" stroke-width="1.7"/>`;
    opys.push(`коло з центром ${nazva(ts)}`);
  }
  const vidrizky: [P, P][] = [];
  const kintsi: { p: P; t: string; k: number }[] = [];
  for (const l of linii) {
    let [a, b] = l.vid.map((n) => T[n]);
    if (l.priama) {
      const [A, B] = [m(a), m(b)];
      const e = 18 / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1);
      [a, b] = [mizh(a, b, -e), mizh(a, b, 1 + e)];
    }
    const kk = l.k ?? (l.tonka ? 0 : 4);
    tilo += liniia(a, b, kk, l.tonka ? 1.3 : 2.8);
    vidrizky.push([m(a), m(b)]);
    if (l.nazva) kintsi.push({ p: m(b), t: l.nazva, k: kk });
    opys.push(l.nazva ? `пряма ${l.nazva}` : `${l.priama ? 'пряма' : 'відрізок'} ${l.vid.map(nazva).join('')}${l.pidpys ? ` = ${l.pidpys}` : ''}`);
  }
  for (const [v, a, b] of priamiKuty) {
    const zn = znakPriamohoKuta(T[v], T[a], T[b], m, k);
    tilo += lamana(zn);
    vidrizky.push([zn[0], zn[1]], [zn[1], zn[2]]);
    if (![v, a, b].some((n) => bezNazv.includes(n))) opys.push(`кут ${nazva(a)}${nazva(v)}${nazva(b)} прямий`);
  }
  const duhy = namaliuvatyDuhy(duhyKutiv, T, m, k, vidrizky, opys);
  tilo += duhy.linii;

  const zainiati: Ramka[] = [];
  const imena = Object.keys(T).filter((n) => !bezNazv.includes(n));
  for (const n of imena) {
    const [x, y] = m(T[n]);
    zainiati.push({ x, y, w: 4, h: 4 });
    tilo += `<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="var(--ill-ink)"/>`;
  }
  const kraii = kuty.flatMap((q) => q.map((a, j): [P, P] => [m(a), m(q[(j + 1) % 4])]));
  // Підпис довжини має мало місць, буква — багато, тож спершу ставимо підписи. Біля крутого відрізка — збоку, на тій
  // висоті, де нічого не зачіпає; якщо такої немає або відрізок пологий — як у планіметрії.
  const tsentr: P = [((xmax - xmin) * k) / 2 + pole, ((ymax - ymin) * k) / 2 + pole];
  const zboku = (a: P, b: P, t: string, zavzhdy = false) => {
    if (!zavzhdy && Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1])) return undefined;
    const r = ramka([0, 0], t);
    // Спершу шукаємо місце, де підпис не перетинає й країв площин.
    for (const zavady of [[...vidrizky, ...kraii], vidrizky])
      for (const bik of (a[0] + b[0]) / 2 < tsentr[0] ? [-1, 1] : [1, -1])
        for (const dali of [0, 5, 10])
          for (const x of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]) {
            const q = { x: a[0] + (b[0] - a[0]) * x + bik * (r.w + 5 + dali), y: a[1] + (b[1] - a[1]) * x, w: r.w, h: 8 };
            if (!zainiati.some((y) => nakryvaie(q, y)) && !zavady.some((y) => perekhodyt(q, y))) return q;
          }
    return undefined;
  };
  tilo += halo(duhy.pidpysy(zainiati));
  for (const n of spershu) tilo += halo(bukvaBilia(m(T[n]), nazva(n), vidrizky, zainiati, { rozmir: 15 }));
  for (const { vid: [v1, v2], pidpys: t, zboku: lysheZboku } of linii) {
    if (!t) continue;
    const [a, b] = [m(T[v1]), m(T[v2])];
    const fihura = nazovni ? fihury.find(({ tochky: tt }) => tt.some((n, i) => [`${v1}${v2}`, `${v2}${v1}`].includes(n + tt[(i + 1) % tt.length]))) : undefined;
    const q = fihura ? undefined : zboku(a, b, t, lysheZboku);
    if (q) zainiati.push(q);
    const vid = fihura ? (fihura.tochky.map((n) => m(T[n])).reduce((x, y, _, tt) => [x[0] + y[0] / tt.length, x[1] + y[1] / tt.length], [0, 0]) as P) : tsentr;
    tilo += halo(q ? napys([q.x, q.y], t, { k: t === '?' ? 4 : undefined }) : rozstavyty([{ a, b, t, vid, obydva: true }], vidrizky, zainiati).s);
  }
  for (const n of imena) {
    if (spershu.includes(n)) continue;
    // Спершу шукаємо місце, де буква не зачіпає й країв площин; якщо такого немає — лише ліній.
    const probna = [...zainiati];
    const { s, dobre } = bukvaBiliaZ(m(T[n]), nazva(n), [...vidrizky, ...kraii], probna, { rozmir: 15 });
    if (dobre) zainiati.push(probna[probna.length - 1]);
    tilo += halo(dobre ? s : bukvaBilia(m(T[n]), nazva(n), vidrizky, zainiati, { rozmir: 15 }));
  }
  for (const { p, t, k: kk } of kintsi) tilo += halo(bukvaBilia(p, t, vidrizky, zainiati, { rozmir: 17, k: kk }));
  // Назва площини — біля її краю там, де найвільніше (спершу дивимося кути).
  ploshchyny.forEach(({ nazva: nz, k: kk = 3, kut, u, v }, i) => {
    if (!nz) return;
    const vid = (p: P, [q, r]: [P, P]) => {
      const [dx, dy] = [r[0] - q[0], r[1] - q[1]];
      const t = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p[0] - q[0] - t * dx, p[1] - q[1] - t * dy);
    };
    const inshi = [...vidrizky, ...kraii.filter((_, j) => Math.floor(j / 4) !== i)];
    // Усередині фігури, що лежить у цій площині, назві не місце: здавалося б, що так названо фігуру.
    const uTsiiPloshchyni = fihury.map((x) => x.tochky.map((n) => T[n])).filter((tt) => tt.every((p) => uPloshchyni(p, [kut, suma(kut, u), suma(kut, v)])));
    const uFihuri = (p: P) =>
      uTsiiPloshchyni.some((tt) => {
        const q = tt.map(m);
        return q.reduce((r, a, j) => {
          const b = q[(j + 1) % q.length];
          return a[1] > p[1] !== b[1] > p[1] && p[0] < a[0] + ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) ? !r : r;
        }, false);
      });
    // Малий шматок площини — відступаємо від країв щонайменше на 16 точок.
    const [o, au, av] = [kut, suma(kut, u), suma(kut, v)].map(m);
    const vidstup = (b: P, d: number) => Math.min(0.5, Math.max(d, 16 / Math.max(Math.abs(b[0] - o[0]), Math.abs(b[1] - o[1]))));
    const [x0, t0] = [vidstup(au, 0.13), Math.min(0.5, Math.max(0.23, 16 / (Math.abs(av[1] - o[1]) || 1)))];
    const mistsia = [t0, 1 - t0].flatMap((t) => [x0, 1 - x0, 0.3, 0.45, 0.6, 0.72].map((x) => ({ p: m(suma(kut, mizh([0, 0, 0], u, x), mizh([0, 0, 0], v, t))), kutove: x === x0 || x === 1 - x0 })));
    const zVidstanniu = mistsia.map(({ p, kutove }) => ({
      p,
      v: Math.min(24, ...inshi.map((x) => vid(p, x)), ...zainiati.map((q) => Math.hypot(Math.max(Math.abs(q.x - p[0]) - q.w, 0), Math.max(Math.abs(q.y - p[1]) - q.h, 0)))) + (kutove ? 4 : 0) - (uFihuri(p) ? 100 : 0),
    }));
    const naikr = zVidstanniu.reduce((x, y) => (y.v > x.v + 0.5 ? y : x));
    zainiati.push(ramka(naikr.p, nz, 17));
    tilo += halo(napys(naikr.p, nz, { k: kk, rozmir: 17, kursyv: true }));
  });
  return svgZaVmistom(opys.join('; '), tilo, [...[...kuty.flat(), ...kola.flatMap(kolo)].map(m), ...vidrizky.flat()], 6);
}

export interface VidrizokIPloshchynaOpts {
  /** На якій висоті кінці A і B: нуль — на площині, від'ємна — під нею. Важить лише відношення. */
  a: number;
  b: number;
  /** Яку частину AB становить AC (типово C — середина). */
  t?: number;
  /** Підписи: A, B, C — відрізків AA₁, BB₁, CC₁, AB — самого відрізка. */
  pidpysy?: Partial<Record<'A' | 'B' | 'C' | 'AB', string>>;
  /** true — прямі перпендикулярні до площини (для відстаней), інакше вони похилі. */
  perpendykuliary?: boolean;
  W?: number;
}

/**
 * Відрізок AB з точкою C і паралельні прямі через A, B і C, що перетинають площину α в точках A₁, B₁ і C₁ (вони лежать на
 * одній прямій). Паралельні прямі похилі: вони не зобов'язані бути перпендикулярними до площини (але можуть: `perpendykuliary`).
 */
export function vidrizokIPloshchyna({ a, b, t = 0.5, pidpysy = {}, perpendykuliary = false, W }: VidrizokIPloshchynaOpts) {
  const kk = 0.8 / Math.max(Math.abs(a), Math.abs(b));
  const [A1, B1]: V3[] = [[0.1, 0.55, 0], [1.42, 0.95, 0]];
  const kintsi = { A: [A1, a * kk], B: [B1, b * kk], C: [mizh(A1, B1, t), (a + (b - a) * t) * kk] } as const;
  const tochky: Record<string, V3> = {};
  for (const [n, [p, h]] of Object.entries(kintsi)) {
    if (h) tochky[`${n}₁`] = [...p];
    tochky[n] = perpendykuliary ? [p[0], p[1], h] : [p[0] + 0.24 * h, p[1] + 0.2 * h, h];
  }
  const naPl = (n: string) => (tochky[`${n}₁`] ? `${n}₁` : n);
  return ploshchynyIPriami({
    ploshchyny: [{ kut: [0, 0, 0], u: [1.6, 0, 0], v: [0, 1.7, 0], nazva: 'α' }],
    tochky,
    linii: [
      { vid: ['A', 'B'], k: 4, pidpys: pidpysy.AB },
      { vid: [naPl('A'), naPl('B')], k: 3 },
      ...(['A', 'B', 'C'] as const).filter((n) => naPl(n) !== n).map((n) => ({ vid: [n, `${n}₁`] as [string, string], k: 1, pidpys: pidpysy[n] })),
    ],
    kuty: perpendykuliary ? (['A', 'B'] as const).filter((n) => naPl(n) !== n).map((n) => [`${n}₁`, n, naPl(n === 'A' ? 'B' : 'A')]) : [],
    W,
  });
}
