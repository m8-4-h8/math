// Метод інтервалів (10 клас): вираз із множників у чисельнику й знаменнику (запис, значення, нулі), розв'язки нерівності
// f(x) ∨ 0 — скільки завгодно проміжків і окремих точок — і вісь зі знаками (`osZnakiv`). Розв'язки рахуємо за знаком самої
// функції, тож так само працюють і ірраціональні нерівності: де виразу немає, там f(x) = NaN.
// Спільне для компонентів OsZnakiv, ZnakyMnozhnykiv і генераторів metod-intervaliv, irratsionalni-nerivnosti.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { FORMULA, liniinyi, TEKST } from './irratsionalni.ts';
import type { ZnakNerivnosti } from './kvadratni.ts';
import { chysloP, nalezhyt, tekstPromizku, type Promizhok } from './promizhky.ts';

/** Множник (kx − k·nul)^stepin: k = 1 — «x − 3», k = −1 — «3 − x», k = 2 — «2x − 6». `znam` — стоїть у знаменнику. */
export interface Mnozhnyk {
  nul: number;
  k?: number;
  stepin?: number;
  znam?: boolean;
}

const MALI = ['', '', '²', '³', '⁴', '⁵', '⁶'];

/** Основа множника без степеня: «x − 3», «3 − x», «x». */
export const osnova = ({ nul, k = 1 }: Mnozhnyk, tex = false) => liniinyi(k, -k * nul || 0, tex ? FORMULA : TEKST);

/** Добуток множників: «x(x − 3)²(x + 1)»; один множник без степеня — без дужок. */
function dobutok(ms: Mnozhnyk[], tex: boolean) {
  return [...ms]
    .sort((a, b) => Number(osnova(b) === 'x') - Number(osnova(a) === 'x'))
    .map((m) => {
      const [o, n] = [osnova(m, tex), m.stepin ?? 1];
      const st = n === 1 ? '' : tex ? `^{${n}}` : MALI[n];
      return o === 'x' ? `x${st}` : ms.length > 1 || n > 1 ? `(${o})${st}` : o;
    })
    .join('');
}

/** Увесь вираз: для формули — «\frac{(x + 2)(x - 1)}{x - 4}», для тексту — «(x + 2)(x − 1)/(x − 4)». */
export function zapysVyrazu(ms: Mnozhnyk[], tex = false) {
  const [chys, znam] = [ms.filter((m) => !m.znam), ms.filter((m) => m.znam)];
  const ch = chys.length ? dobutok(chys, tex) : '1';
  if (!znam.length) return ch;
  const zn = dobutok(znam, tex);
  if (tex) return `\\frac{${ch}}{${zn}}`;
  const uDuzhky = (s: string, skilky: number) => (skilky === 1 && / /.test(s) && !s.startsWith('(') ? `(${s})` : s);
  return `${uDuzhky(ch, chys.length)}/${znam.length > 1 ? `(${zn})` : uDuzhky(zn, 1)}`;
}

/** Значення виразу; там, де знаменник дорівнює нулю, — NaN. */
export const znachennia = (ms: Mnozhnyk[], x: number) =>
  ms.reduce((z, { nul, k = 1, stepin = 1, znam }) => {
    const v = (k * (x - nul)) ** stepin;
    return znam ? (v === 0 ? NaN : z / v) : z * v;
  }, 1);

/** Нулі чисельника й знаменника за зростанням: вони ділять вісь на інтервали. */
export const nuliVyrazu = (ms: Mnozhnyk[]) => [...new Set(ms.map((m) => m.nul))].sort((a, b) => a - b);

/** По одному числу з кожного інтервалу, на які точки `xs` ділять вісь: нуль, якщо він там є, інакше ціле посередині. */
export function probni(xs: number[]) {
  const mizh = (a: number, b: number) => {
    if (a < 0 && b > 0) return 0;
    const s = (a + b) / 2;
    const tsile = [Math.floor(s), Math.ceil(s)].find((v) => v > a && v < b);
    return tsile ?? Math.round(s * 1000) / 1000;
  };
  if (!xs.length) return [0];
  const [p, o] = [xs[0], xs[xs.length - 1]];
  return [p > 0 ? 0 : Math.ceil(p) - 1, ...xs.slice(1).map((x, i) => mizh(xs[i], x)), o < 0 ? 0 : Math.floor(o) + 1];
}

const NUL = 1e-9;
/** Знак числа: 1, −1, 0; якщо значення не існує — null. */
export const znakChysla = (y: number) => (!Number.isFinite(y) ? null : Math.abs(y) < NUL ? 0 : y > 0 ? 1 : -1);
/** Знаки функції на інтервалах, на які точки `xs` ділять вісь. */
export const znakyIntervaliv = (f: (x: number) => number, xs: number[]) => probni(xs).map((x) => znakChysla(f(x)) as 1 | -1 | null);
/** Чи справджується y ∨ 0; якщо значення не існує — ні. */
export const pidkhodyt = (y: number, znak: ZnakNerivnosti) => {
  const z = znakChysla(y);
  return z === null ? false : z === 0 ? znak.length === 2 : z > 0 === (znak[0] === '>');
};

/**
 * Розв'язки нерівності f(x) ∨ 0 за зростанням; окрема точка — проміжок з однаковими кінцями. `xs` — усі точки, де знак може
 * змінитися: нулі функції, нулі знаменника, межі області визначення.
 */
export function rozviazkyIntervaliv(f: (x: number) => number, xs: number[], znak: ZnakNerivnosti): Promizhok[] {
  const vInterv = probni(xs).map((x) => pidkhodyt(f(x), znak));
  const vTochtsi = xs.map((x) => pidkhodyt(f(x), znak));
  const chastyny: Promizhok[] = [];
  let p: Promizhok | null = null;
  const zakryty = (x: number, vkl: boolean) => {
    if (p) chastyny.push({ ...p, do_: x, doVkl: vkl });
    p = null;
  };
  vInterv.forEach((tak, i) => {
    if (tak && !p) p = { vid: i === 0 ? null : xs[i - 1], do_: null, vidVkl: i > 0 && vTochtsi[i - 1], doVkl: false };
    if (i === xs.length) {
      if (p) chastyny.push(p);
      return;
    }
    if (!vTochtsi[i]) zakryty(xs[i], false);
    else if (!vInterv[i + 1]) {
      if (p) zakryty(xs[i], true);
      else chastyny.push({ vid: xs[i], do_: xs[i], vidVkl: true, doVkl: true });
    }
  });
  return chastyny;
}

const tochkoiu = (p: Promizhok) => p.vid !== null && p.vid === p.do_;

/** «(−∞; −2) ∪ (1; 4]», «{1} ∪ [4; +∞)», «розв'язків немає». */
export const tekstChastyn = (chastyny: Promizhok[], tex = false) =>
  chastyny.length
    ? chastyny.map((p) => (tochkoiu(p) ? (tex ? `\\{${chysloP(p.vid!, true)}\\}` : `{${chysloP(p.vid!)}}`) : tekstPromizku(p, tex))).join(tex ? ' \\cup ' : ' ∪ ')
    : "розв'язків немає";

export const nalezhytChastynam = (chastyny: Promizhok[], x: number) => chastyny.some((p) => nalezhyt(p, x));

/** Цілі розв'язки від `vid` до `do_` включно. */
export const tsiliChastyn = (chastyny: Promizhok[], vid: number, do_: number) =>
  Array.from({ length: Math.floor(do_) - Math.ceil(vid) + 1 }, (_, i) => Math.ceil(vid) + i).filter((x) => nalezhytChastynam(chastyny, x));

// ——— Вісь зі знаками ———

export interface OsZnakivOpts {
  /** Точки на осі за зростанням (не в масштабі): зафарбована (`vkl`), порожня чи без рішення — сіра риска. */
  tochky: { x: number; vkl?: boolean }[];
  /** Знак на кожному інтервалі (їх на один більше, ніж точок): null — виразу там немає, '?' — питаємо, '' — ще не визначено. */
  znaky: (1 | -1 | null | '?' | '')[];
  /** Розв'язки — синя смуга на осі, окрема точка — синє кільце. */
  rozviazky?: Promizhok[];
  /** Пробні числа під інтервалами. */
  proby?: (number | null)[];
  /** aria-label; у завданнях не має видавати відповідь. */
  opys: string;
}

const r1 = (v: number) => v.toFixed(1);
const W = 320;
const POLE = 8;
/** Висота дужки над віссю. */
const DUHA = 24;

/**
 * Вісь x з точками й дужками над інтервалами: зелена дужка зі знаком «+», червона — зі знаком «−», як у зошиті. Під віссю —
 * числа точок і, якщо треба, пробні числа. Там, де виразу немає, вісь пунктирна, а замість знака — «немає».
 */
export function osZnakiv({ tochky, znaky, rozviazky, proby, opys }: OsZnakivOpts) {
  if (znaky.length !== tochky.length + 1) throw new Error('osZnakiv: знаків має бути на один більше, ніж точок');
  const d = (W - 2 * POLE) / znaky.length;
  const Y0 = 56;
  const H = proby ? 100 : 80;
  const X = (i: number) => POLE + d * (i + 1);
  const mezhi = (i: number): [number, number] => [i === 0 ? POLE : X(i - 1), i === tochky.length ? W - POLE : X(i)];
  let s = '';

  // Розв'язки — смуга на осі; кінці показують самі точки.
  const nomer = (x: number) => tochky.findIndex((t) => t.x === x);
  for (const p of rozviazky ?? []) {
    if (tochkoiu(p)) continue;
    const [a, b] = [p.vid === null ? POLE - 4 : X(nomer(p.vid)), p.do_ === null ? W - POLE - 2 : X(nomer(p.do_))];
    s += `<line x1="${r1(a)}" y1="${Y0}" x2="${r1(b)}" y2="${Y0}" stroke="var(--ill-1)" stroke-width="9" stroke-opacity="0.45"/>`;
  }

  // Вісь: там, де виразу немає, — пунктир.
  znaky.forEach((z, i) => {
    const [a, b] = mezhi(i);
    s += `<line x1="${r1(i === 0 ? POLE - 4 : a)}" y1="${Y0}" x2="${r1(i === tochky.length ? W - 8 : b)}" y2="${Y0}" stroke="var(${z === null ? '--ill-muted' : '--ill-ink'})" stroke-width="1.8"${z === null ? ' stroke-dasharray="4 4"' : ''}/>`;
  });
  s += `<path d="M ${W - 2} ${Y0} l -9 -4.5 v 9 z" fill="var(--ill-ink)"/><text x="${W - 7}" y="${Y0 + 19}" text-anchor="middle" font-size="13" font-style="italic" fill="var(--ill-ink)">x</text>`;

  // Дужки й знаки.
  znaky.forEach((z, i) => {
    const [a, b] = mezhi(i);
    const c = (a + b) / 2;
    if (z === null) {
      s += `<text x="${r1(c)}" y="${Y0 - 10}" text-anchor="middle" font-size="12.5" fill="var(--ill-muted)">немає</text>`;
      return;
    }
    const kolir = z === 1 ? '--ill-3' : z === -1 ? '--ill-4' : '--ill-muted';
    const [vh, nyz] = [Y0 - DUHA, Y0 - 1];
    const lita = i === 0 || i === tochky.length;
    // Крайні дужки йдуть за малюнок: інтервал там нескінченний.
    const shliakh =
      znaky.length === 1
        ? `M ${r1(a)} ${vh} H ${r1(b)}`
        : lita
          ? i === 0
            ? `M ${r1(b)} ${nyz} C ${r1(b - 5)} ${vh + 6} ${r1(b - d * 0.4)} ${vh} ${r1(a)} ${vh}`
            : `M ${r1(a)} ${nyz} C ${r1(a + 5)} ${vh + 6} ${r1(a + d * 0.4)} ${vh} ${r1(b)} ${vh}`
          : `M ${r1(a)} ${nyz} C ${r1(a + 7)} ${vh - 7} ${r1(b - 7)} ${vh - 7} ${r1(b)} ${nyz}`;
    s += `<path d="${shliakh}" fill="none" stroke="var(${kolir})" stroke-width="2.4" stroke-linecap="round"${z === '?' || z === '' ? ' stroke-dasharray="5 4"' : ''}/>`;
    if (z !== '')
      s += `<text x="${r1(c)}" y="${vh - 7}" text-anchor="middle" font-size="${z === '?' ? 18 : 22}" font-weight="700" fill="var(${z === '?' ? '--ill-2' : kolir})">${z === 1 ? '+' : z === -1 ? '−' : '?'}</text>`;
  });

  // Точки й числа під ними.
  tochky.forEach((t, i) => {
    const x = r1(X(i));
    if ((rozviazky ?? []).some((p) => tochkoiu(p) && p.vid === t.x)) s += `<circle cx="${x}" cy="${Y0}" r="10" fill="none" stroke="var(--ill-1)" stroke-width="3"/>`;
    s +=
      t.vkl === undefined
        ? `<line x1="${x}" y1="${Y0 - 6}" x2="${x}" y2="${Y0 + 6}" stroke="var(--ill-ink)" stroke-width="2"/>`
        : `<circle cx="${x}" cy="${Y0}" r="5" fill="var(${t.vkl ? '--ill-ink' : '--ill-paper'})" stroke="var(--ill-ink)" stroke-width="2.2"/>`;
    s += `<text x="${x}" y="${Y0 + 22}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ill-ink)">${chysloP(t.x)}</text>`;
  });

  // Пробні числа: точка на осі й підпис нижче.
  proby?.forEach((v, i) => {
    if (v === null) return;
    const [a, b] = mezhi(i);
    const c = r1((a + b) / 2);
    s += `<circle cx="${c}" cy="${Y0}" r="2.8" fill="var(--ill-2)"/><line x1="${c}" y1="${Y0 + 6}" x2="${c}" y2="${Y0 + 28}" stroke="var(--ill-2)" stroke-width="1.2" stroke-dasharray="3 3"/><text x="${c}" y="${Y0 + 41}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ill-2)">${chysloP(v)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${opys}">${s}</svg>`;
}
