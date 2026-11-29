// Спільні помічники для тренажерів про квадратні рівняння (8 клас, § 20–22): запис рівняння ax² + bx + c = 0 для
// формули, дискримінант і корені з кроками. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { tvidpovidDrib } from './dopomoha.ts';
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
