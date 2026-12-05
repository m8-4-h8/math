// Симетрія відносно точки (Істер, геометрія 9, § 19): точка O — середина відрізка AA′, тож відносно початку координат
// (x; y) → (−x; −y), а відносно O(a; b) — (2a − x; 2b − y); центр симетрії двох точок, невідомі координати, чи симетричні
// точки; образ кола, вершина паралелограма, які фігури центрально-симетричні.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { peretvorennia } from '../peretvorennia.ts';
import type { P } from '../trykutnyky.ts';

const TAK_NI = ['так', 'ні'];
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const zapyshy = (vid: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
/** Число в дужках, якщо від'ємне: «2 · (−3)». */
const d = (n: number) => (n < 0 ? `(${ch(n)})` : `${n}`);
const tochka = (r: Vypadok, m: number, bezNulia = true): P => {
  for (;;) {
    const p: P = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (!bezNulia || (p[0] !== 0 && p[1] !== 0)) return p;
  }
};
const LITERY = ['A', 'B', 'C', 'M', 'N', 'K', 'P'];
const SERED = 'Точка $O$ — середина відрізка, що сполучає симетричні точки.';

/** x′ = 2a − x і y′ = 2b − y з поясненням. */
function formulyObrazu(A: P, O: P, nx = "x'", ny = "y'") {
  const A2: P = [2 * O[0] - A[0], 2 * O[1] - A[1]];
  return { A2, kroky: `$${nx} = 2 \\cdot ${d(O[0])} - ${d(A[0])} = ${ch(A2[0])}$, $${ny} = 2 \\cdot ${d(O[1])} - ${d(A[1])} = ${ch(A2[1])}$` };
}

// ——— Рівень 1 ———

function obrazPochatok(r: Vypadok): TrenZavdannia {
  const A = tochka(r, 6);
  const l = r.vybir(LITERY);
  const vid = para(-A[0], -A[1]);
  return {
    pytannia: `Знайди координати точки $${l}'$, симетричної точці $${l}${para(...A)}$ відносно початку координат. ${zapyshy(vid)}`,
    malunok: peretvorennia({ fihura: [A], litery: [l], vyd: { tsentr: [0, 0] }, obraz: false, koordynaty: true }),
    vidpovid: vid,
    pidkazka: 'Відносно початку координат кожна координата змінює знак на протилежний.',
    rozviazok: `Обидві координати змінюють знак: $${l}'${vid}$. Перевірка: $${d(A[0])} + ${d(-A[0])} = 0$, $${d(A[1])} + ${d(-A[1])} = 0$, тож середина $${l}${l}'$ — початок координат ✓`,
  };
}

function obrazTsentr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const O = tochka(r, 4, false);
    const A = tochka(r, 5, false);
    if ((O[0] === 0 && O[1] === 0) || (A[0] === O[0] && A[1] === O[1])) continue;
    const { A2, kroky } = formulyObrazu(A, O);
    const l = r.vybir(LITERY);
    const vid = para(...A2);
    return {
      pytannia: `Знайди координати точки $${l}'$, симетричної точці $${l}${para(...A)}$ відносно точки $O${para(...O)}$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: [A], litery: [l], vyd: { tsentr: O }, obraz: false, koordynaty: true }),
      vidpovid: vid,
      pidkazka: `${SERED} Тож $x' = 2a - x$, $y' = 2b - y$, де $(a; b)$ — координати $O$.`,
      rozviazok: `${kroky}. Отже, $${l}'${vid}$. Перевірка: $(${ch(A[0])} + ${d(A2[0])}) : 2 = ${ch(O[0])}$, $(${ch(A[1])} + ${d(A2[1])}) : 2 = ${ch(O[1])}$ ✓`,
    };
  }
}

function symetrychniPochatok(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A = tochka(r, 8);
    if (Math.abs(A[0]) === Math.abs(A[1])) continue;
    const vyd = r.vybir(['tak', 'tak', 'x', 'y']);
    const B: P = vyd === 'tak' ? [-A[0], -A[1]] : vyd === 'x' ? [-A[0], A[1]] : [A[0], -A[1]];
    const tak = vyd === 'tak';
    return {
      pytannia: `Чи симетричні точки $A${para(...A)}$ і $B${para(...B)}$ відносно початку координат?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: TAK_NI,
      pidkazka: 'Відносно початку координат мають змінити знак обидві координати.',
      rozviazok: tak
        ? 'Обидві координати змінили знак — так.'
        : `Змінила знак лише ${vyd === 'x' ? 'абсциса' : 'ордината'}: середина $AB$ — точка $${vyd === 'x' ? para(0, A[1]) : para(A[0], 0)}$, а не початок координат. Тож ні.`,
    };
  }
}

// ——— Рівень 2 ———

function znaityTsentr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const O = tochka(r, 5, false);
    const M = tochka(r, 7, false);
    if (M[0] === O[0] || M[1] === O[1]) continue;
    const N: P = [2 * O[0] - M[0], 2 * O[1] - M[1]];
    const vid = para(...O);
    return {
      pytannia: `Які координати має точка $O$, відносно якої симетричні точки $M${para(...M)}$ і $N${para(...N)}$? ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Центр симетрії — середина відрізка $MN$: $x = \\frac{x_1 + x_2}{2}$, $y = \\frac{y_1 + y_2}{2}$.',
      rozviazok: `$O$ — середина $MN$: $x = \\frac{${ch(M[0])} + ${d(N[0])}}{2} = ${ch(O[0])}$, $y = \\frac{${ch(M[1])} + ${d(N[1])}}{2} = ${ch(O[1])}$. Отже, $O${vid}$.`,
    };
  }
}

function znaityXY(r: Vypadok): TrenZavdannia {
  for (;;) {
    const O = tochka(r, 6, false);
    const A = tochka(r, 8, false);
    if (A[0] === O[0] || A[1] === O[1]) continue;
    const A2: P = [2 * O[0] - A[0], 2 * O[1] - A[1]];
    if (Math.abs(A2[0]) > 15 || Math.abs(A2[1]) > 15) continue;
    // Невідома абсциса в одній точці, ордината — в іншій, як у підручнику.
    const pershaX = r.shans();
    const [Ptekst, P2tekst] = pershaX ? [`A(x; ${ch(A[1])})`, `A'(${ch(A2[0])}; y)`] : [`A(${ch(A[0])}; y)`, `A'(x; ${ch(A2[1])})`];
    const [x, y] = pershaX ? [A[0], A2[1]] : [A2[0], A[1]];
    const [vidomeX, vidomeY] = pershaX ? [A2[0], A[1]] : [A[0], A2[1]];
    const vid = para(x, y);
    return {
      pytannia: `Точки $${Ptekst}$ і $${P2tekst}$ симетричні відносно точки $O${para(...O)}$. Знайди $x$ і $y$. Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`,
      vidpovid: vid,
      pidkazka: `${SERED} Запиши формули координат середини й розв'яжи два рівняння.`,
      rozviazok: `$\\frac{x + ${d(vidomeX)}}{2} = ${ch(O[0])}$, $x = 2 \\cdot ${d(O[0])} - ${d(vidomeX)} = ${ch(x)}$; $\\frac{y + ${d(vidomeY)}}{2} = ${ch(O[1])}$, $y = 2 \\cdot ${d(O[1])} - ${d(vidomeY)} = ${ch(y)}$. Відповідь: $${vid}$.`,
    };
  }
}

function symetrychniO(r: Vypadok): TrenZavdannia {
  for (;;) {
    const O = tochka(r, 4);
    const A = tochka(r, 6, false);
    if (A[0] === O[0] || A[1] === O[1]) continue;
    const vyd = r.vybir(['tak', 'tak', 'pochatok', 'zsuv']);
    const pravylna: P = [2 * O[0] - A[0], 2 * O[1] - A[1]];
    const B: P = vyd === 'tak' ? pravylna : vyd === 'pochatok' ? [-A[0], -A[1]] : r.shans() ? [pravylna[0] + r.vybir([-2, 2]), pravylna[1]] : [pravylna[0], pravylna[1] + r.vybir([-2, 2])];
    const S: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const tak = vyd === 'tak';
    return {
      pytannia: `Чи симетричні точки $A${para(...A)}$ і $B${para(...B)}$ відносно точки $O${para(...O)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: TAK_NI,
      pidkazka: 'Знайди середину відрізка $AB$ і порівняй її з точкою $O$.',
      rozviazok: `Середина $AB$: $\\frac{${ch(A[0])} + ${d(B[0])}}{2} = ${ch(S[0])}$, $\\frac{${ch(A[1])} + ${d(B[1])}}{2} = ${ch(S[1])}$. ${tak ? 'Це точка $O$ — так.' : `Точка $${para(...S)}$ — не $O$, тож ні.`}`,
    };
  }
}

// ——— Рівень 3 ———

const kvadrat = (z: string, a: number) => (a === 0 ? `${z}^2` : `(${z} ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2`);
const rivnKola = ([a, b]: P, R: number) => `${kvadrat('x', a)} + ${kvadrat('y', b)} = ${R * R}`;

function kolo(r: Vypadok): TrenZavdannia {
  for (;;) {
    const C = tochka(r, 6);
    const R = r.chyslo(2, 7);
    const pochatok = r.shans();
    const O: P = pochatok ? [0, 0] : tochka(r, 4);
    if (C[0] === O[0] || C[1] === O[1]) continue;
    const C2: P = [2 * O[0] - C[0], 2 * O[1] - C[1]];
    const vid = para(...C2);
    const shchodo = pochatok ? 'початку координат' : `точки $O${para(...O)}$`;
    return {
      pytannia: `Коло $${rivnKola(C, R)}$ симетрично відобразили відносно ${shchodo}. Знайди координати центра нового кола. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Центр кола переходить у симетричну йому точку, а радіус не змінюється (симетрія — переміщення).',
      rozviazok: `Центр $${para(...C)}$ переходить у ${pochatok ? `точку з протилежними координатами $${vid}$` : `$${vid}$: ${formulyObrazu(C, O).kroky}`}. Рівняння нового кола: $${rivnKola(C2, R)}$.`,
    };
  }
}

function paralelohram(r: Vypadok): TrenZavdannia {
  for (;;) {
    const O = tochka(r, 3, false);
    const A = tochka(r, 6, false);
    const B = tochka(r, 6, false);
    // Вершини A, B і центр O не на одній прямій, щоб паралелограм не виродився.
    if ((A[0] - O[0]) * (B[1] - O[1]) === (A[1] - O[1]) * (B[0] - O[0])) continue;
    const pytaiemoC = r.shans();
    const [V, N, Z] = pytaiemoC ? [A, 'C', 'A'] : [B, 'D', 'B'];
    const { A2, kroky } = formulyObrazu(V, O, `x_${N}`, `y_${N}`);
    if (Math.abs(A2[0]) > 12 || Math.abs(A2[1]) > 12) continue;
    const vid = para(...A2);
    return {
      pytannia: `Діагоналі паралелограма $ABCD$ перетинаються в точці $O${para(...O)}$, $A${para(...A)}$, $B${para(...B)}$. Знайди координати вершини $${N}$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: [A, B], litery: ['A', 'B'], vyd: { tsentr: O }, obraz: false, koordynaty: true }),
      vidpovid: vid,
      pidkazka: `Діагоналі паралелограма точкою перетину діляться навпіл, тож $${N}$ симетрична $${Z}$ відносно $O$.`,
      rozviazok: `$O$ — середина діагоналі $${Z}${N}$: ${kroky}. Отже, $${N}${vid}$.`,
    };
  }
}

const FIHURY: [string, boolean, string][] = [
  ['відрізок', true, 'Центр симетрії — середина відрізка.'],
  ['промінь', false, 'Промінь має початок лише з одного боку — його образ «дивиться» в протилежний бік.'],
  ['пряма', true, 'Центр симетрії — будь-яка точка прямої.'],
  ['коло', true, 'Центр симетрії — центр кола.'],
  ['паралелограм', true, 'Центр симетрії — точка перетину діагоналей.'],
  ['ромб', true, 'Ромб — паралелограм: центр симетрії — точка перетину діагоналей.'],
  ['прямокутник', true, 'Прямокутник — паралелограм: центр симетрії — точка перетину діагоналей.'],
  ['квадрат', true, 'Центр симетрії — точка перетину діагоналей.'],
  ['рівносторонній трикутник', false, 'Образ вершини опинився б по інший бік від центра, де вершини трикутника немає.'],
  ['рівнобічна трапеція', false, 'Основи трапеції різні, а симетрія переводить сторону в рівну їй паралельну сторону.'],
  ['правильний шестикутник', true, 'Протилежні вершини симетричні відносно центра шестикутника.'],
  ['правильний п\'ятикутник', false, 'У п\'ятикутника непарна кількість вершин: навпроти вершини лежить сторона, а не вершина.'],
  ['гіпербола $y = \\frac{6}{x}$', true, 'Точки $(x; y)$ і $(-x; -y)$ обидві на графіку: центр симетрії — початок координат.'],
  ['парабола $y = x^2$', false, 'Точка $(1; 1)$ на параболі, а симетрична їй $(-1; -1)$ — ні.'],
  ['нерозгорнутий кут', false, 'Образ кута — вертикальний кут, а не сам кут.'],
];

function maeTsentr(r: Vypadok): TrenZavdannia {
  const [f, tak, chomu] = r.vybir(FIHURY);
  return {
    pytannia: `Чи має центр симетрії ${f}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TAK_NI,
    pidkazka: 'Фігура центрально-симетрична, якщо для кожної її точки симетрична відносно центра точка теж належить фігурі.',
    rozviazok: `${tak ? 'Так.' : 'Ні.'} ${chomu}`,
  };
}

export default {
  rivni: ['образ точки відносно початку координат і точки O', 'центр симетрії, невідомі координати, чи симетричні точки', 'кола, паралелограм, центрально-симетричні фігури'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obrazPochatok, obrazTsentr, symetrychniPochatok])(r);
    if (riven === 2) return r.vybir([znaityTsentr, znaityXY, symetrychniO])(r);
    return r.vybir([kolo, paralelohram, maeTsentr])(r);
  },
} satisfies Henerator;
