// Метод інтервалів (програма НУШ для 10 класу, додаткові теми; у підручнику Істера окремого параграфа немає): знак добутку на
// інтервалі, вибір множини розв'язків, цілі розв'язки, вісь зі знаками; дроби (нуль знаменника не входить), парний степінь
// (знак не змінюється, окрема точка), множник «a − x», множник без нулів; ненульова права частина, розкладання на множники,
// область визначення кореня, задачі про ліки, футболки й коробку.
import { ch, mnozh, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import {
  nuliVyrazu,
  osZnakiv,
  probni,
  rozviazkyIntervaliv,
  tekstChastyn,
  tsiliChastyn,
  zapysVyrazu,
  znachennia,
  znakyIntervaliv,
  type Mnozhnyk,
} from '../intervaly.ts';
import { ZNAK_TEX, type ZnakNerivnosti } from '../kvadratni.ts';
import { chysloP, tekstPromizku, type Promizhok } from '../promizhky.ts';

const ZNAKY: ZnakNerivnosti[] = ['>', '<', '>=', '<='];
const NESTROHI: ZnakNerivnosti[] = ['>=', '<='];
const BILSHE: ZnakNerivnosti[] = ['>', '>='];
const MENSHE: ZnakNerivnosti[] = ['<', '<='];

interface Nerivnist {
  ms: Mnozhnyk[];
  znak: ZnakNerivnosti;
}
const rozv = ({ ms, znak }: Nerivnist) => rozviazkyIntervaliv((x) => znachennia(ms, x), nuliVyrazu(ms), znak);
const zapys = ({ ms, znak }: Nerivnist) => `${zapysVyrazu(ms, true)} ${ZNAK_TEX[znak]} 0`;
const znakySlovom = (z: (1 | -1 | null)[]) => z.map((v) => (v === 1 ? 'плюс' : 'мінус')).join(', ');
const perelik = (xs: number[]) => xs.map((x) => `$${chysloP(x, true)}$`).join(xs.length > 2 ? ', ' : ' і ').replace(/, (?=[^,]*$)/, ' і ');

/** Різні цілі нулі за зростанням; між сусідніми є хоча б одне ціле число. */
function nuli(r: Vypadok, n: number, mezha = 8) {
  for (;;) {
    const xs = r.rizni(n, -mezha, mezha).sort((a, b) => a - b);
    if (xs.every((x, i) => i === 0 || x - xs[i - 1] >= 2)) return xs;
  }
}

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

/** Хибні множини: інший знак нерівності, нуль знаменника включено, парний степінь як непарний, загублена частина. */
function khybni(n: Nerivnist) {
  const inshi = ZNAKY.map((znak) => tekstChastyn(rozv({ ...n, znak })));
  const bezZnamennyka = n.ms.map((m) => ({ ...m, znam: false }));
  const bezStepenia = n.ms.map((m) => ({ ...m, stepin: 1 }));
  const chastyny = rozv(n);
  return [
    ...inshi,
    tekstChastyn(rozv({ ...n, ms: bezZnamennyka })),
    tekstChastyn(rozv({ ...n, ms: bezStepenia })),
    ...(chastyny.length > 1 ? [tekstChastyn(chastyny.slice(1)), tekstChastyn(chastyny.slice(0, 1))] : []),
  ];
}

/** Пояснення: нулі, знаки, що з парним степенем, відповідь. */
function kroky(n: Nerivnist) {
  const xs = nuliVyrazu(n.ms);
  const znam = nuliVyrazu(n.ms.filter((m) => m.znam));
  const chys = xs.filter((x) => !znam.includes(x));
  const parni = n.ms.filter((m) => (m.stepin ?? 1) % 2 === 0).map((m) => m.nul);
  const nuliSlovom = znam.length
    ? `${chys.length > 1 ? 'Нулі' : 'Нуль'} чисельника: ${perelik(chys)}. ${znam.length > 1 ? 'Нулі' : 'Нуль'} знаменника: ${perelik(znam)}, ${znam.length > 1 ? 'ці точки завжди порожні' : 'ця точка завжди порожня'}.`
    : `Нулі: ${perelik(xs)}.`;
  return [
    nuliSlovom,
    `Знаки зліва направо: ${znakySlovom(znakyIntervaliv((x) => znachennia(n.ms, x), xs))}.`,
    ...(parni.length ? [`У точці ${perelik(parni)} знак не змінюється, бо степінь парний.`] : []),
  ].join(' ');
}

/** Добуток значень множників при x: «6 \cdot 1 \cdot (-4) < 0» — рахувати його не треба, досить знака. */
function proba(ms: Mnozhnyk[], x: number) {
  const chysla = ms.map(({ nul, k = 1 }) => k * (x - nul));
  return `${chysla.map((v, i) => (i ? vd(v) : tz(v))).join(' \\cdot ')} ${znachennia(ms, x) > 0 ? '>' : '<'} 0`;
}

/** «від'ємних множників два». */
const VIDIEMNI = ["від'ємних множників немає", "від'ємний множник один", "від'ємних множників два", "від'ємних множників три"];

const PIDKAZKA = 'Познач нулі на осі й підстав по одному числу з кожного інтервалу.';

/** Вибір множини розв'язків з чотирьох. */
function vybirMnozhyny(r: Vypadok, n: Nerivnist, pidkazka = PIDKAZKA): TrenZavdannia {
  const pravylna = tekstChastyn(rozv(n));
  return {
    pytannia: `Розв'яжи нерівність $${zapys(n)}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni(n)),
    pidkazka,
    rozviazok: `${kroky(n)} Відповідь: ${pravylna}.`,
  };
}

// ——— Рівень 1: добуток множників ———

function znakNaIntervali(r: Vypadok): TrenZavdannia {
  const xs = nuli(r, r.vybir([2, 3, 3, 3]));
  const ms = xs.map((nul) => ({ nul }));
  const i = r.chyslo(0, xs.length);
  const p: Promizhok = { vid: i === 0 ? null : xs[i - 1], do_: i === xs.length ? null : xs[i], vidVkl: false, doVkl: false };
  const x = probni(xs)[i];
  const plius = znachennia(ms, x) > 0;
  return {
    pytannia: `Який знак має вираз $${zapysVyrazu(ms, true)}$ на інтервалі $${tekstPromizku(p, true)}$?`,
    vidpovid: plius ? 'плюс' : 'мінус',
    varianty: ['плюс', 'мінус'],
    pidkazka: 'Візьми будь-яке число з цього інтервалу і порахуй, скільки множників від\'ємні.',
    rozviazok: `Візьмімо $x = ${tz(x)}$ з цього інтервалу. Тоді $${proba(ms, x)}$, тож на всьому інтервалі ${plius ? 'плюс' : 'мінус'}.`,
  };
}

function tryMnozhnyky(r: Vypadok): TrenZavdannia {
  return vybirMnozhyny(r, { ms: r.peremishaty(nuli(r, 3).map((nul) => ({ nul }))), znak: r.vybir(ZNAKY) });
}

function tsilyiRozviazok(r: Vypadok): TrenZavdannia {
  const menshe = r.shans();
  const n: Nerivnist = { ms: r.peremishaty(nuli(r, 3).map((nul) => ({ nul }))), znak: r.vybir(menshe ? MENSHE : BILSHE) };
  const [a, , c] = nuliVyrazu(n.ms);
  const chastyny = rozv(n);
  const natur = menshe && c > 1 ? tsiliChastyn(chastyny, 1, c) : [];
  const kinets = `${kroky(n)} Розв'язки: ${tekstChastyn(chastyny)}.`;
  if (natur.length > 1 && natur.length < 9 && r.shans(0.6))
    return {
      pytannia: `Скільки натуральних розв'язків має нерівність $${zapys(n)}$?`,
      vidpovid: natur.length,
      pidkazka: `${PIDKAZKA} Натуральні числа починаються з 1.`,
      rozviazok: `${kinets} Натуральні серед них: ${natur.join(', ')}, усього ${natur.length}.`,
    };
  const v = menshe ? (n.znak === '<=' ? c : c - 1) : n.znak === '>=' ? a : a + 1;
  return {
    pytannia: `Знайди ${menshe ? 'найбільший' : 'найменший'} цілий розв'язок нерівності $${zapys(n)}$.`,
    vidpovid: ch(v),
    pidkazka: `${PIDKAZKA} Чи входять самі нулі у відповідь?`,
    rozviazok: `${kinets} ${menshe ? 'Найбільше' : 'Найменше'} ціле число тут $${tz(v)}$.`,
  };
}

/** Функція задана лише знаками на інтервалах; у точках поділу вона дорівнює нулю. */
function zaMaliunkom(r: Vypadok, cherhuiutsia: boolean): TrenZavdannia {
  for (;;) {
    const xs = nuli(r, cherhuiutsia ? r.vybir([2, 3]) : 3);
    const pershyi = r.vybir([1, -1] as const);
    const znaky = cherhuiutsia
      ? xs.concat(0).map((_, i) => (i % 2 ? -pershyi : pershyi) as 1 | -1)
      : xs.concat(0).map(() => r.vybir([1, -1] as const));
    const povtory = znaky.filter((z, i) => i > 0 && z === znaky[i - 1]).length;
    if (!cherhuiutsia && povtory !== 1) continue;
    const znak = r.vybir(ZNAKY);
    const f = (x: number) => (xs.includes(x) ? 0 : znaky[xs.filter((v) => v < x).length]);
    const chastyny = (z: ZnakNerivnosti) => rozviazkyIntervaliv(f, xs, z);
    const pravylna = tekstChastyn(chastyny(znak));
    const inshi = [...ZNAKY.map((z) => tekstChastyn(chastyny(z))), tekstChastyn(chastyny(znak).slice(1)), tekstChastyn(chastyny(znak).slice(0, 1))];
    if (new Set(inshi.filter((v) => v !== pravylna)).size < 3) continue;
    return {
      malunok: osZnakiv({
        tochky: xs.map((x) => ({ x })),
        znaky,
        opys: `Вісь x з точками ${xs.map((x) => ch(x)).join(', ')}. Знаки функції на інтервалах зліва направо: ${znakySlovom(znaky)}`,
      }),
      pytannia: `На осі показано знаки функції $f(x)$. У точках ${perelik(xs)} вона дорівнює нулю. Розв'яжи нерівність $f(x) ${ZNAK_TEX[znak]} 0$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, inshi),
      pidkazka: `Вибери інтервали зі знаком «${znak[0] === '>' ? '+' : '−'}». ${znak.length === 2 ? 'Нерівність нестрога: що робити з нулями?' : 'Нерівність строга: чи підходять нулі?'}`,
      rozviazok: `Знак «${znak[0] === '>' ? '+' : '−'}» і ${znak.length === 2 ? 'нулі, бо нерівність нестрога' : 'без нулів, бо нерівність строга'}: ${pravylna}.`,
    };
  }
}

function propushchenyiZnak(r: Vypadok, zKvadratom: boolean): TrenZavdannia {
  const xs = nuli(r, 3);
  const parnyi = zKvadratom ? r.chyslo(0, 2) : -1;
  const ms: Mnozhnyk[] = xs.map((nul, i) => (i === parnyi ? { nul, stepin: 2 } : { nul }));
  const znaky = znakyIntervaliv((x) => znachennia(ms, x), xs) as (1 | -1)[];
  const i = r.chyslo(0, 2);
  const z = znaky[i];
  const x = probni(xs)[i];
  const vidiemni = ms.filter((m) => m.stepin !== 2 && m.nul > x).length;
  return {
    malunok: osZnakiv({
      tochky: xs.map((v) => ({ x: v })),
      znaky: znaky.map((v, j) => (j === i ? '?' : j === 3 ? v : '')),
      opys: `Вісь x з точками ${xs.map((v) => ch(v)).join(', ')}. На крайньому правому інтервалі плюс, на ${['першому', 'другому', 'третьому'][i]} зліва стоїть знак питання`,
    }),
    pytannia: `На осі позначено нулі виразу $${zapysVyrazu(ms, true)}$. Який знак треба поставити замість знака питання?`,
    vidpovid: z === 1 ? 'плюс' : 'мінус',
    varianty: ['плюс', 'мінус'],
    pidkazka: zKvadratom ? 'Квадрат не буває від\'ємним. Порахуй лише решту від\'ємних множників.' : 'Візьми число з цього інтервалу і порахуй від\'ємні множники.',
    rozviazok: `При $x = ${tz(x)}$ ${VIDIEMNI[vidiemni]}${parnyi >= 0 ? ' (квадрат додатний)' : ''}, тож тут ${z === 1 ? 'плюс' : 'мінус'}.`,
  };
}

// ——— Рівень 2: дроби, парний степінь, «a − x», множник без нулів ———

function drib(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['1/1', '1/1', '2/1', '1/2'] as const);
  const xs = r.peremishaty(nuli(r, vyd === '1/1' ? 2 : 3));
  const uZnamennyku = vyd === '1/2' ? [1, 2] : [xs.length - 1];
  const ms = xs.map((nul, i) => ({ nul, znam: uZnamennyku.includes(i) }));
  return vybirMnozhyny(r, { ms, znak: r.vybir(vyd === '1/1' ? NESTROHI : ZNAKY) }, 'Познач нулі чисельника і знаменника. Чи може знаменник дорівнювати нулю?');
}

/** Дріб, розв'язки якого лежать між двома нулями: цілі числа можна порахувати. */
function tsiliDrobu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = nuli(r, 2);
    if (b - a < 3 || b - a > 9) continue;
    const vyd = r.vybir(['prosto', 'prosto', 'minus', 'kvadrat'] as const);
    let n: Nerivnist;
    if (vyd === 'kvadrat') {
      const c = r.chyslo(a + 1, b - 1);
      n = { ms: [{ nul: a }, { nul: b }, { nul: c, stepin: 2, znam: true }], znak: r.vybir(MENSHE) };
    } else {
      const [v, w] = r.peremishaty([a, b]);
      if (vyd === 'minus' && v <= 0) continue;
      n = { ms: [vyd === 'minus' ? { nul: v, k: -1 } : { nul: v }, { nul: w, znam: true }], znak: r.vybir(vyd === 'minus' ? BILSHE : MENSHE) };
    }
    const tsili = tsiliChastyn(rozv(n), a, b);
    return {
      pytannia: `Скільки цілих розв'язків має нерівність $${zapys(n)}$?`,
      vidpovid: tsili.length,
      pidkazka: 'Нуль знаменника не підходить ніколи. А нуль чисельника?',
      rozviazok: `${kroky(n)} Розв'язки: ${tekstChastyn(rozv(n))}. Цілих чисел тут ${tsili.length}: від $${tz(tsili[0])}$ до $${tz(tsili[tsili.length - 1])}$${vyd === 'kvadrat' ? `, крім $${tz(n.ms[2].nul)}$` : ''}.`,
    };
  }
}

function parnyiStepin(r: Vypadok): TrenZavdannia {
  const xs = nuli(r, r.vybir([2, 2, 3]));
  const i = r.chyslo(0, xs.length - 1);
  const ms = r.peremishaty(xs.map((nul, j) => (j === i ? { nul, stepin: r.vybir([2, 2, 4]) } : { nul })));
  return vybirMnozhyny(r, { ms, znak: r.vybir(ZNAKY) }, 'Множник у парному степені не буває від\'ємним: у його нулі знак не змінюється. Але чи підходить саме це число?');
}

function chyZminytsiaZnak(r: Vypadok): TrenZavdannia {
  const xs = r.peremishaty(nuli(r, 3));
  const zDrobom = r.shans(0.55);
  const ms: Mnozhnyk[] = xs.map((nul, i) => ({ nul, stepin: r.vybir([1, 1, 2, 2, 3, 4]), znam: zDrobom && i === 2 }));
  const m = r.vybir(ms);
  const tak = (m.stepin ?? 1) % 2 === 1;
  return {
    pytannia: `Чи змінює знак вираз $${zapysVyrazu(ms, true)}$, коли $x$ переходить через точку $${tz(m.nul)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Знайди множник, який у цій точці дорівнює нулю, і подивися на його степінь.',
    rozviazok: `У цій точці дорівнює нулю множник у степені ${m.stepin}. Степінь ${tak ? 'непарний, тож множник змінює знак, а з ним і весь вираз' : "парний, тож множник не буває від'ємним і знак не змінюється"}: ${tak ? 'так' : 'ні'}.`,
  };
}

/** Окрема точка, яку легко загубити: найбільший або найменший розв'язок — саме вона. */
function okremaTochka(r: Vypadok): TrenZavdannia {
  const [a, b] = nuli(r, 2);
  const naibilshyi = r.shans();
  const n: Nerivnist = naibilshyi
    ? { ms: r.peremishaty<Mnozhnyk>([{ nul: b, stepin: 2 }, { nul: a }]), znak: '<=' }
    : { ms: r.peremishaty<Mnozhnyk>([{ nul: a, stepin: 2 }, { nul: b }]), znak: '>=' };
  if (r.shans(0.45)) {
    // Скільки цілих розв'язків до межі: окрема точка теж рахується.
    const mezha = naibilshyi ? a - r.chyslo(1, 5) : b + r.chyslo(1, 5);
    const tsili = naibilshyi ? tsiliChastyn(rozv(n), mezha, b) : tsiliChastyn(rozv(n), a, mezha);
    return {
      pytannia: `Скільки цілих розв'язків, не ${naibilshyi ? 'менших' : 'більших'} за $${tz(mezha)}$, має нерівність $${zapys(n)}$?`,
      vidpovid: tsili.length,
      pidkazka: 'Нерівність нестрога: подивися, чому дорівнює ліва частина в кожному з нулів.',
      rozviazok: `${kroky(n)} Розв'язки: ${tekstChastyn(rozv(n))}. Цілі з них: ${tsili.map((x) => `$${tz(x)}$`).join(', ')}, усього ${tsili.length}.`,
    };
  }
  const v = naibilshyi ? b : a;
  return {
    pytannia: `Знайди ${naibilshyi ? 'найбільший' : 'найменший'} розв'язок нерівності $${zapys(n)}$.`,
    vidpovid: ch(v),
    pidkazka: 'Нерівність нестрога: подивися, чому дорівнює ліва частина в кожному з нулів.',
    rozviazok: `${kroky(n)} Розв'язки: ${tekstChastyn(rozv(n))}. При $x = ${tz(v)}$ ліва частина дорівнює нулю, тож це число теж підходить. Відповідь: $${tz(v)}$.`,
  };
}

function oberneno(r: Vypadok): TrenZavdannia {
  for (;;) {
    const xs = nuli(r, r.vybir([2, 3]));
    const i = r.chyslo(0, xs.length - 1);
    if (xs[i] <= 0) continue;
    const ms = r.peremishaty(xs.map((nul, j) => (j === i ? { nul, k: -1 } : { nul })));
    const n = { ms, znak: r.vybir(ZNAKY) };
    return vybirMnozhyny(r, n, `Множник ${chysloP(xs[i])} − x при великих x від'ємний. Не став знаки навмання, підстав числа.`);
  }
}

/** Множник x² + c завжди додатний: на знак не впливає. */
function bezNuliv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = nuli(r, 2);
    const c = r.vybir([1, 4, 9, 2, 5]);
    const znak = r.vybir(MENSHE);
    const uZnamennyku = r.shans(0.4);
    const n: Nerivnist = { ms: [{ nul: a }, { nul: b }], znak };
    const tsili = tsiliChastyn(rozv(n), a, b);
    if (tsili.length < 2) continue;
    const dodatnyi = `x^{2} + ${c}`;
    const vyraz = uZnamennyku ? `\\frac{${zapysVyrazu(n.ms, true)}}{${dodatnyi}}` : `(${dodatnyi})${zapysVyrazu(n.ms, true).replace(/^(x)(?=\()/, '$1')}`;
    return {
      pytannia: `Скільки цілих розв'язків має нерівність $${vyraz} ${ZNAK_TEX[znak]} 0$?`,
      vidpovid: tsili.length,
      pidkazka: `Чи може x² + ${c} дорівнювати нулю? А бути від'ємним?`,
      rozviazok: `$${dodatnyi}$ додатне за будь-якого $x$, тож на знак не впливає. Лишається $${zapys(n)}$. ${kroky(n)} Розв'язки: ${tekstChastyn(rozv(n))}, цілих серед них ${tsili.length}.`,
    };
  }
}

// ——— Рівень 3: праворуч не нуль, розкладання, область визначення, задачі ———

/** k/(x − a) ∨ c: переносимо, зводимо до одного дробу. */
function neNulPravoruch(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(2, 7);
  const a = r.krim(1 - m, 7, [0]);
  const c = r.chyslo(1, 5);
  const znak = r.vybir(ZNAKY);
  const z0 = a + m;
  // c·(z0 − x)/(x − a) ∨ 0; додатний множник c на знак не впливає.
  const n: Nerivnist = { ms: [{ nul: z0, k: -1 }, { nul: a, znam: true }], znak };
  const znam = tex([-a, 1]);
  const chys = `${c * m} - ${c === 1 ? `(${znam})` : `${c}(${znam})`}`;
  const zvedeno = `\\frac{${tex([c * z0, -c])}}{${znam}}`.replace(/\{-(\d*)x \+ (\d+)\}/, (_, k, v) => `{${v} - ${k}x}`);
  const nerivnist = `\\frac{${c * m}}{${znam}} ${ZNAK_TEX[znak]} ${c}`;
  const chastyny = rozv(n);
  const poiasnennia = `Переносимо $${c}$ ліворуч: $\\frac{${chys}}{${znam}} ${ZNAK_TEX[znak]} 0$, тобто $${zvedeno} ${ZNAK_TEX[znak]} 0$. ${kroky(n)}`;
  const pidkazka = `На ${chysloDuzhky(a)} множити не можна: ми не знаємо, який знак має цей вираз. Перенеси ${c} ліворуч і зведи до одного дробу.`;
  if (znak[0] === '>') {
    const tsili = tsiliChastyn(chastyny, a, z0);
    return {
      pytannia: `Скільки цілих розв'язків має нерівність $${nerivnist}$?`,
      vidpovid: tsili.length,
      pidkazka,
      rozviazok: `${poiasnennia} Розв'язки: ${tekstChastyn(chastyny)}, цілих серед них ${tsili.length}.`,
    };
  }
  const pravylna = tekstChastyn(chastyny);
  const strohyi = znak.length === 1;
  return {
    pytannia: `Розв'яжи нерівність $${nerivnist}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [...khybni(n), `${strohyi ? '(' : '['}${ch(z0)}; +∞)`]),
    pidkazka,
    rozviazok: `${poiasnennia} Відповідь: ${pravylna}.`,
  };
}
/** «x − 3» для підказки. */
const chysloDuzhky = (a: number) => zapysVyrazu([{ nul: a }]);

/** k₁/(x − a) ∨ k₂/(x − b): «навхрест» множити не можна. */
function dvaDroby(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = r.peremishaty(nuli(r, 2, 6));
    const k2 = r.chyslo(1, 4);
    const k1 = k2 + 1;
    // k₁(x − b) − k₂(x − a) = x − (k₁b − k₂a).
    const z0 = k1 * b - k2 * a;
    if (z0 === a || z0 === b || Math.abs(z0) > 14 || (a !== 0 && b !== 0 && r.shans(0.6))) continue;
    const znak = r.vybir(ZNAKY);
    const n: Nerivnist = { ms: [{ nul: z0 }, { nul: a, znam: true }, { nul: b, znam: true }], znak };
    const [za, zb] = [tex([-a, 1]), tex([-b, 1])];
    const zadacha = vybirMnozhyny(r, n, 'Навхрест множити не можна: знаки знаменників невідомі. Перенеси все ліворуч і зведи до спільного знаменника.');
    return {
      ...zadacha,
      pytannia: `Розв'яжи нерівність $\\frac{${k1}}{${za}} ${ZNAK_TEX[znak]} \\frac{${k2}}{${zb}}$.`,
      rozviazok: `Після перенесення і зведення маємо $${zapys(n)}$. ${zadacha.rozviazok}`,
    };
  }
}

/** Многочлен, який спершу треба розкласти на множники. */
function rozklasty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['kub', 'kub', 'drib'] as const);
    if (vyd === 'kub') {
      const [a, b] = r.rizni(2, -7, 7).sort((u, v) => u - v);
      if (a === 0 || b === 0 || b - a < 2) continue;
      const kub = tex([0, a * b, -(a + b), 1]);
      const xs = [a, b, 0].sort((u, v) => u - v);
      if (xs[1] - xs[0] < 2 || xs[2] - xs[1] < 2) continue;
      const menshe = r.shans();
      const n: Nerivnist = { ms: [{ nul: 0 }, { nul: a }, { nul: b }], znak: r.vybir(menshe ? MENSHE : BILSHE) };
      const v = menshe ? (n.znak === '<=' ? xs[2] : xs[2] - 1) : n.znak === '>=' ? xs[0] : xs[0] + 1;
      return {
        pytannia: `Знайди ${menshe ? 'найбільший' : 'найменший'} цілий розв'язок нерівності $${kub} ${ZNAK_TEX[n.znak]} 0$.`,
        vidpovid: ch(v),
        pidkazka: 'Винеси x за дужки, а квадратний тричлен розклади на множники.',
        rozviazok: `$${kub} = ${zapysVyrazu(n.ms, true)}$. ${kroky(n)} Розв'язки: ${tekstChastyn(rozv(n))}. Відповідь: $${tz(v)}$.`,
      };
    }
    const [a, b] = r.rizni(2, -7, 7).sort((u, v) => u - v);
    const c = r.chyslo(-7, 7);
    const xs = [a, b, c].sort((u, v) => u - v);
    if (a === 0 || b === 0 || xs[1] - xs[0] < 2 || xs[2] - xs[1] < 2) continue;
    const n: Nerivnist = { ms: [{ nul: a }, { nul: b }, { nul: c, znam: true }], znak: r.vybir(ZNAKY) };
    const kvadr = tex([a * b, -(a + b), 1]);
    const zadacha = vybirMnozhyny(r, n, 'Розклади чисельник на множники: знайди його корені.');
    return {
      ...zadacha,
      pytannia: `Розв'яжи нерівність $\\frac{${kvadr}}{${tex([-c, 1])}} ${ZNAK_TEX[n.znak]} 0$.`,
      rozviazok: `$${kvadr} = ${zapysVyrazu(n.ms.slice(0, 2), true)}$. ${zadacha.rozviazok}`,
    };
  }
}

/** Область визначення кореня з дробу або добутку. */
function oblast(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = nuli(r, 2);
    if (b - a < 3) continue;
    if (r.shans(0.55)) {
      const [v, w] = r.peremishaty([a, b]);
      if (v <= 0) continue;
      const n: Nerivnist = { ms: [{ nul: v, k: -1 }, { nul: w, znam: true }], znak: '>=' };
      const tsili = tsiliChastyn(rozv(n), a, b);
      return {
        pytannia: `Скільки цілих чисел входить в область визначення функції $y = \\sqrt{${zapysVyrazu(n.ms, true)}}$?`,
        vidpovid: tsili.length,
        pidkazka: "Дріб під коренем має бути невід'ємним, а його знаменник не дорівнює нулю.",
        rozviazok: `Потрібно $${zapys(n)}$. ${kroky(n)} Область визначення: ${tekstChastyn(rozv(n))}, цілих чисел тут ${tsili.length}.`,
      };
    }
    const c = b + r.chyslo(2, 4);
    const n: Nerivnist = { ms: r.peremishaty([{ nul: a }, { nul: b }, { nul: c }]), znak: '>=' };
    return {
      pytannia: `Знайди найменше число з області визначення функції $y = \\sqrt{${zapysVyrazu(n.ms, true)}}$.`,
      vidpovid: ch(a),
      pidkazka: "Вираз під коренем має бути невід'ємним: склади нерівність і познач нулі на осі.",
      rozviazok: `Потрібно $${zapys(n)}$. ${kroky(n)} Область визначення: ${tekstChastyn(rozv(n))}, найменше число в ній $${tz(a)}$.`,
    };
  }
}

function liky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t1, t2] = r.rizni(2, 1, 9).sort((a, b) => a - b);
    const c = r.chyslo(2, 6);
    const [k, m] = [c * (t1 + t2), t1 * t2];
    if (t2 - t1 < 2 || k > 50) continue;
    return {
      pytannia: `Через $t$ годин після прийому концентрація ліків у крові дорівнює $\\frac{${k}t}{t^{2} + ${m}}$ мг/л. Ліки діють, коли вона не менша за ${c} мг/л. Скільки годин діють ліки?`,
      vidpovid: t2 - t1,
      odynytsi: 'год',
      pidkazka: `Знаменник t² + ${m} завжди додатний, тож на нього можна помножити обидві частини.`,
      rozviazok: `Знаменник додатний, тож $${k}t \\ge ${c}(t^{2} + ${m})$, тобто $${tex([m, -(t1 + t2), 1], 't')} \\le 0$. Нулі $${t1}$ і $${t2}$, розв'язки $[${t1}; ${t2}]$. Ліки діють ${t2 - t1} год.`,
    };
  }
}

function futbolky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x0 = r.chyslo(8, 60);
    const riznytsia = r.vybir([5, 10, 15, 20, 25, 30]);
    const za = r.vybir([60, 70, 80, 90, 110, 120, 150]);
    const maket = x0 * riznytsia;
    if (maket < 200 || maket > 1500 || maket % 50) continue;
    const mezha = za + riznytsia;
    return {
      pytannia: `Друкарня бере ${maket} грн за підготовку малюнка і ще по ${za} грн за кожну футболку. За якої найменшої кількості футболок одна коштуватиме в середньому менше ніж ${mezha} грн?`,
      vidpovid: x0 + 1,
      pidkazka: `Середня ціна однієї: (${maket} + ${za}x) : x. Кількість x додатна, тож на неї можна помножити.`,
      rozviazok: `$\\frac{${maket} + ${za}x}{x} < ${mezha}$, а $x > 0$, тож $${maket} + ${za}x < ${mezha}x$, $${riznytsia}x > ${maket}$, $x > ${x0}$. Найменша кількість — ${x0 + 1} ${mnozh(x0 + 1, 'футболка', 'футболки', 'футболок')}.`,
    };
  }
}

function korobka(r: Vypadok): TrenZavdannia {
  const p = r.chyslo(4, 15);
  const q = p + r.chyslo(2, 8);
  const [A, B] = [2 * p, 2 * q];
  const pravylna = `(0; ${p})`;
  return {
    pytannia: `З аркуша ${A} см на ${B} см по кутах вирізають квадрати зі стороною $x$ см і загинають краї: виходить коробка з об'ємом $x(${A} - 2x)(${B} - 2x)$. Яким може бути $x$?`,
    vidpovid: pravylna,
    varianty: r.peremishaty([pravylna, `(0; ${q})`, `(0; ${p}) ∪ (${q}; +∞)`, `(${p}; ${q})`]),
    pidkazka: 'Додатним має бути не лише об\'єм, а й кожен розмір коробки.',
    rozviazok: `Об'єм додатний, якщо $0 < x < ${p}$ або $x > ${q}$. Але при $x > ${q}$ обидва розміри дна від'ємні, такої коробки немає. Відповідь: ${pravylna}.`,
  };
}

export default {
  rivni: ['добуток множників', 'дроби, парний степінь, a − x', 'праворуч не нуль, область визначення, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znakNaIntervali, tryMnozhnyky, tryMnozhnyky, tsilyiRozviazok, tsilyiRozviazok, (v: Vypadok) => zaMaliunkom(v, true), (v: Vypadok) => propushchenyiZnak(v, false)])(r);
    if (riven === 2)
      return r.vybir([drib, drib, tsiliDrobu, tsiliDrobu, parnyiStepin, parnyiStepin, chyZminytsiaZnak, okremaTochka, oberneno, bezNuliv, (v: Vypadok) => zaMaliunkom(v, false), (v: Vypadok) => propushchenyiZnak(v, true)])(r);
    return r.vybir([neNulPravoruch, neNulPravoruch, dvaDroby, rozklasty, rozklasty, oblast, oblast, r.vybir([liky, futbolky, korobka])])(r);
  },
} satisfies Henerator;
