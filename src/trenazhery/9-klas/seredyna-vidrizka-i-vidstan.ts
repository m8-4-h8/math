// Координати середини відрізка і відстань між двома точками (Істер, геометрія 9, § 3): середина відрізка, кінець
// відрізка за серединою, відстань від початку координат і між точками (ціла або корінь), периметр трикутника,
// довжина медіани, четверта вершина паралелограма, точка на осі абсцис, рівновіддалена від двох точок.
import { ch, des, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

/** Координата: ціла або з половиною («−1,5»). */
const kd = (v: number) => (Number.isInteger(v) ? ch(v) : des(Math.round(v * 10), 1));
const para = (x: number, y: number) => `(${kd(x)}; ${kd(y)})`;
/** Друге число в сумі чи різниці — у дужках, якщо від'ємне. */
const dz = (v: number) => (v < 0 ? `(${kd(v)})` : kd(v));
const NAZVY: [string, string][] = [['A', 'B'], ['C', 'D'], ['M', 'N'], ['P', 'K']];
/** Піфагорові трійки (катети й гіпотенуза) з невеликими числами. */
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];

function triika(r: Vypadok, maks = 99): [number, number, number] {
  const t = r.vybir(TRIIKY.filter((t) => t[1] <= maks));
  return r.shans() ? t : [t[1], t[0], t[2]];
}
const znak = (r: Vypadok) => (r.shans() ? 1 : -1);

/** Формулювання для відповіді-пари. */
const zapyshy = (v: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, v)}.`;

// ——— Рівень 1 ———

function seredyna(r: Vypadok, pivtsili = false): TrenZavdannia {
  for (;;) {
    const [p, q] = r.vybir(NAZVY);
    const x1 = r.chyslo(-9, 9);
    const y1 = r.chyslo(-9, 9);
    const x2 = r.chyslo(-9, 9);
    const y2 = r.chyslo(-9, 9);
    if (x1 === x2 || y1 === y2) continue;
    const cili = (x1 + x2) % 2 === 0 && (y1 + y2) % 2 === 0;
    if (cili === pivtsili) continue;
    const [xm, ym] = [(x1 + x2) / 2, (y1 + y2) / 2];
    const v = para(xm, ym);
    return {
      pytannia: `Знайди координати середини відрізка ${p}${q}, якщо ${p}${para(x1, y1)}, ${q}${para(x2, y2)}. ${zapyshy(v)}`,
      vidpovid: v,
      pidkazka: 'Кожна координата середини — середнє арифметичне відповідних координат кінців: (x₁ + x₂) : 2 і (y₁ + y₂) : 2.',
      rozviazok: `x = (${kd(x1)} + ${dz(x2)}) : 2 = ${kd(xm)}, y = (${kd(y1)} + ${dz(y2)}) : 2 = ${kd(ym)}. Середина ${v}.`,
    };
  }
}

function vidPochatku(r: Vypadok): TrenZavdannia {
  const [a, b, c] = triika(r, 16);
  const [x, y] = [a * znak(r), b * znak(r)];
  const p = r.vybir(['A', 'B', 'M', 'P', 'K']);
  return {
    pytannia: `Знайди відстань від початку координат до точки ${p}${para(x, y)}.`,
    vidpovid: c,
    pidkazka: `Відстань від O(0; 0) до точки (x; y) дорівнює √(x² + y²).`,
    rozviazok: `O${p} = √(${dz(x)}² + ${dz(y)}²) = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`,
  };
}

/** Відстань між точками з цілою відповіддю (катети — піфагорова трійка). */
function tsilaVidstan(r: Vypadok) {
  for (;;) {
    const [a, b, c] = triika(r, 12);
    const x1 = r.chyslo(-8, 8);
    const y1 = r.chyslo(-8, 8);
    const x2 = x1 + a * znak(r);
    const y2 = y1 + b * znak(r);
    if (Math.abs(x2) > 12 || Math.abs(y2) > 12) continue;
    return { x1, y1, x2, y2, a, b, c };
  }
}

function vidstan(r: Vypadok): TrenZavdannia {
  const { x1, y1, x2, y2, a, b, c } = tsilaVidstan(r);
  const [p, q] = r.vybir(NAZVY);
  return {
    pytannia: `Знайди відстань між точками ${p}${para(x1, y1)} і ${q}${para(x2, y2)}.`,
    vidpovid: c,
    pidkazka: 'Знайди різниці абсцис і ординат — це катети прямокутного трикутника, а відстань — його гіпотенуза.',
    rozviazok: `${p}${q} = √((${kd(x2)} − ${dz(x1)})² + (${kd(y2)} − ${dz(y1)})²) = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`,
  };
}

// ——— Рівень 2 ———

/** Кінець відрізка за другим кінцем і серединою (пастка — шукати «середину» M і A). */
function kinets(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.vybir(NAZVY);
    const m = r.vybir(['M', 'C', 'O', 'K'].filter((t) => t !== p && t !== q));
    const x1 = r.chyslo(-8, 8);
    const y1 = r.chyslo(-8, 8);
    const xm = r.chyslo(-8, 8);
    const ym = r.chyslo(-8, 8);
    const [x2, y2] = [2 * xm - x1, 2 * ym - y1];
    if (xm === x1 || ym === y1 || Math.abs(x2) > 16 || Math.abs(y2) > 16) continue;
    const v = para(x2, y2);
    return {
      pytannia: `Точка ${m}${para(xm, ym)} — середина відрізка ${p}${q}, ${p}${para(x1, y1)}. Знайди координати точки ${q}. ${zapyshy(v)}`,
      vidpovid: v,
      pidkazka: `${m} — середина, тож кожна координата ${m} — середнє арифметичне координат ${p} і ${q}. Звідси координата ${q} = 2 · (координата ${m}) − (координата ${p}).`,
      rozviazok: `x = 2 · ${dz(xm)} − ${dz(x1)} = ${ch(x2)}, y = 2 · ${dz(ym)} − ${dz(y1)} = ${ch(y2)}. Отже, ${q}${v}. Перевірка: (${kd(x1)} + ${dz(x2)}) : 2 = ${kd(xm)} ✓`,
    };
  }
}

/** Відстань, що не є цілим числом: дитина вписує число під коренем («AB = √□»). */
function vidstanKorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.vybir(NAZVY);
    const x1 = r.chyslo(-6, 6);
    const y1 = r.chyslo(-6, 6);
    const a = r.chyslo(1, 7);
    const b = r.chyslo(1, 7);
    const s = a * a + b * b;
    if (Number.isInteger(Math.sqrt(s))) continue;
    const [x2, y2] = [x1 + a * znak(r), y1 + b * znak(r)];
    return {
      pytannia: `Знайди відстань між точками ${p}${para(x1, y1)} і ${q}${para(x2, y2)}. Корінь не обчислюй — впиши число, що стоїть під коренем.`,
      vyraz: `${p}${q} = √□`,
      vidpovid: s,
      pidkazka: 'Катети — різниці абсцис і ординат. Додай їхні квадрати: ця сума і стоїть під коренем.',
      rozviazok: `${p}${q} = √((${kd(x2)} − ${dz(x1)})² + (${kd(y2)} − ${dz(y1)})²) = √(${a * a} + ${b * b}) = √${s}. Сума ${s} не є квадратом цілого числа, тож відповідь лишається під коренем.`,
    };
  }
}

// ——— Рівень 3 ———

/** Рівнобедрений трикутник з основою, паралельною осі, і бічними сторонами-гіпотенузами. */
function perymetr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b, c] = triika(r, 12);
    const x0 = r.chyslo(-6, 6);
    const y0 = r.chyslo(-8, 0);
    const vertykalna = r.shans();
    const s = znak(r);
    // Основа довжиною 2b уздовж осі, вершина — на відстані a від середини основи.
    const P1: [number, number] = [x0, y0];
    const P2: [number, number] = vertykalna ? [x0, y0 + 2 * b] : [x0 + 2 * b, y0];
    const P3: [number, number] = vertykalna ? [x0 + s * a, y0 + b] : [x0 + b, y0 + s * a];
    if ([...P1, ...P2, ...P3].some((v) => Math.abs(v) > 14)) continue;
    const [k, l, m] = r.vybir([['K', 'L', 'M'], ['A', 'B', 'C'], ['D', 'E', 'F']]);
    return {
      pytannia: `Знайди периметр трикутника ${k}${l}${m}, якщо ${k}${para(...P1)}, ${l}${para(...P2)}, ${m}${para(...P3)}.`,
      vidpovid: 2 * b + 2 * c,
      pidkazka: 'Знайди довжину кожної сторони за формулою відстані між точками, потім додай.',
      rozviazok: `${k}${l} = ${2 * b} (сторона паралельна осі ${vertykalna ? 'y' : 'x'}), ${l}${m} = ${k}${m} = √(${a * a} + ${b * b}) = √${c * c} = ${c}. P = ${2 * b} + ${c} + ${c} = ${2 * b + 2 * c}.`,
    };
  }
}

function mediana(r: Vypadok): TrenZavdannia {
  for (;;) {
    const xm = r.chyslo(-5, 5);
    const ym = r.chyslo(-5, 5);
    const u = r.krim(-5, 5, [0]);
    const v = r.krim(-5, 5, [0]);
    const B: [number, number] = [xm + u, ym + v];
    const C: [number, number] = [xm - u, ym - v];
    const [a, b, c] = triika(r, 12);
    const A: [number, number] = [xm + a * znak(r), ym + b * znak(r)];
    if ([...A, ...B, ...C].some((t) => Math.abs(t) > 14)) continue;
    return {
      pytannia: `Знайди довжину медіани AM трикутника ABC, якщо A${para(...A)}, B${para(...B)}, C${para(...C)}.`,
      vidpovid: c,
      pidkazka: 'Медіана AM іде до середини сторони BC. Спершу знайди координати M, потім відстань AM.',
      rozviazok: `M — середина BC: x = (${kd(B[0])} + ${dz(C[0])}) : 2 = ${kd(xm)}, y = (${kd(B[1])} + ${dz(C[1])}) : 2 = ${kd(ym)}. AM = √((${kd(xm)} − ${dz(A[0])})² + (${kd(ym)} − ${dz(A[1])})²) = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`,
    };
  }
}

/** Четверта вершина паралелограма ABCD: D = A + C − B (середини діагоналей збігаються). */
function chetvertaVershyna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A: [number, number] = [r.chyslo(-8, 8), r.chyslo(-8, 8)];
    const B: [number, number] = [r.chyslo(-8, 8), r.chyslo(-8, 8)];
    const C: [number, number] = [r.chyslo(-8, 8), r.chyslo(-8, 8)];
    const D: [number, number] = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
    // Не надто «плаский» паралелограм: площа не менша за 12 клітинок.
    if (Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) < 12) continue;
    if (D.some((t) => Math.abs(t) > 14)) continue;
    const v = para(...D);
    const [ox, oy] = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    return {
      pytannia: `Точки A${para(...A)}, B${para(...B)}, C${para(...C)} — вершини паралелограма ABCD. Знайди координати вершини D. ${zapyshy(v)}`,
      vidpovid: v,
      pidkazka: 'Діагоналі паралелограма точкою перетину діляться навпіл: середина AC є і серединою BD.',
      rozviazok: `Середина AC: O(${kd(ox)}; ${kd(oy)}). O — і середина BD, тож абсциса D: 2 · ${dz(ox)} − ${dz(B[0])} = ${ch(D[0])}, ордината D: 2 · ${dz(oy)} − ${dz(B[1])} = ${ch(D[1])}. D${v}.`,
    };
  }
}

/** Точка на осі абсцис, рівновіддалена від A і B. */
function naOsi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [x1, y1, x2, y2] = [r.chyslo(-7, 7), r.krim(-7, 7, [0]), r.chyslo(-7, 7), r.krim(-7, 7, [0])];
    if (x1 === x2) continue;
    const chys = x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1;
    const znam = 2 * (x2 - x1);
    if (chys % znam !== 0) continue;
    const x = chys / znam;
    if (Math.abs(x) > 12) continue;
    const d1 = (x1 - x) ** 2 + y1 * y1;
    return {
      pytannia: `Знайди на осі абсцис точку C, рівновіддалену від точок A${para(x1, y1)} і B${para(x2, y2)}. У відповідь запиши абсцису точки C.`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: 'Нехай C(x; 0). Запиши AC² і BC² за формулою відстані й прирівняй: x² скоротиться, лишиться лінійне рівняння.',
      rozviazok: `AC² = (x − ${dz(x1)})² + ${dz(y1)}², BC² = (x − ${dz(x2)})² + ${dz(y2)}². Прирівнюємо: x² скорочуються, ${ch(znam)}x = ${ch(chys)}, x = ${ch(x)}. Перевірка: AC² = BC² = ${d1} ✓`,
    };
  }
}

export default {
  rivni: ['середина відрізка, відстань між точками', 'кінець відрізка за серединою, відстань-корінь', 'периметр, медіана, паралелограм, точка на осі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(r: Vypadok) => seredyna(r), vidPochatku, vidstan])(r);
    if (riven === 2) return r.vybir([kinets, vidstanKorin, (r: Vypadok) => seredyna(r, true), vidstan])(r);
    return r.vybir([perymetr, mediana, chetvertaVershyna, naOsi, kinets])(r);
  },
} satisfies Henerator;
