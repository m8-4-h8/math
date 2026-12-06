// Симетрія відносно прямої (Істер, геометрія 9, § 20): відносно осі абсцис (x; y) → (x; −y), відносно осі ординат
// (x; y) → (−x; y), відносно прямої x = c чи y = c — 2c мінус координата; чи симетричні точки, невідомі координати,
// скільки осей симетрії має фігура, ромб і квадрат з осями симетрії на осях координат, образ трикутника й кола.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { peretvorennia, type VydPeretvorennia } from '../peretvorennia.ts';
import type { P } from '../trykutnyky.ts';

const TAK_NI = ['так', 'ні'];
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const zapyshy = (vid: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
const d = (n: number) => (n < 0 ? `(${ch(n)})` : `${n}`);
const tochka = (r: Vypadok, m: number): P => {
  for (;;) {
    const p: P = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (p[0] !== 0 && p[1] !== 0 && Math.abs(p[0]) !== Math.abs(p[1])) return p;
  }
};
const LITERY = ['A', 'B', 'C', 'M', 'N', 'K', 'P'];

/** Вісь абсцис (y = 0) чи ординат (x = 0): образ, назва, що змінює знак. */
const OSI = {
  abs: { obraz: ([x, y]: P): P => [x, -y], nazva: 'осі абсцис', vyd: { vis: 'y', c: 0 } as VydPeretvorennia, znak: 'ордината' },
  ord: { obraz: ([x, y]: P): P => [-x, y], nazva: 'осі ординат', vyd: { vis: 'x', c: 0 } as VydPeretvorennia, znak: 'абсциса' },
};
type Vis = keyof typeof OSI;
const PIDKAZKA_OSI = 'Відносно осі абсцис змінює знак ордината $y$, відносно осі ординат — абсциса $x$.';

// ——— Рівень 1 ———

function obrazVis(r: Vypadok): TrenZavdannia {
  const A = tochka(r, 7);
  const vis: Vis = r.vybir(['abs', 'ord']);
  const o = OSI[vis];
  const l = r.vybir(LITERY);
  const A2 = o.obraz(A);
  const vid = para(...A2);
  return {
    pytannia: `Знайди координати точки $${l}'$, симетричної точці $${l}${para(...A)}$ відносно ${o.nazva}. ${zapyshy(vid)}`,
    malunok: peretvorennia({ fihura: [A], litery: [l], vyd: o.vyd, obraz: false, koordynaty: true }),
    vidpovid: vid,
    pidkazka: PIDKAZKA_OSI,
    rozviazok: `Змінює знак лише ${o.znak}: $${l}'${vid}$. Перевірка: відрізок $${l}${l}'$ ${vis === 'abs' ? 'вертикальний, а його середина' : 'горизонтальний, а його середина'} $${vis === 'abs' ? para(A[0], 0) : para(0, A[1])}$ лежить на осі ✓`,
  };
}

function symetrychni(r: Vypadok): TrenZavdannia {
  const A = tochka(r, 8);
  const vis: Vis = r.vybir(['abs', 'ord']);
  const inshaVis: Vis = vis === 'abs' ? 'ord' : 'abs';
  const vyd = r.vybir(['tak', 'tak', 'insha', 'pochatok']);
  const B: P = vyd === 'tak' ? OSI[vis].obraz(A) : vyd === 'insha' ? OSI[inshaVis].obraz(A) : [-A[0], -A[1]];
  const tak = vyd === 'tak';
  return {
    pytannia: `Чи симетричні точки $A${para(...A)}$ і $B${para(...B)}$ відносно ${OSI[vis].nazva}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TAK_NI,
    pidkazka: PIDKAZKA_OSI,
    rozviazok: tak
      ? `Змінила знак лише ${OSI[vis].znak} — так.`
      : vyd === 'insha'
        ? `Змінила знак ${OSI[inshaVis].znak}, тож точки симетричні відносно ${OSI[inshaVis].nazva}, а не ${OSI[vis].nazva}. Ні.`
        : 'Змінились обидва знаки — це симетрія відносно початку координат, а не відносно осі. Ні.',
  };
}

const OSI_FIHUR: [string, number, string][] = [
  ['відрізок', 2, 'пряма, що містить відрізок, і серединний перпендикуляр до нього'],
  ['промінь', 1, 'лише пряма, що містить промінь'],
  ['нерозгорнутий кут', 1, 'бісектриса кута'],
  ['рівнобедрений трикутник, який не є рівностороннім', 1, 'пряма, що містить висоту до основи'],
  ['рівносторонній трикутник', 3, 'прямі, що містять його висоти'],
  ['різносторонній трикутник', 0, 'жоден згин не суміщає його половини'],
  ['прямокутник, який не є квадратом', 2, 'прямі через середини протилежних сторін (діагоналі — не осі)'],
  ['ромб, який не є квадратом', 2, 'прямі, що містять діагоналі'],
  ['квадрат', 4, 'дві діагоналі й дві прямі через середини протилежних сторін'],
  ['паралелограм, який не є ні ромбом, ні прямокутником', 0, 'у нього є центр симетрії, але немає осі'],
  ['рівнобічна трапеція', 1, 'пряма через середини основ'],
  ['правильний п\'ятикутник', 5, 'у правильного $n$-кутника $n$ осей симетрії'],
  ['правильний шестикутник', 6, 'у правильного $n$-кутника $n$ осей симетрії'],
  ['правильний восьмикутник', 8, 'у правильного $n$-кутника $n$ осей симетрії'],
];

function kilkistOsei(r: Vypadok): TrenZavdannia {
  const [f, n, yaki] = r.vybir(OSI_FIHUR);
  return {
    pytannia: `Скільки осей симетрії має ${f}?`,
    vidpovid: n,
    pidkazka: 'Вісь симетрії — пряма, по якій фігуру можна «зігнути» так, щоб її половини збіглися.',
    rozviazok: `${n === 0 ? 'Жодної' : n}: ${yaki}.`,
  };
}

// ——— Рівень 2 ———

function znaityXY(r: Vypadok): TrenZavdannia {
  const A = tochka(r, 8);
  const vis: Vis = r.vybir(['abs', 'ord']);
  const A2 = OSI[vis].obraz(A);
  const pershaX = r.shans();
  const [P1, P2] = pershaX ? [`A(x; ${ch(A[1])})`, `A'(${ch(A2[0])}; y)`] : [`A(${ch(A[0])}; y)`, `A'(x; ${ch(A2[1])})`];
  const [x, y] = pershaX ? [A[0], A2[1]] : [A2[0], A[1]];
  const vid = para(x, y);
  return {
    pytannia: `Точки $${P1}$ і $${P2}$ симетричні відносно ${OSI[vis].nazva}. Знайди $x$ і $y$. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: `${PIDKAZKA_OSI} Друга координата в обох точок однакова.`,
    rozviazok:
      vis === 'abs'
        ? `Відносно осі абсцис абсциси однакові, а ординати протилежні: $x = ${ch(x)}$, $y = ${ch(y)}$.`
        : `Відносно осі ординат ординати однакові, а абсциси протилежні: $x = ${ch(x)}$, $y = ${ch(y)}$.`,
  };
}

function obrazPriama(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A = tochka(r, 6);
    const vertykalna = r.shans();
    const c = r.krim(-4, 4, [0]);
    if ((vertykalna ? A[0] : A[1]) === c) continue;
    const A2: P = vertykalna ? [2 * c - A[0], A[1]] : [A[0], 2 * c - A[1]];
    const l = r.vybir(LITERY);
    const vid = para(...A2);
    const priama = vertykalna ? `x = ${ch(c)}` : `y = ${ch(c)}`;
    return {
      pytannia: `Знайди координати точки $${l}'$, симетричної точці $${l}${para(...A)}$ відносно прямої $${priama}$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: [A], litery: [l], vyd: { vis: vertykalna ? 'x' : 'y', c }, obraz: false, koordynaty: true }),
      vidpovid: vid,
      pidkazka: `Відрізок $${l}${l}'$ перпендикулярний до прямої $${priama}$, а його середина лежить на ній: ${vertykalna ? 'ордината не змінюється, а $\\frac{x + x\'}{2} = ' : 'абсциса не змінюється, а $\\frac{y + y\'}{2} = '}${ch(c)}$.`,
      rozviazok: vertykalna
        ? `Ордината та сама: $y' = ${ch(A[1])}$. Середина на прямій: $x' = 2 \\cdot ${d(c)} - ${d(A[0])} = ${ch(A2[0])}$. Отже, $${l}'${vid}$.`
        : `Абсциса та сама: $x' = ${ch(A[0])}$. Середина на прямій: $y' = 2 \\cdot ${d(c)} - ${d(A[1])} = ${ch(A2[1])}$. Отже, $${l}'${vid}$.`,
    };
  }
}

function symetrychniPriama(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A = tochka(r, 6);
    const vertykalna = r.shans();
    const c = r.krim(-4, 4, [0]);
    if ((vertykalna ? A[0] : A[1]) === c) continue;
    const pravylna: P = vertykalna ? [2 * c - A[0], A[1]] : [A[0], 2 * c - A[1]];
    const vyd = r.vybir(['tak', 'tak', 'znak', 'zsuv']);
    // Пастки: лише змінили знак (як для осі координат) або зсунули на 2.
    const B: P = vyd === 'tak' ? pravylna : vyd === 'znak' ? (vertykalna ? [-A[0], A[1]] : [A[0], -A[1]]) : vertykalna ? [pravylna[0] + r.vybir([-2, 2]), A[1]] : [A[0], pravylna[1] + r.vybir([-2, 2])];
    if (vyd !== 'tak' && B[0] === pravylna[0] && B[1] === pravylna[1]) continue;
    const priama = vertykalna ? `x = ${ch(c)}` : `y = ${ch(c)}`;
    const i = vertykalna ? 0 : 1;
    const ser = (A[i] + B[i]) / 2;
    const tak = vyd === 'tak';
    return {
      pytannia: `Чи симетричні точки $A${para(...A)}$ і $B${para(...B)}$ відносно прямої $${priama}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: TAK_NI,
      pidkazka: `Середина відрізка $AB$ має лежати на прямій $${priama}$, а сам відрізок — бути до неї перпендикулярним.`,
      rozviazok: `${vertykalna ? 'Ординати' : 'Абсциси'} однакові, тож $AB$ перпендикулярний до прямої. ${vertykalna ? 'Абсциса' : 'Ордината'} середини: $\\frac{${ch(A[i])} + ${d(B[i])}}{2} = ${ch(ser).replace('.', '{,}')}$${tak ? ` — середина на прямій. Так.` : `, а не $${ch(c)}$. Ні.`}`,
    };
  }
}

// ——— Рівень 3 ———

function romb(r: Vypadok): TrenZavdannia {
  const u = r.krim(-5, 5, [0]);
  const v = r.krim(-5, 5, [0]);
  const kvadrat = Math.abs(u) === Math.abs(v);
  const nazva = kvadrat ? 'квадрата' : 'ромба';
  const umova = `Осі координат є осями симетрії ${nazva}. Середина однієї з його сторін — точка $N${para(u, v)}$.`;
  const shcho = r.vybir(['vershyna', 'diagonal', 'ploshcha']);
  const kroky = `Вершини лежать на осях: $(${ch(2 * u)}; 0)$ і $(0; ${ch(2 * v)})$ — кінці сторони з серединою $N$, а інші дві симетричні їм: $(${ch(-2 * u)}; 0)$, $(0; ${ch(-2 * v)})$.`;
  if (shcho === 'vershyna') {
    const naOx = r.shans();
    const vid = naOx ? para(2 * Math.abs(u), 0) : para(0, 2 * Math.abs(v));
    return {
      pytannia: `${umova} Знайди координати вершини, що лежить на ${naOx ? 'додатній півосі абсцис' : 'додатній півосі ординат'}. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Вершини лежать на осях симетрії, тобто на осях координат, а $N$ — середина відрізка між вершинами на двох осях.',
      rozviazok: `${kroky} Шукана вершина — $${vid}$.`,
    };
  }
  if (shcho === 'diagonal') {
    const naOx = r.shans();
    const D = naOx ? 4 * Math.abs(u) : 4 * Math.abs(v);
    return {
      pytannia: `${umova} Знайди довжину діагоналі, що лежить на осі ${naOx ? 'абсцис' : 'ординат'}.`,
      vidpovid: D,
      pidkazka: 'Вершина на осі має вдвічі більшу координату, ніж середина сторони $N$.',
      rozviazok: `${kroky} Діагональ: $${2 * (naOx ? Math.abs(u) : Math.abs(v))} \\cdot 2 = ${D}$.`,
    };
  }
  const [d1, d2] = [4 * Math.abs(u), 4 * Math.abs(v)];
  return {
    pytannia: `${umova} Знайди площу ${nazva}.`,
    vidpovid: (d1 * d2) / 2,
    pidkazka: 'Площа ромба дорівнює половині добутку діагоналей, а діагоналі лежать на осях координат.',
    rozviazok: `${kroky} Діагоналі $${d1}$ і $${d2}$, площа $\\frac{${d1} \\cdot ${d2}}{2} = ${(d1 * d2) / 2}$.`,
  };
}

function trykutnyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T: P[] = [[r.chyslo(-5, 5), r.chyslo(-5, 5)], [r.chyslo(-5, 5), r.chyslo(-5, 5)], [r.chyslo(-5, 5), r.chyslo(-5, 5)]];
    const [a, b, c] = T;
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) === 0) continue;
    const vertykalna = r.shans();
    const s = r.chyslo(-3, 3);
    const i = r.chyslo(0, 2);
    const V = T[i];
    if ((vertykalna ? V[0] : V[1]) === s) continue;
    const V2: P = vertykalna ? [2 * s - V[0], V[1]] : [V[0], 2 * s - V[1]];
    const L = ['A', 'B', 'C'];
    const vid = para(...V2);
    const priama = s === 0 ? (vertykalna ? 'осі ординат' : 'осі абсцис') : `прямої $${vertykalna ? 'x' : 'y'} = ${ch(s)}$`;
    return {
      pytannia: `Трикутник $ABC$ з вершинами $A${para(...a)}$, $B${para(...b)}$, $C${para(...c)}$ симетрично відобразили відносно ${priama}. Знайди координати вершини $${L[i]}'$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: T, vyd: { vis: vertykalna ? 'x' : 'y', c: s }, obraz: false }),
      vidpovid: vid,
      pidkazka: `Відобрази лише вершину $${L[i]}$: ${vertykalna ? 'ордината не змінюється' : 'абсциса не змінюється'}, а середина $${L[i]}${L[i]}'$ лежить на осі.`,
      rozviazok: vertykalna
        ? `$x' = 2 \\cdot ${d(s)} - ${d(V[0])} = ${ch(V2[0])}$, $y' = ${ch(V[1])}$. Отже, $${L[i]}'${vid}$.`
        : `$x' = ${ch(V[0])}$, $y' = 2 \\cdot ${d(s)} - ${d(V[1])} = ${ch(V2[1])}$. Отже, $${L[i]}'${vid}$.`,
    };
  }
}

const kvadrat = (z: string, a: number) => (a === 0 ? `${z}^2` : `(${z} ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2`);
const rivnKola = ([a, b]: P, R: number) => `${kvadrat('x', a)} + ${kvadrat('y', b)} = ${R * R}`;

function kolo(r: Vypadok): TrenZavdannia {
  const C = tochka(r, 6);
  const R = r.chyslo(2, 7);
  const vis: Vis = r.vybir(['abs', 'ord']);
  const C2 = OSI[vis].obraz(C);
  const vid = para(...C2);
  return {
    pytannia: `Коло $${rivnKola(C, R)}$ симетрично відобразили відносно ${OSI[vis].nazva}. Знайди координати центра нового кола. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Симетрія — переміщення: центр переходить у симетричну точку, радіус не змінюється.',
    rozviazok: `Центр $${para(...C)}$ переходить у $${vid}$ (змінює знак ${OSI[vis].znak}). Нове коло: $${rivnKola(C2, R)}$.`,
  };
}

export default {
  rivni: ['образ точки відносно осей координат, скільки осей симетрії', 'невідомі координати, пряма x = c чи y = c', 'ромб і квадрат, трикутник, коло'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obrazVis, symetrychni, kilkistOsei])(r);
    if (riven === 2) return r.vybir([znaityXY, obrazPriama, symetrychniPriama])(r);
    return r.vybir([romb, trykutnyk, kolo])(r);
  },
} satisfies Henerator;
