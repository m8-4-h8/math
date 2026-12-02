// Квадратна нерівність (Істер, алгебра 9, § 12): чи є число розв'язком, вибір множини розв'язків (серед хибних —
// «між» замість «по краях», не ті дужки, «x > 3» з x² > 9), цілі розв'язки, гілки вниз, D = 0 і D < 0, схематичний
// графік; область визначення з коренем, час польоту м'яча, система з лінійною нерівністю.
import { ch, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz } from '../alhebra.ts';
import {
  liva,
  nalezhytMnozhyni,
  rozviazkyNerivnosti,
  tekstRozviazkiv,
  ZNAK_TEX,
  type ZnakNerivnosti,
} from '../kvadratni.ts';
import { tsiliVPromizku } from '../promizhky.ts';
import { skhemaParaboly } from '../skhema-paraboly.ts';

const ZNAKY: ZnakNerivnosti[] = ['>', '<', '>=', '<='];
const VSIA = tekstRozviazkiv({ vyd: 'promizok', p: { vid: null, do_: null, vidVkl: false, doVkl: false } });
const NEMAIE = "розв'язків немає";

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

interface Nerivnist {
  a: number;
  koreni: number[];
  znak: ZnakNerivnosti;
  /** Ліва частина для формули: «x^2 + 3x - 4». */
  f: string;
  /** Значення тричлена в точці. */
  znach: (x: number) => number;
}

/** a(x − x1)(x − x2) ∨ 0 з цілими різними коренями. */
function dvaKoreni(r: Vypadok, a: number, znak: ZnakNerivnosti, mezha = 7, minVidstan = 1): Nerivnist {
  for (;;) {
    const x1 = r.chyslo(-mezha, mezha);
    const x2 = r.chyslo(-mezha, mezha);
    if (x2 - x1 < minVidstan) continue;
    const [b, c] = [-a * (x1 + x2), a * x1 * x2];
    return { a, koreni: [x1, x2], znak, f: liva([[a, 2], [b, 1], [c, 0]]), znach: (x) => a * x * x + b * x + c };
  }
}

const zapys = (n: Nerivnist) => `${n.f} ${ZNAK_TEX[n.znak]} 0`;
const vidpovid = (n: Nerivnist) => tekstRozviazkiv(rozviazkyNerivnosti(n.a, n.koreni, n.znak));

/** Хибні множини для двох коренів: інші знаки нерівності й половинка «як у рівнянні». */
function khybniDvaKoreni(n: Nerivnist) {
  const [x1, x2] = n.koreni;
  const inshi = ZNAKY.map((z) => tekstRozviazkiv(rozviazkyNerivnosti(n.a, n.koreni, z)));
  const strohyi = n.znak.length === 1;
  return [...inshi, `${strohyi ? '(' : '['}${ch(x2)}; +∞)`, `(−∞; ${ch(x1)}${strohyi ? ')' : ']'}`];
}

/** Крок розв'язку: нулі, гілки, де брати проміжки. */
function kroky(n: Nerivnist) {
  const [x1, x2] = n.koreni;
  const nad = n.znak[0] === '>';
  const mizh = (n.a > 0) !== nad;
  return `Нулі тричлена: $${tz(x1)}$ і $${tz(x2)}$. Гілки ${n.a > 0 ? 'вгору' : 'вниз'}, ${nad ? 'над' : 'під'} віссю${n.znak.length === 2 ? ' або на ній' : ''} парабола ${mizh ? 'між нулями' : 'по краях'}: ${vidpovid(n)}.`;
}

// ——— Рівень 1: два корені, гілки вгору ———

function vybirMnozhyny(r: Vypadok, a = 1): TrenZavdannia {
  const n = dvaKoreni(r, a, r.vybir(ZNAKY));
  const pravylna = vidpovid(n);
  return {
    pytannia: `Розв'яжи нерівність $${zapys(n)}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybniDvaKoreni(n)),
    pidkazka: `Знайди нулі тричлена і подумай, де парабола ${n.znak[0] === '>' ? 'над' : 'під'} віссю x. Гілки ${a > 0 ? 'вгору' : 'вниз'}.`,
    rozviazok: kroky(n),
  };
}

function chyRozviazok(r: Vypadok): TrenZavdannia {
  const n = dvaKoreni(r, r.vybir([1, 1, -1]), r.vybir(ZNAKY), 6);
  const k = r.vybir([n.koreni[0], n.koreni[1], r.chyslo(-8, 8), r.chyslo(-8, 8)]);
  const v = n.znach(k);
  const tak = nalezhytMnozhyni(rozviazkyNerivnosti(n.a, n.koreni, n.znak), k);
  return {
    pytannia: `Чи є число $${tz(k)}$ розв'язком нерівності $${zapys(n)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Підстав ${ch(k)} замість x і подивись на знак.`,
    rozviazok: `При $x = ${tz(k)}$ ліва частина дорівнює $${tz(v)}$, а $${tz(v)} ${ZNAK_TEX[n.znak]} 0$ — ${tak ? 'правильно, тож так' : 'неправильно, тож ні'}.`,
  };
}

function tsiliRozviazky(r: Vypadok): TrenZavdannia {
  const a = r.vybir([1, 1, -1]);
  // Розв'язки між нулями: гілки вгору і «<, ≤» або гілки вниз і «>, ≥».
  const znak = r.vybir<ZnakNerivnosti>(a > 0 ? ['<', '<='] : ['>', '>=']);
  const n = dvaKoreni(r, a, znak, 7, 2);
  const m = rozviazkyNerivnosti(n.a, n.koreni, n.znak);
  const tsili = m.vyd === 'promizok' ? tsiliVPromizku(m.p) : [];
  return {
    pytannia: `Скільки цілих розв'язків має нерівність $${zapys(n)}$?`,
    vidpovid: tsili.length,
    pidkazka: `Знайди нулі тричлена. ${n.znak.length === 2 ? 'Нерівність нестрога — нулі входять.' : 'Нерівність строга — нулі не входять.'}`,
    rozviazok: `${kroky(n)} ${tsili.length === 1 ? `Ціле число тут одне — $${tz(tsili[0])}$.` : `Цілі числа тут — від $${tz(tsili[0])}$ до $${tz(tsili[tsili.length - 1])}$, їх ${tsili.length}.`}`,
  };
}

function zaSkhemoiu(r: Vypadok): TrenZavdannia {
  const a = r.vybir([1, -1]);
  const n = dvaKoreni(r, a, r.vybir(ZNAKY), 6);
  const pravylna = vidpovid(n);
  return {
    malunok: skhemaParaboly({ a, koreni: n.koreni }),
    pytannia: `На малюнку — схематичний графік функції $y = f(x)$, де $f(x) = ax^2 + bx + c$. Розв'яжи нерівність $f(x) ${ZNAK_TEX[n.znak]} 0$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybniDvaKoreni(n)),
    pidkazka: `${n.znak[0] === '>' ? 'Де графік над віссю x' : 'Де графік під віссю x'}${n.znak.length === 2 ? ' або на ній' : ''}?`,
    rozviazok: `Графік ${n.znak[0] === '>' ? 'над' : 'під'} віссю $x$${n.znak.length === 2 ? ' або на ній' : ''} при ${pravylna}.${n.znak.length === 2 ? ' Нулі входять: нерівність нестрога.' : ' Нулі не входять: нерівність строга.'}`,
  };
}

// ——— Рівень 2: гілки вниз, x² ∨ k², D = 0, D < 0 ———

function kvadratIChyslo(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(1, 9);
  const znak = r.vybir(ZNAKY);
  const m = rozviazkyNerivnosti(1, [-k, k], znak);
  const pravylna = tekstRozviazkiv(m);
  const strohyi = znak.length === 1;
  const [l, p] = strohyi ? ['(', ')'] : ['[', ']'];
  const khybni = [
    znak[0] === '>' ? `${l}${k}; +∞)` : `(−∞; ${k}${p}`,
    ...ZNAKY.map((z) => tekstRozviazkiv(rozviazkyNerivnosti(1, [-k, k], z))),
  ];
  return {
    pytannia: `Розв'яжи нерівність $x^2 ${ZNAK_TEX[znak]} ${k * k}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: `Не забудь про від'ємні x: (−${k})² теж дорівнює ${k * k}.`,
    rozviazok: `$x^2 - ${k * k} ${ZNAK_TEX[znak]} 0$, нулі $-${k}$ і $${k}$, гілки вгору: ${pravylna}. Наприклад, $x = ${-k - 1}$: $${(k + 1) ** 2} ${(k + 1) ** 2 > k * k ? '>' : '<'} ${k * k}$.`,
  };
}

function hilkyVnyz(r: Vypadok): TrenZavdannia {
  if (r.shans(0.55)) return vybirMnozhyny(r, -1);
  // Найменший натуральний / найбільший цілий розв'язок.
  const znak = r.vybir(ZNAKY);
  const n = dvaKoreni(r, -1, znak, 7, 2);
  const [x1, x2] = n.koreni;
  const m = rozviazkyNerivnosti(-1, n.koreni, znak);
  const strohyi = znak.length === 1;
  if (m.vyd === 'promizok') {
    const v = strohyi ? x2 - 1 : x2;
    return {
      pytannia: `Знайди найбільший цілий розв'язок нерівності $${zapys(n)}$.`,
      vidpovid: ch(v),
      pidkazka: 'Гілки вниз. Знайди нулі тричлена. Чи входять вони у відповідь?',
      rozviazok: `${kroky(n)} Найбільше ціле число тут — $${tz(v)}$.`,
    };
  }
  // По краях: найменший розв'язок, більший за правий нуль, — x2 або x2 + 1.
  const v = strohyi ? x2 + 1 : x2;
  return {
    pytannia: `Знайди найменший цілий розв'язок нерівності $${zapys(n)}$, більший за $${tz(x1)}$.`,
    vidpovid: ch(v),
    pidkazka: 'Гілки вниз. Знайди нулі тричлена. Між нулями парабола над віссю.',
    rozviazok: `${kroky(n)} Праворуч від $${tz(x1)}$ перший цілий розв'язок — $${tz(v)}$.`,
  };
}

function bezDvohKoreniv(r: Vypadok): TrenZavdannia {
  const a = r.vybir([1, -1]);
  const p = r.krim(-6, 6, [0]);
  const odyn = r.shans();
  const q = odyn ? 0 : r.chyslo(1, 9);
  // a((x − p)² + q) = a x² − 2ap x + a(p² + q).
  const [b, c] = [-2 * a * p, a * (p * p + q)];
  const f = liva([[a, 2], [b, 1], [c, 0]]);
  const znak = r.vybir(ZNAKY);
  const pravylna = tekstRozviazkiv(rozviazkyNerivnosti(a, odyn ? [p] : [], znak));
  const D = b * b - 4 * a * c;
  const tochka = `x = ${ch(p)}`;
  const kraiTochky = `(−∞; ${ch(p)}) ∪ (${ch(p)}; +∞)`;
  const nad = (a > 0) === (znak[0] === '>');
  return {
    pytannia: `Розв'яжи нерівність $${f} ${ZNAK_TEX[znak]} 0$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [VSIA, NEMAIE, tochka, kraiTochky]),
    pidkazka: 'Знайди дискримінант: скільки спільних точок має парабола з віссю x? Куди напрямлені гілки?',
    rozviazok: odyn
      ? `$D = ${D}$: парабола ${a > 0 ? 'над' : 'під'} віссю і лише дотикається до неї при $x = ${tz(p)}$, бо $${f} = ${a < 0 ? '-' : ''}(x ${p > 0 ? '-' : '+'} ${Math.abs(p)})^2$. ${nad ? (znak.length === 2 ? 'Підходить будь-яке $x$.' : `Підходять усі $x$, крім $${tz(p)}$.`) : znak.length === 2 ? `Підходить лише $x = ${tz(p)}$.` : `${a > 0 ? "Від'ємних" : 'Додатних'} значень тричлен не має.`} Відповідь: ${pravylna}.`
      : `$D = ${D} < 0$: нулів немає, гілки ${a > 0 ? 'вгору' : 'вниз'} — уся парабола ${a > 0 ? 'над' : 'під'} віссю. ${nad ? 'Нерівність справджується для будь-якого $x$.' : 'Таких $x$ немає.'} Відповідь: ${pravylna}.`,
  };
}

// ——— Рівень 3: застосування ———

function oblastVyznachennia(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    // y = √(−(x − x1)(x − x2)): між нулями, включно.
    const n = dvaKoreni(r, -1, '>=', 6, 2);
    const [x1, x2] = n.koreni;
    const k = x2 - x1 + 1;
    return {
      pytannia: `Скільки цілих чисел входить в область визначення функції $y = \\sqrt{${n.f}}$?`,
      vidpovid: k,
      pidkazka: "Під коренем невід'ємне число: розв'яжи нерівність … ≥ 0.",
      rozviazok: `Потрібно $${zapys(n)}$. ${kroky(n)} Цілі від $${tz(x1)}$ до $${tz(x2)}$ — їх ${k}.`,
    };
  }
  // y = √(…) або 1/√(…), гілки вгору, x1 ≤ 0 < x2: найменше натуральне.
  for (;;) {
    const drib = r.shans(0.4);
    const n = dvaKoreni(r, 1, drib ? '>' : '>=', 7, 2);
    const [x1, x2] = n.koreni;
    if (x1 > 0 || x2 < 2) continue;
    const v = drib ? x2 + 1 : x2;
    return {
      pytannia: `Знайди найменше натуральне число, яке входить в область визначення функції $y = ${drib ? `\\frac{1}{\\sqrt{${n.f}}}` : `\\sqrt{${n.f}}`}$.`,
      vidpovid: v,
      pidkazka: drib ? 'Корінь у знаменнику: вираз під ним має бути строго більшим за нуль.' : "Під коренем невід'ємне число.",
      rozviazok: `Потрібно $${zapys(n)}$${drib ? ' (корінь у знаменнику не може дорівнювати нулю)' : ''}. ${kroky(n)} Натуральні числа від $1$ до $${x2 - 1}$ лежать між нулями і не підходять${drib ? `, $${x2}$ — нуль, ділити на нуль не можна` : ''}. Найменше — $${v}$.`,
    };
  }
}

function miach(r: Vypadok): TrenZavdannia {
  const t1 = r.chyslo(1, 2);
  const t2 = r.chyslo(t1 + 1, 6 - t1);
  const v = 5 * (t1 + t2);
  const H = 5 * t1 * t2;
  return {
    pytannia: `М'яч підкинули вгору зі швидкістю ${v} м/с. Його висота через $t$ с дорівнює $h = ${v}t - 5t^2$ (у метрах). Скільки секунд м'яч був вище за ${H} м?`,
    vidpovid: t2 - t1,
    odynytsi: 'с',
    pidkazka: `Розв'яжи нерівність ${v}t − 5t² > ${H}: перенеси ${H} і поділи на −5.`,
    rozviazok: `$${v}t - 5t^2 > ${H}$, тож $5t^2 - ${v}t + ${H} < 0$, тобто $t^2 - ${t1 + t2}t + ${t1 * t2} < 0$. Нулі $${t1}$ і $${t2}$, гілки вгору — під віссю між нулями: $(${t1}; ${t2})$. М'яч вище за ${H} м ${t2 - t1} с.`,
  };
}

function systemaZLiniinoiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.vybir([1, -1]);
    const n = dvaKoreni(r, a, r.vybir<ZnakNerivnosti>(a > 0 ? ['<', '<='] : ['>', '>=']), 6, 3);
    const [x1, x2] = n.koreni;
    const m = r.chyslo(x1 + 1, x2 - 1);
    const bilshe = r.shans();
    const strohyiL = r.shans();
    const kv = rozviazkyNerivnosti(n.a, n.koreni, n.znak);
    if (kv.vyd !== 'promizok') continue;
    const tsili = tsiliVPromizku(kv.p).filter((x) => (bilshe ? (strohyiL ? x > m : x >= m) : strohyiL ? x < m : x <= m));
    if (!tsili.length) continue;
    const liniina = `x ${bilshe ? (strohyiL ? '>' : '\\ge') : strohyiL ? '<' : '\\le'} ${tz(m)}`;
    return {
      pytannia: `Скільки цілих розв'язків має система $\\begin{cases} ${zapys(n)} \\\\ ${liniina} \\end{cases}$?`,
      vidpovid: tsili.length,
      pidkazka: 'Розв\'яжи квадратну нерівність, потім візьми спільну частину з другою нерівністю.',
      rozviazok: `${kroky(n)} Разом з $${liniina}$ цілі розв'язки: $${tsili.map(tz).join(', ')}$ — ${skilky(tsili.length, 'число', 'числа', 'чисел')}.`,
    };
  }
}

export default {
  rivni: ['два нулі, гілки вгору', 'гілки вниз, D = 0, D < 0', 'область визначення, задачі, системи'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(rr: Vypadok) => vybirMnozhyny(rr), chyRozviazok, tsiliRozviazky, zaSkhemoiu])(r);
    if (riven === 2) return r.vybir([kvadratIChyslo, hilkyVnyz, hilkyVnyz, bezDvohKoreniv, bezDvohKoreniv])(r);
    return r.vybir([oblastVyznachennia, miach, systemaZLiniinoiu, tsiliRozviazky])(r);
  },
} satisfies Henerator;
