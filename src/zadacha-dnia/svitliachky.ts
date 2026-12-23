// «Світлячки»: дотик перемикає світлячка і його сусідів. Засвіти всіх. Поле зберігаємо як число: один біт — одна клітинка.
import { peremishaty, vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

export interface Svitliachky {
  n: number;
  /** true — світиться. */
  pochatok: boolean[];
  /** Найменша кількість дотиків. */
  naimenshe: number;
}

/** Клітинка і її сусіди згори, знизу, ліворуч і праворуч. */
export function khrest(n: number, i: number): number[] {
  const r = Math.floor(i / n);
  const s = i % n;
  return [i, r > 0 && i - n, r < n - 1 && i + n, s > 0 && i - 1, s < n - 1 && i + 1].filter((x): x is number => x !== false);
}

const masky: Record<number, number[]> = {};
const maska = (n: number) => (masky[n] ??= Array.from({ length: n * n }, (_, i) => khrest(n, i).reduce((m, j) => m | (1 << j), 0)));

const bity = (m: number) => {
  let k = 0;
  for (; m; m &= m - 1) k++;
  return k;
};

/** Найменший набір клітинок, після якого світяться всі. Порядок дотиків не важливий. */
export function rozviazatySvitliachkiv(n: number, stan: boolean[]): number[] | null {
  const treba = stan.reduce((m, svityt, i) => (svityt ? m : m | (1 << i)), 0);
  let naikrashchyi = -1;
  // Код Грея: сусідні набори відрізняються однією клітинкою, тож 65 536 наборів перебираються миттю.
  let nabir = 0;
  let zmina = 0;
  for (let k = 0; ; ) {
    if (zmina === treba && (naikrashchyi < 0 || bity(nabir) < bity(naikrashchyi))) naikrashchyi = nabir;
    if (++k === 1 << (n * n)) break;
    const bit = 31 - Math.clz32(k & -k);
    nabir ^= 1 << bit;
    zmina ^= maska(n)[bit];
  }
  return naikrashchyi < 0 ? null : stan.flatMap((_, i) => (naikrashchyi & (1 << i) ? [i] : []));
}

export const torknutysia = (n: number, stan: boolean[], i: number) => {
  const kh = khrest(n, i);
  return stan.map((x, j) => (kh.includes(j) ? !x : x));
};

/** Усі поля, які засвічуються саме за `vid`–`do_` дотиків. На полі 4×4 той самий малюнок дають 16 різних наборів — беремо найменший. */
function usiPolia(n: number, vid: number, do_: number): Svitliachky[] {
  const naimenshe = new Map<number, number>();
  for (let nabir = 0, zmina = 0, k = 1; ; k++) {
    naimenshe.set(zmina, Math.min(naimenshe.get(zmina) ?? Infinity, bity(nabir)));
    if (k === 1 << (n * n)) break;
    const bit = 31 - Math.clz32(k & -k);
    nabir ^= 1 << bit;
    zmina ^= maska(n)[bit];
  }
  return [...naimenshe]
    .filter(([, k]) => k >= vid && k <= do_)
    .map(([zmina, k]) => ({ n, pochatok: Array.from({ length: n * n }, (_, i) => !(zmina & (1 << i))), naimenshe: k }));
}

const pamiat: Partial<Record<Riven, Svitliachky[]>> = {};
const usiZadachi = (riven: Riven) =>
  (pamiat[riven] ??= peremishaty(vypadok(`svitliachky/${riven}`), riven === 1 ? usiPolia(3, 2, 4) : usiPolia(4, 5, 7)));

export const stvorytySvitliachkiv = (tyzhden: number, riven: Riven): Svitliachky => {
  const usi = usiZadachi(riven);
  return usi[tyzhden % usi.length];
};
