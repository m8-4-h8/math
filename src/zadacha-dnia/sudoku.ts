// Судоку: 4×4 для розминки, 6×6 для виклику. Кожне розв'язується самою логікою, без вгадування: завжди є клітинка,
// для якої цифру можна назвати напевно. Тому й розв'язок лише один.
import { peremishaty, type Vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

export interface Sudoku {
  /** Скільки клітинок у рядку (і скільки різних цифр). */
  n: number;
  /** Розмір блока: рядків і стовпчиків. */
  blokR: number;
  blokS: number;
  /** Цифри, відкриті від початку; 0 — порожня клітинка. */
  dano: number[];
  rozviazok: number[];
}

export interface KrokSudoku {
  i: number;
  tsyfra: number;
  chomu: string;
}

type Rozmir = Pick<Sudoku, 'n' | 'blokR' | 'blokS'>;

const riadok = ({ n }: Rozmir, i: number) => Math.floor(i / n);
const stovp = ({ n }: Rozmir, i: number) => i % n;
const blok = (s: Rozmir, i: number) => Math.floor(riadok(s, i) / s.blokR) * (s.n / s.blokS) + Math.floor(stovp(s, i) / s.blokS);

/** Рядки, стовпчики й блоки: у кожному всі цифри різні. */
export function hrupy(s: Rozmir) {
  const usi = Array.from({ length: s.n * s.n }, (_, i) => i);
  const za = (f: (s: Rozmir, i: number) => number) => Array.from({ length: s.n }, (_, k) => usi.filter((i) => f(s, i) === k));
  return [
    ...za(riadok).map((kl) => ({ kl, de: 'У цьому рядку' })),
    ...za(stovp).map((kl) => ({ kl, de: 'У цьому стовпчику' })),
    ...za(blok).map((kl) => ({ kl, de: s.blokR === s.blokS ? 'У цьому квадраті' : 'У цьому прямокутнику' })),
  ];
}

const susidiv = (s: Rozmir, i: number, j: number) =>
  i !== j && (riadok(s, i) === riadok(s, j) || stovp(s, i) === stovp(s, j) || blok(s, i) === blok(s, j));

/** Клітинки, які сперечаються з іншими: та сама цифра двічі в рядку, стовпчику чи блоці. */
export const konflikty = (s: Rozmir, stan: number[]) =>
  stan.flatMap((c, i) => (c && stan.some((d, j) => d === c && susidiv(s, i, j)) ? [i] : []));

const mozhna = (s: Rozmir, stan: number[], i: number) =>
  Array.from({ length: s.n }, (_, k) => k + 1).filter((c) => !stan.some((d, j) => d === c && susidiv(s, i, j)));

/** Наступна цифра, яку можна назвати напевно, з поясненням. Null — такої немає (або все заповнено). */
export function nastupnyiKrok(s: Rozmir, stan: number[]): KrokSudoku | null {
  const hr = hrupy(s);
  for (const { kl, de } of hr) {
    const porozhni = kl.filter((i) => !stan[i]);
    if (porozhni.length !== 1) continue;
    const [i] = porozhni;
    const [tsyfra] = mozhna(s, stan, i);
    if (tsyfra) return { i, tsyfra, chomu: `${de} бракує лише цифри ${tsyfra}.` };
  }
  const varianty = stan.map((c, i) => (c ? [] : mozhna(s, stan, i)));
  for (const { kl, de } of hr)
    for (let c = 1; c <= s.n; c++) {
      if (kl.some((i) => stan[i] === c)) continue;
      const de_c = kl.filter((i) => varianty[i].includes(c));
      if (de_c.length === 1) return { i: de_c[0], tsyfra: c, chomu: `${de} цифра ${c} може стояти лише тут.` };
    }
  for (let i = 0; i < stan.length; i++)
    if (varianty[i].length === 1)
      return { i, tsyfra: varianty[i][0], chomu: `Усі інші цифри вже є в рядку, стовпчику чи блоці цієї клітинки. Лишається ${varianty[i][0]}.` };
  return null;
}

/** Розв'язує лише напевними кроками; null — без вгадування не вийде. */
function lohikoiu(s: Rozmir, dano: number[]) {
  const stan = [...dano];
  for (let k = nastupnyiKrok(s, stan); k; k = nastupnyiKrok(s, stan)) stan[k.i] = k.tsyfra;
  return stan.every(Boolean) ? stan : null;
}

function povne(v: Vypadok, s: Rozmir): number[] {
  const stan: number[] = Array(s.n * s.n).fill(0);
  const dali = (i: number): boolean => {
    if (i === stan.length) return true;
    for (const c of peremishaty(v, mozhna(s, stan, i))) {
      stan[i] = c;
      if (dali(i + 1)) return true;
    }
    stan[i] = 0;
    return false;
  };
  dali(0);
  return stan;
}

export function stvorytySudoku(v: Vypadok, riven: Riven): Sudoku {
  const s: Rozmir = riven === 1 ? { n: 4, blokR: 2, blokS: 2 } : { n: 6, blokR: 2, blokS: 3 };
  const rozviazok = povne(v, s);
  const dano = [...rozviazok];
  // Прибираємо цифри по одній, поки задачу ще можна розв'язати логікою. У розминці лишаємо щонайменше сім.
  const mezha = riven === 1 ? 7 : 0;
  for (const i of peremishaty(v, dano.map((_, i) => i))) {
    if (dano.filter(Boolean).length <= mezha) break;
    const bulo = dano[i];
    dano[i] = 0;
    if (!lohikoiu(s, dano)) dano[i] = bulo;
  }
  return { ...s, dano, rozviazok };
}
