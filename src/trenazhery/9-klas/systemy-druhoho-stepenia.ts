// Системи рівнянь другого степеня (Істер, алгебра 9, § 13): чи є пара розв'язком, спосіб підстановки (пряма з
// параболою, гіперболою чи колом), степінь рівняння (зокрема «другого» лише з вигляду), y шукаємо з лінійного
// рівняння, кількість розв'язків за малюнком, спосіб додавання, система «сума й добуток», коло з гіперболою.
import { nsd, skilky, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex as texM, tz, vd } from '../alhebra.ts';
import { liva } from '../kvadratni.ts';
import { F, hrafikSystemySvg, spilniTochky, zapysTekst, zapysTex, type Kryva } from '../kryvi.ts';
import { para } from '../systemy.ts';

const sys = (a: string, b: string) => `\\begin{cases} ${a} \\\\ ${b} \\end{cases}`;
const tp = ([x, y]: [number, number]) => `(${tz(x)}; ${tz(y)})`;

/** Сума доданків з підставленими числами для формули: [[1, '(-2)^2'], [-3, '(-2)'], [5, '']] → «(-2)^2 - 3 \cdot (-2) + 5». */
function sumaTex(chleny: [number, string][]) {
  let s = '';
  for (const [k, t] of chleny) {
    if (k === 0) continue;
    const m = Math.abs(k);
    const tilo = t === '' ? `${m}` : m === 1 ? t : /^[a-z]$/.test(t) ? `${m}${t}` : `${m} \\cdot ${t}`;
    s += s === '' ? (k < 0 ? `-${tilo}` : tilo) : ` ${k < 0 ? '-' : '+'} ${tilo}`;
  }
  return s || '0';
}

/** Підстановка пари в рівняння: «$(-2)^2 + 1^2 = 5$ ✓» або «… ✗». */
function pidstav(k: Kryva, x: number, y: number) {
  const [vx, vy] = [vd(x), vd(y)];
  let liva_: string, znach: number, treba: number, prava = '';
  switch (k.vyd) {
    case 'kolo':
      [liva_, znach, treba] = [`${vx}^2 + ${vy}^2`, x * x + y * y, k.r2];
      break;
    case 'hiperbola':
      [liva_, znach, treba] = [`${vx} \\cdot ${vy}`, x * y, k.k];
      break;
    case 'priama':
      [liva_, znach, treba] = [sumaTex([[k.a, vx], [k.b, vy]]), k.a * x + k.b * y, k.c];
      break;
    case 'parabola':
      [liva_, znach, treba, prava] = [sumaTex([[k.a, `${vx}^2`], [k.b, vx], [k.c, '']]), k.a * x * x + k.b * x + k.c, y, 'y'];
      break;
    case 'liniina':
      [liva_, znach, treba, prava] = [sumaTex([[k.k, vx], [k.m, '']]), k.k * x + k.m, y, 'y'];
      break;
  }
  const ok = znach === treba;
  return prava
    ? `$${liva_} = ${tz(znach)}$${ok ? `, і $y = ${tz(y)}$ ✓` : `, а $y = ${tz(y)}$ ✗`}`
    : `$${liva_} = ${tz(znach)}$ ${ok ? '✓' : `$\\ne ${tz(treba)}$ ✗`}`;
}

/** Система «лінійне + другого степеня» з двома цілими розв'язками (за зростанням x) і кроками підстановки. */
interface Systema2 {
  liniine: Kryva;
  druhe: Kryva;
  rozv: [[number, number], [number, number]];
  /** Кроки до коренів. */
  kroky: string;
}

function zParaboloiu(r: Vypadok): Systema2 {
  for (;;) {
    const k = r.chyslo(-3, 3);
    const m = r.chyslo(-5, 5);
    const [x1, x2] = r.rizni(2, -4, 4).sort((p, q) => p - q);
    if (k === 0 && m === 0) continue;
    const [b, c] = [k - (x1 + x2), m + x1 * x2];
    const [y1, y2] = [k * x1 + m, k * x2 + m];
    if (Math.max(Math.abs(y1), Math.abs(y2)) > 15) continue;
    return {
      liniine: { vyd: 'liniina', k, m },
      druhe: { vyd: 'parabola', a: 1, b, c },
      rozv: [[x1, y1], [x2, y2]],
      kroky: `Прирівнюємо праві частини: $${texM([c, b, 1])} = ${texM([m, k])}$, тобто $${liva([[1, 2], [b - k, 1], [c - m, 0]])} = 0$, звідки $x = ${tz(x1)}$ або $x = ${tz(x2)}$. ${y1 === y2 ? `З лінійного рівняння $y = ${tz(y1)}$ для обох.` : `З лінійного рівняння $y = ${tz(y1)}$ і $y = ${tz(y2)}$.`}`,
    };
  }
}

function zHiperboloiu(r: Vypadok): Systema2 {
  for (;;) {
    const k = r.vybir([-2, -1, 1, 2]);
    const [x1, x2] = r.rizni(2, -5, 5).sort((p, q) => p - q);
    const m = -k * (x1 + x2);
    const K = -k * x1 * x2;
    if (x1 === 0 || x2 === 0 || Math.abs(m) > 9) continue;
    const [y1, y2] = [k * x1 + m, k * x2 + m];
    const liniine: Kryva =
      k === 1 ? { vyd: 'priama', a: 1, b: -1, c: -m } : k === -1 ? { vyd: 'priama', a: 1, b: 1, c: m } : { vyd: 'liniina', k, m };
    return {
      liniine,
      druhe: { vyd: 'hiperbola', k: K },
      rozv: [[x1, y1], [x2, y2]],
      kroky: `З лінійного рівняння $y = ${texM([m, k])}$. Підставляємо в $xy = ${tz(K)}$: $${k > 0 ? liva([[k, 2], [m, 1], [-K, 0]]) : liva([[-k, 2], [-m, 1], [K, 0]])} = 0$, звідки $x = ${tz(x1)}$ або $x = ${tz(x2)}$. Тоді $y = ${tz(y1)}$ і $y = ${tz(y2)}$.`,
    };
  }
}

const KOLA = [5, 10, 13, 17, 20, 25, 26, 29, 34, 37, 40, 41, 45, 50];
const tochkyKola = (R: number) => {
  const t: [number, number][] = [];
  for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) if (x * x + y * y === R) t.push([x, y]);
  return t;
};

/** Квадратне рівняння з коефіцієнтами, скороченими на спільний дільник: [a, b, c] → «5x^2 - 10x - 15». */
function skorochene(a: number, b: number, c: number, z = 'x') {
  const g = nsd(nsd(a, b), c) || 1;
  return liva([[a / g, 2], [b / g, 1], [c / g, 0]]).replace(/x/g, z);
}

function zKolom(r: Vypadok): Systema2 {
  for (;;) {
    const R = r.vybir(KOLA);
    const [p, q] = r.peremishaty(tochkyKola(R)).slice(0, 2);
    if (!q || p[0] === q[0]) continue;
    let a = q[1] - p[1];
    let b = p[0] - q[0];
    const g = nsd(a, b);
    [a, b] = [a / g, b / g];
    if (a < 0 || (a === 0 && b < 0)) [a, b] = [-a, -b];
    if ((Math.abs(a) !== 1 && Math.abs(b) !== 1) || Math.abs(a) > 3 || Math.abs(b) > 3) continue;
    const c = a * p[0] + b * p[1];
    const rozv = [p, q].sort((s, t) => s[0] - t[0]) as [[number, number], [number, number]];
    let kroky: string;
    if (Math.abs(b) === 1) {
      // y = b(c − ax): (1 + a²)x² − 2acx + c² − R = 0.
      kroky = `З лінійного рівняння $y = ${texM([b * c, -b * a])}$. Підставляємо в перше: $${skorochene(1 + a * a, -2 * a * c, c * c - R)} = 0$, звідки $x = ${tz(rozv[0][0])}$ або $x = ${tz(rozv[1][0])}$. ${a === 0 ? `Для обох $y = ${tz(rozv[0][1])}$.` : `З лінійного рівняння $y = ${tz(rozv[0][1])}$ і $y = ${tz(rozv[1][1])}$.`}`;
    } else {
      // x = a(c − by): (1 + b²)y² − 2bcy + c² − R = 0.
      const ys = [rozv[0][1], rozv[1][1]].sort((s, t) => s - t);
      kroky = `З лінійного рівняння $x = ${texM([a * c, -a * b]).replace(/x/g, 'y')}$. Підставляємо в перше: $${skorochene(1 + b * b, -2 * b * c, c * c - R, 'y')} = 0$, звідки $y = ${tz(ys[0])}$ або $y = ${tz(ys[1])}$. З лінійного рівняння знаходимо відповідні $x$.`;
    }
    return { liniine: { vyd: 'priama', a, b, c }, druhe: { vyd: 'kolo', r2: R }, rozv, kroky };
  }
}

const zapys = (s: Systema2) => sys(zapysTex(s.druhe), zapysTex(s.liniine));
const PIDKAZKA_PIDST = 'Вирази одну змінну з лінійного рівняння і підстав у друге рівняння.';

// ——— Рівень 1 ———

function chyPara(r: Vypadok): TrenZavdannia {
  const s = r.vybir([zParaboloiu, zHiperboloiu, zKolom])(r);
  const [x0, y0] = r.vybir(s.rozv);
  const rozviazok = (x: number, y: number) => F(s.liniine, x, y) === 0 && F(s.druhe, x, y) === 0;
  const khybni = ([[y0, x0], [x0, -y0], [-x0, y0], [x0, y0 + 1], [x0 + 1, y0]] as [number, number][]).filter(([x, y]) => !rozviazok(x, y));
  const tak = r.shans();
  const [x, y] = tak ? [x0, y0] : r.vybir(khybni);
  return {
    pytannia: `Чи є пара $${tp([x, y])}$ розв'язком системи $${zapys(s)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав x і y в обидва рівняння. Пара підходить, лише якщо справджуються обидва.',
    rozviazok: `Перше рівняння: ${pidstav(s.druhe, x, y)}. Друге: ${pidstav(s.liniine, x, y)}. ${tak ? 'Обидва справджуються — так.' : 'Не всі рівняння справджуються — ні.'}`,
  };
}

function pidstanovka(r: Vypadok, budova: (r: Vypadok) => Systema2): TrenZavdannia {
  const s = budova(r);
  const bilshyi = r.shans();
  const [x, y] = bilshyi ? s.rozv[1] : s.rozv[0];
  const vidpovid = para(x, y);
  return {
    pytannia: `Розв'яжи систему $${zapys(s)}$. Запиши розв'язок, у якого $x$ ${bilshyi ? 'більший' : 'менший'}, у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vidpovid)}.`,
    vidpovid,
    pidkazka: PIDKAZKA_PIDST,
    rozviazok: `${s.kroky} Розв'язки: $${tp(s.rozv[0])}$ і $${tp(s.rozv[1])}$; ${bilshyi ? 'більший' : 'менший'} $x$ — у пари $${tp([x, y])}$.`,
  };
}

/** Рівняння і його степінь; `pidstup` — «другий степінь» лише з вигляду. */
function stepin(r: Vypadok, pidstup = false): TrenZavdannia {
  const p = r.krim(-5, 5, [0]);
  const c = r.krim(-9, 9, [0]);
  const k = r.krim(-4, 4, [0]);
  const prosti: [string, number, string][] = [
    [`${liva([[k, 1], [c, 0]])} = 3y`, 1, `$${liva([[k, 1], [c, 0]])} - 3y = 0$ — многочлен першого степеня`],
    [`x^2 + y^2 = ${Math.abs(c)}`, 2, `$x^2 + y^2 - ${Math.abs(c)} = 0$ — є $x^2$ і $y^2$`],
    [`xy = ${tz(c)}`, 2, `одночлен $xy$ має степінь $1 + 1 = 2$`],
    [`y = ${liva([[1, 2], [k, 1], [c, 0]])}`, 2, 'є $x^2$'],
    [`x^2y + y = ${tz(c)}`, 3, `одночлен $x^2y$ має степінь $2 + 1 = 3$`],
    [`xy^2 - x = ${tz(c)}`, 3, `одночлен $xy^2$ має степінь $1 + 2 = 3$`],
  ];
  const pidstupni: [string, number, string][] = [
    [`(x ${p > 0 ? '+' : '-'} ${Math.abs(p)})^2 - x^2 = y`, 1, `$x^2$ скорочується: $${liva([[2 * p, 1], [p * p, 0]])} - y = 0$ — першого степеня`],
    [`x^2 + y = x^2 ${k > 0 ? '+' : '-'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x ${c > 0 ? '+' : '-'} ${Math.abs(c)}`, 1, `$x^2$ скорочується: $y ${-k > 0 ? '+' : '-'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x ${-c > 0 ? '+' : '-'} ${Math.abs(c)} = 0$ — першого степеня`],
    [`(x + y)^2 = x^2 + y^2 ${c > 0 ? '+' : '-'} ${Math.abs(c)}`, 2, `$x^2$ і $y^2$ скорочуються: $2xy ${-c > 0 ? '+' : '-'} ${Math.abs(c)} = 0$ — другого степеня`],
    [`x(x + y) = x^2 ${c > 0 ? '+' : '-'} ${Math.abs(c)}`, 2, `$x^2$ скорочується: $xy ${-c > 0 ? '+' : '-'} ${Math.abs(c)} = 0$ — другого степеня`],
    [`x^2(y + 1) = x^2 ${k > 0 ? '+' : '-'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y`, 3, `$x^2$ скорочується: $x^2y ${-k > 0 ? '+' : '-'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y = 0$, а $x^2y$ — третього степеня`],
  ];
  const [rivn, st, chomu] = r.vybir(pidstup ? pidstupni : prosti);
  return {
    pytannia: `Якого степеня рівняння $${rivn}$?`,
    vidpovid: st,
    pidkazka: 'Перенеси все вліво, розкрий дужки і зведи подібні. Степінь многочлена ліворуч — це степінь рівняння.',
    rozviazok: `${chomu.charAt(0).toUpperCase()}${chomu.slice(1)}. Степінь рівняння — ${st}.`,
  };
}

// ——— Рівень 2 ———

function yZLiniinoho(r: Vypadok): TrenZavdannia {
  for (;;) {
    const s = zKolom(r);
    const [x0, y0] = r.vybir(s.rozv);
    if (y0 === 0) continue;
    const l = s.liniine as Extract<Kryva, { vyd: 'priama' }>;
    if (l.a === 0 || l.b === 0) continue;
    return {
      pytannia: `Система $${zapys(s)}$ має розв'язок, у якого $x = ${tz(x0)}$. Знайди $y$ цього розв'язку.`,
      vidpovid: tz(y0).replace('-', '−'),
      nevidome: '$y$',
      pidkazka: 'Підстав x у лінійне рівняння — воно дає одне значення y.',
      rozviazok: `З лінійного рівняння: $${sumaTex([[l.a, vd(x0)], [l.b, 'y']])} = ${tz(l.c)}$, тож $y = ${tz(y0)}$. Перевірка: ${pidstav(s.druhe, x0, y0)}. А $y = ${tz(-y0)}$ з першого рівняння не підходить: ${pidstav(s.liniine, x0, -y0)}.`,
    };
  }
}

const V = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
const uVikni = ([x, y]: [number, number]) => Math.abs(x) <= 5.5 && Math.abs(y) <= 5.5;

/** Пара кривих, у якої кількість спільних точок добре видно на малюнку. */
function paraDliaMalunka(r: Vypadok): [Kryva, Kryva] {
  for (;;) {
    const vyd = r.vybir(['kolo', 'parabola', 'hiperbola', 'koloHiperbola'] as const);
    let para_: [Kryva, Kryva];
    let dobre: boolean;
    if (vyd === 'kolo') {
      const rr = r.chyslo(2, 5);
      const l: Kryva = r.vybir<Kryva>([
        { vyd: 'liniina', k: 0, m: r.krim(-5, 5, [0]) },
        { vyd: 'priama', a: 1, b: 0, c: r.krim(-5, 5, [0]) },
        { vyd: 'liniina', k: r.vybir([-1, 1]), m: r.chyslo(-5, 5) },
        { vyd: 'priama', a: 1, b: 1, c: r.chyslo(-6, 6) },
      ]);
      const [A, B, C] = l.vyd === 'priama' ? [l.a, l.b, l.c] : l.vyd === 'liniina' ? [l.k, -1, -l.m] : [0, 0, 0];
      const d = Math.abs(C) / Math.hypot(A, B);
      dobre = d === rr || Math.abs(d - rr) >= 0.6;
      para_ = [{ vyd: 'kolo', r2: rr * rr }, l];
    } else if (vyd === 'parabola') {
      const z = r.vybir([1, -1]);
      const [b, c] = [r.chyslo(-3, 3), r.chyslo(-4, 4)];
      const [k, m] = [r.chyslo(-2, 2), r.chyslo(-4, 4)];
      // z·x² + (b − k)x + (c − m) = 0.
      const D = (b - k) ** 2 - 4 * z * (c - m);
      dobre = D === 0 || D >= 1 || D <= -3;
      para_ = [{ vyd: 'parabola', a: z, b, c }, { vyd: 'liniina', k, m }];
    } else if (vyd === 'hiperbola') {
      const K = r.krim(-8, 8, [0]);
      const [k, m] = [r.vybir([-1, 1, -2, 2]), r.chyslo(-5, 5)];
      // k·x² + m·x − K = 0.
      const D = m * m + 4 * k * K;
      dobre = D === 0 || D >= k * k || D <= -3 * k * k;
      para_ = [{ vyd: 'hiperbola', k: K }, { vyd: 'liniina', k, m }];
    } else {
      const R = r.vybir([4, 9, 16, 25, 8, 18, 32]);
      const K = r.krim(-12, 12, [0]);
      dobre = R === 2 * Math.abs(K) || Math.abs(R - 2 * Math.abs(K)) >= 3;
      para_ = [{ vyd: 'kolo', r2: R }, { vyd: 'hiperbola', k: K }];
    }
    if (!dobre) continue;
    const spilni = spilniTochky(...para_);
    if (!spilni.every(uVikni)) continue;
    return para_;
  }
}

function kilkistZaMalunkom(r: Vypadok): TrenZavdannia {
  const [k1, k2] = paraDliaMalunka(r);
  const spilni = spilniTochky(k1, k2);
  const n = spilni.length;
  const tsili = spilni.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y));
  return {
    pytannia: `На малюнку — графіки рівнянь системи $${sys(zapysTex(k1), zapysTex(k2))}$. Скільки розв'язків має система?`,
    malunok: hrafikSystemySvg(V, [k1, k2], { opys: `Графіки рівнянь ${zapysTekst(k1)} і ${zapysTekst(k2)}` }),
    vidpovid: n,
    pidkazka: 'Кожна спільна точка графіків — це один розв\'язок системи. Порахуй точки перетину й дотику.',
    rozviazok: n
      ? `Графіки мають ${skilky(n, 'спільну точку', 'спільні точки', 'спільних точок')}${tsili ? `: ${spilni.map((t) => `$${tp(t)}$`).join(', ')}` : ''}. Розв'язків — ${n}.`
      : 'Графіки не мають спільних точок, тож система розв\'язків не має: 0.',
  };
}

function dodavannia(r: Vypadok): TrenZavdannia {
  const X = r.chyslo(1, 6);
  if (r.shans()) {
    const Y = r.krim(1, 6, [X]);
    const [A, B] = [X * X + Y * Y, X * X - Y * Y];
    const vidpovid = para(X, Y);
    return {
      pytannia: `Розв'яжи систему $${sys(`x^2 + y^2 = ${A}`, `x^2 - y^2 = ${tz(B)}`)}$. Запиши розв'язок, у якого $x > 0$ і $y > 0$, у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vidpovid)}.`,
      vidpovid,
      pidkazka: 'Додай рівняння — зникне y². Відніми — зникне x².',
      rozviazok: `Додаємо: $2x^2 = ${A + B}$, $x^2 = ${X * X}$, $x = \\pm ${X}$. Віднімаємо: $2y^2 = ${A - B}$, $y^2 = ${Y * Y}$, $y = \\pm ${Y}$. Розв'язків чотири, обидва числа додатні в пари $(${X}; ${Y})$. Перевірка: $${X * X} + ${Y * Y} = ${A}$ ✓`,
    };
  }
  const Y = r.krim(-8, 8, [0]);
  const kY = r.vybir([1, 2]);
  const [A, B] = [X * X + kY * Y, X * X - Y];
  const vidpovid = para(X, Y);
  const pershe = `x^2 + ${kY === 1 ? '' : kY}y = ${tz(A)}`;
  return {
    pytannia: `Розв'яжи систему $${sys(pershe, `x^2 - y = ${tz(B)}`)}$. Запиши розв'язок з додатною абсцисою у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vidpovid)}.`,
    vidpovid,
    pidkazka: 'Відніми друге рівняння від першого — x² зникне.',
    rozviazok: `Віднімаємо: $${kY + 1}y = ${tz(A - B)}$, $y = ${tz(Y)}$. З другого рівняння $x^2 = ${tz(B)} + ${vd(Y)} = ${X * X}$, $x = \\pm ${X}$. Розв'язки $(${X}; ${tz(Y)})$ і $(-${X}; ${tz(Y)})$, додатна абсциса — у першого.`,
  };
}

// ——— Рівень 3 ———

function sumaIDobutok(r: Vypadok): TrenZavdannia {
  if (r.shans(0.65)) {
    const [p, q] = r.rizni(2, -9, 9).sort((s, t) => s - t);
    if (p === 0 || q === 0) return sumaIDobutok(r);
    const [s, d] = [p + q, p * q];
    const menshyi = r.shans();
    const vidpovid = menshyi ? para(p, q) : para(q, p);
    return {
      pytannia: `Розв'яжи систему $${sys(`x + y = ${tz(s)}`, `xy = ${tz(d)}`)}$. Запиши розв'язок, у якого $x ${menshyi ? '<' : '>'} y$, у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vidpovid)}.`,
      vidpovid,
      pidkazka: `x і y — два числа із сумою ${s < 0 ? '−' + -s : s} і добутком ${d < 0 ? '−' + -d : d}. Згадай теорему Вієта.`,
      rozviazok: `За теоремою, оберненою до теореми Вієта, $x$ і $y$ — корені рівняння $${liva([[1, 2], [-s, 1], [d, 0]]).replace(/x/g, 't')} = 0$: $t = ${tz(p)}$ і $t = ${tz(q)}$. Розв'язки $(${tz(p)}; ${tz(q)})$ і $(${tz(q)}; ${tz(p)})$. Перевірка: $${tz(p)} + ${vd(q)} = ${tz(s)}$ ✓`,
    };
  }
  // x − y = d, xy = p з додатними a > b: розв'язки (a; b) і (−b; −a).
  const [b, a] = r.rizni(2, 1, 9).sort((s, t) => s - t);
  const [d, p] = [a - b, a * b];
  const vidpovid = para(a, b);
  return {
    pytannia: `Розв'яжи систему $${sys(`x - y = ${d}`, `xy = ${p}`)}$. Запиши розв'язок, у якого $x$ і $y$ додатні, у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vidpovid)}.`,
    vidpovid,
    pidkazka: PIDKAZKA_PIDST,
    rozviazok: `$x = y + ${d}$, тоді $(y + ${d})y = ${p}$, $${liva([[1, 2], [d, 1], [-p, 0]]).replace(/x/g, 'y')} = 0$: $y = ${b}$ або $y = -${a}$. Розв'язки $(${a}; ${b})$ і $(-${b}; -${a})$, додатні — $(${a}; ${b})$.`,
  };
}

function koloIHiperbola(r: Vypadok): TrenZavdannia {
  const [X, Y] = r.rizni(2, 1, 6).sort((s, t) => s - t);
  const [A, K] = [X * X + Y * Y, X * Y];
  const vidpovid = para(X, Y);
  return {
    pytannia: `Розв'яжи систему $${sys(`x^2 + y^2 = ${A}`, `xy = ${K}`)}$. Запиши розв'язок, у якого $0 < x < y$, у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vidpovid)}.`,
    vidpovid,
    pidkazka: 'Додай до першого рівняння подвоєне друге: x² + 2xy + y² = (x + y)².',
    rozviazok: `$(x + y)^2 = ${A} + 2 \\cdot ${K} = ${(X + Y) ** 2}$, тож $x + y = ${X + Y}$ або $x + y = -${X + Y}$. Разом з $xy = ${K}$ це числа $${X}$ і $${Y}$ або $-${X}$ і $-${Y}$. Розв'язків чотири: $(${X}; ${Y})$, $(${Y}; ${X})$, $(-${X}; -${Y})$, $(-${Y}; -${X})$; $0 < x < y$ — у $(${X}; ${Y})$.`,
  };
}

function vyrazZRozviazkiv(r: Vypadok): TrenZavdannia {
  const s = r.vybir([zParaboloiu, zKolom])(r);
  const [[x1, y1], [x2, y2]] = s.rozv;
  const dobutky = r.shans();
  const v = dobutky ? x1 * y1 + x2 * y2 : x1 + y1 + x2 + y2;
  const vyraz = dobutky ? 'x_1y_1 + x_2y_2' : 'x_1 + y_1 + x_2 + y_2';
  const obch = dobutky
    ? `${vd(x1)} \\cdot ${vd(y1)} + ${vd(x2)} \\cdot ${vd(y2)} = ${tz(v)}`
    : `${tz(x1)} + ${vd(y1)} + ${vd(x2)} + ${vd(y2)} = ${tz(v)}`;
  return {
    pytannia: `Пари $(x_1; y_1)$ і $(x_2; y_2)$ — розв'язки системи $${zapys(s)}$. Знайди значення виразу $${vyraz}$.`,
    vidpovid: tz(v).replace('-', '−'),
    pidkazka: `${PIDKAZKA_PIDST} Знайди обидві пари.`,
    rozviazok: `${s.kroky} Розв'язки $${tp(s.rozv[0])}$ і $${tp(s.rozv[1])}$. $${obch}$.`,
  };
}

export default {
  rivni: ['перевірка пари, підстановка', 'y з лінійного, малюнок, додавання', 'сума й добуток, коло й гіпербола'],
  zavdannia(r, riven) {
    if (riven === 1)
      return r.vybir([
        chyPara,
        (r: Vypadok) => pidstanovka(r, zParaboloiu),
        (r: Vypadok) => pidstanovka(r, zHiperboloiu),
        (r: Vypadok) => stepin(r),
      ])(r);
    if (riven === 2)
      return r.vybir([yZLiniinoho, kilkistZaMalunkom, dodavannia, (r: Vypadok) => stepin(r, true), (r: Vypadok) => pidstanovka(r, zKolom)])(r);
    return r.vybir([sumaIDobutok, koloIHiperbola, vyrazZRozviazkiv, kilkistZaMalunkom])(r);
  },
} satisfies Henerator;
