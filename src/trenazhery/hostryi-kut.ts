// Гострий кут прямокутного трикутника: синус, косинус, тангенс і розв'язування прямокутних трикутників (8 клас, § 19–20).
// Скрізь C — прямий кут, a = BC — катет проти кута A, b = AC — катет проти кута B, c = AB — гіпотенуза.
// Кольори ролей: протилежний катет — зелений, прилеглий — помаранчевий, гіпотенуза — синя.
//   hostryiKut — трикутник зі справжнім кутом A, підписи сторін і кутів ('?' — шукане), ролі сторін відносно кута, назви словами;
//   hirky      — дві гірки з однаковою крутістю, але різного розміру (подібні трикутники);
//   pobudova   — побудова кута за його синусом, косинусом чи тангенсом;
//   osoblyvyi  — половина квадрата (45°) і половина рівностороннього трикутника (30° і 60°);
//   stsenaKuta — дерево, драбина, повітряний змій, пандус, маяк;
//   vydyZadach — чотири види задач: що відомо і з чого почати.
// Повертає SVG-рядок: його вставляють і компонент HostryiKut, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { derevo, liudyna, zemlia } from './mistsevist.ts';
import { type Ramka, pidpysKuta, ramka, rozstavyty } from './pidpysy.ts';
import { type Funktsiia, RAD } from './tryhonometriia.ts';
import { type P, duga, kontur, litera, napys, priamyi, rysky, seredyna, svg, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const kol = (t: string, k?: number) => (t === '?' ? 4 : k);
export type StoronaKuta = 'a' | 'b' | 'c';
export type PidpysyStorin = Partial<Record<StoronaKuta, string>>;
/** Дуже гострі кути малюємо трохи ширшими: інакше не вмістяться підписи. */
const obmezhyty = (kut: number, vid = 22) => Math.max(vid, Math.min(90 - vid, kut));

/** Рамка літери біля вершини (назовні від `vid`), як у `litera`. */
function ramkaLitery(p: P, t: string, vid: P): Ramka {
  const d = Math.hypot(p[0] - vid[0], p[1] - vid[1]) || 1;
  return ramka([p[0] + ((p[0] - vid[0]) / d) * 14, p[1] + ((p[1] - vid[1]) / d) * 14], t, 15);
}

export interface HostryiKutOpts {
  /** Кут A в градусах: малюнок зберігає справжню форму (кути менші за 22° і більші за 68° трохи «підправлено»). */
  kut: number;
  /** Підписи сторін a (проти A), b (проти B) і гіпотенузи c; '?' — шукане. */
  pidpysy?: PidpysyStorin;
  /** Підписи гострих кутів при вершинах A і B: 'α', '35°', '?'. Порожньо — дуги немає. */
  kuty?: { A?: string; B?: string };
  /** Букви A, B, C (C — прямий кут). Порожні — без букв. */
  litery?: [string, string, string];
  /** Від якого кута рахуємо катети: сторони набувають кольорів своїх ролей. */
  vid?: 'A' | 'B';
  /** Підписати сторони словами: «протилежний катет», «прилеглий катет», «гіпотенуза» (потрібне `vid`). */
  nazvy?: boolean;
  /** Повернути (градуси) й віддзеркалити. */
  povorot?: number;
  dzerkalo?: boolean;
  /** Найбільша ширина й висота трикутника. */
  shyryna?: number;
  vysota?: number;
}

function namaliuvaty(o: HostryiKutOpts) {
  const [lA, lB, lC] = o.litery ?? ['A', 'B', 'C'];
  const p = o.pidpysy ?? {};
  const g = obmezhyty(o.kut) * RAD;
  const kr = (o.povorot ?? 0) * RAD;
  const pov = ([x, y]: P): P => {
    const x1 = o.dzerkalo ? -x : x;
    return [x1 * Math.cos(kr) - y * Math.sin(kr), x1 * Math.sin(kr) + y * Math.cos(kr)];
  };
  // A — унизу ліворуч, C — унизу праворуч, B — угорі праворуч.
  let v = ([[-Math.cos(g), 0], [0, -Math.sin(g)], [0, 0]] as P[]).map(pov);
  const [xs, ys] = [v.map((q) => q[0]), v.map((q) => q[1])];
  const s = Math.min((o.shyryna ?? 210) / (Math.max(...xs) - Math.min(...xs)), (o.vysota ?? 150) / (Math.max(...ys) - Math.min(...ys)));
  v = v.map(([x, y]) => [x * s, y * s]);
  const [A, B, C] = v;
  const centr = tsentr(v);
  const rol: Record<StoronaKuta, number> = o.vid === 'B' ? { a: 2, b: 3, c: 1 } : { a: 3, b: 2, c: 1 };
  const KINTSI: Record<StoronaKuta, [P, P]> = { a: [B, C], b: [A, C], c: [A, B] };
  let t = kontur(v, 1);
  if (o.vid) for (const k of ['a', 'b', 'c'] as const) t += vidrizok(...KINTSI[k], { k: rol[k], tovshch: 4.5 });
  t += priamyi(C, A, B);
  const linii: [P, P][] = [[A, B], [B, C], [A, C]];
  const zainiati: Ramka[] = [];
  for (const [q, l] of [[A, lA], [B, lB], [C, lC]] as [P, string][])
    if (l) {
      t += litera(q, l, centr);
      zainiati.push(ramkaLitery(q, l, centr));
    }
  let dobre = true;
  for (const [q, x, y, txt] of [[A, B, C, o.kuty?.A], [B, C, A, o.kuty?.B]] as [P, P, P, string | undefined][])
    if (txt !== undefined) {
      const k = txt === '?' || o.vid ? 4 : 2;
      t += duga(q, x, y, { n: 1, k, r: 24 });
      if (txt) {
        const r = pidpysKuta(q, x, y, txt, linii, zainiati, { r: 24, k });
        t += r.s;
        dobre &&= r.dobre;
      }
    }
  const tochky: P[] = [...v];
  if (o.nazvy) {
    // Назви пишемо вздовж катетів і гіпотенузи; похилий напис повертаємо разом зі стороною.
    const NAZVY: Record<StoronaKuta, string> = o.vid === 'B' ? { a: 'прилеглий катет', b: 'протилежний катет', c: 'гіпотенуза' } : { a: 'протилежний катет', b: 'прилеглий катет', c: 'гіпотенуза' };
    for (const k of ['a', 'b', 'c'] as const) {
      const [q, w] = KINTSI[k];
      const m = seredyna(q, w);
      const l = Math.hypot(w[0] - q[0], w[1] - q[1]);
      let n: P = [-(w[1] - q[1]) / l, (w[0] - q[0]) / l];
      if ((centr[0] - m[0]) * n[0] + (centr[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
      let kutNapysu = Math.atan2(w[1] - q[1], w[0] - q[0]) / RAD;
      if (kutNapysu > 89.9) kutNapysu -= 180;
      if (kutNapysu < -90.1) kutNapysu += 180;
      const [x, y] = [m[0] + n[0] * 15, m[1] + n[1] * 15];
      t += napys([x, y], NAZVY[k], { k: rol[k] }).replace('<text ', `<text transform="rotate(${f(kutNapysu)} ${f(x)} ${f(y)})" `);
      tochky.push([x + n[0] * 8, y + n[1] * 8]);
    }
  } else {
    const r = rozstavyty((['c', 'a', 'b'] as const).map((k) => ({ a: KINTSI[k][0], b: KINTSI[k][1], t: p[k], vid: centr })), linii, zainiati, undefined);
    t += o.vid ? r.s.replace(/fill="var\(--ill-accent\)"/g, 'fill="var(--ill-ink)"') : r.s;
    dobre &&= r.dobre;
  }
  const nazva = (x: string, y: string, zah: string) => (x && y ? [x, y].sort().join('') : zah);
  const NS: Record<StoronaKuta, string> = { a: nazva(lB, lC, 'катет'), b: nazva(lA, lC, 'катет'), c: nazva(lA, lB, 'гіпотенуза') };
  const vidomi = (['a', 'b', 'c'] as const).filter((k) => p[k] && p[k] !== '?').map((k) => `${NS[k]} = ${p[k]}`);
  for (const [l, txt] of [[lA, o.kuty?.A], [lB, o.kuty?.B]] as [string, string | undefined][]) if (txt && txt !== '?') vidomi.push(l ? `кут ${l} = ${txt}` : `гострий кут ${txt}`);
  const bukvy = lA && lB && lC ? ` ${[lA, lB, lC].sort().join('')}, кут ${lC} прямий` : '';
  let opys = `Прямокутний трикутник${bukvy}`;
  if (o.nazvy) {
    const [pr, su] = o.vid === 'B' ? [NS.b, NS.a] : [NS.a, NS.b];
    opys += `. Для кута ${o.vid === 'B' ? lB : lA}: протилежний катет — ${pr}, прилеглий катет — ${su}, гіпотенуза — ${NS.c}`;
  }
  return { svg: svgZaVmistom(opys + (vidomi.length ? `; ${vidomi.join(', ')}` : ''), t, tochky), dobre };
}

/** Прямокутний трикутник із позначеними гострими кутами. */
export const hostryiKut = (o: HostryiKutOpts) => namaliuvaty(o).svg;
/** Чи всі підписи вміщаються, не лягаючи на лінії. */
export const hostryiKutZruchnyi = (o: HostryiKutOpts) => namaliuvaty(o).dobre;

// ——— Дві гірки ———

export interface HirkyOpts {
  /** Менша гірка: висота a, відстань по землі b, довжина схилу c. */
  mala: { a: number; b: number; c: number };
  /** У скільки разів більша друга. */
  k: number;
  /** Одиниці й запис чисел: (n) => '6 м'. */
  pidpysy?: { mala?: PidpysyStorin; velyka?: PidpysyStorin };
}

/** Дві гірки однакової крутості: кути рівні, розміри різні. */
export function hirky({ mala, k, pidpysy = {} }: HirkyOpts) {
  const s = 155 / (mala.b * k);
  let t = '';
  const tochky: P[] = [];
  const vsi: string[] = [];
  let x0 = 0;
  for (const [i, m] of [1, k].entries()) {
    const [a, b] = [mala.a * m * s, mala.b * m * s];
    const p = (i ? pidpysy.velyka : pidpysy.mala) ?? {};
    const [A, B, C]: P[] = [[x0, 0], [x0 + b, -a], [x0 + b, 0]];
    t += zemlia(x0 - 14, x0 + b + 26);
    // Драбинка ззаду: дві стійки й щаблі.
    t += vidrizok([x0 + b + 2, 0], [x0 + b + 2, -a], { k: 3, tovshch: 3 }) + vidrizok([x0 + b + 13, 0], [x0 + b + 13, -a - 6], { k: 3, tovshch: 2 });
    for (let y = 9; y < a; y += 11) t += vidrizok([x0 + b + 2, -y], [x0 + b + 13, -y], { k: 3, tovshch: 1.6 });
    t += `<path d="M ${f(A[0])} 0 L ${f(B[0])} ${f(B[1])} L ${f(C[0])} 0 Z" fill="var(--ill-1)" fill-opacity="0.1" stroke="none"/>`;
    t += vidrizok(A, B, { k: 1, tovshch: 5 }) + duga(A, B, C, { n: 1, k: 4, r: 22 });
    const centr = tsentr([A, B, C]);
    const linii: [P, P][] = [[A, B], [A, C], [C, B]];
    const zainiati: Ramka[] = [];
    t += pidpysKuta(A, B, C, 'α', linii, zainiati, { r: 22, k: 4 }).s;
    if (p.c) {
      const r = rozstavyty([{ a: A, b: B, t: p.c, vid: centr, dali: 4 }], linii, zainiati);
      t += r.s;
    }
    if (p.a) t += napys([x0 + b + 20 + (p.a.length * 14 * 0.56) / 2 + 2, -a / 2], p.a, { k: kol(p.a) });
    if (p.b) t += napys([x0 + b / 2, 15], p.b, { k: kol(p.b) });
    tochky.push([x0 - 14, 4], [x0 + b + 26, -a - 8]);
    const vid = [p.c && `довжина схилу ${p.c}`, p.a && `висота ${p.a}`, p.b && `по землі ${p.b}`].filter(Boolean);
    vsi.push(`${i ? 'велика' : 'мала'} гірка: ${vid.join(', ')}`);
    x0 += b + 70;
  }
  return svgZaVmistom(`Дві гірки з однаковим кутом нахилу α; ${vsi.join('; ')}`, t, tochky);
}

// ——— Побудова кута за його синусом, косинусом, тангенсом ———

export interface PobudovaOpts {
  fn: Funktsiia;
  /** Значення n/d: для синуса й косинуса n < d. */
  n: number;
  d: number;
}

/** Побудова гострого кута α = ∠A: прямий кут C, відкладені відрізки, дуга циркуля. */
export function pobudova({ fn, n, d }: PobudovaOpts) {
  if (fn !== 'tg' && n >= d) throw new Error(`pobudova: ${fn} α = ${n}/${d} неможливо`);
  const [a, b] = fn === 'sin' ? [n, Math.sqrt(d * d - n * n)] : fn === 'cos' ? [Math.sqrt(d * d - n * n), n] : [n, d];
  const s = Math.min(200 / b, 150 / a);
  const [A, B, C]: P[] = [[-b * s, 0], [0, -a * s], [0, 0]];
  let t = `<path d="M ${f(A[0])} 0 L 0 ${f(B[1])} L 0 0 Z" fill="var(--ill-1)" fill-opacity="0.1" stroke="none"/>`;
  // Промені прямого кута.
  t += vidrizok(C, [A[0] - 34, 0], { k: 0, tovshch: 1.8 }) + vidrizok(C, [0, B[1] - 28], { k: 0, tovshch: 1.8 }) + priamyi(C, A, B);
  const odynytsi = (p: P, q: P, m: number, k: number) => {
    let x = vidrizok(p, q, { k, tovshch: 4 });
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [ux, uy] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    for (let i = 0; i <= m; i++) {
      const [x1, y1] = [p[0] + ((q[0] - p[0]) * i) / m, p[1] + ((q[1] - p[1]) * i) / m];
      x += vidrizok([x1 - uy * 5, y1 + ux * 5], [x1 + uy * 5, y1 - ux * 5], { k, tovshch: 1.8 });
    }
    return x;
  };
  if (fn !== 'cos') t += odynytsi(C, B, n, 3);
  if (fn !== 'sin') t += odynytsi(C, A, fn === 'cos' ? n : d, 2);
  if (fn === 'tg') t += vidrizok(A, B, { k: 1, tovshch: 3 });
  else {
    // Дуга радіуса d: для синуса — з центром B, для косинуса — з центром A.
    const [O, kin] = fn === 'sin' ? [B, A] : [A, B];
    const r = d * s;
    const g = Math.atan2(kin[1] - O[1], kin[0] - O[0]);
    const na = (u: number): P => [O[0] + r * Math.cos(u), O[1] + r * Math.sin(u)];
    const [q1, q2] = [na(g - 0.16), na(g + 0.16)];
    t += `<path d="M ${f(q1[0])} ${f(q1[1])} A ${f(r)} ${f(r)} 0 0 1 ${f(q2[0])} ${f(q2[1])}" fill="none" stroke="var(--ill-4)" stroke-width="2" stroke-dasharray="5 4"/>`;
    t += vidrizok(A, B, { k: 1, tovshch: 3 });
  }
  t += duga(A, B, C, { n: 1, k: 4, r: 26 });
  const centr = tsentr([A, B, C]);
  const linii: [P, P][] = [[A, B], [A, C], [B, C]];
  const zainiati: Ramka[] = [];
  t += pidpysKuta(A, B, C, 'α', linii, zainiati, { r: 26, k: 4 }).s;
  t += napys([A[0] - 4, 16], 'A', { k: 0, rozmir: 15, kursyv: true }) + napys([14, B[1] - 6], 'B', { k: 0, rozmir: 15, kursyv: true }) + napys([13, 13], 'C', { k: 0, rozmir: 15, kursyv: true });
  if (fn !== 'cos') t += napys([18, B[1] / 2], String(n), { k: 3 });
  if (fn !== 'sin') t += napys([A[0] / 2, 18], String(fn === 'cos' ? n : d), { k: 2 });
  if (fn !== 'tg') t += rozstavyty([{ a: A, b: B, t: String(d), vid: centr }], linii, zainiati).s;
  const NAZVA: Record<Funktsiia, string> = { sin: 'синусом', cos: 'косинусом', tg: 'тангенсом' };
  const kroky: Record<Funktsiia, string> = {
    sin: `катет BC = ${n}, з точки B дуга радіуса ${d} до другого променя прямого кута`,
    cos: `катет AC = ${n}, з точки A дуга радіуса ${d} до другого променя прямого кута`,
    tg: `катети BC = ${n} і AC = ${d}`,
  };
  return svgZaVmistom(`Побудова кута α за ${NAZVA[fn]} ${n}/${d}: прямий кут C, ${kroky[fn]}`, t, [[A[0] - 34, 0], [0, B[1] - 28], [0, 0]]);
}

// ——— Половина квадрата і половина рівностороннього трикутника ———

export interface OsoblyvyiOpts {
  vyd: 'kvadrat' | 'trykutnyk';
  /** Підписи: для квадрата a, b — сторони, c — діагональ; для трикутника b — половина сторони, a — висота, c — сторона. */
  pidpysy?: PidpysyStorin;
}

export function osoblyvyi({ vyd, pidpysy }: OsoblyvyiOpts) {
  const kvadrat = vyd === 'kvadrat';
  const p = pidpysy ?? (kvadrat ? { a: '1', b: '1', c: '√2' } : { a: '√3', b: '1', c: '2' });
  const [w, h] = kvadrat ? [140, 140] : [88, 88 * Math.sqrt(3)];
  // A — унизу ліворуч, C — прямий кут, B — угорі. Друга половина — пунктиром.
  const [A, B, C]: P[] = [[0, 0], [w, -h], [w, 0]];
  const D: P = kvadrat ? [0, -h] : [2 * w, 0];
  let t = `<path d="M ${f(A[0])} 0 L ${f(B[0])} ${f(B[1])} L ${f(D[0])} ${f(D[1])}${kvadrat ? ' L 0 0' : ` L ${f(C[0])} 0`} Z" fill="var(--ill-muted)" fill-opacity="0.08" stroke="none"/>`;
  t += vidrizok(kvadrat ? A : C, D, { shtrykh: true, tovshch: 2 }) + vidrizok(D, B, { shtrykh: true, tovshch: 2 });
  t += kontur([A, B, C], 1) + priamyi(C, A, B);
  if (!kvadrat) t += rysky(A, C, 1) + rysky(C, D, 1);
  const [kA, kB] = kvadrat ? ['45°', '45°'] : ['60°', '30°'];
  const linii: [P, P][] = [[A, B], [B, C], [A, C], [kvadrat ? A : C, D], [D, B]];
  const centr = tsentr([A, B, C]);
  const zainiati: Ramka[] = [];
  t += duga(A, B, C, { n: 1, k: 2, r: 24 }) + pidpysKuta(A, B, C, kA, linii, zainiati, { r: 24, k: 2 }).s;
  t += duga(B, A, C, { n: 1, k: 3, r: 30 }) + pidpysKuta(B, A, C, kB, linii, zainiati, { r: 30, k: 3 }).s;
  t += rozstavyty(
    [
      { a: A, b: B, t: p.c, vid: centr, obydva: kvadrat },
      { a: B, b: C, t: p.a, vid: kvadrat ? centr : [-1e4, -h / 2], obydva: !kvadrat },
      { a: A, b: C, t: p.b, vid: centr, dali: kvadrat ? 0 : 4 },
    ],
    linii,
    zainiati,
  ).s;
  const zn = (x?: string) => (x && x !== '?' ? ` ${x}` : '');
  const opys = kvadrat
    ? `Квадрат зі стороною${zn(p.b)}, діагональ${zn(p.c)} ділить його на два прямокутні трикутники з кутами 45° і 45°`
    : `Рівносторонній трикутник зі стороною${zn(p.c)}, висота${zn(p.a)} ділить його на два прямокутні трикутники з кутами 60° і 30°${zn(p.b) && `, менший катет${zn(p.b)}`}`;
  return svgZaVmistom(opys, t, [A, B, C, D]);
}

// ——— Кут у житті ———

export type StsenaKuta = 'derevo' | 'drabyna' | 'zmii' | 'pandus' | 'maiak';
export interface StsenaKutaOpts {
  stsena: StsenaKuta;
  /** Кут з горизонтом, градуси. */
  kut: number;
  /** Підпис кута; '?' — шукане. Типово — сам кут. */
  pidpysKutaA?: string;
  /** a — висота, b — відстань по землі, c — похила (промінь зору, драбина, мотузка, схил). */
  pidpysy?: PidpysyStorin;
}

/** Прямокутний трикутник у житті: кут із горизонтом і відстані. */
export function stsenaKuta(o: StsenaKutaOpts) {
  const p = o.pidpysy ?? {};
  const g = obmezhyty(o.kut, o.stsena === 'pandus' ? 14 : 24) * RAD;
  const s = Math.min((o.stsena === 'drabyna' ? 150 : 215) / Math.cos(g), 165 / Math.sin(g));
  const [x, y] = [s * Math.cos(g), s * Math.sin(g)];
  const [A, B, C]: P[] = [[0, 0], [x, -y], [x, 0]];
  const mitka = o.pidpysKutaA ?? `${o.kut}°`;
  let t = '';
  const tochky: P[] = [A, B, C];
  const zainiati: Ramka[] = [];
  const linii: [P, P][] = [[A, B], [A, C], [C, B]];
  const vysotaPidpys = (vid: number) => {
    if (p.a) t += napys([x + vid + (p.a.length * 14 * 0.56) / 2, -y / 2], p.a, { k: kol(p.a) });
  };
  const pohylyi = (dali = 0) => {
    if (p.c) t += rozstavyty([{ a: A, b: B, t: p.c, vid: tsentr([A, B, C]), dali }], linii, zainiati).s;
  };
  const nyz = () => {
    if (p.b) t += napys([x / 2, 16], p.b, { k: kol(p.b) });
  };
  const kutA = (v: P, a: P, b: P, r = 26) => {
    t += duga(v, a, b, { n: 1, k: 4, r }) + pidpysKuta(v, a, b, mitka, linii, zainiati, { r, k: 4 }).s;
  };
  let opys = '';
  if (o.stsena === 'derevo') {
    t += zemlia(-22, x + 40) + derevo(x, y) + vidrizok(A, B, { k: 1, tovshch: 2, shtrykh: true }) + vidrizok([x, 0], [x, -y], { k: 0, tovshch: 1.4, shtrykh: true });
    t += priamyi(C, A, B) + tochka(A);
    kutA(A, B, C);
    vysotaPidpys(36);
    nyz();
    pohylyi();
    tochky.push([-22, 0], [x + 40, 0]);
    opys = 'Дерево на рівній землі, з точки на землі його верхівку видно під кутом до горизонту';
  } else if (o.stsena === 'drabyna') {
    t += zemlia(-24, x + 30);
    t += `<rect x="${f(x)}" y="${f(-y - 26)}" width="20" height="${f(y + 26)}" fill="var(--ill-muted)" fill-opacity="0.28" stroke="var(--ill-muted)" stroke-width="2"/>`;
    const [ux, uy] = [x / s, -y / s];
    const [nx, ny] = [-uy * 4, ux * 4];
    t += vidrizok([-nx, -ny], [x - nx, -y - ny], { k: 2 }) + vidrizok([nx, ny - 1], [x + nx - 2, -y + ny], { k: 2 });
    const n = Math.max(6, Math.round(s / 17));
    for (let i = 1; i < n; i++) t += vidrizok([(x * i) / n - nx, (-y * i) / n - ny], [(x * i) / n + nx, (-y * i) / n + ny], { k: 2, tovshch: 2 });
    linii.push([[nx, ny], [x + nx, -y + ny]], [[-nx, -ny], [x - nx, -y - ny]]);
    t += priamyi(C, A, B);
    kutA(A, B, C, 30);
    vysotaPidpys(26);
    nyz();
    pohylyi(6);
    tochky.push([-24, 0], [x + 30, -y - 26]);
    opys = 'Драбина стоїть на рівній землі й спирається на прямовисну стіну';
  } else if (o.stsena === 'zmii') {
    t += zemlia(-26, x + 34) + liudyna(-7, 34, [0, -2]) + vidrizok(A, B, { k: 1, tovshch: 1.8 }) + vidrizok(B, C, { k: 0, tovshch: 1.4, shtrykh: true });
    // Змій — чотирикутник із хвостиком над кінцем мотузки.
    t += `<path d="M ${f(x)} ${f(-y)} l 13 -7 l 5 -20 l -16 9 Z" fill="var(--ill-4)" fill-opacity="0.35" stroke="var(--ill-4)" stroke-width="2" stroke-linejoin="round"/><path d="M ${f(x)} ${f(-y)} q 9 5 5 12 q -4 7 5 11" fill="none" stroke="var(--ill-4)" stroke-width="1.8"/>`;
    t += priamyi(C, A, B);
    kutA(A, B, C);
    vysotaPidpys(14);
    nyz();
    pohylyi();
    tochky.push([-26, 0], [x + 34, -y - 30]);
    opys = 'Повітряний змій на натягнутій мотузці, мотузку закріплено біля землі';
  } else if (o.stsena === 'pandus') {
    t += zemlia(-26, x + 46);
    t += `<path d="M 0 0 L ${f(x)} ${f(-y)} L ${f(x)} 0 Z" fill="var(--ill-1)" fill-opacity="0.16" stroke="var(--ill-1)" stroke-width="2.5" stroke-linejoin="round"/>`;
    t += `<rect x="${f(x)}" y="${f(-y)}" width="42" height="${f(y)}" fill="var(--ill-muted)" fill-opacity="0.28" stroke="var(--ill-muted)" stroke-width="2"/>`;
    t += priamyi(C, A, B);
    kutA(A, B, C, 34);
    vysotaPidpys(48);
    nyz();
    pohylyi(2);
    tochky.push([-26, 0], [x + 46, -y - 4]);
    opys = 'Пандус піднімається від землі до порога';
  } else {
    // Маяк: кут зниження — між горизонталлю, проведеною з верхівки, і променем зору до човна.
    const H: P = [0, -y];
    t += `<path d="M -34 0 q 6 -5 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0" fill="none" stroke="var(--ill-1)" stroke-width="2"/>`;
    t += vidrizok([60, 0], [x + 34, 0], { k: 1, tovshch: 2 });
    t += `<path d="M ${f(x - 7)} 0 L ${f(x - 5)} ${f(-y + 6)} L ${f(x + 11)} ${f(-y + 6)} L ${f(x + 13)} 0 Z" fill="var(--ill-muted)" fill-opacity="0.25" stroke="var(--ill-muted)" stroke-width="2" stroke-linejoin="round"/>`;
    t += `<rect x="${f(x - 4)}" y="${f(-y - 8)}" width="14" height="14" fill="var(--ill-2)" fill-opacity="0.5" stroke="var(--ill-2)" stroke-width="2"/>`;
    // Човен.
    t += `<path d="M -16 -2 L 12 -2 L 7 6 L -11 6 Z" fill="var(--ill-2)" fill-opacity="0.45" stroke="var(--ill-2)" stroke-width="2" stroke-linejoin="round"/>` + vidrizok([-2, -2], [-2, -18], { k: 2, tovshch: 1.8 });
    t += vidrizok(B, H, { k: 0, tovshch: 1.6, shtrykh: true }) + vidrizok(A, B, { k: 1, tovshch: 2, shtrykh: true });
    linii.push([B, H]);
    kutA(B, H, A, 34);
    if (p.a) t += napys([x + 20 + (p.a.length * 14 * 0.56) / 2, -y / 2], p.a, { k: kol(p.a) });
    nyz();
    if (p.c) t += rozstavyty([{ a: A, b: B, t: p.c, vid: [0, -2 * y] }], linii, zainiati).s;
    tochky.push([-34, 6], [x + 34, -y - 10], H);
    opys = 'Маяк на березі, з його верхівки видно човен; кут зниження відлічують униз від горизонталі';
  }
  const NAZVY: Record<StsenaKuta, Record<StoronaKuta, string>> = {
    derevo: { a: 'висота дерева', b: 'відстань до дерева', c: 'від точки до верхівки' },
    drabyna: { a: 'висота, до якої дістає драбина', b: 'від стіни до низу драбини', c: 'довжина драбини' },
    zmii: { a: 'висота змія', b: 'відстань по землі', c: 'довжина мотузки' },
    pandus: { a: 'висота порога', b: 'довжина по землі', c: 'довжина пандуса' },
    maiak: { a: 'висота маяка', b: 'відстань до човна', c: 'від верхівки до човна' },
  };
  const vidomi = (['a', 'b', 'c'] as const).filter((k) => p[k] && p[k] !== '?').map((k) => `${NAZVY[o.stsena][k]} — ${p[k]}`);
  if (mitka !== '?') vidomi.unshift(`${o.stsena === 'maiak' ? 'кут зниження' : 'кут'} — ${mitka}`);
  return svgZaVmistom(`${opys}; ${vidomi.join(', ')}`, t, tochky);
}

// ——— Чотири види задач ———

/** Що відомо в прямокутному трикутнику і з чого почати: відоме — кольором. */
export function vydyZadach() {
  const VYDY: { st: StoronaKuta[]; kut?: boolean; riadky: [string, string, string] }[] = [
    { st: ['c'], kut: true, riadky: ['Гіпотенуза і кут', 'a = c · sin A', 'b = c · cos A'] },
    { st: ['b'], kut: true, riadky: ['Катет і кут', 'a = b · tg A', 'c = b : cos A'] },
    { st: ['a', 'c'], riadky: ['Гіпотенуза і катет', 'sin A = a : c', 'b — за Піфагором'] },
    { st: ['a', 'b'], riadky: ['Два катети', 'tg A = a : b', 'c — за Піфагором'] },
  ];
  const [KL, KH] = [170, 172];
  let t = '';
  const opys: string[] = [];
  VYDY.forEach((v, i) => {
    const [x0, y0] = [(i % 2) * KL, Math.floor(i / 2) * KH];
    const [A, B, C]: P[] = [[x0 + 24, y0 + 98], [x0 + 144, y0 + 22], [x0 + 144, y0 + 98]];
    const KINTSI: Record<StoronaKuta, [P, P]> = { a: [B, C], b: [A, C], c: [A, B] };
    t += kontur([A, B, C], 0, false) + priamyi(C, A, B);
    for (const k of v.st) t += vidrizok(...KINTSI[k], { k: 2, tovshch: 5 });
    if (v.kut) t += duga(A, B, C, { k: 3, r: 28 });
    for (const [l, q] of [['A', [A[0] - 9, A[1] + 9]], ['B', [B[0] + 9, B[1] - 6]], ['C', [C[0] + 9, C[1] + 9]]] as [string, P][]) t += napys(q, l, { k: 0, rozmir: 13, kursyv: true });
    const KOLIR = (k: StoronaKuta) => (v.st.includes(k) ? 2 : 0);
    t += napys([x0 + 154, y0 + 60], 'a', { k: KOLIR('a'), rozmir: 14, kursyv: true }) + napys([x0 + 84, y0 + 110], 'b', { k: KOLIR('b'), rozmir: 14, kursyv: true }) + napys([x0 + 74, y0 + 51], 'c', { k: KOLIR('c'), rozmir: 14, kursyv: true });
    v.riadky.forEach((r, j) => (t += napys([x0 + KL / 2, y0 + 127 + j * 16], r, { k: j ? 0 : 2, rozmir: 12.5 })));
    opys.push(`${v.riadky[0]}: ${v.riadky[1]}, ${v.riadky[2]}`);
  });
  t += `<line x1="${KL}" y1="8" x2="${KL}" y2="${2 * KH - 6}" stroke="var(--ill-line)" stroke-width="1"/><line x1="8" y1="${KH}" x2="${2 * KL - 8}" y2="${KH}" stroke="var(--ill-line)" stroke-width="1"/>`;
  return svg(2 * KL, 2 * KH, `Чотири види задач на розв'язування прямокутного трикутника. ${opys.join('; ')}`, t);
}
