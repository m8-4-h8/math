// Спільне для тренажерів про послідовності (9 клас, § 15–17): індекси звичайним текстом («a₂₀»), щоб перевірка
// рівностей не читала номер члена як число, і підстановка номера у формулу n-го члена.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { tz, type Mnohochlen } from './alhebra.ts';

const PIDRIADNI: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  n: 'ₙ', k: 'ₖ', m: 'ₘ', '+': '₊', '-': '₋', '−': '₋',
};

/** Індекс звичайним текстом: 20 → «₂₀», «n+1» → «ₙ₊₁». */
export const ind = (n: number | string) =>
  String(n)
    .replace(/\s/g, '')
    .split('')
    .map((c) => PIDRIADNI[c] ?? c)
    .join('');

/** Член послідовності звичайним текстом: chl('a', 20) → «a₂₀». */
export const chl = (bukva: string, n: number | string) => bukva + ind(n);

/** Члени через крапку з комою: «2; 4; 7; 10». */
export const perelik = (chleny: string[]) => chleny.join('; ');

/**
 * Підстановка номера m у многочлен від n для формули: [−5, −8, 1], 7 → «7^{2} - 8 \cdot 7 - 5 = 49 - 56 - 5 = -12».
 * Якщо проміжний рядок нічого не додає (одна дія), він пропускається.
 */
export function pidstav(p: Mnohochlen, m: number) {
  const ryadok1: string[] = [];
  const ryadok2: number[] = [];
  for (let st = p.length - 1; st >= 0; st--) {
    const k = p[st];
    if (!k) continue;
    const a = Math.abs(k);
    const stepin = st === 0 ? '' : st === 1 ? `${m}` : `${m}^{${st}}`;
    const zapys = st === 0 ? `${a}` : a === 1 ? stepin : `${a} \\cdot ${stepin}`;
    ryadok1.push(ryadok1.length ? `${k < 0 ? '-' : '+'} ${zapys}` : `${k < 0 ? '-' : ''}${zapys}`);
    ryadok2.push(k * m ** st);
  }
  const rez = ryadok2.reduce((s, v) => s + v, 0);
  const r2 = ryadok2.map((v, i) => (i ? `${v < 0 ? '-' : '+'} ${Math.abs(v)}` : tz(v))).join(' ');
  const r1 = ryadok1.join(' ');
  const lantsiuh = [r1];
  if (r2 !== r1 && ryadok2.length > 1) lantsiuh.push(r2);
  if (tz(rez) !== lantsiuh[lantsiuh.length - 1]) lantsiuh.push(tz(rez));
  return lantsiuh.join(' = ');
}

const NADRIADNI: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  n: 'ⁿ', k: 'ᵏ', '+': '⁺', '-': '⁻', '−': '⁻',
};

/** Показник степеня звичайним текстом: 5 → «⁵», «n−1» → «ⁿ⁻¹». */
export const stp = (n: number | string) =>
  String(n)
    .replace(/\s/g, '')
    .split('')
    .map((c) => NADRIADNI[c] ?? c)
    .join('');

// ——— Дроби для геометричної прогресії (§ 18, 20): знаменник q буває 1/2, −1/3, 3/2 ———

/** Раціональне число [чисельник, знаменник]: знаменник додатний, дріб нескоротний. */
export type Drib = [number, number];

const nsdD = (a: number, b: number): number => (b === 0 ? Math.abs(a) : nsdD(b, a % b));

export function dr(c: number, z = 1): Drib {
  const k = (nsdD(c, z) || 1) * (z < 0 ? -1 : 1);
  return [c / k + 0, z / k];
}
export const dMnozh = (a: Drib, b: Drib) => dr(a[0] * b[0], a[1] * b[1]);
export const dDil = (a: Drib, b: Drib) => dr(a[0] * b[1], a[1] * b[0]);
export const dDod = (a: Drib, b: Drib) => dr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const dVidn = (a: Drib, b: Drib) => dDod(a, [-b[0], b[1]]);
export const dStepin = (a: Drib, k: number) => dr(a[0] ** k, a[1] ** k);
export const tsile = (a: Drib) => a[1] === 1;

/** Для формули: −5 → «-5», 12345 → «12\ 345», −1/9 → «-\frac{1}{9}». */
export function dTex(a: Drib) {
  const s = String(Math.abs(a[0]));
  const c = s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\ ');
  return (a[0] < 0 ? '-' : '') + (a[1] === 1 ? c : `\\frac{${c}}{${a[1]}}`);
}
/** Множник у добутку: від'ємне — у дужках. */
export const dTexM = (a: Drib) => (a[0] < 0 ? `(${dTex(a)})` : dTex(a));
/** Основа степеня: від'ємне або дріб — у дужках. */
export const dTexS = (a: Drib) => (a[0] < 0 || a[1] !== 1 ? `(${dTex(a)})` : dTex(a));

/** Звичайним текстом: −1/9 → «−1/9», 12345 → «12 345». */
export function dTekst(a: Drib) {
  const s = String(Math.abs(a[0]));
  const c = s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (a[0] < 0 ? '−' : '') + c + (a[1] === 1 ? '' : `/${a[1]}`);
}
