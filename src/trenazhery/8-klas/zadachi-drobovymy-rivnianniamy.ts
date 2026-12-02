// Задачі на дробові раціональні рівняння: рух «на k год раніше» (s/x − s/(x + d) = k), поїзд надолужує запізнення,
// спільна робота (1/x + 1/(x + d) = 1/T), човен за течією і проти течії, вантажівки, сума обернених чисел.
import { mnozh, nsd, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { dTeX, koreniTeX, rivn } from '../kvadratni.ts';

/** Розв'язок зведеного рівняння x² + px + q = 0 з цілими різними коренями. */
const kroky = (p: number, q: number) => `$${rivn(1, p, q)}$, $${dTeX(1, p, q)}$, ${koreniTeX(1, p, p * p - 4 * q)}`;
const TABLYTSIA = 'Склади таблицю: відстань, швидкість, час = відстань : швидкість.';

// Рух: швидший на d км/год приїжджає на k год раніше. s/x − s/(x + d) = k.
function rukh(r: Vypadok, shvydka = false): TrenZavdannia {
  const avto = r.shans();
  for (;;) {
    const x = avto ? r.chyslo(8, 18) * 5 : r.chyslo(8, 20);
    const d = avto ? r.vybir([5, 10, 15, 20]) : r.chyslo(2, 6);
    const k = r.shans(0.75) ? 1 : 2;
    const s = (k * x * (x + d)) / d;
    if (!Number.isInteger(s) || (avto ? s > 900 || s < 150 : s > 120 || s < 20)) continue;
    const [khto, khto2, druhyi] = avto ? ['легковик', 'вантажівка', 'вантажівки'] : ['перший велосипедист', 'другий велосипедист', 'другого'];
    const vidp = shvydka ? x + d : x;
    return {
      pytannia: `${avto ? 'З одного міста в інше' : 'З міста в село'}, відстань між якими ${s} км, одночасно виїхали ${avto ? 'легковик і вантажівка' : 'два велосипедисти'}. Швидкість ${avto ? 'легковика' : 'першого'} на ${d} км/год більша, тому він прибув на ${k} год раніше від ${druhyi}. Знайди швидкість ${shvydka ? (avto ? 'легковика' : 'першого велосипедиста') : avto ? 'вантажівки' : 'другого велосипедиста'}.`,
      vidpovid: vidp,
      odynytsi: 'км/год',
      pidkazka: `Познач швидкість повільнішого x км/год. ${TABLYTSIA} Повільніший їде довше на ${k} год.`,
      rozviazok: `Швидкість: ${khto2} x, ${khto} x + ${d}. Час: $\\frac{${s}}{x} - \\frac{${s}}{x + ${d}} = ${k}$, $${s}(x + ${d}) - ${s}x = ${k === 1 ? '' : k}x(x + ${d})$, ${kroky(d, -(s * d) / k)}. Швидкість додатна: ${x} км/год${shvydka ? `, тож у швидшого ${x} + ${d} = ${x + d} км/год` : ''}. Перевірка: ${s} : ${x} − ${s} : ${x + d} = ${s / x} − ${s / (x + d)} = ${k} ✓`,
    };
  }
}

// Поїзд надолужує запізнення на 30 хв, збільшивши швидкість на d: s/x − s/(x + d) = 1/2.
function potiah(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(8, 18) * 5;
    const d = r.vybir([5, 10, 15, 20]);
    const s = (x * (x + d)) / (2 * d);
    if (!Number.isInteger(s) || s > 700 || s < 60) continue;
    if (!Number.isInteger(s / x) && !Number.isInteger((2 * s) / x)) continue;
    return {
      pytannia: `Щоб надолужити запізнення на 30 хв, поїзд на перегоні завдовжки ${s} км збільшив швидкість на ${d} км/год порівняно зі швидкістю за розкладом. Яка швидкість поїзда за розкладом?`,
      vidpovid: x,
      odynytsi: 'км/год',
      pidkazka: 'Швидкість за розкладом x км/год. Час за розкладом мінус фактичний час — це 30 хв, тобто 1/2 год.',
      rozviazok: `$\\frac{${s}}{x} - \\frac{${s}}{x + ${d}} = \\frac{1}{2}$, $${2 * s}(x + ${d}) - ${2 * s}x = x(x + ${d})$, ${kroky(d, -2 * s * d)}. Швидкість додатна — ${x} км/год.`,
    };
  }
}

// Спільна робота: разом за T год, одному треба на d год більше. 1/x + 1/(x + d) = 1/T.
function robota(r: Vypadok, povilnyi = false): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(3, 40);
    const d = r.chyslo(2, 30);
    const T = (x * (x + d)) / (2 * x + d);
    if (!Number.isInteger(T) || T < 2 || d === 2 * T) continue;
    const [pershyi, druhyi, robota, od] = r.vybir([
      ['майстер', 'учень', 'виконати замовлення', 'год'],
      ['перша бригада', 'друга бригада', 'відремонтувати дорогу', 'днів'],
      ['перша труба', 'друга труба', 'наповнити басейн', 'год'],
      ['перший маляр', 'другий маляр', 'пофарбувати будинок', 'днів'],
    ] as const);
    if (od === 'днів' && x > 30) continue;
    const vidp = povilnyi ? x + d : x;
    const chas = (n: number) => (od === 'год' ? `${n} год` : `${n} ${mnozh(n, 'день', 'дні', 'днів')}`);
    return {
      pytannia: `Працюючи разом, ${pershyi} і ${druhyi} можуть ${robota} за ${chas(T)}. ${pershyi[0].toUpperCase() + pershyi.slice(1)} самостійно ${pershyi.endsWith('а') ? 'впоралася' : 'впорався'} б на ${chas(d)} швидше, ніж ${druhyi}. За скільки ${od === 'год' ? 'годин' : 'днів'} ${povilnyi ? druhyi : pershyi} може ${robota} самостійно?`,
      vidpovid: vidp,
      pidkazka: `Усю роботу візьми за 1. Якщо ${pershyi} робить її за x, то за одиницю часу — 1/x частину. Разом за одиницю часу — 1/${T}.`,
      rozviazok: `$\\frac{1}{x} + \\frac{1}{x + ${d}} = \\frac{1}{${T}}$, $${T}(x + ${d}) + ${T}x = x(x + ${d})$, ${kroky(d - 2 * T, -T * d)}. Час додатний: x = ${x}${povilnyi ? `, тож ${druhyi} — за ${x} + ${d} = ${x + d}` : ''}. Перевірка: за одиницю часу разом 1/${x} + 1/${x + d} = 1/${T} ✓`,
    };
  }
}

// Човен: s км за течією і s км назад за T год, швидкість течії c. s/(x + c) + s/(x − c) = T.
function techiia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = r.chyslo(8, 30);
    const c = r.chyslo(1, 4);
    const s = r.chyslo(10, 60);
    const T = (2 * s * v) / (v * v - c * c);
    if (!Number.isInteger(T) || T < 2 || T > 12) continue;
    const [A, B, C] = [T, -2 * s, -T * c * c];
    return {
      pytannia: `Відстань між пристанями ${s} км. Човен проплив туди і назад за ${T} год. Знайди власну швидкість човна, якщо швидкість течії ${c} км/год.`,
      vidpovid: v,
      odynytsi: 'км/год',
      pidkazka: `Власна швидкість x км/год. За течією швидкість x + ${c}, проти течії x − ${c}. Час = відстань : швидкість.`,
      rozviazok: `$\\frac{${s}}{x + ${c}} + \\frac{${s}}{x - ${c}} = ${T}$, $${s}(x - ${c}) + ${s}(x + ${c}) = ${T}(x^2 - ${c * c})$, $${rivn(A, B, C)}$, $${dTeX(A, B, C)}$, ${koreniTeX(A, B, B * B - 4 * A * C)}. Швидкість додатна — ${v} км/год. Перевірка: ${s} : ${v + c} + ${s} : ${v - c} = ${T} ✓`,
    };
  }
}

// Вантажівки: M т, на кожну вантажили на 1 т більше, тож k вантажівок зайві. M/x − M/(x + 1) = k.
function vantazhivky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.chyslo(2, 5);
    const x = r.chyslo(2, 9);
    const M = k * x * (x + 1);
    if (M > 300) continue;
    const vykorystaly = M / (x + 1);
    return {
      pytannia: `Для перевезення ${M} т вантажу замовили кілька вантажівок. На кожну вантажили на 1 т більше, ніж планували, тому ${k} ${mnozh(k, 'вантажівка', 'вантажівки', 'вантажівок')} виявилися зайвими. Скільки вантажівок використали?`,
      vidpovid: vykorystaly,
      pidkazka: 'Познач, скільки тонн планували на одну вантажівку, через x. Тоді вантажівок за планом M : x, а насправді M : (x + 1).',
      rozviazok: `$\\frac{${M}}{x} - \\frac{${M}}{x + 1} = ${k}$, $${M}(x + 1) - ${M}x = ${k}x(x + 1)$, $${M} = ${k}x(x + 1)$, ${kroky(1, -M / k)}. Планували по ${x} т, а вантажили по ${x + 1} т, тож вантажівок ${M} : ${x + 1} = ${vykorystaly}.`,
    };
  }
}

// Два натуральні числа n і n + d, сума обернених p/q.
function chysla(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 9);
  const d = r.chyslo(1, 4);
  const [ch0, zn0] = [2 * n + d, n * (n + d)];
  const g = nsd(ch0, zn0);
  const [p, q] = [ch0 / g, zn0 / g];
  if (q > 60) return chysla(r);
  const [A, B, C] = [p, p * d - 2 * q, -q * d];
  return {
    pytannia: `Одне з двох натуральних чисел на ${d} більше за друге, а сума чисел, обернених до них, дорівнює $\\frac{${p}}{${q}}$. Знайди менше число.`,
    vidpovid: n,
    pidkazka: `Числа x і x + ${d}, обернені до них — 1/x і 1/(x + ${d}).`,
    rozviazok: `$\\frac{1}{x} + \\frac{1}{x + ${d}} = \\frac{${p}}{${q}}$, $${q}(x + ${d}) + ${q}x = ${p === 1 ? '' : p}x(x + ${d})$, $${rivn(A, B, C)}$, $${dTeX(A, B, C)}$, ${koreniTeX(A, B, B * B - 4 * A * C)}. Натуральне — ${n}, числа ${n} і ${n + d}.`,
  };
}

export default {
  rivni: ['рух і робота', 'течія, поїзд, обернені числа', 'усе впереміш'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(v: Vypadok) => rukh(v), (v: Vypadok) => rukh(v), (v: Vypadok) => robota(v), vantazhivky])(r);
    if (riven === 2) return r.vybir([potiah, techiia, chysla, (v: Vypadok) => rukh(v, true), (v: Vypadok) => robota(v, true)])(r);
    return r.vybir([techiia, potiah, chysla, vantazhivky, (v: Vypadok) => robota(v, r.shans()), (v: Vypadok) => rukh(v, r.shans())])(r);
  },
} satisfies Henerator;
