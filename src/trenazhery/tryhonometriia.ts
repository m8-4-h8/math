// Наближені обчислення із синусом, косинусом і тангенсом (8 і 9 клас): значення з таблиці в тисячних, їх запис, округлення
// відповіді, яке не залежить від того, скільки знаків брала дитина по дорозі.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { desZNuliamy, tdes } from './dopomoha.ts';

export type Funktsiia = 'sin' | 'cos' | 'tg';
export const RAD = Math.PI / 180;
export const tochno = (fn: Funktsiia, kut: number) => (fn === 'sin' ? Math.sin(kut * RAD) : fn === 'cos' ? Math.cos(kut * RAD) : Math.tan(kut * RAD));
/** Значення з таблиці в тисячних: sin 40° ≈ 0,643 → 643. */
export const tysiachni = (fn: Funktsiia, kut: number) => Math.round(tochno(fn, kut) * 1000);
export const sinT = (kut: number) => tysiachni('sin', kut);
export const cosT = (kut: number) => tysiachni('cos', kut);
/** Запис значення для формули: 643 → «0{,}643». */
export const tTys = (n: number) => (n === 1000 ? '1' : tdes(n, 3));
/** Запис значення для тексту, з усіма знаками: 700 → «0,700». */
export const zTys = (n: number) => (n === 1000 ? '1' : desZNuliamy(n, 3));
/** «≈ 0,643» або «= 1» для формули. */
export const pryblyzno = (n: number) => (n === 1000 || n === 0 ? `= ${n / 1000}` : `\\approx ${tdes(n, 3)}`);

/**
 * Округлення до десятих (у десятих; `krok = 1` — до цілих), якщо за табличними значеннями (x) і точно (y) виходить те саме
 * і число не лежить біля «половинки» — тоді відповідь не залежить від того, як дитина округлювала по дорозі. Інакше null.
 */
export function doDesiatykh(x: number, y: number, krok = 10): number | null {
  const a = Math.round(x * krok);
  if (a !== Math.round(y * krok)) return null;
  for (const v of [x, y]) {
    const f = v * krok - Math.floor(v * krok);
    if (f > 0.35 && f < 0.65) return null;
  }
  return a;
}
const chysloZ = (vvid: string) => {
  const m = vvid.replace(/\s/g, '').replace(',', '.').match(/^[≈~]?(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : NaN;
};
/** Чи введено саме це число (можна зі знаком «≈»). */
export const perevirkaChysla = (znach: number) => (vvid: string) => Math.abs(chysloZ(vvid) - znach) < 1e-9;
