// Графіки y = sin x і y = cos x (Істер, алгебра 10, § 12): упізнати хвилю, головні точки, нулі, вершини й западини, вище чи нижче від
// осі, де зростає і де спадає; хвилі A·sin x, sin kx, sin x + c за малюнком, висота й середня лінія, порівняння без калькулятора,
// скільки нулів; скільки коренів має sin x = a, скільки хвиль, зсунута хвиля, хвиля через дві точки, реальні процеси.
import { ch, des, mnozh, nsd, tdes, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { hrafikHvyl, type Hvylia, type SC } from '../synusoida.ts';
import { TEXF, texFn, texPi, texPiDrib } from '../tochni.ts';

const NAZVA: Record<SC, string> = { sin: 'синус', cos: 'косинус' };
const inshyi = (f: SC): SC => (f === 'sin' ? 'cos' : 'sin');
const OPYS = 'Графік хвилі на координатній площині, поділки на осі x — через π/2';
const vikna: [number, number][] = [[-2, 2], [-1, 3], [0, 4], [-1.5, 2.5], [-0.5, 3.5]];
const malunok = (h: Hvylia, [vid, do_]: [number, number]) => hrafikHvyl({ hvyli: [h], vid, do: do_, opys: OPYS });
/** «y = 2\sin\left(x - \frac{\pi}{2}\right) + 1» */
function tex({ f, A = 1, k = 1, b = 0, c = 0 }: Hvylia) {
  const kx = `${k === 1 ? '' : k}x`;
  const arh = b ? `\\left(${kx} ${b < 0 ? '-' : '+'} ${texPi(180 * Math.abs(b))}\\right)` : ` ${kx}`;
  return `y = ${A === 1 ? '' : A === -1 ? '-' : A}${TEXF[f]}${arh}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}`;
}
const knopka = (h: Hvylia) => `$${tex(h)}$`;
/** Значення sin чи cos у точці i · π/2. */
const uChverti = (f: SC, i: number) => {
  const n = (((f === 'sin' ? i : i + 1) % 4) + 4) % 4;
  return [0, 1, 0, -1][n];
};
const promizhok = (i: number, j: number) => `[${texPi(90 * i)};\\, ${texPi(90 * j)}]`.replace(/^\[(.*\\frac.*)\]$/, '\\left[$1\\right]');

// ——— Рівень 1 ———

function uznai(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const A = r.vybir([1, -1]);
  const vsi: Hvylia[] = [{ f: 'sin' }, { f: 'sin', A: -1 }, { f: 'cos' }, { f: 'cos', A: -1 }];
  const u0 = A * uChverti(f, 0);
  const dali = A * uChverti(f, 1);
  return {
    pytannia: 'Графік якої функції на малюнку?',
    malunok: malunok({ f, A }, r.vybir(vikna)),
    vidpovid: knopka({ f, A }),
    varianty: vsi.map(knopka),
    pidkazka: 'Подивись, де графік перетинає вісь y: на висоті 0, 1 чи −1? А потім — куди він прямує праворуч.',
    rozviazok:
      f === 'sin'
        ? `При x = 0 функція дорівнює 0, тож це хвиля синуса. Далі графік іде ${dali > 0 ? 'вгору' : 'вниз: хвилю перевернуто'}. Це $${tex({ f, A })}$.`
        : `При x = 0 функція дорівнює ${ch(u0)}, тож це хвиля косинуса${u0 < 0 ? ', але перевернута' : ''}. Це $${tex({ f, A })}$.`,
  };
}

function holovnaTochka(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const i = r.chyslo(-4, 8);
  const y = uChverti(f, i);
  const kut = 90 * i;
  const naKoli = ((kut % 360) + 360) % 360;
  const de = { 0: 'праворуч, (1; 0)', 90: 'вгорі, (0; 1)', 180: 'ліворуч, (−1; 0)', 270: 'внизу, (0; −1)' }[naKoli]!;
  return {
    pytannia: `Точка $\\left(${texPi(kut)};\\, y\\right)$ лежить на графіку функції $y = ${TEXF[f]} x$. Знайди $y$.`,
    vidpovid: ch(y),
    nevidome: '$y$',
    pidkazka: `Де на одиничному колі точка для $${texPi(kut)}$? ${f === 'sin' ? 'Синус — її висота.' : 'Косинус — її зміщення вбік.'}`,
    rozviazok: `Точка кола для $${texPi(kut)}$ — ${de}. ${f === 'sin' ? 'Ордината' : 'Абсциса'} дорівнює ${ch(y)}, тож $y = ${y}$.`,
  };
}

function shchoVTochtsi(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const i = r.chyslo(-6, 10);
  const y = uChverti(f, i);
  const v = y === 0 ? 'нуль' : y > 0 ? 'вершина' : 'западина';
  return {
    pytannia: `Що має графік $y = ${TEXF[f]} x$ при $x = ${texPi(90 * i)}$?`,
    vidpovid: v,
    varianty: ['нуль', 'вершина', 'западина'],
    pidkazka: `Нуль — графік на осі x, вершина — висота 1, западина — висота −1. Обчисли $${texFn(f, texPi(90 * i))}$.`,
    rozviazok: `$${texFn(f, texPi(90 * i))} = ${y}$, тож це ${v}.`,
  };
}

function zrostaieSpadaie(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const i = 2 * r.chyslo(-3, 4) + (f === 'sin' ? 1 : 0);
  const zrostaie = uChverti(f, i) < 0;
  const oberty = Math.round((i - (((i % 4) + 4) % 4)) / 4);
  const osn = i - 4 * oberty;
  return {
    pytannia: `Функція $y = ${TEXF[f]} x$ на проміжку $${promizhok(i, i + 2)}$ зростає чи спадає?`,
    vidpovid: zrostaie ? 'зростає' : 'спадає',
    varianty: ['зростає', 'спадає'],
    pidkazka: `Обчисли значення на кінцях проміжку: між ними хвиля або весь час піднімається, або весь час спускається.${oberty ? ' Можеш відкинути повні оберти.' : ''}`,
    rozviazok: `$${texFn(f, texPi(90 * i))} = ${uChverti(f, i)}$, $${texFn(f, texPi(90 * (i + 2)))} = ${uChverti(f, i + 2)}$: від ${zrostaie ? 'западини до вершини' : 'вершини до западини'}. ${oberty ? `Це той самий шматок хвилі, що й на $${promizhok(osn, osn + 2)}$. ` : ''}Функція ${zrostaie ? 'зростає' : 'спадає'}.`,
  };
}

function vyshcheNyzhche(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const i = 2 * r.chyslo(-3, 4) + (f === 'sin' ? 0 : 1);
  const z = uChverti(f, i + 1);
  const [a, b] = [texPi(90 * i), texPi(90 * (i + 2))];
  return {
    pytannia: `Як проходить графік $y = ${TEXF[f]} x$ для $${a} < x < ${b}$?`,
    vidpovid: z > 0 ? 'вище від осі x' : 'нижче від осі x',
    varianty: ['вище від осі x', 'нижче від осі x'],
    pidkazka: `На кінцях проміжку — нулі. Перевір значення посередині, при $x = ${texPi(90 * (i + 1))}$.`,
    rozviazok: `Між сусідніми нулями знак не змінюється. Посередині $${texFn(f, texPi(90 * (i + 1)))} = ${z}$, тож графік ${z > 0 ? 'вище' : 'нижче'} від осі x.`,
  };
}

// ——— Рівень 2 ———

/** Вища, коротша чи піднята хвиля: кнопки — типові плутанини. */
function uznaiFormulu(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const g = inshyi(f);
  const typ = r.chyslo(0, 3);
  let h: Hvylia;
  let khybni: Hvylia[];
  let chomu: string;
  if (typ === 0) {
    const A = r.vybir([2, 3]);
    h = { f, A };
    khybni = [{ f, k: A }, { f, c: A }, { f: g, A }];
    chomu = `Хвиля сягає висоти ${A} і глибини −${A}, а період лишився $2\\pi$: множник ${A} стоїть перед функцією.`;
  } else if (typ === 1) {
    const k = r.vybir([2, 3]);
    h = { f, k };
    khybni = [{ f, A: k }, { f, c: k }, { f: g, k }];
    chomu = `Висота звичайна, від −1 до 1, але на відрізку від 0 до $2\\pi$ уміщується ${k} хвилі: множник ${k} стоїть біля x.`;
  } else if (typ === 2) {
    const c = r.vybir([1, 2, -1, -2]);
    h = { f, c };
    khybni = [{ f, c: -c }, { f, A: Math.abs(c) + 1 }, { f: g, c }];
    chomu = `Хвиля звичайна, але вся ${c > 0 ? 'піднялася' : 'опустилася'} на ${Math.abs(c)}: значення від ${ch(c - 1)} до ${ch(c + 1)}.`;
  } else {
    const A = r.vybir([-2, -3]);
    h = { f, A };
    khybni = [{ f, A: -A }, { f, c: A }, { f: g, A }];
    chomu = `Хвиля сягає висоти ${-A}, і вона перевернута: при $x = ${f === 'sin' ? '\\frac{\\pi}{2}' : '0'}$ замість вершини западина. Множник дорівнює ${ch(A)}.`;
  }
  return {
    pytannia: 'Графік якої функції на малюнку?',
    malunok: malunok(h, r.vybir(vikna.slice(0, 3))),
    vidpovid: knopka(h),
    varianty: r.peremishaty([h, ...khybni]).map(knopka),
    pidkazka: 'Перевір три речі: значення при x = 0, найвищу й найнижчу точки, скільки хвиль між 0 і $2\\pi$.',
    rozviazok: `${chomu} При x = 0 маємо ${ch((h.A ?? 1) * uChverti(f, 0) + (h.c ?? 0))}. Це $${tex(h)}$.`,
  };
}

/** Висота хвилі й середня лінія за малюнком. */
function vysotaZMalunka(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const A = r.chyslo(1, 3);
  const c = r.krim(-2, 3, [0]);
  const [maks, min] = [c + A, c - A];
  const pro = r.shans() ? 'A' : 'c';
  return {
    pytannia: `На малюнку — графік функції $y = A${TEXF[f]} x + c$, де $A > 0$. Знайди $${pro}$.`,
    malunok: malunok({ f, A, c }, r.vybir(vikna.slice(0, 3))),
    vidpovid: ch(pro === 'A' ? A : c),
    nevidome: `$${pro}$`,
    pidkazka: `Знайди найвищу й найнижчу точки. $A$ — це половина відстані між ними, а $c$ — висота посередині.`,
    rozviazok:
      pro === 'A'
        ? `Найвища точка на висоті ${ch(maks)}, найнижча — на висоті ${ch(min)}. $A = (${maks} ${min < 0 ? '+' : '-'} ${Math.abs(min)}) : 2 = ${A}$.`
        : `Найвища точка на висоті ${ch(maks)}, найнижча — на висоті ${ch(min)}. $c = (${maks} ${min < 0 ? '-' : '+'} ${Math.abs(min)}) : 2 = ${c}$.`,
  };
}

/** sin 1 і sin 1,4; cos(π/5) і cos(π/7): обидва аргументи на одному проміжку зростання чи спадання. */
function porivniaty(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const PROM: Record<SC, [number, number, boolean, string][]> = {
    // кінці в частках π, чи зростає, запис проміжку
    sin: [[-0.5, 0.5, true, '-\\frac{\\pi}{2}$ до $\\frac{\\pi}{2}'], [0.5, 1.5, false, '\\frac{\\pi}{2}$ до $\\frac{3\\pi}{2}']],
    cos: [[0, 1, false, '0$ до $\\pi'], [1, 2, true, '\\pi$ до $2\\pi']],
  };
  const [vid, do_, zrostaie, zapys] = r.vybir(PROM[f]);
  let a: string;
  let b: string;
  let va: number;
  let vb: number;
  let pro = '';
  if (r.shans(0.55)) {
    const [m, n] = [Math.ceil((vid * Math.PI + 0.06) * 10), Math.floor((do_ * Math.PI - 0.06) * 10)];
    do [va, vb] = [r.chyslo(m, n), r.chyslo(m, n)];
    while (Math.abs(va - vb) < 3);
    [a, b] = [tdes(va, 1), tdes(vb, 1)];
    pro = ` ($${texPiDrib(1, 2)} \\approx 1{,}57$, $\\pi \\approx 3{,}14$, $\\frac{3\\pi}{2} \\approx 4{,}71$)`;
  } else {
    const drib = (): [number, number] => {
      for (;;) {
        const d = r.chyslo(5, 12);
        const n = r.chyslo(Math.ceil(vid * d), Math.floor(do_ * d));
        if (n && nsd(n, d) === 1 && n / d > vid && n / d < do_) return [n, d];
      }
    };
    let x = drib();
    let y = drib();
    while (Math.abs(x[0] / x[1] - y[0] / y[1]) < 0.02) [x, y] = [drib(), drib()];
    [va, vb] = [x[0] / x[1], y[0] / y[1]];
    [a, b] = [texPiDrib(...x), texPiDrib(...y)];
  }
  const znak = va < vb === zrostaie ? '<' : '>';
  return {
    pytannia: 'Порівняй без калькулятора.',
    vyraz: `$${texFn(f, a)}$ □ $${texFn(f, b)}$`,
    vidpovid: znak,
    varianty: ['<', '>'],
    pidkazka: `Обидва аргументи лежать від $${zapys}$. Що там робить ${NAZVA[f]}: зростає чи спадає?`,
    rozviazok: `Обидва аргументи лежать від $${zapys}$${pro}, там ${NAZVA[f]} ${zrostaie ? 'зростає: більшому аргументу відповідає більше значення' : 'спадає: більшому аргументу відповідає менше значення'}. $${a} ${va < vb ? '<' : '>'} ${b}$, тож $${texFn(f, a)} ${znak} ${texFn(f, b)}$.`,
  };
}

function skilkyNuliv(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const m = r.chyslo(-3, 2);
  const n = m + r.chyslo(1, 6);
  const nuli: number[] = [];
  for (let i = 2 * m; i <= 2 * n; i++) if (uChverti(f, i) === 0) nuli.push(i);
  const spysok = nuli.length <= 5 ? nuli.map((i) => `$${texPi(90 * i)}$`).join(', ') : `$${texPi(90 * nuli[0])}$, $${texPi(90 * nuli[1])}$, …, $${texPi(90 * nuli[nuli.length - 1])}$`;
  return {
    pytannia: `Скільки нулів має функція $y = ${TEXF[f]} x$ на проміжку $${promizhok(2 * m, 2 * n)}$?`,
    vidpovid: nuli.length,
    pidkazka: `Нулі ${f === 'sin' ? 'синуса — це 0, π, 2π і так далі через π' : 'косинуса — це π/2, 3π/2 і так далі через π'}. Кінці проміжку теж перевір.`,
    rozviazok: `Нулі на цьому проміжку: ${spysok}. ${f === 'sin' ? 'Обидва кінці — теж нулі.' : 'Кінці проміжку — вершини або западини, а не нулі.'} Усього ${nuli.length}.`,
  };
}

function promizhokZrostannia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const zrostaie = r.shans();
  // Чотири сусідні проміжки завдовжки π, що починаються в кратних π/2: рівно один підходить.
  const poch = r.chyslo(-4, 3);
  const vsi = [0, 1, 2, 3].map((d) => poch + d);
  const pasuie = (i: number) => uChverti(f, i) === (zrostaie ? -1 : 1);
  const prav = vsi.find(pasuie)!;
  const t = (i: number) => `$${promizhok(i, i + 2)}$`;
  return {
    pytannia: `На якому проміжку функція $y = ${TEXF[f]} x$ ${zrostaie ? 'зростає' : 'спадає'}?`,
    vidpovid: t(prav),
    varianty: r.peremishaty(vsi).map(t),
    pidkazka: `Проміжок має йти від ${zrostaie ? 'западини до вершини' : 'вершини до западини'}. Перевір значення на кінцях.`,
    rozviazok: `$${texFn(f, texPi(90 * prav))} = ${uChverti(f, prav)}$, а $${texFn(f, texPi(90 * (prav + 2)))} = ${uChverti(f, prav + 2)}$: від ${zrostaie ? 'западини до вершини' : 'вершини до западини'}. Це ${t(prav)}.`,
  };
}

// ——— Рівень 3 ———

/** Скільки разів пряма y = a перетинає хвилю на [0; 2πm]. */
function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const m = r.chyslo(1, 6);
  const a = r.vybir([r.krim(-9, 9, [0]), r.krim(-9, 9, [0]), r.krim(-9, 9, [0]), 10, -10, 0, r.chyslo(11, 25), -r.chyslo(11, 25)]); // десяті
  const hvyl = `${m} ${mnozh(m, 'хвиля', 'хвилі', 'хвиль')}`;
  let n: number;
  let chomu: string;
  if (Math.abs(a) > 10) [n, chomu] = [0, `Пряма $y = ${tdes(a, 1)}$ проходить ${a > 0 ? 'вище від усіх вершин' : 'нижче від усіх западин'}, спільних точок немає.`];
  else if (a === 0) [n, chomu] = f === 'sin' ? [2 * m + 1, `Нулі синуса йдуть через кожні $\\pi$, від 0 до $${texPi(360 * m)}$ разом з кінцями: ${2 * m} + 1 = ${2 * m + 1}.`] : [2 * m, `Нулі косинуса — по два на кожній хвилі. Хвиль ${m}, коренів 2 · ${m} = ${2 * m}.`];
  else if (a === 10 && f === 'cos') [n, chomu] = [m + 1, `Вершини косинуса — у точках 0, $2\\pi$, …, $${texPi(360 * m)}$. Обидва кінці теж вершини, тож їх ${m} + 1 = ${m + 1}.`];
  else if (Math.abs(a) === 10) [n, chomu] = [m, `На кожній хвилі ${a > 0 ? 'вершина' : 'западина'} лише одна. На проміжку ${hvyl}, тож коренів ${m}.`];
  else [n, chomu] = [2 * m, `Кожну хвилю пряма $y = ${tdes(a, 1)}$ перетинає двічі. На проміжку ${hvyl}, тож коренів 2 · ${m} = ${2 * m}.`];
  return {
    pytannia: `Скільки коренів має рівняння $${TEXF[f]} x = ${tdes(a, 1)}$ на проміжку $[0;\\, ${texPi(360 * m)}]$?`,
    vidpovid: n,
    pidkazka: `Уяви пряму $y = ${tdes(a, 1)}$. Скільки разів вона перетинає одну хвилю? А скільки хвиль на проміжку?`,
    rozviazok: chomu,
  };
}

function skilkyHvyl(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const k = r.chyslo(2, 7);
  const A = r.vybir([1, 1, 2]);
  return {
    pytannia: `На малюнку — графік функції $y = ${A === 1 ? '' : A}${TEXF[f]} kx$ від 0 до $2\\pi$. Знайди додатне $k$.`,
    malunok: malunok({ f, A, k }, [0, 2]),
    vidpovid: k,
    nevidome: '$k$',
    pidkazka: 'Число k — це кількість повних хвиль на відрізку від 0 до $2\\pi$. Лічи западини: на кожній хвилі вона одна.',
    rozviazok: `Западин ${k}, тож на відрізку від 0 до $2\\pi$ уміщується ${k} ${mnozh(k, 'хвиля', 'хвилі', 'хвиль')}. Отже, $k = ${k}$.`,
  };
}

/** Хвиля, зсунута на π/4 або π/2: знак у дужках протилежний до напрямку. */
function zsunuta(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const s = r.vybir([0.25, -0.25, 0.5, -0.5, 0.75, -0.75]); // зсув праворуч, у частках π
  const h: Hvylia = { f, b: -s };
  const khybni: Hvylia[] = Math.abs(s) === 0.5 ? [{ f, b: s }, { f }, { f, A: -1 }] : [{ f, b: s }, { f, b: s > 0 ? -(1 - s) : 1 + s }, { f }];
  const poch = f === 'sin' ? 'нуль, з якого синус іде вгору' : 'вершина';
  const de = texPi(180 * s);
  return {
    pytannia: 'Графік якої функції на малюнку?',
    malunok: malunok(h, r.vybir<[number, number]>([[-2, 2], [-1, 3]])),
    vidpovid: knopka(h),
    varianty: r.peremishaty([h, ...khybni]).map(knopka),
    pidkazka: `Знайди, куди пересунувся ${f === 'sin' ? 'початок хвилі — нуль, з якого вона йде вгору' : 'початок хвилі — вершина'}. Зсув праворуч — це мінус у дужках, ліворуч — плюс.`,
    rozviazok: `У $y = ${TEXF[f]} x$ при x = 0 ${poch}. Тут така точка при $x = ${de}$, тож хвилю зсунуто ${s > 0 ? 'праворуч' : 'ліворуч'} на $${texPi(180 * Math.abs(s))}$. Це $${tex(h)}$.`,
  };
}

/** y = A·cos x + c через дві головні точки. */
function cherezTochky(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const A = r.krim(-6, 6, [0]);
  const c = r.krim(-5, 5, [0]);
  const [i, j] = f === 'sin' ? [1, 3] : [0, 2];
  const [y1, y2] = [A + c, c - A];
  const pro = r.shans() ? 'A' : 'c';
  const z = (n: number) => (n < 0 ? `(${n})` : `${n}`);
  return {
    pytannia: `Графік функції $y = A${TEXF[f]} x + c$ проходить через точки $\\left(${texPi(90 * i)};\\, ${y1}\\right)$ і $\\left(${texPi(90 * j)};\\, ${y2}\\right)$. Знайди $${pro}$.`,
    vidpovid: ch(pro === 'A' ? A : c),
    nevidome: `$${pro}$`,
    pidkazka: `Підстав обидві точки: у першій ${NAZVA[f]} дорівнює 1, у другій −1.`,
    rozviazok: `Маємо $A + c = ${y1}$ і $-A + c = ${y2}$. ${pro === 'A' ? `Віднімаємо: $2A = ${y1} - ${z(y2)} = ${y1 - y2}$, тож $A = ${A}$.` : `Додаємо: $2c = ${y1} + ${z(y2)} = ${y1 + y2}$, тож $c = ${c}$.`}`,
  };
}

interface Protses {
  /** Умова до формули; формула: c + A·f(πt/p). */
  umova: string;
  zminna: string;
  f: SC;
  A: number;
  c: number;
  p: number;
  od: string;
  chas: string;
  naib: string;
  naim: string;
}
/** Колесо, приплив, температура: найбільше, найменше, період, значення в «зручну» мить. */
function protses(r: Vypadok): TrenZavdannia {
  const R = r.vybir([10, 15, 20, 25, 30]);
  const typy: Protses[] = [
    { umova: 'Висота кабінки колеса огляду над землею (у метрах) через $t$ хвилин після старту —', zminna: 'h', f: 'cos', A: -R, c: R + r.chyslo(1, 4), p: r.vybir([5, 6, 8, 10, 12]), od: 'м', chas: 'хв', naib: 'найбільша висота кабінки', naim: 'найменша висота кабінки' },
    { umova: 'Глибина води в порту (у метрах) через $t$ годин після півночі —', zminna: 'd', f: 'sin', A: r.chyslo(1, 4), c: r.chyslo(6, 12), p: 6, od: 'м', chas: 'год', naib: 'найбільша глибина', naim: 'найменша глибина' },
    { umova: 'Температура повітря (у градусах) через $t$ годин після дев\'ятої ранку —', zminna: 'T', f: 'sin', A: r.chyslo(3, 8), c: r.chyslo(9, 20), p: 12, od: '°', chas: 'год', naib: 'найвища температура', naim: 'найнижча температура' },
  ];
  const o = r.vybir(typy);
  const t = `${TEXF[o.f]}\\frac{\\pi t}{${o.p}}`;
  const formula = `${o.zminna}(t) = ${o.c} ${o.A < 0 ? '-' : '+'} ${Math.abs(o.A) === 1 ? '' : Math.abs(o.A)}${t}`;
  const pro = r.vybir(['naib', 'naim', 'period', 'myt'] as const);
  const a = Math.abs(o.A);
  if (pro === 'period')
    return {
      pytannia: `${o.umova} $${formula}$. Через скільки ${o.chas === 'хв' ? 'хвилин' : 'годин'} усе повторюється? Знайди найменший додатний період.`,
      vidpovid: 2 * o.p,
      odynytsi: o.chas,
      pidkazka: `Повторення настане, коли $\\frac{\\pi t}{${o.p}}$ зросте на $2\\pi$.`,
      rozviazok: `$\\frac{\\pi t}{${o.p}} = 2\\pi$, звідки $t = 2 \\cdot ${o.p} = ${2 * o.p}$ (${o.chas}).`,
    };
  if (pro === 'myt') {
    // Миті, коли аргумент кратний π/2.
    const i = r.vybir(o.p % 2 ? [2, 4, 6] : [1, 2, 3, 4, 5, 6]);
    const tt = (i * o.p) / 2;
    const v = uChverti(o.f, i);
    const rez = o.c + o.A * v;
    return {
      pytannia: `${o.umova} $${formula}$. Знайди ${{ h: 'висоту', d: 'глибину', T: 'температуру' }[o.zminna]} при $t = ${tt}$.`,
      vidpovid: rez,
      odynytsi: o.od,
      pidkazka: `Підстав $t = ${tt}$ і скороти дріб: під знаком функції буде $${texPi(90 * i)}$.`,
      rozviazok: `$\\frac{${tt}\\pi}{${o.p}} = ${texPi(90 * i)}$, $${texFn(o.f, texPi(90 * i))} = ${v}$. $${o.zminna}(${tt}) = ${o.c} ${o.A < 0 ? '-' : '+'} ${a} \\cdot ${v < 0 ? `(${v})` : v} = ${rez}$.`,
    };
  }
  const rez = pro === 'naib' ? o.c + a : o.c - a;
  return {
    pytannia: `${o.umova} $${formula}$. Яка ${o[pro]}?`,
    vidpovid: ch(rez),
    odynytsi: o.od,
    pidkazka: `${o.f === 'sin' ? 'Синус' : 'Косинус'} змінюється від −1 до 1. Яке з цих значень дає ${pro === 'naib' ? 'найбільший' : 'найменший'} результат?`,
    rozviazok: `${pro === 'naib' ? 'Найбільше' : 'Найменше'} значення буде при $${t} = ${(pro === 'naib') === o.A > 0 ? 1 : -1}$: ${o.c} ${pro === 'naib' ? '+' : '−'} ${a} = ${ch(rez)}.`,
  };
}

export default {
  rivni: ['форма хвилі, головні точки', 'вища, коротша, порівняння', 'корені, зсуви, процеси'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([uznai, holovnaTochka, shchoVTochtsi, zrostaieSpadaie, vyshcheNyzhche])(r);
    if (riven === 2) return r.vybir([uznaiFormulu, uznaiFormulu, vysotaZMalunka, porivniaty, skilkyNuliv, promizhokZrostannia])(r);
    return r.vybir([skilkyKoreniv, skilkyHvyl, zsunuta, cherezTochky, protses, protses])(r);
  },
} satisfies Henerator;
