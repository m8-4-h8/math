// Координати вектора (Істер, геометрія 9, § 7): координати вектора за початком і кінцем (пастка — «початок мінус
// кінець») і за малюнком на сітці, модуль за координатами (ціле число або корінь), кінець чи початок вектора, рівність
// векторів за координатами, невідома координата за модулем, четверта точка з рівності векторів, паралелограм.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { vektorySvg } from '../vektory.ts';

const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const dz = (v: number) => (v < 0 ? `(${ch(v)})` : ch(v));
const znak = (r: Vypadok) => (r.shans() ? 1 : -1);
const v = (t: string) => `$\\overrightarrow{${t}}$`;
/** Вектор з координатами у формулі: $\vec{a}(3; -4)$. */
const vk = (t: string, x: number, y: number) => `$\\vec{${t}}(${x}; ${y})$`;
const zapyshy = (vid: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
const NAZVY: [string, string][] = [['A', 'B'], ['C', 'D'], ['M', 'N'], ['P', 'K']];
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]];
function triika(r: Vypadok, maks = 99): [number, number, number] {
  const t = r.vybir(TRIIKY.filter((t) => t[1] <= maks));
  return r.shans() ? t : [t[1], t[0], t[2]];
}
/** «кінець мінус початок» текстом: (5 − (−2); 3 − 5). */
const riznytsia = (A: [number, number], B: [number, number]) => `(${ch(B[0])} − ${dz(A[0])}; ${ch(B[1])} − ${dz(A[1])})`;

// ——— Рівень 1 ———

function zTochok(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.vybir(NAZVY);
    const A: [number, number] = [r.chyslo(-8, 8), r.chyslo(-8, 8)];
    const B: [number, number] = [r.chyslo(-8, 8), r.chyslo(-8, 8)];
    if (A[0] === B[0] && A[1] === B[1]) continue;
    // Не надто просто: хоча б одна з точок має від'ємну координату.
    if (![...A, ...B].some((t) => t < 0)) continue;
    const vid = para(B[0] - A[0], B[1] - A[1]);
    return {
      pytannia: `Знайди координати вектора ${v(p + q)}, якщо ${p}${para(...A)}, ${q}${para(...B)}. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: `Від координат кінця ${q} віднімаємо координати початку ${p}.`,
      rozviazok: `${v(p + q)} = ${riznytsia(A, B)} = ${vid}.`,
    };
  }
}

/** Координати вектора за малюнком на сітці з осями. */
function zMalunka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A: [number, number] = [r.chyslo(-4, 4), r.chyslo(-4, 4)];
    const B: [number, number] = [r.chyslo(-4, 4), r.chyslo(-4, 4)];
    const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
    if (dx === 0 || dy === 0 || Math.abs(dx) + Math.abs(dy) < 3) continue;
    const vid = para(dx, dy);
    return {
      malunok: vektorySvg([{ nazva: 'a', A, B, kolir: 1 }], 'Координатна площина з сіткою, на ній вектор a.', true),
      pytannia: `Знайди координати вектора $\\vec{a}$. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Полічи, на скільки клітинок і в який бік стрілка зсуває по осі x (праворуч — плюс, ліворуч — мінус) і по осі y (вгору — плюс, вниз — мінус).',
      rozviazok: `Початок (${ch(A[0])}; ${ch(A[1])}), кінець (${ch(B[0])}; ${ch(B[1])}). Координати: ${riznytsia(A, B)} = ${vid}.`,
    };
  }
}

function modul(r: Vypadok): TrenZavdannia {
  const [a, b, c] = triika(r, 16);
  const [x, y] = [a * znak(r), b * znak(r)];
  const t = r.vybir(['a', 'b', 'c', 'm']);
  return {
    pytannia: `Знайди модуль вектора ${vk(t, x, y)}.`,
    vidpovid: c,
    pidkazka: 'Модуль вектора $(x; y)$ дорівнює $\\sqrt{x^2 + y^2}$.',
    rozviazok: `|${t}| = √(${dz(x)}² + ${dz(y)}²) = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`,
  };
}

// ——— Рівень 2 ———

/** Кінець вектора, відкладеного від точки (вправа 7.17). */
function kinets(r: Vypadok): TrenZavdannia {
  const [x, y] = [r.krim(-7, 7, [0]), r.krim(-7, 7, [0])];
  const P: [number, number] = [r.chyslo(-6, 6), r.chyslo(-6, 6)];
  const vid = para(P[0] + x, P[1] + y);
  const t = r.vybir(['a', 'b', 'm']);
  return {
    pytannia: `Вектор ${vk(t, x, y)} відклали від точки P${para(...P)}. Знайди координати його кінця. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Координати вектора — це «кінець мінус початок». Отже, кінець = початок + координати вектора.',
    rozviazok: `Кінець: (${ch(P[0])} + ${dz(x)}; ${ch(P[1])} + ${dz(y)}) = ${vid}. Перевірка: ${riznytsia(P, [P[0] + x, P[1] + y])} = (${ch(x)}; ${ch(y)}) ✓`,
  };
}

/** Початок вектора за кінцем (пастка — додати замість відняти). */
function pochatok(r: Vypadok): TrenZavdannia {
  const [x, y] = [r.krim(-7, 7, [0]), r.krim(-7, 7, [0])];
  const B: [number, number] = [r.chyslo(-6, 6), r.chyslo(-6, 6)];
  const A: [number, number] = [B[0] - x, B[1] - y];
  const vid = para(...A);
  const t = r.vybir(['a', 'b', 'm']);
  return {
    pytannia: `Точка B${para(...B)} — кінець вектора ${vk(t, x, y)}. Знайди координати його початку. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Кінець = початок + координати вектора. Отже, початок = кінець − координати вектора.',
    rozviazok: `Початок: (${ch(B[0])} − ${dz(x)}; ${ch(B[1])} − ${dz(y)}) = ${vid}. Перевірка: ${riznytsia(A, B)} = (${ch(x)}; ${ch(y)}) ✓`,
  };
}

/** Модуль-корінь: дитина вписує число під коренем. */
function modulKorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(-7, 7);
    const y = r.chyslo(-7, 7);
    const s = x * x + y * y;
    if (x === 0 || y === 0 || Number.isInteger(Math.sqrt(s))) continue;
    const t = r.vybir(['a', 'b', 'c']);
    return {
      pytannia: `Знайди модуль вектора ${vk(t, x, y)}. Корінь не обчислюй — впиши число, що стоїть під коренем.`,
      vyraz: `|${t}| = √□`,
      vidpovid: s,
      pidkazka: 'Модуль вектора $(x; y)$ дорівнює $\\sqrt{x^2 + y^2}$. Квадрат від\'ємного числа додатний.',
      rozviazok: `|${t}| = √(${dz(x)}² + ${dz(y)}²) = √(${x * x} + ${y * y}) = √${s}.`,
    };
  }
}

/** Чи рівні вектори AB і MN (пастки: протилежний вектор, переставлені координати). */
function rivni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [x, y] = [r.krim(-6, 6, [0]), r.krim(-6, 6, [0])];
    const vyd = r.vybir(['tak', 'tak', 'protylezhnyi', 'perestavka']);
    const [mx, my] = vyd === 'protylezhnyi' ? [-x, -y] : vyd === 'perestavka' ? [y, x] : [x, y];
    const tak = mx === x && my === y;
    if (vyd !== 'tak' && tak) continue;
    const A: [number, number] = [r.chyslo(-6, 6), r.chyslo(-6, 6)];
    const M: [number, number] = [r.chyslo(-6, 6), r.chyslo(-6, 6)];
    const B: [number, number] = [A[0] + x, A[1] + y];
    const N: [number, number] = [M[0] + mx, M[1] + my];
    if (A[0] === M[0] && A[1] === M[1]) continue;
    return {
      pytannia: `Чи рівні вектори ${v('AB')} і ${v('MN')}, якщо A${para(...A)}, B${para(...B)}, M${para(...M)}, N${para(...N)}?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Знайди координати обох векторів («кінець мінус початок»). Рівні вектори мають рівні відповідні координати.',
      rozviazok: `${v('AB')} = ${riznytsia(A, B)} = ${para(x, y)}, ${v('MN')} = ${riznytsia(M, N)} = ${para(mx, my)}. ${tak ? 'Координати рівні — вектори рівні.' : 'Координати різні — вектори не рівні.'}`,
    };
  }
}

// ——— Рівень 3 ———

/** Невідома координата за модулем (вправа 7.26): знак задано в умові. */
function nevidoma(r: Vypadok): TrenZavdannia {
  const [a, b, c] = triika(r, 16);
  const x = a * znak(r);
  const y = b * znak(r);
  const t = r.vybir(['a', 'b', 'm']);
  const shukaiemoY = r.shans();
  const [dano, shukane, bukva] = shukaiemoY ? [x, y, 'y'] : [y, x, 'x'];
  const umova = shukane > 0 ? 'додатна' : 'від\'ємна';
  const zapys = shukaiemoY ? `$\\vec{${t}}(${x}; y)$` : `$\\vec{${t}}(x; ${y})$`;
  return {
    pytannia: `Модуль вектора ${zapys} дорівнює ${c}, а координата $${bukva}$ — ${umova}. Знайди $${bukva}$.`,
    vidpovid: ch(shukane),
    nevidome: `$${bukva}$`,
    pidkazka: `Запиши $|\\vec{${t}}|^2 = ${c * c}$ через координати і знайди $${bukva}^2$.`,
    rozviazok: `${dz(dano)}² + ${bukva}² = ${c * c}, ${bukva}² = ${c * c - dano * dano}, ${bukva} = ${Math.abs(shukane)} або ${bukva} = −${Math.abs(shukane)}. Координата ${umova}, тож ${bukva} = ${ch(shukane)}.`,
  };
}

/** Точка D з рівності векторів MN = CD (приклад 4 підручника). */
function tochkaD(r: Vypadok): TrenZavdannia {
  for (;;) {
    const M: [number, number] = [r.chyslo(-7, 7), r.chyslo(-7, 7)];
    const N: [number, number] = [r.chyslo(-7, 7), r.chyslo(-7, 7)];
    const C: [number, number] = [r.chyslo(-7, 7), r.chyslo(-7, 7)];
    const [x, y] = [N[0] - M[0], N[1] - M[1]];
    if (x === 0 || y === 0) continue;
    const D: [number, number] = [C[0] + x, C[1] + y];
    if (D.some((t) => Math.abs(t) > 14)) continue;
    const vid = para(...D);
    return {
      pytannia: `Дано точки M${para(...M)}, N${para(...N)}, C${para(...C)}. Знайди координати точки D, якщо ${v('MN')} = ${v('CD')}. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Знайди координати вектора MN. У рівного йому вектора CD ті самі координати, тож D = C + (координати MN).',
      rozviazok: `${v('MN')} = ${riznytsia(M, N)} = ${para(x, y)}. Тоді D = (${ch(C[0])} + ${dz(x)}; ${ch(C[1])} + ${dz(y)}) = ${vid}. Перевірка: ${v('CD')} = ${riznytsia(C, D)} = ${para(x, y)} ✓`,
    };
  }
}

/** Чи є ABCD паралелограмом: порівнюємо AB і DC (пастка — порівнювати AB і CD). */
function paralelohram(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A: [number, number] = [r.chyslo(-6, 6), r.chyslo(-6, 6)];
    const [x, y] = [r.krim(-5, 5, [0]), r.krim(-5, 5, [0])];
    const [u, w] = [r.krim(-5, 5, [0]), r.krim(-5, 5, [0])];
    if (x * w - y * u === 0) continue; // AB і AD не колінеарні
    const B: [number, number] = [A[0] + x, A[1] + y];
    const Dp: [number, number] = [A[0] + u, A[1] + w];
    const tak = r.shans();
    // Пастка: C «за неправильною рівністю» AB = CD, тобто C = D − AB.
    const C: [number, number] = tak ? [Dp[0] + x, Dp[1] + y] : r.shans() ? [Dp[0] - x, Dp[1] - y] : [Dp[0] + x + znak(r), Dp[1] + y];
    if ([...B, ...C, ...Dp].some((t) => Math.abs(t) > 12)) continue;
    const DC: [number, number] = [C[0] - Dp[0], C[1] - Dp[1]];
    const rivni = DC[0] === x && DC[1] === y;
    if (rivni !== tak) continue;
    return {
      pytannia: `Чи є чотирикутник ABCD паралелограмом, якщо A${para(...A)}, B${para(...B)}, C${para(...C)}, D${para(...Dp)}?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: `Чотирикутник ABCD — паралелограм, якщо ${v('AB')} = ${v('DC')} (саме DC, а не CD). Порівняй координати.`,
      rozviazok: `${v('AB')} = ${riznytsia(A, B)} = ${para(x, y)}, ${v('DC')} = ${riznytsia(Dp, C)} = ${para(...DC)}. ${tak ? 'Вектори рівні, тож AB ∥ DC і AB = DC — паралелограм.' : 'Вектори не рівні — ABCD не паралелограм.'}`,
    };
  }
}

export default {
  rivni: ['координати вектора, модуль', 'кінець і початок, рівні вектори', 'координата за модулем, паралелограм'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zTochok, zMalunka, modul])(r);
    if (riven === 2) return r.vybir([kinets, pochatok, modulKorin, rivni])(r);
    return r.vybir([nevidoma, tochkaD, paralelohram, pochatok, modulKorin])(r);
  },
} satisfies Henerator;
