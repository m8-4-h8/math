// Монотонність і неперервність функції (Істер, алгебра 10, § 2): порівняння значень монотонної функції, найбільше й
// найменше значення на відрізку, f(u) = f(b) і f(u) > f(b), різниця f(x₂) − f(x₁), рівняння з монотонною функцією
// (корінь підбираємо), точки розриву за графіком і за формулами, параметр, за якого шматки сходяться, нулі неперервної
// функції за зміною знака.
import { ch, skilky, uv, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tekst, tex, tz, vd } from '../alhebra.ts';
import { tekstPromizku } from '../promizhky.ts';
import { hrafikKuskiv, type Kusok } from '../kusky.ts';
import { tablychka } from '../malunky.ts';
import { hrafikSvg } from '../sitka.ts';

const plius = (b: number) => (b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
const perelik = (s: string[]) => (s.length > 1 ? `${s.slice(0, -1).join(', ')} і ${s[s.length - 1]}` : s[0]);
/** «3 · (−2) + 5» для kx + b у TeX. */
const krokLin = (k: number, x: number, b: number) => `${k === 1 ? vd(x) : k === -1 ? `-${vd(x)}` : `${k} \\cdot ${vd(x)}`}${plius(b)}`;
const promin = (vpravo: boolean, z: number, vkl: boolean) =>
  tekstPromizku(vpravo ? { vid: z, do_: null, vidVkl: vkl, doVkl: false } : { vid: null, do_: z, vidVkl: false, doVkl: vkl });
const naTex = (s: string) => s.replace(/−/g, '-').replace(/∞/g, '\\infty');

// ——— Порівняння значень ———

function porivnianniaZnachen(r: Vypadok): TrenZavdannia {
  const zrostaie = r.shans();
  const [a, b] = r.rizni(2, -9, 9);
  const bilshe = zrostaie === a > b;
  return {
    pytannia: `Функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на всій числовій прямій. Порівняй значення.`,
    vyraz: `$f(${tz(a)})$ □ $f(${tz(b)})$`,
    vidpovid: bilshe ? '>' : '<',
    varianty: ['>', '<', '='],
    pidkazka: `Яке з чисел ${ch(a)} і ${ch(b)} більше? Для ${zrostaie ? 'зростаючої' : 'спадної'} функції більшому числу відповідає ${zrostaie ? 'більше' : 'менше'} значення.`,
    rozviazok: `$${tz(a)} ${a > b ? '>' : '<'} ${tz(b)}$, а функція ${zrostaie ? 'зростає, тож знак між значеннями такий самий' : 'спадає, тож знак між значеннями протилежний'}: $f(${tz(a)}) ${bilshe ? '>' : '<'} f(${tz(b)})$.`,
  };
}

function naibilsheLiniinoi(r: Vypadok): TrenZavdannia {
  const k = r.krim(-6, 6, [0]);
  const b = r.krim(-9, 9, [0]);
  const p = r.chyslo(-5, 2);
  const q = p + r.chyslo(2, 6);
  const naibilshe = r.shans();
  const x = naibilshe === k > 0 ? q : p;
  const f = r.shans() && k < 0 ? `${b} - ${k === -1 ? '' : -k}x`.replace(/^-/, '-') : tex([b, k]);
  return {
    pytannia: `Знайди ${naibilshe ? 'найбільше' : 'найменше'} значення функції $y = ${f}$ на відрізку $[${tz(p)}; ${tz(q)}]$.`,
    vidpovid: ch(k * x + b),
    nevidome: '$y$',
    pidkazka: 'Функція зростає чи спадає? На якому кінці відрізка шукане значення?',
    rozviazok: `$k = ${tz(k)}$, тож функція ${k > 0 ? 'зростає' : 'спадає'}: ${naibilshe ? 'найбільше' : 'найменше'} значення — на ${x === p ? 'лівому' : 'правому'} кінці, при $x = ${tz(x)}$. Маємо $${krokLin(k, x, b)} = ${tz(k * x + b)}$.`,
  };
}

// ——— Графіки ———

const viknoDlia = (tochky: [number, number][]) => ({
  xMin: Math.min(-1, Math.min(...tochky.map((p) => p[0])) - 1),
  xMax: Math.max(1, Math.max(...tochky.map((p) => p[0])) + 1),
  yMin: Math.min(-1, Math.min(...tochky.map((p) => p[1])) - 1),
  yMax: Math.max(1, Math.max(...tochky.map((p) => p[1])) + 1),
});

/** Ламана з 2–5 ділянок, що по черзі йдуть угору і вниз: скільки проміжків зростання чи спадання. */
function skilkyPromizhkiv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(2, 5);
    let x = r.chyslo(-6, -3);
    let y = r.chyslo(-3, 4);
    const vuzly: [number, number][] = [[x, y]];
    let vhoru = r.shans();
    const pershaVhoru = vhoru;
    for (let i = 0; i < n; i++) {
      x += r.chyslo(1, n > 3 ? 2 : 4);
      y += r.chyslo(1, 5) * (vhoru ? 1 : -1);
      vuzly.push([x, y]);
      vhoru = !vhoru;
    }
    if (x < 2 || x > 6 || vuzly.some((p) => p[1] < -4 || p[1] > 5)) continue;
    const zrostannia = r.shans();
    const dilianky = vuzly.slice(1).map((p, i) => ({ a: vuzly[i][0], b: p[0], vhoru: i % 2 === 0 ? pershaVhoru : !pershaVhoru }));
    const potribni = dilianky.filter((d) => d.vhoru === zrostannia).map((d) => `$[${tz(d.a)}; ${tz(d.b)}]$`);
    return {
      malunok: hrafikSvg(viknoDlia(vuzly), [{ vuzly, kintsi: true }], 'Графік функції y = f(x) на відрізку'),
      pytannia: `На малюнку — графік функції на відрізку $[${tz(vuzly[0][0])}; ${tz(x)}]$. Скільки в неї проміжків ${zrostannia ? 'зростання' : 'спадання'}?`,
      vidpovid: potribni.length,
      pidkazka: `Веди пальцем по графіку зліва направо. Скільки разів він іде ${zrostannia ? 'вгору' : 'вниз'}?`,
      rozviazok: `Графік іде ${zrostannia ? 'вгору' : 'вниз'} на ${potribni.length > 1 ? 'проміжках' : 'проміжку'} ${perelik(potribni)}. Відповідь: ${potribni.length}.`,
    };
  }
}

/** Графік з 3–4 шматків: на частині меж шматки сходяться, на решті — стрибок. */
function skilkyRozryviv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(3, 4);
    const xs = [r.chyslo(-6, -4)];
    for (let i = 0; i < n; i++) xs.push(xs[i] + r.chyslo(2, 3));
    if (xs[n] > 6) continue;
    const kusky: Kusok[] = [];
    const rozryvy: string[] = [];
    const skhodiatsia: string[] = [];
    const tochky: [number, number][] = [];
    let y = r.chyslo(-2, 4);
    let vidVkl = true;
    let pohano = false;
    for (let i = 0; i < n; i++) {
      const y0 = y;
      const y1 = r.chyslo(-3, 5);
      const [a, b] = [xs[i], xs[i + 1]];
      const kinets = i === n - 1;
      const strybok = !kinets && r.shans(0.55);
      const livyiVkl = r.shans();
      kusky.push({ f: (x) => y0 + ((y1 - y0) * (x - a)) / (b - a), vid: a, do_: b, vidVkl, doVkl: kinets || !strybok || livyiVkl });
      tochky.push([a, y0], [b, y1]);
      if (kinets) break;
      if (strybok) {
        const d = r.vybir([-4, -3, -2, 2, 3, 4]);
        y = y1 + d;
        if (y < -3 || y > 5) pohano = true;
        vidVkl = !livyiVkl;
        rozryvy.push(`$x = ${tz(b)}$`);
      } else {
        y = y1;
        vidVkl = true;
        skhodiatsia.push(`$x = ${tz(b)}$`);
      }
    }
    if (pohano) continue;
    return {
      malunok: hrafikKuskiv(viknoDlia(tochky), { kusky, opys: 'Графік функції y = f(x), складений з кількох відрізків' }),
      pytannia: 'Скільки точок розриву має функція, графік якої на малюнку?',
      vidpovid: rozryvy.length,
      pidkazka: 'Уяви, що ведеш графік олівцем. Скільки разів доведеться його відірвати?',
      rozviazok: rozryvy.length
        ? `Олівець відриваємо при ${perelik(rozryvy)}${skhodiatsia.length ? `, а при ${perelik(skhodiatsia)} шматки сходяться` : ''}. Точок розриву: ${rozryvy.length}.`
        : `При ${perelik(skhodiatsia)} шматки сходяться, тож графік можна провести, не відриваючи олівця. Точок розриву: 0.`,
    };
  }
}

// ——— f(u) = f(b), f(u) > f(b) ———

/** kx + b зі значенням c у цілій точці x0. */
function liniinyi(r: Vypadok) {
  const k = r.vybir([-4, -3, -2, 2, 3, 4, 5]);
  const x0 = r.krim(-6, 8, [0]);
  const b = r.krim(-9, 9, [0]);
  return { k, x0, b, c: k * x0 + b };
}

function rivniZnachennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { k, x0, b, c } = liniinyi(r);
    if (Math.abs(c) > 25 || c === x0) continue;
    const zrostaie = r.shans();
    return {
      pytannia: `Функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на всій числовій прямій. За якого $x$ виконується рівність?`,
      vyraz: `$f(${tex([b, k])}) = f(${tz(c)})$`,
      vidpovid: ch(x0),
      nevidome: '$x$',
      pidkazka: 'Монотонна функція набуває кожного значення лише раз. Що можна сказати про вирази в дужках?',
      rozviazok: `Монотонна функція не має однакових значень у різних точках, тож $${tex([b, k])} = ${tz(c)}$. Звідси $${tex([0, k])} = ${tz(c - b)}$ і $x = ${tz(x0)}$.`,
    };
  }
}

function nerivnistF(r: Vypadok): TrenZavdannia {
  const zrostaie = r.shans();
  const b = r.krim(-9, 9, [0]);
  const bilshe = r.shans();
  const vkl = r.shans(0.4);
  const vpravo = zrostaie === bilshe;
  const znak = bilshe ? (vkl ? '\\ge' : '>') : vkl ? '\\le' : '<';
  const znakX = vpravo ? (vkl ? '\\ge' : '>') : vkl ? '\\le' : '<';
  const pravylna = promin(vpravo, b, vkl);
  return {
    pytannia: `Функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на всій числовій прямій. Розв'яжи нерівність $f(x) ${znak} f(${tz(b)})$.`,
    vidpovid: pravylna,
    varianty: r.peremishaty([promin(true, b, true), promin(true, b, false), promin(false, b, true), promin(false, b, false)]),
    pidkazka: `${zrostaie ? 'Зростаюча функція зберігає' : 'Спадна функція змінює на протилежний'} знак нерівності між аргументами.`,
    rozviazok: `Функція ${zrostaie ? 'зростає, тож знак нерівності між аргументами такий самий' : 'спадає, тож знак нерівності між аргументами протилежний'}: $x ${znakX} ${tz(b)}$, тобто $${naTex(pravylna)}$.`,
  };
}

function nerivnistLiniina(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { k, x0, b, c } = liniinyi(r);
    if (Math.abs(c) > 25) continue;
    const zrostaie = r.shans(0.4);
    const bilshe = r.shans();
    const vkl = r.shans(0.4);
    const mizhBilshe = zrostaie === bilshe;
    const vpravo = mizhBilshe === k > 0;
    const zn = (b1: boolean) => (b1 ? (vkl ? '\\ge' : '>') : vkl ? '\\le' : '<');
    const pravylna = promin(vpravo, x0, vkl);
    return {
      pytannia: `Функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на всій числовій прямій. Розв'яжи нерівність $f(${tex([b, k])}) ${zn(bilshe)} f(${tz(c)})$.`,
      vidpovid: pravylna,
      varianty: r.peremishaty([promin(true, x0, true), promin(true, x0, false), promin(false, x0, true), promin(false, x0, false)]),
      pidkazka: `Спершу порівняй вирази в дужках: функція ${zrostaie ? 'зростає, знак той самий' : 'спадає, знак протилежний'}. Потім розв'яжи лінійну нерівність.`,
      rozviazok: `Функція ${zrostaie ? 'зростає, тож знак зберігаємо' : 'спадає, тож знак змінюємо на протилежний'}: $${tex([b, k])} ${zn(mizhBilshe)} ${tz(c)}$. Звідси $${tex([0, k])} ${zn(mizhBilshe)} ${tz(c - b)}$${
        k < 0 ? `, ділимо на від'ємне число $${tz(k)}$ і ще раз змінюємо знак` : ''
      }: $x ${zn(vpravo)} ${tz(x0)}$, тобто $${naTex(pravylna)}$.`,
    };
  }
}

// ——— Різниця f(x₂) − f(x₁) ———

function riznytsia(r: Vypadok): TrenZavdannia {
  if (r.shans(0.5)) {
    const k = r.krim(-9, 9, [0, 1, -1]);
    const b = r.krim(-9, 9, [0, k]);
    return {
      pytannia: `$f(x) = ${tex([b, k])}$. Різницю значень розклали на множники. Яке число стоїть у віконці?`,
      vyraz: '$f(x_2) - f(x_1) = \\square \\cdot (x_2 - x_1)$',
      vidpovid: ch(k),
      nevidome: '',
      pidkazka: `Запиши ${tekst([b, k], 'x₂').replace(/\s/g, ' ')} і відніми від нього ${tekst([b, k], 'x₁')}. Що станеться з числами ${ch(b)}?`,
      rozviazok: `Числа ${ch(b)} взаємно знищуються, лишається різниця двох добутків зі спільним множником ${ch(k)}. Якщо $x_2 > x_1$, то ця різниця ${k > 0 ? 'додатна: функція зростає' : "від'ємна: функція спадає"}.`,
    };
  }
  const p = r.krim(-9, 9, [0, 1, -1]);
  const q = r.krim(-9, 9, [0, p]);
  const l = r.shans() ? q : 0;
  return {
    pytannia: `$f(x) = ${tex([l, p, 1])}$. Різницю значень розклали на множники. Яке число стоїть у віконці?`,
    vyraz: '$f(x_2) - f(x_1) = (x_2 - x_1)(x_2 + x_1 + \\square)$',
    vidpovid: ch(p),
    nevidome: '',
    pidkazka: `Різниця квадратів дає добуток суми й різниці. А що спільного ${uv(Math.abs(p))} ${ch(p)}x₂ і ${ch(p)}x₁?`,
    rozviazok: `Різниця квадратів — це різниця $x_2 - x_1$, помножена на суму $x_2 + x_1$. А ${ch(p)}x₂ і ${ch(p)}x₁ дають ту саму різницю, помножену на ${ch(p)}. Виносимо спільну дужку, і в другій дужці лишається $x_2 + x_1${plius(p)}$.`,
  };
}

// ——— Точка розриву й параметр ———

/** Три формули; на одній межі вони сходяться, на другій — ні. */
function tochkaRozryvu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m1 = r.chyslo(-4, 1);
    const m2 = m1 + r.chyslo(2, 5);
    const k = [r.krim(-4, 4, [0]), r.krim(-4, 4, [0]), r.krim(-4, 4, [0])];
    if (k[0] === k[1] || k[1] === k[2]) continue;
    const b0 = r.chyslo(-9, 9);
    const rozryvPershyi = r.shans();
    const st = r.vybir([-5, -4, -3, -2, 2, 3, 4, 5]);
    const l1 = k[0] * m1 + b0;
    const b1 = l1 + (rozryvPershyi ? st : 0) - k[1] * m1;
    const l2 = k[1] * m2 + b1;
    const b2 = l2 + (rozryvPershyi ? 0 : st) - k[2] * m2;
    if (Math.abs(b1) > 15 || Math.abs(b2) > 20) continue;
    const m = rozryvPershyi ? m1 : m2;
    const [i, j] = rozryvPershyi ? [0, 1] : [1, 2];
    const b = [b0, b1, b2];
    const inshe = rozryvPershyi ? m2 : m1;
    const [p, q] = rozryvPershyi ? [1, 2] : [0, 1];
    return {
      // У тексті умови, а не в полі vyraz: там шрифт великий, і рядок «−4x − 13, −3 < x ≤ −1» ширший за телефон.
      pytannia: `Функцію задано трьома формулами: $f(x) = \\begin{cases} ${tex([b0, k[0]])}, & x \\le ${tz(m1)} \\\\ ${tex([b1, k[1]])}, & ${tz(m1)} < x \\le ${tz(m2)} \\\\ ${tex([b2, k[2]])}, & x > ${tz(m2)} \\end{cases}$ За якого $x$ вона має розрив?`,
      vidpovid: ch(m),
      nevidome: '$x$',
      pidkazka: `Перевір обидві межі: підстав ${ch(m1)} у першу й другу формули, а ${ch(m2)} — у другу й третю.`,
      rozviazok: `При $x = ${tz(m)}$ формули дають різні числа: $${krokLin(k[i], m, b[i])} = ${tz(k[i] * m + b[i])}$ і $${krokLin(k[j], m, b[j])} = ${tz(k[j] * m + b[j])}$. А при $x = ${tz(inshe)}$ — однакові: $${krokLin(k[p], inshe, b[p])} = ${tz(k[p] * inshe + b[p])}$ і $${krokLin(k[q], inshe, b[q])} = ${tz(k[q] * inshe + b[q])}$. Розрив при $x = ${tz(m)}$.`,
    };
  }
}

const kuskyZapys = (persha: string, druha: string, m: number, mezhaLiva: boolean) =>
  `$f(x) = \\begin{cases} ${persha}, & x ${mezhaLiva ? '\\le' : '<'} ${tz(m)} \\\\ ${druha}, & x ${mezhaLiva ? '>' : '\\ge'} ${tz(m)} \\end{cases}$`;
const PYTANNIA_A = 'За якого значення $a$ функція неперервна на всій числовій прямій?';

function parametrVilnyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.krim(-4, 5, [0]);
    const [k1, k2] = [r.krim(-5, 5, [0]), r.krim(-5, 5, [0])];
    const b = r.chyslo(-9, 9);
    if (k1 === k2) continue;
    const v = k1 * m + b;
    const a = v - k2 * m;
    if (a === 0 || Math.abs(a) > 25 || a === m) continue;
    const zA = `${tex([0, k2])} + a`;
    const zvych = tex([b, k1]);
    const persha = r.shans();
    return {
      pytannia: PYTANNIA_A,
      vyraz: persha ? kuskyZapys(zvych, zA, m, r.shans()) : kuskyZapys(zA, zvych, m, r.shans()),
      vidpovid: ch(a),
      nevidome: '$a$',
      pidkazka: `Підстав x = ${ch(m)} в обидві формули. Результати мають збігатися.`,
      rozviazok: `При $x = ${tz(m)}$ одна формула дає $${krokLin(k1, m, b)} = ${tz(v)}$, а друга — $${tz(k2 * m)} + a$. Щоб шматки зійшлися, $${tz(k2 * m)} + a = ${tz(v)}$, тож $a = ${tz(a)}$.`,
    };
  }
}

/** a — біля x або біля x²: a · m + b = m² + c. */
function parametrMnozhnyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.krim(-4, 5, [0, 1, -1]);
    const a = r.krim(-6, 6, [0]);
    const b = r.krim(-9, 9, [0]);
    const c = a * m + b - m * m;
    if (Math.abs(c) > 20 || a === m) continue;
    const zA = `ax${plius(b)}`;
    const kv = tex([c, 0, 1]);
    const persha = r.shans();
    const v = m * m + c;
    return {
      pytannia: PYTANNIA_A,
      vyraz: persha ? kuskyZapys(kv, zA, m, r.shans()) : kuskyZapys(zA, kv, m, r.shans()),
      vidpovid: ch(a),
      nevidome: '$a$',
      pidkazka: `Підстав x = ${ch(m)} в обидві формули й прирівняй результати. Вийде лінійне рівняння відносно a.`,
      rozviazok: `При $x = ${tz(m)}$ формула з квадратом дає $${vd(m)}^{2}${plius(c)} = ${tz(v)}$, а формула з $a$ — $${tex([0, m], 'a')}${plius(b)}$. Прирівнюємо: $${tex([b, m], 'a')} = ${tz(v)}$, тож $${tex([0, m], 'a')} = ${tz(v - b)}$ і $a = ${tz(a)}$.`,
    };
  }
}

// ——— Рівняння з монотонною функцією ———

function rivnianniaMonotonne(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['kub', 'kub', 'piatyi', 'korin', 'korinZsuv', 'zustrichni', 'zustrichniKorin'] as const);
  const suma = 'Ліва частина — сума зростаючих функцій, тож зростає, і корінь не більше ніж один.';
  const nazustrich = 'Ліва частина зростає, а права спадає, тож спільне значення вони мають не більше одного разу.';
  let livaP: string, pravaP: string, x: number, perevirka: string, chomu: string;
  if (vyd === 'kub') {
    x = r.krim(-3, 5, [0]);
    const k = r.chyslo(1, 9);
    livaP = tex([0, k, 0, 1]);
    pravaP = tz(x ** 3 + k * x);
    perevirka = `$${vd(x)}^{3} + ${k === 1 ? vd(x) : `${k} \\cdot ${vd(x)}`} = ${tz(x ** 3)}${plius(k * x)} = ${pravaP}$`;
    chomu = suma;
  } else if (vyd === 'piatyi') {
    x = r.vybir([1, 2, 2, -1, -2, 3]);
    const k = r.chyslo(1, 9);
    livaP = tex([0, k, 0, 0, 0, 1]);
    pravaP = tz(x ** 5 + k * x);
    perevirka = `$${vd(x)}^{5} + ${k === 1 ? vd(x) : `${k} \\cdot ${vd(x)}`} = ${tz(x ** 5)}${plius(k * x)} = ${pravaP}$`;
    chomu = suma;
  } else if (vyd === 'korin') {
    const n = r.chyslo(1, 7);
    x = n * n;
    const k = r.chyslo(1, 3);
    livaP = `${tex([0, k])} + \\sqrt{x}`;
    pravaP = `${k * x + n}`;
    perevirka = `$${k === 1 ? x : `${k} \\cdot ${x}`} + \\sqrt{${x}} = ${k * x} + ${n} = ${pravaP}$`;
    chomu = suma;
  } else if (vyd === 'korinZsuv') {
    const n = r.chyslo(1, 7);
    const m = r.krim(-6, 9, [0]);
    x = n * n - m;
    livaP = `\\sqrt{${tex([m, 1])}} + x`;
    pravaP = tz(n + x);
    perevirka = `$\\sqrt{${tz(x)}${plius(m)}} + ${vd(x)} = ${n}${plius(x)} = ${pravaP}$`.replace(' + 0', '');
    chomu = suma;
  } else if (vyd === 'zustrichni') {
    x = r.krim(-2, 4, [0]);
    const k = r.chyslo(1, 9);
    livaP = 'x^{3}';
    const c = x ** 3 + k * x;
    pravaP = `${tz(c)} - ${k === 1 ? '' : k}x`;
    perevirka = `$${vd(x)}^{3} = ${tz(x ** 3)}$ і $${tz(c)} - ${k === 1 ? vd(x) : `${k} \\cdot ${vd(x)}`} = ${tz(x ** 3)}$`;
    chomu = nazustrich;
  } else {
    const n = r.chyslo(1, 7);
    x = n * n;
    livaP = '\\sqrt{x}';
    const c = x + n;
    pravaP = `${c} - x`;
    perevirka = `$\\sqrt{${x}} = ${n}$ і $${c} - ${x} = ${n}$`;
    chomu = nazustrich;
  }
  return {
    pytannia: "Розв'яжи рівняння: доведи, що корінь єдиний, і підбери його.",
    vyraz: `$${livaP} = ${pravaP}$`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: vyd.startsWith('korin') || vyd === 'zustrichniKorin' ? 'Підставляй числа, з яких корінь добувається: 0, 1, 4, 9…, і стеж, чи сума замала чи завелика.' : 'Підставляй цілі числа: якщо результат замалий, бери більше x, завеликий — менше.',
    rozviazok: `${chomu} Підбираємо $x = ${tz(x)}$. Перевірка: ${perevirka} ✓ Інших коренів немає.`,
  };
}

/** Найбільше / найменше значення монотонної суми на відрізку. */
function naibilsheSumy(r: Vypadok): TrenZavdannia {
  const naibilshe = r.shans();
  const vyd = r.vybir(['kub', 'korin', 'obernena'] as const);
  const n = naibilshe ? 'найбільше' : 'найменше';
  if (vyd === 'kub') {
    const k = r.chyslo(1, 9);
    const z = r.shans() ? 1 : -1;
    const p = r.chyslo(-3, 1);
    const q = p + r.chyslo(2, 4);
    const f = (x: number) => z * (x ** 3 + k * x);
    const x = naibilshe === z > 0 ? q : p;
    if (x === 0) return naibilsheSumy(r);
    const zapys = z > 0 ? tex([0, k, 0, 1]) : tex([0, -k, 0, -1]);
    return {
      pytannia: `Знайди ${n} значення функції $y = ${zapys}$ на відрізку $[${tz(p)}; ${tz(q)}]$.`,
      vidpovid: ch(f(x)),
      nevidome: '$y$',
      pidkazka: 'Функція — сума двох монотонних. Вона зростає чи спадає? На якому кінці відрізка шукане значення?',
      rozviazok: `Обидва доданки ${z > 0 ? 'зростають, тож і функція зростає' : 'спадають, тож і функція спадає'}: ${n} значення — при $x = ${tz(x)}$. Маємо $${z > 0 ? '' : '-'}${vd(x)}^{3} ${z > 0 ? '+' : '-'} ${k === 1 ? vd(x) : `${k} \\cdot ${vd(x)}`} = ${tz(f(x))}$.`,
    };
  }
  if (vyd === 'korin') {
    const a = r.chyslo(0, 3);
    const b = a + r.chyslo(1, 4);
    const k = r.chyslo(1, 5);
    const x = naibilshe ? b * b : a * a;
    const y = k * x + (naibilshe ? b : a);
    return {
      pytannia: `Знайди ${n} значення функції $y = ${tex([0, k])} + \\sqrt{x}$ на відрізку $[${a * a}; ${b * b}]$.`,
      vidpovid: y,
      nevidome: '$y$',
      pidkazka: 'Обидва доданки зростають. На якому кінці відрізка шукане значення?',
      rozviazok: `Обидва доданки зростають, тож і функція зростає: ${n} значення — при $x = ${x}$. Маємо $${k === 1 ? x : `${k} \\cdot ${x}`} + \\sqrt{${x}} = ${y}$.`,
    };
  }
  // y = k/x − x (або + c) на додатному відрізку: спадає.
  const k = r.vybir([6, 8, 12, 18, 20, 24, 30, 36]);
  const dilnyky = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12].filter((d) => k % d === 0);
  const [p, q] = r.rizni(2, 0, dilnyky.length - 1).sort((a, b) => a - b).map((i) => dilnyky[i]);
  const x = naibilshe ? p : q;
  return {
    pytannia: `Знайди ${n} значення функції $y = \\frac{${k}}{x} - x$ на відрізку $[${p}; ${q}]$.`,
    vidpovid: ch(k / x - x),
    nevidome: '$y$',
    pidkazka: `На додатних числах ${k}/x спадає. А що робить доданок −x?`,
    rozviazok: `На цьому відрізку обидва доданки спадають, тож і функція спадає: ${n} значення — при $x = ${x}$. Маємо $\\frac{${k}}{${x}} - ${x} = ${k / x} - ${x} = ${tz(k / x - x)}$.`,
  };
}

// ——— Нулі неперервної функції ———

function naimensheNuliv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(4, 6);
    const xs = [r.chyslo(-6, -1)];
    for (let i = 1; i < n; i++) xs.push(xs[i - 1] + r.chyslo(1, 3));
    const ys = xs.map(() => r.krim(-9, 9, [0]));
    const zminy = xs.slice(1).flatMap((x, i) => (ys[i] * ys[i + 1] < 0 ? [`між $${tz(xs[i])}$ і $${tz(x)}$`] : []));
    if (!zminy.length || zminy.length > 4) continue;
    return {
      malunok: tablychka(xs, ys),
      pytannia: `Функція $f$ неперервна на відрізку $[${tz(xs[0])}; ${tz(xs[n - 1])}]$, у таблиці — кілька її значень. Яку найменшу кількість нулів вона може мати на цьому відрізку?`,
      vidpovid: zminy.length,
      nevidome: '',
      pidkazka: "Між сусідніми значеннями різних знаків неперервний графік мусить перетнути вісь x. Скільки таких пар у таблиці?",
      rozviazok: `Знак змінюється ${skilky(zminy.length, 'раз', 'рази', 'разів')}: ${zminy.join('; ')}. На кожному з цих проміжків є нуль, тож нулів щонайменше ${zminy.length}.`,
    };
  }
}

export default {
  rivni: ['порівнюємо значення, читаємо графік', 'рівність і нерівність f(x) з f(b), розрив, параметр', 'рівняння з одним коренем, нулі, складніші нерівності'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([porivnianniaZnachen, naibilsheLiniinoi, skilkyPromizhkiv, skilkyRozryviv])(r);
    if (riven === 2) return r.vybir([rivniZnachennia, nerivnistF, riznytsia, tochkaRozryvu, parametrVilnyi])(r);
    return r.vybir([rivnianniaMonotonne, rivnianniaMonotonne, nerivnistLiniina, parametrMnozhnyk, naibilsheSumy, naimensheNuliv])(r);
  },
} satisfies Henerator;
