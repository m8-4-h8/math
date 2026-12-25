// Рівняння tg x = a, ctg x = a і рівняння зі складеним кутом (Істер, алгебра 10, § 16): арктангенс і арккотангенс у градусах, загальний
// розв'язок із кроком π, котангенс через тангенс, котре рівняння має розв'язки; f(mx) = a: крок ділиться, знаменник у записі, найменший
// додатний корінь, скільки коренів за оберт, зсув кута; зсув і множник разом, приплив, колесо й температура, sin x cos x = a, сума коренів,
// множник за розв'язками.
import { des, raziv, tdes, VIKNO, zVelykoi, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import {
  ark,
  bukva,
  koreni,
  kotryiZapys,
  odnaSeriia,
  plusMinus,
  poiasnennia,
  serii,
  texArk,
  texPeriod,
  texSeriiaHrad,
  tochkyZapysu,
  zapysRozv,
  zChereduvanniam,
  zKoefitsiientom,
  ZNACH_SC,
  ZNACH_T,
  type SC,
  type Zapys,
} from '../rivnianniaTryh.ts';
import { chastkaPi, TEXF, texPi, texZ, type Fn, type Tochne } from '../tochni.ts';

type T = 'tg' | 'ctg';
const NAZVA: Record<Fn, string> = { sin: 'синус', cos: 'косинус', tg: 'тангенс', ctg: 'котангенс' };
const NAZVA_ARK: Record<T, string> = { tg: 'Арктангенс', ctg: 'Арккотангенс' };
const MEZHI: Record<T, string> = { tg: 'між −90° і 90°', ctg: 'між 0° і 180°' };
const TEXMEZHI: Record<T, string> = { tg: 'між $-90°$ і $90°$', ctg: 'між $0°$ і $180°$' };
const zT = (r: Vypadok): T => r.vybir(['tg', 'tg', 'ctg'] as const);
const NE_NUL = ZNACH_T.filter((a) => a.z);
/** Табличні значення синуса й косинуса з двома точками за оберт. */
const ZVYCHAINI = ZNACH_SC.filter((a) => a.z && !(a.n === 1 && a.d === 1));
const kutF = (f: Fn, g: number) => `${TEXF[f]}${g < 0 ? `(${g}°)` : ` ${g}°`}`;
const hr = (g: number) => `${String(g).replace('.', '{,}')}°`;
const rivn = (f: Fn, a: Tochne) => `${TEXF[f]} x = ${texZ(a)}`;

// ——— Рівень 1 ———

function duha(r: Vypadok): TrenZavdannia {
  const f = zT(r);
  const a = r.vybir(ZNACH_T);
  const g = ark(f, a);
  return {
    pytannia: 'Обчисли. Відповідь — у градусах.',
    vyraz: `$${texArk(f, a)} =$`,
    vidpovid: g,
    odynytsi: '°',
    pidkazka: `${NAZVA_ARK[f]} — це кут ${MEZHI[f]}. ${zVelykoi(NAZVA[f])} якого з них дорівнює числу в завданні?`,
    rozviazok: `$${kutF(f, g)} = ${texZ(a)}$, і кут $${g}°$ лежить ${TEXMEZHI[f]}.`,
  };
}

/** Схожі записи: крок 2π, зайвий ±, кут іншої функції, протилежний кут. */
function skhozhi(f: T, a: Tochne): Zapys[] {
  const g = ark(f, a);
  const hostryi = Math.abs(g > 90 ? 180 - g : g);
  return [odnaSeriia(g, 360), plusMinus(hostryi, 180), plusMinus(hostryi, 360), odnaSeriia(-g, 180), odnaSeriia(90 - g, 180)];
}
function zahalnyi(r: Vypadok): TrenZavdannia {
  const f = zT(r);
  const a = r.vybir(r.shans(0.85) ? NE_NUL : ZNACH_T);
  const z = r.shans(0.35) ? zKoefitsiientom(r, `${TEXF[f]} x`, a) : null;
  const khybni = a.z ? skhozhi(f, a) : [odnaSeriia(0, 360), odnaSeriia(0, 180), odnaSeriia(90, 180), odnaSeriia(90, 360), odnaSeriia(45, 180)];
  return {
    pytannia: `Котрий запис дає всі розв'язки рівняння $${z ? z.rivn : rivn(f, a)}$?`,
    ...kotryiZapys(r, zapysRozv(f, a), khybni),
    pidkazka: `${z ? `Спершу залиш зліва лише ${NAZVA[f]}. ` : ''}Знайди один кут. А через скільки повторюється ${NAZVA[f]}?`,
    rozviazok: `${z ? `$${z.krok}$. ` : ''}${poiasnennia(f, a)}`,
  };
}

function znamennyk(r: Vypadok): TrenZavdannia {
  const f = zT(r);
  const a = r.vybir(NE_NUL);
  const g = ark(f, a);
  const tochna = texPi(g);
  const zapys = `${tochna} + \\pi k`;
  return {
    pytannia: `Ось усі розв'язки рівняння $${rivn(f, a)}$. Яке число у віконці?`,
    vyraz: `$x = ${zapys.replace(/\}\{(\d)\}/, '}{\\square}')}$`,
    vidpovid: Number(tochna.match(/\}\{(\d)\}$/)![1]),
    nevidome: VIKNO,
    pidkazka: `Знайди в таблиці кут, ${NAZVA[f]} якого дорівнює $${texZ({ ...a, z: 1 })}$, і запиши його через π.${a.z < 0 ? (f === 'tg' ? " Тангенс від'ємний, тож кут від'ємний." : " Котангенс від'ємний, тож кут тупий.") : ''}`,
    rozviazok: `$${texArk(f, a)} = ${tochna}$, тож $x = ${zapys}$.`,
  };
}

/** Котре з чотирьох рівнянь має розв'язки: тангенс чи котангенс великого числа. */
function maieRozviazky(r: Vypadok): TrenZavdannia {
  const f = zT(r);
  const c = r.chyslo(2, 40);
  const tak = `$${TEXF[f]} x = ${r.shans() ? '-' : ''}${c}$`;
  const chuzhi = new Set<string>();
  while (chuzhi.size < 3) {
    const h = r.vybir(['sin', 'cos'] as const);
    const v = r.vybir([r.chyslo(2, 9), r.chyslo(2, 9), 'd'] as const);
    const m = r.vybir(['x', 'x', '2x', '3x', '5x']);
    chuzhi.add(`$${TEXF[h]} ${m} = ${r.shans() ? '-' : ''}${v === 'd' ? tdes(r.chyslo(11, 19), 1) : v}$`);
  }
  return {
    pytannia: "Котре рівняння має розв'язки?",
    vidpovid: tak,
    varianty: r.peremishaty([tak, ...chuzhi]),
    pidkazka: 'Котра з функцій може набувати як завгодно великих значень?',
    rozviazok: `Синус і косинус не виходять за межі від $-1$ до $1$, хоч би який був кут. А ${NAZVA[f]} набуває будь-якого значення, тож розв'язки має ${tak}.`,
  };
}

/** ctg x = 0,4 — те саме, що tg x = 2,5. */
function cherezTanhens(r: Vypadok): TrenZavdannia {
  // Числа в сотих, їхній добуток — 1: 0,4 і 2,5.
  const [a, b] = r.vybir<[number, number]>([[50, 200], [200, 50], [40, 250], [250, 40], [20, 500], [500, 20], [25, 400], [400, 25], [125, 80], [80, 125], [10, 1000], [1000, 10]]);
  const z = r.shans(0.35) ? -1 : 1;
  const f = r.vybir(['tg', 'ctg', 'ctg'] as const);
  const h = f === 'tg' ? 'ctg' : 'tg';
  const dano = `$${TEXF[f]} x = ${tdes(z * a, 2)}$`;
  return {
    pytannia: f === 'ctg' ? `Рівняння ${dano}. Кнопки для котангенса на калькуляторі немає, тож переходимо до тангенса. Яке число у віконці?` : `Рівняння ${dano}. Перейди до котангенса. Яке число у віконці?`,
    vyraz: `$${TEXF[h]} x = \\square$`,
    vidpovid: des(z * b, 2),
    nevidome: VIKNO,
    pidkazka: 'Тангенс і котангенс того самого кута — взаємно обернені числа: їхній добуток дорівнює 1.',
    rozviazok: `$${TEXF[h]} x = \\frac{1}{${TEXF[f]} x}$, а $1 : ${z < 0 ? `(${tdes(-a, 2)})` : tdes(a, 2)} = ${tdes(z * b, 2)}$.`,
  };
}

// ——— Рівень 2 ———

/** Множник перед x: 2, 3, 4, 5 або 1/2. */
const mx = (m: number) => (m === 0.5 ? '\\frac{x}{2}' : m === 1 ? 'x' : `${m}x`);
const texFm = (f: Fn, m: number) => `${TEXF[f]}${m === 0.5 ? '' : ' '}${mx(m)}`;
const diia = (m: number) => (m === 0.5 ? 'множимо все на $2$' : `ділимо все на $${m}$`);
const usiF = (r: Vypadok): Fn => r.vybir(['sin', 'cos', 'tg', 'cos', 'sin', 'tg', 'ctg'] as const);
const znachennia = (r: Vypadok, f: Fn, okremi = 0.2): Tochne => (f === 'tg' || f === 'ctg' ? r.vybir(NE_NUL) : r.shans(okremi) ? r.vybir(ZNACH_SC.filter((a) => !ZVYCHAINI.includes(a))) : r.vybir(ZVYCHAINI));

/** Запис із кутом kut і кроком T0 у тому вигляді, що й розв'язки f(t) = a: одна серія, ± або (−1)^k. */
function zapysYak(f: Fn, a: Tochne, kut: number, T0: number): Zapys {
  const { kuty, period } = serii(f, a);
  if (kuty.length === 1) return odnaSeriia(kut, T0, bukva(period));
  return f === 'cos' ? plusMinus(kut, T0, 'n') : zChereduvanniam(kut, T0 / 2);
}
/** f(mx) = a: пастки — не поділили крок, не поділили кут, помножили замість поділити. */
function zahalnyiM(r: Vypadok): TrenZavdannia {
  const f = usiF(r);
  const m = r.vybir([2, 2, 3, 4, 0.5]);
  const a = znachennia(r, f);
  const vsia = zapysRozv(f, a); // для кута mx
  const prav = zapysRozv(f, a, m);
  const { kuty, period } = serii(f, a);
  const g = kuty[0];
  const zapys = (kut: number, T0: number) => zapysYak(f, a, kut, T0);
  const khybni = [zapys(g / m, period), zapys(g, period / m), zapys(g * m, period * m), zapys(g * m, period), zapys(g, period)];
  // Для a = 0 і ±1 багато з цих записів збігаються, тож додаємо зсунуту точку.
  if (f !== 'tg' && f !== 'ctg' && kuty.length === 1) khybni.push(zapys((g + 90) / m, period / m), zapys((g + 180) / m, period / m), zapys((g + 90) / m, period));
  return {
    pytannia: `Розв'яжи рівняння $${texFm(f, m)} = ${texZ(a)}$. Обери всі його розв'язки.`,
    ...kotryiZapys(r, prav, khybni),
    pidkazka: `Спершу запиши, чому дорівнює весь кут $${mx(m)}$, разом із кроком. Тільки потім ${m === 0.5 ? 'множ на 2' : `діли на ${m}`} кожен доданок.`,
    rozviazok: `$${mx(m)} = ${vsia.tex}$, далі ${diia(m)}, разом із кроком: $x = ${prav.tex}$.`,
  };
}

/** 3x = π/4 + πk, тож x = π/□ + πk/3. */
function znamennykM(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = usiF(r);
    const m = r.vybir([2, 3, 4, 5]);
    const a = znachennia(r, f, 0);
    const [vsia, prav] = [zapysRozv(f, a).tex, zapysRozv(f, a, m)];
    const doli = [...prav.tex.matchAll(/\}\{(\d+)\}/g)]; // перший дріб — кут, другий — крок
    const i = r.chyslo(0, doli.length - 1);
    const d = doli[i];
    // π/20 + πk/5 і π/4 + πk/5 — ті самі корені: тоді правильних чисел було б два.
    const [n, zn] = chastkaPi(ark(f, a) / m);
    const tiSami = (q: number) => tochkyZapysu(zapysYak(f, a, (n * 180) / q, serii(f, a).period / m)) === tochkyZapysu(prav);
    if (i === 0 && Array.from({ length: 60 }, (_, j) => j + 1).some((q) => q !== zn && tiSami(q))) continue;
    const vikno = `${prav.tex.slice(0, d.index)}}{\\square}${prav.tex.slice(d.index! + d[0].length)}`;
    return {
      pytannia: `Кут: $${mx(m)} = ${vsia}$. Яке число у віконці?`,
      vyraz: `$x = ${vikno}$`,
      vidpovid: Number(d[1]),
      nevidome: VIKNO,
      pidkazka: `Поділи на ${m} кожен доданок: і кут, і крок. Дріб ділимо на число, коли множимо його знаменник, а потім скорочуємо.`,
      rozviazok: `${zVelykoi(diia(m))}: $x = ${prav.tex}$.`,
    };
  }
}

function krok(r: Vypadok): TrenZavdannia {
  const f = usiF(r);
  const m = r.vybir([2, 3, 4, 5, 6, 9, 10, 0.5]);
  const T0 = f === 'tg' || f === 'ctg' ? 180 : 360;
  const v = T0 === 180 ? r.vybir([2, 3, 4, 5, 7].map(String)) : tdes(r.vybir([1, 2, 3, 4, 6, 7, 8, 9]), 1);
  return {
    pytannia: `Через скільки градусів повторюються числа в кожній серії розв'язків рівняння $${texFm(f, m)} = ${v}$?`,
    vidpovid: T0 / m,
    odynytsi: '°',
    pidkazka: `Весь кут повторюється через ${T0}°. А що стається з кроком, коли повертаємося до x?`,
    rozviazok: `Весь кут $${mx(m)}$ має крок $${T0}°$. ${m === 0.5 ? `Множимо на $2$, тож крок $${T0}° \\cdot 2 = ${T0 * 2}°$` : `Ділимо на $${m}$, тож крок $${T0}° : ${m} = ${hr(T0 / m)}$`}.`,
  };
}

/** Серії в градусах: «$20° + 120°n$ і $-20° + 120°n$». */
const seriiM = (f: Fn, a: Tochne, m: number, b = 0) => {
  const { kuty, period } = serii(f, a);
  return kuty.map((g) => `$${texSeriiaHrad((g - b) / m, period / m, period === 360 ? 'n' : 'k')}$`).join(' і ');
};
function naimenshyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = usiF(r);
    const m = r.vybir([2, 3, 4, 5, 0.5]);
    const a = znachennia(r, f, 0.25);
    const [k] = koreni(f, a, 0.01, 800, m);
    if (!Number.isInteger(k) || serii(f, a).kuty.some((g) => !Number.isInteger(g / m))) continue;
    const { kuty, period } = serii(f, a);
    return {
      pytannia: `Знайди найменший додатний корінь рівняння $${texFm(f, m)} = ${texZ(a)}$. Відповідь — у градусах.`,
      vidpovid: k,
      odynytsi: '°',
      pidkazka: `Запиши в градусах, чому дорівнює весь кут $${mx(m)}$, разом із кроком. Потім повернись до $x$ і знайди перше додатне число.`,
      rozviazok: `Кут $${mx(m)}$ дорівнює ${kuty.map((g) => `$${texSeriiaHrad(g, period)}$`).join(' або ')}. ${zVelykoi(diia(m))}: $x$ — це ${seriiM(f, a, m)}. Перше додатне число: $${k}°$.`,
    };
  }
}

/** Скільки коренів має f(mx) = a за один оберт x. */
function skilkyZaObert(r: Vypadok): TrenZavdannia {
  const f = usiF(r);
  const m = r.chyslo(2, 9);
  const tanhens = f === 'tg' || f === 'ctg';
  const [t, naObert] = tanhens
    ? r.vybir<[string, number]>([['1', 2], ['\\sqrt{3}', 2], ['5', 2], ['-2', 2], ['0', 2]])
    : r.vybir<[string, number]>([['\\frac{1}{2}', 2], ['0{,}3', 2], ['-0{,}8', 2], ['\\frac{\\sqrt{2}}{2}', 2], ['1', 1], ['-1', 1], ['0', 2], ['1{,}5', 0]]);
  return {
    pytannia: `Скільки коренів має рівняння $${TEXF[f]} ${m}x = ${t}$, якщо $0° \\le x < 360°$?`,
    vidpovid: m * naObert,
    pidkazka: `Поки x робить один оберт, кут ${m}x робить кілька. Скільки? А скільки разів за один оберт ${NAZVA[f]} набуває такого значення?`,
    rozviazok: naObert
      ? `Кут $${m}x$ за цей час робить обертів $${m}$, і на кожному ${NAZVA[f]} набуває значення $${t}$ ${naObert === 2 ? 'двічі' : 'один раз'}. Коренів $${m} \\cdot ${naObert} = ${m * naObert}$.`
      : `${zVelykoi(NAZVA[f])} не буває більший за $1$, хоч би який був кут. Коренів $0$.`,
  };
}

/** tg(x − 20°) = 1. */
function zsuv(r: Vypadok): TrenZavdannia {
  const f = usiF(r);
  const a = znachennia(r, f, 0.15);
  const c = 5 * r.krim(-14, 14, [0]);
  const [k] = koreni(f, a, 0.01, 400, 1, c);
  const { kuty, period } = serii(f, a);
  const kut = `x ${c > 0 ? '+' : '-'} ${Math.abs(c)}°`;
  return {
    pytannia: `Знайди найменший додатний корінь рівняння $${TEXF[f]}(${kut}) = ${texZ(a)}$. Відповідь — у градусах.`,
    vidpovid: k,
    odynytsi: '°',
    pidkazka: `Весь кут — це $${kut}$. Знайди його разом із кроком, а потім перенеси ${Math.abs(c)}° в інший бік.`,
    rozviazok: `Кут $${kut}$ дорівнює ${kuty.map((g) => `$${texSeriiaHrad(g, period)}$`).join(' або ')}. Переносимо $${Math.abs(c)}°$, тож $x$ — це ${seriiM(f, a, 1, c)}. Перше додатне число: $${k}°$.`,
  };
}

// ——— Рівень 3 ———

/** sin(2x − 30°) = 1/2. */
function zsuvIMnozhnyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = usiF(r);
    const a = znachennia(r, f, 0.15);
    const m = r.vybir([2, 2, 3, 4, 5]);
    const c = 5 * r.krim(-12, 12, [0]);
    const [k] = koreni(f, a, 0.01, 400, m, c);
    const { kuty, period } = serii(f, a);
    if (kuty.some((g) => !Number.isInteger((g - c) / m))) continue;
    const kut = `${m}x ${c > 0 ? '+' : '-'} ${Math.abs(c)}°`;
    return {
      pytannia: `Знайди найменший додатний корінь рівняння $${TEXF[f]}(${kut}) = ${texZ(a)}$. Відповідь — у градусах.`,
      vidpovid: k,
      odynytsi: '°',
      pidkazka: `Весь кут — це $${kut}$. Знайди його, перенеси ${Math.abs(c)}° і лише тоді діли на ${m}, разом із кроком.`,
      rozviazok:
        `Кут $${kut}$ дорівнює ${kuty.map((g) => `$${texSeriiaHrad(g, period)}$`).join(' або ')}. Тоді $${m}x$ — це ${kuty.map((g) => `$${texSeriiaHrad(g - c, period)}$`).join(' і ')}, ` +
        `а $x$ — це ${seriiM(f, a, m, c)}. Перше додатне число: $${k}°$.`,
    };
  }
}

/** Величина, що коливається: `vid` 1 — від найбільшого значення (H + A cos), −1 — від найменшого (H − A cos). */
interface Kolyvannia {
  vid: 1 | -1;
  periody: number[];
  /** Пів розмаху: від і до; H більше за нього принаймні на `zapas`. */
  A: [number, number];
  zapas: [number, number];
  text: (f: string) => string;
  pyt: (riven: number) => string;
  od: string;
}
const KOLYVANNIA: Kolyvannia[] = [
  {
    vid: 1,
    periody: [12],
    A: [1, 2],
    zapas: [1, 6],
    text: (f) => `Глибина води біля причалу $h = ${f}$ м, де $t$ — скільки годин минуло після найвищого рівня.`,
    pyt: (riven) => `Через скільки годин глибина вперше дорівнюватиме $${riven}$ м?`,
    od: 'год',
  },
  {
    vid: -1,
    periody: [6, 8, 12, 18, 24, 30],
    A: [6, 30],
    zapas: [1, 4],
    text: (f) => `Висота кабінки колеса огляду $h = ${f}$ м, де $t$ — скільки хвилин минуло після посадки внизу.`,
    pyt: (riven) => `Через скільки хвилин кабінка вперше буде на висоті $${riven}$ м?`,
    od: 'хв',
  },
  {
    vid: -1,
    periody: [24],
    A: [1, 4],
    zapas: [3, 15],
    text: (f) => `Температура повітря, у градусах Цельсія: $T = ${f}$, де $t$ — скільки годин минуло після найхолоднішої години доби.`,
    pyt: (riven) => `Через скільки годин температура вперше дорівнюватиме $${riven}°$?`,
    od: 'год',
  },
];
/** Коли величина вперше досягне рівня, для якого косинус дорівнює 1/2, 0 або −1/2. */
function kolyvannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = r.vybir(KOLYVANNIA);
    const T0 = r.vybir(v.periody);
    const [g, cosynus, polovyn] = r.vybir<[number, string, number]>([[60, '\\frac{1}{2}', 1], [60, '\\frac{1}{2}', 1], [90, '0', 0], [120, '-\\frac{1}{2}', -1], [120, '-\\frac{1}{2}', -1]]);
    if ((T0 * g) % 360) continue;
    const povilne = v.od === 'хв' && T0 > 12; // велике колесо крутиться повільно
    const A = 2 * r.chyslo(povilne ? 15 : v.A[0], v.od === 'хв' && !povilne ? 14 : v.A[1]);
    const H = A + r.chyslo(...v.zapas);
    const riven = H + (v.vid * polovyn * A) / 2;
    const vidpovid = (T0 * g) / 360;
    const kut = `\\frac{\\pi t}{${T0 / 2}}`; // 2πt : T
    const f = `${H} ${v.vid > 0 ? '+' : '-'} ${A}\\cos${kut}`;
    const dribT = g === 120 ? `\\frac{2 \\cdot ${T0 / 2}}{3}` : `\\frac{${T0 / 2}}{${180 / g}}`;
    return {
      pytannia: `${v.text(f)} ${v.pyt(riven)}`,
      vidpovid,
      odynytsi: v.od,
      pidkazka: `Прирівняй формулу до ${riven} і залиш зліва лише косинус. Перший додатний кут — це арккосинус.`,
      rozviazok: `$${f} = ${riven}$, тож $\\cos${kut} = ${cosynus}$. Найменший додатний кут $${kut} = ${texPi(g)}$. Множимо на $\\frac{${T0 / 2}}{\\pi}$, тоді $t = ${dribT} = ${vidpovid}$.`,
    };
  }
}

/** sin x cos x = 1/4 → sin 2x = 1/2; cos²x − sin²x = a → cos 2x = a. */
function podviinyi(r: Vypadok): TrenZavdannia {
  const cosynus = r.shans(0.45);
  const a = r.vybir(ZNACH_SC.filter((x) => x.z && (cosynus || x.d === 2 || x.n === 1)));
  const f: SC = cosynus ? 'cos' : 'sin';
  const [k] = koreni(f, a, 0.01, 400, 2);
  // sin x cos x = a/2
  const pol: Tochne | null = a.d === 1 ? { ...a, d: 2 } : null;
  const prava = cosynus ? texZ(a) : pol ? texZ(pol) : `${a.z < 0 ? '-' : ''}\\frac{${a.n === 1 ? 1 : `\\sqrt{${a.n}}`}}{4}`;
  const liva = cosynus ? '\\cos^2 x - \\sin^2 x' : '\\sin x\\cos x';
  const { kuty, period } = serii(f, a);
  return {
    pytannia: `Знайди найменший додатний корінь рівняння $${liva} = ${prava}$. Відповідь — у градусах.`,
    vidpovid: String(k).replace('.', ','),
    odynytsi: '°',
    pidkazka: cosynus ? 'Ліворуч — косинус подвійного кута. Заміни його одним косинусом.' : 'Помнож обидві частини на 2: ліворуч вийде синус подвійного кута.',
    rozviazok:
      `${cosynus ? `Ліворуч стоїть $\\cos 2x$, тож $\\cos 2x = ${texZ(a)}$` : `$2\\sin x\\cos x = ${texZ(a)}$, тобто $\\sin 2x = ${texZ(a)}$`}. ` +
      `Кут $2x$ дорівнює ${kuty.map((g) => `$${texSeriiaHrad(g, period)}$`).join(' або ')}. Перше додатне значення: $${hr(2 * k)}$, тож $x = ${hr(k)}$.`,
  };
}

/** Сума коренів tg x = a чи f(mx) = a на проміжку. */
function sumaKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = usiF(r);
    const m = f === 'tg' || f === 'ctg' ? r.vybir([1, 1, 2]) : r.vybir([2, 2, 3]);
    const a = znachennia(r, f, 0);
    const do_ = m === 1 ? 360 : 180;
    const zn = koreni(f, a, 0, do_, m);
    if (zn.length < 2 || zn.length > 4 || zn.some((x) => !Number.isInteger(x) || x === 0 || x === do_)) continue;
    const suma = zn.reduce((x, y) => x + y, 0);
    return {
      pytannia: `Знайди суму всіх коренів рівняння $${texFm(f, m)} = ${texZ(a)}$, які лежать від $0°$ до $${do_}°$. Відповідь — у градусах.`,
      vidpovid: suma,
      odynytsi: '°',
      pidkazka: `Запиши всі серії для x у градусах. Потім підставляй 0, 1, 2 замість букви, доки число не більше за ${do_}°.`,
      rozviazok: `Розв'язки: ${seriiM(f, a, m)}. На проміжку лежать ${zn.map((x) => `$${x}°$`).join(', ')}. Сума $${zn.map((x) => `${x}°`).join(' + ')} = ${suma}°$.`,
    };
  }
}

/** x = ±π/12 + πn/2 — розв'язки cos mx = 1/2. Яке m? */
function znaidyMnozhnyk(r: Vypadok): TrenZavdannia {
  const f = usiF(r);
  const m = r.chyslo(2, 8);
  const a = znachennia(r, f, 0);
  // Для синуса крок «πk/m» — це пів оберту кута, для косинуса «2πn/m» — цілий.
  const [krokTex, vsohoTex] = f === 'cos' ? [texPeriod(360 / m, 'n'), '2\\pi n'] : [texPeriod(180 / m, 'k'), '\\pi k'];
  return {
    pytannia: `Усі розв'язки рівняння $${TEXF[f]} mx = ${texZ(a)}$ — це $x = ${zapysRozv(f, a, m).tex}$. Чому дорівнює $m$?`,
    vidpovid: m,
    nevidome: '$m$',
    pidkazka: `Коли все ділили на m, крок $${vsohoTex}$ став кроком із запису. У скільки разів він зменшився?`,
    rozviazok: `Крок $${vsohoTex}$ став $${krokTex}$, тобто зменшився в $${m}$ ${raziv(m)}. Так само зменшився і кут $${texPi(f === 'sin' ? Math.abs(ark(f, a)) : ark(f, a))}$.`,
  };
}

/** Котре з чисел є коренем f(mx) = a. */
function chyKorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = usiF(r);
    const m = r.vybir([2, 3]);
    const a = znachennia(r, f, 0);
    const zn = koreni(f, a, 91, 500, m).filter(Number.isInteger);
    if (!zn.length) continue;
    const k = r.vybir(zn);
    const khybni = r.peremishaty([k + 30, k - 30, k + 45, k - 45, k + 15, k - 15, k + 60, k - 60].filter((x) => x > 0 && !koreni(f, a, x, x, m).length && (f !== 'tg' || (m * x) % 180 !== 90) && (f !== 'ctg' || (m * x) % 180 !== 0))).slice(0, 3);
    if (khybni.length < 3) continue;
    const zvedenyi = ((m * k) % 360 + 360) % 360;
    return {
      pytannia: `Котре число є коренем рівняння $${texFm(f, m)} = ${texZ(a)}$?`,
      vidpovid: `${k}°`,
      varianty: r.peremishaty([k, ...khybni]).map((x) => `${x}°`),
      pidkazka: `Помнож кожне число на ${m} і відніми повні оберти. Для котрого ${NAZVA[f]} такий, як треба?`,
      rozviazok: `$${m} \\cdot ${k}° = ${m * k}°$${zvedenyi !== m * k ? `. Без повних обертів це $${zvedenyi}°$` : ''}, а $${kutF(f, zvedenyi)} = ${texZ(a)}$.`,
    };
  }
}

export default {
  rivni: ['тангенс і котангенс', 'кут 2x або x + 30°', 'множник і зсув, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([duha, zahalnyi, zahalnyi, znamennyk, maieRozviazky, cherezTanhens])(r);
    if (riven === 2) return r.vybir([zahalnyiM, zahalnyiM, znamennykM, krok, naimenshyi, naimenshyi, skilkyZaObert, zsuv])(r);
    return r.vybir([zsuvIMnozhnyk, kolyvannia, kolyvannia, podviinyi, sumaKoreniv, znaidyMnozhnyk, chyKorin])(r);
  },
} satisfies Henerator;
