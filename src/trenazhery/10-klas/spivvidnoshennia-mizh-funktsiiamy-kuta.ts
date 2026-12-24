// Співвідношення між функціями одного кута (Істер, алгебра 10, § 10): друга функція за першою зі знаком за чвертю, tg α · ctg α = 1,
// корінь із квадрата, чи може кут мати такі дві функції, формули; тангенс за синусом чи косинусом, cos²α і cos α за тангенсом,
// спрощення; дріб через тангенс, добуток за сумою, tg² + ctg² за сумою, четверті степені, найбільше значення, тотожності з віконцем.
import { ch, des, nsd, rivnyiDrib, tdes, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { RYMSKI, TEXF, type Fn } from '../tochni.ts';

const TRIIKY = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
type Dr = [number, number];
type SC = 'sin' | 'cos';
const kv = (n: number) => n * n;
/** Дріб зі знаком для формули; ціле — без риски. */
const td = ([n, d]: Dr) => (d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`);
/** Те саме посеред виразу: від'ємне — у дужках. */
const tdd = (x: Dr) => (x[0] < 0 ? (x[1] === 1 ? `(${td(x)})` : `\\left(${td(x)}\\right)`) : td(x));
const skor = ([n, d]: Dr): Dr => {
  const k = nsd(n, d) * (d < 0 ? -1 : 1) || 1;
  return [n / k, d / k];
};
/** Відповідь-дріб: приймаємо будь-який рівний запис, зокрема десятковий. */
function drib(x: Dr) {
  const [n, d] = skor(x);
  return { vidpovid: vidpovidDrib(n, d).slice(0, 1), perevirka: rivnyiDrib(n, d), pokaz: `$${tvidpovidDrib(n, d, false)}$` };
}
const naprykl = (v: ReturnType<typeof drib>) => `Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, v.vidpovid, v.perevirka)}.`;

const znakSin = (q: number) => (q <= 2 ? 1 : -1);
const znakCos = (q: number) => (q === 1 || q === 4 ? 1 : -1);
const znakU = (f: SC, q: number) => (f === 'sin' ? znakSin(q) : znakCos(q));
/** Чому такий знак: «точка внизу, sin α < 0». */
const chomuZnak = (f: SC, q: number) =>
  `${RYMSKI[q]} чверть: точка ${f === 'sin' ? (q <= 2 ? 'вгорі' : 'внизу') : znakCos(q) > 0 ? 'праворуч' : 'ліворуч'}, тож $${TEXF[f]}\\alpha ${znakU(f, q) > 0 ? '>' : '<'} 0$`;

const HRADUSY = ['', '0° < \\alpha < 90°', '90° < \\alpha < 180°', '180° < \\alpha < 270°', '270° < \\alpha < 360°'];
const RADIANY = ['', '0 < \\alpha < \\frac{\\pi}{2}', '\\frac{\\pi}{2} < \\alpha < \\pi', '\\pi < \\alpha < \\frac{3\\pi}{2}', '\\frac{3\\pi}{2} < \\alpha < 2\\pi'];
/** Чверть в умові: словами, градусами або через π. */
const deKut = (r: Vypadok, q: number) => r.vybir([`α — кут ${RYMSKI[q]} чверті`, `$${HRADUSY[q]}$`, `$${RADIANY[q]}$`]);
const chvertVypadkova = (r: Vypadok) => r.vybir([1, 2, 2, 3, 3, 4, 4]);

/** Кут за трійкою: sin α = s/h, cos α = c/h зі знаками чверті q. */
function kut(r: Vypadok, q = chvertVypadkova(r)) {
  const t = r.vybir(TRIIKY);
  const [a, b] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
  return { q, h: t[2], sin: znakSin(q) * a, cos: znakCos(q) * b };
}

// ——— Рівень 1 ———

/** Синус ↔ косинус: квадрат з головної рівності, знак — за чвертю. */
function druhaFunktsiia(r: Vypadok): TrenZavdannia {
  const [f, g] = r.vybir<[SC, SC]>([['sin', 'cos'], ['cos', 'sin']]);
  if (r.shans(0.4)) {
    const q = chvertVypadkova(r);
    const [a, b] = r.vybir([[60, 80], [80, 60], [28, 96], [96, 28]]);
    const [x, y] = [znakU(f, q) * a, znakU(g, q) * b];
    return {
      pytannia: `$${TEXF[f]}\\alpha = ${tdes(x, 2)}$, ${deKut(r, q)}. Знайди $${TEXF[g]}\\alpha$. Запиши десятковим дробом.`,
      vidpovid: des(y, 2),
      nevidome: `$${TEXF[g]}\\alpha$`,
      pidkazka: `Спершу квадрат: $${TEXF[g]}^2\\alpha = 1 - ${TEXF[f]}^2\\alpha$. Потім подивись, у якій чверті точка, і вибери знак.`,
      rozviazok: `$${TEXF[g]}^2\\alpha = 1 - ${tdes(a, 2)}^2 = 1 - ${tdes(a * a, 4)} = ${tdes(b * b, 4)}$. ${chomuZnak(g, q)}: $${TEXF[g]}\\alpha = ${tdes(y, 2)}$.`,
    };
  }
  const k = kut(r);
  const v = drib([k[g], k.h]);
  return {
    pytannia: `$${TEXF[f]}\\alpha = ${td([k[f], k.h])}$, ${deKut(r, k.q)}. Знайди $${TEXF[g]}\\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: `$${TEXF[g]}\\alpha$`,
    pidkazka: `Спершу квадрат: $${TEXF[g]}^2\\alpha = 1 - ${TEXF[f]}^2\\alpha$. Потім подивись, у якій чверті точка, і вибери знак.`,
    rozviazok: `$${TEXF[g]}^2\\alpha = 1 - ${td([kv(k[f]), kv(k.h)])} = ${td([kv(k[g]), kv(k.h)])}$. ${chomuZnak(g, k.q)}: $${TEXF[g]}\\alpha = ${td([k[g], k.h])}$.`,
  };
}

/** Квадрат уже знайдено, лишилося вибрати знак. */
function korinZiZnakom(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const q = chvertVypadkova(r);
  const pid = `Два числа мають такий квадрат: додатне й від'ємне. Де точка — ${f === 'sin' ? 'вгорі чи внизу' : 'праворуч чи ліворуч'}?`;
  const nevidome = `$${TEXF[f]}\\alpha$`;
  if (r.shans(0.4)) {
    const d = r.chyslo(3, 11);
    let n = r.chyslo(1, d - 1);
    while (nsd(n, d) > 1) n = r.chyslo(1, d - 1);
    const y: Dr = [znakU(f, q) * n, d];
    const v = drib(y);
    return {
      pytannia: `$${TEXF[f]}^2\\alpha = ${td([kv(n), kv(d)])}$, ${deKut(r, q)}. Знайди $${TEXF[f]}\\alpha$. ${naprykl(v)}`,
      ...v,
      nevidome,
      pidkazka: pid,
      rozviazok: `$\\sqrt{${td([kv(n), kv(d)])}} = ${td([n, d])}$. ${chomuZnak(f, q)}: $${TEXF[f]}\\alpha = ${td(y)}$.`,
    };
  }
  const y = znakU(f, q) * r.chyslo(1, 9); // десяті
  return {
    pytannia: `$${TEXF[f]}^2\\alpha = ${tdes(y * y, 2)}$, ${deKut(r, q)}. Знайди $${TEXF[f]}\\alpha$.`,
    vidpovid: des(y, 1),
    nevidome,
    pidkazka: pid,
    rozviazok: `$\\sqrt{${tdes(y * y, 2)}} = ${tdes(Math.abs(y), 1)}$. ${chomuZnak(f, q)}: $${TEXF[f]}\\alpha = ${tdes(y, 1)}$.`,
  };
}

/** tg α · ctg α = 1. */
function obernene(r: Vypadok): TrenZavdannia {
  const [f, g] = r.vybir<[Fn, Fn]>([['tg', 'ctg'], ['ctg', 'tg']]);
  const z = r.shans() ? 1 : -1;
  const pid = 'Тангенс і котангенс — перевернуті дроби: їхній добуток дорівнює 1. Знак у них однаковий.';
  if (r.shans()) {
    // Десяткові, у яких і обернене число скінченне: 0,4 і 2,5.
    const [a, b] = r.vybir([[4, 25], [25, 4], [2, 50], [50, 2], [5, 20], [20, 5], [8, 12.5], [1, 100], [100, 1], [16, 6.25], [40, 2.5], [80, 1.25]]);
    const [x, y] = [z * a, z * b]; // десяті
    const t = (v: number) => tdes(Math.round(v * 100), 3);
    return {
      pytannia: `$${TEXF[f]}\\alpha = ${t(x)}$. Знайди $${TEXF[g]}\\alpha$. Запиши десятковим дробом або цілим числом.`,
      vidpovid: des(Math.round(y * 100), 3),
      nevidome: `$${TEXF[g]}\\alpha$`,
      pidkazka: pid,
      rozviazok: `$${TEXF[g]}\\alpha = \\frac{1}{${TEXF[f]}\\alpha}$, тож $1 : ${x < 0 ? `(${t(x)})` : t(x)} = ${t(y)}$.`,
    };
  }
  for (;;) {
    const [n, d] = r.rizni(2, 2, 12);
    if (nsd(n, d) > 1) continue;
    const v = drib([z * d, n]);
    return {
      pytannia: `$${TEXF[f]}\\alpha = ${td([z * n, d])}$. Знайди $${TEXF[g]}\\alpha$. ${naprykl(v)}`,
      ...v,
      nevidome: `$${TEXF[g]}\\alpha$`,
      pidkazka: pid,
      rozviazok: `$${TEXF[g]}\\alpha = \\frac{1}{${TEXF[f]}\\alpha}$ — перевертаємо дріб, знак лишається: $${td([z * d, n])}$.`,
    };
  }
}

/** Чи може один кут мати такі дві функції? */
function chyMozhe(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  if (r.shans(0.65)) {
    let x: Dr;
    let y: Dr;
    if (tak) {
      const k = kut(r);
      [x, y] = [[k.sin, k.h], [k.cos, k.h]];
    } else {
      // Знаменник спільний, а сума квадратів — не одиниця; часто сума самих чисел дорівнює 1.
      const d = r.vybir([3, 4, 5, 7, 8, 9]);
      do {
        const n = r.chyslo(1, d - 1);
        [x, y] = r.shans() ? [[n, d], [d - n, d]] : [[n * (r.shans() ? 1 : -1), d], [r.chyslo(1, d - 1) * (r.shans() ? 1 : -1), d]];
      } while (kv(x[0]) + kv(y[0]) === kv(d) || nsd(x[0], d) > 1 || nsd(y[0], d) > 1);
    }
    const s: Dr = [kv(x[0]) + kv(y[0]), kv(x[1])];
    return {
      pytannia: `Чи існує кут α, для якого $\\sin\\alpha = ${td(x)}$ і $\\cos\\alpha = ${td(y)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Піднеси обидва числа до квадрата й додай. Що має вийти? Самі числа додавати не треба.',
      rozviazok: `$${td([kv(x[0]), kv(x[1])])} + ${td([kv(y[0]), kv(y[1])])} = ${tak ? '1' : td(skor(s))}$${tak ? ' — така точка на колі є.' : ', а має бути 1. Такого кута немає.'}`,
    };
  }
  const z = r.shans() ? 1 : -1;
  const n = r.vybir([2, 4, 5, 8, 10]);
  const od = Math.round(1000 / n); // тисячні
  const khyba = n === 2 || r.shans() ? -od : 1000 - od;
  const y = z * (tak ? od : khyba);
  return {
    pytannia: `Чи існує кут α, для якого $\\tg\\alpha = ${z * n}$ і $\\ctg\\alpha = ${tdes(y, 3)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Перемнож ці числа. Чому має дорівнювати добуток тангенса й котангенса одного кута?',
    rozviazok: `$${z * n} \\cdot ${y < 0 ? `(${tdes(y, 3)})` : tdes(y, 3)} = ${tdes(z * n * y, 3)}$${tak ? ' — добуток дорівнює 1, такий кут є.' : ', а має бути 1. Такого кута немає.'}`,
  };
}

const FORMULY: [string, string, string[], string][] = [
  ['1 + \\tg^2\\alpha', '\\frac{1}{\\cos^2\\alpha}', ['\\frac{1}{\\sin^2\\alpha}', '\\ctg^2\\alpha', '\\cos^2\\alpha'], 'Поділи $\\sin^2\\alpha + \\cos^2\\alpha = 1$ на $\\cos^2\\alpha$: перший доданок стане $\\tg^2\\alpha$'],
  ['1 + \\ctg^2\\alpha', '\\frac{1}{\\sin^2\\alpha}', ['\\frac{1}{\\cos^2\\alpha}', '\\tg^2\\alpha', '\\sin^2\\alpha'], 'Поділи $\\sin^2\\alpha + \\cos^2\\alpha = 1$ на $\\sin^2\\alpha$: другий доданок стане $\\ctg^2\\alpha$'],
  ['1 - \\sin^2\\alpha', '\\cos^2\\alpha', ['\\cos\\alpha', '\\tg^2\\alpha', '-\\cos^2\\alpha'], 'У рівності $\\sin^2\\alpha + \\cos^2\\alpha = 1$ перенеси $\\sin^2\\alpha$ праворуч'],
  ['1 - \\cos^2\\alpha', '\\sin^2\\alpha', ['\\sin\\alpha', '\\ctg^2\\alpha', '-\\sin^2\\alpha'], 'У рівності $\\sin^2\\alpha + \\cos^2\\alpha = 1$ перенеси $\\cos^2\\alpha$ праворуч'],
  ['\\tg\\alpha \\cdot \\ctg\\alpha', '1', ['0', '\\tg^2\\alpha', '\\sin^2\\alpha'], 'Синус і косинус у двох дробах скоротяться'],
  ['\\frac{\\cos\\alpha}{\\sin\\alpha}', '\\ctg\\alpha', ['\\tg\\alpha', '1', '\\frac{1}{\\ctg\\alpha}'], 'Косинус у чисельнику — це котангенс'],
  ['\\frac{1}{\\tg\\alpha}', '\\ctg\\alpha', ['\\frac{\\sin\\alpha}{\\cos\\alpha}', '\\cos\\alpha', '-\\tg\\alpha'], 'Тангенс — це $\\frac{\\sin\\alpha}{\\cos\\alpha}$, а перевернутий дріб дорівнює $\\frac{\\cos\\alpha}{\\sin\\alpha}$'],
];
const knopka = (t: string) => (/^-?\d+$/.test(t) ? t.replace('-', '−') : `$${t}$`);
function formula(r: Vypadok): TrenZavdannia {
  const [v, vidp, khybni, chomu] = r.vybir(FORMULY);
  return {
    pytannia: 'Чому дорівнює цей вираз?',
    vyraz: `$${v}$`,
    vidpovid: knopka(vidp),
    varianty: r.peremishaty([vidp, ...khybni]).map(knopka),
    pidkazka: 'Головна рівність: $\\sin^2\\alpha + \\cos^2\\alpha = 1$. А тангенс і котангенс — частки синуса й косинуса.',
    rozviazok: `${chomu}. Отже, $${v} = ${vidp}$.`,
  };
}

// ——— Рівень 2 ———

/** Тангенс або котангенс за синусом чи косинусом: два кроки і два знаки. */
function tanhens(r: Vypadok): TrenZavdannia {
  const k = kut(r);
  const [f, g] = r.vybir<[SC, SC]>([['sin', 'cos'], ['cos', 'sin']]);
  const t = r.vybir(['tg', 'tg', 'ctg'] as const);
  const [n, d] = t === 'tg' ? [k.sin, k.cos] : [k.cos, k.sin];
  const v = drib([n, d]);
  return {
    pytannia: `$${TEXF[f]}\\alpha = ${td([k[f], k.h])}$, ${deKut(r, k.q)}. Знайди $${TEXF[t]}\\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: `$${TEXF[t]}\\alpha$`,
    pidkazka: `Спершу знайди $${TEXF[g]}\\alpha$ (не забудь про знак), а потім поділи: $${TEXF[t]}\\alpha = ${t === 'tg' ? '\\frac{\\sin\\alpha}{\\cos\\alpha}' : '\\frac{\\cos\\alpha}{\\sin\\alpha}'}$.`,
    rozviazok: `$${TEXF[g]}^2\\alpha = 1 - ${td([kv(k[f]), kv(k.h)])} = ${td([kv(k[g]), kv(k.h)])}$. ${chomuZnak(g, k.q)}: $${TEXF[g]}\\alpha = ${td([k[g], k.h])}$. $${TEXF[t]}\\alpha = ${tdd([n, k.h])} : ${tdd([d, k.h])} = ${td(skor([n, d]))}$.`,
  };
}

/** За тангенсом чи котангенсом — квадрат косинуса або синуса. */
function kvadratZaTanhensom(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = r.vybir(['tg', 'ctg'] as const);
    const f = r.vybir(['sin', 'cos'] as const);
    const [n, d] = r.shans(0.6) ? [r.chyslo(2, 9), 1] : r.rizni(2, 1, 6);
    if (d > 1 && (nsd(n, d) > 1 || n === 1)) continue;
    const z = r.shans(0.6) ? 1 : -1;
    // tg → cos²: 1/(1 + tg²); ctg → sin²: 1/(1 + ctg²). Інша функція — від одиниці.
    const priama = t === 'tg' ? 'cos' : 'sin';
    const s = kv(n) + kv(d);
    const [p, inshyi]: [Dr, Dr] = [[kv(d), s], [kv(n), s]];
    const v = drib(f === priama ? p : inshyi);
    const kvT: Dr = [kv(n), kv(d)];
    return {
      pytannia: `$${TEXF[t]}\\alpha = ${td([z * n, d])}$. Знайди $${TEXF[f]}^2\\alpha$. ${naprykl(v)}`,
      ...v,
      nevidome: `$${TEXF[f]}^2\\alpha$`,
      pidkazka: `$1 + ${TEXF[t]}^2\\alpha = \\frac{1}{${TEXF[priama]}^2\\alpha}$${f === priama ? '.' : `, а далі $${TEXF[f]}^2\\alpha = 1 - ${TEXF[priama]}^2\\alpha$.`}`,
      rozviazok: `$1 + ${td(kvT)} = ${td([s, kv(d)])}$, тож $${TEXF[priama]}^2\\alpha = ${td(p)}$${f === priama ? '.' : `, а $${TEXF[f]}^2\\alpha = 1 - ${td(p)} = ${td(inshyi)}$.`}`,
    };
  }
}

/** Тангенс і чверть → косинус чи синус. */
function zaTanhensom(r: Vypadok): TrenZavdannia {
  const k = kut(r);
  const f = r.vybir(['sin', 'cos'] as const);
  const v = drib([k[f], k.h]);
  const [a, b] = [Math.abs(k.sin), Math.abs(k.cos)];
  return {
    pytannia: `$\\tg\\alpha = ${td([k.sin * Math.sign(k.cos), b])}$, ${deKut(r, k.q)}. Знайди $${TEXF[f]}\\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: `$${TEXF[f]}\\alpha$`,
    pidkazka: `$1 + \\tg^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ — звідси косинус зі знаком за чвертю.${f === 'sin' ? ' Далі $\\sin\\alpha = \\tg\\alpha \\cdot \\cos\\alpha$.' : ''}`,
    rozviazok: `$1 + ${td([kv(a), kv(b)])} = ${td([kv(k.h), kv(b)])}$, тож $\\cos^2\\alpha = ${td([kv(b), kv(k.h)])}$. ${chomuZnak('cos', k.q)}: $\\cos\\alpha = ${td([k.cos, k.h])}$.${
      f === 'sin' ? ` $\\sin\\alpha = ${tdd([k.sin * Math.sign(k.cos), b])} \\cdot ${tdd([k.cos, k.h])} = ${td([k.sin, k.h])}$.` : ''
    }`,
  };
}

/** Вираз → простий запис; хибні варіанти — типові помилки. */
export const SPROSHCHENNIA: [string, string, string[], string][] = [
  ['(1 - \\cos^2\\alpha) \\cdot \\ctg^2\\alpha', '\\cos^2\\alpha', ['\\sin^2\\alpha', '1', '\\tg^2\\alpha'], '\\sin^2\\alpha \\cdot \\frac{\\cos^2\\alpha}{\\sin^2\\alpha} = \\cos^2\\alpha'],
  ['(1 - \\sin^2\\alpha) \\cdot \\tg^2\\alpha', '\\sin^2\\alpha', ['\\cos^2\\alpha', '1', '\\ctg^2\\alpha'], '\\cos^2\\alpha \\cdot \\frac{\\sin^2\\alpha}{\\cos^2\\alpha} = \\sin^2\\alpha'],
  ['\\sin^2\\alpha + \\cos^2\\alpha + \\tg^2\\alpha', '\\frac{1}{\\cos^2\\alpha}', ['\\frac{1}{\\sin^2\\alpha}', '1', '2\\tg^2\\alpha'], '1 + \\tg^2\\alpha = \\frac{1}{\\cos^2\\alpha}'],
  ['\\sin^2\\alpha + \\cos^2\\alpha + \\ctg^2\\alpha', '\\frac{1}{\\sin^2\\alpha}', ['\\frac{1}{\\cos^2\\alpha}', '1', '2\\ctg^2\\alpha'], '1 + \\ctg^2\\alpha = \\frac{1}{\\sin^2\\alpha}'],
  ['\\tg\\alpha \\cdot \\ctg\\alpha - \\cos^2\\alpha', '\\sin^2\\alpha', ['\\cos^2\\alpha', '-\\cos^2\\alpha', '0'], '1 - \\cos^2\\alpha = \\sin^2\\alpha'],
  ['\\tg\\alpha \\cdot \\ctg\\alpha - \\sin^2\\alpha', '\\cos^2\\alpha', ['\\sin^2\\alpha', '-\\sin^2\\alpha', '0'], '1 - \\sin^2\\alpha = \\cos^2\\alpha'],
  ['\\frac{1}{\\cos^2\\alpha} - 1', '\\tg^2\\alpha', ['\\ctg^2\\alpha', '\\sin^2\\alpha', '-\\tg^2\\alpha'], '(1 + \\tg^2\\alpha) - 1 = \\tg^2\\alpha'],
  ['\\frac{1}{\\sin^2\\alpha} - 1', '\\ctg^2\\alpha', ['\\tg^2\\alpha', '\\cos^2\\alpha', '-\\ctg^2\\alpha'], '(1 + \\ctg^2\\alpha) - 1 = \\ctg^2\\alpha'],
  ['\\frac{1}{\\sin^2\\alpha} - \\ctg^2\\alpha', '1', ['0', '\\tg^2\\alpha', '\\sin^2\\alpha'], '(1 + \\ctg^2\\alpha) - \\ctg^2\\alpha = 1'],
  ['\\cos^2\\alpha \\cdot (1 + \\tg^2\\alpha)', '1', ['\\cos^2\\alpha', '\\sin^2\\alpha', '\\tg^2\\alpha'], '\\cos^2\\alpha \\cdot \\frac{1}{\\cos^2\\alpha} = 1'],
  ['\\frac{\\sin^2\\alpha - 1}{\\cos^2\\alpha}', '-1', ['1', '\\tg^2\\alpha', '-\\tg^2\\alpha'], '\\frac{-\\cos^2\\alpha}{\\cos^2\\alpha} = -1'],
  ['\\frac{1 - \\cos^2\\alpha}{1 - \\sin^2\\alpha}', '\\tg^2\\alpha', ['\\ctg^2\\alpha', '1', '\\tg\\alpha'], '\\frac{\\sin^2\\alpha}{\\cos^2\\alpha} = \\tg^2\\alpha'],
  ['1 - \\sin\\alpha\\cos\\alpha\\tg\\alpha', '\\cos^2\\alpha', ['\\sin^2\\alpha', '0', '-\\sin^2\\alpha'], '1 - \\sin\\alpha\\cos\\alpha \\cdot \\frac{\\sin\\alpha}{\\cos\\alpha} = 1 - \\sin^2\\alpha = \\cos^2\\alpha'],
  ['1 - \\sin\\alpha\\cos\\alpha\\ctg\\alpha', '\\sin^2\\alpha', ['\\cos^2\\alpha', '0', '-\\cos^2\\alpha'], '1 - \\sin\\alpha\\cos\\alpha \\cdot \\frac{\\cos\\alpha}{\\sin\\alpha} = 1 - \\cos^2\\alpha = \\sin^2\\alpha'],
  ['\\ctg^2\\alpha \\cdot (1 + \\tg^2\\alpha)', '\\frac{1}{\\sin^2\\alpha}', ['\\frac{1}{\\cos^2\\alpha}', '1', '\\ctg^2\\alpha'], '\\ctg^2\\alpha + 1 = \\frac{1}{\\sin^2\\alpha}'],
  ['\\sin^2\\alpha + \\sin^2\\alpha\\ctg^2\\alpha', '1', ['\\sin^2\\alpha', '2\\sin^2\\alpha', '\\cos^2\\alpha'], '\\sin^2\\alpha + \\cos^2\\alpha = 1'],
  ['(1 + \\sin\\alpha)(\\sin\\alpha - 1)', '-\\cos^2\\alpha', ['\\cos^2\\alpha', '\\sin^2\\alpha', '-\\sin^2\\alpha'], '\\sin^2\\alpha - 1 = -\\cos^2\\alpha'],
];
function sprostyty(r: Vypadok): TrenZavdannia {
  const [v, vidp, khybni, khid] = r.vybir(SPROSHCHENNIA);
  return {
    pytannia: `Спрости вираз $${v}$.`,
    vidpovid: knopka(vidp),
    varianty: r.peremishaty([vidp, ...khybni]).map(knopka),
    pidkazka: 'Заміни тангенс і котангенс дробами або впізнай частину головної рівності: $1 - \\sin^2\\alpha$, $1 - \\cos^2\\alpha$, $1 + \\tg^2\\alpha$.',
    rozviazok: `$${v} = ${khid}$.`,
  };
}

/** Числовий вираз без калькулятора: кут той самий, тож усе згортається. */
function bezKalkuliatora(r: Vypadok): TrenZavdannia {
  const a = r.krim(8, 82, [30, 45, 60]);
  const [k, m] = [r.chyslo(2, 9), r.chyslo(2, 9)];
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `$${k}\\sin^2 ${a}° + ${k}\\cos^2 ${a}° - ${m}\\tg ${a}° \\cdot \\ctg ${a}° =$`,
      vidpovid: ch(k - m),
      pidkazka: 'Винеси спільний множник за дужки. Скільки буде в дужках? А чому дорівнює добуток тангенса й котангенса?',
      rozviazok: `Сума квадратів дорівнює 1, добуток тангенса й котангенса — теж 1: ${k} · 1 − ${m} · 1 = ${ch(k - m)}.`,
    };
  if (typ === 1)
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `$\\frac{${k}}{\\cos^2 ${a}°} - ${k}\\tg^2 ${a}° =$`,
      vidpovid: k,
      pidkazka: 'Заміни дріб $\\frac{1}{\\cos^2\\alpha}$ на $1 + \\tg^2\\alpha$.',
      rozviazok: `$\\frac{1}{\\cos^2 ${a}°} - \\tg^2 ${a}°$ — це 1, бо $1 + \\tg^2\\alpha = \\frac{1}{\\cos^2\\alpha}$. ${k} · 1 = ${k}.`,
    };
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `$${k}\\sin^2 ${a}° \\cdot (1 + \\ctg^2 ${a}°) =$`,
    vidpovid: k,
    pidkazka: 'Чому дорівнює $1 + \\ctg^2\\alpha$?',
    rozviazok: `$1 + \\ctg^2 ${a}° = \\frac{1}{\\sin^2 ${a}°}$, квадрат синуса скоротиться: ${k} · 1 = ${k}.`,
  };
}

// ——— Рівень 3 ———

/** Дріб із синуса й косинуса через тангенс: ділимо чисельник і знаменник на cos α. */
function drobomCherezTanhens(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = r.krim(-5, 6, [0, 1, -1]);
    const [a, b, c, d] = [r.chyslo(1, 5), r.krim(-5, 5, [0]), r.chyslo(1, 4), r.krim(-5, 5, [0])];
    const [n, z] = [a * t + b, c * t + d];
    if (!n || !z || a * d === b * c || Math.abs(skor([n, z])[1]) > 12) continue;
    const kf = (k: number, f: string, pershyi: boolean) => `${k < 0 ? (pershyi ? '-' : ' - ') : pershyi ? '' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${f}`;
    const chyslom = (k: number, m: number) => `${k === 1 ? '' : `${k} \\cdot `}${t < 0 ? (k === 1 ? t : `(${t})`) : t} ${m < 0 ? '-' : '+'} ${Math.abs(m)}`;
    const vilnyi = (m: number) => ` ${m < 0 ? '-' : '+'} ${Math.abs(m)}`;
    const v = drib([n, z]);
    const [sn, cs] = ['\\sin\\alpha', '\\cos\\alpha'];
    const tsile = skor([n, z])[1] === 1;
    return {
      pytannia: `$\\tg\\alpha = ${t}$. Знайди значення виразу $\\frac{${kf(a, sn, true)}${kf(b, cs, false)}}{${kf(c, sn, true)}${kf(d, cs, false)}}$.${tsile ? '' : ` ${naprykl(v)}`}`,
      ...v,
      pidkazka: 'Поділи чисельник і знаменник на $\\cos\\alpha$: синус стане тангенсом, а косинус — одиницею.',
      rozviazok: `Ділимо на $\\cos\\alpha$: $\\frac{${kf(a, '\\tg\\alpha', true)}${vilnyi(b)}}{${kf(c, '\\tg\\alpha', true)}${vilnyi(d)}}$. Підставляємо: $\\frac{${chyslom(a, b)}}{${chyslom(c, d)}} = \\frac{${n}}{${z}}${`\\frac{${n}}{${z}}` === tvidpovidDrib(n, z, false) ? '' : ` = ${tvidpovidDrib(n, z, false)}`}$.`,
    };
  }
}

/** sin α ± cos α = s → sin α · cos α: підносимо до квадрата. */
function dobutokZaSumoiu(r: Vypadok): TrenZavdannia {
  const plus = r.shans(0.6);
  const s = r.chyslo(1, 14) * (r.shans(0.75) ? 1 : -1); // десяті, |s| < √2
  const x = plus ? 5 * (s * s - 100) : 5 * (100 - s * s); // тисячні
  if (!x) return dobutokZaSumoiu(r);
  const zn = plus ? '+' : '-';
  return {
    pytannia: `$\\sin\\alpha ${zn} \\cos\\alpha = ${tdes(s, 1)}$. Знайди $\\sin\\alpha\\cos\\alpha$. Запиши десятковим дробом.`,
    vidpovid: des(x, 3),
    nevidome: '$\\sin\\alpha\\cos\\alpha$',
    pidkazka: 'Піднеси обидві частини до квадрата. Сума квадратів синуса й косинуса дорівнює 1 — що залишиться?',
    rozviazok: `$(\\sin\\alpha ${zn} \\cos\\alpha)^2 = 1 ${zn} 2\\sin\\alpha\\cos\\alpha$, а з умови це $${s < 0 ? `(${tdes(s, 1)})` : tdes(s, 1)}^2 = ${tdes(s * s, 2)}$. Тож $2\\sin\\alpha\\cos\\alpha = ${plus ? `${tdes(s * s, 2)} - 1` : `1 - ${tdes(s * s, 2)}`} = ${tdes(2 * x, 3)}$, а $\\sin\\alpha\\cos\\alpha = ${tdes(x, 3)}$.`,
  };
}

/** tg α ± ctg α = k → tg²α + ctg²α. */
function sumaKvadrativTanhensiv(r: Vypadok): TrenZavdannia {
  const plus = r.shans(0.6);
  const k = (plus ? r.chyslo(4, 13) : r.chyslo(1, 11)) * 5 * (r.shans(0.75) ? 1 : -1); // десяті
  const x = k * k + (plus ? -200 : 200); // соті
  const zn = plus ? '+' : '-';
  return {
    pytannia: `$\\tg\\alpha ${zn} \\ctg\\alpha = ${tdes(k, 1)}$. Знайди $\\tg^2\\alpha + \\ctg^2\\alpha$.`,
    vidpovid: des(x, 2),
    nevidome: '$\\tg^2\\alpha + \\ctg^2\\alpha$',
    pidkazka: `Піднеси обидві частини до квадрата. Посередині буде подвоєний добуток $\\tg\\alpha \\cdot \\ctg\\alpha$ — чому він дорівнює?`,
    rozviazok: `$(\\tg\\alpha ${zn} \\ctg\\alpha)^2 = \\tg^2\\alpha ${zn} 2 + \\ctg^2\\alpha$, бо $\\tg\\alpha \\cdot \\ctg\\alpha = 1$. Тож шукана сума дорівнює $${k < 0 ? `(${tdes(k, 1)})` : tdes(k, 1)}^2 ${plus ? '-' : '+'} 2 = ${tdes(x, 2)}$.`,
  };
}

/** sin⁴α − cos⁴α за квадратом синуса; sin⁴α + cos⁴α за добутком. */
function chetvertiStepeni(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const f = r.vybir(['sin', 'cos'] as const);
    const g = f === 'sin' ? 'cos' : 'sin';
    const x = r.krim(5, 95, [50]); // соті, квадрат першої функції
    const vidomo = r.vybir([f, g]);
    const kvV = vidomo === f ? x : 100 - x;
    const rez = 2 * x - 100;
    return {
      pytannia: `$${TEXF[vidomo]}^2\\alpha = ${tdes(kvV, 2)}$. Знайди $${TEXF[f]}^4\\alpha - ${TEXF[g]}^4\\alpha$.`,
      vidpovid: des(rez, 2),
      pidkazka: 'Різниця квадратів: $a^2 - b^2 = (a - b)(a + b)$. Чому дорівнює $\\sin^2\\alpha + \\cos^2\\alpha$?',
      rozviazok: `$(${TEXF[f]}^2\\alpha - ${TEXF[g]}^2\\alpha)(${TEXF[f]}^2\\alpha + ${TEXF[g]}^2\\alpha)$, друга дужка — це 1. Квадрат другої функції: $1 - ${tdes(kvV, 2)} = ${tdes(100 - kvV, 2)}$. Різниця: $${tdes(x, 2)} - ${tdes(100 - x, 2)} = ${tdes(rez, 2)}$.`,
    };
  }
  const p = r.krim(-5, 5, [0]); // десяті: |sin α cos α| ≤ 0,5
  const rez = 100 - 2 * p * p;
  return {
    pytannia: `$\\sin\\alpha\\cos\\alpha = ${tdes(p, 1)}$. Знайди $\\sin^4\\alpha + \\cos^4\\alpha$.`,
    vidpovid: des(rez, 2),
    pidkazka: 'Піднеси до квадрата рівність $\\sin^2\\alpha + \\cos^2\\alpha = 1$ і подивись, що зайве.',
    rozviazok: `$(\\sin^2\\alpha + \\cos^2\\alpha)^2 = \\sin^4\\alpha + 2\\sin^2\\alpha\\cos^2\\alpha + \\cos^4\\alpha$, і це 1. Тож шукана сума дорівнює $1 - 2 \\cdot ${p < 0 ? `(${tdes(p, 1)})` : tdes(p, 1)}^2 = 1 - ${tdes(2 * p * p, 2)} = ${tdes(rez, 2)}$.`,
  };
}

/** a·sin²α + b·cos²α + c: лишаємо одну функцію і дивимось на межі квадрата. */
function mezhiVyrazu(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 1, 9);
  const c = r.krim(-6, 6, [0]);
  const naib = r.shans();
  const rez = (naib ? Math.max(a, b) : Math.min(a, b)) + c;
  const kf = (k: number) => (k === 1 ? '' : k);
  const dod = (k: number) => (k ? ` ${k < 0 ? '-' : '+'} ${Math.abs(k)}` : '');
  // a sin² + b cos² = b + (a − b) sin², якщо a > b, інакше a + (b − a) cos².
  const [f, menshe, r1] = a > b ? (['\\sin', b, a - b] as const) : (['\\cos', a, b - a] as const);
  const stala = menshe + c;
  return {
    pytannia: `Знайди ${naib ? 'найбільше' : 'найменше'} значення виразу $${kf(a)}\\sin^2\\alpha + ${kf(b)}\\cos^2\\alpha${dod(c)}$.`,
    vidpovid: ch(rez),
    pidkazka: `Залиш одну функцію: заміни $${f === '\\sin' ? '\\cos^2\\alpha = 1 - \\sin^2\\alpha' : '\\sin^2\\alpha = 1 - \\cos^2\\alpha'}$. Квадрат синуса чи косинуса — від 0 до 1.`,
    rozviazok: `Після заміни дістаємо $${kf(r1)}${f}^2\\alpha${dod(stala)}$. ${naib ? 'Найбільше' : 'Найменше'} значення — при $${f}^2\\alpha = ${naib ? 1 : 0}$, і це ${naib && stala ? `$${r1}${dod(stala)} = ${rez}$` : ch(rez)}.`,
  };
}

/** Тотожність із пропуском. */
export const TOTOZHNOSTI: [string, string, string, string[], string][] = [
  ['\\frac{\\cos\\alpha}{1 - \\sin\\alpha} = \\frac{1 + \\sin\\alpha}{', '}', '\\cos\\alpha', ['\\sin\\alpha', '1 - \\cos\\alpha', '\\cos^2\\alpha'], 'За правилом пропорції $\\square \\cdot \\cos\\alpha = (1 - \\sin\\alpha)(1 + \\sin\\alpha) = \\cos^2\\alpha$'],
  ['\\frac{\\sin\\alpha}{1 + \\cos\\alpha} = \\frac{1 - \\cos\\alpha}{', '}', '\\sin\\alpha', ['\\cos\\alpha', '1 + \\sin\\alpha', '\\sin^2\\alpha'], 'За правилом пропорції $\\square \\cdot \\sin\\alpha = (1 + \\cos\\alpha)(1 - \\cos\\alpha) = \\sin^2\\alpha$'],
  ['\\tg\\alpha + \\ctg\\alpha = \\frac{1}{', '}', '\\sin\\alpha\\cos\\alpha', ['\\sin\\alpha + \\cos\\alpha', '\\sin^2\\alpha', '\\cos^2\\alpha'], 'Спільний знаменник дробів $\\frac{\\sin\\alpha}{\\cos\\alpha}$ і $\\frac{\\cos\\alpha}{\\sin\\alpha}$ дорівнює $\\sin\\alpha\\cos\\alpha$, а в чисельнику $\\sin^2\\alpha + \\cos^2\\alpha = 1$'],
  ['\\tg^2\\alpha - \\sin^2\\alpha = \\tg^2\\alpha \\cdot ', '', '\\sin^2\\alpha', ['\\cos^2\\alpha', '\\tg^2\\alpha', '1'], '$\\sin^2\\alpha = \\tg^2\\alpha\\cos^2\\alpha$, тож виносимо $\\tg^2\\alpha$ за дужки: у дужках $1 - \\cos^2\\alpha$'],
  ['\\ctg^2\\alpha - \\cos^2\\alpha = \\ctg^2\\alpha \\cdot ', '', '\\cos^2\\alpha', ['\\sin^2\\alpha', '\\ctg^2\\alpha', '1'], '$\\cos^2\\alpha = \\ctg^2\\alpha\\sin^2\\alpha$, тож виносимо $\\ctg^2\\alpha$ за дужки: у дужках $1 - \\sin^2\\alpha$'],
  ['\\frac{1 + \\tg\\alpha}{1 + \\ctg\\alpha} = ', '', '\\tg\\alpha', ['\\ctg\\alpha', '1', '\\tg^2\\alpha'], '$1 + \\ctg\\alpha = \\frac{\\tg\\alpha + 1}{\\tg\\alpha}$, тож однакові суми скоротяться'],
  ['\\frac{1}{1 + \\tg^2\\alpha} + \\frac{1}{1 + \\ctg^2\\alpha} = ', '', '1', ['2', '\\cos^2\\alpha', '\\sin^2\\alpha'], 'Перший дріб дорівнює $\\cos^2\\alpha$, а другий $\\sin^2\\alpha$'],
  ['(\\sin\\alpha + \\cos\\alpha)^2 + (\\sin\\alpha - \\cos\\alpha)^2 = ', '', '2', ['1', '0', '4\\sin\\alpha\\cos\\alpha'], 'Подвоєні добутки мають різні знаки і зникають, а $\\sin^2\\alpha + \\cos^2\\alpha$ буде двічі'],
  ['(\\tg\\alpha + \\ctg\\alpha)^2 - (\\tg\\alpha - \\ctg\\alpha)^2 = ', '', '4', ['0', '2', '1'], 'Квадрати взаємно знищуються, лишається $4\\tg\\alpha \\cdot \\ctg\\alpha$'],
];
function virna(r: Vypadok): TrenZavdannia {
  const [do_, pislia, vidp, khybni, chomu] = r.vybir(TOTOZHNOSTI);
  return {
    pytannia: `Що треба поставити у віконце, щоб рівність була правильна для всіх допустимих α?\n$${do_}\\square${pislia}$`,
    vidpovid: knopka(vidp),
    varianty: r.peremishaty([vidp, ...khybni]).map(knopka),
    pidkazka: 'Перетворюй лише одну частину: заміни тангенс і котангенс дробами, шукай різницю квадратів і $\\sin^2\\alpha + \\cos^2\\alpha$. Або підстав зручний кут, наприклад 45° чи 30°.',
    rozviazok: `${chomu}. У віконці має бути ${knopka(vidp)}.`,
  };
}

export default {
  rivni: ['друга функція, знак за чвертю', 'тангенс, спрощення', 'вирази за тангенсом чи сумою'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([druhaFunktsiia, druhaFunktsiia, druhaFunktsiia, korinZiZnakom, obernene, chyMozhe, formula])(r);
    if (riven === 2) return r.vybir([tanhens, tanhens, kvadratZaTanhensom, zaTanhensom, sprostyty, sprostyty, bezKalkuliatora])(r);
    return r.vybir([drobomCherezTanhens, drobomCherezTanhens, dobutokZaSumoiu, sumaKvadrativTanhensiv, chetvertiStepeni, mezhiVyrazu, virna])(r);
  },
} satisfies Henerator;
