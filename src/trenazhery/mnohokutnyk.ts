// Довільний многокутник (8 клас, «Многокутник. Сума кутів опуклого многокутника»):
//   mnohokutnyk   — контур з буквами вершин, діагоналі, дуги кутів і зовнішніх кутів з підписами ('?' — шукане), прямі кути,
//                   підписи сторін, пряма через сторону (опуклий чи ні), поділ на трикутники діагоналями з однієї вершини
//                   або відрізками з точки всередині;
//   zaKutamy      — вершини опуклого многокутника із заданими кутами і якомога рівнішими сторонами: малюнок у справжньому
//                   масштабі для будь-яких чисел;
//   elementy      — многокутник з назвами елементів: вершина, сторона, діагональ, кут, зовнішній кут;
//   ryadRozbyttiv — кілька многокутників поруч, кожен поділено діагоналями з однієї вершини.
// Повертає SVG-рядок: його вставляють і компонент Mnohokutnyk, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { dugaKuta, vnutrishniiKut } from './chotyrykutnyky.ts';
import { type Ramka, bukvaNazovni, pidpysKuta, ramka, rozstavyty } from './pidpysy.ts';
import { type P, duga, kontur, napys, priamyi, rysky, svg, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const rad = (g: number) => (g * Math.PI) / 180;
const riz = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const odyn = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
export const LITERY_MNOHOKUTNYKA = [...'ABCDEFGHKLMN'];

const NAZVY: Record<number, string> = {
  3: 'трикутник',
  4: 'чотирикутник',
  5: "п'ятикутник",
  6: 'шестикутник',
  7: 'семикутник',
  8: 'восьмикутник',
  9: "дев'ятикутник",
  10: 'десятикутник',
  12: 'дванадцятикутник',
  15: "п'ятнадцятикутник",
  20: 'двадцятикутник',
};
/** «шестикутник», «13-кутник». Родовий відмінок — `nazvaKutnyka(n) + 'а'`. */
export const nazvaKutnyka = (n: number) => NAZVY[n] ?? `${n}-кутник`;
/** Сума кутів опуклого n-кутника. */
export const sumaKutiv = (n: number) => 180 * (n - 2);

export interface MnohokutnykOpts {
  /** Вершини по колу за годинниковою стрілкою (y — донизу, довільний масштаб). */
  t: P[];
  /** Букви вершин (типово A, B, C, …); false — без букв. */
  bukvy?: string[] | false;
  /** Підписи кутів при вершинах 0, 1, …: '' — дуга без підпису, '?' — шуканий кут. */
  kuty?: (string | undefined)[];
  /** Зовнішні кути: попередню сторону продовжено за вершину; '' — без підпису. */
  zovnishni?: (string | undefined)[];
  /** Прямі кути — номери вершин. */
  priami?: number[];
  /** Діагоналі за номерами вершин. */
  diahonali?: [number, number][];
  /** Усі діагоналі з вершини з цим номером: n − 2 трикутники різних кольорів. */
  zVershyny?: number;
  /** Номери в трикутниках, на які поділено многокутник. */
  nomery?: boolean;
  /** Точка всередині, сполучена з усіма вершинами: n трикутників і повний кут навколо точки. */
  zTochky?: boolean;
  /** Пряма через сторону з цим номером (0 — перша сторона, AB); `dali` — на скільки пікселів вона виходить за сторону. */
  priama?: number;
  dali?: number;
  /** Підписи сторін. */
  storony?: (string | undefined)[];
  /** Рисочки рівних сторін: скільки на кожній. */
  rysky?: number[];
  /** Не казати в описі малюнка, що многокутник неопуклий: про це питає завдання. */
  taiemno?: boolean;
  shyryna?: number;
  vysota?: number;
}

/**
 * Опуклий многокутник із кутами `kuty` (градуси, по колу за годинниковою стрілкою, перша вершина — внизу ліворуч, остання сторона —
 * горизонтально внизу). Довжини сторін беремо якнайближчі до однакових: від одиниць віднімаємо найменшу поправку, з якою ламана
 * замикається.
 */
export function zaKutamy(kuty: number[]): P[] {
  const n = kuty.length;
  if (Math.abs(kuty.reduce((a, b) => a + b, 0) - sumaKutiv(n)) > 1e-6) throw new Error(`zaKutamy: сума кутів ${kuty.join(' + ')} не дорівнює ${sumaKutiv(n)}`);
  let g = 180;
  const e = kuty.map((k): P => {
    g -= 180 - k;
    return [Math.cos(rad(g)), -Math.sin(rad(g))];
  });
  const [sx, sy] = [e.reduce((a, p) => a + p[0], 0), e.reduce((a, p) => a + p[1], 0)];
  const [xx, xy, yy] = [e.reduce((a, p) => a + p[0] * p[0], 0), e.reduce((a, p) => a + p[0] * p[1], 0), e.reduce((a, p) => a + p[1] * p[1], 0)];
  const d = xx * yy - xy * xy;
  const [u, v] = [(yy * sx - xy * sy) / d, (xx * sy - xy * sx) / d];
  const t: P[] = [[0, 0]];
  for (const p of e.slice(0, -1)) {
    const s = 1 - (p[0] * u + p[1] * v);
    if (s <= 0) throw new Error(`zaKutamy: з кутами ${kuty.join(', ')} опуклого многокутника не вийшло`);
    const [x, y] = t[t.length - 1];
    t.push([x + p[0] * s, y + p[1] * s]);
  }
  return t;
}
/** Найкоротша сторона відносно найдовшої: щоб не брати надто витягнуті форми. */
export function rivnistStorin(t: P[]) {
  const d = t.map((p, i) => Math.hypot(...riz(t[(i + 1) % t.length], p)));
  return Math.min(...d) / Math.max(...d);
}

const KOLORY = [1, 2, 3, 4, 1, 2, 3, 4];
const zalyty = (t: P[], k: number, op = 0.2) => `<path d="${t.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')} Z" fill="var(--ill-${k})" fill-opacity="${op}" stroke="none"/>`;
/** Поставити многокутник у рамку найбільшої ширини й висоти. */
function umistyty(t: P[], W: number, H: number): P[] {
  const [xs, ys] = [t.map((p) => p[0]), t.map((p) => p[1])];
  const s = Math.min(W / (Math.max(...xs) - Math.min(...xs)), H / (Math.max(...ys) - Math.min(...ys)));
  return t.map(([x, y]) => [x * s, y * s]);
}
/** Куди «назовні» від вершини i: від обох сусідніх сторін (у неопуклої вершини — навпаки). */
function nazovniVid(t: P[], i: number): P {
  const n = t.length;
  const [a, b] = [odyn(riz(t[(i + n - 1) % n], t[i])), odyn(riz(t[(i + 1) % n], t[i]))];
  const u = odyn([-(a[0] + b[0]), -(a[1] + b[1])]);
  return vnutrishniiKut(t, i) > 180 ? [-u[0], -u[1]] : u;
}

function namaliuvaty(o: MnohokutnykOpts) {
  const t = umistyty(o.t, o.shyryna ?? 240, o.vysota ?? 175);
  const n = t.length;
  const l = o.bukvy === false ? [] : (o.bukvy ?? LITERY_MNOHOKUTNYKA.slice(0, n));
  const nas = (i: number) => (i + 1) % n;
  const pop = (i: number) => (i + n - 1) % n;
  const c = tsentr(t);
  const nazva = l.length ? ` ${l.join('')}` : '';
  const neopuklyi = t.some((_, i) => vnutrishniiKut(t, i) > 180);
  const opys = [`${nazvaKutnyka(n).replace(/^./, (x) => x.toUpperCase())}${nazva}${neopuklyi && !o.taiemno ? ' (неопуклий)' : ''}`];
  const linii: [P, P][] = t.map((p, i) => [p, t[nas(i)]]);
  const zainiati: Ramka[] = [];
  let tlo = '';
  let s = '';
  let verkh = '';
  let dobre = true;
  const vidomi: string[] = [];
  const kintsi: P[] = []; // кінці продовжених сторін — щоб рамка їх охопила

  // Поділ на трикутники.
  const trykutnyky: [P, P, P][] = [];
  if (o.zVershyny !== undefined) {
    const v = o.zVershyny;
    for (let k = 1; k < n - 1; k++) trykutnyky.push([t[v], t[(v + k) % n], t[(v + k + 1) % n]]);
    for (let k = 2; k < n - 1; k++) {
      s += vidrizok(t[v], t[(v + k) % n], { k: 0, tovshch: 2 });
      linii.push([t[v], t[(v + k) % n]]);
    }
    opys.push(`з ${l[v] ? `вершини ${l[v]}` : 'однієї вершини'} проведено всі діагоналі${o.nomery ? `, вони ділять його на трикутники, їх ${n - 2}` : ''}`);
  }
  if (o.zTochky) {
    for (let i = 0; i < n; i++) {
      trykutnyky.push([c, t[i], t[nas(i)]]);
      s += vidrizok(c, t[i], { k: 0, tovshch: 2 });
      linii.push([c, t[i]]);
    }
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="15" fill="var(--ill-4)" fill-opacity="0.25" stroke="var(--ill-4)" stroke-width="2"/>`;
    s += tochka(c);
    opys.push('точку всередині сполучено з усіма вершинами, навколо неї позначено повний кут');
  }
  trykutnyky.forEach((q, i) => {
    tlo += zalyty(q, KOLORY[i % (o.zTochky && n % 2 ? 3 : 4)]);
    if (o.nomery) {
      const m = tsentr(q);
      verkh += napys(m, String(i + 1), { k: 0, rozmir: 15 });
      zainiati.push(ramka(m, '0', 15));
    }
  });
  s = tlo + s + kontur(t, 1, !trykutnyky.length);

  if (o.priama !== undefined) {
    const [a, b] = [t[o.priama], t[nas(o.priama)]];
    const u = odyn(riz(b, a));
    const d = o.dali ?? 46;
    const [p, q]: P[] = [[a[0] - u[0] * d, a[1] - u[1] * d], [b[0] + u[0] * d, b[1] + u[1] * d]];
    kintsi.push(p, q);
    s += vidrizok(p, a, { k: 4, tovshch: 2, shtrykh: true }) + vidrizok(b, q, { k: 4, tovshch: 2, shtrykh: true });
    linii.push([p, q]);
    opys.push(`через сторону ${l[o.priama] ?? ''}${l[nas(o.priama)] ?? ''} проведено пряму`);
  }
  for (const [i, j] of o.diahonali ?? []) {
    s += vidrizok(t[i], t[j], { k: 2, tovshch: 2, shtrykh: true });
    linii.push([t[i], t[j]]);
  }
  if (o.diahonali?.length) opys.push(`діагоналі ${o.diahonali.map(([i, j]) => `${l[i] ?? ''}${l[j] ?? ''}`).join(', ')}`);

  // Зовнішні кути: сторону, що веде до вершини, продовжуємо далі.
  const zov = (o.zovnishni ?? []).flatMap((p, i) => {
    if (p === undefined) return [];
    const u = odyn(riz(t[i], t[pop(i)]));
    const q: P = [t[i][0] + u[0] * 46, t[i][1] + u[1] * 46];
    s += vidrizok(t[i], q, { k: 0, tovshch: 1.8, shtrykh: true }) + duga(t[i], q, t[nas(i)], { k: p === '?' ? 4 : 3, r: 24 });
    linii.push([t[i], q]);
    kintsi.push(q);
    if (p && p !== '?') vidomi.push(`зовнішній кут при вершині ${l[i] ?? i + 1} = ${p}`);
    return [{ i, p, q }];
  });
  if (zov.length) opys.push('сторони продовжено, позначено зовнішні кути');

  for (const i of o.priami ?? []) s += priamyi(t[i], t[pop(i)], t[nas(i)], 2);
  if (o.priami?.length) opys.push(`прямі кути при вершинах ${o.priami.map((i) => l[i] ?? i + 1).join(', ')}`);

  const r = 20;
  const kuty = (o.kuty ?? []).flatMap((p, i) => (p === undefined ? [] : [{ i, p }]));
  for (const { i, p } of kuty) {
    const k = p === '?' ? 4 : 2;
    if (vnutrishniiKut(t, i) > 180) s += dugaKuta(t, i, pop(i), nas(i), { kolir: k, r, pidpys: p || undefined, vel: true });
    else s += duga(t[i], t[pop(i)], t[nas(i)], { k, r });
  }

  // Спершу букви вершин, потім підписи кутів і сторін: так кожному лишається своє місце.
  if (l.length)
    t.forEach((p, i) => {
      const u = nazovniVid(t, i);
      const b = bukvaNazovni(p, [p[0] - u[0], p[1] - u[1]], l[i], linii, zainiati);
      s += tochka(p) + b.s;
      dobre &&= b.dobre;
    });
  for (const { i, p } of kuty) {
    if (!p || vnutrishniiKut(t, i) > 180) continue;
    const b = pidpysKuta(t[i], t[pop(i)], t[nas(i)], p, linii, zainiati, { r, k: p === '?' ? 4 : 2 });
    s += b.s;
    dobre &&= b.dobre;
    if (p !== '?') vidomi.push(`кут ${l[i] ?? i + 1} = ${p}`);
  }
  for (const { i, p, q } of zov) {
    if (!p) continue;
    const b = pidpysKuta(t[i], q, t[nas(i)], p, linii, zainiati, { r: 24, k: p === '?' ? 4 : 3 });
    s += b.s;
    dobre &&= b.dobre;
  }
  (o.rysky ?? []).forEach((k, i) => (s += rysky(t[i], t[nas(i)], k)));
  if (o.storony) {
    const pid = o.storony.map((p, i) => ({ a: t[i], b: t[nas(i)], t: p, vid: c, dali: o.rysky?.[i] ? 4 : 0 }));
    const b = rozstavyty(pid, linii, zainiati);
    s += b.s;
    dobre &&= b.dobre;
    o.storony.forEach((p, i) => p && p !== '?' && vidomi.push(`${l[i] ?? ''}${l[nas(i)] ?? ''} = ${p}`));
  }
  if (vidomi.length) opys.push(vidomi.join(', '));
  return { svg: svgZaVmistom(opys.join('; '), s + verkh, [...t, ...kintsi]), dobre };
}
/** Многокутник за вершинами. */
export const mnohokutnyk = (o: MnohokutnykOpts) => namaliuvaty(o).svg;
/** Чи всі підписи вміщаються, не лягаючи на лінії. */
export const mnohokutnykZruchnyi = (o: MnohokutnykOpts) => namaliuvaty(o).dobre;

/** П'ятикутник ABCDE з назвами елементів: вершина, сторона, діагональ, кут, зовнішній кут. */
export function elementy() {
  const [A, B, C, D, E]: P[] = [[62, 190], [40, 86], [142, 26], [262, 78], [222, 190]];
  const t = [A, B, C, D, E];
  const c = tsentr(t);
  const Q: P = [E[0] + 78, E[1]]; // сторону AE продовжено за E
  let s = kontur(t, 1);
  s += vidrizok(B, C, { k: 1, tovshch: 6 });
  s += vidrizok(B, D, { k: 2, tovshch: 2.5, shtrykh: true });
  s += vidrizok(E, Q, { k: 0, tovshch: 1.8, shtrykh: true });
  s += duga(E, A, D, { k: 4, r: 24 }) + duga(E, Q, D, { k: 3, r: 28 });
  t.forEach((p, i) => {
    const u = i === 4 ? ([-0.2, 1] as P) : i === 0 ? ([-1, 0.1] as P) : odyn(riz(p, c));
    s += tochka(p) + napys([p[0] + u[0] * 15, p[1] + u[1] * 15], 'ABCDE'[i], { k: 0, rozmir: 15, kursyv: true });
  });
  s += `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="5.5" fill="var(--ill-ink)"/>`;
  // Підписи: поруч зі своїм елементом, того самого кольору.
  s += napys([70, 34], 'сторона', { k: 1 });
  s += napys([140, 98], 'діагональ', { k: 2 });
  s += napys([62, 226], 'вершина', { k: 0 }) + vidrizok([62, 216], [62, 200], { k: 0, tovshch: 1.4 });
  s += napys([186, 158], 'кут', { k: 4 });
  s += napys([302, 152], 'зовнішній', { k: 3 }) + napys([302, 168], 'кут', { k: 3 });
  return svgZaVmistom("П'ятикутник ABCDE: позначено вершину A, сторону BC, діагональ BD, кут при вершині E і зовнішній кут при вершині E", s, [...t, Q]);
}

const slovo = (n: number, odyn: string, dva: string, bahato: string) => (n === 1 ? odyn : n < 5 ? dva : bahato);
/** Трохи неправильний опуклий n-кутник радіуса R: щоб було видно, що поділ працює для будь-якого, а не лише правильного. */
function dovilnyi(n: number, c: P, R: number): P[] {
  const ZSUV = [0, 9, -7, 8, -9, 6, -6, 5];
  return Array.from({ length: n }, (_, i) => {
    const g = rad(235 - (360 / n) * i + ZSUV[i] * (6 / n));
    return [c[0] + R * Math.cos(g), c[1] - R * Math.sin(g)] as P;
  });
}
/** Многокутники, поділені діагоналями з однієї вершини, по два в ряд; під кожним — скільки сторін і скільки трикутників. */
export function ryadRozbyttiv(ns: number[] = [4, 5, 6, 7]) {
  const [KROK, R, VYSOTA] = [160, 54, 158];
  let s = '';
  ns.forEach((n, i) => {
    const c: P = [KROK * ((i % 2) + 0.5), VYSOTA * Math.floor(i / 2) + R + 6];
    const t = dovilnyi(n, c, R);
    for (let k = 1; k < n - 1; k++) s += zalyty([t[0], t[k], t[k + 1]], KOLORY[k - 1], 0.25);
    for (let k = 2; k < n - 1; k++) s += vidrizok(t[0], t[k], { k: 0, tovshch: 1.8 });
    s += kontur(t, 1, false) + `<circle cx="${f(t[0][0])}" cy="${f(t[0][1])}" r="4.5" fill="var(--ill-ink)"/>`;
    // Номер трикутника — ближче до сторони, протилежної спільній вершині: там він ширший.
    for (let k = 1; k < n - 1; k++) {
      const m: P = [(t[k][0] + t[k + 1][0]) / 2, (t[k][1] + t[k + 1][1]) / 2];
      s += napys([m[0] + (t[0][0] - m[0]) * 0.27, m[1] + (t[0][1] - m[1]) * 0.27], String(k), { k: 0, rozmir: 13 });
    }
    s += napys([c[0], c[1] + R + 15], `${n} ${slovo(n, 'сторона', 'сторони', 'сторін')}`, { k: 1, rozmir: 14 });
    s += napys([c[0], c[1] + R + 33], `${n - 2} ${slovo(n - 2, 'трикутник', 'трикутники', 'трикутників')}`, { k: 2, rozmir: 14 });
  });
  const opys = ns.map((n) => `${nazvaKutnyka(n)} поділено на ${n - 2} ${slovo(n - 2, 'трикутник', 'трикутники', 'трикутників')}`).join('; ');
  return svg(KROK * Math.min(2, ns.length), VYSOTA * Math.ceil(ns.length / 2), `Діагоналі з однієї вершини: ${opys}`, s);
}
