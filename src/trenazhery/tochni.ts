// Точні значення sin, cos, tg, ctg кутів, кратних 30° і 45° (будь-який знак і скільки завгодно повних обертів), запис кута
// через π, чверть кута, формули зведення. Спільне для тем тригонометрії 10 класу. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { nsd, type Vypadok } from './dopomoha.ts';

export type Fn = 'sin' | 'cos' | 'tg' | 'ctg';
export const FUNKTSII: readonly Fn[] = ['sin', 'cos', 'tg', 'ctg'];
export const TEXF: Record<Fn, string> = { sin: '\\sin', cos: '\\cos', tg: '\\tg', ctg: '\\ctg' };

/** Число z·√n/d: −1/2 — {z: −1, n: 1, d: 2}, √3 — {z: 1, n: 3, d: 1}, √2/2 — {z: 1, n: 2, d: 2}, нуль — {z: 0, n: 1, d: 1}. */
export interface Tochne {
  z: -1 | 0 | 1;
  n: 1 | 2 | 3;
  d: 1 | 2 | 3;
}
const NUL: Tochne = { z: 0, n: 1, d: 1 };
// Перша чверть: синус і тангенс.
const SIN: Record<number, Tochne> = { 0: NUL, 30: { z: 1, n: 1, d: 2 }, 45: { z: 1, n: 2, d: 2 }, 60: { z: 1, n: 3, d: 2 }, 90: { z: 1, n: 1, d: 1 } };
const TG: Record<number, Tochne | null> = { 0: NUL, 30: { z: 1, n: 3, d: 3 }, 45: { z: 1, n: 1, d: 1 }, 60: { z: 1, n: 3, d: 1 }, 90: null };

/** Кут від 0° до 360° (без 360°) з тією самою точкою кола: 750 → 30, −90 → 270. */
export const naKoli = (kut: number) => ((kut % 360) + 360) % 360;
/** Чверть, у якій лежить точка кута: 1–4, або 0, якщо вона на осі. */
export const chvert = (kut: number) => (naKoli(kut) % 90 === 0 ? 0 : Math.floor(naKoli(kut) / 90) + 1);
export const RYMSKI = ['', 'I', 'II', 'III', 'IV'];

const zi = (v: Tochne, znak: number): Tochne => ({ ...v, z: (v.z * znak || 0) as Tochne['z'] });

/** Точне значення функції або null, якщо його не існує (tg 90°, ctg 0°). Кут — кратний 30° або 45°. */
export function znach(f: Fn, kut: number): Tochne | null {
  if (f === 'cos') return znach('sin', kut + 90);
  if (f === 'ctg') return znach('tg', 90 - kut);
  const k = naKoli(kut);
  const pivoberta = k % 180;
  const hostryi = pivoberta > 90 ? 180 - pivoberta : pivoberta;
  if (!(hostryi in SIN)) throw new Error(`znach: ${kut}° немає в таблиці`);
  if (f === 'sin') return zi(SIN[hostryi], k > 180 ? -1 : 1);
  const t = TG[hostryi];
  return t && zi(t, pivoberta > 90 ? -1 : 1);
}

const korin = (v: Tochne, k: (n: number) => string) => (v.n === 1 ? '1' : k(v.n));
/** Запис для формули: «-\frac{\sqrt{3}}{2}», «\sqrt{3}», «0». */
export function texZ(v: Tochne) {
  if (!v.z) return '0';
  const n = korin(v, (x) => `\\sqrt{${x}}`);
  return (v.z < 0 ? '-' : '') + (v.d === 1 ? n : `\\frac{${n}}{${v.d}}`);
}
/** Запис для тексту: «−√3/2», «1/2». */
export function tekstZ(v: Tochne) {
  if (!v.z) return '0';
  const n = korin(v, (x) => `√${x}`);
  return (v.z < 0 ? '−' : '') + (v.d === 1 ? n : `${n}/${v.d}`);
}
export const chysloZ = (v: Tochne) => (v.z * Math.sqrt(v.n)) / v.d;
/** Чи раціональне значення: 0, ±1/2, ±1. */
export const racionalne = (v: Tochne) => v.n === 1;
/** Квадрат значення — дріб [чисельник, знаменник]: (√3/2)² = 3/4. */
export function kvadratZ(v: Tochne): [number, number] {
  if (!v.z) return [0, 1];
  const [a, b] = [v.n, v.d * v.d];
  const k = nsd(a, b);
  return [a / k, b / k];
}

// ——— Кути через π ———

/** Кут у градусах → частка π: 150 → [5, 6]. */
export function chastkaPi(kut: number): [number, number] {
  const k = nsd(kut, 180) || 1;
  return [kut / k, 180 / k];
}
/** Дріб n/d, помножений на π, для формули: 5π/6 → «\frac{5\pi}{6}», 1 → «\pi», 0 → «0». */
export function texPiDrib(n: number, d: number) {
  if (!n) return '0';
  const m = Math.abs(n) === 1 ? '\\pi' : `${Math.abs(n)}\\pi`;
  return (n < 0 ? '-' : '') + (d === 1 ? m : `\\frac{${m}}{${d}}`);
}
/** Кут у градусах → радіани для формули: 150 → «\frac{5\pi}{6}», 360 → «2\pi». */
export const texPi = (kut: number) => texPiDrib(...chastkaPi(kut));
/** Те саме для тексту: «5π/6», «−π/2», «2π». */
export function tekstPi(kut: number) {
  const [n, d] = chastkaPi(kut);
  if (!n) return '0';
  const m = Math.abs(n) === 1 ? 'π' : `${Math.abs(n)}π`;
  return (n < 0 ? '−' : '') + (d === 1 ? m : `${m}/${d}`);
}

/** Функція з аргументом для формули: «\sin 390°», «\cos(-60°)», «\tg\frac{\pi}{4}», «\sin(-\frac{\pi}{3})». */
export function texFn(f: Fn, arhument: string) {
  if (arhument.startsWith('-')) return /\\frac/.test(arhument) ? `${TEXF[f]}\\left(${arhument}\\right)` : `${TEXF[f]}(${arhument})`;
  return `${TEXF[f]} ${arhument}`;
}

// ——— Формули зведення ———

/** Кут для формул зведення: 90° · k ± α. */
export interface KutZvedennia {
  /** 90, 180, 270 або 360. */
  vid: number;
  znak: 1 | -1;
}
export const KUTY_ZVEDENNIA: readonly KutZvedennia[] = [
  { vid: 90, znak: -1 },
  { vid: 180, znak: -1 },
  { vid: 270, znak: -1 },
  { vid: 360, znak: -1 },
  { vid: 90, znak: 1 },
  { vid: 180, znak: 1 },
  { vid: 270, znak: 1 },
];
/** «90° + α» */
export const nazvaKuta = ({ vid, znak }: KutZvedennia, a = 'α') => `${vid}° ${znak > 0 ? '+' : '−'} ${a}`;

const KOFUNKTSIIA: Record<Fn, Fn> = { sin: 'cos', cos: 'sin', tg: 'ctg', ctg: 'tg' };
/** Формула зведення: на що перетворюється f(90° · k ± α). */
export function zvesty(f: Fn, { vid, znak }: KutZvedennia): { znak: 1 | -1; f: Fn; chvert: number } {
  const chv = chvert(vid + znak * 45);
  const y = chv <= 2 ? 1 : -1;
  const x = chv === 1 || chv === 4 ? 1 : -1;
  return { znak: (f === 'sin' ? y : f === 'cos' ? x : x * y) as 1 | -1, f: vid % 180 ? KOFUNKTSIIA[f] : f, chvert: chv };
}

// ——— Для тренажерів ———

export const NEMA = 'не існує';
/** Точка кола для кутів 0°, 90°, 180°, 270°. */
export const NA_OSI: Record<number, string> = { 0: '(1; 0)', 90: '(0; 1)', 180: '(−1; 0)', 270: '(0; −1)' };

const minus = (v: Tochne) => zi(v, -1);
/** Раціональне значення як відповідь: 1/2 приймаємо і як «0,5», і як «1/2». */
export function vidpovidZ(v: Tochne): string | string[] {
  const z = v.z < 0 ? '−' : '';
  return !v.z ? '0' : v.d === 1 ? `${z}1` : [`${z}0,5`, `${z}1/2`];
}
/** Раціональне значення для формули: «-0{,}5», «1». */
export const texRac = (v: Tochne) => (v.d === 1 ? String(v.z) : `${v.z < 0 ? '-' : ''}0{,}5`);

/** Напис на кнопці: «0», «−1», «$\frac{1}{2}$», «не існує». */
export const knopkaZ = (v: Tochne | null) => (!v ? NEMA : v.n === 1 && v.d === 1 ? String(v.z).replace('-', '−') : `$${texZ(v)}$`);
/** Кнопки для значення з коренем або того, що не існує: правильна, протилежна і дві «сусідні» пастки. */
export function knopkyZ(r: Vypadok, v: Tochne | null): string[] {
  if (!v) return r.peremishaty(['0', '1', '−1', NEMA]);
  const susid: Tochne = v.d === 2 ? { z: 1, n: v.n === 3 ? 1 : 3, d: 2 } : { z: 1, n: 3, d: v.d === 3 ? 1 : 3 };
  return r.peremishaty([v, minus(v), susid, minus(susid)].map(knopkaZ));
}

/** Значення функції як відповідь: раціональне вписують, для кореня — кнопки. */
export function vidpovidT(r: Vypadok, f: Fn, kut: number): { vidpovid: string | string[]; varianty?: string[] } {
  const v = znach(f, kut);
  return v && racionalne(v) ? { vidpovid: vidpovidZ(v) } : { vidpovid: knopkaZ(v), varianty: knopkyZ(r, v) };
}

/** Як відкинути повні оберти: «750° − 2 · 360° = 30°», «−300° + 360° = 60°». Для кута від 0° до 360° — порожньо. */
export function bezObertiv(kut: number) {
  const n = Math.floor(kut / 360);
  const m = Math.abs(n) === 1 ? '' : `${Math.abs(n)} \\cdot `;
  return n ? `$${kut}° ${n > 0 ? '-' : '+'} ${m}360° = ${naKoli(kut)}°$` : '';
}
/** Те саме в радіанах: «13π/6 − 2π = π/6». */
export function bezObertivPi(kut: number) {
  const n = Math.floor(kut / 360);
  return n ? `$${texPi(kut)} ${n > 0 ? '-' : '+'} ${2 * Math.abs(n)}\\pi = ${texPi(naKoli(kut))}$` : '';
}
