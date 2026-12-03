// Рівняння кола (Істер, геометрія 9, § 4): центр і радіус за рівнянням (пастка — знак у дужці і r² замість r),
// рівняння кола за центром і радіусом, чи лежить точка на колі, усередині чи поза кругом, коло через точку
// і на діаметрі, виділення квадратів, точки кола з даною абсцисою, відстань між центрами і взаємне розташування кіл.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const LITERY = ['А', 'Б', 'В', 'Г'];
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
/** Від'ємне число в дужках: «(−3)». */
const dz = (v: number) => (v < 0 ? `(${ch(v)})` : ch(v));
const znak = (r: Vypadok) => (r.shans() ? 1 : -1);
const zapyshy = (v: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, v)}.`;

/** (x − 1)², (x + 2)², x² — у TeX і текстом. */
const duzhkaT = (z: string, v: number) => (v === 0 ? `${z}^2` : `(${z} ${v > 0 ? '-' : '+'} ${Math.abs(v)})^2`);
const duzhka = (z: string, v: number) => (v === 0 ? `${z}²` : `(${z} ${v > 0 ? '−' : '+'} ${Math.abs(v)})²`);
const kolo = (a: number, b: number, r2: number) => `${duzhkaT('x', a)} + ${duzhkaT('y', b)} = ${r2}`;
const koloT = (a: number, b: number, r2: number) => `${duzhka('x', a)} + ${duzhka('y', b)} = ${r2}`;
/** Член загального рівняння в TeX: « - 8x», « + 6y», « - 10». */
const chlen = (k: number, z: string) => (k === 0 ? '' : ` ${k > 0 ? '+' : '-'} ${Math.abs(k)}${z}`);
/** x² + y² − 2ax − 2by + (a² + b² − r²) = 0. */
const zahalne = (a: number, b: number, r2: number) => `x^2 + y^2${chlen(-2 * a, 'x')}${chlen(-2 * b, 'y')}${chlen(a * a + b * b - r2, '')} = 0`;
/** Підстановка точки в ліву частину: (5 − 2)² + (1 − (−3))². */
const pidstanovka = (x: number, y: number, a: number, b: number) =>
  `${a === 0 ? `${dz(x)}²` : `(${ch(x)} − ${dz(a)})²`} + ${b === 0 ? `${dz(y)}²` : `(${ch(y)} − ${dz(b)})²`}`;

/** Піфагорові трійки (катети й гіпотенуза); [0, r, r] — точка на одній прямій з центром. */
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [0, 5, 5], [5, 0, 5]];
/** Точка кола з центром (a; b): зсув на катети трійки з випадковими знаками. */
function tochkaKola(r: Vypadok, a: number, b: number, [p, q]: [number, number, number]): [number, number] {
  return [a + p * znak(r), b + q * znak(r)];
}

// ——— Рівень 1 ———

/** Як прочитати координату центра з дужки: «(x + 9)² = (x − (−9))², тож a = −9». */
const chytaty = (z: string, bukva: string, v: number) =>
  v > 0 ? `${duzhka(z, v)}: ${bukva} = ${v}` : `${duzhka(z, v)} = (${z} − ${dz(v)})², тож ${bukva} = ${ch(v)}`;

function tsentr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(-9, 9);
    const b = r.chyslo(-9, 9);
    if (a === 0 && b === 0) continue;
    const R = r.chyslo(1, 12);
    const v = para(a, b);
    return {
      pytannia: `Знайди координати центра кола $${kolo(a, b, R * R)}$. ${zapyshy(v)}`,
      vidpovid: v,
      pidkazka: 'Порівняй з $(x - a)^2 + (y - b)^2 = r^2$: центр — $Q(a; b)$. Якщо в дужці «+», координата центра від\'ємна, бо $x + m = x - (-m)$.',
      rozviazok: `${chytaty('x', 'a', a)}; ${chytaty('y', 'b', b)}. Центр Q${v}.`,
    };
  }
}

function radius(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(-9, 9);
  const b = r.chyslo(-9, 9);
  const R = r.chyslo(2, 15);
  return {
    pytannia: `Знайди радіус кола $${kolo(a, b, R * R)}$.`,
    vidpovid: R,
    pidkazka: 'У правій частині рівняння кола стоїть квадрат радіуса $r^2$, а не сам радіус.',
    rozviazok: `r² = ${R * R}, тож r = √${R * R} = ${R}.`,
  };
}

/** Яке рівняння задає коло: пастки — знаки в дужках і r замість r². */
function skladyRivniannia(r: Vypadok): TrenZavdannia {
  const a = r.krim(-8, 8, [0]);
  const b = r.krim(-8, 8, [0]);
  const R = r.chyslo(2, 9);
  const pravylne = kolo(a, b, R * R);
  const usi = r.peremishaty([pravylne, kolo(-a, -b, R * R), kolo(a, b, R), kolo(-a, -b, R)]);
  const i = usi.indexOf(pravylne);
  return {
    pytannia: `Яке рівняння задає коло з центром Q${para(a, b)} і радіусом ${R}? ${usi.map((t, j) => `${LITERY[j]}) $${t}$`).join('   ')}`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka: 'Коло з центром $Q(a; b)$ і радіусом $r$: $(x - a)^2 + (y - b)^2 = r^2$. Перевір знаки в дужках і праву частину.',
    rozviazok: `(x − ${dz(a)})² + (y − ${dz(b)})² = ${R}², тобто ${koloT(a, b, R * R)} — варіант ${LITERY[i]}.`,
  };
}

// ——— Рівень 2 ———

/** Чи лежить точка на колі (пастка — точка для кола з протилежними знаками центра). */
function nalezhyt(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(-6, 6);
    const b = r.chyslo(-6, 6);
    const t = r.vybir(TRIIKY);
    const R = t[2];
    let [x, y] = tochkaKola(r, a, b, t);
    const vyd = r.vybir(['na', 'na', 'zsuv', 'znak']);
    if (vyd === 'zsuv') r.shans() ? (x += znak(r)) : (y += znak(r));
    if (vyd === 'znak') [x, y] = tochkaKola(r, -a, -b, t);
    const d2 = (x - a) ** 2 + (y - b) ** 2;
    if (vyd !== 'na' && d2 === R * R) continue;
    if (vyd === 'znak' && a === 0 && b === 0) continue;
    if (Math.abs(x) > 15 || Math.abs(y) > 15) continue;
    const tak = d2 === R * R;
    return {
      pytannia: `Чи лежить точка M${para(x, y)} на колі $${kolo(a, b, R * R)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Підстав координати точки в ліву частину рівняння і порівняй з правою частиною.',
      rozviazok: `${pidstanovka(x, y, a, b)} = ${(x - a) ** 2} + ${(y - b) ** 2} = ${d2}${tak ? `, і праворуч ${R * R} — так, точка лежить на колі` : ` ≠ ${R * R} — ні, точка не лежить на колі`}.`,
    };
  }
}

const MISTSIA = ['усередині круга', 'на колі', 'поза кругом'];
function roztashuvannia(r: Vypadok): TrenZavdannia {
  const tsil = r.vybir([0, 1, 2]);
  for (;;) {
    const a = r.chyslo(-5, 5);
    const b = r.chyslo(-5, 5);
    const t = r.vybir(TRIIKY.filter((t) => t[2] <= 10));
    let R = r.chyslo(3, 7);
    let [x, y] = [a + r.chyslo(-R - 2, R + 2), b + r.chyslo(-R - 2, R + 2)];
    if (tsil === 1) {
      R = t[2];
      [x, y] = tochkaKola(r, a, b, t);
    }
    const d2 = (x - a) ** 2 + (y - b) ** 2;
    const mistse = d2 < R * R ? 0 : d2 === R * R ? 1 : 2;
    if (mistse !== tsil || x === a || y === b) continue;
    // Не надто очевидно: точка недалеко від кола.
    if (Math.abs(d2 - R * R) > 2 * R + 6) continue;
    return {
      pytannia: `Де лежить точка K${para(x, y)} відносно кола $${kolo(a, b, R * R)}$?`,
      vidpovid: MISTSIA[mistse],
      varianty: MISTSIA,
      pidkazka: 'Підстав координати точки в ліву частину і порівняй з $r^2$: менше — точка ближче до центра, ніж коло.',
      rozviazok: `${pidstanovka(x, y, a, b)} = ${(x - a) ** 2} + ${(y - b) ** 2} = ${d2}${mistse === 1 ? `, це якраз r² = ${R * R}` : ` ${mistse === 0 ? '<' : '>'} ${R * R}`}, тож точка ${MISTSIA[mistse]}.`,
    };
  }
}

/** Коло з центром Q через точку M: дитина вписує праву частину r² (пастка — добувати корінь). */
function cherezTochku(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(-7, 7);
    const b = r.chyslo(-7, 7);
    const x = r.chyslo(-9, 9);
    const y = r.chyslo(-9, 9);
    if (x === a || y === b) continue;
    const d2 = (x - a) ** 2 + (y - b) ** 2;
    return {
      pytannia: `Склади рівняння кола з центром Q${para(a, b)}, яке проходить через точку M${para(x, y)}. Впиши число в праву частину.`,
      vyraz: `$${duzhkaT('x', a)} + ${duzhkaT('y', b)} = \\square$`,
      vidpovid: d2,
      pidkazka: 'Радіус — це відстань QM. Праворуч у рівнянні стоїть $r^2 = QM^2$, тож корінь добувати не треба.',
      rozviazok: `r² = QM² = ${pidstanovka(x, y, a, b)} = ${(x - a) ** 2} + ${(y - b) ** 2} = ${d2}. Рівняння: ${koloT(a, b, d2)}.`,
    };
  }
}

/** Коло на діаметрі AB: центр — середина AB, r² = QA². */
function diametr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(-6, 6);
    const b = r.chyslo(-6, 6);
    const u = r.krim(-6, 6, [0]);
    const w = r.krim(-6, 6, [0]);
    const A: [number, number] = [a - u, b - w];
    const B: [number, number] = [a + u, b + w];
    const d2 = u * u + w * w;
    const sered = `Центр — середина AB: x = (${ch(A[0])} + ${dz(B[0])}) : 2 = ${ch(a)}, y = (${ch(A[1])} + ${dz(B[1])}) : 2 = ${ch(b)}.`;
    const umova = `Відрізок AB — діаметр кола, A${para(...A)}, B${para(...B)}.`;
    if (r.shans()) {
      const v = para(a, b);
      return {
        pytannia: `${umova} Знайди координати центра кола. ${zapyshy(v)}`,
        vidpovid: v,
        pidkazka: 'Центр кола — середина діаметра: кожна координата — середнє арифметичне координат кінців.',
        rozviazok: `${sered} Центр Q${v}.`,
      };
    }
    return {
      pytannia: `${umova} Склади рівняння кола: впиши число в праву частину.`,
      vyraz: `$${duzhkaT('x', a)} + ${duzhkaT('y', b)} = \\square$`,
      vidpovid: d2,
      pidkazka: 'Центр — середина AB, а $r^2$ — квадрат відстані від центра до точки A.',
      rozviazok: `${sered} r² = QA² = ${pidstanovka(A[0], A[1], a, b)} = ${u * u} + ${w * w} = ${d2}.`,
    };
  }
}

// ——— Рівень 3 ———

/** Загальне рівняння x² + y² + px + qy + c = 0: виділяємо квадрати. */
function vydilennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.krim(-7, 7, [0]);
    const b = r.krim(-7, 7, [0]);
    const R = r.chyslo(2, 10);
    const c = a * a + b * b - R * R;
    if (Math.abs(c) > 60) continue;
    const kv = (z: string, v: number) => `${z}² ${v > 0 ? '−' : '+'} ${2 * Math.abs(v)}${z} = ${duzhka(z, v)} − ${v * v}`;
    const krok = `${kv('x', a)}, ${kv('y', b)}. Тоді ${duzhka('x', a)} + ${duzhka('y', b)} = ${a * a} + ${b * b}${c === 0 ? '' : ` ${c > 0 ? '−' : '+'} ${Math.abs(c)}`} = ${R * R}`;
    const umova = `Коло задано рівнянням $${zahalne(a, b, R * R)}$.`;
    if (r.shans()) {
      const v = para(a, b);
      return {
        pytannia: `${umova} Знайди координати його центра. ${zapyshy(v)}`,
        vidpovid: v,
        pidkazka: 'Виділи квадрати двочленів: $x^2 - 2ax = (x - a)^2 - a^2$, і так само для $y$.',
        rozviazok: `${krok}. Центр Q${v}.`,
      };
    }
    return {
      pytannia: `${umova} Знайди його радіус.`,
      vidpovid: R,
      pidkazka: 'Виділи квадрати двочленів і перенеси числа праворуч — там вийде $r^2$.',
      rozviazok: `${krok}, тож r = √${R * R} = ${R}.`,
    };
  }
}

/** Точка кола x² + y² = R² з даною абсцисою (або ординатою) і відомим знаком другої координати. */
function tochkyNaKoli(r: Vypadok): TrenZavdannia {
  const [p, q, R] = r.vybir<[number, number, number]>([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25]]);
  const [m, n] = r.shans() ? [p, q] : [q, p];
  const dano = m * znak(r);
  const shukane = n * znak(r);
  if (r.shans()) {
    const de = shukane > 0 ? 'вище за вісь абсцис' : 'нижче від осі абсцис';
    return {
      pytannia: `На колі $x^2 + y^2 = ${R * R}$ знайди точку з абсцисою ${ch(dano)}, яка лежить ${de}. У відповідь запиши її ординату.`,
      vidpovid: ch(shukane),
      nevidome: '$y$',
      pidkazka: `Підстав $x = ${dano}$ у рівняння кола і знайди $y^2$. Вийде два значення $y$ — обери за знаком.`,
      rozviazok: `${dz(dano)}² + y² = ${R * R}, y² = ${R * R - m * m}, y = ${n} або y = −${n}. Точка ${de}, тож y = ${ch(shukane)}.`,
    };
  }
  const de = shukane > 0 ? 'праворуч від осі ординат' : 'ліворуч від осі ординат';
  return {
    pytannia: `На колі $x^2 + y^2 = ${R * R}$ знайди точку з ординатою ${ch(dano)}, яка лежить ${de}. У відповідь запиши її абсцису.`,
    vidpovid: ch(shukane),
    nevidome: '$x$',
    pidkazka: `Підстав $y = ${dano}$ у рівняння кола і знайди $x^2$. Вийде два значення $x$ — обери за знаком.`,
    rozviazok: `x² + ${dz(dano)}² = ${R * R}, x² = ${R * R - m * m}, x = ${n} або x = −${n}. Точка ${de}, тож x = ${ch(shukane)}.`,
  };
}

/** Два кола з центрами на відстані d (піфагорова трійка). */
function dviKola(r: Vypadok) {
  for (;;) {
    const a1 = r.chyslo(-5, 5);
    const b1 = r.chyslo(-5, 5);
    const t = r.vybir(TRIIKY);
    const [a2, b2] = tochkaKola(r, a1, b1, t);
    if (Math.abs(a2) > 10 || Math.abs(b2) > 10) continue;
    return { a1, b1, a2, b2, d: t[2], dx: Math.abs(a2 - a1), dy: Math.abs(b2 - b1) };
  }
}

function vidstanTsentriv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a1, b1, a2, b2, d, dx, dy } = dviKola(r);
    const [r1, r2] = [r.chyslo(2, 9), r.chyslo(2, 9)];
    if (a2 === 0 || b2 === 0) continue;
    const c2 = a2 * a2 + b2 * b2 - r2 * r2;
    if (Math.abs(c2) > 60) continue;
    return {
      pytannia: `Знайди відстань між центрами кіл $${kolo(a1, b1, r1 * r1)}$ і $${zahalne(a2, b2, r2 * r2)}$.`,
      vidpovid: d,
      pidkazka: 'Знайди центр кожного кола (у другому виділи квадрати), а потім відстань між центрами.',
      rozviazok: `Центри: Q₁${para(a1, b1)}; друге рівняння — це ${koloT(a2, b2, r2 * r2)}, тож Q₂${para(a2, b2)}. Q₁Q₂ = √(${dx * dx} + ${dy * dy}) = √${d * d} = ${d}.`,
    };
  }
}

const ROZTASHUVANNIA = ['дотик', 'перетин', 'немає спільних точок'];
/** Взаємне розташування кіл: d порівнюємо з r₁ + r₂ і |r₁ − r₂|. */
function vzaiemne(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['zovn', 'vnutr', 'peretyn', 'peretyn', 'daleko', 'vseredyni']);
  for (;;) {
    const { a1, b1, a2, b2, d, dx, dy } = dviKola(r);
    let r1: number;
    let r2: number;
    if (vyd === 'zovn') [r1, r2] = [r.chyslo(1, d - 1), 0];
    else if (vyd === 'vnutr') [r1, r2] = [r.chyslo(1, 5), 0];
    else [r1, r2] = [r.chyslo(1, 12), r.chyslo(1, 12)];
    if (vyd === 'zovn') r2 = d - r1;
    if (vyd === 'vnutr') r2 = r1 + d;
    const suma = r1 + r2;
    const riznytsia = Math.abs(r1 - r2);
    const typ = d === suma || d === riznytsia ? 0 : d < suma && d > riznytsia ? 1 : 2;
    if (vyd === 'peretyn' && typ !== 1) continue;
    if (vyd === 'daleko' && !(d > suma)) continue;
    if (vyd === 'vseredyni' && !(d < riznytsia)) continue;
    if (r1 > 13 || r2 > 13) continue;
    const [p, q] = r.shans() ? [[a1, b1, r1], [a2, b2, r2]] : [[a2, b2, r2], [a1, b1, r1]];
    const poyasnennia =
      d === suma ? `d = r₁ + r₂ — зовнішній дотик` :
      d === riznytsia ? `d = |r₁ − r₂| — внутрішній дотик` :
      typ === 1 ? `${riznytsia} < d < ${suma} — кола перетинаються` :
      d > suma ? `d > r₁ + r₂ — кола лежать одне поза одним` : `d < |r₁ − r₂| — одне коло всередині другого`;
    return {
      pytannia: `Як розташовані кола $${kolo(p[0], p[1], p[2] * p[2])}$ і $${kolo(q[0], q[1], q[2] * q[2])}$?`,
      vidpovid: ROZTASHUVANNIA[typ],
      varianty: ROZTASHUVANNIA,
      pidkazka: 'Знайди відстань $d$ між центрами і порівняй її із сумою радіусів $r_1 + r_2$ і з різницею $|r_1 - r_2|$.',
      rozviazok: `Центри Q₁${para(p[0], p[1])} і Q₂${para(q[0], q[1])}, радіуси ${p[2]} і ${q[2]}. d = √(${dx * dx} + ${dy * dy}) = √${d * d} = ${d}; r₁ + r₂ = ${suma}, |r₁ − r₂| = ${riznytsia}. ${poyasnennia}.`,
    };
  }
}

export default {
  rivni: ['центр і радіус за рівнянням', 'точка на колі, коло через точку', 'виділення квадратів, два кола'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([tsentr, radius, skladyRivniannia])(r);
    if (riven === 2) return r.vybir([nalezhyt, roztashuvannia, cherezTochku, diametr])(r);
    return r.vybir([vydilennia, tochkyNaKoli, vidstanTsentriv, vzaiemne, cherezTochku])(r);
  },
} satisfies Henerator;
