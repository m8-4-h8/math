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
