// Формула коренів квадратного рівняння: дискримінант D = b² − 4ac, скільки коренів за знаком D, корені
// x = (−b ± √D) / 2a (цілі й дробові), D = 0, від'ємний перший коефіцієнт, рівняння, які спершу треба звести до
// ax² + bx + c = 0, задачі про ділянку і послідовні числа.
import { ch, rivnyiDrib, vidpovidDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz } from '../alhebra.ts';
import { dTeX, koreniTeX, liva, rivn } from '../kvadratni.ts';

const PIDKAZKA_D = 'Спершу випиши a, b, c (зі знаками), потім D = b² − 4ac.';

// Рівняння (x − r1)(ax − m) = 0: корені r1 і m/a. Коефіцієнти: a, −(m + a·r1), r1·m.
function zKoreniv(a: number, r1: number, m: number) {
  return { a, b: -(m + a * r1), c: r1 * m };
}

// Дискримінант довільного рівняння.
function dyskryminant(r: Vypadok): TrenZavdannia {
  const a = r.krim(-5, 5, [0]);
  const b = r.krim(-10, 10, [0]);
  const c = r.krim(-12, 12, [0]);
  const D = b * b - 4 * a * c;
  return {
    pytannia: `Знайди дискримінант рівняння $${rivn(a, b, c)}$.`,
    vidpovid: ch(D),
    nevidome: '$D$',
    pidkazka: `${PIDKAZKA_D} Квадрат від'ємного числа додатний.`,
    rozviazok: `a = ${ch(a)}, b = ${ch(b)}, c = ${ch(c)}, тож $${dTeX(a, b, c)}$.`,
  };
}

// Скільки коренів: за знаком D (D = 0 — повний квадрат).
function skilky(r: Vypadok): TrenZavdannia {
  let a: number;
  let b: number;
  let c: number;
  if (r.shans(0.3)) {
    const [k, l] = [r.chyslo(1, 4), r.krim(-5, 5, [0])];
    [a, b, c] = [k * k, 2 * k * l, l * l];
  } else {
    [a, b, c] = [r.krim(-4, 4, [0]), r.krim(-9, 9, [0]), r.krim(-10, 10, [0])];
  }
  const D = b * b - 4 * a * c;
  const vidp = D > 0 ? 'два' : D === 0 ? 'один' : 'жодного';
  return {
    pytannia: `Скільки коренів має рівняння $${rivn(a, b, c)}$?`,
    vidpovid: vidp,
    varianty: ['жодного', 'один', 'два'],
    pidkazka: 'Знайди дискримінант і подивись на його знак.',
    rozviazok: `$${dTeX(a, b, c)}$. ${D > 0 ? 'D > 0 — два корені.' : D === 0 ? 'D = 0 — один корінь.' : 'D < 0 — коренів немає.'}`,
  };
}

// Корені з D > 0: цілі (a = ±1) або один дробовий (a від 2 до 5). Питаємо більший чи менший.
function koreni(r: Vypadok, drobovi = false, vidjemneA = false): TrenZavdannia {
  for (;;) {
    const a = drobovi ? r.chyslo(2, 5) : 1;
    const r1 = r.krim(-9, 9, [0]);
    const m = drobovi ? r.krim(-12, 12, [0]) : r.krim(-9, 9, [0]);
    if (drobovi && m % a === 0) continue;
    if (!drobovi && m === r1) continue;
    let { a: A, b: B, c: C } = zKoreniv(a, r1, m);
    if (B === 0) continue;
    if (vidjemneA) [A, B, C] = [-A, -B, -C];
    const D = B * B - 4 * A * C;
    const bilshyi = r.shans();
    // Корені як дроби: r1 = r1/1, r2 = m/a.
    const druhyiBilshyi = m / a > r1;
    const [n, d] = bilshyi === druhyiBilshyi ? [m, a] : [r1, 1];
    return {
      pytannia: `Розв'яжи рівняння $${rivn(A, B, C)}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь${drobovi ? ' (дробом або десятковим дробом)' : ''}.`,
      vidpovid: vidpovidDrib(n, d),
      perevirka: rivnyiDrib(n, d),
      nevidome: '$x$',
      pidkazka: vidjemneA ? 'Можна спершу помножити обидві частини на −1, щоб перший коефіцієнт став додатним.' : PIDKAZKA_D,
      rozviazok: `$${dTeX(A, B, C)}$, ${koreniTeX(A, B, D)}. ${bilshyi ? 'Більший' : 'Менший'} — ${vidpovidDrib(n, d)[0]}.`,
    };
  }
}

// D = 0: a(x − k)² = 0 після розкриття дужок.
function odynKorin(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(1, 3);
  const k = r.krim(-7, 7, [0]);
  const [A, B, C] = [a, -2 * a * k, a * k * k];
  return {
    pytannia: `Розв'яжи рівняння $${rivn(A, B, C)}$.`,
    vidpovid: ch(k),
    nevidome: '$x$',
    pidkazka: 'Знайди D. Якщо D = 0, корінь один: x = −b / 2a.',
    rozviazok: `$${dTeX(A, B, C)}$, тож корінь один: $x = \\frac{${tz(-B)}}{${2 * A}} = ${tz(k)}$.`,
  };
}

// Спершу звести до ax² + bx + c = 0: x(x + p) = q.
function zvesty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [r1, r2] = r.rizni(2, -9, 9);
    if (r1 === 0 || r2 === 0) continue;
    const p = -(r1 + r2);
    const q = -(r1 * r2);
    if (p === 0) continue;
    const bilshyi = r.shans();
    const vidp = bilshyi ? Math.max(r1, r2) : Math.min(r1, r2);
    const D = p * p + 4 * q;
    return {
      pytannia: `Розв'яжи рівняння $x(${liva([[1, 1], [p, 0]])}) = ${tz(q)}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
      vidpovid: ch(vidp),
      nevidome: '$x$',
      pidkazka: 'Розкрий дужки і перенеси все в ліву частину: має вийти ax² + bx + c = 0.',
      rozviazok: `$${rivn(1, p, -q)}$, $${dTeX(1, p, -q)}$, ${koreniTeX(1, p, D)}. ${bilshyi ? 'Більший' : 'Менший'} — ${ch(vidp)}.`,
    };
  }
}

// Задачі: ділянка w(w + d) = S; добуток двох послідовних натуральних чисел.
function zadacha(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const w = r.chyslo(5, 30);
    const d = r.chyslo(2, 15);
    const S = w * (w + d);
    const D = d * d + 4 * S;
    return {
      pytannia: `Довжина прямокутної ділянки на ${d} м більша за ширину, а площа ${S} м². Знайди ширину ділянки.`,
      vidpovid: w,
      odynytsi: 'м',
      pidkazka: `Познач ширину x м, тоді довжина (x + ${d}) м. Склади рівняння x(x + ${d}) = ${S}.`,
      rozviazok: `$x(x + ${d}) = ${S}$, $${rivn(1, d, -S)}$, $${dTeX(1, d, -S)}$, ${koreniTeX(1, d, D)}. Ширина додатна, тож ${w} м. Перевірка: ${w} · ${w + d} = ${S} ✓`,
    };
  }
  const n = r.chyslo(5, 25);
  const P = n * (n + 1);
  const D = 1 + 4 * P;
  return {
    pytannia: `Добуток двох послідовних натуральних чисел дорівнює ${P}. Знайди менше з них.`,
    vidpovid: n,
    pidkazka: 'Познач менше число n, тоді більше n + 1, і n(n + 1) = добутку.',
    rozviazok: `$n(n + 1) = ${P}$, $n^2 + n - ${P} = 0$, $D = 1 + 4 \\cdot ${P} = ${D}$, $\\sqrt{D} = ${2 * n + 1}$, $n = \\frac{-1 + ${2 * n + 1}}{2} = ${n}$ (другий корінь від'ємний). Перевірка: ${n} · ${n + 1} = ${P} ✓`,
  };
}

export default {
  rivni: ['дискримінант і кількість коренів', 'корені за формулою', 'спершу звести, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([dyskryminant, dyskryminant, skilky, (v: Vypadok) => koreni(v)])(r);
    if (riven === 2) return r.vybir([(v: Vypadok) => koreni(v), (v: Vypadok) => koreni(v, true), (v: Vypadok) => koreni(v, false, true), odynKorin, skilky])(r);
    return r.vybir([zvesty, zvesty, zadacha, zadacha, (v: Vypadok) => koreni(v, true, r.shans())])(r);
  },
} satisfies Henerator;
