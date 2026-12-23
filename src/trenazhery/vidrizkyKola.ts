// Відрізки хорд, січних і дотичної (8 клас): малюнки у справжніх пропорціях.
//   khordy        — хорди AB і CD перетинаються в точці M: AM · MB = CM · MD;
//   sichni        — дві січні з точки M поза колом: MA · MB = MC · MD (A і C — ближчі до M точки);
//   dotychna      — дотична MC і січна MAB: MC² = MA · MB;
//   ulamok        — уламок круглої тарілки: хорда, її середина й висота дуги, решта кола — пунктиром.
// Довжини задають форму: коло рахуємо як описане навколо трьох точок, четверта потрапляє на нього сама, бо добутки рівні.
// Підписи — на відрізках, цілу хорду чи січну підписуємо розмірною лінією; '?' — шукане, тож відповідь не видно.
// Повертає SVG-рядок: його вставляють і компонент VidrizkyKola, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Ramka, ramka, rozstavyty } from './pidpysy.ts';
import { type P, duga, litera, napys, pidpysStorony, priamyi, rysky, svgZaVmistom, tochka, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const rad = (g: number) => (g * Math.PI) / 180;
const vid0 = (d: number, g: number): P => [d * Math.cos(rad(g)), -d * Math.sin(rad(g))];
const riz = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const dovzh = (a: P) => Math.hypot(a[0], a[1]);

/** Центр і радіус кола через три точки. */
export function koloCherez([ax, ay]: P, [bx, by]: P, [cx, cy]: P): { O: P; R: number } {
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const [a2, b2, c2] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy];
  const O: P = [(a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d, (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d];
  return { O, R: Math.hypot(ax - O[0], ay - O[1]) };
}

const koloSvg = (O: P, R: number, zalyvka = 0.06) =>
  `<circle cx="${f(O[0])}" cy="${f(O[1])}" r="${f(R)}" fill="var(--ill-1)" fill-opacity="${zalyvka}" stroke="var(--ill-1)" stroke-width="2.5"/>`;
const mezhiKola = (O: P, R: number): P[] => [[O[0] - R, O[1] - R], [O[0] + R, O[1] + R]];

/** Де піде розмірна лінія відрізка ab, посунута на `vidstup` від точки `vid`. */
function liniiaRozmiru(a: P, b: P, vid: P, vidstup: number): [P, P] {
  const l = dovzh(riz(b, a)) || 1;
  let n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  if ((vid[0] - a[0]) * n[0] + (vid[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
  return [[a[0] + n[0] * vidstup, a[1] + n[1] * vidstup], [b[0] + n[0] * vidstup, b[1] + n[1] * vidstup]];
}

/**
 * Розмірна лінія вздовж відрізка ab, посунута на `vidstup` від точки `vid`; `tochky` — її кінці (для рамки малюнка).
 * Підпис — посередині між a і `pidpysDo`.
 */
function rozmirna(a: P, b: P, t: string, vid: P, vidstup: number, tochky: P[], pidpysDo: P = b) {
  const l = dovzh(riz(b, a)) || 1;
  const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  let n: P = [-uy, ux];
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if ((m[0] - vid[0]) * n[0] + (m[1] - vid[1]) * n[1] < 0) n = [uy, -ux];
  const p = (q: P, d: number): P => [q[0] + n[0] * d, q[1] + n[1] * d];
  const k = t === '?' ? 4 : 0;
  tochky.push(p(a, vidstup + 6), p(b, vidstup + 6));
  return (
    vidrizok(p(a, vidstup), p(b, vidstup), { k, tovshch: 1.6 }) +
    vidrizok(p(a, vidstup - 5), p(a, vidstup + 5), { k, tovshch: 1.6 }) +
    vidrizok(p(b, vidstup - 5), p(b, vidstup + 5), { k, tovshch: 1.6 }) +
    pidpysStorony(p(a, vidstup), p(pidpysDo, vidstup), t, vid, t === '?' ? 4 : undefined, -2)
  );
}

const vidomi = (el: [string, string | undefined][]) => {
  const v = el.filter(([, t]) => t && t !== '?').map(([n, t]) => `${n} = ${t}`);
  const s = el.filter(([, t]) => t === '?').map(([n]) => n);
  return (v.length ? `; ${v.join(', ')}` : '') + (s.length ? `; треба знайти ${s.join(', ')}` : '');
};

type Pidpysy<K extends string> = Partial<Record<K, string>>;

export interface KhordyOpts {
  /** Частини хорд: AM, MB, CM (MD рахуємо з рівності добутків). */
  am: number;
  mb: number;
  cm: number;
  /** Кут між хордами AMC у градусах, не більший за 90. */
  kut?: number;
  /** Повернути малюнок (градуси). */
  povorot?: number;
  pidpysy?: Pidpysy<'AM' | 'MB' | 'CM' | 'MD'>;
  /** Букви A, B, C, D, M. */
  litery?: [string, string, string, string, string];
  /** Показати подібні трикутники AMC і DMB з дугами рівних кутів. */
  trykutnyky?: boolean;
  /** Радіус кола на малюнку. */
  r?: number;
}

/** Малюнок двох хорд. */
export const khordy = (o: KhordyOpts) => khordyZPidpysamy(o).svg;
/** Чи вмістилися всі підписи: генератор перебирає числа й положення, доки малюнок не буде зручним. */
export const khordyZruchni = (o: KhordyOpts) => khordyZPidpysamy(o).dobre;

function khordyZPidpysamy(o: KhordyOpts) {
  const { am, mb, cm, kut = 68, povorot = 0, r = 96 } = o;
  const md = (am * mb) / cm;
  const [lA, lB, lC, lD, lM] = o.litery ?? ['A', 'B', 'C', 'D', 'M'];
  const p = o.pidpysy ?? {};
  const [g1, g2] = [180 + povorot, 180 - kut + povorot];
  const tochky0: P[] = [vid0(am, g1), vid0(mb, g1 + 180), vid0(cm, g2), vid0(md, g2 + 180)];
  const { O: O0, R } = koloCherez(tochky0[0], tochky0[1], tochky0[2]);
  const s = r / R;
  const [A, B, C, D] = tochky0.map(([x, y]) => [x * s, y * s] as P);
  const M: P = [0, 0];
  const O: P = [O0[0] * s, O0[1] * s];
  let t = koloSvg(O, r);
  if (o.trykutnyky) {
    const zal = (a: P, b: P, c: P, k: number) =>
      `<path d="M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])} L ${f(c[0])} ${f(c[1])} Z" fill="var(--ill-${k})" fill-opacity="0.16"/>`;
    t += zal(A, M, C, 2) + zal(D, M, B, 3);
    t += duga(A, M, C, { n: 1, k: 4, r: 24 }) + duga(D, M, B, { n: 1, k: 4, r: 24 });
    t += duga(C, M, A, { n: 2, k: 1, r: 26 }) + duga(B, M, D, { n: 2, k: 1, r: 26 });
    t += vidrizok(A, C, { k: 2, shtrykh: true }) + vidrizok(B, D, { k: 3, shtrykh: true });
  }
  t += vidrizok(A, B, { k: 2 }) + vidrizok(C, D, { k: 3 });
  for (const [q, l] of [[A, lA], [B, lB], [C, lC], [D, lD]] as [P, string][]) t += tochka(q) + litera(q, l, O);
  // Буква M — у гострому куті DMB, а якщо там зафарбований трикутник — у тупому AMD.
  const mL = o.trykutnyky ? vid0(17, (g1 + g2 + 180) / 2) : vid0(21, (g1 + g2) / 2 + 180);
  t += tochka(M) + napys(mL, lM, { k: 0, rozmir: 15, kursyv: true });
  // Підписи — передусім у тупих кутах між хордами: там більше місця. Частини відкладаємо від M назовні.
  const pidpysani = rozstavyty(
    [{ a: M, b: A, t: p.AM, vid: C }, { a: M, b: C, t: p.CM, vid: A }, { a: M, b: B, t: p.MB, vid: D }, { a: M, b: D, t: p.MD, vid: B }],
    [[A, B], [C, D]], [ramka(mL, lM, 15)], { O, R: r },
  );
  t += pidpysani.s;
  const opys =
    `Хорди ${lA}${lB} і ${lC}${lD} кола перетинаються в точці ${lM}` +
    (o.trykutnyky ? `; у трикутниках ${lA}${lM}${lC} і ${lD}${lM}${lB} рівні кути ${lA} і ${lD}, ${lC} і ${lB} позначено однаковими дугами` : '') +
    vidomi([[lA + lM, p.AM], [lM + lB, p.MB], [lC + lM, p.CM], [lM + lD, p.MD]]);
  return { svg: svgZaVmistom(opys, t, mezhiKola(O, r)), dobre: pidpysani.dobre };
}

export interface SichniOpts {
  /** Перша січна: зовнішня частина MA і вся січна MB. */
  ma: number;
  mb: number;
  /** Друга січна: зовнішня частина MC (MD рахуємо). Без неї — дотична MC, MC² = MA · MB. */
  mc?: number;
  /** Кут між прямими в точці M, градуси: типово 34, для дотичної — 38. */
  kut?: number;
  /** MB і MD — цілі січні, розмірними лініями; AB і CD — хорди всередині кола. */
  pidpysy?: Pidpysy<'MA' | 'AB' | 'MB' | 'MC' | 'CD' | 'MD'>;
  /** Букви A, B, C, D, M. */
  litery?: [string, string, string, string, string];
  /** Показати подібні трикутники з дугами рівних кутів. */
  trykutnyky?: boolean;
  /** Точку M поставити праворуч. */
  dzerkalo?: boolean;
  /** Ширина малюнка від M до найдальшої точки кола. */
  shyryna?: number;
}

/** Дві січні з точки M; без `mc` — дотична й січна. */
export const sichni = (o: SichniOpts) => sichniZPidpysamy(o).svg;
/** Чи вмістилися всі підписи (див. khordyZruchni). */
export const sichniZruchni = (o: SichniOpts) => sichniZPidpysamy(o).dobre;

function sichniZPidpysamy(o: SichniOpts) {
  const { ma, mb, shyryna = 268 } = o;
  const [lA, lB, lC, lD, lM] = o.litery ?? ['A', 'B', 'C', 'D', 'M'];
  const p = o.pidpysy ?? {};
  const dot = o.mc === undefined;
  const mc = o.mc ?? Math.sqrt(ma * mb);
  const md = dot ? mc : (ma * mb) / mc;
  // Кут між прямими: коло має бути не надто великим і не надто малим порівняно з січними.
  const kutM = o.kut ?? (dot ? 38 : 34);
  const [g1, g2] = [-kutM / 2, kutM / 2]; // AB — нижня пряма, CD чи дотична — верхня
  let tochky0: P[] = [vid0(ma, g1), vid0(mb, g1), vid0(mc, g2), vid0(md, g2)];
  let kolo0: { O: P; R: number };
  if (dot) {
    // Центр — на перпендикулярі до дотичної в C, однаково віддалений від A і C.
    const C = tochky0[2];
    const n: P = [Math.sin(rad(g2)), Math.cos(rad(g2))]; // від дотичної вниз, до січної
    const [ax, ay] = riz(tochky0[0], C);
    const R = (ax * ax + ay * ay) / (2 * (ax * n[0] + ay * n[1]));
    kolo0 = { O: [C[0] + n[0] * R, C[1] + n[1] * R], R };
  } else kolo0 = koloCherez(tochky0[0], tochky0[1], tochky0[2]);
  // Повертаємо так, щоб центр був праворуч на рівні M, і масштабуємо за шириною.
  const pov = -Math.atan2(kolo0.O[1], kolo0.O[0]);
  const daleko = Math.hypot(...kolo0.O) + kolo0.R;
  const s = shyryna / daleko;
  const zn = o.dzerkalo ? -1 : 1;
  const pered = ([x, y]: P): P => [zn * s * (x * Math.cos(pov) - y * Math.sin(pov)), s * (x * Math.sin(pov) + y * Math.cos(pov))];
  tochky0 = tochky0.map(pered);
  const [A, B, C, D] = tochky0;
  const M: P = [0, 0];
  const O = pered(kolo0.O);
  const r = kolo0.R * s;
  let t = koloSvg(O, r);
  if (o.trykutnyky) {
    const zal = (a: P, b: P, c: P, k: number) =>
      `<path d="M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])} L ${f(c[0])} ${f(c[1])} Z" fill="var(--ill-${k})" fill-opacity="0.14"/>`;
    if (dot) {
      t += zal(M, C, A, 2) + zal(M, B, C, 3);
      t += duga(C, M, A, { n: 1, k: 4, r: 26 }) + duga(B, M, C, { n: 1, k: 4, r: 30 });
      t += vidrizok(C, A, { k: 2, shtrykh: true }) + vidrizok(C, B, { k: 3, shtrykh: true });
    } else {
      t += zal(M, A, D, 2) + zal(M, C, B, 3);
      t += duga(D, M, A, { n: 1, k: 4, r: 34 }) + duga(B, M, C, { n: 1, k: 4, r: 34 });
      t += vidrizok(A, D, { k: 2, shtrykh: true }) + vidrizok(C, B, { k: 3, shtrykh: true });
    }
  }
  // Прямі трохи виходять за коло.
  const dali = (a: P, d: number): P => {
    const l = dovzh(a) || 1;
    return [a[0] + (a[0] / l) * d, a[1] + (a[1] / l) * d];
  };
  t += vidrizok(M, dali(B, 16), { k: 2 }) + vidrizok(M, dali(dot ? C : D, dot ? 40 : 16), { k: 3 });
  const kintsi: P[] = [];
  if (p.MB) t += rozmirna(M, B, p.MB, C, p.MA ? 36 : 22, kintsi);
  if (p.MD && !dot) t += rozmirna(M, D, p.MD, A, p.MC ? 36 : 22, kintsi);
  t += tochka(M) + napys([-13 * zn, 0], lM, { k: 0, rozmir: 15, kursyv: true });
  // Букви точок перетину — поза колом, із зовнішнього боку своєї прямої.
  const zainiati: Ramka[] = [];
  const bukva = (q: P, l: string, insha: P) => {
    const d = dovzh(q) || 1;
    let n: P = [-q[1] / d, q[0] / d];
    if ((insha[0] - q[0]) * n[0] + (insha[1] - q[1]) * n[1] > 0) n = [-n[0], -n[1]];
    const v: P = [(q[0] - O[0]) / r + n[0], (q[1] - O[1]) / r + n[1]];
    const l1 = dovzh(v) || 1;
    const mistse: P = [q[0] + (v[0] / l1) * 15, q[1] + (v[1] / l1) * 15];
    zainiati.push(ramka(mistse, l, 15));
    return tochka(q) + napys(mistse, l, { k: 0, rozmir: 15, kursyv: true });
  };
  t += bukva(A, lA, C) + bukva(B, lB, C) + bukva(C, lC, A) + (dot ? '' : bukva(D, lD, A));
  // Зовнішні частини підписуємо зовні, хорди AB і CD — з внутрішнього боку, щоб підпис не ліг на коло.
  const navproty = (a: P, b: P, vid: P): P => [a[0] + b[0] - vid[0], a[1] + b[1] - vid[1]];
  const rozmirni = [p.MB && ([M, B, C] as P[]), p.MD && !dot && ([M, D, A] as P[])].filter(Boolean) as P[][];
  const pidpysani = rozstavyty(
    [
      { a: M, b: A, t: p.MA, vid: C },
      { a: M, b: C, t: p.MC, vid: A },
      { a: A, b: B, t: p.AB, vid: navproty(A, B, C) },
      ...(dot ? [] : [{ a: C, b: D, t: p.CD, vid: navproty(C, D, A) }]),
    ],
    [[M, dali(B, 16)], [M, dali(dot ? C : D, dot ? 40 : 16)], ...rozmirni.map((x) => liniiaRozmiru(x[0], x[1], x[2], (x[1] === B ? p.MA : p.MC) ? 36 : 22))],
    zainiati, { O, R: r },
  );
  t += pidpysani.s;
  const opys =
    (dot
      ? `З точки ${lM} поза колом проведено дотичну ${lM}${lC} (${lC} — точка дотику) і січну, що перетинає коло в точках ${lA} і ${lB}`
      : `З точки ${lM} поза колом проведено дві січні: перша перетинає коло в точках ${lA} і ${lB}, друга — в точках ${lC} і ${lD}`) +
    vidomi([[lM + lA, p.MA], [lA + lB, p.AB], [lM + lB, p.MB], [lM + lC, p.MC], ...(dot ? [] : ([[lC + lD, p.CD], [lM + lD, p.MD]] as [string, string | undefined][]))]);
  return { svg: svgZaVmistom(opys, t, [...mezhiKola(O, r), M, dali(B, 16), dali(dot ? C : D, dot ? 40 : 16), ...kintsi]), dobre: pidpysani.dobre };
}

export interface UlamokOpts {
  /** Половина хорди й висота дуги над нею. */
  pivkhorda: number;
  vysota: number;
  /** AM і MB — половини хорди, CM — висота дуги, MD — решта діаметра, AB — уся хорда. */
  pidpysy?: Pidpysy<'AM' | 'MB' | 'AB' | 'CM' | 'MD'>;
  /** Показати решту кола й діаметр пунктиром. */
  kolo?: boolean;
  /** Радіус кола на малюнку. */
  r?: number;
  /** Арка: без нерівного зламу, хорда — горизонтальна основа. */
  arka?: boolean;
}

/** Уламок тарілки (або арка): хорда AB, її середина M, висота дуги CM; решта кола — пунктиром. */
export function ulamok(o: UlamokOpts) {
  const { pivkhorda: a, vysota: h, r = 92 } = o;
  const p = o.pidpysy ?? {};
  const R = (a * a + h * h) / (2 * h);
  const s = r / R;
  const [x, y] = [a * s, h * s];
  const O: P = [0, r];
  const [A, B, C, M, D]: P[] = [[-x, y], [x, y], [0, 0], [0, y], [0, 2 * r]];
  const velyka = h > R ? 1 : 0;
  let t = '';
  if (o.kolo !== false) t += `<circle cx="0" cy="${f(O[1])}" r="${f(r)}" fill="none" stroke="var(--ill-muted)" stroke-width="1.8" stroke-dasharray="6 5"/>`;
  // Злам — ламана нижче хорди: між ними вміщаються підписи.
  const zlam: P[] = o.arka ? [] : [[0.86, 17], [0.6, 33], [0.3, 27], [-0.1, 36], [-0.52, 28], [-0.85, 19]].map(([k, dy]) => [k * x, y + dy]);
  t +=
    `<path d="M ${f(A[0])} ${f(A[1])} A ${f(r)} ${f(r)} 0 ${velyka} 1 ${f(B[0])} ${f(B[1])} ${zlam.map(([zx, zy]) => `L ${f(zx)} ${f(zy)}`).join(' ')} Z" ` +
    `fill="var(--ill-1)" fill-opacity="0.18" stroke="var(--ill-1)" stroke-width="3" stroke-linejoin="round"/>`;
  t += vidrizok(A, B, { k: 2 });
  if (o.kolo !== false) t += vidrizok(M, D, { k: 3, shtrykh: true, tovshch: 2 });
  t += vidrizok(C, M, { k: 3 }) + priamyi(M, C, B);
  // Рисочки рівних половин — лише коли половини не підписано.
  if (!p.AM || !p.MB) t += rysky(A, M, 1) + rysky(M, B, 1);
  const pid = (q1: P, q2: P, txt: string | undefined, dy: number) => (txt ? napys([(q1[0] + q2[0]) / 2, y + dy], txt, { k: txt === '?' ? 4 : undefined }) : '');
  t += pid(A, M, p.AM, 14) + pid(M, B, p.MB, 14);
  const kintsi: P[] = [];
  if (p.CM) t += napys([-(8 + p.CM.length * 4), y * 0.55], p.CM, { k: p.CM === '?' ? 4 : undefined });
  if (p.MD) t += napys([10 + p.MD.length * 4, y + (2 * r - y) * 0.6], p.MD, { k: p.MD === '?' ? 4 : undefined });
  // Посередині хорди проходить пунктир MD — тоді підпис зсуваємо вбік від нього.
  if (p.AB) t += rozmirna(A, B, p.AB, C, o.arka ? 34 : 48, kintsi, o.kolo === false ? B : M);
  for (const [q, l, dx, dy] of [[A, 'A', -14, 2], [B, 'B', 14, 2], [C, 'C', 0, -14]] as [P, string, number, number][])
    t += tochka(q) + napys([q[0] + dx, q[1] + dy], l, { k: 0, rozmir: 15, kursyv: true });
  if (o.kolo !== false) t += tochka(D) + napys([0, 2 * r + 15], 'D', { k: 0, rozmir: 15, kursyv: true });
  t += tochka(M) + napys([o.kolo === false ? 0 : 11, y + 15], 'M', { k: 0, rozmir: 15, kursyv: true });
  const opys =
    (o.arka ? 'Арка — дуга кола' : 'Уламок круглої тарілки') +
    `: хорда AB, її середина M, відрізок CM перпендикулярний до хорди` +
    (o.kolo !== false ? '; пунктиром — решта кола і продовження відрізка CM до точки D' : '') +
    vidomi([['AM', p.AM], ['MB', p.MB], ['AB', p.AB], ['CM', p.CM], ['MD', p.MD]]);
  return svgZaVmistom(opys, t, o.kolo !== false ? [...mezhiKola(O, r), ...kintsi] : [[-x, 0], [x, y + (o.arka ? 4 : 38)], ...kintsi]);
}
