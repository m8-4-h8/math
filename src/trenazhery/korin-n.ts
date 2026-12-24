// Корінь n-го степеня (10 клас, § 3–6): запис у TeX і список степенів, які варто впізнавати з першого погляду.
// Спільне для генераторів тем про корені, степінь з раціональним показником та ірраціональні рівняння.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { tz } from './alhebra.ts';
import { ch, skorotyty, tdrib, type Vypadok } from './dopomoha.ts';

/** «\sqrt[3]{-8}»; для n = 2 показника не пишемо: «\sqrt{49}». */
export const kor = (n: number, vnutri: string | number) => `\\sqrt${n === 2 ? '' : `[${n}]`}{${typeof vnutri === 'number' ? tz(vnutri) : vnutri}}`;

/** «³√8» для підказок і підписів без формул. */
const VERKHNI = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const korTekst = (n: number, vnutri: string | number) =>
  `${n === 2 ? '' : [...String(n)].map((c) => VERKHNI[Number(c)]).join('')}√${typeof vnutri === 'number' ? (vnutri < 0 ? `(−${-vnutri})` : vnutri) : vnutri}`;
/** «2⁴» текстом. */
export const stepinTekst = (b: number | string, n: number) => `${typeof b === 'number' && b < 0 ? `(−${-b})` : b}${[...String(n)].map((c) => VERKHNI[Number(c)]).join('')}`;

/** Показник у TeX: «^{\tfrac{2}{3}}», «^{-\tfrac{1}{2}}», «^{2}», для 1 — порожньо. З \tfrac цифри дробу такі самі, як у цілому показнику. */
export function pok(m: number, n = 1) {
  const [a, b] = skorotyty(m, n);
  if (b === 1) return a === 1 ? '' : `^{${a}}`;
  return `^{${tdrib(a, b).replace('\\frac', '\\tfrac')}}`;
}
/** Показник текстом: «2/3», «−1/2». */
export const pokT = (m: number, n: number) => {
  const [a, b] = skorotyty(m, n);
  return b === 1 ? ch(a) : `${ch(a)}/${b}`;
};

/** Назва кореня за його показником: 3 → «кубічний корінь». */
export const KORENEM: Record<number, string> = { 2: 'квадратний корінь', 3: 'кубічний корінь', 4: 'корінь четвертого степеня', 5: "корінь п'ятого степеня", 6: 'корінь шостого степеня' };

/** Основи b, степені яких bⁿ зручно впізнавати. */
export const OSNOVY: Record<number, number[]> = {
  2: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  3: [2, 3, 4, 5, 6, 7, 8, 9, 10],
  4: [2, 3, 4, 5, 6, 10],
  5: [2, 3, 4, 10],
  6: [2, 3, 10],
  7: [2],
  8: [2],
  10: [2],
};

/** Випадковий «гарний» степінь: показник n зі списку й основа b (додатна). */
export function harnyiStepin(r: Vypadok, pokaznyky: number[] = [3, 3, 4, 4, 5, 6], maks = 10 ** 6) {
  for (;;) {
    const n = r.vybir(pokaznyky);
    const b = r.vybir(OSNOVY[n]);
    if (b ** n <= maks) return { n, b, a: b ** n };
  }
}

/** Найбільше ціле, n-й степінь якого не більший за a. */
export function tsilaChastynaKorenia(a: number, n: number) {
  let b = 0;
  while ((b + 1) ** n <= a) b++;
  return b;
}

/** Найбільше k, для якого kⁿ ділить a: 54, n = 3 → 3 (54 = 27 · 2). */
export function vynesty(a: number, n: number): [number, number] {
  for (let k = tsilaChastynaKorenia(a, n); k > 1; k--) if (a % k ** n === 0) return [k, a / k ** n];
  return [1, a];
}
