// Переміщення (рух) і рівність фігур (Істер, геометрія 9, § 18): переміщення зберігає відстані й кути, тож чи існує
// переміщення між відрізками й кутами, сторони й кути образу трикутника; чи існує переміщення між відрізками за
// координатами кінців, довжина образу, гіпотенуза образу, однаковий периметр ще не означає рівність; переміщення в
// паралелограмі, ромбі й рівнобедреному трикутнику, кола, задані рівняннями.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { dvaTrykutnyky } from '../trykutnyky.ts';

const TAK_NI = ['так', 'ні'];
const tochka = (l: string, [x, y]: [number, number]) => `${l}(${ch(x)}; ${ch(y)})`;
const PIDKAZKA = 'Переміщення зберігає відстані між точками, тож відрізок може перейти лише в рівний йому відрізок, а кут — у рівний кут.';

// ——— Рівень 1 ———

function vidrizokChyKut(r: Vypadok): TrenZavdannia {
  const kut = r.shans();
  const a = kut ? r.chyslo(20, 160) : r.chyslo(4, 15);
  const rivni = r.shans();
  const b = rivni ? a : a + r.krim(-3, 3, [0]);
  const [X, Y] = kut ? r.vybir([['A', "A'"], ['D', "D'"], ['K', "K'"]]) : r.vybir([['AB', "A'B'"], ['MN', "M'N'"], ['CD', "C'D'"]]);
  const z = (x: number) => (kut ? `$${x}°$` : `$${x}$ см`);
  const rivnist = (n: string, x: number) => (kut ? `$\\angle ${n} = ${x}°$` : `$${n} = ${x}$ см`);
  return {
    pytannia: `Чи існує переміщення, яке переводить ${kut ? 'кут' : 'відрізок'} $${X}$ у ${kut ? 'кут' : 'відрізок'} $${Y}$, якщо ${rivnist(X, a)}, ${rivnist(Y, b)}?`,
    vidpovid: rivni ? 'так' : 'ні',
    varianty: TAK_NI,
    pidkazka: PIDKAZKA,
    rozviazok: rivni ? `Так: ${kut ? 'кути рівні' : 'відрізки рівні'} (${z(a)}), а рівні фігури переводяться одна в одну переміщенням.` : `Ні: ${z(a)} і ${z(b)} — різні, а переміщення не змінює ${kut ? 'кутів' : 'довжин'}.`,
  };
}

const NAZVY: [string, string, string][] = [['A', 'B', 'C'], ['K', 'L', 'M'], ['D', 'E', 'F'], ['M', 'N', 'P']];
/** Штрих: у TeX — апостроф, на малюнку — знак ′. */
const shtrykh = (l: string) => `${l}'`;
const shtrykhM = (l: string) => `${l}′`;

function storonaObrazu(r: Vypadok): TrenZavdannia {
  const L = r.vybir(NAZVY);
  for (;;) {
    const [a, b, c] = [r.chyslo(3, 15), r.chyslo(3, 15), r.chyslo(3, 15)].sort((x, y) => x - y);
    if (a + b <= c || a === b || b === c) continue;
    // На малюнку (гострокутна форма) сторона 1→2 найкоротша, 2→0 найдовша.
    const s = [b, a, c];
    const i = r.chyslo(0, 2);
    const nazva = (j: number, sh = false) => [L[j], L[(j + 1) % 3]].map((l) => (sh ? shtrykh(l) : l)).join('');
    const pidpysySt2 = [undefined, undefined, undefined] as (string | undefined)[];
    pidpysySt2[i] = '?';
    return {
      pytannia: `Під час переміщення трикутник $${L.join('')}$ перейшов у трикутник $${L.map(shtrykh).join('')}$. Знайди $${nazva(i, true)}$, якщо $${nazva(0)} = ${s[0]}$ см, $${nazva(1)} = ${s[1]}$ см, $${nazva(2)} = ${s[2]}$ см.`,
      malunok: dvaTrykutnyky({ forma: 'hostrokutnyi', povorot: r.vybir([35, 60, 150, 200]), dzerkalo: r.shans(), litery1: L, litery2: L.map(shtrykhM), pidpysySt1: s.map((x) => `${x} см`), pidpysySt2 }),
      vidpovid: s[i],
      odynytsi: 'см',
      pidkazka: `Переміщення зберігає відстані: $${nazva(i, true)} = ${nazva(i)}$.`,
      rozviazok: `Точки $${L[i]}$ і $${L[(i + 1) % 3]}$ перейшли в $${shtrykh(L[i])}$ і $${shtrykh(L[(i + 1) % 3])}$, тож $${nazva(i, true)} = ${nazva(i)} = ${s[i]}$ см.`,
    };
  }
}

function kutyObrazu(r: Vypadok): TrenZavdannia {
  const v = 2 * r.chyslo(10, 70); // кут при вершині, парний
  const osn = (180 - v) / 2;
  const L = r.vybir(NAZVY);
  const priVershyni = r.shans();
  return {
    pytannia: `Під час переміщення рівнобедрений трикутник $${L.join('')}$ з основою $${L[1]}${L[2]}$ і кутом $\\angle ${L[0]} = ${v}°$ перейшов у трикутник $${L.map(shtrykh).join('')}$. Знайди кут $${priVershyni ? shtrykh(L[0]) : shtrykh(L[1])}$.`,
    vidpovid: priVershyni ? v : osn,
    odynytsi: '°',
    pidkazka: 'Переміщення зберігає кути, тож кути трикутника-образу такі самі, як у трикутника.',
    rozviazok: priVershyni
      ? `$\\angle ${shtrykh(L[0])} = \\angle ${L[0]} = ${v}°$.`
      : `Кути при основі рівні: $(180° - ${v}°) : 2 = ${osn}°$, а переміщення їх зберігає: $\\angle ${shtrykh(L[1])} = ${osn}°$.`,
  };
}

// ——— Рівень 2 ———

/** Вектор зі сторонами-катетами (dx, dy) і цілою чи нецілою довжиною. */
const VEKTORY: [number, number][] = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [0, 5], [5, 0], [1, 5], [5, 1], [2, 4], [4, 2], [1, 7], [7, 1], [5, 5], [3, 5], [5, 3]];
const dovzhyna2 = ([x, y]: [number, number]) => x * x + y * y;
const korin = (n: number) => (Number.isInteger(Math.sqrt(n)) ? `${Math.sqrt(n)}` : `\\sqrt{${n}}`);

function vidrizok(r: Vypadok): [[number, number], [number, number], [number, number]] {
  const [dx, dy] = r.vybir(VEKTORY);
  const sx = r.vybir([1, -1]);
  const sy = r.vybir([1, -1]);
  const A: [number, number] = [r.chyslo(-6, 6), r.chyslo(-6, 6)];
  return [A, [A[0] + sx * dx, A[1] + sy * dy], [sx * dx, sy * dy]];
}

function koordynaty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [M, N, v1] = vidrizok(r);
    let [K, L, v2] = vidrizok(r);
    const rivni = r.shans();
    if (rivni) {
      // Другий відрізок — той самий вектор, повернутий чи віддзеркалений.
      const [x, y] = v1;
      const vv: [number, number] = r.vybir([[-y, x], [y, -x], [-x, y], [x, -y], [y, x]]);
      L = [K[0] + vv[0], K[1] + vv[1]];
      v2 = vv;
    }
    const [d1, d2] = [dovzhyna2(v1), dovzhyna2(v2)];
    if ((d1 === d2) !== rivni) continue;
    return {
      pytannia: `Чи існує переміщення, яке переводить відрізок $MN$ у відрізок $KL$, якщо $${tochka('M', M)}$, $${tochka('N', N)}$, $${tochka('K', K)}$, $${tochka('L', L)}$?`,
      vidpovid: rivni ? 'так' : 'ні',
      varianty: TAK_NI,
      pidkazka: 'Порівняй довжини: $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.',
      rozviazok: `$MN = \\sqrt{${ch(v1[0])}^2 + ${ch(v1[1])}^2} = ${korin(d1)}$, $KL = \\sqrt{${ch(v2[0])}^2 + ${ch(v2[1])}^2} = ${korin(d2)}$. ${rivni ? 'Довжини рівні — так, існує.' : 'Довжини різні — ні.'}`.replace(/\\sqrt\{(-?\d+)\}\^2/g, '$1^2').replace(/(−\d+)\^2/g, '($1)^2'),
    };
  }
}

function dovzhynaObrazu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [A, B, v] = vidrizok(r);
    const d = dovzhyna2(v);
    if (!Number.isInteger(Math.sqrt(d)) || v[0] === 0 || v[1] === 0) continue;
    const kv = (n: number) => (n < 0 ? `(${ch(n)})^2` : `${n}^2`);
    return {
      pytannia: `Під час переміщення відрізок $AB$ перейшов у відрізок $A'B'$. Знайди $A'B'$, якщо $${tochka('A', A)}$, $${tochka('B', B)}$.`,
      vidpovid: Math.sqrt(d),
      pidkazka: 'Переміщення зберігає відстані: $A\'B\' = AB$. Знайди $AB$ за координатами.',
      rozviazok: `$AB = \\sqrt{${kv(B[0] - A[0])} + ${kv(B[1] - A[1])}} = \\sqrt{${d}} = ${Math.sqrt(d)}$, тож і $A'B' = ${Math.sqrt(d)}$.`,
    };
  }
}

const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]];

function hipotenuza(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.vybir(TRIIKY);
  return {
    pytannia: `Під час переміщення прямокутний трикутник $ABC$ з катетами $AC = ${a}$ см і $BC = ${b}$ см перейшов у трикутник $A'B'C'$. Знайди $A'B'$.`,
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: 'Трикутник-образ рівний даному, тож $A\'B\' = AB$ — гіпотенуза.',
    rozviazok: `$AB = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}$ см, а переміщення зберігає відстані: $A'B' = ${c}$ см.`,
  };
}

function perymetr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(2, 9), r.chyslo(2, 9)];
    const P = a + b;
    const c = r.chyslo(2, P - 2);
    const d = P - c;
    if (a === b || c === d || (c === a && d === b) || (c === b && d === a)) continue;
    const ploshcha = r.shans();
    if (ploshcha && a * b !== c * d) {
      return {
        pytannia: `Чи існує переміщення, яке переводить прямокутник зі сторонами $${a}$ см і $${b}$ см у прямокутник зі сторонами $${c}$ см і $${d}$ см?`,
        vidpovid: 'ні',
        varianty: TAK_NI,
        pidkazka: 'Переміщення зберігає довжини всіх відрізків, а не лише периметр.',
        rozviazok: `Периметри однакові ($2 \\cdot ${P} = ${2 * P}$ см), але сторони різні: сторона $${a}$ см мала б перейти у рівну їй, а такої немає. Тож ні.`,
      };
    }
    return {
      pytannia: `Чи існує переміщення, яке переводить прямокутник зі сторонами $${a}$ см і $${b}$ см у прямокутник зі сторонами $${b}$ см і $${a}$ см?`,
      vidpovid: 'так',
      varianty: TAK_NI,
      pidkazka: 'Порівняй сторони: чи рівні прямокутники?',
      rozviazok: 'Так: це рівні прямокутники, лише розташовані по-різному (наприклад, повернуті на $90°$).',
    };
  }
}

// ——— Рівень 3 ———

const TVERDZHENNIA: [string, string, boolean, string][] = [
  ['$ABCD$ — паралелограм зі сторонами $4$ см і $6$ см', 'сторона $AB$ переходить у сторону $CD$', true, 'Протилежні сторони паралелограма рівні: $AB = CD$.'],
  ['$ABCD$ — паралелограм зі сторонами $4$ см і $6$ см', 'сторона $AB$ переходить у сторону $BC$', false, 'Сусідні сторони різні: $4 \\ne 6$.'],
  ['$ABCD$ — паралелограм з кутом $\\angle A = 60°$', 'кут $BAD$ переходить у кут $BCD$', true, 'Протилежні кути паралелограма рівні: обидва по $60°$.'],
  ['$ABCD$ — паралелограм з кутом $\\angle A = 60°$', 'кут $A$ переходить у кут $B$', false, 'Сусідні кути: $60°$ і $120°$ — різні.'],
  ['$KLMN$ — ромб', 'сторона $KL$ переходить у сторону $KN$', true, 'Усі сторони ромба рівні.'],
  ['$KLMN$ — ромб з кутом $\\angle K = 50°$', 'кут $KLN$ переходить у кут $MNL$', true, 'Це внутрішні різносторонні кути при $KL \\parallel MN$ і січній $LN$ — вони рівні.'],
  ['$KLMN$ — ромб з кутом $\\angle K = 50°$', 'діагональ $KM$ переходить у діагональ $LN$', false, 'Діагоналі ромба рівні лише тоді, коли він квадрат, а тут кут $50°$.'],
  ['$ABCD$ — прямокутник', 'діагональ $AC$ переходить у діагональ $BD$', true, 'Діагоналі прямокутника рівні.'],
  ['$ABC$ — рівнобедрений трикутник з основою $AB$', 'відрізок $AC$ переходить у відрізок $BC$', true, 'Бічні сторони рівні: $AC = BC$.'],
  ['$ABC$ — рівнобедрений трикутник з основою $AB$ і кутом $\\angle C = 40°$', 'кут $A$ переходить у кут $C$', false, '$\\angle A = (180° - 40°) : 2 = 70°$, а $\\angle C = 40°$.'],
  ['$ABC$ — рівносторонній трикутник', 'кут $A$ переходить у кут $C$', true, 'Усі кути по $60°$.'],
  ['$ABCD$ — квадрат', 'трикутник $ABC$ переходить у трикутник $CDA$', true, 'Діагональ ділить квадрат на два рівні трикутники: $AB = CD$, $BC = DA$, $AC$ — спільна.'],
];

function fihury(r: Vypadok): TrenZavdannia {
  const [f, shcho, tak, chomu] = r.vybir(TVERDZHENNIA);
  return {
    pytannia: `${f}. Чи існує переміщення, за якого ${shcho}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TAK_NI,
    pidkazka: PIDKAZKA,
    rozviazok: `${chomu} ${tak ? 'Тож так.' : 'Тож ні.'}`,
  };
}

/** Коло (x − a)² + (y − b)² = r² у вигляді x² + y² + px + qy + s = 0. */
function kolo(a: number, b: number, R: number) {
  const chlen = (k: number, z: string) => (k === 0 ? '' : `${k < 0 ? ' - ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${z}`);
  const s = a * a + b * b - R * R;
  return `x^2 + y^2${chlen(-2 * a, 'x')}${chlen(-2 * b, 'y')}${s === 0 ? '' : s < 0 ? ` - ${-s}` : ` + ${s}`} = 0`;
}
const rivnKolaKan = (a: number, b: number, R: number) => `${a === 0 ? 'x^2' : `(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2`} + ${b === 0 ? 'y^2' : `(y ${b < 0 ? '+' : '-'} ${Math.abs(b)})^2`} = ${R * R}`;

function kola(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a1, b1, a2, b2] = [r.krim(-5, 5, [0]), r.chyslo(-5, 5), r.chyslo(-5, 5), r.krim(-5, 5, [0])];
    const R1 = r.chyslo(1, 6);
    const rivni = r.shans();
    const R2 = rivni ? R1 : R1 + r.krim(-2, 2, [0]);
    if (R2 < 1 || (a1 === a2 && b1 === b2)) continue;
    return {
      pytannia: `Чи існує переміщення, яке переводить коло $${kolo(a1, b1, R1)}$ у коло $${kolo(a2, b2, R2)}$?`,
      vidpovid: rivni ? 'так' : 'ні',
      varianty: TAK_NI,
      pidkazka: 'Виділи повні квадрати й порівняй радіуси: кола з рівними радіусами рівні.',
      rozviazok: `$${rivnKolaKan(a1, b1, R1)}$ — радіус $${R1}$; $${rivnKolaKan(a2, b2, R2)}$ — радіус $${R2}$. ${rivni ? 'Радіуси рівні — так.' : 'Радіуси різні — ні.'}`,
    };
  }
}

export default {
  rivni: ['чи існує переміщення, сторони й кути образу', 'координати, гіпотенуза, периметр — ще не рівність', 'паралелограм, ромб, трикутник, кола'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([vidrizokChyKut, storonaObrazu, kutyObrazu])(r);
    if (riven === 2) return r.vybir([koordynaty, dovzhynaObrazu, hipotenuza, perymetr])(r);
    return r.vybir([fihury, fihury, kola])(r);
  },
} satisfies Henerator;
