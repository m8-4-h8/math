// Найпростіші тригонометричні рівняння (10 клас, § 16): арксинус, арккосинус, арктангенс і арккотангенс табличних чисел, загальний
// розв'язок для формули й для тексту, корені на проміжку, рівняння з коефіцієнтом, хибні записи для кнопок. Спільне для генераторів
// обох тем і для малюнків. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { nsd, type Vypadok } from './dopomoha.ts';
import { tekstPi, texPi, texZ, znach, type Fn, type Tochne } from './tochni.ts';

export type SC = 'sin' | 'cos';
/** Табличні значення синуса й косинуса від −1 до 1. */
export const ZNACH_SC: readonly Tochne[] = [
  { z: -1, n: 1, d: 1 }, { z: -1, n: 3, d: 2 }, { z: -1, n: 2, d: 2 }, { z: -1, n: 1, d: 2 }, { z: 0, n: 1, d: 1 },
  { z: 1, n: 1, d: 2 }, { z: 1, n: 2, d: 2 }, { z: 1, n: 3, d: 2 }, { z: 1, n: 1, d: 1 },
];
/** Табличні значення тангенса й котангенса від −√3 до √3. */
export const ZNACH_T: readonly Tochne[] = [
  { z: -1, n: 3, d: 1 }, { z: -1, n: 1, d: 1 }, { z: -1, n: 3, d: 3 }, { z: 0, n: 1, d: 1 },
  { z: 1, n: 3, d: 3 }, { z: 1, n: 1, d: 1 }, { z: 1, n: 3, d: 1 },
];
/** Назва оберненої функції для формули і для тексту. */
export const TEXARK: Record<Fn, string> = { sin: '\\arcsin', cos: '\\arccos', tg: '\\arctg', ctg: '\\arcctg' };
export const NAZVARK: Record<Fn, string> = { sin: 'arcsin', cos: 'arccos', tg: 'arctg', ctg: 'arcctg' };

const taSama = (v: Tochne | null, a: Tochne) => !!v && v.z === a.z && (!a.z || (v.n === a.n && v.d === a.d));
/** Кут у градусах: arcsin — від −90° до 90°, arccos — від 0° до 180°, arctg — між −90° і 90°, arcctg — між 0° і 180°. */
export function ark(f: Fn, a: Tochne): number {
  const vid = f === 'cos' || f === 'ctg' ? 0 : -90;
  for (let g = vid; g <= vid + 180; g += 15) if ((g % 30 === 0 || g % 45 === 0) && taSama(znach(f, g), a)) return g;
  throw new Error(`ark: ${f}, ${JSON.stringify(a)}`);
}

/** Головні кути рівняння f(t) = a на одному періоді й сам період (у градусах): cos t = 1/2 → [60, −60], 360. */
export function serii(f: Fn, a: Tochne): { kuty: number[]; period: number } {
  const g = ark(f, a);
  if (f === 'tg' || f === 'ctg') return { kuty: [g], period: 180 };
  if (!a.z) return { kuty: [g], period: 180 }; // точки через пів оберту
  if (a.n === 1 && a.d === 1) return { kuty: [g], period: 360 }; // точка одна
  return { kuty: f === 'cos' ? [g, -g] : [g, 180 - g], period: 360 };
}
/** Корені f(mx + b) = a на [vid; do_], градуси, за зростанням. */
export function koreni(f: Fn, a: Tochne, vid: number, do_: number, m = 1, b = 0): number[] {
  const { kuty, period } = serii(f, a);
  const res = new Set<number>();
  for (const g of kuty) {
    const [x0, T] = [(g - b) / m, period / Math.abs(m)];
    for (let n = Math.ceil((vid - x0) / T - 1e-9); n <= (do_ - x0) / T + 1e-9; n++) res.add(Math.round((x0 + n * T) * 1e6) / 1e6);
  }
  return [...res].sort((x, y) => x - y);
}

/** Буква в розв'язку: n рахує повні оберти (2πn), k — півоберти (πk). */
export const bukva = (period: number) => (period === 360 ? 'n' : 'k');
/** «2\pi n», «\pi k», «\frac{2\pi n}{3}»: крок T градусів, помножений на n чи k. */
export function texPeriod(T: number, n = bukva(T)) {
  const s = nsd(T, 180);
  const [c, d] = [T / s, 180 / s];
  const ch = `${c === 1 ? '' : c}\\pi ${n}`;
  return d === 1 ? ch : `\\frac{${ch}}{${d}}`;
}
/** Те саме для тексту: «2πn», «πk», «2πn/3». */
export function tekstPeriod(T: number, n = bukva(T)) {
  const s = nsd(T, 180);
  const [c, d] = [T / s, 180 / s];
  return `${c === 1 ? '' : c}π${n}${d === 1 ? '' : `/${d}`}`;
}
/** Одна серія: «\frac{\pi}{6} + 2\pi n», «\frac{\pi}{4} + \pi k», «2\pi n». */
export const texSeriia = (g: number, T: number, n = bukva(T)) => (g ? `${texPi(g)} + ${texPeriod(T, n)}` : texPeriod(T, n));
export const tekstSeriia = (g: number, T: number, n = bukva(T)) => (g ? `${tekstPi(g)} + ${tekstPeriod(T, n)}` : tekstPeriod(T, n));
/** Серія в градусах: «-30° + 360°n», «180°k». */
export const texSeriiaHrad = (g: number, T: number, n = bukva(T)) => `${g ? `${String(g).replace('.', '{,}')}° + ` : ''}${T}°${n}`;

// ——— Записи розв'язків: правильний і хибні ———

/** Запис розв'язків: формула, кути одного кроку і сам крок у градусах. */
export interface Zapys {
  tex: string;
  kuty: number[];
  krok: number;
}
/** «\frac{\pi}{3} + 2\pi n». */
export const odnaSeriia = (g: number, T: number, n = bukva(T)): Zapys => ({ tex: texSeriia(g, T, n), kuty: [g], krok: T });
/** «\pm\frac{\pi}{3} + 2\pi n». */
export const plusMinus = (g: number, T: number, n = bukva(T)): Zapys => ({ tex: `\\pm${texPi(g)} + ${texPeriod(T, n)}`, kuty: [g, -g], krok: T });
/** «(-1)^k\frac{\pi}{6} + \pi k»: парні k — кут g, непарні — g з мінусом плюс крок. Для sin mx = a крок — 180° : m. */
export const zChereduvanniam = (g: number, T = 180): Zapys => ({
  tex: `${g < 0 ? '(-1)^{k+1}' : '(-1)^k'}${texPi(Math.abs(g))} + ${texPeriod(T, 'k')}`,
  kuty: [g, T - g],
  krok: 2 * T,
});
/** Правильний запис для f(mx) = a: cos 2x = 1/2 → «\pm\frac{\pi}{6} + \pi n». */
export function zapysRozv(f: Fn, a: Tochne, m = 1): Zapys {
  const { kuty, period } = serii(f, a);
  const g = kuty[0] / m;
  if (kuty.length === 1) return odnaSeriia(g, period / m, bukva(period));
  return f === 'cos' ? plusMinus(g, 360 / m, 'n') : zChereduvanniam(g, 180 / m);
}
/** Загальний розв'язок рівняння f(x) = a: «\pm\frac{\pi}{3} + 2\pi n», «(-1)^k\frac{\pi}{6} + \pi k», «\frac{\pi}{4} + \pi k». */
export const texRozv = (f: Fn, a: Tochne) => zapysRozv(f, a).tex;

/** Усі точки запису на двох обертах, щоб порівнювати записи як множини. */
export function tochkyZapysu({ kuty, krok }: Zapys): string {
  const res = new Set<number>();
  for (const g of kuty) for (let x = ((g % krok) + krok) % krok; x < 720 - 1e-6; x += krok) res.add(Math.round(x * 1000) / 1000);
  return [...res].sort((x, y) => x - y).join(' ');
}
/** Кнопки: правильний запис і три хибні. Жодні два записи не задають тих самих чисел. */
export function kotryiZapys(r: Vypadok, pravylnyi: Zapys, khybni: Zapys[]): { vidpovid: string; varianty: string[] } {
  const ye = new Set([tochkyZapysu(pravylnyi)]);
  const vidibrani = r.peremishaty(khybni).filter((z) => {
    const t = tochkyZapysu(z);
    return !ye.has(t) && ye.add(t);
  });
  if (vidibrani.length < 3) throw new Error(`kotryiZapys: замало хибних записів до ${pravylnyi.tex}`);
  const knopka = (z: Zapys) => `$${z.tex}$`;
  return { vidpovid: knopka(pravylnyi), varianty: r.peremishaty([pravylnyi, ...vidibrani.slice(0, 3)]).map(knopka) };
}

// ——— Для завдань ———

/** «\arccos\left(-\frac{1}{2}\right)», «\arcsin\frac{\sqrt{3}}{2}», «\arctg 1». */
export function texArk(f: Fn, a: Tochne) {
  const z = texZ(a);
  if (a.z < 0) return TEXARK[f] + (z.includes('frac') ? `\\left(${z}\\right)` : `(${z})`);
  return `${TEXARK[f]}${z.startsWith('\\') ? '' : ' '}${z}`;
}
/** Кут у дужках, якщо він від'ємний і стоїть після знака дії: «\left(-\frac{\pi}{6}\right)». */
export const vDuzhkakh = (g: number) => (g < 0 ? `\\left(${texPi(g)}\\right)` : texPi(g));
/** Звідки береться загальний розв'язок f(x) = a: кут, друга точка, крок. */
export function poiasnennia(f: Fn, a: Tochne, x = 'x'): string {
  const { kuty, period } = serii(f, a);
  const [g, h] = kuty;
  const razom = `$${x} = ${texRozv(f, a)}$`;
  if (h !== undefined) {
    const druha = f === 'sin' ? `\\pi - ${vDuzhkakh(g)} = ${texPi(h)}` : texPi(h);
    return `$${texArk(f, a)} = ${texPi(g)}$, друга точка на колі: $${druha}$. Разом з усіма обертами: ${razom}.`;
  }
  if (f === 'tg' || f === 'ctg') return `$${texArk(f, a)} = ${texPi(g)}$, а значення повторюються через пів оберту: ${razom}.`;
  return period === 180 ? `Таких точок на колі дві, вони через пів оберту одна від одної: ${razom}.` : `Така точка на колі одна, повторюється через повний оберт: ${razom}.`;
}

/**
 * Рівняння з коефіцієнтом, рівносильне F = a (F — «\sin x», «\tg 2x»): «2\sin x - \sqrt{3} = 0», «3\tg x = \sqrt{3}», «\sqrt{2}\cos x = 1».
 * `krok` — перетворення до F = a, готові формули через «$, тож $».
 */
export function zKoefitsiientom(r: Vypadok, F: string, a: Tochne): { rivn: string; krok: string } {
  const kintsevo = `${F} = ${texZ(a)}`;
  const minus = a.z < 0 ? '-' : '';
  // √2 sin x = 1 і √3 tg x = 1: дріб із коренем у знаменнику зводимо до табличного.
  if (a.n > 1 && a.d === a.n && r.shans(0.35)) return { rivn: `\\sqrt{${a.n}}${F} = ${minus}1`, krok: `${F} = ${minus}\\frac{1}{\\sqrt{${a.n}}} = ${texZ(a)}` };
  const m = a.d * (a.d === 1 ? r.chyslo(2, 7) : r.vybir([1, 1, 2, 3]));
  if (!a.z) return { rivn: `${m}${F} = 0`, krok: kintsevo };
  const c = m / a.d; // m·a = ±c√n
  const prava = a.n === 1 ? String(c) : `${c === 1 ? '' : c}\\sqrt{${a.n}}`;
  if (r.shans(0.35)) return { rivn: `${m}${F} = ${minus}${prava}`, krok: kintsevo };
  return { rivn: `${m}${F} ${minus ? '+' : '-'} ${prava} = 0`, krok: `${m}${F} = ${minus}${prava}$, тож $${kintsevo}` };
}
