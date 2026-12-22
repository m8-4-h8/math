// Малюнки до подібності трикутників (8 клас): два трикутники зі справжніми пропорціями сторін — другий у k разів більший
// чи менший, може бути повернутий або перевернутий. Рівні кути — однакова кількість дуг, відповідні вершини — в одному
// порядку букв. Можна намалювати й НЕ подібний трикутник (`storony2`) — для типової помилки «додали однаково».
// Повертає SVG-рядок: його вставляють і компонент PodibniTrykutnyky, і тренажери (поле `malunok`).
// Невідоме підписуємо «?», тож малюнок не видає відповідь.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, duga, kontur, litera, mezhi, pereminyty, pidpysStorony, posunuty, priamyi, svg, tsentr } from './trykutnyky.ts';

/** Сторони трикутника ABC: [AB, BC, CA]. */
export type Storony = [number, number, number];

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
