// Правильні многокутники для тем і тренажерів 9 класу: правильний n-кутник з центром O, описане і вписане кола,
// радіус R до вершини, радіус r вписаного кола до середини сторони, центральний, внутрішній і зовнішній кути, поділ
// на рівнобедрені трикутники, ряд правильних многокутників з підписами. Повертає SVG-рядок: його вставляють і
// компонент PravylnyiMnohokutnyk, і тренажери (поле `malunok`). Невідоме підписуємо «?», тож малюнок не видає відповідь.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, duga, kontur, napys, pidpysStorony, priamyi, svg, tochka, vidrizok } from './trykutnyky.ts';

const rad = (g: number) => (g * Math.PI) / 180;
const INDEKSY = '₀₁₂₃₄₅₆₇₈₉';
const indeks = (i: number) => String(i).split('').map((c) => INDEKSY[Number(c)]).join('');

export interface PravylnyiOpts {
  /** Кількість сторін. */
  n: number;
  /** Описане коло (зелене). */
  opysane?: boolean;
  /** Вписане коло (помаранчеве). */
  vpysane?: boolean;
  /** Точка O — центр многокутника. */
  tsentr?: boolean;
  /** Радіус OA₂ описаного кола з цим підписом ('' — без підпису). */
  R?: string;
  /** Радіус OK вписаного кола до середини сторони A₁A₂ (з прямим кутом) з цим підписом. */
  r?: string;
  /** Підпис сторони A₁A₂. */
  a?: string;
  /** Центральний кут A₁OA₂ з цим підписом. */
  tsentralnyi?: string;
  /** Половина центрального кута — кут KOA₂ між радіусами r і R — з цим підписом. */
  polovyna?: string;
  /** Кут многокутника при вершині A₂ з цим підписом. */
  vnutrishnii?: string;
  /** Зовнішній кут при вершині A₂ (сторону A₁A₂ продовжено) з цим підписом. */
  zovnishnii?: string;
  /** Радіуси до всіх вершин — n рівних рівнобедрених трикутників. */
  trykutnyky?: boolean;
  /** Діагоналі з вершини A₁ — поділ на n − 2 трикутники (сума кутів). */
  zVershyny?: boolean;
  /** Букви A₁, A₂, …, Aₙ. */
  litery?: boolean;
  W?: number;
  H?: number;
}

/** Вершини правильного n-кутника: сторона A₁A₂ — унизу горизонтально (y — донизу). */
function vershyny(n: number, c: P, R: number): P[] {
  return Array.from({ length: n }, (_, k) => {
    const g = rad(270 - 180 / n + (360 * k) / n);
    return [c[0] + R * Math.cos(g), c[1] - R * Math.sin(g)] as P;
  });
}

export function pravylnyi(o: PravylnyiOpts) {
  const { n } = o;
  const W = o.W ?? 300;
  const H = o.H ?? 230;
  const zov = o.zovnishnii !== undefined;
  // Зовнішній кут потребує місця праворуч: центр зсуваємо ліворуч.
  const R = Math.min((H - 50) / 2, (W - (zov ? 110 : 60)) / 2);
  const c: P = [W / 2 - (zov ? 30 : 0), H / 2 + (o.litery ? 2 : 0)];
  const v = vershyny(n, c, R);
  const rr = R * Math.cos(Math.PI / n);
  const K: P = [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2];
  const kol = (p?: string, k = 2) => (p === '?' ? 4 : k);
  let tilo = '';
  const opys: string[] = [`Правильний ${n}-кутник`];
  if (o.opysane) {
    tilo += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${R.toFixed(1)}" fill="none" stroke="var(--ill-3)" stroke-width="2.2"/>`;
    opys.push('описане коло');
  }
  tilo += kontur(v, 1);
  if (o.vpysane) {
    tilo += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${rr.toFixed(1)}" fill="none" stroke="var(--ill-2)" stroke-width="2.2"/>`;
    opys.push('вписане коло');
  }
  if (o.zVershyny) {
    for (let k = 2; k < n - 1; k++) tilo += vidrizok(v[0], v[k], { k: 2, tovshch: 1.6, shtrykh: true });
    const m = n - 2;
    const slovo = m % 10 >= 2 && m % 10 <= 4 && (m % 100 < 12 || m % 100 > 14) ? 'трикутники' : 'трикутників';
    opys.push(`діагоналі з вершини A${indeks(1)} ділять його на ${m} ${slovo}`);
  }
  if (o.trykutnyky) {
    for (const p of v) tilo += vidrizok(c, p, { k: 0, tovshch: 1.4, shtrykh: true });
    opys.push(`центр сполучено з усіма вершинами — ${n} рівних рівнобедрених трикутників`);
  }
  if (o.tsentralnyi !== undefined) {
    tilo += vidrizok(c, v[0], { k: 3, tovshch: 2 }) + vidrizok(c, v[1], { k: 3, tovshch: 2 });
    tilo += duga(c, v[0], v[1], { k: kol(o.tsentralnyi), r: n <= 4 ? 22 : 26, pidpys: o.tsentralnyi || undefined });
    opys.push(`центральний кут A${indeks(1)}OA${indeks(2)}${o.tsentralnyi && o.tsentralnyi !== '?' ? ` = ${o.tsentralnyi}` : ''}`);
  }
  if (o.R !== undefined) {
    tilo += vidrizok(c, v[1], { k: 3, tovshch: 2.4 });
    if (o.R) tilo += pidpysStorony(c, v[1], o.R, v[0], kol(o.R, 3));
    opys.push(`радіус описаного кола OA${indeks(2)}${o.R && o.R !== '?' ? ` = ${o.R}` : ''}`);
  }
  if (o.r !== undefined) {
    tilo += vidrizok(c, K, { k: 2, tovshch: 2.4 }) + priamyi(K, c, v[1], 2);
    // Підпис r — нижче середини OK, ліворуч: біля центра стоять дуги кутів.
    if (o.r) tilo += napys([c[0] + (K[0] - c[0]) * 0.68 - 12 - o.r.length * 3, c[1] + (K[1] - c[1]) * 0.68], o.r, { k: kol(o.r) });
    opys.push(`радіус вписаного кола OK до середини сторони${o.r && o.r !== '?' ? ` = ${o.r}` : ''}`);
  }
  if (o.a) {
    // Якщо є точка K, підпис сторони зсуваємо до A₂, щоб не налізти на букву K.
    if (o.r !== undefined) tilo += napys([v[0][0] + (v[1][0] - v[0][0]) * 0.78, v[0][1] + 15], o.a, { k: kol(o.a, 1) });
    else tilo += pidpysStorony(v[0], v[1], o.a, c, kol(o.a, 1));
    if (o.a !== '?') opys.push(`сторона ${o.a}`);
  }
  if (o.polovyna !== undefined) {
    // Кут вузький (180° : n), тож дугу беремо більшу — підпис стає туди, де промені вже розійшлися.
    tilo += duga(c, K, v[1], { k: kol(o.polovyna, 3), r: 34, pidpys: o.polovyna || undefined });
    opys.push(`кут між радіусами OK і OA${indeks(2)}${o.polovyna && o.polovyna !== '?' ? ` = ${o.polovyna}` : ''}`);
  }
  if (o.vnutrishnii !== undefined) {
    tilo += duga(v[1], v[2], v[0], { k: kol(o.vnutrishnii), r: 20, pidpys: o.vnutrishnii || undefined });
    opys.push(`кут многокутника при вершині A${indeks(2)}${o.vnutrishnii && o.vnutrishnii !== '?' ? ` = ${o.vnutrishnii}` : ''}`);
  }
  if (zov) {
    const kin: P = [v[1][0] + 70, v[1][1]]; // A₁A₂ горизонтальна, A₂ — праворуч
    tilo += vidrizok(v[1], kin, { k: 0, tovshch: 2, shtrykh: true });
    tilo += duga(v[1], kin, v[2], { k: kol(o.zovnishnii, 3), r: 24, pidpys: o.zovnishnii || undefined });
    opys.push(`сторону A${indeks(1)}A${indeks(2)} продовжено, позначено зовнішній кут${o.zovnishnii && o.zovnishnii !== '?' ? ` = ${o.zovnishnii}` : ''}`);
  }
  if (o.tsentr || o.R !== undefined || o.r !== undefined || o.tsentralnyi !== undefined || o.trykutnyky) {
    tilo += tochka(c);
    // Букву O ставимо над центром, ліворуч: там немає ліній до сторони A₁A₂.
    tilo += napys([c[0] - 11, c[1] - 11], 'O', { k: 0, rozmir: 14, kursyv: true });
  }
  if (o.r !== undefined) tilo += tochka(K) + napys([K[0] - 10, K[1] + 14], 'K', { k: 0, rozmir: 14, kursyv: true });
  if (o.litery) {
    v.forEach((p, i) => {
      const u: P = [(p[0] - c[0]) / R, (p[1] - c[1]) / R];
      tilo += tochka(p) + napys([p[0] + u[0] * 16, p[1] + u[1] * 15], `A${indeks(i + 1)}`, { k: 0, rozmir: 14, kursyv: true });
    });
  }
  return svg(W, H, opys.join('; '), tilo);
}

/** Ряд правильних многокутників з підписами під кожним (до двох рядків). */
export function ryadPravylnykh(ns: number[], pidpysy: string[][] = []) {
  const W = 330;
  const krok = W / ns.length;
  const R = Math.min(krok / 2 - 5, 34);
  const ryadky = Math.max(0, ...pidpysy.map((p) => p.length));
  const H = 2 * R + 18 + ryadky * 16;
  let tilo = '';
  ns.forEach((n, i) => {
    const c: P = [krok * (i + 0.5), R + 6];
    tilo += kontur(vershyny(n, c, R), 1);
    (pidpysy[i] ?? []).forEach((t, j) => {
      tilo += napys([c[0], 2 * R + 20 + j * 16], t, { k: j ? 2 : 0, rozmir: j ? 12 : 11 });
    });
  });
  const opys = ns.map((n, i) => `правильний ${n}-кутник${pidpysy[i]?.length ? ` (${pidpysy[i].join(', ')})` : ''}`).join('; ');
  return svg(W, H, `Ряд правильних многокутників: ${opys}`, tilo);
}
