// Періодичні функції (Істер, алгебра 10, § 12): період з графіка, значення через кілька періодів, чи періодичний візерунок, які числа
// є періодами, день тижня й година; найменший додатний період sin kx, cos kx, tg kx, ctg kx і навпаки — k за періодом, скільки хвиль
// уміщується, далеке значення з графіка; сума функцій, період з π в аргументі, парність разом з періодом, формула на одному періоді,
// реальні процеси.
import { ch, des, mnozh, nsd, nsk, rivnyiDrib, tdes, tvidpovidDrib, vidpovidDrib, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { lamana, naimenshyi, zNaboru } from '../periodychni.ts';
import { FUNKTSII, TEXF, type Fn } from '../tochni.ts';

type Dr = [number, number];
const skor = ([n, d]: Dr): Dr => {
  const k = nsd(n, d) || 1;
  return [n / k, d / k];
};
const td = ([n, d]: Dr) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);
/** nπ/d для формули: [1, 2] → «\frac{\pi}{2}», [3, 1] → «3\pi». */
const pid = ([n, d]: Dr) => {
  const c = `${n === 1 ? '' : n}\\pi`;
  return d === 1 ? c : `\\frac{${c}}{${d}}`;
};
/** Те саме як дільник: «2\pi : (12\pi)». */
const pidd = (x: Dr) => (x[1] === 1 && x[0] > 1 ? `(${pid(x)})` : pid(x));
/** Відповідь-дріб: будь-який рівний запис. */
function drib(x: Dr) {
  const [n, d] = skor(x);
  return { vidpovid: d === 1 ? n : vidpovidDrib(n, d).slice(0, 1), perevirka: rivnyiDrib(n, d), pokaz: `$${tvidpovidDrib(n, d, false)}$` };
}
/** Аргумент kx, k = n/d: «3x», «\frac{2x}{3}», «-2x». */
const kx = ([n, d]: Dr, buk = 'x') => {
  const m = `${Math.abs(n) === 1 ? '' : Math.abs(n)}${buk}`;
  return (n < 0 ? '-' : '') + (d === 1 ? m : `\\frac{${m}}{${d}}`);
};
/** «y = 3\cos\left(\frac{2x}{3} - 1\right) + 2» */
function zapys(f: Fn, k: Dr, { A = 1, b = 0, c = 0, buk = 'x' } = {}) {
  const a = kx(k, buk);
  const druhyi = b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : '';
  const arh = druhyi || k[0] < 0 ? (k[1] === 1 ? `(${a}${druhyi})` : `\\left(${a}${druhyi}\\right)`) : k[1] === 1 ? ` ${a}` : a;
  return `y = ${A === 1 ? '' : A === -1 ? '-' : A}${TEXF[f]}${arh}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}`;
}
const tangens = (f: Fn) => f === 'tg' || f === 'ctg';
/** Найменший додатний період функції від kx у частках π. */
const periodPi = (f: Fn, [n, d]: Dr): Dr => skor([(tangens(f) ? 1 : 2) * d, Math.abs(n)]);
const osnova = (f: Fn) => (tangens(f) ? '\\pi' : '2\\pi');
const NAZVA_R: Record<Fn, string> = { sin: 'синуса', cos: 'косинуса', tg: 'тангенса', ctg: 'котангенса' };

/** Коефіцієнт біля x: ціле, 1/n або m/n. */
function koefitsiient(r: Vypadok): Dr {
  const typ = r.chyslo(0, 3);
  if (typ <= 1) return [r.chyslo(2, 12), 1];
  if (typ === 2) return [1, r.chyslo(2, 8)];
  for (;;) {
    const [n, d] = [r.chyslo(2, 9), r.chyslo(2, 7)];
    if (nsd(n, d) === 1) return [n, d];
  }
}

/** Набір значень одного періоду: найбільше трапляється один раз, коротшого періоду немає. */
function nabir(r: Vypadok, T: number): number[] {
  for (;;) {
    const z = Array.from({ length: T }, () => r.chyslo(-1, 3));
    const maks = Math.max(...z);
    if (maks < 2 || z.filter((y) => y === maks).length > 1 || !naimenshyi(z) || z.some((y, i) => y === z[(i + 1) % T] && y === z[(i + 2) % T])) continue;
    return z;
  }
}
/** Скільки періодів між a і потрібним x: «17 = 2 + 3 · 5», «−8 = 2 − 2 · 5». */
const cherez = (x: number, a: number, T: number) => {
  const n = (x - a) / T;
  return `$${x} = ${a} ${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 ? '' : `${Math.abs(n)} \\cdot `}${T}$`;
};

// ——— Рівень 1 ———

function periodZHrafika(r: Vypadok): TrenZavdannia {
  const T = r.vybir([2, 3, 3, 4, 4, 5, 5, 6]);
  const z = nabir(r, T);
  const do_ = T === 6 ? 12 : 11;
  const maks = Math.max(...z);
  const v = z.indexOf(maks);
  const vershyny = [v - T, v, v + T, v + 2 * T].filter((x) => x >= -1 && x <= do_).slice(0, 3);
  return {
    pytannia: 'На малюнку — графік періодичної функції. Знайди її найменший додатний період.',
    malunok: lamana(zNaboru(z), 'Графік періодичної функції: ламана з вершинами в цілих точках', { do_ }),
    vidpovid: T,
    pidkazka: 'Знайди найвищу точку і наступну таку саму. Перевір, що між ними вміщується весь візерунок.',
    rozviazok: `Найвищі точки мають абсциси ${vershyny.map((x) => ch(x)).join('; ')} — між сусідніми відстань ${T}, і через стільки ж повторюється весь візерунок. Період дорівнює ${T}.`,
  };
}

function znachennia(r: Vypadok): TrenZavdannia {
  const T = r.chyslo(3, 12);
  const a = r.chyslo(1, T - 1);
  const n = r.vybir([-4, -3, -2, -1, 2, 3, 4, 5, 6]);
  const v = r.krim(-9, 15, [0]);
  const x = a + n * T;
  const f = r.vybir(['f', 'g', 'h']);
  return {
    pytannia: `Функція $${f}$ має період ${T}, $${f}(${a}) = ${v}$. Знайди $${f}(${x})$.`,
    vidpovid: ch(v),
    pidkazka: `${n > 0 ? 'Віднімай' : 'Додавай'} по ${T}, доки не дістанеш ${a}.`,
    rozviazok: `${cherez(x, a, T)}, тож $${f}(${x}) = ${f}(${a}) = ${v}$.`,
  };
}

function chyPeriodychna(r: Vypadok): TrenZavdannia {
  const opys = 'Графік функції: ламана з вершинами в цілих точках';
  const pytannia = 'Візерунок продовжується так само в обидва боки. Чи періодична ця функція?';
  const pidkazka = 'Уяви, що копію графіка посунули праворуч. Чи може вона збігтися з ним усюди? Дивись не лише на форму, а й на висоту.';
  const tak = r.shans();
  if (tak) {
    const T = r.vybir([2, 3, 4, 5]);
    const z = nabir(r, T);
    return {
      pytannia,
      malunok: lamana(zNaboru(z), opys),
      vidpovid: 'так',
      varianty: ['так', 'ні'],
      pidkazka,
      rozviazok: `Через кожні ${T} ${mnozh(T, 'клітинку', 'клітинки', 'клітинок')} повторюється і форма, і висота. Функція періодична, найменший додатний період дорівнює ${T}.`,
    };
  }
  if (r.shans(0.7)) {
    const T = r.vybir([2, 3, 4]);
    const vhoru = r.shans();
    let z = Array.from({ length: T }, (_, i) => (i ? r.chyslo(0, 2) : 0));
    while (z.every((y, i) => !i || y === z[i - 1] + 1) || z.every((y) => !y)) z = Array.from({ length: T }, (_, i) => (i ? r.chyslo(0, 2) : 0));
    const f = zNaboru(z, vhoru ? 1 : -1);
    const zsuv = vhoru ? 0 : 3;
    return {
      pytannia,
      malunok: lamana((x) => f(x) + zsuv, opys, { do_: T === 2 ? 9 : 11 }),
      vidpovid: 'ні',
      varianty: ['так', 'ні'],
      pidkazka,
      rozviazok: `Форма повторюється через ${T}, але щоразу на 1 ${vhoru ? 'вище' : 'нижче'}. Копія ніколи не збіжиться з графіком, тож функція не періодична.`,
    };
  }
  // Розмах росте від осі y: 0, 1, 0, 2, 0, 3…
  const parni = r.shans();
  const f = (x: number) => (Math.abs(x) % 2 === (parni ? 0 : 1) ? Math.floor((Math.abs(x) + 1) / 2) : 0);
  return {
    pytannia,
    malunok: lamana(f, opys, { vid: -4, do_: 7 }),
    vidpovid: 'ні',
    varianty: ['так', 'ні'],
    pidkazka,
    rozviazok: 'Вершини щоразу вищі, тож значення не повторюються. Функція не періодична.',
  };
}

const DNI = ['понеділок', 'вівторок', 'середа', 'четвер', "п'ятниця", 'субота', 'неділя'];
/** Дні тижня й години: повні періоди відкидаємо. */
function kalendar(r: Vypadok): TrenZavdannia {
  if (r.shans(0.6)) {
    const d = r.chyslo(0, 6);
    const n = r.chyslo(15, 150);
    if (n % 7 === 0) return kalendar(r);
    const vidp = (d + n) % 7;
    const inshi = r.peremishaty([1, 2, 5, 6].map((x) => (vidp + x) % 7)).slice(0, 3);
    return {
      pytannia: `Сьогодні ${DNI[d]}. Який день тижня буде через ${n} ${mnozh(n, 'день', 'дні', 'днів')}?`,
      vidpovid: DNI[vidp],
      varianty: [vidp, ...inshi].sort((a, b) => a - b).map((x) => DNI[x]),
      pidkazka: 'Період тижня — 7 днів. Відкинь повні тижні.',
      rozviazok: `${n} = ${Math.floor(n / 7)} · 7 + ${n % 7}. Повні тижні нічого не змінюють, лишається ${n % 7} ${mnozh(n % 7, 'день', 'дні', 'днів')}: ${DNI[vidp]}.`,
    };
  }
  const h = r.chyslo(0, 23);
  const n = r.chyslo(26, 140);
  if (n % 24 === 0) return kalendar(r);
  const rez = (h + n) % 24;
  const lysh = n % 24;
  return {
    pytannia: `Електронний годинник показує ${h}:00. Котру годину він покаже через ${n} год? Запиши число від 0 до 23.`,
    vidpovid: rez,
    pidkazka: 'Період такого годинника — 24 години. Відкинь повні доби.',
    rozviazok: `${n} = ${Math.floor(n / 24)} · 24 + ${lysh}. ${h + lysh < 24 ? `${h} + ${lysh} = ${rez}` : `${h} + ${lysh} − 24 = ${rez}`}, тож на годиннику буде ${rez}:00.`,
  };
}

/** Періоди — кратні найменшого, зокрема й від'ємні. */
function chyPeriod(r: Vypadok): TrenZavdannia {
  const T = r.vybir([4, 6, 8, 10, 12]);
  const tak = r.shans();
  const n = tak ? T * r.vybir([-3, -2, -1, 2, 3, 5, 10]) : r.vybir([T / 2, -T / 2, (3 * T) / 2, T + 1, 2 * T - 1, (5 * T) / 2]);
  return {
    pytannia: `Найменший додатний період функції дорівнює ${T}. Чи є її періодом число ${ch(n)}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Періодами є ${T}, ${2 * T}, ${3 * T}, …, а також −${T}, −${2 * T}, … Чи є серед них це число?`,
    rozviazok: tak ? `${ch(n)} = ${n < 0 ? `(−${Math.abs(n / T)})` : n / T} · ${T} — ціла кількість періодів, тож це теж період.` : `${ch(n)} не ділиться на ${T} без остачі, тож це не період.`,
  };
}

// ——— Рівень 2 ———

function periodTryh(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  let k = koefitsiient(r);
  if (r.shans(0.1)) k = [-k[0], k[1]];
  const A = r.shans(0.4) ? r.vybir([2, 3, 4, 5, 7, -2, -3]) : 1;
  const b = r.shans(0.35) ? r.krim(-5, 5, [0]) : 0;
  const T = periodPi(f, k);
  const modul: Dr = [Math.abs(k[0]), k[1]];
  const zaive = [A !== 1 ? `Множник ${ch(A)} — це лише висота.` : '', b ? 'Доданок у дужках тільки зсуває графік.' : '', k[0] < 0 ? 'Мінус біля x на довжину хвилі не впливає.' : ''].filter(Boolean).join(' ');
  return {
    pytannia: `Найменший додатний період функції $${zapys(f, k, { A, b })}$ дорівнює $\\square\\pi$. Яке число у віконці?`,
    ...drib(T),
    pidkazka: `Найменший додатний період ${NAZVA_R[f]} дорівнює $${osnova(f)}$. Поділи його на число біля x.`,
    rozviazok: `Біля x стоїть $${td(modul)}$. $T = ${osnova(f)} : ${td(modul)} = ${pid(T)}$.${zaive ? ` ${zaive}` : ''}`,
  };
}

function chyPeriodTryh(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = r.vybir(FUNKTSII);
    const k: Dr = r.shans(0.7) ? [r.chyslo(1, 6), 1] : [1, r.chyslo(2, 4)];
    const T = periodPi(f, k);
    // Кандидати — «круглі» частки π.
    const c = r.vybir<Dr>([[1, 2], [1, 1], [3, 2], [2, 1], [3, 1], [4, 1], [1, 3], [2, 3], [1, 4]]);
    const vidn = skor([c[0] * T[1], c[1] * T[0]]);
    const tak = vidn[1] === 1;
    if (r.shans(0.35) && !tak) continue;
    return {
      pytannia: `Чи є число $${pid(c)}$ періодом функції $${zapys(f, k)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: `Знайди найменший додатний період: $${osnova(f)}$ поділи на число біля x. Чи вміщується він у цьому числі ціле число разів?`,
      rozviazok: `Найменший додатний період: $T = ${osnova(f)} : ${td(k)} = ${pid(T)}$. Ділимо: $${pid(c)} : ${pidd(T)} = ${td(vidn)}$ — ${tak ? 'ціле число, тож це період.' : 'не ціле число, тож це не період.'}`,
    };
  }
}

function zaPeriodom(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const k = koefitsiient(r);
  const T = periodPi(f, k);
  return {
    pytannia: `Найменший додатний період функції $y = ${TEXF[f]} kx$ дорівнює $${pid(T)}$. Знайди додатне $k$.`,
    ...drib(k),
    nevidome: '$k$',
    pidkazka: `$T = \\frac{${osnova(f)}}{k}$, тож $k$ — це $${osnova(f)}$, поділене на період.`,
    rozviazok: `$k = ${osnova(f)} : ${pidd(T)} = ${td(k)}$.`,
  };
}

/** Далеке значення: спершу період з графіка, потім відкидаємо періоди. */
function dalekeZHrafika(r: Vypadok): TrenZavdannia {
  const T = r.vybir([3, 4, 5]);
  const z = nabir(r, T);
  const a = r.chyslo(0, T - 1);
  const n = r.vybir([-6, -5, -4, 4, 5, 6, 7, 8, 9, 10]);
  const x = a + n * T;
  return {
    pytannia: `Функція $f$ періодична, на малюнку — частина її графіка. Знайди $f(${x})$.`,
    malunok: lamana(zNaboru(z), 'Графік періодичної функції: ламана з вершинами в цілих точках'),
    vidpovid: ch(z[a]),
    pidkazka: `Спершу знайди період. Потім ${n > 0 ? 'віднімай' : 'додавай'} його, доки не потрапиш на малюнок.`,
    rozviazok: `Візерунок повторюється через ${T}. ${cherez(x, a, T)}, тож $f(${x}) = f(${a}) = ${z[a]}$.`,
  };
}

function kotryiPeriod(r: Vypadok): TrenZavdannia {
  for (;;) {
    const spysok = Array.from({ length: 4 }, () => {
      const f = r.vybir(FUNKTSII);
      const k = koefitsiient(r);
      const A = r.shans(0.3) ? r.chyslo(2, 9) : 1;
      return { t: `$${zapys(f, k, { A })}$`, T: periodPi(f, k) };
    });
    const v = spysok.map((x) => x.T[0] / x.T[1]);
    const najm = r.shans();
    const m = najm ? Math.min(...v) : Math.max(...v);
    if (new Set(v.map((x) => x.toFixed(6))).size < 4) continue;
    const prav = spysok[v.indexOf(m)];
    return {
      pytannia: `У якої з функцій найменший додатний період ${najm ? 'найкоротший' : 'найдовший'}?`,
      vidpovid: prav.t,
      varianty: spysok.map((x) => x.t),
      pidkazka: 'Для синуса й косинуса ділимо $2\\pi$, а для тангенса й котангенса ділимо $\\pi$. Число перед функцією не важить.',
      rozviazok: `Періоди по черзі: ${spysok.map((x) => `$${pid(x.T)}$`).join(', ')}. ${najm ? 'Найкоротший' : 'Найдовший'} із них $${pid(prav.T)}$, це ${prav.t}.`,
    };
  }
}

function skilkyKhvyl(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  for (;;) {
    const k: Dr = r.shans(0.7) ? [r.chyslo(2, 12), 1] : [r.chyslo(1, 5), 2];
    const m = r.vybir([1, 2, 2, 4, 6]); // кінець відрізка mπ
    const hv = skor([m * k[0], 2 * k[1]]);
    if (hv[1] !== 1 || nsd(k[0], k[1]) > 1) continue;
    const T = periodPi(f, k);
    return {
      pytannia: `Скільки повних хвиль графіка $${zapys(f, k)}$ уміщується на відрізку від $0$ до $${pid([m, 1])}$?`,
      vidpovid: hv[0],
      pidkazka: 'Довжина однієї хвилі — це найменший додатний період. Скільки таких довжин у відрізку?',
      rozviazok: `Одна хвиля має довжину $${pid(T)}$. $${pid([m, 1])} : ${pidd(T)} = ${hv[0]}$.`,
    };
  }
}

// ——— Рівень 3 ———

/** Сума: спільний період — найменше спільне кратне. */
function suma(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const [a, b] = r.rizni(2, 2, 12);
    const v = nsk(a, b);
    const [p, q] = r.vybir([['f', 'g'], ['g', 'h'], ['u', 'v']]);
    return {
      pytannia: `Функція $${p}$ має період ${a}, функція $${q}$ — період ${b}. Знайди найменше натуральне число, яке напевно буде періодом їхньої суми.`,
      vidpovid: v,
      pidkazka: `Періодами $${p}$ є ${a}, ${2 * a}, ${3 * a}, …, періодами $${q}$ є ${b}, ${2 * b}, ${3 * b}, … Шукай перше спільне число.`,
      rozviazok: `Обидві функції повторюються через спільне кратне чисел ${a} і ${b}. Найменше з них ${v}: ${v} = ${v / a} · ${a} = ${v / b} · ${b}.`,
    };
  }
  const [a, b] = r.rizni(2, 1, 9);
  const [f, g] = r.vybir<[Fn, Fn]>([['sin', 'cos'], ['cos', 'sin'], ['sin', 'sin'], ['cos', 'cos']]);
  const d = nsd(a, b);
  const T = skor([2, d]);
  const [Ta, Tb] = [periodPi(f, [a, 1]), periodPi(g, [b, 1])];
  return {
    pytannia: `Найменший додатний період функції $${zapys(f, [a, 1])} + ${TEXF[g]} ${kx([b, 1])}$ дорівнює $\\square\\pi$. Яке число у віконці?`,
    ...drib(T),
    pidkazka: 'Знайди період кожного доданка, а потім найменше число, у якому кожен із цих періодів уміщується ціле число разів.',
    rozviazok: `Періоди доданків: $${pid(Ta)}$ і $${pid(Tb)}$. Обидва вміщуються ціле число разів у $${pid(T)}$: ${a / d} і ${b / d} ${mnozh(b / d, 'раз', 'рази', 'разів')}, а в меншому числі — ні.`,
  };
}

/** y = sin(πx/3): період — звичайне число. */
function periodZPi(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const k = r.shans(0.35) ? ([1, 1] as Dr) : koefitsiient(r);
  const T = skor([(tangens(f) ? 1 : 2) * k[1], k[0]]);
  const A = r.shans(0.3) ? r.chyslo(2, 9) : 1;
  const kPi = pid(k);
  return {
    pytannia: `Знайди найменший додатний період функції $${zapys(f, k, { buk: '\\pi x', A })}$.`,
    ...drib(T),
    pidkazka: `Біля x стоїть число $${kPi}$. Поділи на нього $${osnova(f)}$: число $\\pi$ скоротиться.`,
    rozviazok: `$T = ${osnova(f)} : ${pidd(k)} = ${td(T)}$.${A !== 1 ? ` Множник ${A} на період не впливає.` : ''}`,
  };
}

function parnistIPeriod(r: Vypadok): TrenZavdannia {
  const parna = r.shans();
  const T = r.chyslo(4, 14);
  const a = r.chyslo(1, Math.floor((T - 1) / 2));
  const v = r.krim(-12, 12, [0]);
  const n = r.vybir([1, 1, 2, 3, -1, -2]);
  const x = n * T - a;
  const rez = parna ? v : -v;
  const m = Math.abs(n) === 1 ? '' : `${Math.abs(n)} \\cdot `;
  return {
    pytannia: `Функція $f$ ${parna ? 'парна' : 'непарна'} і має період ${T}, $f(${a}) = ${v}$. Знайди $f(${x})$.`,
    vidpovid: ch(rez),
    pidkazka: `${n > 0 ? 'Відніми' : 'Додай'} ${Math.abs(n) === 1 ? 'один період' : `${Math.abs(n)} періоди`}. Вийде −${a}, а далі допоможе ${parna ? 'парність: f(−x) = f(x)' : 'непарність: f(−x) = −f(x)'}.`,
    rozviazok: `$${x} ${n > 0 ? '-' : '+'} ${m}${T} = ${-a}$, тож $f(${x}) = f(${-a})$. Функція ${parna ? 'парна' : 'непарна'}: $f(${-a}) = ${parna ? '' : '-'}f(${a}) = ${rez}$.`,
  };
}

/** Формула дана лише на одному періоді: 0 ≤ x < T. */
function formulaNaPeriodi(r: Vypadok): TrenZavdannia {
  const T = r.chyslo(3, 7);
  const a = r.chyslo(0, T - 1);
  const n = r.vybir([-3, -2, -1, 2, 3, 4, 5, 6]);
  const x = a + n * T;
  const c = r.krim(-6, 6, [0]);
  const m = r.krim(-4, 5, [0, 1, -1]);
  const pm = (k: number) => `${k < 0 ? '-' : '+'} ${Math.abs(k)}`;
  const [formula, chysla, rez] = r.vybir<[string, string, number]>([
    [`x^2 ${pm(c)}`, `${a}^2 ${pm(c)}`, a * a + c],
    [`${m}x ${pm(c)}`, `${m} \\cdot ${a} ${pm(c)}`, m * a + c],
    [`x(${T} - x)`, `${a} \\cdot (${T} - ${a})`, a * (T - a)],
  ]);
  return {
    pytannia: `Функція $f$ має період ${T}, а для $0 \\le x < ${T}$ її задано формулою $f(x) = ${formula}$. Знайди $f(${x})$.`,
    vidpovid: ch(rez),
    pidkazka: `Формула працює лише для чисел від 0 до ${T}. ${n > 0 ? 'Віднімай' : 'Додавай'} по ${T}, доки не потрапиш туди.`,
    rozviazok: `${cherez(x, a, T)}, тож $f(${x}) = f(${a}) = ${chysla} = ${rez}$.`,
  };
}

const PULS: [number, number, number][] = [[48, 125, 2], [50, 12, 1], [60, 10, 1], [75, 8, 1], [80, 75, 2], [100, 6, 1], [120, 5, 1], [150, 4, 1]];
/** Періодичні процеси: колесо огляду, пульс, маятник, світлофор. */
function protses(r: Vypadok): TrenZavdannia {
  const typ = r.chyslo(0, 3);
  if (typ === 0) {
    const T = r.vybir([12, 15, 18, 20, 24, 30]);
    const t = r.chyslo(2, T - 2);
    // Висота як у справжнього колеса: посадка на 2 м, угорі — ще на діаметр вище.
    const h = 2 + Math.round((r.vybir([30, 40, 50, 60]) / 2) * (1 - Math.cos((2 * Math.PI * t) / T)));
    const n = r.chyslo(2, 5);
    return {
      pytannia: `Колесо огляду робить повний оберт за ${T} хв і крутиться без зупинок. Через ${t} хв після старту кабінка була на висоті ${h} м. На якій висоті вона буде через ${t + n * T} хв після старту?`,
      vidpovid: h,
      odynytsi: 'м',
      pidkazka: `Висота повторюється через кожні ${T} хв. Скільки повних обертів між цими моментами?`,
      rozviazok: `${t + n * T} − ${t} = ${n * T}, а це ${n} ${mnozh(n, 'повний оберт', 'повні оберти', 'повних обертів')} по ${T} хв. Кабінка знову на висоті ${h} м.`,
    };
  }
  if (typ === 1) {
    const [n, p, zn] = r.vybir(PULS);
    return {
      pytannia: `${n < 80 ? 'У спокої' : n < 120 ? 'Під час прогулянки' : 'Після пробіжки'} серце б'ється ${n} разів за хвилину. Який період його скорочень у секундах?`,
      vidpovid: des(p, zn),
      odynytsi: 'с',
      pidkazka: 'Період — це час одного удару. У хвилині 60 с.',
      rozviazok: `$60 : ${n} = ${tdes(p, zn)}$ с.`,
    };
  }
  if (typ === 2) {
    const n = r.vybir([10, 20, 25, 40, 50]);
    const p = r.krim(4, 28, [10, 20]); // десяті секунди
    return {
      pytannia: `Маятник зробив ${n} повних коливань за $${tdes(n * p, 1)}$ с. Який період його коливань у секундах?`,
      vidpovid: des(p, 1),
      odynytsi: 'с',
      pidkazka: 'Період — це час одного повного коливання.',
      rozviazok: `$${tdes(n * p, 1)} : ${n} = ${tdes(p, 1)}$ с.`,
    };
  }
  const [z, zh, ch_] = [5 * r.chyslo(4, 10), 5, 5 * r.chyslo(4, 10)];
  const T = z + zh + ch_;
  const kolir = r.vybir(['зелене', 'зелене', 'жовте', 'червоне', 'червоне']);
  const lysh = kolir === 'зелене' ? r.chyslo(3, z - 3) : kolir === 'жовте' ? z + r.chyslo(1, 4) : z + zh + r.chyslo(3, ch_ - 3);
  const n = r.chyslo(2, 9);
  const t = n * T + lysh;
  return {
    pytannia: `Світлофор по колу показує ${z} с зелене світло, ${zh} с жовте, ${ch_} с червоне. Щойно загорілося зелене. Яке світло горітиме через ${t} с?`,
    vidpovid: kolir,
    varianty: ['зелене', 'жовте', 'червоне'],
    pidkazka: `Період світлофора — ${z} + ${zh} + ${ch_} = ${T} с. Відкинь повні періоди.`,
    rozviazok: `${t} = ${n} · ${T} + ${lysh}. На ${lysh}-й секунді циклу ${kolir === 'зелене' ? `ще зелене, бо воно горить перші ${z} с` : kolir === 'жовте' ? `жовте, бо зелене вже згасло (${z} с), а червоне почнеться з ${z + zh}-ї` : `червоне, бо воно починається з ${z + zh}-ї`}.`,
  };
}

/** Скільки разів функція сягає найбільшого значення: кроки по T від першої вершини. */
function skilkyVershyn(r: Vypadok): TrenZavdannia {
  const T = r.chyslo(3, 9);
  const a = r.chyslo(1, T - 1);
  const n = r.chyslo(3, 9);
  const kinets = a + (n - 1) * T + r.chyslo(0, T - 1);
  const ostannia = a + (n - 1) * T;
  const spysok = n <= 4 ? Array.from({ length: n }, (_, i) => a + i * T).join(', ') : `${a}, ${a + T}, …, ${ostannia}`;
  return {
    pytannia: `Функція $f$ має період ${T} і на кожному періоді сягає найбільшого значення лише раз. Уперше для додатного $x$ це стається при $x = ${a}$. Скільки разів функція сягне найбільшого значення на відрізку від 0 до ${kinets}?`,
    vidpovid: n,
    pidkazka: `Наступні такі точки: ${a + T}, ${a + 2 * T}, … Скільки їх не більші за ${kinets}?`,
    rozviazok: `Це точки ${spysok}, а наступна, ${a + n * T}, уже більша за ${kinets}. Усього $(${ostannia} - ${a}) : ${T} + 1 = ${n}$.`,
  };
}

export default {
  rivni: ['період з графіка, далекі значення', 'періоди sin kx і tg kx', 'суми, парність, процеси'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([periodZHrafika, periodZHrafika, znachennia, chyPeriodychna, kalendar, chyPeriod])(r);
    if (riven === 2) return r.vybir([periodTryh, periodTryh, chyPeriodTryh, zaPeriodom, dalekeZHrafika, kotryiPeriod, skilkyKhvyl])(r);
    return r.vybir([suma, periodZPi, parnistIPeriod, formulaNaPeriodi, protses, protses, skilkyVershyn])(r);
  },
} satisfies Henerator;
