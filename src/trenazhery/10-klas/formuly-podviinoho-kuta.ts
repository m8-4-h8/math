// Формули подвійного і половинного кута (Істер, алгебра 10, § 14): згортання з числами й буквами, розписування з віконцем, котрий запис
// правильний, sin 2α чи 2 sin α; sin 2α, cos 2α, tg 2α за однією функцією, квадрат без квадрата, квадрат за cos 2α, sin 2α за сумою;
// половинний кут зі знаком за чвертю, точні значення з коренем у корені, спрощення, кидок м'яча, зведення й подвійний кут, площа, період.
import { ch, des, rivnyiDrib, tdes, VIKNO, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { chomuZnak, deKut, drib, kut, naprykl, skor, td, tdd, znakCos, znakSin, type Dr, type SC } from '../kutChverti.ts';
import { RYMSKI, TEXF, texFn, texPi, texPiDrib, texZ, vidpovidT, znach, type Fn } from '../tochni.ts';

const FUNKTSII_SC = ['sin', 'cos'] as const;
const kv = (n: number) => n * n;
/** Кут k·b: «x», «3x», «2\alpha». */
const kb = (k: number, b: string) => (k === 1 ? b : `${k}${b}`);
/** Квадрат функції: «\sin^2 15°». */
const kvF = (f: Fn, x: string) => `${TEXF[f]}^2 ${x}`;

/** Записи, які згортаються у функцію подвійного кута. */
type Zapys = 'sin' | 'cos' | 'cosS' | 'cosC' | 'tg';
const ZAPYS: Record<Zapys, (x: string) => string> = {
  sin: (x) => `2${texFn('sin', x)}${texFn('cos', x)}`,
  cos: (x) => `${kvF('cos', x)} - ${kvF('sin', x)}`,
  cosS: (x) => `1 - 2${kvF('sin', x)}`,
  cosC: (x) => `2${kvF('cos', x)} - 1`,
  tg: (x) => `\\frac{2${texFn('tg', x)}}{1 - ${kvF('tg', x)}}`,
};
const CHYI: Record<Zapys, Fn> = { sin: 'sin', cos: 'cos', cosS: 'cos', cosC: 'cos', tg: 'tg' };
const NAZVY: Record<Fn, string> = { sin: 'синус', cos: 'косинус', tg: 'тангенс', ctg: 'котангенс' };
const VSI: Zapys[] = ['sin', 'sin', 'cos', 'cosS', 'cosC', 'tg'];
const PIDKAZKA = 'Згадай формули подвійного кута. Котра права частина має такий вигляд?';

// ——— Рівень 1 ———

/** Кути, подвоєння яких є в таблиці: у градусах або [чисельник, знаменник] частки π. */
const KUTY: { g: number; pi: Dr }[] = [
  { g: 15, pi: [1, 12] }, { g: 75, pi: [5, 12] }, { g: 105, pi: [7, 12] }, { g: 165, pi: [11, 12] },
  { g: 22.5, pi: [1, 8] }, { g: 67.5, pi: [3, 8] }, { g: 112.5, pi: [5, 8] },
];
function zhornutyChysla(r: Vypadok): TrenZavdannia {
  const z = r.vybir(VSI);
  const k = r.vybir(KUTY);
  const f = CHYI[z];
  const pi = k.g % 1 !== 0 || r.shans(0.25);
  const x = pi ? texPiDrib(...k.pi) : `${k.g}°`;
  const dva = 2 * k.g;
  const podviinyi = pi ? texPi(dva) : `${dva}°`;
  const v = znach(f, dva)!;
  // Множник беремо лише там, де відповідь ціла чи з половиною: 6 sin 75° cos 75° = 3 sin 150°.
  if (z === 'sin' && v.n === 1 && v.d === 2 && r.shans(0.6)) {
    const m = r.chyslo(2, !pi && k.g > 99 ? 4 : 9); // «10 sin 165° cos 165° =» не вміщується на вузькому телефоні
    const rez = m * v.z; // у половинах
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `$${2 * m}${texFn('sin', x)}${texFn('cos', x)} =$`,
      vidpovid: des(rez * 5, 1),
      pidkazka: `Відокрем двійку: $${2 * m} = ${m} \\cdot 2$. Тоді $2${texFn('sin', x)}${texFn('cos', x)}$ згортається.`,
      rozviazok: `$${m} \\cdot 2${texFn('sin', x)}${texFn('cos', x)} = ${m}${texFn('sin', podviinyi)} = ${m} \\cdot ${v.z < 0 ? `\\left(${texZ(v)}\\right)` : texZ(v)} = ${tdes(rez * 5, 1)}$.`,
    };
  }
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `$${ZAPYS[z](x)} =$`,
    ...vidpovidT(r, f, dva),
    pidkazka: PIDKAZKA,
    rozviazok: `Це ${NAZVY[f]} подвійного кута: $${ZAPYS[z](x)} = ${texFn(f, podviinyi)} = ${texZ(v)}$.`,
  };
}

/** sin 40° = 2 sin □° cos □°. */
function rozpysaty(r: Vypadok): TrenZavdannia {
  const z = r.vybir(VSI);
  const f = CHYI[z];
  if (r.shans(0.7)) {
    const a = r.krim(4, 80, [45]);
    return {
      pytannia: 'Яке число у віконці?',
      vyraz: `$${texFn(f, `${2 * a}°`)} = ${ZAPYS[z]('\\square°')}$`,
      // 2 sin 47° cos 47° = sin 94° = sin 86°: для синуса підходить ще й кут, що доповнює цей до 90°.
      vidpovid: f === 'sin' ? [String(a), String(90 - a)] : a,
      odynytsi: '°',
      pidkazka: 'Ліворуч кут, удвічі більший за той, що праворуч.',
      rozviazok: `$${2 * a}° : 2 = ${a}°$. $${texFn(f, `${2 * a}°`)} = ${ZAPYS[z](`${a}°`)}$.`,
    };
  }
  const k = r.chyslo(2, 12);
  const b = r.vybir(['x', '\\alpha']);
  return {
    pytannia: 'Яке число у віконці?',
    vyraz: `$${texFn(f, `${2 * k}${b}`)} = ${ZAPYS[z](`\\square ${b}`)}$`,
    vidpovid: k,
    nevidome: VIKNO,
    pidkazka: 'Ліворуч кут, удвічі більший за той, що праворуч.',
    rozviazok: `$${2 * k} : 2 = ${k}$. $${texFn(f, `${2 * k}${b}`)} = ${ZAPYS[z](kb(k, b))}$.`,
  };
}

/** 1 − 2 sin² 3x = cos 6x. */
function zhornutyBukvy(r: Vypadok): TrenZavdannia {
  const z = r.vybir(VSI);
  const f = CHYI[z];
  const b = r.vybir(['x', 'x', '\\alpha', '\\beta']);
  const polovyna = r.shans(0.25);
  const k = r.chyslo(1, 7);
  const [x, dva] = polovyna ? [`\\frac{${b}}{2}`, b] : [kb(k, b), kb(2 * k, b)];
  const g: Fn = f === 'sin' ? 'cos' : 'sin';
  const varianty = [texFn(f, dva), texFn(f, x), texFn(g, dva), f === 'tg' ? texFn('ctg', dva) : `2${texFn(f, dva)}`];
  return {
    pytannia: `Згорни вираз $${ZAPYS[z](x)}$.`,
    vidpovid: `$${varianty[0]}$`,
    varianty: r.peremishaty(varianty.map((v) => `$${v}$`)),
    pidkazka: `${PIDKAZKA} Кут подвоюється.`,
    rozviazok: `Це ${NAZVY[f]} подвійного кута, а подвоєне $${x}$ дорівнює $${dva}$. Виходить $${texFn(f, dva)}$.`,
  };
}

/** Котрий із записів дорівнює cos 2α: правильний серед типових помилок. */
function kotryiZapys(r: Vypadok): TrenZavdannia {
  const z = r.vybir(VSI);
  const f = CHYI[z];
  const a = r.krim(5, 80, [30, 45, 60]);
  const [x, dva] = r.vybir([['\\alpha', '2\\alpha'], ['x', '2x'], ['3x', '6x'], [`${a}°`, `${2 * a}°`], [`${a}°`, `${2 * a}°`]]);
  const khybni =
    f === 'sin'
      ? [`2${texFn('sin', x)}`, `${texFn('sin', x)}${texFn('cos', x)}`, `${kvF('sin', x)} - ${kvF('cos', x)}`]
      : f === 'cos'
        ? r.peremishaty([`2${texFn('cos', x)}`, `1 - 2${kvF('cos', x)}`, `2${kvF('sin', x)} - 1`, `${kvF('cos', x)} + ${kvF('sin', x)}`]).slice(0, 3)
        : [`2${texFn('tg', x)}`, `\\frac{2${texFn('tg', x)}}{1 + ${kvF('tg', x)}}`, `\\frac{${kvF('tg', x)}}{1 - 2${texFn('tg', x)}}`];
  return {
    pytannia: `Котрий запис дорівнює $${texFn(f, dva)}$?`,
    vidpovid: `$${ZAPYS[z](x)}$`,
    varianty: r.peremishaty([ZAPYS[z](x), ...khybni].map((v) => `$${v}$`)),
    pidkazka: `Вагаєшся, чи правильна формула, — перевір її на відомих кутах: ${f === 'sin' ? '45° і 90°' : f === 'cos' ? '0° і 90°, а потім 90° і 180°' : '30° і 60°'}.`,
    rozviazok: `Формула ${NAZVY[f]}а подвійного кута: $${texFn(f, dva)} = ${ZAPYS[z](x)}$.`,
  };
}

/** sin 50° і 2 sin 25°: подвоїли кут — не те саме, що подвоїли функцію. */
function podvoiennia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'sin', 'cos', 'tg'] as const);
  const a = f === 'tg' ? r.krim(5, 85, [45]) : r.chyslo(5, 85);
  const x = `${a}°`;
  const rivne = r.shans(0.2); // права частина — справжня формула
  const [l, p] = [texFn(f, `${2 * a}°`), rivne ? ZAPYS[f](x) : `2${texFn(f, x)}`];
  const menshe = f !== 'tg' || a > 45; // функція подвійного кута менша за подвоєну
  const navpaky = r.shans(0.45);
  const znak = rivne ? '=' : menshe === navpaky ? '>' : '<';
  const [zliva, sprava] = navpaky ? [p, l] : [l, p];
  const vysnovok = `$${zliva} ${znak} ${sprava}$`;
  return {
    pytannia: 'Який знак поставити?',
    vyraz: `$${zliva}$ □ $${sprava}$`,
    vidpovid: znak,
    varianty: ['<', '>', '='],
    pidkazka: f === 'tg' && a > 45 && !rivne ? `Кут $${2 * a}°$ — тупий. Який знак у його тангенса?` : `Згадай, як розписати $${l}$ за формулою подвійного кута.`,
    rozviazok: rivne
      ? `Це і є формула ${NAZVY[f]}а подвійного кута: ${vysnovok}.`
      : f === 'sin'
        ? `$${l} = ${ZAPYS.sin(x)}$. Косинус гострого кута менший за 1, тож ${vysnovok}.`
        : f === 'cos'
          ? `$${l} = ${ZAPYS.cosC(x)}$. Квадрат числа, меншого за 1, менший за саме число, та ще й віднімаємо 1. Тож ${vysnovok}.`
          : a < 45
            ? `$${l} = ${ZAPYS.tg(x)}$. Знаменник додатний і менший за 1, тому дріб більший за чисельник: ${vysnovok}.`
            : `$${2 * a}°$ — кут II чверті, його тангенс від'ємний, а $${texFn('tg', x)}$ додатний. Тож ${vysnovok}.`,
  };
}

// ——— Рівень 2 ———

/** sin α чи cos α і чверть → sin 2α. */
function synusPodviinoho(r: Vypadok): TrenZavdannia {
  const k = kut(r, undefined, r.shans(0.75) ? 2 : 4);
  const da = r.vybir(FUNKTSII_SC);
  const insha: SC = da === 'sin' ? 'cos' : 'sin';
  const h2 = k.h * k.h;
  const v = drib([2 * k.sin * k.cos, h2]);
  return {
    pytannia: `$${TEXF[da]}\\alpha = ${td([k[da], k.h])}$, ${deKut(r, k.q)}. Знайди $\\sin 2\\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: '$\\sin 2\\alpha$',
    pidkazka: `Для $\\sin 2\\alpha$ потрібні і синус, і косинус. Знайди $${TEXF[insha]}\\alpha$, знак візьми з чверті.`,
    rozviazok: `${chomuZnak(insha, k.q)}: $${TEXF[insha]}\\alpha = ${td([k[insha], k.h])}$. $\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha = 2 \\cdot ${tdd([k.sin, k.h])} \\cdot ${tdd([k.cos, k.h])} = ${td([2 * k.sin * k.cos, h2])}$.`,
  };
}

/** cos 2α за однією функцією: чверть не потрібна. */
function kosynusPodviinoho(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII_SC);
  const zapys = f === 'sin' ? ZAPYS.cosS('\\alpha') : ZAPYS.cosC('\\alpha');
  const pidkazka = `Вибери той запис $\\cos 2\\alpha$, у якому є лише ${NAZVY[f]}. Чверть знати не треба.`;
  if (r.shans(0.55)) {
    const t = r.krim(-9, 9, [0]); // десяті
    const c = f === 'sin' ? 100 - 2 * t * t : 2 * t * t - 100; // соті
    return {
      pytannia: `$${TEXF[f]}\\alpha = ${tdes(t, 1)}$. Знайди $\\cos 2\\alpha$.`,
      vidpovid: des(c, 2),
      nevidome: '$\\cos 2\\alpha$',
      pidkazka,
      rozviazok: `$\\cos 2\\alpha = ${zapys}$, тож це $${f === 'sin' ? `1 - 2 \\cdot ${tdes(t * t, 2)}` : `2 \\cdot ${tdes(t * t, 2)} - 1`} = ${tdes(c, 2)}$.`,
    };
  }
  const n = r.chyslo(3, 9);
  const m = r.vybir(Array.from({ length: n - 1 }, (_, i) => i + 1).filter((x) => skor([x, n])[1] === n));
  const znak = r.shans(0.7) ? 1 : -1;
  const v: Dr = f === 'sin' ? [n * n - 2 * m * m, n * n] : [2 * m * m - n * n, n * n];
  const vd = drib(v);
  return {
    pytannia: `$${TEXF[f]}\\alpha = ${td([znak * m, n])}$. Знайди $\\cos 2\\alpha$. ${naprykl(vd)}`,
    ...vd,
    nevidome: '$\\cos 2\\alpha$',
    pidkazka,
    rozviazok: `$\\cos 2\\alpha = ${zapys}$, тож це $${f === 'sin' ? `1 - 2 \\cdot ${td([m * m, n * n])}` : `2 \\cdot ${td([m * m, n * n])} - 1`} = ${td(skor(v))}$.`,
  };
}

const TANHENSY: Dr[] = [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 2], [3, 5], [4, 3]];
function tanhensPodviinoho(r: Vypadok): TrenZavdannia {
  const [n, d] = r.vybir(TANHENSY);
  const z = r.shans(0.75) ? 1 : -1;
  const p: Dr = [z * n, d];
  const v = drib([2 * p[0] * d, d * d - n * n]);
  const znam = skor([d * d - n * n, d * d]);
  const chys = skor([2 * p[0], d]);
  return {
    pytannia: `$\\tg\\alpha = ${td(p)}$. Знайди $\\tg 2\\alpha$. ${naprykl(v)}`,
    ...v,
    nevidome: '$\\tg 2\\alpha$',
    pidkazka: 'Чисельник — подвоєний тангенс, знаменник — 1 мінус квадрат тангенса.',
    rozviazok: `Чисельник: $2 \\cdot ${tdd(p)} = ${td(chys)}$. Знаменник: $1 - ${td([n * n, d * d])} = ${td(znam)}$. $\\tg 2\\alpha = ${td(chys)} : ${tdd(znam)} = ${td(skor([2 * p[0] * d, d * d - n * n]))}$.`,
  };
}

/** Пониження степеня: sin² 3x = (1 − cos 6x)/2. */
function bezKvadrata(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII_SC);
  const b = r.vybir(['x', 'x', '\\alpha']);
  const k = r.chyslo(1, 8);
  const polovyna = r.shans(0.25);
  const [x, dva] = polovyna ? [`\\frac{${b}}{2}`, b] : [kb(k, b), kb(2 * k, b)];
  const zapys = (z: string, y: string, d = true) => (d ? `$\\frac{1 ${z} \\cos ${y}}{2}$` : `$1 ${z} \\cos ${y}$`);
  const [z, ne] = f === 'sin' ? ['-', '+'] : ['+', '-'];
  return {
    pytannia: `Запиши без квадрата: $${kvF(f, x)}$.`,
    vidpovid: zapys(z, dva),
    varianty: r.peremishaty([zapys(z, dva), zapys(ne, dva), zapys(z, x), zapys(z, dva, false)]),
    pidkazka: 'Степінь зникає, а кут подвоюється. Де мінус, а де плюс, видно, якщо підставити нуль.',
    rozviazok: `${f === 'sin' ? 'Синус нуля — нуль, тож тут мінус' : 'Косинус нуля — одиниця, тож тут плюс'}, а кут подвоюється: $${kvF(f, x)} = \\frac{1 ${z} \\cos ${dva}}{2}$.`,
  };
}

/** cos 2α → квадрат синуса, косинуса чи тангенса. */
function kvadratZaPodviinym(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = r.chyslo(2, 9);
    const n = r.krim(-(d - 1), d - 1, [0]);
    if (skor([n, d])[1] !== d) continue;
    const f = r.vybir(['sin', 'cos', 'tg'] as const);
    const rez: Dr = f === 'sin' ? [d - n, 2 * d] : f === 'cos' ? [d + n, 2 * d] : [d - n, d + n];
    const [a] = skor(rez);
    if (!a) continue;
    const v = drib(rez);
    const formula = f === 'sin' ? '\\frac{1 - \\cos 2\\alpha}{2}' : f === 'cos' ? '\\frac{1 + \\cos 2\\alpha}{2}' : '\\frac{1 - \\cos 2\\alpha}{1 + \\cos 2\\alpha}';
    const minus = skor([d - n, d]);
    const plius = skor([d + n, d]);
    return {
      pytannia: `$\\cos 2\\alpha = ${td([n, d])}$. Знайди $${kvF(f, '\\alpha')}$. ${skor(rez)[1] === 1 ? '' : naprykl(v)}`.trimEnd(),
      ...v,
      nevidome: `$${kvF(f, '\\alpha')}$`,
      pidkazka: `Формула пониження степеня: $${kvF(f, '\\alpha')} = ${formula}$.`,
      rozviazok: `$${kvF(f, '\\alpha')} = ${formula}$. ${f === 'tg' ? `Чисельник: $1 - ${tdd([n, d])} = ${td(minus)}$, знаменник: $1 + ${tdd([n, d])} = ${td(plius)}$. Частка: $${td(minus)} : ${td(plius)} = ${td(skor(rez))}$.` : `Чисельник: $1 ${f === 'sin' ? '-' : '+'} ${tdd([n, d])} = ${td(f === 'sin' ? minus : plius)}$. Половина: $${td(f === 'sin' ? minus : plius)} : 2 = ${td(skor(rez))}$.`}`,
    };
  }
}

/** sin α + cos α = 1/2 → sin 2α = −3/4. */
function podviinyiZaSumoiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = r.chyslo(2, 7);
    const n = r.chyslo(1, Math.floor(1.4 * d));
    if (skor([n, d])[1] !== d || n === d) continue;
    const suma = r.shans(0.6);
    const z = suma && n < d && r.shans(0.25) ? -1 : 1;
    const rez: Dr = suma ? [n * n - d * d, d * d] : [d * d - n * n, d * d];
    const v = drib(rez);
    const l = `\\sin\\alpha ${suma ? '+' : '-'} \\cos\\alpha`;
    return {
      pytannia: `$${l} = ${td([z * n, d])}$. Знайди $\\sin 2\\alpha$. ${naprykl(v)}`,
      ...v,
      nevidome: '$\\sin 2\\alpha$',
      pidkazka: 'Піднеси рівність до квадрата. Сума квадратів синуса й косинуса — 1, а подвоєний добуток — це $\\sin 2\\alpha$.',
      rozviazok: `$(${l})^2 = 1 ${suma ? '+' : '-'} \\sin 2\\alpha$, а праворуч $${td([n * n, d * d])}$. Тож $\\sin 2\\alpha$ — це $${suma ? `${td([n * n, d * d])} - 1` : `1 - ${td([n * n, d * d])}`} = ${td(skor(rez))}$.`,
    };
  }
}

// ——— Рівень 3 ———

/** Межі кута: «270° < α < 360°» або через π; `i` — номер чверті від нуля, може бути й понад повний оберт. */
const mezhi = (krok: number, i: number, b: string, pi: boolean) => {
  const t = (g: number) => (pi ? texPi(g) : `${g}°`);
  return `${t(krok * i)} < ${b} < ${t(krok * (i + 1))}`;
};
/** cos α і межі → функція половинного кута зі знаком. */
function polovynnyi(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos', 'cos', 'tg'] as const);
  const [m, n] =
    f === 'tg'
      ? r.vybir([[1, 2], [1, 3], [2, 3], [3, 2], [2, 1], [3, 1], [1, 4], [3, 4]])
      : r.vybir([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [5, 13], [12, 13]]);
  // Гострий кут із таким значенням, далі половинний кут у чверті q і сам α = 2 · половинний.
  const rho = (f === 'sin' ? Math.asin(m / n) : f === 'cos' ? Math.acos(m / n) : Math.atan(m / n)) * (180 / Math.PI);
  const q = r.vybir([1, 2, 2, 2, 3, 4]);
  const theta = [rho, 180 - rho, 180 + rho, 360 - rho][q - 1];
  const i = Math.floor((2 * theta) / 90);
  const cosA: Dr = skor(f === 'sin' ? [n * n - 2 * m * m, n * n] : f === 'cos' ? [2 * m * m - n * n, n * n] : [n * n - m * m, n * n + m * m]);
  const znak = f === 'sin' ? znakSin(q) : f === 'cos' ? znakCos(q) : znakSin(q) * znakCos(q);
  const pi = r.shans(0.55);
  const v = drib([znak * m, n]);
  const a2 = '\\frac{\\alpha}{2}';
  const kvadrat = f === 'sin' ? `\\frac{1 - ${tdd(cosA)}}{2}` : f === 'cos' ? `\\frac{1 + ${tdd(cosA)}}{2}` : `\\frac{1 - ${tdd(cosA)}}{1 + ${tdd(cosA)}}`;
  const formula = f === 'sin' ? '\\frac{1 - \\cos\\alpha}{2}' : f === 'cos' ? '\\frac{1 + \\cos\\alpha}{2}' : '\\frac{1 - \\cos\\alpha}{1 + \\cos\\alpha}';
  return {
    pytannia: `$\\cos\\alpha = ${td(cosA)}$, $${mezhi(90, i, '\\alpha', pi)}$. Знайди $${TEXF[f]}${a2}$. ${n === 1 ? '' : naprykl(v)}`.trimEnd(),
    ...v,
    nevidome: `$${TEXF[f]}${a2}$`,
    pidkazka: `Формула дає квадрат: $${TEXF[f]}^2${a2} = ${formula}$. Знак бери за чвертю, у якій лежить $${a2}$: поділи межі навпіл.`,
    rozviazok: `$${TEXF[f]}^2${a2} = ${formula} = ${kvadrat} = ${td([m * m, n * n])}$. Межі навпіл: $${mezhi(45, i, a2, pi)}$. ${
      f === 'tg' ? `${RYMSKI[q]} чверть, координати точки ${znak > 0 ? 'одного знака, тож тангенс додатний' : "різних знаків, тож тангенс від'ємний"}` : chomuZnak(f, q, a2)
    }. Отже, $${TEXF[f]}${a2} = ${td([znak * m, n])}$.`,
  };
}

/** ±√(2 ± √n)/2. */
const texKK = (s: number, z: number, n: number) => `${s < 0 ? '-' : ''}\\frac{\\sqrt{2 ${z > 0 ? '+' : '-'} \\sqrt{${n}}}}{2}`;
function koriniVKoreni(r: Vypadok): TrenZavdannia {
  const k = r.vybir(KUTY);
  const f = r.vybir(FUNKTSII_SC);
  const pi = k.g % 1 !== 0 || r.shans(0.35);
  const x = pi ? texPiDrib(...k.pi) : `${k.g}°`;
  const dva = 2 * k.g;
  const podv = pi ? texPi(dva) : `${dva}°`;
  const c = znach('cos', dva)!; // ±√3/2 або ±√2/2
  const zv = f === 'sin' ? -c.z : c.z; // знак усередині кореня
  const s = f === 'sin' || k.g < 90 ? 1 : -1;
  const insha = c.n === 3 ? 2 : 3;
  return {
    pytannia: 'Знайди точне значення.',
    vyraz: `$${texFn(f, x)} =$`,
    vidpovid: `$${texKK(s, zv, c.n)}$`,
    varianty: r.peremishaty([texKK(s, zv, c.n), texKK(s, -zv, c.n), texKK(s, zv, insha), s > 0 ? texKK(s, -zv, insha) : texKK(1, zv, c.n)].map((t) => `$${t}$`)),
    pidkazka: `Цей кут удвічі менший за $${podv}$. Формула половинного кута: $${f === 'sin' ? '\\sin^2\\frac{\\alpha}{2} = \\frac{1 - \\cos\\alpha}{2}' : '\\cos^2\\frac{\\alpha}{2} = \\frac{1 + \\cos\\alpha}{2}'}$.`,
    rozviazok: `$${kvF(f, x)} = \\frac{1 ${f === 'sin' ? '-' : '+'} ${texFn('cos', podv)}}{2}$, а $${texFn('cos', podv)} = ${texZ(c)}$. Тож квадрат дорівнює $\\frac{2 ${zv > 0 ? '+' : '-'} \\sqrt{${c.n}}}{4}$. Кут ${k.g < 90 ? 'гострий' : 'тупий'}, ${NAZVY[f]} ${s > 0 ? 'додатний' : "від'ємний"}: $${texKK(s, zv, c.n)}$.`,
  };
}

/** Вирази, які спрощуються через подвійний кут. b — кут, b2, b4 — удвічі й учетверо більший. */
const SPROSHCHENNIA: ((b: string, b2: string, b4: string) => { v: string; prav: string; inshi: string[]; khid: string })[] = [
  (b, b2) => ({ v: `\\frac{\\sin ${b2}}{\\cos ${b}}`, prav: `2\\sin ${b}`, inshi: [`2\\cos ${b}`, `\\sin ${b}`, `\\tg ${b2}`], khid: `$\\sin ${b2} = 2\\sin ${b}\\cos ${b}$, скорочуємо на $\\cos ${b}$` }),
  (b, b2) => ({ v: `\\frac{\\sin ${b2}}{\\sin ${b}}`, prav: `2\\cos ${b}`, inshi: [`2\\sin ${b}`, `2`, `\\cos ${b}`], khid: `$\\sin ${b2} = 2\\sin ${b}\\cos ${b}$, скорочуємо на $\\sin ${b}$` }),
  (b, b2) => ({ v: `\\frac{\\sin ${b2}}{2\\cos^2 ${b}}`, prav: `\\tg ${b}`, inshi: [`\\ctg ${b}`, `\\sin ${b}`, `2\\tg ${b}`], khid: `$\\sin ${b2} = 2\\sin ${b}\\cos ${b}$, скорочуємо на $2\\cos ${b}$, лишається $\\frac{\\sin ${b}}{\\cos ${b}}$` }),
  (b, b2) => ({ v: `\\frac{\\sin ${b2}}{2\\sin^2 ${b}}`, prav: `\\ctg ${b}`, inshi: [`\\tg ${b}`, `\\cos ${b}`, `2\\ctg ${b}`], khid: `$\\sin ${b2} = 2\\sin ${b}\\cos ${b}$, скорочуємо на $2\\sin ${b}$, лишається $\\frac{\\cos ${b}}{\\sin ${b}}$` }),
  (b, b2) => ({ v: `\\frac{1 - \\cos ${b2}}{\\sin ${b2}}`, prav: `\\tg ${b}`, inshi: [`\\ctg ${b}`, `\\tg ${b2}`, `\\sin ${b}`], khid: `$1 - \\cos ${b2} = 2\\sin^2 ${b}$, $\\sin ${b2} = 2\\sin ${b}\\cos ${b}$, скорочуємо на $2\\sin ${b}$` }),
  (b, b2) => ({ v: `\\frac{1 + \\cos ${b2}}{\\sin ${b2}}`, prav: `\\ctg ${b}`, inshi: [`\\tg ${b}`, `\\ctg ${b2}`, `\\cos ${b}`], khid: `$1 + \\cos ${b2} = 2\\cos^2 ${b}$, $\\sin ${b2} = 2\\sin ${b}\\cos ${b}$, скорочуємо на $2\\cos ${b}$` }),
  (b, b2) => ({ v: `(\\sin ${b} + \\cos ${b})^2 - 1`, prav: `\\sin ${b2}`, inshi: ['0', `\\cos ${b2}`, `\\sin ${b}\\cos ${b}`], khid: `Квадрат суми: $\\sin^2 ${b} + 2\\sin ${b}\\cos ${b} + \\cos^2 ${b} = 1 + \\sin ${b2}$` }),
  (b, b2) => ({ v: `1 - (\\sin ${b} - \\cos ${b})^2`, prav: `\\sin ${b2}`, inshi: ['0', `-\\sin ${b2}`, `\\cos ${b2}`], khid: `Квадрат різниці: $\\sin^2 ${b} - 2\\sin ${b}\\cos ${b} + \\cos^2 ${b} = 1 - \\sin ${b2}$` }),
  (b, b2) => ({ v: `\\cos^4 ${b} - \\sin^4 ${b}`, prav: `\\cos ${b2}`, inshi: ['1', `\\cos^2 ${b2}`, `\\sin ${b2}`], khid: `Різниця квадратів: $(\\cos^2 ${b} - \\sin^2 ${b})(\\cos^2 ${b} + \\sin^2 ${b})$, а друга дужка дорівнює 1` }),
  (b, b2) => ({ v: `\\frac{\\cos ${b2}}{\\cos ${b} - \\sin ${b}}`, prav: `\\cos ${b} + \\sin ${b}`, inshi: [`\\cos ${b} - \\sin ${b}`, '1', `\\sin ${b2}`], khid: `$\\cos ${b2} = (\\cos ${b} - \\sin ${b})(\\cos ${b} + \\sin ${b})$, скорочуємо на першу дужку` }),
  (b, b2) => ({ v: `\\frac{\\cos ${b2}}{\\cos ${b} + \\sin ${b}}`, prav: `\\cos ${b} - \\sin ${b}`, inshi: [`\\cos ${b} + \\sin ${b}`, '1', `\\cos ${b}`], khid: `$\\cos ${b2} = (\\cos ${b} - \\sin ${b})(\\cos ${b} + \\sin ${b})$, скорочуємо на другу дужку` }),
  (b, b2) => ({ v: `\\cos ${b2} + 2\\sin^2 ${b}`, prav: '1', inshi: ['0', '2', `\\cos^2 ${b}`], khid: `$\\cos ${b2} = 1 - 2\\sin^2 ${b}$, квадрати знищуються` }),
  (b, b2) => ({ v: `\\cos ${b2} + \\sin^2 ${b}`, prav: `\\cos^2 ${b}`, inshi: ['1', `\\sin^2 ${b}`, `-\\cos^2 ${b}`], khid: `$\\cos ${b2} = \\cos^2 ${b} - \\sin^2 ${b}$, квадрати синуса знищуються` }),
  (b, b2) => ({ v: `\\cos^2 ${b} - \\cos ${b2}`, prav: `\\sin^2 ${b}`, inshi: ['1', `\\cos^2 ${b}`, `-\\sin^2 ${b}`], khid: `$\\cos ${b2} = \\cos^2 ${b} - \\sin^2 ${b}$, віднімаємо, і квадрати косинуса знищуються` }),
  (b, b2, b4) => ({ v: `4\\sin ${b}\\cos ${b}\\cos ${b2}`, prav: `\\sin ${b4}`, inshi: [`\\sin ${b2}`, `2\\sin ${b4}`, `\\cos ${b4}`], khid: `$4\\sin ${b}\\cos ${b} = 2\\sin ${b2}$, а $2\\sin ${b2}\\cos ${b2}$ — знову синус подвійного кута` }),
  (b, b2) => ({ v: `4\\sin^2 ${b}\\cos^2 ${b}`, prav: `\\sin^2 ${b2}`, inshi: [`\\sin ${b2}`, `2\\sin^2 ${b2}`, '4'], khid: `Це $(2\\sin ${b}\\cos ${b})^2$, квадрат синуса подвійного кута` }),
];
function sprostyty(r: Vypadok): TrenZavdannia {
  const b = r.vybir(['\\alpha', '\\alpha', '\\beta', 'x']);
  const k = r.vybir([1, 1, 1, 2, 3]);
  const { v, prav, inshi, khid } = r.vybir(SPROSHCHENNIA)(kb(k, b), kb(2 * k, b), kb(4 * k, b));
  const knopka = (t: string) => (/^\d$/.test(t) ? t : `$${t}$`);
  return {
    pytannia: `Спрости вираз $${v}$.`,
    vidpovid: knopka(prav),
    varianty: r.peremishaty([prav, ...inshi].map(knopka)),
    pidkazka: v.includes(` ${kb(2 * k, b)}`)
      ? 'Замість функції подвійного кута підстав потрібну формулу. Для косинуса вибери запис, після якого найбільше скоротиться.'
      : 'Спершу алгебра: квадрат суми чи різниці, різниця квадратів, квадрат добутку. Потім шукай подвійний кут.',
    rozviazok: `${khid}. Виходить ${knopka(prav)}.`,
  };
}

function kydok(r: Vypadok): TrenZavdannia {
  const shcho = r.vybir(["М'яч кинули", 'Камінець кинули', 'Струмінь води випустили']);
  if (r.shans(0.5)) {
    const a = r.krim(12, 78, [45]);
    return {
      pytannia: `${shcho} під кутом $${a}°$ до землі. Без опору повітря дальність дорівнює $\\frac{v^2\\sin 2\\alpha}{g}$. При якому ще гострому куті й тій самій швидкості дальність буде така сама?`,
      vidpovid: 90 - a,
      odynytsi: '°',
      pidkazka: `$2\\alpha = ${2 * a}°$. Синус якого ще кута між $0°$ і $180°$ такий самий?`,
      rozviazok: `$\\sin ${2 * a}° = \\sin(180° - ${2 * a}°) = \\sin ${180 - 2 * a}°$. Тож $2\\alpha = ${180 - 2 * a}°$, а $\\alpha = ${90 - a}°$.`,
    };
  }
  const v = r.vybir([10, 20, 30, 40, 50, 60]);
  const a = r.vybir([15, 15, 75, 45]);
  const s = v * v / 10; // v²/g
  const rez = a === 45 ? s : s / 2;
  return {
    pytannia: `${shcho} зі швидкістю $${v}$ м/с під кутом $${a}°$ до землі. Без опору повітря дальність дорівнює $\\frac{v^2\\sin 2\\alpha}{g}$. Скільки це метрів? Візьми $g = 10$ м/с².`,
    vidpovid: ch(rez),
    odynytsi: 'м',
    pidkazka: 'Спершу подвой кут, а вже потім бери синус.',
    rozviazok: `$2\\alpha = ${2 * a}°$, $\\sin ${2 * a}° = ${a === 45 ? '1' : '0{,}5'}$. $${v * v} \\cdot ${a === 45 ? '1' : '0{,}5'} : 10 = ${rez}$ (м).`,
  };
}

/** Добуток, який після зведення стає ±sin α cos α: [запис, знак, хід]. */
const ZVESTY: [string, number, string][] = [
  ['\\sin\\left(\\frac{3\\pi}{2} - \\alpha\\right)\\sin\\alpha', -1, '\\sin\\left(\\frac{3\\pi}{2} - \\alpha\\right) = -\\cos\\alpha'],
  ['\\cos\\left(\\frac{\\pi}{2} + \\alpha\\right)\\cos\\alpha', -1, '\\cos\\left(\\frac{\\pi}{2} + \\alpha\\right) = -\\sin\\alpha'],
  ['\\cos\\left(\\frac{\\pi}{2} - \\alpha\\right)\\cos\\alpha', 1, '\\cos\\left(\\frac{\\pi}{2} - \\alpha\\right) = \\sin\\alpha'],
  ['\\sin(\\pi - \\alpha)\\cos\\alpha', 1, '\\sin(\\pi - \\alpha) = \\sin\\alpha'],
  ['\\sin(\\pi + \\alpha)\\cos\\alpha', -1, '\\sin(\\pi + \\alpha) = -\\sin\\alpha'],
  ['\\cos(\\pi - \\alpha)\\sin\\alpha', -1, '\\cos(\\pi - \\alpha) = -\\cos\\alpha'],
  ['\\cos(2\\pi - \\alpha)\\sin\\alpha', 1, '\\cos(2\\pi - \\alpha) = \\cos\\alpha'],
  ['\\sin\\left(\\frac{\\pi}{2} + \\alpha\\right)\\sin\\alpha', 1, '\\sin\\left(\\frac{\\pi}{2} + \\alpha\\right) = \\cos\\alpha'],
];
function zvestyIPodvoity(r: Vypadok): TrenZavdannia {
  const [v, znak, khid] = r.vybir(ZVESTY);
  const k = 2 * r.chyslo(1, 10);
  const a = r.vybir([15, 15, 75, 105, 165]);
  const s = a < 90 ? 1 : -1; // sin 2α = ±1/2
  const rez = znak * s * k * 25; // соті: k/2 · 1/2
  const m = (znak * k) / 2;
  const km = m === 1 ? '' : m === -1 ? '-' : String(m);
  return {
    pytannia: `Знайди значення виразу $${k}${v}$, якщо $\\alpha = ${a}°$.`,
    vidpovid: des(rez, 2),
    pidkazka: 'Спершу формула зведення, потім $2\\sin\\alpha\\cos\\alpha = \\sin 2\\alpha$. Кут підставляй у кінці.',
    rozviazok: `$${khid}$, тож вираз дорівнює $${km}\\sin 2\\alpha$. $\\sin ${2 * a}° = ${s < 0 ? '-' : ''}0{,}5$, і виходить $${m} \\cdot ${s < 0 ? '(-0{,}5)' : '0{,}5'} = ${tdes(rez, 2)}$.`,
  };
}

/** Трикутник зі сторонами a, b і кутом 2α між ними. */
function ploshchaTrykutnyka(r: Vypadok): TrenZavdannia {
  const t = r.vybir([[3, 4, 5], [4, 3, 5], [3, 4, 5], [5, 12, 13], [12, 5, 13]]);
  const [s, c, h] = t;
  const [m, n] = h === 5 ? [r.chyslo(1, 5), r.chyslo(1, 5)] : [1, r.chyslo(1, 3)];
  const [a, b] = [h * m, h * n];
  const da = r.vybir(FUNKTSII_SC);
  const rez = m * n * s * c; // ½ · a · b · 2sc/h²
  return {
    pytannia: `Дві сторони трикутника — ${a} см і ${b} см, кут між ними $2\\alpha$, а $${TEXF[da]}\\alpha = ${td([da === 'sin' ? s : c, h])}$. Знайди площу трикутника.`,
    vidpovid: rez,
    odynytsi: 'см²',
    pidkazka: 'Площа — половина добутку сторін на синус кута між ними. Кут α гострий, бо $2\\alpha < 180°$.',
    rozviazok: `$${da === 'sin' ? '\\cos' : '\\sin'}\\alpha = ${td([da === 'sin' ? c : s, h])}$, $\\sin 2\\alpha = 2 \\cdot ${td([s, h])} \\cdot ${td([c, h])} = ${td([2 * s * c, h * h])}$. $\\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${td([2 * s * c, h * h])} = ${rez}$ (см²).`,
  };
}

/** Період квадрата й найбільше значення добутку: спершу згорнути. */
function periodIMezhi(r: Vypadok): TrenZavdannia {
  if (r.shans(0.5)) {
    const f = r.vybir(FUNKTSII_SC);
    const [n, d] = r.vybir<Dr>([[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [1, 2], [1, 3], [1, 4], [3, 2], [5, 2]]);
    const x = d === 1 ? kb(n, 'x') : `\\frac{${kb(n, 'x')}}{${d}}`;
    const dva = skor([2 * n, d]);
    const x2 = dva[1] === 1 ? kb(dva[0], 'x') : `\\frac{${kb(dva[0], 'x')}}{${dva[1]}}`;
    const v = drib([d, n]);
    return {
      pytannia: `Найменший додатний період функції $y = ${kvF(f, x)}$ дорівнює $\\square\\pi$. Яке число у віконці?${n === 1 ? '' : ` ${naprykl(v)}`}`,
      ...v,
      perevirka: rivnyiDrib(d, n),
      nevidome: VIKNO,
      pidkazka: 'Позбудься квадрата формулою пониження степеня. Далі ділимо $2\\pi$ на число біля x.',
      rozviazok: `$${kvF(f, x)} = \\frac{1 ${f === 'sin' ? '-' : '+'} \\cos ${x2}}{2}$. Період косинуса: $2\\pi : ${td(dva)} = ${texPiDrib(...skor([d, n]))}$.`,
    };
  }
  const k = 2 * r.chyslo(1, 8);
  const c = r.krim(-6, 6, [0]);
  const max = r.shans(0.6);
  const rez = (max ? k : -k) / 2 + c;
  const kk = k / 2;
  return {
    pytannia: `Яке ${max ? 'найбільше' : 'найменше'} значення має функція $y = ${k}\\sin x\\cos x ${c > 0 ? '+' : '-'} ${Math.abs(c)}$?`,
    vidpovid: ch(rez),
    pidkazka: 'Синус і косинус не бувають одиницею водночас. Спершу згорни добуток у синус подвійного кута.',
    rozviazok: `$${k}\\sin x\\cos x = ${kk === 1 ? '' : kk}\\sin 2x$, а це число від $${-kk}$ до $${kk}$. ${max ? 'Найбільше' : 'Найменше'} значення функції: $${max ? kk : -kk} ${c > 0 ? '+' : '-'} ${Math.abs(c)} = ${rez}$.`,
  };
}

export default {
  rivni: ['впізнати формулу', 'подвійний кут за однією функцією', 'половинний кут, спрощення, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zhornutyChysla, zhornutyChysla, rozpysaty, zhornutyBukvy, zhornutyBukvy, kotryiZapys, podvoiennia])(r);
    if (riven === 2) return r.vybir([synusPodviinoho, synusPodviinoho, kosynusPodviinoho, kosynusPodviinoho, tanhensPodviinoho, bezKvadrata, kvadratZaPodviinym, podviinyiZaSumoiu])(r);
    return r.vybir([polovynnyi, polovynnyi, koriniVKoreni, sprostyty, sprostyty, kydok, zvestyIPodvoity, ploshchaTrykutnyka, periodIMezhi])(r);
  },
} satisfies Henerator;
