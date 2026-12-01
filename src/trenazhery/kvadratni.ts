// Спільні помічники для тренажерів про квадратні рівняння (8 клас, § 20–22): запис рівняння ax² + bx + c = 0 для
// формули, дискримінант і корені з кроками; розв'язки квадратної нерівності (9 клас, § 12).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { tvidpovidDrib } from './dopomoha.ts';
import { chysloP, nalezhyt, tekstMnozhyny, type Mnozhyna } from './promizhky.ts';
import { tz, vd } from './alhebra.ts';

export type Chlen = [number, 0 | 1 | 2];

/** Ліва частина для формули: [[5, 2], [-2, 1], [-7, 0]] → «5x^2 - 2x - 7»; нульові члени пропускаємо. */
export function liva(chleny: Chlen[]) {
  let s = '';
  for (const [k, st] of chleny) {
    if (k === 0) continue;
    const m = Math.abs(k);
    const zn = k < 0 ? (s === '' ? '-' : ' - ') : s === '' ? '' : ' + ';
    s += zn + (st === 0 ? `${m}` : `${m === 1 ? '' : m}${st === 2 ? 'x^2' : 'x'}`);
  }
  return s || '0';
}

/** «5x^2 - 2x - 7 = 0». */
export const rivn = (a: number, b: number, c: number) => `${liva([[a, 2], [b, 1], [c, 0]])} = 0`;

/** Дискримінант з кроками для формули: «D = (-5)^2 - 4 \cdot 1 \cdot 6 = 25 - 24 = 1». */
export function dTeX(a: number, b: number, c: number) {
  const ch4 = 4 * a * c;
  const D = b * b - ch4;
  return `D = ${vd(b)}^2 - 4 \\cdot ${vd(a)} \\cdot ${vd(c)} = ${b * b} ${ch4 < 0 ? '+' : '-'} ${Math.abs(ch4)} = ${tz(D)}`;
}

/** Корені за формулою з кроками (D — повний квадрат, D > 0): «x_1 = \frac{5 - 1}{2} = 2, x_2 = …». */
export function koreniTeX(a: number, b: number, D: number) {
  const s = Math.round(Math.sqrt(D));
  const z = 2 * a;
  const kor = (znak: 1 | -1) => tvidpovidDrib(-b + znak * s, z, false);
  return `$\\sqrt{D} = ${s}$, $x_1 = \\frac{${tz(-b)} - ${s}}{${tz(z)}} = ${kor(-1)}$, $x_2 = \\frac{${tz(-b)} + ${s}}{${tz(z)}} = ${kor(1)}$`;
}

// ——— Квадратна нерівність (9 клас, § 12) ———

export type ZnakNerivnosti = '>' | '<' | '>=' | '<=';
export const ZNAK_TEX: Record<ZnakNerivnosti, string> = { '>': '>', '<': '<', '>=': '\\ge', '<=': '\\le' };
export const ZNAK_TEKST: Record<ZnakNerivnosti, string> = { '>': '>', '<': '<', '>=': '≥', '<=': '≤' };

/**
 * Розв'язки нерівності a·(x − x1)(x − x2) ∨ 0 (два корені), a·(x − x0)² ∨ 0 (один) або тричлена без коренів.
 * `koreni` — нулі тричлена за зростанням; важить лише знак `a`.
 */
export function rozviazkyNerivnosti(a: number, koreni: number[], znak: ZnakNerivnosti): Mnozhyna {
  // «Зовні» — там, де тричлен має знак a; туди потрапляємо, коли знак нерівності збігається зі знаком a.
  const zovni = (a > 0) === (znak[0] === '>');
  const strohyi = znak.length === 1;
  const vsia: Mnozhyna = { vyd: 'promizok', p: { vid: null, do_: null, vidVkl: false, doVkl: false } };
  if (koreni.length === 2) {
    const [x1, x2] = koreni;
    return zovni
      ? { vyd: 'dva', p: { vid: null, do_: x1, vidVkl: false, doVkl: !strohyi }, q: { vid: x2, do_: null, vidVkl: !strohyi, doVkl: false } }
      : { vyd: 'promizok', p: { vid: x1, do_: x2, vidVkl: !strohyi, doVkl: !strohyi } };
  }
  if (koreni.length === 1) {
    const [x0] = koreni;
    if (zovni) return strohyi ? { vyd: 'dva', p: { vid: null, do_: x0, vidVkl: false, doVkl: false }, q: { vid: x0, do_: null, vidVkl: false, doVkl: false } } : vsia;
    return strohyi ? { vyd: 'porozhnia' } : { vyd: 'tochka', v: x0 };
  }
  return zovni ? vsia : { vyd: 'porozhnia' };
}

/** Відповідь словами, як у підручнику: «(−4; 1)», «(−∞; −4) ∪ (1; +∞)», «x = 3», «розв'язків немає». */
export function tekstRozviazkiv(m: Mnozhyna, tex = false) {
  if (m.vyd === 'porozhnia') return "розв'язків немає";
  if (m.vyd === 'tochka') return tex ? `x = ${chysloP(m.v, true)}` : `x = ${chysloP(m.v)}`;
  return tekstMnozhyny(m, tex);
}

/** Чи є число розв'язком (для перевірки «чи належить»). */
export function nalezhytMnozhyni(m: Mnozhyna, v: number) {
  if (m.vyd === 'porozhnia') return false;
  if (m.vyd === 'tochka') return m.v === v;
  if (m.vyd === 'promizok') return nalezhyt(m.p, v);
  return nalezhyt(m.p, v) || nalezhyt(m.q, v);
}
