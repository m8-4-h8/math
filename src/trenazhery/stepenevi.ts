// Степеневі функції y = x^p (10 клас, алгебра § 6): показник p = m/n, його запис, значення функції, властивості за видом
// показника і шматки графіка для `hrafikKuskiv`. Спільне для компонента SimiaStepeniv і генераторів двох тем про
// степеневі функції. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { nsd } from './dopomoha.ts';
import type { Kusok } from './kusky.ts';

/** Показник m/n: [3, 2] — це 3/2, [-2, 1] — це −2. Дріб нескоротний, знаменник додатний. */
export type Pokaznyk = readonly [number, number];

/** 3 → [3, 1], [6, 4] → [3, 2]. */
export function pokaznyk(p: number | Pokaznyk): Pokaznyk {
  const [m, n] = typeof p === 'number' ? [p, 1] : p;
  const d = nsd(m, n);
  if (!Number.isInteger(m) || !Number.isInteger(n) || n < 1 || m === 0) throw new Error(`Показник ${m}/${n}: потрібен дріб, не рівний нулю, з додатним знаменником`);
  return [m / d, n / d];
}

/** Вид показника: від нього залежать усі властивості. */
export type VydPokaznyka = 'парний' | 'непарний' | "від'ємний парний" | "від'ємний непарний" | 'дробовий' | "від'ємний дробовий";
export function vydPokaznyka([m, n]: Pokaznyk): VydPokaznyka {
  if (n > 1) return m > 0 ? 'дробовий' : "від'ємний дробовий";
  return `${m > 0 ? '' : "від'ємний "}${m % 2 === 0 ? 'парний' : 'непарний'}` as VydPokaznyka;
}

/** Значення x^(m/n). NaN — x поза областю визначення: нуль для від'ємного показника, від'ємне x для дробового. */
export function znachStepenia(x: number, [m, n]: Pokaznyk) {
  if ((x === 0 && m < 0) || (x < 0 && n > 1)) return NaN;
  return n === 1 ? x ** m : x ** (m / n);
}

export interface VlastyvostiStepenia {
  oblast: string;
  znachen: string;
  parnist: 'парна' | 'непарна' | 'ні парна, ні непарна';
  /** Проміжки зростання й спадання; null — таких немає. */
  zrostaie: string | null;
  spadaie: string | null;
}

const VSI = '(−∞; +∞)';
const KRIM_NULIA = '(−∞; 0) ∪ (0; +∞)';
const VLASTYVOSTI: Record<VydPokaznyka, VlastyvostiStepenia> = {
  парний: { oblast: VSI, znachen: '[0; +∞)', parnist: 'парна', zrostaie: '[0; +∞)', spadaie: '(−∞; 0]' },
  непарний: { oblast: VSI, znachen: VSI, parnist: 'непарна', zrostaie: VSI, spadaie: null },
  "від'ємний парний": { oblast: KRIM_NULIA, znachen: '(0; +∞)', parnist: 'парна', zrostaie: '(−∞; 0)', spadaie: '(0; +∞)' },
  "від'ємний непарний": { oblast: KRIM_NULIA, znachen: KRIM_NULIA, parnist: 'непарна', zrostaie: null, spadaie: '(−∞; 0) і (0; +∞)' },
  дробовий: { oblast: '[0; +∞)', znachen: '[0; +∞)', parnist: 'ні парна, ні непарна', zrostaie: '[0; +∞)', spadaie: null },
  "від'ємний дробовий": { oblast: '(0; +∞)', znachen: '(0; +∞)', parnist: 'ні парна, ні непарна', zrostaie: null, spadaie: '(0; +∞)' },
};
/** Властивості функції y = x^p; проміжки — звичайним текстом. */
export const vlastyvostiStepenia = (p: Pokaznyk) => VLASTYVOSTI[vydPokaznyka(p)];

/** Графік y = x^p шматками: від'ємний показник рве його в нулі, дробовий лишає тільки x ≥ 0 (або x > 0). */
export function kuskyStepenia(p: Pokaznyk, kolir: Kusok['kolir'] = 1): Kusok[] {
  const f = (x: number) => znachStepenia(x, p);
  const [m, n] = p;
  if (n > 1) return [{ f, vid: 0, do_: null, bezKintsiv: m < 0, kolir }];
  if (m > 0) return [{ f, vid: null, do_: null, kolir }];
  return [
    { f, vid: null, do_: 0, bezKintsiv: true, kolir },
    { f, vid: 0, do_: null, bezKintsiv: true, kolir },
  ];
}

/** «2», «−1», «1/2», «−2/3» — показник текстом (у розмітці його беруть у <sup>). */
export const pokaznykTekst = ([m, n]: Pokaznyk) => `${m < 0 ? '−' : ''}${Math.abs(m)}${n === 1 ? '' : `/${n}`}`;
/** Назва функції словами для aria-label: «ікс у степені мінус 2/3». */
export const nazvaStepenia = (p: Pokaznyk) => `y = x у степені ${pokaznykTekst(p).replace('−', 'мінус ')}`;

/** Скільки спільних точок мають y = x^p і y = x^q (показники цілі й різні): (1; 1) завжди, (0; 0) — якщо обидва додатні, x = −1 — якщо однакової парності. */
export const spilniTochky = (p: number, q: number) => [...((p - q) % 2 === 0 ? [-1] : []), ...(p > 0 && q > 0 ? [0] : []), 1];
