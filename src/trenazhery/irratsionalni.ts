// Ірраціональні рівняння √(ax + b) = kx + c (10 клас): що дає піднесення до квадрата, який із двох знайдених коренів
// сторонній, і запис лінійного виразу — звичайним текстом чи формулою. Спільне для компонента KorinIPriama і генератора теми.
// Файл не є генератором: генератори лежать у `<N>-klas/`.

export interface Kandydat {
  x: number;
  /** Ліва й права частини початкового рівняння при цьому x. */
  liva: number;
  prava: number;
  /** Квадрати частин рівні, а самі частини — ні: права від'ємна. */
  storonnii: boolean;
}

const okr = (v: number) => Math.round(v * 1e9) / 1e9;

/** Корені рівняння ax + b = (kx + c)² за зростанням; для кожного — чи задовольняє він √(ax + b) = kx + c. */
export function kandydaty(a: number, b: number, k: number, c: number): Kandydat[] {
  // k²x² + (2kc − a)x + (c² − b) = 0
  const [p, q, s] = [k * k, 2 * k * c - a, c * c - b];
  let xs: number[];
  if (p === 0) xs = q === 0 ? [] : [-s / q];
  else {
    const d = q * q - 4 * p * s;
    xs = d < 0 ? [] : d === 0 ? [-q / (2 * p)] : [(-q - Math.sqrt(d)) / (2 * p), (-q + Math.sqrt(d)) / (2 * p)];
  }
  return xs
    .map((x) => {
      const prava = okr(k * x + c);
      return { x: okr(x), liva: okr(Math.sqrt(Math.max(0, a * x + b))), prava, storonnii: prava < 0 };
    })
    .sort((u, w) => u.x - w.x);
}

/** Знаки для запису: у тексті «−», «·» і «,», у формулі «-», «\cdot» і «{,}». */
interface Znaky {
  minus: string;
  razy: string;
  koma: string;
}
export const TEKST: Znaky = { minus: '−', razy: '·', koma: ',' };
export const FORMULA: Znaky = { minus: '-', razy: '\\cdot', koma: '{,}' };

/** Модуль числа: «3», «0,5». */
const modul = (v: number, z: Znaky) => String(Math.round(Math.abs(v) * 1000) / 1000).replace('.', z.koma);
const zi = (v: number, z: Znaky) => `${v < 0 ? z.minus : ''}${modul(v, z)}`;
const uDuzhkakh = (v: number, z: Znaky) => (v < 0 ? `(${zi(v, z)})` : modul(v, z));

/** Складає «перший ± другий»: від'ємний доданок з x ставимо другим, «6 − x», а не «−x + 6». */
function suma(k: number, c: number, zX: (pershyi: boolean) => string, z: Znaky) {
  if (c === 0) return `${k < 0 ? z.minus : ''}${zX(k > 0)}`;
  if (k < 0 && c > 0) return `${modul(c, z)} ${z.minus} ${zX(false)}`;
  return `${k < 0 ? z.minus : ''}${zX(k > 0)} ${c < 0 ? z.minus : '+'} ${modul(c, z)}`;
}
/** kx + c без «1x» і «+ −»: «2x + 1», «6 − x», «x». */
export const liniinyi = (k: number, c: number, z = TEKST) => (k === 0 ? zi(c, z) : suma(k, c, () => `${Math.abs(k) === 1 ? '' : modul(k, z)}x`, z));
/** Те саме з числом замість x: «2 · (−3) + 1», «6 − 9», «−3 + 7». */
export const zChyslom = (k: number, c: number, x: number, z = TEKST) =>
  suma(k, c, (pershyi) => (Math.abs(k) === 1 ? (pershyi ? zi(x, z) : uDuzhkakh(x, z)) : `${modul(k, z)} ${z.razy} ${uDuzhkakh(x, z)}`), z);
