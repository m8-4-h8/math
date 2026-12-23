// Переливання: глечики без поділок, треба відміряти задану кількість води. Найкоротший шлях шукаємо перебором станів,
// тож підказка працює з будь-якого місця, а не лише від початку.
import { peremishaty, vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

export interface Perelyvannia {
  /** Місткість глечиків, л. */
  mistkist: number[];
  /** Скільки води в глечиках від початку. */
  pochatok: number[];
  tsil: number;
  /** Є кран і раковина. Без них воду можна лише переливати. */
  kran: boolean;
  /** За скільки ходів можна впоратися. */
  naimenshe: number;
}

export type Khid = { typ: 'nalyty'; i: number } | { typ: 'vylyty'; i: number } | { typ: 'perelyty'; i: number; j: number };

export function khodyty(z: Pick<Perelyvannia, 'mistkist'>, stan: number[], k: Khid): number[] {
  const n = [...stan];
  if (k.typ === 'nalyty') n[k.i] = z.mistkist[k.i];
  else if (k.typ === 'vylyty') n[k.i] = 0;
  else {
    const skilky = Math.min(n[k.i], z.mistkist[k.j] - n[k.j]);
    n[k.i] -= skilky;
    n[k.j] += skilky;
  }
  return n;
}

function khody(z: Pick<Perelyvannia, 'mistkist' | 'kran'>): Khid[] {
  const nomery = z.mistkist.map((_, i) => i);
  return [
    ...nomery.flatMap((i) => nomery.filter((j) => j !== i).map((j): Khid => ({ typ: 'perelyty', i, j }))),
    ...(z.kran ? nomery.flatMap((i): Khid[] => [{ typ: 'nalyty', i }, { typ: 'vylyty', i }]) : []),
  ];
}

/** Найкоротша послідовність ходів від `stan` до потрібної кількості; null — неможливо. */
export function shliakh(z: Pick<Perelyvannia, 'mistkist' | 'kran' | 'tsil'>, stan: number[]): Khid[] | null {
  const usi = khody(z);
  const bachyly = new Map<string, { zvidky: string; khid: Khid } | null>([[stan.join(), null]]);
  let cherha = [stan];
  while (cherha.length) {
    const dali: number[][] = [];
    for (const s of cherha) {
      if (s.includes(z.tsil)) {
        const vidpovid: Khid[] = [];
        for (let k = s.join(), p = bachyly.get(k); p; k = p.zvidky, p = bachyly.get(k)) vidpovid.unshift(p.khid);
        return vidpovid;
      }
      for (const khid of usi) {
        const n = khodyty(z, s, khid);
        if (bachyly.has(n.join())) continue;
        bachyly.set(n.join(), { zvidky: s.join(), khid });
        dali.push(n);
      }
    }
    cherha = dali;
  }
  return null;
}

/** Усі задачі рівня, від яких є користь: не за один хід і не занадто довгі. Порядок сталий, тож за тиждень наступна. */
function usiZadachi(riven: Riven): Perelyvannia[] {
  const z: Perelyvannia[] = [];
  const dodaty = (mistkist: number[], pochatok: number[], kran: boolean, vid: number, do_: number) => {
    for (let tsil = 1; tsil < Math.max(...mistkist); tsil++) {
      if (mistkist.includes(tsil) || pochatok.includes(tsil)) continue;
      const naimenshe = shliakh({ mistkist, kran, tsil }, pochatok)?.length ?? 0;
      if (naimenshe >= vid && naimenshe <= do_) z.push({ mistkist, pochatok, tsil, kran, naimenshe });
    }
  };
  if (riven === 1) {
    for (let a = 2; a <= 8; a++) for (let b = a + 1; b <= 10; b++) dodaty([a, b], [0, 0], true, 2, 4);
  } else {
    for (let a = 3; a <= 9; a++) for (let b = a + 1; b <= 11; b++) dodaty([a, b], [0, 0], true, 6, 9);
    // Без крана: повний великий глечик і два менші порожні.
    for (let a = 3; a <= 6; a++) for (let b = a + 1; b <= 9; b++) for (let c = b + 1; c <= Math.min(a + b, 12); c++) dodaty([a, b, c], [0, 0, c], false, 5, 9);
  }
  return peremishaty(vypadok(`perelyvannia/${riven}`), z);
}

const pamiat: Partial<Record<Riven, Perelyvannia[]>> = {};
export const zadachiPerelyvannia = (riven: Riven) => (pamiat[riven] ??= usiZadachi(riven));

export const stvorytyPerelyvannia = (tyzhden: number, riven: Riven) => {
  const usi = zadachiPerelyvannia(riven);
  return usi[tyzhden % usi.length];
};

export function opysKhodu(z: Perelyvannia, k: Khid) {
  const h = (i: number) => `${z.mistkist[i]} л`;
  if (k.typ === 'nalyty') return `Наповни глечик на ${h(k.i)}.`;
  if (k.typ === 'vylyty') return `Вилий усе з глечика на ${h(k.i)}.`;
  return `Перелий із глечика на ${h(k.i)} у глечик на ${h(k.j)}.`;
}
