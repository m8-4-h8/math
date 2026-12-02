// Функція, область визначення, область значень (Істер, алгебра 9, § 8): запис f(x) і значення f(a), аргумент за
// значенням функції, D(f) для дробу й кореня (знаменник ≠ 0, під коренем ≥ 0), E(f) для x² + c, |x| + c, √x + c,
// найбільше й найменше значення (зокрема лінійної функції та y = |x| на відрізку).
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import { chysloP, tekstPromizku, type Promizhok } from '../promizhky.ts';

const tq = (q: number) => chysloP(q, true);
const NE_ISNUIE = 'не існує';
const vsia = '(−∞; +∞)';
const krimTochky = (a: number) => `(−∞; ${chysloP(a)}) ∪ (${chysloP(a)}; +∞)`;
const vid = (q: number, vkl: boolean): Promizhok => ({ vid: q, do_: null, vidVkl: vkl, doVkl: false });
const do_ = (q: number, vkl: boolean): Promizhok => ({ vid: null, do_: q, vidVkl: false, doVkl: vkl });

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

/** a·k у формулі: «3 \cdot (-2)», «(-2)» для a = 1, «-(-2)» для a = −1. */
const mnozhennia = (a: number, k: number) => (a === 1 ? vd(k) : a === -1 ? `-${vd(k)}` : `${a} \\cdot ${vd(k)}`);
const plius = (b: number) => (b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
const LITERY = ['f', 'g', 'h'];

// ——— Рівень 1 ———

function znachennia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(LITERY);
  if (r.shans(0.55)) {
    const a = r.krim(-9, 9, [0]);
    const b = r.krim(-12, 12, [0]);
    const k = r.krim(-6, 6, [0]);
    const v = a * k + b;
    return {
      pytannia: `Функцію задано формулою $${f}(x) = ${tex([b, a])}$. Знайди $${f}(${tz(k)})$.`,
      vidpovid: ch(v),
      pidkazka: `Підстав ${ch(k)} замість x.`,
      rozviazok: `Підставляємо $${tz(k)}$ замість $x$ і маємо $${mnozhennia(a, k)}${plius(b)} = ${tz(v)}$. Отже, $${f}(${tz(k)}) = ${tz(v)}$.`,
    };
  }
  const a = r.vybir([1, 1, 2, -1]);
  const b = r.chyslo(-5, 5);
  const c = r.chyslo(-9, 9);
  const k = r.krim(-4, 4, [0]);
  const v = a * k * k + b * k + c;
  const kv = `${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${vd(k)}^{2}`;
  const lin = b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} \\cdot `}${vd(k)}`;
  return {
    pytannia: `Функцію задано формулою $${f}(x) = ${tex([c, b, a])}$. Знайди $${f}(${tz(k)})$.`,
    vidpovid: ch(v),
    pidkazka: `Підстав ${ch(k)} замість кожного x. Від'ємне число бери в дужки.`,
    rozviazok: `Підставляємо $${tz(k)}$ замість кожного $x$ і маємо $${kv}${lin}${plius(c)} = ${tz(v)}$. Отже, $${f}(${tz(k)}) = ${tz(v)}$.`,
  };
}

function sumaZnachen(r: Vypadok): TrenZavdannia {
  const b = r.chyslo(-5, 5);
  const c = r.chyslo(-6, 12);
  const f = r.vybir(LITERY);
  const tochky = r.vybir([[-1, 0, 1], [0, 1, 2], [-2, 0, 2], [0, 2], [-1, 1], [1, 3]]);
  const z = (k: number) => k * k + b * k + c;
  const suma = tochky.reduce((s, k) => s + z(k), 0);
  const zapys = tochky.map((k) => `${f}(${tz(k)})`).join(' + ');
  return {
    pytannia: `Нехай $${f}(x) = ${tex([c, b, 1])}$. Знайди $${zapys}$.`,
    vidpovid: ch(suma),
    pidkazka: 'Знайди кожне значення окремо, а потім додай.',
    rozviazok: `Значення ${tochky.map((k) => `$${f}(${tz(k)})$`).join(', ')} рахуємо по черзі: ${tochky
      .map((k) => `$${vd(k)}^{2}${b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} \\cdot `}${vd(k)}`}${plius(c)} = ${tz(z(k))}$`)
      .join(', ')}. Сума дорівнює $${tochky.map((k) => vd(z(k))).join(' + ')} = ${tz(suma)}$.`,
  };
}

function argument(r: Vypadok): TrenZavdannia {
  const a = r.krim(-7, 7, [0, 1]);
  const b = r.krim(-12, 12, [0]);
  const x = r.chyslo(-8, 8);
  const m = a * x + b;
  // Іноді число першим: «7 − 3x».
  const formula = r.shans(0.4) ? `${tz(b)} ${a < 0 ? '-' : '+'} ${tex([0, Math.abs(a)])}` : tex([b, a]);
  return {
    pytannia: `За якого значення $x$ значення функції $y = ${formula}$ дорівнює $${tz(m)}$?`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: `Розв'яжи рівняння ${formula.replace(/-/g, '−')} = ${ch(m)}.`,
    rozviazok: `Розв'язуємо рівняння $${formula} = ${tz(m)}$, звідки $${tex([0, a])} = ${tz(m - b)}$ і $x = ${tz(x)}$. Перевірка: $${mnozhennia(a, x)}${plius(b)} = ${tz(m)}$ ✓`,
  };
}

function chyNalezhyt(r: Vypadok): TrenZavdannia {
  const a = r.krim(-9, 9, [0]);
  const v = r.shans(0.4) ? a : a + r.krim(-4, 4, [0]);
  if (r.shans()) {
    // y = k / (x − a): не належить лише a.
    const k = r.krim(-9, 9, [0]);
    const tak = v !== a;
    return {
      pytannia: `Чи належить число $${tz(v)}$ області визначення функції $y = \\frac{${k}}{${tex([-a, 1])}}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'На нуль ділити не можна. Чи стає знаменник нулем?',
      rozviazok: `При $x = ${tz(v)}$ знаменник дорівнює $${vd(v)}${plius(-a)} = ${tz(v - a)}$. ${tak ? 'Це не нуль, тож число належить області визначення.' : 'На нуль ділити не можна, тож не належить.'}`,
    };
  }
  // y = √(x − a): належать числа, не менші від a.
  const tak = v >= a;
  return {
    pytannia: `Чи належить число $${tz(v)}$ області визначення функції $y = \\sqrt{${tex([-a, 1])}}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Під коренем має бути невід\'ємне число.',
    rozviazok: `При $x = ${tz(v)}$ під коренем маємо $${vd(v)}${plius(-a)} = ${tz(v - a)}$. ${
      tak ? 'Це невід\'ємне число, тож належить.' : 'Число від\'ємне, а з від\'ємного числа квадратного кореня немає, тож не належить.'
    }`,
  };
}

// ——— Рівень 2 ———

function drib(r: Vypadok): TrenZavdannia {
  const a = r.krim(-9, 9, [0]);
  const c = r.chyslo(1, 4);
  const m = r.krim(-6, 6, [0, -a]);
  // y = k/(x − a) або y = (x + m)/(c·x − c·a).
  const [chys, znam] = r.shans() ? [`${r.krim(-9, 9, [0])}`, tex([-a, 1])] : [tex([m, 1]), tex([-c * a, c])];
  const pravylna = krimTochky(a);
  return {
    pytannia: `Знайди область визначення функції $y = \\frac{${chys}}{${znam}}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [krimTochky(-a), vsia, tekstPromizku(vid(a, false)), tekstPromizku(vid(a, true)), krimTochky(-m)]),
    pidkazka: 'Знаменник не може дорівнювати нулю. За якого x він дорівнює нулю?',
    rozviazok: `Знаменник $${znam}$ дорівнює нулю, коли $x = ${tz(a)}$. Решта чисел підходять, тож $D = (-\\infty; ${tz(a)}) \\cup (${tz(a)}; +\\infty)$.`,
  };
}

function korin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.krim(-5, 5, [0]);
    const q = Math.abs(a) === 2 && r.shans(0.3) ? r.chyslo(-9, 9) / 2 : r.chyslo(-8, 8);
    if (!Number.isInteger(a * q)) continue;
    const b = -a * q;
    const uZnamennyku = r.shans(0.35);
    const pid = r.shans(0.3) && b !== 0 ? `${tz(b)} ${a < 0 ? '-' : '+'} ${tex([0, Math.abs(a)])}` : tex([b, a]);
    const k = r.chyslo(1, 9);
    const vyraz = uZnamennyku ? `\\frac{${k}}{\\sqrt{${pid}}}` : `\\sqrt{${pid}}`;
    const vkl = !uZnamennyku;
    const P = a > 0 ? vid(q, vkl) : do_(q, vkl);
    const pravylna = tekstPromizku(P);
    const khybni = [
      tekstPromizku(a > 0 ? do_(q, vkl) : vid(q, vkl)),
      tekstPromizku(a > 0 ? vid(q, !vkl) : do_(q, !vkl)),
      ...(q !== 0 ? [tekstPromizku(a > 0 ? vid(-q, vkl) : do_(-q, vkl)), tekstPromizku(a > 0 ? do_(-q, vkl) : vid(-q, vkl))] : []),
      tekstPromizku(a > 0 ? do_(q, !vkl) : vid(q, !vkl)),
    ];
    const z = vkl ? '\\ge' : '>';
    const z2 = a > 0 ? z : vkl ? '\\le' : '<';
    const perenos = b === 0 ? '' : ` Переносимо число: $${tex([0, a])} ${z} ${tz(-b)}$.`;
    const dilennia =
      a === 1 ? '' : ` ${a === -1 ? 'Множимо на' : a > 0 ? 'Ділимо на' : "Ділимо на від'ємне"} $${a}$${a < 0 ? ' і змінюємо знак' : ''}, маємо $x ${z2} ${tq(q)}$.`;
    return {
      pytannia: `Знайди область визначення функції $y = ${vyraz}$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, khybni),
      pidkazka: uZnamennyku ? 'Під коренем — невід\'ємне число, а корінь у знаменнику ще й не нуль. Яка вийде нерівність?' : 'Під коренем має бути невід\'ємне число. Склади нерівність.',
      rozviazok: `${uZnamennyku ? 'Корінь стоїть у знаменнику, тож вираз під ним має бути додатним' : 'Вираз під коренем має бути невід\'ємним'}: $${pid} ${z} 0$.${perenos}${dilennia} Отже, $D = ${tekstPromizku(P, true)}$.`,
    };
  }
}

function skilkyNeNalezhat(r: Vypadok): TrenZavdannia {
  const k = r.krim(-9, 9, [0]);
  const n = r.chyslo(1, 7);
  const vyd = r.vybir(['riznytsia', 'suma', 'kvadrat', 'dobutok']);
  if (vyd === 'riznytsia')
    return {
      pytannia: `Скільки чисел не належать області визначення функції $y = \\frac{${k}}{x^{2} - ${n * n}}$?`,
      vidpovid: 2,
      pidkazka: `Розв'яжи рівняння x² − ${n * n} = 0. Скільки в нього коренів?`,
      rozviazok: `Знаменник дорівнює нулю, коли $x^{2} = ${n * n}$, тобто $x = ${n}$ або $x = -${n}$. Ці два числа не належать області визначення.`,
    };
  if (vyd === 'suma')
    return {
      pytannia: `Скільки чисел не належать області визначення функції $y = \\frac{${k}}{x^{2} + ${n * n}}$?`,
      vidpovid: 0,
      pidkazka: 'Чи може x² + додатне число дорівнювати нулю?',
      rozviazok: `$x^{2} \\ge 0$, тож $x^{2} + ${n * n} \\ge ${n * n}$ — знаменник ніколи не дорівнює нулю. Область визначення — усі числа, тож таких чисел $0$.`,
    };
  const a = r.krim(-6, 6, [0]);
  if (vyd === 'kvadrat')
    return {
      pytannia: `Скільки чисел не належать області визначення функції $y = \\frac{${k}}{(${tex([-a, 1])})^{2}}$?`,
      vidpovid: 1,
      pidkazka: 'Квадрат дорівнює нулю лише тоді, коли саме число дорівнює нулю.',
      rozviazok: `$(${tex([-a, 1])})^{2} = 0$ лише при $x = ${tz(a)}$. Це одне число.`,
    };
  const b = r.krim(-6, 6, [0, a]);
  return {
    pytannia: `Скільки чисел не належать області визначення функції $y = \\frac{${k}}{(${tex([-a, 1])})(${tex([-b, 1])})}$?`,
    vidpovid: 2,
    pidkazka: 'Добуток дорівнює нулю, коли хоча б один множник дорівнює нулю.',
    rozviazok: `Знаменник дорівнює нулю при $x = ${tz(a)}$ і при $x = ${tz(b)}$ — це два числа.`,
  };
}

function dvaKoreni(r: Vypadok): TrenZavdannia {
  const p = r.chyslo(-7, 6);
  const q = p + (r.shans(0.12) ? 0 : r.chyslo(1, 8));
  const pid1 = tex([-p, 1]);
  const pid2 = q === 0 ? '-x' : `${tz(q)} - x`;
  const n = q - p + 1;
  const vyraz = r.shans() ? `\\sqrt{${pid1}} + \\sqrt{${pid2}}` : `\\sqrt{${pid2}} + \\sqrt{${pid1}}`;
  return {
    pytannia: `Скільки цілих чисел належить області визначення функції $y = ${vyraz}$?`,
    vidpovid: n,
    pidkazka: 'Обидва вирази під коренями мають бути невід\'ємними одночасно — це система нерівностей.',
    rozviazok: `Система: $${pid1} \\ge 0$ і $${pid2} \\ge 0$, тобто $x \\ge ${tz(p)}$ і $x \\le ${tz(q)}$. ${
      p === q ? `Підходить лише $x = ${tz(p)}$ — одне число.` : `$D = [${tz(p)}; ${tz(q)}]$, цілих чисел від $${tz(p)}$ до $${tz(q)}$ — $${n}$.`
    }`,
  };
}

// ——— Рівень 3 ———

type Vyd = 'kvadrat' | 'modul' | 'korin';
/** Функція вигляду ±(невід'ємне) + c: (x − a)², |x − a| або √(x − a). */
function nevidiemna(r: Vypadok, vyd: Vyd) {
  const a = r.chyslo(-5, 5);
  const c = r.krim(-9, 9, [0]);
  const zrostaie = r.shans(0.6);
  const osnova = vyd === 'kvadrat' ? (a === 0 ? 'x^{2}' : `(${tex([-a, 1])})^{2}`) : vyd === 'modul' ? `|${tex([-a, 1])}|` : `\\sqrt{${tex([-a, 1])}}`;
  const formula = zrostaie ? `${osnova}${plius(c)}` : `${tz(c)} - ${osnova}`;
  const opys = vyd === 'kvadrat' ? 'Квадрат' : vyd === 'modul' ? 'Модуль' : 'Арифметичний квадратний корінь';
  return { a, c, zrostaie, osnova, formula, opys };
}

function oblastZnachen(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir<Vyd>(['kvadrat', 'modul', 'korin']);
  const n = nevidiemna(r, vyd);
  const P = n.zrostaie ? vid(n.c, true) : do_(n.c, true);
  const pravylna = tekstPromizku(P);
  const khybni = [
    tekstPromizku(n.zrostaie ? do_(n.c, true) : vid(n.c, true)),
    tekstPromizku(n.zrostaie ? vid(n.c, false) : do_(n.c, false)),
    tekstPromizku(vid(0, true)),
    vsia,
    tekstPromizku(n.zrostaie ? vid(-n.c, true) : do_(-n.c, true)),
  ];
  return {
    pytannia: `Знайди область значень функції $y = ${n.formula}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: `${n.opys} не буває від'ємним. Яке найменше значення він має?`,
    rozviazok: `$${n.osnova} \\ge 0$, причому $0$ — при $x = ${tz(n.a)}$. Тож $${n.formula} ${n.zrostaie ? '\\ge' : '\\le'} ${tz(n.c)}$, і значення $${tz(n.c)}$ досягається. Отже, $E = ${tekstPromizku(P, true)}$.`,
  };
}

function naiZnachennia(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir<Vyd>(['kvadrat', 'modul', 'korin']);
  const n = nevidiemna(r, vyd);
  const naibilshe = r.shans();
  const isnuie = naibilshe !== n.zrostaie;
  const pravylna = isnuie ? ch(n.c) : NE_ISNUIE;
  const varianty = r.peremishaty([ch(n.c), ch(-n.c), n.a !== 0 && Math.abs(n.a) !== Math.abs(n.c) ? ch(n.a) : '0', NE_ISNUIE]);
  return {
    pytannia: `Знайди ${naibilshe ? 'найбільше' : 'найменше'} значення функції $y = ${n.formula}$.`,
    vidpovid: pravylna,
    varianty,
    pidkazka: `${n.opys} не буває від'ємним. ${naibilshe ? 'Чи може y ставати як завгодно великим?' : 'Чи може y ставати як завгодно малим?'}`,
    rozviazok: `$${n.osnova} \\ge 0$, причому $0$ — при $x = ${tz(n.a)}$. Тож $y ${n.zrostaie ? '\\ge' : '\\le'} ${tz(n.c)}$. ${
      isnuie
        ? `${naibilshe ? 'Найбільше' : 'Найменше'} значення $${tz(n.c)}$.`
        : `${naibilshe ? 'Найбільшого' : 'Найменшого'} значення не існує: зі зростанням $x$ вираз $${n.osnova}$ стає як завгодно великим.`
    }`,
  };
}

function naVidrizku(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(-6, 2);
  const nn = m + r.chyslo(2, 8);
  const naibilshe = r.shans();
  if (r.shans(0.45) && m < 0 && nn > 0 && -m !== nn) {
    // y = |x| на [m; n]: найбільше — у дальшого від нуля кінця, найменше — 0.
    const v = naibilshe ? Math.max(-m, nn) : 0;
    return {
      pytannia: `Функцію $y = |x|$ задано на проміжку $[${tz(m)}; ${tz(nn)}]$. Знайди її ${naibilshe ? 'найбільше' : 'найменше'} значення.`,
      vidpovid: v,
      pidkazka: 'Модуль — відстань від нуля. Яке число проміжку найдальше від нуля, а яке найближче?',
      rozviazok: naibilshe
        ? `$|${tz(m)}| = ${-m}$, $|${nn}| = ${nn}$. Найдалі від нуля число $${tz(-m > nn ? m : nn)}$, тож найбільше значення $${v}$.`
        : `Проміжок містить $0$, а $|0| = 0$ — менше модуль не буває. Найменше значення $0$.`,
    };
  }
  const k = r.krim(-5, 5, [0]);
  const b = r.chyslo(-9, 9);
  const x = naibilshe === k > 0 ? nn : m;
  const v = k * x + b;
  return {
    pytannia: `Функцію $y = ${tex([b, k])}$ задано на проміжку $[${tz(m)}; ${tz(nn)}]$. Знайди її ${naibilshe ? 'найбільше' : 'найменше'} значення.`,
    vidpovid: ch(v),
    pidkazka: `Коефіцієнт при x ${k > 0 ? 'додатний' : "від'ємний"}: функція зростає чи спадає? На якому кінці проміжку y ${naibilshe ? 'найбільше' : 'найменше'}?`,
    rozviazok: `Коефіцієнт $${k}$ ${k > 0 ? 'додатний, тож функція зростає: більшому x відповідає більше y' : "від'ємний, тож функція спадає: більшому x відповідає менше y"}. ${
      naibilshe ? 'Найбільше' : 'Найменше'
    } значення — при $x = ${tz(x)}$, і воно дорівнює $${mnozhennia(k, x)}${plius(b)} = ${tz(v)}$.`,
  };
}

export default {
  rivni: ['значення f(a), аргумент', 'область визначення', 'область значень, найбільше й найменше'],
  zavdannia(r, riven) {
    const vydy =
      riven === 1 ? [znachennia, sumaZnachen, argument, chyNalezhyt] : riven === 2 ? [drib, korin, skilkyNeNalezhat, dvaKoreni] : [oblastZnachen, naiZnachennia, naVidrizku];
    return r.vybir(vydy)(r);
  },
} satisfies Henerator;
