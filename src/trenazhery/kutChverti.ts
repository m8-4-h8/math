// Кут, заданий синусом, косинусом і чвертю: піфагорові трійки, дроби зі знаком, чверть в умові словами чи нерівністю, пояснення знака.
// Спільне для генераторів тригонометрії 10 класу. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { nsd, rivnyiDrib, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Vypadok } from './dopomoha.ts';
import { RYMSKI, TEXF } from './tochni.ts';

export const TRIIKY = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
/** Дріб [чисельник, знаменник]. */
export type Dr = [number, number];
export type SC = 'sin' | 'cos';
/** Дріб зі знаком для формули; ціле — без риски. */
export const td = ([n, d]: Dr) => (d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`);
/** Те саме посеред виразу: від'ємне — у дужках. */
export const tdd = (x: Dr) => (x[0] < 0 ? (x[1] === 1 ? `(${td(x)})` : `\\left(${td(x)}\\right)`) : td(x));
export const skor = ([n, d]: Dr): Dr => {
  const k = nsd(n, d) * (d < 0 ? -1 : 1) || 1;
  return [n / k, d / k];
};
/** Відповідь-дріб: приймаємо будь-який рівний запис, зокрема десятковий. */
export function drib(x: Dr) {
  const [n, d] = skor(x);
  return { vidpovid: vidpovidDrib(n, d).slice(0, 1), perevirka: rivnyiDrib(n, d), pokaz: `$${tvidpovidDrib(n, d, false)}$` };
}
export const naprykl = (v: ReturnType<typeof drib>) => `Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, v.vidpovid, v.perevirka)}.`;

export const znakSin = (q: number) => (q <= 2 ? 1 : -1);
export const znakCos = (q: number) => (q === 1 || q === 4 ? 1 : -1);
export const znakU = (f: SC, q: number) => (f === 'sin' ? znakSin(q) : znakCos(q));
/** Чому такий знак: «II чверть: точка вгорі, тож sin α > 0». `kut` — запис кута для формули, `\alpha` чи `\frac{\alpha}{2}`. */
export const chomuZnak = (f: SC, q: number, kut = '\\alpha') =>
  `${RYMSKI[q]} чверть: точка ${f === 'sin' ? (q <= 2 ? 'вгорі' : 'внизу') : znakCos(q) > 0 ? 'праворуч' : 'ліворуч'}, тож $${TEXF[f]}${kut} ${znakU(f, q) > 0 ? '>' : '<'} 0$`;

/** Чверть в умові: словами, градусами або через π. */
export function deKut(r: Vypadok, q: number, bukva: 'α' | 'β' = 'α') {
  const b = bukva === 'α' ? '\\alpha' : '\\beta';
  const hradusy = ['', `0° < ${b} < 90°`, `90° < ${b} < 180°`, `180° < ${b} < 270°`, `270° < ${b} < 360°`];
  const radiany = ['', `0 < ${b} < \\frac{\\pi}{2}`, `\\frac{\\pi}{2} < ${b} < \\pi`, `\\pi < ${b} < \\frac{3\\pi}{2}`, `\\frac{3\\pi}{2} < ${b} < 2\\pi`];
  return r.vybir([`${bukva} — кут ${RYMSKI[q]} чверті`, `$${hradusy[q]}$`, `$${radiany[q]}$`]);
}
export const chvertVypadkova = (r: Vypadok) => r.vybir([1, 2, 2, 3, 3, 4, 4]);

/** Кут за трійкою: sin α = sin/h, cos α = cos/h зі знаками чверті q. `skilky` — зі скількох перших трійок вибираємо. */
export function kut(r: Vypadok, q = chvertVypadkova(r), skilky = TRIIKY.length) {
  const t = r.vybir(TRIIKY.slice(0, skilky));
  const [a, b] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
  return { q, h: t[2], sin: znakSin(q) * a, cos: znakCos(q) * b };
}
