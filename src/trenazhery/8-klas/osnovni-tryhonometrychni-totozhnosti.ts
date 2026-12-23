// Основні тригонометричні тотожності: sin²α + cos²α = 1 і tg α = sin α : cos α — друга функція за першою, тангенс за синусом і
// косинусом, квадрат синуса за синусом; sin(90° − α) = cos α, чи існує кут із такими синусом і косинусом, спрощення виразів; синус і косинус за
// тангенсом, вирази з доповняльними кутами, значення виразу за однією функцією.
import { des, type Henerator, nsd, rivnyiDrib, tvidpovidDrib, vidpovidDrib, type Vypadok, type TrenZavdannia, zrazok, ZRAZKY } from '../dopomoha.ts';
import type { Funktsiia } from '../tryhonometriia.ts';

const TRIIKY = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
const TEXF: Record<Funktsiia, string> = { sin: '\\sin', cos: '\\cos', tg: '\\tg' };
type Dr = [number, number];
const kv = (n: number) => n * n;
const td = ([n, d]: Dr) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);
const skor = ([n, d]: Dr): Dr => {
  const k = nsd(n, d) || 1;
  return [n / k, d / k];
};
function vidpDrib(x: Dr) {
  const [n, d] = skor(x);
  const vidpovid = vidpovidDrib(n, d).slice(0, 1);
  const perevirka = rivnyiDrib(n, d);
  return { vidpovid, perevirka, pokaz: `$${tvidpovidDrib(n, d, false)}$` };
}
const naprykl = (v: ReturnType<typeof vidpDrib>) => `Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, v.vidpovid, v.perevirka)}.`;
/** Гострий кут: протилежний катет p, прилеглий q, гіпотенуза c. */
function kut(r: Vypadok, max = 41) {
  const t = r.vybir(TRIIKY.filter((x) => x[2] <= max));
  const [p, q] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
  return { p, q, c: t[2] };
}
const LITERY = ['А', 'Б', 'В', 'Г'];

// ——— Рівень 1 ———

/** Синус ↔ косинус звичайним дробом або десятковим. */
function druhaFunktsiia(r: Vypadok): TrenZavdannia {
  const zSynusa = r.shans();
  const [f, g]: Funktsiia[] = zSynusa ? ['sin', 'cos'] : ['cos', 'sin'];
  if (r.shans(0.45)) {
    // Десяткові: 0,6 і 0,8; 0,28 і 0,96.
    const [x, y] = r.vybir([[60, 80], [80, 60], [28, 96], [96, 28]]);
    return {
      pytannia: `Кут $\\alpha$ гострий, $${TEXF[f]} \\alpha = ${des(x, 2).replace(',', '{,}')}$. Знайди $${TEXF[g]} \\alpha$. Запиши десятковим дробом.`,
      vidpovid: des(y, 2),
      nevidome: `$${TEXF[g]} \\alpha$`,
      pidkazka: `$\\sin^2 \\alpha + \\cos^2 \\alpha = 1$. Спершу знайди квадрат: від 1 відніми $${TEXF[f]}^2 \\alpha$.`,
      rozviazok: `$${TEXF[g]}^2 \\alpha = 1 - ${TEXF[f]}^2 \\alpha$: 1 − ${des(x, 2)}² = 1 − ${des(x * x, 4)} = ${des(10000 - x * x, 4)}. Квадрат числа ${des(y, 2)} дорівнює ${des(y * y, 4)}, тож відповідь ${des(y, 2)}.`,
    };
  }
  const { p, q, c } = kut(r);
  const [x, y] = zSynusa ? [p, q] : [q, p];
  const v = vidpDrib([y, c]);
  return {
    pytannia: `Кут $\\alpha$ гострий, $${TEXF[f]} \\alpha = ${td([x, c])}$. Знайди $${TEXF[g]} \\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: `$${TEXF[g]} \\alpha$`,
    pidkazka: `$\\sin^2 \\alpha + \\cos^2 \\alpha = 1$. Спершу знайди квадрат: від 1 відніми $${TEXF[f]}^2 \\alpha$.`,
    rozviazok: `$${TEXF[g]}^2 \\alpha = 1 - ${td([kv(x), kv(c)])} = ${td([kv(y), kv(c)])}$, $${TEXF[g]} \\alpha = ${td([y, c])}$.`,
  };
}

function tanhensZaDvoma(r: Vypadok): TrenZavdannia {
  const { p, q, c } = kut(r);
  const v = vidpDrib([p, q]);
  return {
    pytannia: `Кут $\\alpha$ гострий, $\\sin \\alpha = ${td([p, c])}$, $\\cos \\alpha = ${td([q, c])}$. Знайди $\\tg \\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: '$\\tg \\alpha$',
    pidkazka: '$\\tg \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}$. Знаменники дробів однакові — вони скоротяться.',
    rozviazok: `$\\tg \\alpha = ${td([p, c])} : ${td([q, c])} = ${td([p, c])} \\cdot ${td([c, q])} = ${td([p, q])}$.`,
  };
}

/** Квадрати: відомо sin²α — знайти cos²α; відомо sin α — спершу піднести його до квадрата. */
function kvadraty(r: Vypadok): TrenZavdannia {
  const [f, g] = r.shans() ? (['sin', 'cos'] as const) : (['cos', 'sin'] as const);
  const typ = r.chyslo(0, 2);
  const shcho = f === 'sin' ? 'синус' : 'косинус';
  if (typ === 1) {
    const x = r.chyslo(1, 9); // десяті
    return {
      pytannia: `Кут α гострий, ${f} α = ${des(x, 1)}. Знайди ${g}²α.`,
      vidpovid: des(100 - x * x, 2),
      pidkazka: `${f}²α — це ${shcho}, піднесений до квадрата. Спершу обчисли ${des(x, 1)}², а потім згадай, чому дорівнює сума квадратів.`,
      rozviazok: `${f}²α дорівнює ${des(x, 1)}² = ${des(x * x, 2)}. Сума квадратів — 1, тож ${g}²α дорівнює 1 − ${des(x * x, 2)} = ${des(100 - x * x, 2)}.`,
    };
  }
  if (typ === 2) {
    const [n, d] = r.vybir<Dr>([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [5, 6], [2, 7], [3, 7], [5, 7], [3, 8], [2, 9], [7, 9]]);
    const v = vidpDrib([kv(d) - kv(n), kv(d)]);
    return {
      pytannia: `Кут $\\alpha$ гострий, $${TEXF[f]} \\alpha = ${td([n, d])}$. Знайди $${TEXF[g]}^2 \\alpha$. ${naprykl(v)}`,
      ...v,
      nevidome: `$${TEXF[g]}^2 \\alpha$`,
      pidkazka: `$${TEXF[f]}^2 \\alpha$ — це ${shcho}, піднесений до квадрата: у дробі до квадрата підносимо і чисельник, і знаменник.`,
      rozviazok: `$${TEXF[f]}^2 \\alpha = \\left(${td([n, d])}\\right)^2 = ${td([kv(n), kv(d)])}$, $${TEXF[g]}^2 \\alpha = 1 - ${td([kv(n), kv(d)])} = ${td([kv(d) - kv(n), kv(d)])}$.`,
    };
  }
  const x = r.krim(1, 19, [10]) * 5; // соті
  return {
    pytannia: `Кут α гострий, ${f}²α = ${des(x, 2)}. Знайди ${g}²α.`,
    vidpovid: des(100 - x, 2),
    pidkazka: 'Сума квадратів синуса й косинуса того самого кута дорівнює 1.',
    rozviazok: `1 − ${des(x, 2)} = ${des(100 - x, 2)}.`,
  };
}

function toiSamyiKut(r: Vypadok): TrenZavdannia {
  const a = r.krim(11, 79, [30, 45, 60]);
  const k = r.chyslo(2, 9);
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `${k} sin² ${a}° + ${k} cos² ${a}° =`,
      vidpovid: k,
      pidkazka: `Винеси спільний множник ${k} за дужки. Чому дорівнює сума в дужках?`,
      rozviazok: `Кут той самий, тож sin² ${a}° + cos² ${a}° — це 1, а ${k} · 1 = ${k}.`,
    };
  if (typ === 1)
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `sin² ${a}° + cos² ${a}° + ${k} =`,
      vidpovid: k + 1,
      pidkazka: 'Кут під синусом і косинусом той самий. Чому дорівнює сума їхніх квадратів?',
      rozviazok: `Кут той самий, тож sin² ${a}° + cos² ${a}° — це 1. 1 + ${k} = ${k + 1}.`,
    };
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `${k} − sin² ${a}° − cos² ${a}° =`,
    vidpovid: k - 1,
    pidkazka: 'Візьми два останні доданки в дужки: перед дужками буде мінус.',
    rozviazok: `Віднімаємо суму sin² ${a}° + cos² ${a}°, а це 1: ${k} − 1 = ${k - 1}.`,
  };
}

// ——— Рівень 2 ———

/** sin 25° = cos □°. */
function dopovnialnyi(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const g = f === 'sin' ? 'cos' : 'sin';
  const a = r.krim(8, 82, [45]);
  return {
    pytannia: `Який гострий кут треба поставити у віконце: ${f} ${a}° = ${g} □°?`,
    vidpovid: 90 - a,
    nevidome: '□',
    odynytsi: '°',
    pidkazka: 'Синус одного гострого кута прямокутного трикутника — це косинус другого. Скільки градусів у сумі гострих кутів?',
    rozviazok: `Гострі кути в сумі дають 90°: 90° − ${a}° = ${90 - a}°.`,
  };
}

/** Чи існує кут з такими синусом і косинусом? */
function chyIsnuie(r: Vypadok): TrenZavdannia {
  const tak = r.shans(0.45);
  let x: number;
  let y: number;
  if (tak) [x, y] = r.vybir([[60, 80], [80, 60], [28, 96], [96, 28]]);
  else {
    do [x, y] = [10 * r.chyslo(2, 9), 10 * r.chyslo(2, 9)];
    while (x * x + y * y === 10000);
  }
  const s = x * x + y * y;
  return {
    pytannia: `Чи існує гострий кут α, для якого sin α = ${des(x, 2)} і cos α = ${des(y, 2)}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Піднеси обидва числа до квадрата й додай. Що має вийти?',
    rozviazok: `${des(x, 2)}² + ${des(y, 2)}² = ${des(x * x, 4)} + ${des(y * y, 4)} = ${des(s, 4)}. ${tak ? 'Сума дорівнює 1 — так, існує.' : 'Сума не дорівнює 1 — ні.'}`,
  };
}

/** Спростити вираз: вибір із чотирьох. */
const VYRAZY: [string, string, string[], string][] = [
  ['1 - \\sin^2 \\alpha', '\\cos^2 \\alpha', ['\\cos \\alpha', '-\\cos^2 \\alpha', '\\tg^2 \\alpha'], '$\\sin^2 \\alpha + \\cos^2 \\alpha = 1$, тож $1 - \\sin^2 \\alpha = \\cos^2 \\alpha$'],
  ['1 - \\cos^2 \\alpha', '\\sin^2 \\alpha', ['\\sin \\alpha', '-\\sin^2 \\alpha', '\\tg^2 \\alpha'], '$\\sin^2 \\alpha + \\cos^2 \\alpha = 1$, тож $1 - \\cos^2 \\alpha = \\sin^2 \\alpha$'],
  ['\\tg \\alpha \\cdot \\cos \\alpha', '\\sin \\alpha', ['\\cos \\alpha', '1', '\\tg^2 \\alpha'], '$\\frac{\\sin \\alpha}{\\cos \\alpha} \\cdot \\cos \\alpha = \\sin \\alpha$'],
  ['\\sin \\alpha : \\tg \\alpha', '\\cos \\alpha', ['\\sin \\alpha', '1', '\\sin^2 \\alpha'], '$\\sin \\alpha \\cdot \\frac{\\cos \\alpha}{\\sin \\alpha} = \\cos \\alpha$'],
  ['(1 - \\sin \\alpha)(1 + \\sin \\alpha)', '\\cos^2 \\alpha', ['\\sin^2 \\alpha', '\\cos \\alpha', '1'], 'різниця квадратів: $1 - \\sin^2 \\alpha = \\cos^2 \\alpha$'],
  ['(1 - \\cos \\alpha)(1 + \\cos \\alpha)', '\\sin^2 \\alpha', ['\\cos^2 \\alpha', '\\sin \\alpha', '1'], 'різниця квадратів: $1 - \\cos^2 \\alpha = \\sin^2 \\alpha$'],
  ['\\frac{\\sin^2 \\alpha}{1 - \\sin^2 \\alpha}', '\\tg^2 \\alpha', ['\\tg \\alpha', '1', '\\cos^2 \\alpha'], '$\\frac{\\sin^2 \\alpha}{\\cos^2 \\alpha} = \\tg^2 \\alpha$'],
  ['\\cos \\alpha \\cdot \\tg \\alpha \\cdot \\sin \\alpha', '\\sin^2 \\alpha', ['\\sin \\alpha', '\\cos^2 \\alpha', '\\tg \\alpha'], '$\\cos \\alpha \\cdot \\frac{\\sin \\alpha}{\\cos \\alpha} \\cdot \\sin \\alpha = \\sin^2 \\alpha$'],
  ['\\sin^2 \\alpha - 1', '-\\cos^2 \\alpha', ['\\cos^2 \\alpha', '-\\cos \\alpha', '\\sin \\alpha'], '$-(1 - \\sin^2 \\alpha) = -\\cos^2 \\alpha$'],
  ['\\sin(90° - \\alpha) \\cdot \\tg \\alpha', '\\sin \\alpha', ['\\cos \\alpha', '1', '\\sin^2 \\alpha'], '$\\cos \\alpha \\cdot \\frac{\\sin \\alpha}{\\cos \\alpha} = \\sin \\alpha$'],
];
function sprostyty(r: Vypadok): TrenZavdannia {
  const [v, vid, khybni, poiasn] = r.vybir(VYRAZY);
  const usi = r.peremishaty([vid, ...khybni]);
  const vidp = LITERY[usi.indexOf(vid)];
  return {
    // Фігурні дужки — щоб рядок не рвався посеред виразу.
    pytannia: `Спрости вираз $\{${v}\}$ (кут $\\alpha$ гострий).\n${usi.map((x, i) => `${LITERY[i]}) $${x}$`).join('; ')}`,
    vidpovid: vidp,
    varianty: LITERY,
    pidkazka: 'Згадай дві рівності: $\\sin^2 \\alpha + \\cos^2 \\alpha = 1$ і $\\tg \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}$. Яка з них тут допоможе?',
    rozviazok: `${poiasn[0].toUpperCase() + poiasn.slice(1)}. Правильно ${vidp}.`,
  };
}

/** Одну функцію дано — знайти тангенс: два кроки. */
function tanhensZaOdniieiu(r: Vypadok): TrenZavdannia {
  const { p, q, c } = kut(r);
  const zSynusa = r.shans();
  const v = vidpDrib([p, q]);
  const [f, g, x, y] = (zSynusa ? ['sin', 'cos', p, q] : ['cos', 'sin', q, p]) as [Funktsiia, Funktsiia, number, number];
  return {
    pytannia: `Кут $\\alpha$ гострий, $${TEXF[f]} \\alpha = ${td([x, c])}$. Знайди $\\tg \\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: '$\\tg \\alpha$',
    pidkazka: `Спершу знайди $${TEXF[g]} \\alpha$ з рівності $\\sin^2 \\alpha + \\cos^2 \\alpha = 1$, а потім поділи синус на косинус.`,
    rozviazok: `$${TEXF[g]}^2 \\alpha = 1 - ${td([kv(x), kv(c)])} = ${td([kv(y), kv(c)])}$, $${TEXF[g]} \\alpha = ${td([y, c])}$. $\\tg \\alpha = ${td([p, c])} : ${td([q, c])} = ${td([p, q])}$.`,
  };
}

// ——— Рівень 3 ———

/** Тангенс дано — побудувати трикутник і знайти синус чи косинус. */
function zaTanhensom(r: Vypadok): TrenZavdannia {
  const { p, q, c } = kut(r);
  const f = r.vybir(['sin', 'cos'] as const);
  const v = vidpDrib([f === 'sin' ? p : q, c]);
  return {
    pytannia: `Кут $\\alpha$ гострий, $\\tg \\alpha = ${td([p, q])}$. Знайди $${TEXF[f]} \\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: `$${TEXF[f]} \\alpha$`,
    pidkazka: `Візьми прямокутний трикутник із катетами ${p} (протилежний) і ${q} (прилеглий). Яка в нього гіпотенуза?`,
    rozviazok: `Катети ${p} і ${q}, гіпотенуза: ${p}² + ${q}² = ${kv(p)} + ${kv(q)} = ${kv(c)}, $\\sqrt{${kv(c)}} = ${c}$. ${f === 'sin' ? 'Синус — протилежний катет до гіпотенузи' : 'Косинус — прилеглий катет до гіпотенузи'}: $${TEXF[f]} \\alpha = ${td([f === 'sin' ? p : q, c])}$.`,
  };
}

/** sin²20° + sin²70°, tg 20° · tg 70°. */
function dopovnialniVyrazy(r: Vypadok): TrenZavdannia {
  const a = r.krim(11, 79, [30, 45, 60]);
  const b = 90 - a;
  const k = r.chyslo(2, 9);
  const typ = r.chyslo(0, 3);
  const pyt = 'Обчисли без калькулятора.';
  if (typ === 0) {
    const f = r.vybir(['sin', 'cos']);
    const g = f === 'sin' ? 'cos' : 'sin';
    return {
      pytannia: pyt,
      vyraz: `${f}² ${a}° + ${f}² ${b}° + ${k} =`,
      vidpovid: k + 1,
      pidkazka: `${a}° + ${b}° = 90°. Заміни ${f} ${b}° на ${g} ${a}°.`,
      rozviazok: `${f} ${b}° = ${g} ${a}°, тож сума квадратів ${f}² ${a}° + ${g}² ${a}° — це 1. 1 + ${k} = ${k + 1}.`,
    };
  }
  if (typ === 1)
    return {
      pytannia: pyt,
      vyraz: `${k} tg ${a}° · tg ${b}° =`,
      vidpovid: k,
      pidkazka: `${a}° + ${b}° = 90°. Для другого гострого кута катети міняються місцями: який вийде тангенс?`,
      rozviazok: `Кути ${a}° і ${b}° — гострі кути одного прямокутного трикутника, тож їхні тангенси взаємно обернені, а їх добуток дорівнює 1. ${k} · 1 = ${k}.`,
    };
  if (typ === 2)
    return {
      pytannia: pyt,
      vyraz: `$\\frac{${k}\\sin ${a}°}{\\cos ${b}°} =$`,
      vidpovid: k,
      pidkazka: `${a}° + ${b}° = 90°. Порівняй sin ${a}° і cos ${b}°.`,
      rozviazok: `sin ${a}° = cos ${b}°, бо ${a}° + ${b}° = 90°. Чисельник у ${k} разів більший за знаменник: відповідь ${k}.`.replace(/у (2|3|4) разів/, 'у $1 рази'),
    };
  return {
    pytannia: pyt,
    vyraz: `${k + 3} sin ${a}° − ${k + 3} cos ${b}° + ${k} =`,
    vidpovid: k,
    pidkazka: `${a}° + ${b}° = 90°. Порівняй sin ${a}° і cos ${b}°.`,
    rozviazok: `sin ${a}° = cos ${b}°, тож перші два доданки взаємно знищуються: 0 + ${k} = ${k}.`,
  };
}

/** Значення виразу, коли відомо квадрат однієї функції. */
function znachenniaVyrazu(r: Vypadok): TrenZavdannia {
  const [f, g] = r.shans() ? ['sin', 'cos'] : ['cos', 'sin'];
  const x = r.chyslo(1, 9); // десяті
  const [m, n] = r.rizni(2, 2, 9);
  // m·f² + n·g², де f² = x/10.
  const rez = m * x + n * (10 - x);
  return {
    pytannia: `Кут α гострий, ${f}²α = ${des(x, 1)}. Знайди значення виразу ${m} ${f}²α + ${n} ${g}²α.`,
    vidpovid: des(rez, 1),
    pidkazka: `Спершу знайди ${g}²α: разом із ${f}²α вони дають 1.`,
    rozviazok: `${g}²α: 1 − ${des(x, 1)} = ${des(10 - x, 1)}. Підставляємо: ${m} · ${des(x, 1)} + ${n} · ${des(10 - x, 1)} = ${des(m * x, 1)} + ${des(n * (10 - x), 1)} = ${des(rez, 1)}.`,
  };
}

export default {
  rivni: ['друга функція за першою, тангенс', 'кут 90° − α, спрощення, чи існує кут', 'за тангенсом, вирази без калькулятора'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([druhaFunktsiia, druhaFunktsiia, tanhensZaDvoma, kvadraty, toiSamyiKut])(r);
    if (riven === 2) return r.vybir([dopovnialnyi, chyIsnuie, sprostyty, sprostyty, tanhensZaOdniieiu])(r);
    return r.vybir([zaTanhensom, zaTanhensom, dopovnialniVyrazy, dopovnialniVyrazy, znachenniaVyrazu])(r);
  },
} satisfies Henerator;
