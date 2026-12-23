// Теорема Піфагора (8 клас). Кольори скрізь однакові: катет a — зелений, катет b — помаранчевий, гіпотенуза c — синя.
//   kvadraty      — квадрати на сторонах прямокутного трикутника, поділені на клітинки: a² + b² клітинок = c² клітинок;
//   dokaz         — два однакові великі квадрати зі стороною a + b: в обох чотири однакові трикутники, решта —
//                   a² і b² ліворуч та c² праворуч;
//   priamokutnyi  — прямокутний трикутник у будь-якому положенні з підписами сторін ('?' — шукане), з вузлами на мотузці;
//   zhyttia       — сцени: драбина біля стіни, трос щогли, навпростець через парк, діагональ екрана.
// Повертає SVG-рядок: його вставляють і компонент Pifahor, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, kontur, litera, napys, pidpysStorony, priamyi, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const kol = (t: string, k?: number) => (t === '?' ? 4 : k);
/** Колір сторін a, b, c. */
const KOLIR = { a: 3, b: 2, c: 1 } as const;
export type Storona = keyof typeof KOLIR;
type Pidpysy = Partial<Record<Storona, string>>;

const mnoh = (t: P[], k: number, op = 0.2) =>
  `<path d="${t.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')} Z" fill="var(--ill-${k})" fill-opacity="${op}" stroke="var(--ill-${k})" stroke-width="2" stroke-linejoin="round"/>`;

/** Квадрат на стороні pq (назовні від точки `vid`), поділений на n×n клітинок. */
function kvadratNa(p: P, q: P, vid: P, n: number, k: number) {
  const u: P = [q[0] - p[0], q[1] - p[1]];
  let w: P = [-u[1], u[0]];
  const m: P = [(p[0] + q[0]) / 2 - vid[0], (p[1] + q[1]) / 2 - vid[1]];
  if (w[0] * m[0] + w[1] * m[1] < 0) w = [u[1], -u[0]];
  const v: P[] = [p, q, [q[0] + w[0], q[1] + w[1]], [p[0] + w[0], p[1] + w[1]]];
  let t = mnoh(v, k);
  let d = '';
  for (let i = 1; i < n; i++) {
    const s = i / n;
    d += `M ${f(p[0] + u[0] * s)} ${f(p[1] + u[1] * s)} l ${f(w[0])} ${f(w[1])} M ${f(p[0] + w[0] * s)} ${f(p[1] + w[1] * s)} l ${f(u[0])} ${f(u[1])} `;
  }
  if (d) t += `<path d="${d.trim()}" stroke="var(--ill-${k})" stroke-width="1" stroke-opacity="0.55" fill="none"/>`;
  return { t, v, centr: tsentr(v) };
}

export interface KvadratyOpts {
  /** Катети: a — ліворуч, вертикальний, b — знизу. */
  a: number;
  b: number;
  /** Поділити квадрати на клітинки (коли гіпотенуза — ціле число). */
  klitynky?: boolean;
  /** Написи всередині квадратів, наприклад { a: '9', b: '16', c: '25' } або { a: 'a²', b: 'b²', c: 'c²' }; '?' — шукане. */
  pidpysy?: Pidpysy;
  /** Найбільший розмір малюнка в пікселях. */
  rozmir?: number;
}

/** Квадрати на сторонах прямокутного трикутника. */
export function kvadraty(o: KvadratyOpts) {
  const { a, b, klitynky = true, pidpysy: p = {}, rozmir = 286 } = o;
  const c = Math.hypot(a, b);
  const cila = Math.abs(c - Math.round(c)) < 1e-9;
  const s = rozmir / Math.max(2 * a + b, a + 2 * b);
  const [C, A, B]: P[] = [[0, 0], [0, -a * s], [b * s, 0]];
  const n = (v: number) => (klitynky && Number.isInteger(v) ? v : 1);
  const kv = {
    a: kvadratNa(A, C, B, n(a), KOLIR.a),
    b: kvadratNa(C, B, A, n(b), KOLIR.b),
    c: kvadratNa(A, B, C, klitynky && cila ? Math.round(c) : 1, KOLIR.c),
  };
  let t = kv.a.t + kv.b.t + kv.c.t;
  t += `<path d="M ${f(A[0])} ${f(A[1])} L ${f(B[0])} ${f(B[1])} L 0 0 Z" fill="var(--ill-ink)" fill-opacity="0.07" stroke="var(--ill-ink)" stroke-width="3" stroke-linejoin="round"/>`;
  t += priamyi(C, A, B);
  for (const k of ['a', 'b', 'c'] as Storona[]) {
    const txt = p[k];
    if (!txt) continue;
    const [x, y] = kv[k].centr;
    // Підкладка під числом, щоб клітинки не заважали читати.
    t += `<rect x="${f(x - txt.length * 6 - 6)}" y="${f(y - 13)}" width="${txt.length * 12 + 12}" height="26" rx="7" fill="var(--ill-paper)" fill-opacity="0.92"/>`;
    t += napys([x, y + 1], txt, { k: kol(txt, KOLIR[k]), rozmir: 20 });
  }
  const nazvy: Record<Storona, string> = { a: 'на катеті a', b: 'на катеті b', c: 'на гіпотенузі' };
  const vid = (['a', 'b', 'c'] as Storona[]).filter((k) => p[k] && p[k] !== '?').map((k) => `${nazvy[k]} — ${p[k]}`);
  const opys = `Прямокутний трикутник, на кожній стороні побудовано квадрат${klitynky && cila ? ', квадрати поділено на клітинки' : ''}${vid.length ? `; у квадраті ${vid.join(', ')}` : ''}`;
  return svgZaVmistom(opys, t, [...kv.a.v, ...kv.b.v, ...kv.c.v], 6);
}

export interface DokazOpts {
  a?: number;
  b?: number;
}

/** Доведення «перекладанням»: чотири однакові трикутники у двох однакових квадратах зі стороною a + b. */
export function dokaz({ a = 3, b = 4 }: DokazOpts = {}) {
  const S = 140; // сторона великого квадрата
  const s = S / (a + b);
  const [ka, kb] = [a * s, b * s];
  const mizh = 30;
  const kursyv = (x: number, y: number, t: string, k: number) => napys([x, y], t, { k, rozmir: 15, kursyv: true });
  const tr = (t: P[]) =>
    `<path d="${t.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')} Z" fill="var(--ill-ink)" fill-opacity="0.1" stroke="var(--ill-ink)" stroke-width="1.8" stroke-linejoin="round"/>`;
  const zsuv = (t: P[], dx: number): P[] => t.map(([x, y]) => [x + dx, y]);
  // Ліворуч: a² — угорі ліворуч, b² — унизу праворуч, два прямокутники розрізано на трикутники.
  let t = mnoh([[0, 0], [ka, 0], [ka, ka], [0, ka]], 3, 0.3) + mnoh([[ka, ka], [S, ka], [S, S], [ka, S]], 2, 0.3);
  t += tr([[ka, 0], [S, 0], [S, ka]]) + tr([[ka, 0], [S, ka], [ka, ka]]) + tr([[0, ka], [ka, ka], [ka, S]]) + tr([[0, ka], [ka, S], [0, S]]);
  t += napys([ka / 2, ka / 2], 'a²', { k: 3, rozmir: 18 }) + napys([ka + kb / 2, ka + kb / 2], 'b²', { k: 2, rozmir: 18 });
  // Праворуч: c² похило, трикутники — в кутах.
  const x0 = S + mizh;
  const cv: P[] = [[ka, 0], [S, ka], [kb, S], [0, kb]];
  t += mnoh(zsuv(cv, x0), 1, 0.3);
  t += tr(zsuv([[ka, 0], [S, 0], [S, ka]], x0)) + tr(zsuv([[S, ka], [S, S], [kb, S]], x0)) + tr(zsuv([[kb, S], [0, S], [0, kb]], x0)) + tr(zsuv([[0, kb], [0, 0], [ka, 0]], x0));
  t += napys([x0 + S / 2, S / 2], 'c²', { k: 1, rozmir: 18 });
  // Підписи сторін: a і b — зверху й збоку обох квадратів.
  for (const dx of [0, x0]) t += kursyv(dx + ka / 2, -11, 'a', 3) + kursyv(dx + ka + kb / 2, -11, 'b', 2);
  t += kursyv(-11, ka / 2, 'a', 3) + kursyv(-11, ka + kb / 2, 'b', 2);
  t += kursyv(x0 + S + 12, ka / 2, 'a', 3) + kursyv(x0 + S + 12, ka + kb / 2, 'b', 2);
  for (const dx of [0, x0]) t += `<rect x="${f(dx)}" y="0" width="${S}" height="${S}" fill="none" stroke="var(--ill-ink)" stroke-width="2.5"/>`;
  const opys =
    'Два однакові квадрати зі стороною a + b. У кожному — чотири однакові прямокутні трикутники з катетами a і b. ' +
    'У лівому решту займають квадрати a² і b², у правому — один похилий квадрат c² зі стороною, що дорівнює гіпотенузі';
  return svgZaVmistom(opys, t, [[0, 0], [x0 + S, S]]);
}

export interface PriamokutnyiOpts {
  /** Катети: a = BC, b = AC. Прямий кут — C. */
  a: number;
  b: number;
  /** Підписи сторін a, b і гіпотенузи c; '?' — шукане. */
  pidpysy?: Pidpysy;
  /** Букви A, B, C (C — прямий кут). Порожні — без букв. */
  litery?: [string, string, string];
  /** Повернути (градуси) й віддзеркалити: гіпотенуза не завжди навскіс. */
  povorot?: number;
  dzerkalo?: boolean;
  /** Сторони різними кольорами: a — зелена, b — помаранчева, c — синя. */
  kolory?: boolean;
  /** Мотузка з вузлами: крапки через кожну одиницю довжини. */
  vuzly?: boolean;
  /** Квадратик прямого кута (типово є). Без нього прямий кут — запитання. */
  priamyiKut?: boolean;
  /** Найбільша ширина й висота трикутника. */
  shyryna?: number;
  vysota?: number;
}

/** Прямокутний трикутник з підписами. */
export function priamokutnyi(o: PriamokutnyiOpts) {
  const [lA, lB, lC] = o.litery ?? ['A', 'B', 'C'];
  const p = o.pidpysy ?? {};
  // Дуже витягнутий трикутник трохи «розширюємо», щоб умістилися підписи; кут C однаково прямий.
  const m = Math.max(o.a, o.b);
  const [a, b] = [Math.max(o.a, 0.4 * m), Math.max(o.b, 0.4 * m)];
  const kr = ((o.povorot ?? 0) * Math.PI) / 180;
  const pov = ([x, y]: P): P => {
    const x1 = o.dzerkalo ? -x : x;
    return [x1 * Math.cos(kr) - y * Math.sin(kr), x1 * Math.sin(kr) + y * Math.cos(kr)];
  };
  let v: P[] = ([[0, -b], [a, 0], [0, 0]] as P[]).map(pov);
  const [xs, ys] = [v.map((q) => q[0]), v.map((q) => q[1])];
  const s = Math.min((o.shyryna ?? 200) / (Math.max(...xs) - Math.min(...xs)), (o.vysota ?? 140) / (Math.max(...ys) - Math.min(...ys)));
  v = v.map(([x, y]) => [x * s, y * s]);
  const [A, B, C] = v;
  const c = tsentr(v);
  let t = kontur(v, 1);
  if (o.kolory) t += vidrizok(B, C, { k: 3, tovshch: 4 }) + vidrizok(A, C, { k: 2, tovshch: 4 }) + vidrizok(A, B, { k: 1, tovshch: 4 });
  if (o.priamyiKut !== false) t += priamyi(C, A, B);
  if (o.vuzly) {
    for (const [q, w, n] of [[C, B, o.a], [C, A, o.b], [A, B, Math.round(Math.hypot(o.a, o.b))]] as [P, P, number][])
      for (let i = 0; i <= n; i++) t += `<circle cx="${f(q[0] + ((w[0] - q[0]) * i) / n)}" cy="${f(q[1] + ((w[1] - q[1]) * i) / n)}" r="4.5" fill="var(--ill-2)" stroke="var(--ill-paper)" stroke-width="1.5"/>`;
  }
  const pid = (x: P, y: P, k: Storona) => (p[k] ? pidpysStorony(x, y, p[k]!, c, kol(p[k]!, o.kolory ? KOLIR[k] : undefined), o.vuzly ? 3 : 0) : '');
  t += pid(B, C, 'a') + pid(A, C, 'b') + pid(A, B, 'c');
  for (const [q, l] of [[A, lA], [B, lB], [C, lC]] as [P, string][]) if (l) t += litera(q, l, c);
  const nazva = (x: string, y: string, zah: string) => (x && y ? x + y : zah);
  const vidomi = ([['a', nazva(lB, lC, 'катет')], ['b', nazva(lA, lC, 'катет')], ['c', nazva(lA, lB, 'гіпотенуза')]] as [Storona, string][])
    .filter(([k]) => p[k] && p[k] !== '?')
    .map(([k, n]) => `${n} = ${p[k]}`);
  const bukvy = [lA, lB, lC].sort().join('');
  const trykutnyk = bukvy ? `рикутник ${bukvy}` : 'рикутник';
  const opys =
    (o.priamyiKut === false ? `Т${trykutnyk}` : `Прямокутний т${trykutnyk}${lC ? `, кут ${lC} прямий` : ''}`) +
    (o.vuzly ? ', на сторонах вузли через рівні відстані' : '') +
    (vidomi.length ? `; ${vidomi.join(', ')}` : '');
  return svgZaVmistom(opys, t, v);
}

export type StsenaPifahora = 'drabyna' | 'tros' | 'park' | 'ekran';

export interface ZhyttiaOpts {
  stsena: StsenaPifahora;
  /** Катети: a — по землі (ширина), b — угору (висота). */
  a: number;
  b: number;
  pidpysy?: Pidpysy;
}

const zemlia = (x1: number, x2: number, y = 0) => `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="var(--ill-line)" stroke-width="2.5" stroke-linecap="round"/>`;

/** Прямокутний трикутник у житті. */
export function zhyttia(o: ZhyttiaOpts) {
  const p = o.pidpysy ?? {};
  const plaska = o.stsena === 'park' || o.stsena === 'ekran';
  const [W, H] = plaska ? [226, 140] : [150, 168];
  // Дуже круту драбину трохи відсуваємо від стіни, щоб умістився підпис.
  const [a, b] = [Math.max(o.a, 0.3 * o.b), Math.max(o.b, 0.3 * o.a)];
  const s = Math.min(W / a, H / b);
  const [x, y] = [a * s, b * s];
  const [L, V, K]: P[] = [[0, 0], [x, -y], [x, 0]]; // низ драбини, верх, прямий кут
  let t = '';
  let opys = '';
  const tochky: P[] = [[0, 0], [x, -y]];
  if (o.stsena === 'drabyna' || o.stsena === 'tros') {
    t += zemlia(-24, x + 34);
    tochky.push([-24, 0]);
    if (o.stsena === 'drabyna') {
      // Стіна — смуга праворуч; драбина — дві паралельні лінії зі щаблями.
      t += `<rect x="${f(x)}" y="${f(-y - 26)}" width="20" height="${f(y + 26)}" fill="var(--ill-muted)" fill-opacity="0.28" stroke="var(--ill-muted)" stroke-width="2"/>`;
      const l = Math.hypot(x, y);
      const [ux, uy] = [x / l, -y / l];
      const [nx, ny] = [-uy * 4.5, ux * 4.5];
      // Права тятива торкається стіни й землі, тож уся драбина — на пів її товщини ліворуч.
      const zs = -5;
      t += vidrizok([zs - nx, -ny - 1], [x + zs - nx, -y - ny], { k: 2, tovshch: 2.5 }) + vidrizok([zs + nx, ny - 2], [x + zs + nx, -y + ny], { k: 2, tovshch: 2.5 });
      const n = Math.max(5, Math.round(l / 17));
      for (let i = 1; i < n; i++) {
        const q: P = [zs + (x * i) / n, (-y * i) / n];
        t += vidrizok([q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], { k: 2, tovshch: 2 });
      }
      tochky.push([x + 34, -y - 26]);
      opys = 'Драбина стоїть на рівній землі й спирається на прямовисну стіну';
    } else {
      t += vidrizok(K, [x, -y - 16], { k: 0, tovshch: 6 }) + vidrizok(L, V, { k: 2, tovshch: 2.5 }) + tochka(L) + tochka(V);
      tochky.push([x + 30, -y - 16]);
      opys = 'Трос натягнуто від прямовисної щогли до землі';
    }
    t += priamyi(K, V, L);
    if (p.c) t += pidpysStorony(L, V, p.c, K, kol(p.c), 5);
    if (p.a) t += napys([x / 2, 15], p.a, { k: kol(p.a) });
    if (p.b) t += napys([x + (o.stsena === 'drabyna' ? 28 : 10) + p.b.length * 4, -y / 2], p.b, { k: kol(p.b) });
  } else {
    const kut: P[] = [[0, 0], [x, 0], [x, -y], [0, -y]];
    if (o.stsena === 'park') {
      t += `<rect x="0" y="${f(-y)}" width="${f(x)}" height="${f(y)}" fill="var(--ill-3)" fill-opacity="0.16"/>`;
      // Дерева — осторонь діагоналі.
      for (const [dx, dy] of [[0.16, 0.62], [0.36, 0.84], [0.6, 0.22], [0.87, 0.38], [0.1, 0.88], [0.78, 0.15]] as P[])
        t += `<circle cx="${f(x * dx)}" cy="${f(-y * dy)}" r="8" fill="var(--ill-3)" fill-opacity="0.35" stroke="var(--ill-3)" stroke-width="1.8"/>`;
      t += `<path d="M 0 0 L ${f(x)} 0 L ${f(x)} ${f(-y)} L 0 ${f(-y)} Z" fill="none" stroke="var(--ill-line)" stroke-width="2.5" stroke-linejoin="round"/>`;
      t += vidrizok(L, K, { k: 2, tovshch: 4 }) + vidrizok(K, V, { k: 2, tovshch: 4 });
      t += vidrizok(L, V, { k: 1, shtrykh: true, tovshch: 3 });
      opys = 'Прямокутний парк: дорога вздовж двох його сторін і навпростець по діагоналі';
    } else {
      t += `<rect x="-7" y="${f(-y - 7)}" width="${f(x + 14)}" height="${f(y + 14)}" rx="7" fill="var(--ill-ink)" fill-opacity="0.12" stroke="var(--ill-ink)" stroke-width="2"/>`;
      t += mnoh(kut, 1, 0.14) + vidrizok(L, V, { k: 1, tovshch: 2.5, shtrykh: true });
      opys = 'Прямокутний екран, проведено діагональ';
      tochky.push([-7, 7], [x + 7, -y - 7]);
    }
    t += priamyi(K, V, L);
    const d = o.stsena === 'ekran' ? 8 : 0;
    if (p.a) t += napys([x / 2, 15 + d], p.a, { k: kol(p.a) });
    if (p.b) t += napys([x + 9 + d + p.b.length * 4, -y / 2], p.b, { k: kol(p.b) });
    // Підпис діагоналі — над нею, у вільній половині прямокутника.
    if (p.c) t += pidpysStorony(L, V, p.c, K, kol(p.c), 2);
    if (o.stsena === 'park') t += tochka(L) + tochka(V);
  }
  const nazvy: Record<StsenaPifahora, Record<Storona, string>> = {
    drabyna: { a: 'від стіни до низу драбини', b: 'висота, до якої дістає драбина', c: 'довжина драбини' },
    tros: { a: 'від щогли до кріплення троса на землі', b: 'висота кріплення на щоглі', c: 'довжина троса' },
    park: { a: 'довжина парку', b: 'ширина парку', c: 'діагональ' },
    ekran: { a: 'ширина екрана', b: 'висота екрана', c: 'діагональ' },
  };
  const vid = (['a', 'b', 'c'] as Storona[]).filter((k) => p[k] && p[k] !== '?').map((k) => `${nazvy[o.stsena][k]} — ${p[k]}`);
  return svgZaVmistom(opys + (vid.length ? `; ${vid.join(', ')}` : ''), t, tochky);
}
