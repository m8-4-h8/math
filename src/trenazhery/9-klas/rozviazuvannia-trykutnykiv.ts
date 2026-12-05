// Розв'язування трикутників (Істер, геометрія 9, § 13): з чого почати (теорема синусів, теорема косинусів чи сума
// кутів), кут за трьома сторонами, ланцюжок «сторона → кут → третій кут» з табличними значеннями, скільки розв'язків
// має задача за двома сторонами й кутом проти однієї з них, наближені обчислення зі значеннями синуса й косинуса
// (до десятих), прикладні задачі: відстань між двома точками на дорогах, що розходяться, відстань до недоступної точки.
import { ch, desZNuliamy, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { trykutnykZaKutamy } from '../trykutnyky.ts';

const NAZVY = [['A', 'B', 'C'], ['K', 'L', 'M'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['P', 'Q', 'R'], ['S', 'T', 'K']];
const vidrizok = (r: Vypadok, a: string, b: string) => (r.shans() ? a + b : b + a);
/** Назва трикутника (букви у звичному порядку) і його вершини в довільних ролях. */
function nazva(r: Vypadok): [string, string, string, string] {
  const n = r.vybir(NAZVY);
  const [a, b, c] = r.peremishaty(n);
  return [n.join(''), a, b, c];
}

const RAD = Math.PI / 180;
/** Значення з таблиці в тисячних: sin 40° ≈ 0,643 → 643. */
const sinT = (kut: number) => Math.round(Math.sin(kut * RAD) * 1000);
const cosT = (kut: number) => Math.round(Math.cos(kut * RAD) * 1000);
const tTys = (n: number) => (n === 1000 ? '1' : tdes(n, 3));
/** Десятковий дріб з усіма знаками для формули: 12,0 → «12{,}0». */
const tdesZ = (cile: number, znakiv: number) => desZNuliamy(cile, znakiv).replace(',', '{,}');
/** «≈ 0,643» або «= 1» для формули. */
const pryblyzno = (n: number) => (n === 1000 || n === 0 ? `= ${n / 1000}` : `\\approx ${tdes(n, 3)}`);

/**
 * Округлення до десятих (у десятих), якщо за табличними значеннями (x) і точно (y) виходить те саме і число не
 * лежить біля «половинки» — тоді відповідь не залежить від того, як дитина округлювала по дорозі.
 */
function doDesiatykh(x: number, y: number, krok = 10): number | null {
  const a = Math.round(x * krok);
  if (a !== Math.round(y * krok)) return null;
  for (const v of [x, y]) {
    const f = v * krok - Math.floor(v * krok);
    if (f > 0.35 && f < 0.65) return null;
  }
  return a;
}
const chysloZ = (vvid: string) => {
  const m = vvid.replace(/\s/g, '').replace(',', '.').match(/^[≈~]?(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : NaN;
};
const perevirkaChysla = (znach: number) => (vvid: string) => Math.abs(chysloZ(vvid) - znach) < 1e-9;

/** Цілі трикутники з кутом 60° чи 120° між сторонами a < b: c² = a² + b² ∓ ab. */
const TRIIKY: { a: number; b: number; kut: number; c: number }[] = [];
for (let a = 2; a <= 25; a++)
  for (let b = a + 1; b <= 25; b++)
    for (const [kut, c2] of [
      [60, a * a + b * b - a * b],
      [120, a * a + b * b + a * b],
    ]) {
      const c = Math.sqrt(c2);
      if (Number.isInteger(c) && c !== b && c <= 40) TRIIKY.push({ a, b, kut, c });
    }
const PIFAHOR = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];

// ——— Рівень 1 ———

const SPOSOBY = ['теорема синусів', 'теорема косинусів', 'сума кутів трикутника'];

/** З чого почати: що відомо і що шукаємо → перший крок. */
function zKohoPochaty(r: Vypadok): TrenZavdannia {
  const [T, X, Y, Z] = nazva(r);
  // Справжній трикутник: кути кратні 5, сторони пропорційні синусам — числа в умові узгоджені між собою.
  let kuty: number[];
  do kuty = [5 * r.chyslo(5, 22), 5 * r.chyslo(5, 22)];
  while (kuty[0] + kuty[1] > 155 || kuty[0] === kuty[1]);
  const [kX, kY] = kuty;
  const kZ = 180 - kX - kY;
  const m = r.chyslo(8, 16) / Math.max(...[kX, kY, kZ].map((k) => Math.sin(k * RAD)));
  const st = (k: number) => Math.max(2, Math.round(m * Math.sin(k * RAD)));
  const [sX, sY, sZ] = [st(kX), st(kY), st(kZ)]; // проти X: YZ, проти Y: XZ, проти Z: XY
  const [YZ, XZ, XY] = [vidrizok(r, Y, Z), vidrizok(r, X, Z), vidrizok(r, X, Y)];
  const vyd = r.vybir(['sas', 'sss', 'aas', 'asa', 'ssa']);
  const v = (l: string, kut: number, pidpys: string | undefined, s: string | undefined) => ({ l, kut, pidpys, st: s });
  let vidomo: string;
  let shukaty: string;
  let vidp: string;
  let poiasnennia: string;
  let malunok: string;
  if (vyd === 'sas') {
    vidomo = `$${XZ} = ${sY}$ см, $${YZ} = ${sX}$ см, $\\angle ${Z} = ${kZ}°$`;
    shukaty = `сторону $${XY}$`;
    vidp = SPOSOBY[1];
    poiasnennia = `Відомо дві сторони й кут між ними, а шукана сторона лежить проти цього кута — теорема косинусів: $${XY}^2 = ${XZ}^2 + ${YZ}^2 - 2 \\cdot ${XZ} \\cdot ${YZ} \\cdot \\cos ${Z}$.`;
    malunok = trykutnykZaKutamy([v(X, kX, undefined, `${sX} см`), v(Y, kY, undefined, `${sY} см`), v(Z, kZ, `${kZ}°`, '?')], r.shans());
  } else if (vyd === 'sss') {
    vidomo = `$${XY} = ${sZ}$ см, $${XZ} = ${sY}$ см, $${YZ} = ${sX}$ см`;
    shukaty = `кут $${Z}$`;
    vidp = SPOSOBY[1];
    poiasnennia = `Відомо три сторони, жодного кута — теорема косинусів: $\\cos ${Z} = \\frac{${XZ}^2 + ${YZ}^2 - ${XY}^2}{2 \\cdot ${XZ} \\cdot ${YZ}}$.`;
    malunok = trykutnykZaKutamy([v(X, kX, undefined, `${sX} см`), v(Y, kY, undefined, `${sY} см`), v(Z, kZ, '?', `${sZ} см`)], r.shans());
  } else if (vyd === 'aas') {
    vidomo = `$${XY} = ${sZ}$ см, $\\angle ${X} = ${kX}°$, $\\angle ${Z} = ${kZ}°$`;
    shukaty = `сторону $${YZ}$`;
    vidp = SPOSOBY[0];
    poiasnennia = `Сторона $${XY}$ і кут $${Z}$ проти неї — пара «сторона і протилежний кут», а шукана $${YZ}$ лежить проти відомого кута $${X}$. Теорема синусів: $\\frac{${YZ}}{\\sin ${X}} = \\frac{${XY}}{\\sin ${Z}}$.`;
    malunok = trykutnykZaKutamy([v(X, kX, `${kX}°`, '?'), v(Y, kY, undefined, undefined), v(Z, kZ, `${kZ}°`, `${sZ} см`)], r.shans());
  } else if (vyd === 'asa') {
    vidomo = `$${XY} = ${sZ}$ см, $\\angle ${X} = ${kX}°$, $\\angle ${Y} = ${kY}°$`;
    shukaty = `сторону $${XZ}$`;
    vidp = SPOSOBY[2];
    poiasnennia = `Проти відомої сторони $${XY}$ лежить кут $${Z}$, а його не дано. Спершу $\\angle ${Z} = 180° - ${kX}° - ${kY}° = ${kZ}°$, а потім теорема синусів.`;
    malunok = trykutnykZaKutamy([v(X, kX, `${kX}°`, undefined), v(Y, kY, `${kY}°`, '?'), v(Z, kZ, undefined, `${sZ} см`)], r.shans());
  } else {
    // Дві сторони і кут проти однієї з них: шукаємо кут проти другої (беремо більшу сторону проти відомого кута).
    const [mensha, bilsha] = sX >= sZ ? [sZ, sX] : [sX, sZ];
    vidomo = `$${YZ} = ${bilsha}$ см, $${XY} = ${mensha}$ см, $\\angle ${X} = ${kX}°$`;
    shukaty = `кут $${Z}$`;
    vidp = SPOSOBY[0];
    poiasnennia = `Сторона $${YZ}$ і кут $${X}$ проти неї — пара «сторона і протилежний кут», а шуканий кут $${Z}$ лежить проти відомої сторони $${XY}$. Теорема синусів: $\\frac{${XY}}{\\sin ${Z}} = \\frac{${YZ}}{\\sin ${X}}$.`;
    malunok = trykutnykZaKutamy([v(X, kX, `${kX}°`, `${bilsha} см`), v(Y, kY, undefined, undefined), v(Z, kZ, '?', `${mensha} см`)], r.shans());
  }
  return {
    pytannia: `У трикутнику $${T}$ відомо: ${vidomo}. Треба знайти ${shukaty}. З чого почнеш?`,
    malunok,
    vidpovid: vidp,
    varianty: SPOSOBY,
    pidkazka: 'Шукай серед відомих пару «сторона і кут проти неї» — тоді теорема синусів. Дві сторони й кут між ними або три сторони — теорема косинусів.',
    rozviazok: poiasnennia,
  };
}

/** Кут за трьома сторонами (60°, 120°, 90°). */
function kutTryStorony(r: Vypadok): TrenZavdannia {
  let a: number;
  let b: number;
  let c: number;
  let kut: number;
  if (r.shans(0.75)) {
    ({ a, b, c, kut } = r.vybir(TRIIKY.filter((t) => t.c <= 21)));
  } else {
    const [p, q, h] = r.vybir(PIFAHOR);
    const k = h > 13 ? 1 : r.chyslo(1, 3);
    [a, b, c, kut] = [p * k, q * k, h * k, 90];
  }
  const [T, X, Y, Z] = nazva(r);
  const [XZ, YZ, XY] = [vidrizok(r, X, Z), vidrizok(r, Y, Z), vidrizok(r, X, Y)];
  const chys = a * a + b * b - c * c;
  const kutX = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
  const cosZ = chys === 0 ? '0' : chys > 0 ? '\\frac{1}{2}' : '-\\frac{1}{2}';
  return {
    pytannia: `Сторони трикутника $${T}$: ${r.peremishaty([`$${XY} = ${c}$ см`, `$${XZ} = ${b}$ см`, `$${YZ} = ${a}$ см`]).join(', ')}. Знайди кут $${Z}$.`,
    malunok: trykutnykZaKutamy(
      [
        { l: X, kut: kutX, st: `${a} см` },
        { l: Y, kut: 180 - kutX - kut, st: `${b} см` },
        { l: Z, kut, pidpys: '?', st: `${c} см` },
      ],
      r.shans(),
    ),
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: `Кут $${Z}$ лежить проти сторони $${XY}$: $\\cos ${Z} = \\frac{${XZ}^2 + ${YZ}^2 - ${XY}^2}{2 \\cdot ${XZ} \\cdot ${YZ}}$.`,
    rozviazok:
      `$\\cos ${Z} = \\frac{${b}^2 + ${a}^2 - ${c}^2}{2 \\cdot ${b} \\cdot ${a}}$, чисельник ${b * b} + ${a * a} − ${c * c} = ${ch(chys)}, знаменник 2 · ${b} · ${a} = ${2 * a * b}. ` +
      `$\\cos ${Z} = ${cosZ}$, тож $\\angle ${Z} = ${kut}°$.`,
  };
}

/** Ланцюжок за двома сторонами й кутом між ними: третя сторона → менший кут (теорема синусів) → третій кут. */
interface Rodyna {
  /** ZY, ZX — множники при k: [число, корінь]. */
  a: [number, number];
  b: [number, number];
  Z: number;
  c: [number, number];
  X: number;
  Y: number;
  /** Який з кутів X, Y лежить проти меншої сторони (його знаходимо теоремою синусів). */
  malyi: 'X' | 'Y';
  /** 2·ZX·ZY·cos Z у одиницях k². */
  dob: number;
}
const RODYNY: Rodyna[] = [
  { a: [1, 1], b: [2, 1], Z: 60, c: [1, 3], X: 30, Y: 90, malyi: 'X', dob: 2 },
  { a: [1, 1], b: [1, 2], Z: 45, c: [1, 1], X: 45, Y: 90, malyi: 'X', dob: 2 },
  { a: [1, 3], b: [1, 1], Z: 30, c: [1, 1], X: 120, Y: 30, malyi: 'Y', dob: 3 },
  { a: [1, 1], b: [1, 3], Z: 90, c: [2, 1], X: 30, Y: 60, malyi: 'X', dob: 0 },
];
const SIN_T: Record<number, string> = { 30: '\\frac{1}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{\\sqrt{3}}{2}', 90: '1', 120: '\\frac{\\sqrt{3}}{2}' };
const COS_T: Record<number, string> = { 30: '\\frac{\\sqrt{3}}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{1}{2}', 90: '0' };
const kT = (k: number, [m, u]: [number, number]) => (u === 1 ? `${k * m}` : `${k * m === 1 ? '' : k * m}\\sqrt{${u}}`);
const kP = (k: number, [m, u]: [number, number]) => (u === 1 ? `${k * m}` : `${k * m === 1 ? '' : k * m}√${u}`);

function lantsiuh(r: Vypadok): TrenZavdannia {
  const rd = r.vybir(RODYNY);
  const k = r.chyslo(2, 9);
  const [T, X, Y, Z] = nazva(r);
  const [ZX, ZY, XY] = [vidrizok(r, Z, X), vidrizok(r, Z, Y), vidrizok(r, X, Y)];
  const shukanyi = r.vybir(['X', 'Y'] as const);
  const kv = ([m, u]: [number, number]) => k * k * m * m * u;
  const [a2, b2, c2] = [kv(rd.a), kv(rd.b), kv(rd.c)];
  const krok1 =
    rd.Z === 90
      ? `1) $${XY}^2 = ${ZX}^2 + ${ZY}^2 = ${b2} + ${a2} = ${c2}$, $${XY} = ${kT(k, rd.c)}$ см.`
      : `1) $${XY}^2 = ${ZX}^2 + ${ZY}^2 - 2 \\cdot ${ZX} \\cdot ${ZY} \\cdot \\cos ${Z} = ${b2} + ${a2} - ${rd.dob * k * k} = ${c2}$, $${XY} = ${kT(k, rd.c)}$ см.`;
  // Менший кут — проти меншої сторони, він гострий: знаходимо його теоремою синусів.
  const [mL, mKut, mSt, mDovzh] = rd.malyi === 'X' ? [X, rd.X, ZY, rd.a] : [Y, rd.Y, ZX, rd.b];
  const [vL, vKut] = rd.malyi === 'X' ? [Y, rd.Y] : [X, rd.X];
  const krok2 = `2) Кут $${mL}$ лежить проти меншої з двох даних сторін, $${mSt}$, тож він менший за кут $${vL}$ і тупим бути не може: $\\sin ${mL} = \\frac{${mSt} \\cdot \\sin ${Z}}{${XY}} = \\frac{${kT(k, mDovzh)} \\cdot ${SIN_T[rd.Z]}}{${kT(k, rd.c)}} = ${SIN_T[mKut]}$, $\\angle ${mL} = ${mKut}°$.`;
  const krok3 = `3) $\\angle ${vL} = 180° - ${rd.Z}° - ${mKut}° = ${vKut}°$.`;
  const shL = shukanyi === 'X' ? X : Y;
  return {
    pytannia: `У трикутнику $${T}$ відомо: $${ZX} = ${kT(k, rd.b)}$ см, $${ZY} = ${kT(k, rd.a)}$ см, $\\angle ${Z} = ${rd.Z}°$. Знайди кут $${shL}$.`,
    malunok: trykutnykZaKutamy(
      [
        { l: X, kut: rd.X, pidpys: shL === X ? '?' : undefined, st: `${kP(k, rd.a)} см` },
        { l: Y, kut: rd.Y, pidpys: shL === Y ? '?' : undefined, st: `${kP(k, rd.b)} см` },
        { l: Z, kut: rd.Z, pidpys: `${rd.Z}°` },
      ],
      r.shans(),
    ),
    vidpovid: shukanyi === 'X' ? rd.X : rd.Y,
    odynytsi: '°',
    pidkazka: `Розв'язуй по черзі: третя сторона за теоремою косинусів (тут $\\cos ${rd.Z}° = ${COS_T[rd.Z]}$), потім менший кут за теоремою синусів, а третій кут — із суми кутів.`,
    rozviazok: [krok1, krok2, krok3].join(' '),
  };
}

// ——— Рівень 2 ———

const KILKIST = ['жодного', 'один', 'два'];

/** Скільки трикутників за двома сторонами й кутом проти однієї з них. */
function kilkistRozviazkiv(r: Vypadok): TrenZavdannia {
  const [T, A, B, C] = nazva(r);
  const BC = vidrizok(r, B, C); // a — проти A
  const AC = vidrizok(r, A, C); // b — проти B
  const kut = r.vybir([30, 30, 30, 90, 120, 135, 150]);
  let a: number;
  let b: number;
  let vidp: string;
  let poiasnennia: string;
  if (kut === 30) {
    const tsil = r.vybir(['0', '1п', '2', '2', '1']);
    for (;;) {
      a = r.chyslo(2, 15);
      b = r.chyslo(2, 30);
      const ok = tsil === '0' ? b > 2 * a : tsil === '1п' ? b === 2 * a : tsil === '2' ? a < b && b < 2 * a : a >= b && a !== b;
      if (ok) break;
    }
    const sinB = `\\frac{${b} \\cdot \\frac{1}{2}}{${a}} = \\frac{${b}}{${2 * a}}`;
    if (b > 2 * a) {
      vidp = KILKIST[0];
      poiasnennia = `$\\sin ${B} = ${sinB}$ — це більше за 1, а синус кута не буває більшим за 1. Трикутника не існує.`;
    } else if (b === 2 * a) {
      vidp = KILKIST[1];
      poiasnennia = `$\\sin ${B} = ${sinB} = 1$, тож $\\angle ${B} = 90°$ — один трикутник (прямокутний).`;
    } else if (b > a) {
      vidp = KILKIST[2];
      poiasnennia = `$\\sin ${B} = ${sinB}$ — менше за 1, але більше за $\\frac{1}{2}$. Підходять гострий кут $\\beta > 30°$ і тупий $180° - \\beta$: $30° + (180° - \\beta) < 180°$, бо $\\beta > 30°$. Два трикутники.`;
    } else {
      vidp = KILKIST[1];
      poiasnennia = `$\\sin ${B} = ${sinB}$ — менше за $\\frac{1}{2}$, тож гострий кут $\\beta < 30°$, а тупий $180° - \\beta > 150°$ разом із кутом $30°$ дає понад $180°$. Один трикутник. (Простіше: $${BC} > ${AC}$, тож $\\angle ${B} < \\angle ${A}$ — кут $${B}$ гострий.)`;
    }
  } else {
    const odyn = r.shans();
    do {
      a = r.chyslo(3, 20);
      b = r.chyslo(3, 20);
    } while (odyn ? a <= b : a > b);
    vidp = odyn ? KILKIST[1] : KILKIST[0];
    const kutS = kut === 90 ? 'прямого' : 'тупого';
    poiasnennia = odyn
      ? `Проти ${kutS} кута лежить найбільша сторона: $${BC} = ${a}$ см більша за $${AC} = ${b}$ см — так може бути. Кут $${B}$ гострий і єдиний: один трикутник.`
      : `Проти ${kutS} кута має лежати найбільша сторона, а $${BC} = ${a}$ см ${a === b ? 'дорівнює' : 'менша за'} $${AC} = ${b}$ см. Трикутника не існує.`;
  }
  return {
    pytannia: `У трикутнику $${T}$: $\\angle ${A} = ${kut}°$, $${BC} = ${a}$ см, $${AC} = ${b}$ см. Скільки існує таких трикутників?`,
    vidpovid: vidp,
    varianty: KILKIST,
    pidkazka:
      kut === 30
        ? `Знайди $\\sin ${B} = \\frac{${AC} \\cdot \\sin ${A}}{${BC}}$ і порівняй з 1. Якщо менше за 1 — перевір, чи підходить тупий кут $180° - \\beta$: сума з кутом $${A}$ має бути меншою за $180°$.`
        : `Кут $${A}$ ${kut === 90 ? 'прямий' : 'тупий'}. Яка сторона має лежати проти нього?`,
    rozviazok: poiasnennia,
  };
}

const NETABL = [20, 25, 35, 40, 50, 55, 65, 70, 75, 80, 100, 105, 110, 115, 125, 130, 140];

/** Третя сторона за двома сторонами й кутом між ними, наближено (cos з таблиці). */
function sasNablyzheno(r: Vypadok, tupyi: boolean): TrenZavdannia {
  for (;;) {
    const fi = r.vybir(NETABL.filter((k) => (tupyi ? k > 90 : k < 90)));
    const a = r.chyslo(3, 15);
    const b = r.krim(3, 15, [a]);
    const cs = cosT(fi);
    const c2 = 1000 * (a * a + b * b) - 2 * a * b * cs; // у тисячних
    const cTabl = Math.sqrt(c2 / 1000);
    const d = doDesiatykh(cTabl, Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(fi * RAD)));
    if (d === null) continue;
    const [T, X, Y, Z] = nazva(r);
    const [ZX, ZY, XY] = [vidrizok(r, Z, X), vidrizok(r, Z, Y), vidrizok(r, X, Y)];
    const kutX = (Math.acos((b * b + cTabl * cTabl - a * a) / (2 * b * cTabl)) * 180) / Math.PI;
    const sto = Math.round(cTabl * 100);
    const pidstanovka =
      cs > 0
        ? `${b * b} + ${a * a} - ${2 * a * b} \\cdot ${tdes(cs, 3)}`
        : `${b * b} + ${a * a} + ${2 * a * b} \\cdot ${tdes(-cs, 3)}`;
    return {
      pytannia: `У трикутнику $${T}$: $${ZX} = ${b}$ см, $${ZY} = ${a}$ см, $\\angle ${Z} = ${fi}°$. Знайди $${XY}$ з точністю до десятих сантиметра, якщо $\\cos ${fi}° ${pryblyzno(cs)}$.`,
      malunok: trykutnykZaKutamy(
        [
          { l: X, kut: kutX, st: `${a} см` },
          { l: Y, kut: 180 - kutX - fi, st: `${b} см` },
          { l: Z, kut: fi, pidpys: `${fi}°`, st: '?' },
        ],
        r.shans(),
      ),
      vidpovid: desZNuliamy(d, 1),
      perevirka: perevirkaChysla(d / 10),
      odynytsi: 'см',
      pidkazka: `Теорема косинусів: $${XY}^2 = ${ZX}^2 + ${ZY}^2 - 2 \\cdot ${ZX} \\cdot ${ZY} \\cdot \\cos ${Z}$.${cs < 0 ? ' Косинус тупого кута від\'ємний.' : ''} Корінь добудь на калькуляторі.`,
      rozviazok:
        `$${XY}^2 \\approx ${pidstanovka} = ${tdes(c2, 3)}$${cs < 0 ? ' (косинус від\'ємний, тож мінус став плюсом)' : ''}. ` +
        `$${XY} \\approx \\sqrt{${tdes(c2, 3)}} \\approx ${tdesZ(sto, 2)} \\approx ${tdesZ(d, 1)}$ см.`,
    };
  }
}
const sasHostryi = (r: Vypadok) => sasNablyzheno(r, false);
const sasTupyi = (r: Vypadok) => sasNablyzheno(r, true);

/** Сторона за стороною і двома прилеглими кутами, наближено: спершу третій кут, потім теорема синусів. */
function asaNablyzheno(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kY = 5 * r.chyslo(4, 20);
    const kZ = 5 * r.chyslo(4, 20);
    const kX = 180 - kY - kZ;
    if (kX < 20 || new Set([kX, kY, kZ]).size < 3) continue;
    const a = r.chyslo(5, 20); // YZ — проти X
    const [sX, sY] = [sinT(kX), sinT(kY)];
    const tabl = (a * sY) / sX;
    const d = doDesiatykh(tabl, (a * Math.sin(kY * RAD)) / Math.sin(kX * RAD));
    if (d === null || Math.abs(tabl - a) < 0.3) continue;
    const [T, X, Y, Z] = nazva(r);
    const [YZ, XZ] = [vidrizok(r, Y, Z), vidrizok(r, X, Z)];
    const syn = [kX, kY, kZ]
      .sort((p, q) => p - q)
      .map((k) => `$\\sin ${k}° ${pryblyzno(sinT(k))}$`)
      .join(', ');
    return {
      pytannia: `У трикутнику $${T}$: $${YZ} = ${a}$ см, $\\angle ${Y} = ${kY}°$, $\\angle ${Z} = ${kZ}°$. Знайди $${XZ}$ з точністю до десятих сантиметра. Значення синусів: ${syn}.`,
      malunok: trykutnykZaKutamy(
        [
          { l: X, kut: kX, st: `${a} см` },
          { l: Y, kut: kY, pidpys: `${kY}°`, st: '?' },
          { l: Z, kut: kZ, pidpys: `${kZ}°` },
        ],
        r.shans(),
      ),
      vidpovid: desZNuliamy(d, 1),
      perevirka: perevirkaChysla(d / 10),
      odynytsi: 'см',
      pidkazka: `Проти відомої сторони $${YZ}$ лежить кут $${X}$ — знайди його із суми кутів. Тоді $\\frac{${XZ}}{\\sin ${Y}} = \\frac{${YZ}}{\\sin ${X}}$.`,
      rozviazok:
        `$\\angle ${X} = 180° - ${kY}° - ${kZ}° = ${kX}°$. ` +
        `$${XZ} = \\frac{${YZ} \\cdot \\sin ${Y}}{\\sin ${X}} \\approx \\frac{${a} \\cdot ${tTys(sY)}}{${tTys(sX)}} \\approx ${tdesZ(Math.round(tabl * 100), 2)} \\approx ${tdesZ(d, 1)}$ см.`,
    };
  }
}

// ——— Рівень 3 ———

/** Дві дороги від перехрестя / два кораблі з порту / кут між напрямками (за трьома відстанями). */
function dviDorohy(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['dorohy', 'korabli', 'kut']);
  if (vyd === 'dorohy') {
    const { a, b, kut, c } = r.vybir(TRIIKY.filter((t) => t.a <= 8 && t.b <= 25));
    return {
      pytannia: `Від перехрестя дві прямі дороги розходяться під кутом $${kut}°$. Пішохід пройшов однією дорогою ${a} км, а велосипедист проїхав другою ${b} км. Яка відстань між ними по прямій?`,
      vidpovid: c,
      odynytsi: 'км',
      pidkazka: 'Перехрестя, пішохід і велосипедист — вершини трикутника. Відомо дві сторони й кут між ними.',
      rozviazok: `За теоремою косинусів $d^2 = ${a}^2 + ${b}^2 - 2 \\cdot ${a} \\cdot ${b} \\cdot \\cos ${kut}°$, тобто ${a * a} + ${b * b} ${kut === 60 ? '−' : '+'} ${a * b} = ${c * c}, $d = ${c}$ км.`,
    };
  }
  if (vyd === 'korabli') {
    for (;;) {
      const { a, b, kut, c } = r.vybir(TRIIKY);
      const m = r.chyslo(1, 4);
      const [v1, v2] = [a * m, b * m];
      if (v1 < 10 || v2 > 45) continue;
      const t = r.chyslo(1, 3);
      return {
        pytannia: `Два кораблі одночасно вийшли з порту прямими курсами, кут між якими $${kut}°$. Швидкість одного — ${v1} км/год, другого — ${v2} км/год. Яка відстань між кораблями буде через ${t} год?`,
        vidpovid: c * m * t,
        odynytsi: 'км',
        pidkazka: `Спершу знайди, скільки пройшов кожен корабель за ${t} год. Порт і два кораблі — вершини трикутника з кутом $${kut}°$ між відомими сторонами.`,
        rozviazok:
          `Кораблі пройшли ${v1} · ${t} = ${v1 * t} км і ${v2} · ${t} = ${v2 * t} км. ` +
          `$d^2 = ${v1 * t}^2 + ${v2 * t}^2 - 2 \\cdot ${v1 * t} \\cdot ${v2 * t} \\cdot \\cos ${kut}°$, тобто ${v1 * t * v1 * t} + ${v2 * t * v2 * t} ${kut === 60 ? '−' : '+'} ${v1 * t * v2 * t} = ${c * m * t * c * m * t}, $d = ${c * m * t}$ км.`,
      };
    }
  }
  const { a, b, kut, c } = r.vybir(TRIIKY.filter((t) => t.c <= 25));
  const chys = a * a + b * b - c * c;
  return {
    pytannia: `Від дерева до однієї лавки ${a} м, до другої — ${b} м, а між лавками ${c} м. Під яким кутом від дерева видно лавки (кут між напрямками на них)?`,
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: 'Шуканий кут лежить проти відстані між лавками. Знайди його косинус за трьома сторонами.',
    rozviazok: `$\\cos \\varphi = \\frac{${a}^2 + ${b}^2 - ${c}^2}{2 \\cdot ${a} \\cdot ${b}}$: чисельник ${a * a} + ${b * b} − ${c * c} = ${ch(chys)}, знаменник ${2 * a * b}, $\\cos \\varphi = ${chys > 0 ? '' : '-'}\\frac{1}{2}$, тож $\\varphi = ${kut}°$.`,
  };
}

/** Відстань до недоступної точки: база AB і два кути, теорема синусів. */
const MISTSIA: [string, string][] = [
  ['дерева', 'на протилежному березі річки'],
  ['буя', 'на озері'],
  ['маяка', 'на острові'],
  ['вежі', 'за болотом'],
];
function nedostupna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const al = 5 * r.chyslo(8, 16);
    const be = 5 * r.chyslo(8, 16);
    const ga = 180 - al - be;
    if (ga < 25 || al === be || ga === al || ga === be) continue;
    const c = 10 * r.chyslo(4, 20);
    const [sB, sG] = [sinT(be), sinT(ga)];
    const tabl = (c * sB) / sG;
    const m = doDesiatykh(tabl, (c * Math.sin(be * RAD)) / Math.sin(ga * RAD), 1);
    if (m === null) continue;
    const [obiekt, de] = r.vybir(MISTSIA);
    const syn = [al, be, ga]
      .sort((p, q) => p - q)
      .map((k) => `$\\sin ${k}° ${pryblyzno(sinT(k))}$`)
      .join(', ');
    return {
      pytannia: `Щоб знайти відстань від точки $A$ до ${obiekt} $C$ ${de}, на своєму березі відміряли $AB = ${c}$ м і виміряли кути $\\angle CAB = ${al}°$, $\\angle CBA = ${be}°$. Знайди $AC$ з точністю до метра. Значення синусів: ${syn}.`,
      malunok: trykutnykZaKutamy(
        [
          { l: 'A', kut: al, pidpys: `${al}°`, st: undefined },
          { l: 'B', kut: be, pidpys: `${be}°`, st: '?' },
          { l: 'C', kut: ga, st: `${c} м` },
        ],
        r.shans(),
      ),
      vidpovid: m,
      perevirka: perevirkaChysla(m),
      odynytsi: 'м',
      pidkazka: `Сторона $AC$ лежить проти кута $B$, а відома $AB$ — проти кута $C$. Знайди кут $C$ із суми кутів.`,
      rozviazok:
        `$\\angle C = 180° - ${al}° - ${be}° = ${ga}°$. За теоремою синусів $AC = \\frac{AB \\cdot \\sin B}{\\sin C} \\approx \\frac{${c} \\cdot ${tTys(sB)}}{${tTys(sG)}} \\approx ${tdes(Math.round(tabl * 10), 1)} \\approx ${m}$ м.`,
    };
  }
}

export default {
  rivni: ['з чого почати і точні кути', 'скільки розв\'язків і наближення', 'прикладні задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zKohoPochaty, zKohoPochaty, kutTryStorony, lantsiuh])(r);
    if (riven === 2) return r.vybir([kilkistRozviazkiv, kilkistRozviazkiv, sasHostryi, asaNablyzheno])(r);
    return r.vybir([dviDorohy, dviDorohy, nedostupna, sasTupyi, kilkistRozviazkiv, lantsiuh])(r);
  },
} satisfies Henerator;
