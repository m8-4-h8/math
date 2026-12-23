// Властивість медіан трикутника (8 клас): медіани AM, BN, CK перетинаються в точці O, AO : OM = BO : ON = CO : OK = 2 : 1.
//   mediany   — трикутник з однією, двома чи трьома медіанами; підписи відрізків ('?' — шукане), середня лінія MN,
//               зафарбований трикутник (AOB, MON), частини медіан двома кольорами;
//   dokaz     — доведення: D і T — середини AO і BO, DTMN — паралелограм, кожну медіану поділено на три рівні частини;
//   rivnovaha — картонний трикутник лежить на кінчику олівця, який підпирає його в точці перетину медіан.
// Сторона AB — унизу, C — угорі. Повертає SVG-рядок: його вставляють і компонент MedianyTrykutnyka, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Ramka, bukvaBilia, bukvaBiliaZ, bukvaNazovni, ramka, rozstavyty } from './pidpysy.ts';
import { type P, kontur, napys, priamyi, rysky, seredyna, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
export type VershynaMediany = 'A' | 'B' | 'C';
/** Точки малюнка: вершини, середини сторін BC, AC, AB, точка перетину медіан, середини AO і BO. */
export type TochkaMedian = VershynaMediany | 'M' | 'N' | 'K' | 'O' | 'D' | 'T';
/** Основа медіани з кожної вершини. */
export const OSNOVA: Record<VershynaMediany, 'M' | 'N' | 'K'> = { A: 'M', B: 'N', C: 'K' };

export interface MedianyOpts {
  /** Вершини A, B, C (y — донизу, довільний масштаб). */
  t?: [P, P, P];
  /** З яких вершин провести медіани. Типово — з усіх трьох. */
  mediany?: VershynaMediany[];
  /** Рисочки на рівних половинах сторін (типово є). */
  rysky?: boolean;
  /** Частини медіан різними кольорами: від вершини до O — помаранчева, від O до сторони — зелена. */
  kolory?: boolean;
  /** Підписи відрізків: ключ — дві букви кінців (AO, OM, BO, AB, MN…); '?' — шукане. */
  pidpysy?: Record<string, string>;
  /** Середня лінія MN. */
  serednia?: boolean;
  /** Зафарбувати трикутник: 'AOB', 'MON'. */
  zalyty?: string;
  /** Прямий кут: вершина і дві точки на його сторонах, наприклад 'CAB'. */
  priamyi?: string;
  /** Інші букви замість A, B, C, M, N, K, O. */
  litery?: Partial<Record<TochkaMedian, string>>;
  /** Найбільша ширина й висота трикутника. */
  shyryna?: number;
  vysota?: number;
}

const TYPOVYI: [P, P, P] = [[0, 0], [10, 0], [3.3, -7.4]];

/** Трикутник за двома медіанами AM = am, BN = bn і стороною AB = ab: точка O — на 2/3 кожної медіани. */
export function zaMedianamy(am: number, bn: number, ab: number): [P, P, P] {
  const [ao, bo] = [(2 * am) / 3, (2 * bn) / 3];
  if (ao + bo <= ab || Math.abs(ao - bo) >= ab) throw new Error(`zaMedianamy: трикутника з медіанами ${am}, ${bn} і стороною ${ab} немає`);
  const x = (ao * ao - bo * bo + ab * ab) / (2 * ab);
  const y = -Math.sqrt(ao * ao - x * x);
  return [[0, 0], [ab, 0], [3 * x - ab, 3 * y]];
}

/** Усі точки малюнка за вершинами, у пікселях. */
function tochky(t: [P, P, P], W: number, H: number) {
  const [xs, ys] = [t.map((q) => q[0]), t.map((q) => q[1])];
  const s = Math.min(W / (Math.max(...xs) - Math.min(...xs)), H / (Math.max(...ys) - Math.min(...ys)));
  const [A, B, C] = t.map(([x, y]): P => [x * s, y * s]);
  const O = tsentr([A, B, C]);
  return { A, B, C, O, M: seredyna(B, C), N: seredyna(A, C), K: seredyna(A, B), D: seredyna(A, O), T: seredyna(B, O) } satisfies Record<TochkaMedian, P>;
}
const mnohokutnyk = (t: P[], k: number, op = 0.22) =>
  `<path d="${t.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')} Z" fill="var(--ill-${k})" fill-opacity="${op}" stroke="none"/>`;

function namaliuvaty(o: MedianyOpts) {
  const z = o.mediany ?? ['A', 'B', 'C'];
  const q = tochky(o.t ?? TYPOVYI, o.shyryna ?? 250, o.vysota ?? 175);
  const l = (x: TochkaMedian) => o.litery?.[x] ?? x;
  const p = o.pidpysy ?? {};
  const centr = q.O;
  let t = kontur([q.A, q.B, q.C], 1);
  if (o.zalyty) t += mnohokutnyk([...o.zalyty].map((x) => q[x as TochkaMedian]), 3);
  const STORONY: Record<VershynaMediany, [VershynaMediany, VershynaMediany]> = { A: ['B', 'C'], B: ['A', 'C'], C: ['A', 'B'] };
  // Рівні половини сторін: на кожній стороні своя кількість рисочок.
  if (o.rysky !== false)
    z.forEach((v, i) => {
      const [x, y] = STORONY[v];
      t += rysky(q[x], q[OSNOVA[v]], i + 1) + rysky(q[OSNOVA[v]], q[y], i + 1);
    });
  const linii: [P, P][] = [[q.A, q.B], [q.B, q.C], [q.A, q.C]];
  if (o.serednia) {
    t += vidrizok(q.M, q.N, { k: 3, tovshch: 3 });
    linii.push([q.M, q.N]);
  }
  for (const v of z) {
    const osn = q[OSNOVA[v]];
    linii.push([q[v], osn]);
    if (o.kolory) t += vidrizok(q[v], q.O, { k: 2, tovshch: 3.5 }) + vidrizok(q.O, osn, { k: 3, tovshch: 3.5 });
    else t += vidrizok(q[v], osn, { k: 2, tovshch: 2.5 });
  }
  if (o.priamyi) {
    const [v, a, b] = [...o.priamyi].map((x) => q[x as TochkaMedian]);
    t += priamyi(v, a, b);
  }
  // Спершу букви: вершини й середини сторін — назовні, точка перетину — у найвільнішому місці.
  const zainiati: Ramka[] = [];
  if (o.rysky !== false)
    for (const v of z)
      for (const x of STORONY[v]) {
        const [mx, my] = seredyna(q[x], q[OSNOVA[v]]);
        zainiati.push({ x: mx, y: my, w: 8, h: 8 });
      }
  let bukvyDobre = true;
  const nazovni = (x: TochkaMedian) => {
    const b = bukvaNazovni(q[x], centr, l(x), linii, zainiati);
    t += b.s;
    bukvyDobre &&= b.dobre;
  };
  for (const v of ['A', 'B', 'C'] as const) nazovni(v);
  for (const v of z) {
    nazovni(OSNOVA[v]);
    t += tochka(q[OSNOVA[v]]);
  }
  if (z.length > 1 || o.pidpysy?.[`${z[0]}O`] || o.pidpysy?.[`O${OSNOVA[z[0]]}`]) {
    const b = bukvaBiliaZ(q.O, l('O'), linii, zainiati);
    t += tochka(q.O) + b.s;
    bukvyDobre &&= b.dobre;
  }
  const pid = Object.entries(p).map(([k, txt]) => {
    const [a, b] = [...k] as TochkaMedian[];
    const naStoroni = 'ABC'.includes(a) && 'ABC'.includes(b);
    return { a: q[a], b: q[b], t: txt, vid: centr, dali: naStoroni && o.rysky !== false ? 4 : 0, obydva: !naStoroni };
  });
  const r = rozstavyty(pid, linii, zainiati);
  t += r.s;
  const nazva = (k: string) => [...k].map((x) => l(x as TochkaMedian)).join('');
  const vidomi = Object.entries(p).filter(([, v]) => v !== '?').map(([k, v]) => `${nazva(k)} = ${v}`);
  const opys =
    `Трикутник ${nazva('ABC')}, проведено ${z.length > 1 ? 'медіани' : 'медіану'} ${z.map((v) => nazva(v + OSNOVA[v])).join(', ')}` +
    (z.length > 1 ? `, вони перетинаються в точці ${l('O')}` : '') +
    (o.serednia ? `; ${nazva('MN')} — середня лінія` : '') +
    (o.priamyi ? `; кут при вершині ${l(o.priamyi[0] as TochkaMedian)} прямий` : '') +
    (o.zalyty ? `; зафарбовано трикутник ${nazva(o.zalyty)}` : '') +
    (vidomi.length ? `; ${vidomi.join(', ')}` : '');
  return { svg: svgZaVmistom(opys, t, [q.A, q.B, q.C]), dobre: r.dobre && bukvyDobre };
}

/** Трикутник з медіанами. */
export const mediany = (o: MedianyOpts = {}) => namaliuvaty(o).svg;
/** Чи всі підписи вміщаються, не лягаючи на лінії. */
export const medianyZruchni = (o: MedianyOpts) => namaliuvaty(o).dobre;

/** Доведення: середини D і T відрізків AO і BO утворюють із M і N паралелограм. */
export function dokazMedian() {
  const q = tochky([[0, 0], [10, 0], [2.7, -8.2]], 280, 230);
  let t = kontur([q.A, q.B, q.C], 1);
  t += mnohokutnyk([q.D, q.T, q.M, q.N], 3, 0.25);
  t += vidrizok(q.A, q.M, { k: 2, tovshch: 2.5 }) + vidrizok(q.B, q.N, { k: 2, tovshch: 2.5 });
  t += vidrizok(q.D, q.N, { k: 3, tovshch: 1.8, shtrykh: true }) + vidrizok(q.T, q.M, { k: 3, tovshch: 1.8, shtrykh: true });
  t += vidrizok(q.D, q.T, { k: 3, tovshch: 4 }) + vidrizok(q.N, q.M, { k: 3, tovshch: 4 });
  for (const [a, b] of [[q.A, q.D], [q.D, q.O], [q.O, q.M]] as [P, P][]) t += rysky(a, b, 1);
  for (const [a, b] of [[q.B, q.T], [q.T, q.O], [q.O, q.N]] as [P, P][]) t += rysky(a, b, 2);
  const linii: [P, P][] = [[q.A, q.B], [q.B, q.C], [q.A, q.C], [q.A, q.M], [q.B, q.N], [q.D, q.T], [q.N, q.M], [q.D, q.N], [q.T, q.M]];
  const zainiati: Ramka[] = [];
  for (const [x, vid] of [['A', q.O], ['B', q.O], ['C', q.O], ['M', q.O], ['N', q.O]] as ['A', P][]) {
    const d = Math.hypot(q[x][0] - vid[0], q[x][1] - vid[1]);
    const m: P = [q[x][0] + ((q[x][0] - vid[0]) / d) * 14, q[x][1] + ((q[x][1] - vid[1]) / d) * 14];
    zainiati.push(ramka(m, x, 15));
    t += napys(m, x, { k: 0, rozmir: 15, kursyv: true });
  }
  for (const x of ['O', 'D', 'T'] as const) t += tochka(q[x]) + bukvaBilia(q[x], x, linii, zainiati);
  t += tochka(q.M) + tochka(q.N);
  const opys =
    'Трикутник ABC, медіани AM і BN перетинаються в точці O. D — середина AO, T — середина BO. Відрізки DT і NM паралельні стороні AB ' +
    'і рівні, чотирикутник DTMN — паралелограм. Точки D і O ділять медіану AM на три рівні частини, точки T і O — медіану BN';
  return svgZaVmistom(opys, t, [q.A, q.B, q.C]);
}

/** Картонний трикутник на кінчику олівця: вид трохи згори, олівець підпирає точку перетину медіан. */
export function rivnovaha() {
  const polozhyty = ([x, y]: P): P => [x - 0.18 * y, 0.5 * y];
  const [A, B, C] = ([[0, 0], [260, 0], [70, -200]] as P[]).map(polozhyty);
  const O = tsentr([A, B, C]);
  const [M, N, K] = [seredyna(B, C), seredyna(A, C), seredyna(A, B)];
  const d = (t: P[]) => `${t.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')} Z`;
  const [x, y] = O;
  const dno = y + 128;
  // Олівець: стрижень, дерев'яний конус, корпус із двома гранями.
  let t =
    `<path d="M ${f(x)} ${f(y)} L ${f(x - 8)} ${f(y + 26)} L ${f(x + 8)} ${f(y + 26)} Z" fill="var(--ill-2)" fill-opacity="0.35" stroke="var(--ill-2)" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<rect x="${f(x - 8)}" y="${f(y + 26)}" width="16" height="${f(dno - y - 26)}" fill="var(--ill-2)" fill-opacity="0.6" stroke="var(--ill-2)" stroke-width="1.8"/>` +
    vidrizok([x, y + 28], [x, dno - 1], { k: 2, tovshch: 1.6 });
  // Картон: нижній край (товщина) і верхня грань.
  t += `<path d="${d([A, B, [B[0], B[1] + 5], [A[0], A[1] + 5]])}" fill="var(--ill-1)" fill-opacity="0.55" stroke="var(--ill-1)" stroke-width="1.8" stroke-linejoin="round"/>`;
  t += `<path d="${d([A, B, C])}" fill="var(--ill-paper)" fill-opacity="0.86" stroke="none"/><path d="${d([A, B, C])}" fill="var(--ill-1)" fill-opacity="0.16" stroke="var(--ill-1)" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const [v, w] of [[A, M], [B, N], [C, K]] as [P, P][]) t += vidrizok(v, w, { k: 3, tovshch: 2, shtrykh: true });
  t += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="var(--ill-4)" stroke="var(--ill-paper)" stroke-width="1.5"/>`;
  return svgZaVmistom('Картонний трикутник лежить на кінчику олівця. Олівець підпирає його в точці, де перетинаються три медіани', t, [A, B, C, [x - 10, dno], [x + 10, dno]]);
}
