// Властивості функції (Істер, алгебра 9, § 9): нулі функції й точки перетину графіка з осями, проміжки
// знакосталості, зростання і спадання — за формулою (y = kx + l, y = x² + bx + c, y = k/x, y = x², y = √x) і за
// графіком функції на відрізку.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chlen, tekst, tex, tz } from '../alhebra.ts';
import { dTeX, koreniTeX, liva } from '../kvadratni.ts';
import { chysloP, tekstPromizku } from '../promizhky.ts';
import { hrafikSvg } from '../sitka.ts';

type Vuzly = [number, number][];

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

const vidrizok = (a: number, b: number) => tekstPromizku({ vid: a, do_: b, vidVkl: true, doVkl: true });
const promin = (vpravo: boolean, z: number) =>
  tekstPromizku(vpravo ? { vid: z, do_: null, vidVkl: false, doVkl: false } : { vid: null, do_: z, vidVkl: false, doVkl: false });
const perelik = (s: string[]) => (s.length > 1 ? `${s.slice(0, -1).join(', ')} і ${s[s.length - 1]}` : s[0]);

// ——— Графік-ламана на відрізку ———

/** Вікно навколо ламаної з запасом в одну клітинку. */
function malunok(vuzly: Vuzly) {
  const xs = vuzly.map((p) => p[0]);
  const ys = vuzly.map((p) => p[1]);
  const v = {
    xMin: Math.min(-1, Math.min(...xs) - 1),
    xMax: Math.max(1, Math.max(...xs) + 1),
    yMin: Math.min(-1, Math.min(...ys) - 1),
    yMax: Math.max(1, Math.max(...ys) + 1),
  };
  return hrafikSvg(v, [{ vuzly, kintsi: true }], 'Графік функції y = f(x) на відрізку');
}

/** Ламана з вузлами в кожному цілому x від a до b; сусідні значення різні, тож графік не лежить на осі x. */
function lamanaZnaku(r: Vypadok): Vuzly {
  for (;;) {
    const a = r.chyslo(-5, -2);
    const b = r.chyslo(2, 5);
    const vuzly: Vuzly = [[a, r.chyslo(-3, 3)]];
    for (let x = a + 1; x <= b; x++) {
      const y = vuzly[vuzly.length - 1][1] + r.vybir([-2, -1, 1, 2]);
      vuzly.push([x, Math.max(-3, Math.min(3, y))]);
    }
    const ys = vuzly.map((p) => p[1]);
    if (ys.some((y, i) => i > 0 && y === ys[i - 1])) continue;
    if (!ys.some((y) => y > 0) || !ys.some((y) => y < 0)) continue;
    return vuzly;
  }
}

/** Нулі ламаної: вузли на осі x і перетини між сусідніми вузлами різних знаків (для розв'язку — словами). */
function nuliLamanoi(vuzly: Vuzly) {
  const opys: string[] = [];
  vuzly.forEach(([x, y], i) => {
    if (y === 0) opys.push(`$x = ${tz(x)}$`);
    else if (i > 0 && vuzly[i - 1][1] * y < 0) opys.push(`між $${tz(vuzly[i - 1][0])}$ і $${tz(x)}$`);
  });
  return opys;
}

/** Ламана з 2–3 ділянок, що по черзі йдуть угору і вниз. Вершини — у цілих точках. */
function lamanaRuhu(r: Vypadok): Vuzly {
  for (;;) {
    const n = r.chyslo(2, 3);
    let x = r.chyslo(-5, -2);
    let y = r.chyslo(-3, 3);
    const vuzly: Vuzly = [[x, y]];
    let vhoru = r.shans();
    for (let i = 0; i < n; i++) {
      const L = r.chyslo(2, n === 3 ? 3 : 4);
      x += L;
      y += r.chyslo(1, 4) * (vhoru ? 1 : -1);
      vuzly.push([x, y]);
      vhoru = !vhoru;
    }
    if (x > 5 || vuzly.some((p) => p[1] < -3 || p[1] > 4)) continue;
    return vuzly;
  }
}

// ——— Рівень 1: нулі й перетин з осями ———

function nulLiniinoi(r: Vypadok): TrenZavdannia {
  const k = r.krim(-6, 6, [0]);
  const x0 = r.krim(-8, 8, [0]);
  const l = -k * x0;
  const f = liva([[k, 1], [l, 0]]);
  return {
    pytannia: `Знайди нуль функції $y = ${f}$.`,
    vidpovid: ch(x0),
    nevidome: '$x$',
    pidkazka: `Розв'яжи рівняння ${tekst([l, k])} = 0.`,
    rozviazok: `$${f} = 0$, тож $${chlen(k, 'x', 1)} = ${tz(-l)}$${k === 1 ? '' : ` і $x = ${tz(x0)}$`}. Нуль функції — $${tz(x0)}$.`,
  };
}

function nuliKvadratnoi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.chyslo(-7, 7);
    const q = r.chyslo(-7, 7);
    if (p >= q) continue;
    const [b, c] = [-(p + q), p * q];
    if (b === 0 || c === 0) continue;
    const D = b * b - 4 * c;
    const bilshyi = r.shans();
    const f = liva([[1, 2], [b, 1], [c, 0]]);
    return {
      pytannia: `Знайди ${bilshyi ? 'більший' : 'менший'} нуль функції $y = ${f}$.`,
      vidpovid: ch(bilshyi ? q : p),
      nevidome: '$x$',
      pidkazka: 'Нулі функції — корені рівняння f(x) = 0. Знайди дискримінант.',
      rozviazok: `Розв'язуємо рівняння $${f} = 0$. $${dTeX(1, b, c)}$, ${koreniTeX(1, b, D)}. ${bilshyi ? 'Більший' : 'Менший'} нуль — $${tz(bilshyi ? q : p)}$.`,
    };
  }
}

function skilkyNuliv(r: Vypadok): TrenZavdannia {
  const a = r.krim(-5, 5, [0]);
  const c = r.vybir([r.chyslo(1, 9), 0, -r.chyslo(1, 9), -r.chyslo(1, 9)]);
  const vyd = r.vybir(['kv', 'zsuv', 'modul'] as const);
  const dod = c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
  const u = `x ${a < 0 ? '+' : '-'} ${Math.abs(a)}`;
  const [f, nevidjemne] =
    vyd === 'kv' ? [`x^{2}${dod}`, 'x^{2}'] : vyd === 'zsuv' ? [`(${u})^{2}${dod}`, `(${u})^{2}`] : [`|${u}|${dod}`, `|${u}|`];
  const vidp = c > 0 ? 0 : c === 0 ? 1 : 2;
  const korin = vyd === 'kv' ? 'x' : u;
  const rozviazok =
    c > 0
      ? `$${nevidjemne} \\ge 0$, тож $y \\ge ${c}$ — значення ніколи не дорівнює нулю. Нулів немає.`
      : c === 0
        ? `$y = 0$ лише тоді, коли $${korin} = 0$, тобто при $x = ${vyd === 'kv' ? 0 : tz(a)}$. Нуль один.`
        : `$${nevidjemne} = ${-c}$ — ${vyd === 'modul' ? `$${korin} = ${-c}$ або $${korin} = ${c}$` : 'додатне число має два квадратні корені'}. Нулів два.`;
  return {
    pytannia: `Скільки нулів має функція $y = ${f}$?`,
    vidpovid: vidp,
    varianty: [0, 1, 2],
    pidkazka: `${vyd === 'modul' ? 'Модуль' : 'Квадрат'} не буває від'ємним. Чи може значення функції дорівнювати нулю?`,
    rozviazok,
  };
}

function peretynY(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['kv', 'dobutok', 'dobutokK'] as const);
  let f: string;
  let f0: number;
  let kroky: string;
  if (vyd === 'kv') {
    const [a, b, c] = [r.krim(-3, 3, [0]), r.krim(-9, 9, [0]), r.krim(-15, 15, [0])];
    f = liva([[a, 2], [b, 1], [c, 0]]);
    f0 = c;
    kroky = `При $x = 0$ усі доданки з $x$ дорівнюють нулю, тож $y = ${tz(c)}$.`;
  } else {
    const k = vyd === 'dobutok' ? 1 : r.chyslo(2, 5);
    const [m, n] = [r.krim(-9, 9, [0]), r.krim(-9, 9, [0])];
    const duzhka = (kk: number, v: number) => `(${kk === 1 ? '' : kk}x ${v < 0 ? '-' : '+'} ${Math.abs(v)})`;
    f = `${duzhka(k, m)}${duzhka(1, n)}`;
    f0 = m * n;
    kroky = `Підставляємо $0$ замість $x$ і маємо $${m < 0 ? `(${m})` : m} \\cdot ${n < 0 ? `(${n})` : n} = ${tz(f0)}$.`;
  }
  return {
    pytannia: `У якій точці графік функції $y = ${f}$ перетинає вісь $y$? Запиши ординату цієї точки.`,
    vidpovid: ch(f0),
    pidkazka: 'На осі y абсциса точки дорівнює 0. Підстав x = 0.',
    rozviazok: `${kroky} Точка $(0; ${tz(f0)})$.`,
  };
}

function nuliZMalunka(r: Vypadok): TrenZavdannia {
  const vuzly = lamanaZnaku(r);
  const opys = nuliLamanoi(vuzly);
  return {
    malunok: malunok(vuzly),
    pytannia: 'На малюнку — графік функції $y = f(x)$ (кінці відрізка — зафарбовані точки). Скільки нулів має функція?',
    vidpovid: opys.length,
    pidkazka: 'Нулі — це x, у яких графік має спільну точку з віссю x.',
    rozviazok: `Графік має спільні точки з віссю $x$: ${perelik(opys)}. Нулів ${opys.length}.`,
  };
}

function f0ZMalunka(r: Vypadok): TrenZavdannia {
  const vuzly = lamanaZnaku(r);
  const y0 = vuzly.find((p) => p[0] === 0)![1];
  return {
    malunok: malunok(vuzly),
    pytannia: 'На малюнку — графік функції $y = f(x)$. Знайди $f(0)$.',
    vidpovid: ch(y0),
    pidkazka: 'f(0) — ордината точки, у якій графік перетинає вісь y.',
    rozviazok: `Графік перетинає вісь $y$ у точці $(0; ${tz(y0)})$, тож значення функції при $x = 0$ дорівнює $${tz(y0)}$.`,
  };
}

// ——— Рівень 2: знакосталість ———

function znakLiniinoi(r: Vypadok): TrenZavdannia {
  const k = r.shans(0.6) ? r.chyslo(-6, -1) : r.chyslo(1, 6);
  const x0 = r.krim(-8, 8, [0]);
  const l = -k * x0;
  const dodatni = r.shans();
  const vpravo = (k > 0) === dodatni;
  const pravylna = promin(vpravo, x0);
  const f = tex([l, k]);
  const zn = dodatni ? '>' : '<';
  const zn2 = vpravo ? '>' : '<';
  const dilennia =
    k === 1 ? '' : k === -1 ? 'Множимо на $-1$ і змінюємо знак нерівності: ' : k < 0 ? `Ділимо на $${k}$ і змінюємо знак нерівності: ` : `Ділимо на $${k}$: `;
  return {
    pytannia: `На якому проміжку функція $y = ${f}$ набуває ${dodatni ? 'додатних' : "від'ємних"} значень?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [promin(!vpravo, x0), promin(vpravo, -x0), promin(!vpravo, -x0)]),
    pidkazka: `Розв'яжи нерівність ${tekst([l, k])} ${zn} 0.${k < 0 ? ' Коефіцієнт при x від’ємний.' : ''}`,
    rozviazok: `$${f} ${zn} 0$, тож $${chlen(k, 'x', 1)} ${zn} ${tz(-l)}$. ${dilennia}${k === 1 ? '' : `$x ${zn2} ${tz(x0)}$. `}Отже, ${pravylna}.`,
  };
}

function naimensheTsile(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 4, 6]) * (r.shans() ? 1 : -1);
  const m = r.krim(-15, 15, [0]);
  const x0 = m / 2;
  const l = -k * x0;
  const dodatni = r.shans();
  const vpravo = (k > 0) === dodatni;
  const vidp = vpravo ? Math.floor(x0) + 1 : Math.ceil(x0) - 1;
  const f = tex([l, k]);
  const zn = dodatni ? '>' : '<';
  const x0t = chysloP(x0, true);
  return {
    pytannia: `Знайди ${vpravo ? 'найменше' : 'найбільше'} ціле значення $x$, за якого функція $y = ${f}$ набуває ${dodatni ? 'додатних' : "від'ємних"} значень.`,
    vidpovid: ch(vidp),
    nevidome: '$x$',
    pidkazka: `Розв'яжи нерівність ${tekst([l, k])} ${zn} 0. Нуль функції не підходить: там y = 0.`,
    rozviazok: `$${f} ${zn} 0$, тож $${chlen(k, 'x', 1)} ${zn} ${tz(-l)}$ і $x ${vpravo ? '>' : '<'} ${x0t}$${k < 0 ? ' (ділили на від’ємне число — знак змінився)' : ''}. ${vpravo ? 'Найменше' : 'Найбільше'} ціле число, ${vpravo ? 'більше' : 'менше'} за $${x0t}$, — це $${tz(vidp)}$.${Number.isInteger(x0) ? ` Саме $${tz(x0)}$ не підходить: там $y = 0$.` : ''}`,
  };
}

function tsiliZnaku(r: Vypadok): TrenZavdannia {
  const vuzly = lamanaZnaku(r);
  const dodatni = r.shans();
  const tsili = vuzly.filter((p) => (dodatni ? p[1] > 0 : p[1] < 0)).map((p) => `$${tz(p[0])}$`);
  return {
    malunok: malunok(vuzly),
    pytannia: `На малюнку — графік функції $y = f(x)$. Скільки є цілих значень $x$, за яких $f(x) ${dodatni ? '>' : '<'} 0$?`,
    vidpovid: tsili.length,
    pidkazka: `Шукай цілі x, де графік ${dodatni ? 'вище від' : 'нижче від'} осі x. Нулі не рахуй: там f(x) = 0.`,
    rozviazok: `Графік ${dodatni ? 'вище від' : 'нижче від'} осі $x$ при цілих $x$: ${perelik(tsili)}. Разом ${tsili.length}.`,
  };
}

// ——— Рівень 3: зростання і спадання ———

function zrostaieChySpadaie(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['liniina', 'liniina', 'hiperbola', 'parabola', 'korin'] as const);
  let pytannia: string;
  let zrostaie: boolean;
  let rozviazok: string;
  if (vyd === 'liniina') {
    const k = r.krim(-6, 6, [0]);
    const l = r.krim(-9, 9, [0]);
    const f = r.shans() ? liva([[l, 0], [k, 1]]) : liva([[k, 1], [l, 0]]);
    zrostaie = k > 0;
    pytannia = `Функція $y = ${f}$ зростає чи спадає?`;
    rozviazok = `Коефіцієнт при $x$ дорівнює $${tz(k)}$, він ${k > 0 ? 'додатний' : "від'ємний"}, тож функція ${zrostaie ? 'зростає' : 'спадає'}.`;
  } else if (vyd === 'hiperbola') {
    const k = r.krim(-12, 12, [0, 1, -1]);
    const pravyi = r.shans();
    zrostaie = k < 0;
    pytannia = `Функція $y = ${k < 0 ? '-' : ''}\\frac{${Math.abs(k)}}{x}$ зростає чи спадає на проміжку $${pravyi ? '(0; +\\infty)' : '(-\\infty; 0)'}$?`;
    rozviazok = `$k = ${tz(k)}$${k > 0 ? ' — додатне, тож функція спадає' : " — від'ємне, тож функція зростає"} на кожному з проміжків $(-\\infty; 0)$ і $(0; +\\infty)$.`;
  } else if (vyd === 'parabola') {
    const pravoruch = r.shans();
    const [a, b] = pravoruch ? [r.chyslo(0, 3), r.chyslo(4, 8)] : [-r.chyslo(4, 8), -r.chyslo(0, 3)];
    zrostaie = pravoruch;
    pytannia = `Функція $y = x^{2}$ зростає чи спадає на відрізку $[${tz(a)}; ${tz(b)}]$?`;
    rozviazok = `$y = x^{2}$ спадає на $(-\\infty; 0]$ і зростає на $[0; +\\infty)$. Відрізок $[${tz(a)}; ${tz(b)}]$ входить у проміжок $${pravoruch ? '[0; +\\infty)' : '(-\\infty; 0]'}$, тож функція там ${zrostaie ? 'зростає' : 'спадає'}: $${a < 0 ? `(${a})` : a}^{2} = ${a * a}$ і $${b < 0 ? `(${b})` : b}^{2} = ${b * b}$.`;
  } else {
    const a = r.chyslo(0, 4);
    const b = r.chyslo(5, 9);
    zrostaie = true;
    pytannia = `Функція $y = \\sqrt{x}$ зростає чи спадає на відрізку $[${a * a}; ${b * b}]$?`;
    rozviazok = `$y = \\sqrt{x}$ зростає на всій області визначення $[0; +\\infty)$: більшому числу відповідає більший корінь, наприклад $\\sqrt{${a * a}} = ${a}$, а $\\sqrt{${b * b}} = ${b}$.`;
  }
  return {
    pytannia,
    vidpovid: zrostaie ? 'зростає' : 'спадає',
    varianty: ['зростає', 'спадає'],
    pidkazka: 'Візьми два значення x і порівняй значення функції: більшому x — більше чи менше y?',
    rozviazok,
  };
}

function porivniaty(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['liniina', 'liniina', 'abstraktna', 'hiperbola', 'parabola'] as const);
  let [a, b] = r.rizni(2, -9, 9);
  let umova: string;
  let zrostaie: boolean;
  let chomu: string;
  if (vyd === 'liniina') {
    const k = r.krim(-6, 6, [0]);
    const l = r.krim(-9, 9, [0]);
    zrostaie = k > 0;
    umova = `якщо $f(x) = ${tex([l, k])}$`;
    chomu = `$k = ${tz(k)}$, тож функція ${zrostaie ? 'зростає' : 'спадає'}.`;
  } else if (vyd === 'abstraktna') {
    zrostaie = r.shans();
    umova = `якщо функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на всій числовій прямій`;
    chomu = `Функція ${zrostaie ? 'зростає' : 'спадає'}.`;
  } else if (vyd === 'hiperbola') {
    const k = r.krim(-12, 12, [0, 1, -1]);
    [a, b] = r.rizni(2, 1, 12);
    zrostaie = k < 0;
    umova = `якщо $f(x) = ${k < 0 ? '-' : ''}\\frac{${Math.abs(k)}}{x}$`;
    chomu = `$k = ${tz(k)}$, тож на $(0; +\\infty)$ функція ${zrostaie ? 'зростає' : 'спадає'}, а обидва числа додатні.`;
  } else {
    [a, b] = r.rizni(2, -9, -1);
    zrostaie = false;
    umova = 'якщо $f(x) = x^{2}$';
    chomu = 'На $(-\\infty; 0]$ функція $y = x^{2}$ спадає, а обидва числа від’ємні.';
  }
  // Зростає: знак між f(a) і f(b) той самий, що між a і b; спадає — протилежний.
  const znak = (a < b) === zrostaie ? '<' : '>';
  return {
    pytannia: `Не обчислюючи, порівняй $f(${tz(a)})$ і $f(${tz(b)})$, ${umova}. Який знак між ними?`,
    vidpovid: znak,
    varianty: ['<', '=', '>'],
    pidkazka: 'Зростає чи спадає функція? Порівняй спершу самі числа.',
    rozviazok: `${chomu} $${tz(a)} ${a < b ? '<' : '>'} ${tz(b)}$, тож $f(${tz(a)}) ${znak} f(${tz(b)})$.`,
  };
}

function promizhokRuhu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vuzly = lamanaRuhu(r);
    const dilianky = vuzly.slice(1).map(([x, y], i) => ({ a: vuzly[i][0], b: x, ya: vuzly[i][1], yb: y, vhoru: y > vuzly[i][1] }));
    const zrostaie = r.shans();
    const potribni = dilianky.filter((d) => d.vhoru === zrostaie);
    const prav = r.vybir(potribni);
    const pravylna = vidrizok(prav.a, prav.b);
    // Хибний варіант не може лежати всередині потрібної ділянки — інакше він теж правильний.
    const pidkhodyt = (a: number, b: number) => potribni.some((d) => d.a <= a && b <= d.b);
    const [x1, x2] = [vuzly[0][0], vuzly[vuzly.length - 1][0]];
    const kandydaty: [number, number][] = [
      ...dilianky.filter((d) => d.vhoru !== zrostaie).map((d): [number, number] => [d.a, d.b]),
      [Math.min(prav.ya, prav.yb), Math.max(prav.ya, prav.yb)],
      [x1, x2],
      ...dilianky.slice(1).map((d, i): [number, number] => [dilianky[i].a, d.b]),
      [prav.a - 1, prav.b],
      [prav.a, prav.b + 1],
    ];
    const khybni = kandydaty.filter(([a, b]) => a < b && a >= x1 && b <= x2 && !pidkhodyt(a, b)).map(([a, b]) => vidrizok(a, b));
    if (new Set(khybni.filter((k) => k !== pravylna)).size < 3) continue;
    const slovo = zrostaie ? 'зростає' : 'спадає';
    return {
      malunok: malunok(vuzly),
      pytannia: `На малюнку — графік функції $y = f(x)$. На якому з проміжків функція ${slovo}?`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, khybni),
      pidkazka: `Читай графік зліва направо: де він іде ${zrostaie ? 'вгору' : 'вниз'}? Проміжок — це значення x, а не y.`,
      rozviazok: `Графік іде ${zrostaie ? 'вгору' : 'вниз'}, коли $x$ змінюється від $${tz(prav.a)}$ до $${tz(prav.b)}$, тож функція ${slovo} на ${pravylna}.`,
    };
  }
}

function naiZnachennia(r: Vypadok): TrenZavdannia {
  const vuzly = r.shans() ? lamanaRuhu(r) : lamanaZnaku(r);
  const naibilshe = r.shans();
  const y = naibilshe ? Math.max(...vuzly.map((p) => p[1])) : Math.min(...vuzly.map((p) => p[1]));
  const x = vuzly.find((p) => p[1] === y)![0];
  return {
    malunok: malunok(vuzly),
    pytannia: `На малюнку — графік функції $y = f(x)$. Знайди ${naibilshe ? 'найбільше' : 'найменше'} значення функції.`,
    vidpovid: ch(y),
    pidkazka: `Знайди ${naibilshe ? 'найвищу' : 'найнижчу'} точку графіка і подивись на її ординату.`,
    rozviazok: `${naibilshe ? 'Найвища' : 'Найнижча'} точка графіка — $(${tz(x)}; ${tz(y)})$, тож ${naibilshe ? 'найбільше' : 'найменше'} значення функції $${tz(y)}$.`,
  };
}

export default {
  rivni: ['нулі й перетин з осями', 'знакосталість', 'зростання і спадання'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([nulLiniinoi, nuliKvadratnoi, skilkyNuliv, peretynY, nuliZMalunka, f0ZMalunka])(r);
    if (riven === 2) return r.vybir([znakLiniinoi, znakLiniinoi, naimensheTsile, naimensheTsile, tsiliZnaku])(r);
    return r.vybir([zrostaieChySpadaie, porivniaty, promizhokRuhu, promizhokRuhu, naiZnachennia])(r);
  },
} satisfies Henerator;
