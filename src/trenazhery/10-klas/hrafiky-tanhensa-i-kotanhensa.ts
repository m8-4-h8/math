// Графіки y = tg x і y = ctg x (Істер, алгебра 10, § 12): упізнати графік, точки на гілці, нулі й асимптоти, вище чи нижче від осі,
// на якому проміжку лежить ціла гілка; порівняння значень на одній гілці й через асимптоту, скільки асимптот, область визначення,
// підняті й перевернуті гілки, графік через точку; скільки коренів має tg x = a, зсунуті графіки й асимптоти, y = tg kx, порівняння
// через період, ліхтар біля стіни й довжина тіні.
import { ch, des, mnozh, nsd, rivnyiDrib, tdes, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { asymptoty, hrafikTanhensa, type Tanhensoida, type TC } from '../tanhensoida.ts';
import { chysloZ, knopkaZ, knopkyZ, texFn, texPi, texPiDrib, TEXF, znach } from '../tochni.ts';

const NAZVA: Record<TC, string> = { tg: 'тангенс', ctg: 'котангенс' };
const ROD: Record<TC, string> = { tg: 'тангенса', ctg: 'котангенса' };
const inshyi = (f: TC): TC => (f === 'tg' ? 'ctg' : 'tg');
const OPYS = 'Графік функції з окремих гілок, асимптоти — пунктиром, поділки на осі x — через π/2';
const vikna: [number, number][] = [[-2, 2], [-1, 3], [-1.5, 2.5], [-0.5, 3.5], [-2.5, 1.5]];
const malunok = (h: Tanhensoida, [vid, do_]: [number, number], chvertky = false) => hrafikTanhensa({ hilky: [h], vid, do: do_, chvertky, opys: OPYS });
/** «y = -\tg\left(x - \frac{\pi}{4}\right) + 1» */
function tex({ f, A = 1, k = 1, b = 0, c = 0 }: Tanhensoida) {
  const kx = `${k === 1 ? '' : k}x`;
  const arh = b ? `\\left(${kx} ${b < 0 ? '-' : '+'} ${texPi(180 * Math.abs(b))}\\right)` : ` ${kx}`;
  return `y = ${A === 1 ? '' : A === -1 ? '-' : A}${TEXF[f]}${arh}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}`;
}
const knopka = (h: Tanhensoida) => `$${tex(h)}$`;
/** Чи є в точці i · π/2 асимптота. */
const asymptota = (f: TC, i: number) => (f === 'tg') === (i % 2 !== 0);
const duzhky = (a: string, b: string, [l, p] = ['(', ')']) => (/frac/.test(a + b) ? `\\left${l}${a};\\, ${b}\\right${p}` : `${l}${a};\\, ${b}${p}`);
/** Проміжок від i · π/2 до j · π/2. */
const mizh = (i: number, j: number) => duzhky(texPi(90 * i), texPi(90 * j));
const vidrizok = (i: number, j: number) => duzhky(texPi(90 * i), texPi(90 * j), ['[', ']']);
/** Кут на «головній» гілці: тангенс — від −90° до 90°, котангенс — від 0° до 180°. */
const naHilku = (f: TC, kut: number) => (f === 'tg' ? kut - 180 * Math.round(kut / 180) : ((kut % 180) + 180) % 180);
/** «$\frac{9\pi}{4} - 2\pi = \frac{\pi}{4}$, » або порожньо, коли кут уже на головній гілці. */
function zsuvNaHilku(f: TC, kut: number) {
  const n = (kut - naHilku(f, kut)) / 180;
  return n ? `Період $\\pi$: $${texPi(kut)} ${n > 0 ? '-' : '+'} ${Math.abs(n) === 1 ? '' : Math.abs(n)}\\pi = ${texPi(naHilku(f, kut))}$. ` : '';
}

// ——— Рівень 1 ———

function uznai(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const A = r.vybir([1, -1]);
  const vsi: Tanhensoida[] = [{ f: 'tg' }, { f: 'tg', A: -1 }, { f: 'ctg' }, { f: 'ctg', A: -1 }];
  const zrostaie = (f === 'tg') === A > 0;
  return {
    pytannia: 'Графік якої функції на малюнку?',
    malunok: malunok({ f, A }, r.vybir(vikna)),
    vidpovid: knopka({ f, A }),
    varianty: vsi.map(knopka),
    pidkazka: 'Подивись на вісь y: графік проходить через точку (0; 0) чи притискається до осі? А потім — гілки йдуть угору чи вниз?',
    rozviazok: `${f === 'tg' ? 'Графік проходить через точку (0; 0), тож це тангенс' : 'Вісь y — асимптота, тож це котангенс'}. Зліва направо гілки ${zrostaie ? 'піднімаються' : 'спускаються'}${A > 0 ? `, як і має бути в ${ROD[f]}` : ': графік перевернуто'}. Це $${tex({ f, A })}$.`,
  };
}

function tochka(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const prosto = r.shans(0.55);
  let kut: number;
  do kut = prosto ? 45 * r.chyslo(-7, 11) : 30 * r.chyslo(-10, 16);
  while (!znach(f, kut) || (!prosto && kut % 90 === 0));
  const v = znach(f, kut)!;
  const k0 = naHilku(f, kut);
  return {
    pytannia: `Точка $\\left(${texPi(kut)};\\, y\\right)$ лежить на графіку функції $y = ${TEXF[f]} x$. Знайди $y$.`,
    ...(prosto ? { vidpovid: ch(chysloZ(v)), nevidome: '$y$' } : { vidpovid: knopkaZ(v), varianty: knopkyZ(r, v) }),
    pidkazka: k0 === kut ? `Обчисли $${texFn(f, texPi(kut))}$: згадай точку кола для цього кута.` : `Гілки повторюються через $\\pi$. Перейди на гілку від $${f === 'tg' ? '-\\frac{\\pi}{2}$ до $\\frac{\\pi}{2}' : '0$ до $\\pi'}$.`,
    rozviazok: `${zsuvNaHilku(f, kut)}$${texFn(f, texPi(k0))} = ${knopkaZ(v).replace(/\$/g, '').replace('−', '-')}$.`,
  };
}

function shchoTam(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const i = r.shans(0.7) ? 2 * r.chyslo(-4, 6) : r.chyslo(-7, 11);
  const kut = 45 * i;
  const v = znach(f, kut);
  const NAZVY = ['нуль', 'асимптота', 'точка на висоті 1', 'точка на висоті −1'];
  const vidp = !v ? NAZVY[1] : !v.z ? NAZVY[0] : v.z > 0 ? NAZVY[2] : NAZVY[3];
  const k0 = naHilku(f, kut);
  const drib = f === 'tg' ? '\\frac{\\sin x}{\\cos x}' : '\\frac{\\cos x}{\\sin x}';
  const zn = f === 'tg' ? '\\cos' : '\\sin';
  return {
    pytannia: `Що на графіку функції $y = ${TEXF[f]} x$ при $x = ${texPi(kut)}$?`,
    vidpovid: vidp,
    varianty: NAZVY,
    pidkazka: `$${TEXF[f]} x = ${drib}$. Асимптота там, де знаменник дорівнює нулю, а нуль — де чисельник.`,
    rozviazok: v
      ? `${zsuvNaHilku(f, kut)}$${texFn(f, texPi(k0))} = ${chysloZ(v)}$, тож це ${vidp}.`
      : `$${zn}${kut < 0 ? (/frac/.test(texPi(kut)) ? `\\left(${texPi(kut)}\\right)` : `(${texPi(kut)})`) : ` ${texPi(kut)}`} = 0$, а на нуль не ділимо. Значення немає, тут асимптота.`,
  };
}

function vyshcheNyzhche(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const i = r.chyslo(-5, 7);
  const kut = 90 * i + 45;
  const plius = chysloZ(znach(f, kut)!) > 0;
  const pivhilky = asymptota(f, i) ? 'Ліворуч асимптота, праворуч нуль' : 'Ліворуч нуль, праворуч асимптота';
  return {
    pytannia: `Як проходить графік $y = ${TEXF[f]} x$ для $${texPi(90 * i)} < x < ${texPi(90 * (i + 1))}$?`,
    vidpovid: plius ? 'вище від осі x' : 'нижче від осі x',
    varianty: ['вище від осі x', 'нижче від осі x'],
    pidkazka: `Обчисли значення посередині, при $x = ${texPi(kut)}$.`,
    rozviazok: `${pivhilky}, між ними знак не змінюється. ${zsuvNaHilku(f, kut)}$${texFn(f, texPi(naHilku(f, kut)))} = ${plius ? 1 : -1}$, тож графік ${plius ? 'вище' : 'нижче'} від осі x.`,
  };
}

function tsilaHilka(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const m = r.chyslo(-2, 3);
  const p = 2 * m + (f === 'tg' ? -1 : 0); // початок гілки, у π/2
  const prav = `$${mizh(p, p + 2)}$`;
  return {
    pytannia: `На якому проміжку лежить рівно одна ціла гілка графіка $y = ${TEXF[f]} x$?`,
    vidpovid: prav,
    varianty: r.peremishaty([prav, `$${mizh(p + 1, p + 3)}$`, `$${mizh(p, p + 1)}$`, `$${mizh(p, p + 4)}$`]),
    pidkazka: `Гілка лежить між двома сусідніми асимптотами. Де ${f === 'tg' ? 'косинус' : 'синус'} дорівнює нулю?`,
    rozviazok: `Асимптоти ${ROD[f]}: $x = ${f === 'tg' ? '\\frac{\\pi}{2} + \\pi n' : '\\pi n'}$, де n ціле. Дві сусідні — $${texPi(90 * p)}$ і $${texPi(90 * (p + 2))}$, між ними одна гілка завдовжки $\\pi$.`,
  };
}

// ——— Рівень 2 ———

const NABL: Record<string, string> = { '-3': '-4{,}71', '-2': '-3{,}14', '-1': '-1{,}57', 0: '0', 1: '1{,}57', 2: '3{,}14', 3: '4{,}71', 4: '6{,}28' };
const zNabl = (i: number) => (i ? `${texPi(90 * i)} \\approx ${NABL[i]}` : '0');
/** tg 1 і tg 1,4 на одній гілці; tg 1 і tg 2 — по різні боки від асимптоти. */
function porivniaty(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const zrostaie = f === 'tg';
  const pytannia = 'Порівняй без калькулятора.';
  if (r.shans(0.55)) {
    // Одна гілка: від p · π/2 до (p + 2) · π/2.
    const p = r.vybir(f === 'tg' ? [-1, 1] : [0, 2, -2]);
    let a: string;
    let b: string;
    let va: number;
    let vb: number;
    let mezhi = `$x = ${texPi(90 * p)}$ і $x = ${texPi(90 * (p + 2))}$`;
    if (r.shans()) {
      const [m, n] = [Math.ceil(((p * Math.PI) / 2 + 0.06) * 10), Math.floor((((p + 2) * Math.PI) / 2 - 0.06) * 10)];
      do [va, vb] = [r.chyslo(m, n), r.chyslo(m, n)];
      while (Math.abs(va - vb) < 2);
      [a, b] = [tdes(va, 1), tdes(vb, 1)];
      mezhi = `$x = ${zNabl(p)}$ і $x = ${zNabl(p + 2)}$`;
    } else {
      const drib = (): [number, number] => {
        for (;;) {
          const d = r.chyslo(5, 12);
          const n = r.chyslo(Math.ceil((p * d) / 2), Math.floor(((p + 2) * d) / 2));
          if (n && nsd(n, d) === 1 && 2 * n > p * d && 2 * n < (p + 2) * d) return [n, d];
        }
      };
      let x = drib();
      let y = drib();
      while (Math.abs(x[0] / x[1] - y[0] / y[1]) < 0.03) [x, y] = [drib(), drib()];
      [va, vb] = [x[0] / x[1], y[0] / y[1]];
      [a, b] = [texPiDrib(...x), texPiDrib(...y)];
    }
    const znak = va < vb === zrostaie ? '<' : '>';
    return {
      pytannia,
      vyraz: `$${texFn(f, a)}$ □ $${texFn(f, b)}$`,
      vidpovid: znak,
      varianty: ['<', '>'],
      pidkazka: `Чи стоїть між цими числами асимптота? Якщо ні, вони на одній гілці, а там ${NAZVA[f]} ${zrostaie ? 'зростає' : 'спадає'}.`,
      rozviazok: `Обидва числа на одній гілці, між асимптотами ${mezhi}. На гілці ${NAZVA[f]} ${zrostaie ? 'зростає: більшому аргументу відповідає більше значення' : 'спадає: більшому аргументу відповідає менше значення'}. $${a} ${va < vb ? '<' : '>'} ${b}$, тож $${texFn(f, a)} ${znak} ${texFn(f, b)}$.`,
    };
  }
  // Різні боки асимптоти: зліва від неї одна чверть, справа — наступна, знаки різні.
  const q = r.vybir(f === 'tg' ? [1, 3, -1] : [2, 0, -2]);
  const vid = (i: number) => (i * Math.PI) / 2;
  const mezha = (x: number, bik: 1 | -1) => (bik > 0 ? Math.ceil((x + 0.02) * 10) : Math.floor((x - 0.02) * 10));
  const livo = r.chyslo(mezha(vid(q - 1), 1), mezha(vid(q), -1));
  const pravo = r.chyslo(mezha(vid(q), 1), mezha(vid(q + 1), -1));
  const obminiaty = r.shans();
  const [x, y] = obminiaty ? [pravo, livo] : [livo, pravo];
  // Тангенс перед асимптотою додатний, після — від'ємний; котангенс навпаки.
  const livoPlius = f === 'tg';
  const znak = obminiaty === livoPlius ? '<' : '>';
  const [tx, ty] = [tdes(x, 1), tdes(y, 1)];
  const stan = (n: number) => `$${texFn(f, tdes(n, 1))} ${(n === livo) === livoPlius ? '>' : '<'} 0$`;
  return {
    pytannia,
    vyraz: `$${texFn(f, tx)}$ □ $${texFn(f, ty)}$`,
    vidpovid: znak,
    varianty: ['<', '>'],
    pidkazka: `Числа — радіани. Чи стоїть між ними асимптота $x = ${texPi(90 * q)}$? Якщо так, порівняй знаки значень.`,
    rozviazok: `Між цими числами асимптота ${q ? `$x = ${zNabl(q)}$` : '$x = 0$'}, тож вони на різних гілках. ${stan(x)}, ${stan(y)}: додатне число більше. Отже, $${texFn(f, tx)} ${znak} ${texFn(f, ty)}$.`,
  };
}

function skilkyAsymptot(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const shcho = r.vybir(['asymptoty', 'nuli'] as const);
  const p = r.chyslo(-4, 2);
  const k = p + r.chyslo(3, 9);
  const ye: number[] = [];
  for (let i = p; i <= k; i++) if (asymptota(f, i) === (shcho === 'asymptoty')) ye.push(i);
  const t = (i: number) => `$${texPi(90 * i)}$`;
  const spysok = ye.length <= 5 ? ye.map(t).join(', ') : `${t(ye[0])}, ${t(ye[1])}, …, ${t(ye[ye.length - 1])}`;
  const de = (shcho === 'asymptoty') === (f === 'tg') ? 'косинус' : 'синус';
  return {
    pytannia: `Скільки ${shcho === 'asymptoty' ? 'асимптот має графік' : 'нулів має функція'} $y = ${TEXF[f]} x$ на проміжку $${vidrizok(p, k)}$? Кінці теж рахуємо.`,
    vidpovid: ye.length,
    pidkazka: `${shcho === 'asymptoty' ? 'Асимптоти' : 'Нулі'} ${ROD[f]} — там, де ${de} дорівнює нулю. Вони йдуть через кожні $\\pi$.`,
    rozviazok: `${shcho === 'asymptoty' ? 'Асимптоти' : 'Нулі'}: ${spysok}. Усього ${ye.length}.`,
  };
}

function neIsnuie(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  // Рівно одне з чотирьох чисел — асимптота; решта — нуль і точки на гілках.
  const i = 2 * r.chyslo(-2, 3) + (f === 'tg' ? 1 : 0);
  const j = 2 * r.chyslo(-2, 3) + (f === 'tg' ? 0 : 1);
  const [m, n] = r.rizni(2, -4, 6).map((x) => 2 * x + 1);
  const vsi = [90 * i, 90 * j, 45 * m, 45 * n];
  const t = (kut: number) => `$${texPi(kut)}$`;
  return {
    pytannia: `Яке з чисел не входить до області визначення функції $y = ${TEXF[f]} x$?`,
    vidpovid: t(90 * i),
    varianty: r.peremishaty(vsi).map(t),
    pidkazka: `${f === 'tg' ? 'У тангенса в знаменнику косинус' : 'У котангенса в знаменнику синус'}. Для якого з цих кутів він дорівнює нулю?`,
    rozviazok: `$${f === 'tg' ? '\\cos' : '\\sin'}${i < 0 ? (/frac/.test(texPi(90 * i)) ? `\\left(${texPi(90 * i)}\\right)` : `(${texPi(90 * i)})`) : ` ${texPi(90 * i)}`} = 0$, тож $${texFn(f, texPi(90 * i))}$ не існує: там асимптота.`,
  };
}

/** Гілки, підняті чи перевернуті: кнопки — типові плутанини. */
function uznaiFormulu(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const c = r.vybir([1, 2, -1, -2]);
  const A = r.vybir([1, 1, -1]);
  const h: Tanhensoida = { f, A, c };
  const kut = f === 'tg' ? 0 : 90;
  const zrostaie = (f === 'tg') === A > 0;
  return {
    pytannia: 'Графік якої функції на малюнку?',
    malunok: malunok(h, r.vybir(vikna.slice(0, 3))),
    vidpovid: knopka(h),
    varianty: r.peremishaty([h, { f, A, c: -c }, { f, A: -A, c }, { f: inshyi(f), A, c }]).map(knopka),
    pidkazka: 'Перевір три речі: де асимптоти, гілки зростають чи спадають, на яку висоту піднявся «нуль» посередині гілки.',
    rozviazok: `Асимптоти ${f === 'tg' ? 'там, де косинус дорівнює нулю, — це тангенс' : 'там, де синус дорівнює нулю, — це котангенс'}. Гілки ${zrostaie ? 'зростають' : 'спадають'}${A > 0 ? '' : ', тож перед функцією мінус'}. При $x = ${texPi(kut)}$ графік на висоті ${ch(c)}, а не 0: усе ${c > 0 ? 'піднялося' : 'опустилося'} на ${Math.abs(c)}. Це $${tex(h)}$.`,
  };
}

/** y = A tg x або y = tg x + c через точку, де тангенс дорівнює 1 чи −1. */
function cherezTochku(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const kut = 45 * (2 * r.chyslo(-3, 4) + 1);
  const v = chysloZ(znach(f, kut)!);
  const zMnozhnykom = r.shans();
  const n = r.krim(-9, 9, [0, 1]);
  const y = zMnozhnykom ? n * v : v + n;
  const bukva = zMnozhnykom ? 'A' : 'c';
  const formula = zMnozhnykom ? `y = A${TEXF[f]} x` : `y = ${TEXF[f]} x + c`;
  return {
    pytannia: `Графік функції $${formula}$ проходить через точку $\\left(${texPi(kut)};\\, ${y}\\right)$. Знайди $${bukva}$.`,
    vidpovid: ch(n),
    nevidome: `$${bukva}$`,
    pidkazka: `Спершу обчисли $${texFn(f, texPi(kut))}$, а тоді підстав координати точки.`,
    rozviazok: `${zsuvNaHilku(f, kut)}$${texFn(f, texPi(naHilku(f, kut)))} = ${v}$. ${zMnozhnykom ? `Маємо $${y} = A \\cdot ${v < 0 ? '(-1)' : 1}$, тож $A = ${n}$.` : `Маємо $${y} = ${v} + c$, тож $c = ${y} ${v < 0 ? '+' : '-'} 1 = ${n}$.`}`,
  };
}

// ——— Рівень 3 ———

/** Кожна гілка проходить через усі висоти, тож tg x = a має на ній рівно один корінь; для порівняння — sin x = a. */
function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(1, 6);
  const a = r.vybir([r.krim(-9, 9, [0]) * 10, r.krim(-99, 99, [0, 10, -10]), r.chyslo(20, 1000) * 10, -r.chyslo(20, 1000) * 10, 0]); // десяті
  const ta = tdes(a, 1);
  if (r.shans(0.18) && Math.abs(a) > 10) {
    const g = r.vybir(['sin', 'cos'] as const);
    return {
      pytannia: `Скільки коренів має рівняння $${TEXF[g]} x = ${ta}$ на проміжку $[0;\\, ${texPi(180 * m)}]$?`,
      vidpovid: 0,
      pidkazka: 'Яких значень узагалі набуває ця функція? Вона обмежена чи ні?',
      rozviazok: `${g === 'sin' ? 'Синус' : 'Косинус'} не буває ${a > 0 ? 'більший за 1' : 'менший від −1'}, тож коренів немає. Це не тангенс: той набуває всіх значень.`,
    };
  }
  const f = r.vybir(['tg', 'ctg'] as const);
  // Проміжок між асимптотами: m цілих гілок.
  const p = 2 * r.chyslo(-2, 2) + (f === 'tg' ? -1 : 0);
  return {
    pytannia: `Скільки коренів має рівняння $${TEXF[f]} x = ${ta}$ на проміжку $${mizh(p, p + 2 * m)}$?`,
    vidpovid: m,
    pidkazka: `Скільки цілих гілок на цьому проміжку? Скільки разів пряма $y = ${ta}$ перетинає кожну з них?`,
    rozviazok: `Гілка ${ROD[f]} проходить через усі висоти, і кожну лише раз, тож на гілці рівно один корінь. Проміжок має довжину $${texPi(180 * m)}$, це ${m} ${mnozh(m, 'гілка', 'гілки', 'гілок')}. Коренів ${m}.`,
  };
}

/** Гілки, зсунуті на π/4: асимптоти теж зсунулися. */
function zsunuta(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const A = r.vybir([1, 1, -1]);
  const s = r.vybir([0.25, -0.25]); // зсув праворуч, у частках π
  const h: Tanhensoida = { f, A, b: -s };
  const bula = f === 'tg' ? 90 : 0;
  // Графік, піднятий на 1, проходить через ті самі точки (0; ±1) і нуль, але асимптоти в нього на старих місцях.
  const pidniata: Tanhensoida = f === 'tg' ? { f, A, c: s > 0 ? -A : A } : { f, A };
  return {
    pytannia: 'Графік якої функції на малюнку?',
    malunok: malunok(h, r.vybir<[number, number]>([[-2, 2], [-1, 3], [-1.5, 2.5]]), true),
    vidpovid: knopka(h),
    varianty: r.peremishaty([h, { f, A, b: s }, pidniata, { f: inshyi(f), A, b: -s }]).map(knopka),
    pidkazka: `Знайди асимптоти. У $y = ${TEXF[f]} x$ одна з них — $x = ${texPi(bula)}$. Куди вона пересунулася? Зсув праворуч — це мінус у дужках.`,
    rozviazok: `Асимптоти стоять посередині між поділками: одна з них $x = ${texPi(bula + 180 * s)}$. Нуль ${ROD[f]} теж зсунувся ${s > 0 ? 'праворуч' : 'ліворуч'} на $\\frac{\\pi}{4}$. Гілки ${(f === 'tg') === A > 0 ? 'зростають' : 'спадають'}. Це $${tex(h)}$.`,
  };
}

/** Найменше додатне x з асимптотою: зсунута функція або y = tg kx. */
function pershaAsymptota(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  let n: number;
  let d: number;
  let arh: string;
  let kroky: string;
  if (r.shans(0.6)) {
    const zn = r.vybir([3, 4, 5, 6, 8]);
    const p = r.vybir(Array.from({ length: zn - 1 }, (_, i) => i + 1).filter((i) => nsd(i, zn) === 1 && 2 * i !== zn));
    const plius = r.shans();
    arh = `\\left(x ${plius ? '+' : '-'} ${texPiDrib(p, zn)}\\right)`;
    // x ± p/zn = z + n, де z = 1/2 або 0: найменше додатне x.
    const z2 = f === 'tg' ? 1 : 0; // подвоєне z
    let ch2 = z2 * zn - (plius ? 2 * p : -2 * p); // x = ch2 / (2 zn)
    let dodaly = 0;
    while (ch2 <= 0) (ch2 += 2 * zn), dodaly++;
    while (ch2 - 2 * zn > 0) (ch2 -= 2 * zn), dodaly--;
    [n, d] = [ch2, 2 * zn];
    const prava = f === 'tg' ? '\\frac{\\pi}{2}' : '0';
    const persha = texPiDrib(...skor(z2 * zn - (plius ? 2 * p : -2 * p), 2 * zn));
    kroky = `$x ${plius ? '+' : '-'} ${texPiDrib(p, zn)} = ${prava}$, звідки $x = ${persha}$.${dodaly ? ` ${dodaly > 0 ? 'Це не додатне число, тож додаємо' : 'Є й менше додатне: віднімаємо'} період $\\pi$: $x = ${texPiDrib(...skor(n, d))}$.` : ''}`;
  } else {
    const k = r.chyslo(2, 9);
    arh = ` ${k}x`;
    [n, d] = f === 'tg' ? [1, 2 * k] : [1, k];
    kroky = `$${k}x = ${f === 'tg' ? '\\frac{\\pi}{2}' : '\\pi'}$, звідки $x = ${texPiDrib(n, d)}$.`;
  }
  const vidp = vidpovidDrib(n, d);
  return {
    pytannia: `Перша праворуч від осі y асимптота графіка $y = ${TEXF[f]}${arh}$ — це пряма $x = \\square\\pi$. Яке число у віконці? Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidp, rivnyiDrib(n, d))}.`,
    vidpovid: vidp,
    perevirka: rivnyiDrib(n, d),
    pidkazka: `${f === 'tg' ? 'Тангенса немає, коли під ним $\\frac{\\pi}{2}$' : 'Котангенса немає, коли під ним 0 або $\\pi$'}, і так через кожні $\\pi$. Прирівняй вираз під функцією.`,
    rozviazok: `${kroky} У віконці ${vidp[0]}.`,
  };
}
const skor = (n: number, d: number): [number, number] => {
  const k = nsd(n, d) || 1;
  return [n / k, d / k];
};

function znaidyK(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const k = r.chyslo(2, 5);
  const vid = r.vybir([0, -1]);
  const n = asymptoty({ f, k }, vid, vid + 2).length;
  return {
    pytannia: `На малюнку — графік функції $y = ${TEXF[f]} kx$ від $${texPi(180 * vid)}$ до $${texPi(180 * (vid + 2))}$. Знайди додатне $k$.`,
    malunok: malunok({ f, k }, [vid, vid + 2]),
    vidpovid: k,
    nevidome: '$k$',
    pidkazka: `Знайди відстань між сусідніми асимптотами: це період, він дорівнює $\\frac{\\pi}{k}$. Скільки гілок уміщується на відрізку завдовжки $\\pi$?`,
    rozviazok: `На відрізку завдовжки $2\\pi$ уміщується ${2 * k} ${mnozh(2 * k, 'період', 'періоди', 'періодів')}${n === 2 * k ? ` (асимптот теж ${n})` : ''}, тож період дорівнює $2\\pi : ${2 * k} = ${texPiDrib(1, k)}$. Отже, $k = ${k}$.`,
  };
}

/** tg 4 і tg 1: спершу відняти період π. */
function porivniatyCherezPeriod(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  // x на одну гілку далі від y; обидва «дійшли» до однієї гілки після віднімання π.
  const [m, n] = f === 'tg' ? [-15, 15] : [1, 30];
  let a: number;
  let b: number;
  do {
    b = r.krim(m, n, [0]);
    a = r.chyslo(m + 32, n + 31);
  } while (Math.abs(a / 10 - Math.PI - b / 10) < 0.12);
  const a0 = a / 10 - Math.PI;
  const [ta, tb, t0] = [tdes(a, 1), tdes(b, 1), tdes(Math.round(a0 * 100), 2)];
  const obminiaty = r.shans();
  const bilshe = a0 > b / 10 === (f === 'tg'); // чи f(a) > f(b)
  const [livo, pravo] = obminiaty ? [tb, ta] : [ta, tb];
  const znak = bilshe !== obminiaty ? '>' : '<';
  return {
    pytannia: 'Порівняй без калькулятора. Числа під знаком функції — радіани.',
    vyraz: `$${texFn(f, livo)}$ □ $${texFn(f, pravo)}$`,
    vidpovid: znak,
    varianty: ['<', '>'],
    pidkazka: `Ці числа на різних гілках. Відніми від більшого період $\\pi \\approx 3{,}14$ — і обидва опиняться на одній.`,
    rozviazok: `$${ta} - \\pi \\approx ${t0}$, а гілки однакові, тож замість ${des(a, 1)} беремо ${des(Math.round(a0 * 100), 2)}. На одній гілці ${NAZVA[f]} ${f === 'tg' ? 'зростає' : 'спадає'}, а $${t0} ${a0 < b / 10 ? '<' : '>'} ${tb}$. Отже, $${texFn(f, livo)} ${znak} ${texFn(f, pravo)}$.`,
  };
}

function likhtar(r: Vypadok): TrenZavdannia {
  const d = r.vybir([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
  const p = r.vybir([8, 12, 16, 20, 24, 32, 40, 48, 60]);
  const umova = `Прожектор стоїть за ${d} м від довгої прямої стіни й рівномірно повертається. Через $t$ секунд світлова пляма на відстані $${d}\\tg\\frac{\\pi t}{${p}}$ метрів від найближчої до прожектора точки стіни.`;
  const pro = r.vybir(['zn', 'chas', 'zv'] as const);
  if (pro === 'zn')
    return {
      pytannia: `${umova} Через скільки секунд пляма вперше зникне, бо промінь стане паралельним стіні?`,
      vidpovid: p / 2,
      odynytsi: 'с',
      pidkazka: 'Плями немає там, де немає тангенса. Яке найменше додатне число має стояти під тангенсом?',
      rozviazok: `Тангенса немає при $\\frac{\\pi t}{${p}} = \\frac{\\pi}{2}$, звідки $t = ${p} : 2 = ${p / 2}$ (с).`,
    };
  if (pro === 'chas')
    return {
      pytannia: `${umova} На якій відстані пляма при $t = ${p / 4}$?`,
      vidpovid: d,
      odynytsi: 'м',
      pidkazka: `Підстав $t = ${p / 4}$ і скороти дріб під тангенсом.`,
      rozviazok: `$\\frac{${p / 4}\\pi}{${p}} = \\frac{\\pi}{4}$, $\\tg\\frac{\\pi}{4} = 1$, тож відстань ${d} · 1 = ${d} (м).`,
    };
  return {
    pytannia: `${umova} Через скільки секунд вона вперше буде на відстані ${d} м?`,
    vidpovid: p / 4,
    odynytsi: 'с',
    pidkazka: `Чому тоді дорівнює тангенс? А для якого кута він такий?`,
    rozviazok: `$${d}\\tg\\frac{\\pi t}{${p}} = ${d}$, тож тангенс дорівнює 1: $\\frac{\\pi t}{${p}} = \\frac{\\pi}{4}$, $t = ${p} : 4 = ${p / 4}$ (с).`,
  };
}

function tin(r: Vypadok): TrenZavdannia {
  const [shcho, h] = r.vybir<[string, number]>([['Стовп', 6], ['Стовп', 8], ['Дерево', 5], ['Дерево', 12], ['Щогла', 15], ['Щогла', 24], ['Вежа', 30], ['Вежа', 40]]);
  const typ = r.vybir([45, 30, 60]);
  const dov = typ === 45 ? `${h}` : typ === 30 ? `${h}\\sqrt{3}` : `\\frac{${h}\\sqrt{3}}{3}`;
  const z = typ === 45 ? '1' : typ === 30 ? '\\sqrt{3}' : '\\frac{\\sqrt{3}}{3}';
  return {
    pytannia: `${shcho} заввишки ${h} м кидає тінь завдовжки $${h}\\ctg\\alpha$ метрів, де α — кут, під яким світить сонце. Знайди α, якщо тінь має довжину $${dov}$ м.`,
    vidpovid: `${typ}°`,
    varianty: ['30°', '45°', '60°'],
    pidkazka: `Поділи довжину тіні на ${h}. Чий це котангенс?`,
    rozviazok: `$\\ctg\\alpha = ${z}$, а $\\ctg ${typ}° = ${z}$. Кут від 0° до 90° лежить на одній гілці, там кожне значення трапляється лише раз, тож α = ${typ}°.`,
  };
}

export default {
  rivni: ['гілки, точки, асимптоти', 'порівняння, підняті гілки', 'корені, зсуви, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([uznai, tochka, tochka, shchoTam, vyshcheNyzhche, tsilaHilka])(r);
    if (riven === 2) return r.vybir([porivniaty, porivniaty, skilkyAsymptot, neIsnuie, uznaiFormulu, cherezTochku])(r);
    return r.vybir([skilkyKoreniv, zsunuta, pershaAsymptota, pershaAsymptota, znaidyK, porivniatyCherezPeriod, likhtar, tin])(r);
  },
} satisfies Henerator;
