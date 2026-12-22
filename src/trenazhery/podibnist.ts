// Малюнки до подібності трикутників (8 клас): два трикутники зі справжніми пропорціями сторін — другий у k разів більший
// чи менший, може бути повернутий або перевернутий. Рівні кути — однакова кількість дуг, відповідні вершини — в одному
// порядку букв. Можна намалювати й НЕ подібний трикутник (`storony2`) — для типової помилки «додали однаково».
// Повертає SVG-рядок: його вставляють і компонент PodibniTrykutnyky, і тренажери (поле `malunok`).
// Невідоме підписуємо «?», тож малюнок не видає відповідь.
// `spilnyiKut` — трикутник ABC і відрізок CD до сторони AB, ∠ACD = ∠B: менший трикутник ACD подібний до всього ABC.
// Тут же — випадкові подібні трикутники для генераторів тем «Подібні трикутники» й «Ознаки подібності» (`para`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Vypadok } from './dopomoha.ts';
import { type P, duga, kontur, litera, mezhi, napys, pereminyty, pidpysStorony, posunuty, priamyi, svg, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

/** Сторони трикутника ABC: [AB, BC, CA]. */
export type Storony = [number, number, number];

// ——— Для генераторів: букви, форми, пара подібних трикутників ———

export type Bukvy = [string, string, string];
export const LITERY: [Bukvy, Bukvy][] = [
  [['A', 'B', 'C'], ['A₁', 'B₁', 'C₁']],
  [['A', 'B', 'C'], ['K', 'M', 'N']],
  [['D', 'E', 'F'], ['K', 'L', 'M']],
  [['M', 'N', 'K'], ['P', 'R', 'T']],
];
/** Сторони трикутників, які добре видно на малюнку (не надто плескаті), у порядку [AB, BC, CA]. */
export const FORMY: Storony[] = [
  [4, 5, 6],
  [3, 4, 5],
  [5, 6, 7],
  [4, 6, 7],
  [5, 7, 8],
  [6, 7, 8],
  [5, 4, 7],
  [6, 5, 8],
];
export const tr = (l: Bukvy) => `△${l.join('')}`;
/** Сторона i — між вершинами i та i + 1; CA пишемо як AC. */
export const st = (l: Bukvy, i: number) => (i === 2 ? l[0] + l[2] : l[i] + l[i + 1]);

/** Два подібні трикутники з цілими сторонами: перший у u разів, другий у v разів більший за форму; k = v : u. */
export function para(r: Vypadok, max = 40) {
  for (;;) {
    const f = r.vybir(FORMY);
    const [u, v] = r.rizni(2, 1, 6);
    if (Math.max(u, v) > 3 * Math.min(u, v) || Math.max(...f) * Math.max(u, v) > max) continue;
    return { f, u, v, s1: f.map((x) => x * u) as Storony, s2: f.map((x) => x * v) as Storony };
  }
}

// ——— Малюнки ———

/** Трикутник за трьома сторонами: A — внизу ліворуч, B — угорі, C — внизу праворуч (y — донизу). */
export function zaStoronamy([ab, bc, ca]: Storony): P[] {
  const x = (ab * ab - bc * bc + ca * ca) / (2 * ca);
  return [[0, 0], [x, -Math.sqrt(Math.max(0, ab * ab - x * x))], [ca, 0]];
}

type Troie = (string | undefined)[];

export interface PodibniOpts {
  /** Сторони першого трикутника [AB, BC, CA] — задають його справжню форму. */
  storony: Storony;
  /** У скільки разів сторони другого трикутника довші за сторони першого (менше 1 — коротші). */
  k?: number;
  /** Сторони другого трикутника, якщо він НЕ подібний першому. */
  storony2?: Storony;
  /** У скільки разів трикутники можуть різнитися на малюнку (типово 1.9): за більшого k менший не вміщає підписів. */
  maksRizn?: number;
  litery1?: string[];
  /** Букви другого трикутника в порядку відповідних вершин. */
  litery2?: string[];
  /** Поворот (градуси) і віддзеркалення кожного трикутника. */
  povorot1?: number;
  povorot2?: number;
  dzerkalo2?: boolean;
  /** Скільки дуг у куті при вершинах A, B, C — однаково в обох трикутниках (рівні кути). */
  dugy?: number[];
  /** Позначити прямі кути квадратиком. */
  priami?: boolean;
  /** Підписи сторін [AB, BC, CA] і кутів [A, B, C] обох трикутників. */
  pidpysySt1?: Troie;
  pidpysySt2?: Troie;
  pidpysyKut1?: Troie;
  pidpysyKut2?: Troie;
}

const W = 340;
const H_MAX = 215;

export function podibniTrykutnyky(o: PodibniOpts) {
  const { litery1 = ['A', 'B', 'C'], litery2 = ['K', 'M', 'N'], dugy = [0, 0, 0] } = o;
  const st1 = o.storony;
  const naiB = Math.max(...st1);
  // Справжнє k, але на малюнку різниця не більша за `maksRizn`: інакше на меншому трикутнику не вміщаються підписи.
  const st2 = o.storony2 ?? (st1.map((x) => x * (o.k ?? 1)) as Storony);
  const vidn = Math.max(...st2) / naiB;
  const { maksRizn = 1.9 } = o;
  const vydymo = Math.min(maksRizn, Math.max(1 / maksRizn, vidn)) / vidn;
  const formy = [
    { t: pereminyty(zaStoronamy(st1), o.povorot1), st: st1, lit: litery1, pSt: o.pidpysySt1, pKut: o.pidpysyKut1, k: 1 },
    { t: pereminyty(zaStoronamy(st2.map((x) => x * vydymo) as Storony), o.povorot2, o.dzerkalo2), st: st2, lit: litery2, pSt: o.pidpysySt2, pKut: o.pidpysyKut2, k: 3 },
  ];

  const maliui = (s: number) =>
    formy.map(({ t, st, lit, pSt, pKut, k }) => {
      const v = t.map(([x, y]): P => [x * s, y * s]);
      const c = tsentr(v);
      const naimSt = Math.min(...st) * (s * Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1])) / st[0];
      const r = Math.min(20, naimSt * 0.32);
      let tilo = kontur(v, k);
      for (let i = 0; i < 3; i++) {
        const [a, b, z] = [v[i], v[(i + 1) % 3], v[(i + 2) % 3]];
        const [pr1, pr2, navproty] = [st[i], st[(i + 2) % 3], st[(i + 1) % 3]];
        const priamyiKut = Math.abs(pr1 ** 2 + pr2 ** 2 - navproty ** 2) < 1e-6 * navproty ** 2;
        if (o.priami && priamyiKut) tilo += priamyi(a, b, z);
        else if (dugy[i] || pKut?.[i]) tilo += duga(a, b, z, { n: dugy[i] || 1, k: dugy[i] ? 2 : 4, zalyvka: !!dugy[i], r, pidpys: pKut?.[i] });
        if (pSt?.[i]) tilo += pidpysStorony(a, b, pSt[i]!, c, pSt[i] === '?' ? 4 : undefined);
        tilo += litera(a, lit[i], c);
      }
      return { tilo, m: mezhi(tilo, v) };
    });

  // Найбільший масштаб, з яким обидва трикутники разом із підписами вміщаються поруч.
  const mizhNymy = 14;
  let s = 260 / naiB;
  let par = maliui(s);
  const shyryna = () => par.reduce((a, { m }) => a + m.x1 - m.x0, mizhNymy);
  const vysota = () => Math.max(...par.map(({ m }) => m.y1 - m.y0));
  while (shyryna() > W - 8 || vysota() > H_MAX - 8) {
    s *= 0.97;
    par = maliui(s);
  }
  const H = Math.ceil(vysota() + 8);
  const pole = (W - shyryna()) / 3; // вільне місце ділимо порівну: зліва, між трикутниками, справа
  let x = pole;
  let tilo = '';
  for (const { tilo: odyn, m } of par) {
    tilo += posunuty(odyn, x - m.x0, 4 + (H - 8 - (m.y1 - m.y0)) - m.y0); // обидва стоять на одній лінії
    x += m.x1 - m.x0 + pole + mizhNymy;
  }

  const nazva = (lit: string[], i: number) => `${lit[i]}${lit[(i + 1) % 3]}`;
  const vidomi = formy.flatMap(({ lit, pSt, pKut }) => [
    ...[0, 1, 2].filter((i) => pSt?.[i] && pSt[i] !== '?').map((i) => `${nazva(lit, i)} = ${pSt![i]}`),
    ...[0, 1, 2].filter((i) => pKut?.[i] && pKut[i] !== '?').map((i) => `кут ${lit[i]} = ${pKut![i]}`),
  ]);
  const pryamyi = (i: number) => o.priami && !o.storony2 && Math.abs(st1[i] ** 2 + st1[(i + 2) % 3] ** 2 - st1[(i + 1) % 3] ** 2) < 1e-6 * naiB ** 2;
  const rivni = [0, 1, 2]
    .filter((i) => dugy[i] || pryamyi(i))
    .map((i) => (pryamyi(i) ? `кути ${litery1[i]} і ${litery2[i]} прямі` : `кут ${litery1[i]} = кут ${litery2[i]}`));
  const opys =
    `Трикутники ${litery1.join('')} і ${litery2.join('')}` +
    (rivni.length ? `. Позначено: ${rivni.join(', ')}` : '') +
    (vidomi.length ? `. Відомо: ${vidomi.join(', ')}` : '');
  return svg(W, H, opys, tilo);
}

export interface SpilnyiKutOpts {
  /** Довжини AB, AC і BC: точку D ставимо так, щоб ∠ACD = ∠B, тобто AD = AC² : AB. */
  ab: number;
  ac: number;
  bc: number;
  /** Підписи: AD, AC, AB (розмірною лінією), CD, BC; '?' — шукане. */
  pidpysy?: Partial<Record<'AD' | 'AC' | 'AB' | 'CD' | 'BC', string>>;
  /** Букви: [A, B, C, D]. */
  litery?: [string, string, string, string];
}

/** Трикутник ABC (AB — знизу), відрізок CD, дуги рівних кутів ACD і B; менший трикутник ACD зафарбовано. */
export function spilnyiKut(o: SpilnyiKutOpts) {
  const [lA, lB, lC, lD] = o.litery ?? ['A', 'B', 'C', 'D'];
  const p = o.pidpysy ?? {};
  const [a, v, b] = zaStoronamy([o.ac, o.bc, o.ab]); // A — ліворуч, C — угорі, B — праворуч
  const s = Math.min(262 / o.ab, 160 / -v[1]);
  const [A, C, B] = [a, v, b].map(([x, y]): P => [x * s, y * s]);
  const D: P = [((o.ac * o.ac) / o.ab) * s, 0];
  const c = tsentr([A, B, C]);
  const pidpys = (q: P, w: P, t?: string) => (t ? pidpysStorony(q, w, t, c, t === '?' ? 4 : undefined) : '');
  let tilo = kontur([A, B, C], 1) + kontur([A, C, D], 3) + vidrizok(C, D, { k: 3, tovshch: 2.5 });
  tilo += duga(C, A, D, { n: 1, k: 2, r: 28 }) + duga(B, D, C, { n: 1, k: 2, r: 28 });
  tilo += pidpys(A, C, p.AC) + pidpys(C, B, p.BC) + pidpys(A, D, p.AD);
  if (p.CD) {
    const m: P = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2];
    tilo += napys([m[0] + 8 + p.CD.length * 4, m[1] + 14], p.CD, { k: p.CD === '?' ? 4 : undefined });
  }
  if (p.AB) {
    const [y, k] = [p.AD ? 36 : 32, p.AB === '?' ? 4 : 0];
    tilo += vidrizok([A[0], y], [B[0], y], { k, tovshch: 1.6 }) + vidrizok([A[0], y - 5], [A[0], y + 5], { k, tovshch: 1.6 }) + vidrizok([B[0], y - 5], [B[0], y + 5], { k, tovshch: 1.6 });
    tilo += napys([(A[0] + B[0]) / 2, y + 14], p.AB, { k: p.AB === '?' ? 4 : undefined });
  }
  tilo += tochka(D) + napys([D[0], 15], lD, { k: 0, rozmir: 15, kursyv: true }) + litera(A, lA, c) + litera(B, lB, c) + litera(C, lC, c);
  const nazvy = { AD: lA + lD, AC: lA + lC, AB: lA + lB, CD: lC + lD, BC: lB + lC };
  const vidomi = (Object.keys(nazvy) as (keyof typeof nazvy)[]).filter((x) => p[x] && p[x] !== '?').map((x) => `${nazvy[x]} = ${p[x]}`);
  return svgZaVmistom(
    `Трикутник ${lA}${lB}${lC}, точка ${lD} лежить на стороні ${lA}${lB}; кут ${lA}${lC}${lD} дорівнює куту ${lB}${vidomi.length ? `; ${vidomi.join(', ')}` : ''}`,
    tilo,
    [A, B, C],
  );
}
