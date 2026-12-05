// Паралельне перенесення (Істер, геометрія 9, § 22): формули x′ = x + a, y′ = y + b; образ і прообраз точки, формули за
// парою точок, на яку відстань зсуваються точки; чи існує одне перенесення для двох пар точок, образ кола; дві пари
// точок, вершина паралелограма, перенесення параболи y = x² і прямої.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { peretvorennia } from '../peretvorennia.ts';
import type { P } from '../trykutnyky.ts';

const TAK_NI = ['так', 'ні'];
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const zapyshy = (vid: string, shcho = '(x; y)') => `Запиши відповідь у вигляді $${shcho}$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
const d = (n: number) => (n < 0 ? `(${ch(n)})` : `${n}`);
/** «x + 3», «y − 2». */
const plus = (z: string, a: number) => (a < 0 ? `${z} - ${-a}` : `${z} + ${a}`);
const formuly = ([a, b]: P) => `x' = ${plus('x', a)}$, $y' = ${plus('y', b)}`;
const vektor = (r: Vypadok, m = 6): P => [r.krim(-m, m, [0]), r.krim(-m, m, [0])];
const tochka = (r: Vypadok, m = 6): P => [r.chyslo(-m, m), r.chyslo(-m, m)];
const LITERY = ['A', 'B', 'C', 'M', 'N', 'K'];

// ——— Рівень 1 ———

function obraz(r: Vypadok): TrenZavdannia {
  const v = vektor(r);
  const A = tochka(r);
  const l = r.vybir(LITERY);
  const A2: P = [A[0] + v[0], A[1] + v[1]];
  const vid = para(...A2);
  return {
    pytannia: `Паралельне перенесення задано формулами $${formuly(v)}$. У яку точку переходить точка $${l}${para(...A)}$? ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Підстав координати точки у формули замість $x$ і $y$.',
    rozviazok: `$x' = ${ch(A[0])} + ${d(v[0])} = ${ch(A2[0])}$, $y' = ${ch(A[1])} + ${d(v[1])} = ${ch(A2[1])}$. Отже, $${l}'${vid}$.`,
  };
}

function formulyZaParoiu(r: Vypadok): TrenZavdannia {
  const v = vektor(r, 8);
  const A = tochka(r);
  const A2: P = [A[0] + v[0], A[1] + v[1]];
  const vid = para(...v);
  return {
    pytannia: `Паралельне перенесення $x' = x + a$, $y' = y + b$ переводить точку $A${para(...A)}$ у точку $A'${para(...A2)}$. Знайди $a$ і $b$. ${zapyshy(vid, '(a; b)')}`,
    vidpovid: vid,
    pidkazka: "Підстав координати обох точок: $x' = x + a$, звідси $a = x' - x$.",
    rozviazok: `$a = ${ch(A2[0])} - ${d(A[0])} = ${ch(v[0])}$, $b = ${ch(A2[1])} - ${d(A[1])} = ${ch(v[1])}$. Формули: $${formuly(v)}$. Перевірка: $${ch(A[0])} + ${d(v[0])} = ${ch(A2[0])}$ ✓`,
  };
}

const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [8, 15, 17], [15, 8, 17]];

function vidstan(r: Vypadok): TrenZavdannia {
  const [a0, b0, c] = r.vybir(TRIIKY);
  const [a, b] = [a0 * r.vybir([1, -1]), b0 * r.vybir([1, -1])];
  return {
    pytannia: `Фігуру паралельно перенесли за формулами $${formuly([a, b])}$. На яку відстань перемістилася кожна її точка?`,
    vidpovid: c,
    pidkazka: 'Кожна точка зсувається на той самий вектор $(a; b)$, а його довжина $\\sqrt{a^2 + b^2}$.',
    rozviazok: `Вектор перенесення $${para(a, b)}$, його довжина $\\sqrt{${d(a)}^2 + ${d(b)}^2} = \\sqrt{${c * c}} = ${c}$.`,
  };
}

// ——— Рівень 2 ———

function proobraz(r: Vypadok): TrenZavdannia {
  const v = vektor(r);
  const A = tochka(r);
  const l = r.vybir(LITERY);
  const A2: P = [A[0] + v[0], A[1] + v[1]];
  const vid = para(...A);
  return {
    pytannia: `Паралельне перенесення задано формулами $${formuly(v)}$. Яка точка під час цього перенесення переходить у точку $${l}'${para(...A2)}$? ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: `Відомий образ, а шукаємо прообраз: підстав $${l}'$ замість $x'$ і $y'$ та розв'яжи рівняння.`,
    rozviazok: `$${ch(A2[0])} = ${plus('x', v[0])}$, $x = ${ch(A2[0])} - ${d(v[0])} = ${ch(A[0])}$; $${ch(A2[1])} = ${plus('y', v[1])}$, $y = ${ch(A2[1])} - ${d(v[1])} = ${ch(A[1])}$. Отже, $${l}${vid}$. Перевірка: $${ch(A[0])} + ${d(v[0])} = ${ch(A2[0])}$ ✓`,
  };
}

function isnuie(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = vektor(r);
    const [A, C] = [tochka(r), tochka(r)];
    if (A[0] === C[0] && A[1] === C[1]) continue;
    const tak = r.shans();
    const v2: P = tak ? v : r.shans() ? [v[0], v[1] + r.krim(-2, 2, [0])] : [v[0] + r.krim(-2, 2, [0]), v[1]];
    const [B, D]: P[] = [[A[0] + v[0], A[1] + v[1]], [C[0] + v2[0], C[1] + v2[1]]];
    return {
      pytannia: `Чи існує паралельне перенесення, за якого точка $A${para(...A)}$ переходить у точку $B${para(...B)}$, а точка $C${para(...C)}$ — у точку $D${para(...D)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: TAK_NI,
      pidkazka: 'Знайди $a$ і $b$ для кожної пари точок: перенесення одне, тож вони мають збігтися.',
      rozviazok: `Для $A \\to B$: $a = ${ch(v[0])}$, $b = ${ch(v[1])}$. Для $C \\to D$: $a = ${ch(v2[0])}$, $b = ${ch(v2[1])}$. ${tak ? 'Збігаються — так.' : 'Не збігаються — ні.'}`,
    };
  }
}

const kvadrat = (z: string, a: number) => (a === 0 ? `${z}^2` : `(${z} ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2`);
const rivnKola = ([a, b]: P, R2: number) => `${kvadrat('x', a)} + ${kvadrat('y', b)} = ${R2}`;

function kolo(r: Vypadok): TrenZavdannia {
  for (;;) {
    const C: P = [r.krim(-6, 6, [0]), r.krim(-6, 6, [0])];
    const v = vektor(r);
    const C2: P = [C[0] + v[0], C[1] + v[1]];
    if (C2[0] === 0 || C2[1] === 0) continue;
    const R2 = r.vybir([4, 7, 9, 10, 15, 16, 25, 36]);
    const vid = para(...C2);
    return {
      pytannia: `Коло $${rivnKola(C, R2)}$ паралельно перенесли за формулами $${formuly(v)}$. Знайди координати центра нового кола. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Перенесення — переміщення: центр зсувається за формулами, а радіус не змінюється.',
      rozviazok: `Центр $${para(...C)}$ переходить у $(${ch(C[0])} + ${d(v[0])}; ${ch(C[1])} + ${d(v[1])}) = ${vid}$. Нове коло: $${rivnKola(C2, R2)}$.`,
    };
  }
}

// ——— Рівень 3 ———

function dviPary(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = vektor(r);
    const [A, B] = [tochka(r, 5), tochka(r, 5)];
    if (A[0] === B[0] && A[1] === B[1]) continue;
    const A2: P = [A[0] + v[0], A[1] + v[1]];
    const B2: P = [B[0] + v[0], B[1] + v[1]];
    const vid = para(...B2);
    return {
      pytannia: `Під час паралельного перенесення точка $A${para(...A)}$ перейшла в точку $A'${para(...A2)}$. У яку точку перейде точка $B${para(...B)}$? ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: [A, B], litery: ['A', 'B'], vyd: { vektor: v }, obraz: false, koordynaty: true }),
      vidpovid: vid,
      pidkazka: 'Спершу знайди $a$ і $b$ за парою $A \\to A\'$: усі точки зсуваються на той самий вектор.',
      rozviazok: `$a = ${ch(A2[0])} - ${d(A[0])} = ${ch(v[0])}$, $b = ${ch(A2[1])} - ${d(A[1])} = ${ch(v[1])}$. Тоді $x' = ${ch(B[0])} + ${d(v[0])} = ${ch(B2[0])}$, $y' = ${ch(B[1])} + ${d(v[1])} = ${ch(B2[1])}$. Отже, $B'${vid}$.`,
    };
  }
}

function paralelohram(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [A, B, C] = [tochka(r, 5), tochka(r, 5), tochka(r, 5)];
    if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) === 0) continue;
    // D = C + (A − B): перенесення, що переводить B в A, переводить C у D.
    const v: P = [A[0] - B[0], A[1] - B[1]];
    const D: P = [C[0] + v[0], C[1] + v[1]];
    const vid = para(...D);
    return {
      pytannia: `$ABCD$ — паралелограм, $A${para(...A)}$, $B${para(...B)}$, $C${para(...C)}$. Знайди координати вершини $D$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: [A, B, C], vyd: { vektor: v }, obraz: false, koordynaty: true }),
      vidpovid: vid,
      pidkazka: 'У паралелограмі $\\overrightarrow{BA} = \\overrightarrow{CD}$: перенесення, яке переводить $B$ в $A$, переводить $C$ у $D$.',
      rozviazok: `$B \\to A$: $a = ${ch(A[0])} - ${d(B[0])} = ${ch(v[0])}$, $b = ${ch(A[1])} - ${d(B[1])} = ${ch(v[1])}$. Тоді $D = (${ch(C[0])} + ${d(v[0])}; ${ch(C[1])} + ${d(v[1])}) = ${vid}$.`,
    };
  }
}

function parabola(r: Vypadok): TrenZavdannia {
  const [a, b] = [r.krim(-5, 5, [0]), r.krim(-5, 5, [0])];
  const vyraz = `y = ${a < 0 ? `(x + ${-a})^2` : `(x - ${a})^2`} ${b < 0 ? `- ${-b}` : `+ ${b}`}`;
  const vid = para(a, b);
  if (r.shans()) {
    return {
      pytannia: `Графік функції $y = x^2$ паралельно перенесли на вектор $${para(a, b)}$. Знайди координати вершини нової параболи. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Вершина $(0; 0)$ зсувається на вектор перенесення.',
      rozviazok: `$(0 + ${d(a)}; 0 + ${d(b)}) = ${vid}$. Нова парабола: $${vyraz}$.`,
    };
  }
  return {
    pytannia: `На який вектор треба паралельно перенести графік функції $y = x^2$, щоб отримати графік функції $${vyraz}$? ${zapyshy(vid, '(a; b)')}`,
    vidpovid: vid,
    pidkazka: 'Знайди вершину нової параболи: $y = (x - a)^2 + b$ має вершину $(a; b)$.',
    rozviazok: `Вершина нової параболи — $${vid}$, а в $y = x^2$ — $(0; 0)$. Отже, вектор $${vid}$: на $${Math.abs(a)}$ ${a > 0 ? 'праворуч' : 'ліворуч'} і на $${Math.abs(b)}$ ${b > 0 ? 'вгору' : 'вниз'}.`,
  };
}

function priama(r: Vypadok): TrenZavdannia {
  const k = r.krim(-3, 3, [0]);
  const m = r.chyslo(-5, 5);
  const v = vektor(r, 4);
  // y − b = k(x − a) + m  →  y = kx + (m − ka + b)
  const nove = m - k * v[0] + v[1];
  const zapys = (kk: number, mm: string) => `y = ${kk === 1 ? '' : kk === -1 ? '-' : kk}x${mm}`;
  const vilnyi = (n: number) => (n === 0 ? '' : n < 0 ? ` - ${-n}` : ` + ${n}`);
  return {
    pytannia: `Пряму $${zapys(k, vilnyi(m))}$ паралельно перенесли за формулами $${formuly(v)}$. Нова пряма має рівняння $${zapys(k, ' + c')}$. Знайди $c$.`,
    nevidome: '$c$',
    vidpovid: nove,
    pokaz: ch(nove),
    pidkazka: 'Візьми на прямій точку, наприклад з абсцисою $0$, перенеси її і підстав у рівняння нової прямої.',
    rozviazok: `Точка $(0; ${ch(m)})$ прямої переходить у $(${ch(v[0])}; ${ch(m + v[1])})$. Підставляємо: $${ch(m + v[1])} = ${ch(k)} \\cdot ${d(v[0])} + c$, $c = ${ch(m + v[1])} - ${d(k * v[0])} = ${ch(nove)}$.`,
  };
}

export default {
  rivni: ['образ точки за формулами, формули за парою точок, відстань', 'прообраз, чи існує перенесення, образ кола', 'дві пари точок, паралелограм, парабола й пряма'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obraz, obraz, formulyZaParoiu, vidstan])(r);
    if (riven === 2) return r.vybir([proobraz, isnuie, kolo])(r);
    return r.vybir([dviPary, paralelohram, parabola, priama])(r);
  },
} satisfies Henerator;
