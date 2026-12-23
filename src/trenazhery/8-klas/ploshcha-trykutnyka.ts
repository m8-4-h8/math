// Площа трикутника: S = ½ · a · h (зокрема висота поза трикутником), прямокутний трикутник S = ½ · a · b, клітинки, ромб і
// чотирикутник з перпендикулярними діагоналями S = ½ · d₁ · d₂; невідома сторона чи висота, друга висота, медіана і точка на стороні
// ділять площу, трикутник у паралелограмі, твердження; рівнобедрений і рівносторонній трикутники, висота до гіпотенузи, висота ромба,
// відношення катетів, рівняння, кут 30°, трикутник у прямокутнику, фронтон будинку.
import { type Henerator, type Vypadok, type TrenZavdannia, VIKNO, des, skilky } from '../dopomoha.ts';
import { diahonali, fihura, naKlityntsi, trykutnyk, trykutnykZruchnyi } from '../ploshchi.ts';
import type { P } from '../trykutnyky.ts';

const TN = ['так', 'ні'];
/** Число з половинками чи сотими — з комою: «4,5». */
const dz = (n: number) => des(Math.round(n * 100), 2);
const sm = (n: number) => `${dz(n)} см`;

/** Прямокутні трикутники з цілими сторонами. */
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29]];

// ——— Рівень 1 ———

function ploshcha(r: Vypadok): TrenZavdannia {
  if (r.shans(0.35)) {
    const a = r.chyslo(3, 20);
    const h10 = r.shans() ? 10 * r.chyslo(3, 16) : r.krim(21, 95, [30, 40, 50, 60, 70, 80, 90]);
    if ((a * h10) % 2) return ploshcha(r);
    return {
      pytannia: `Сторона трикутника — ${a} см, а висота, проведена до неї, — ${des(h10, 1)} см. Знайди площу трикутника.`,
      vidpovid: des((a * h10) / 2, 1),
      odynytsi: 'см²',
      pidkazka: 'Площа трикутника — половина добутку сторони на висоту, проведену до неї.',
      rozviazok: `S = ${a} · ${des(h10, 1)} : 2 = ${des(a * h10, 1)} : 2 = ${des((a * h10) / 2, 1)} см².`,
    };
  }
  for (;;) {
    const [a, h] = [r.chyslo(5, 16), r.chyslo(4, 12)];
    const x = r.vybir([-0.4, -0.25, 0.2, 0.3, 0.4, 0.6, 0.7]) * a;
    if ((a * h) % 2 || a / h > 2.6 || a / h < 0.7) continue;
    const o = { a, h, x, pidpysy: { a: sm(a), h: sm(h) } };
    if (!trykutnykZruchnyi(o)) continue;
    return {
      pytannia: 'Знайди площу трикутника за даними на малюнку.',
      malunok: trykutnyk(o),
      vidpovid: (a * h) / 2,
      odynytsi: 'см²',
      pidkazka: x < 0 ? 'Висота може стояти поза трикутником. Формула та сама — і про половину не забудь.' : 'Добуток сторони й висоти — це площа паралелограма. А трикутник — його половина.',
      rozviazok: `S = ${a} · ${h} : 2 = ${a * h} : 2 = ${(a * h) / 2} см².`,
    };
  }
}

function priamokutnyi(r: Vypadok): TrenZavdannia {
  if (r.shans(0.55)) {
    const [a, b, c] = r.vybir(TRIIKY);
    const [n, v] = r.shans(0.7) ? [Math.max(a, b), Math.min(a, b)] : [a, b];
    const o = { a: n, h: v, x: 0, pidpysy: { a: sm(n), AB: sm(v), BC: sm(c) } };
    return {
      pytannia: 'Знайди площу прямокутного трикутника. Одне з трьох чисел на малюнку — зайве.',
      malunok: trykutnyk(o),
      vidpovid: (a * b) / 2,
      odynytsi: 'см²',
      pidkazka: 'Катети перпендикулярні: один — сторона, другий — висота до неї.',
      rozviazok: `Перемножуємо катети: S = ${n} · ${v} : 2 = ${a * b} : 2 = ${(a * b) / 2} см². Гіпотенуза ${c} см не потрібна.`,
    };
  }
  const [a, b] = [r.chyslo(3, 15), r.chyslo(2, 14)];
  return {
    pytannia: `Катети прямокутного трикутника — ${a} см і ${b} см. Знайди його площу.`,
    vidpovid: dz((a * b) / 2),
    odynytsi: 'см²',
    pidkazka: 'Прямокутний трикутник — половина прямокутника з такими сторонами.',
    rozviazok: `S = ${a} · ${b} : 2 = ${a * b} : 2 = ${dz((a * b) / 2)} см².`,
  };
}

function naSitsi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, h] = [r.chyslo(2, 7), r.chyslo(2, 6)];
    const x = r.chyslo(-3, a + 2);
    if ((a * h) % 2) continue;
    const zliva = Math.max(0, -x) + 1;
    const t: P[] = [[zliva, 1], [zliva + x, 1 + h], [zliva + a, 1]];
    return {
      pytannia: 'Сторона клітинки — 1 см. Знайди площу трикутника.',
      malunok: naKlityntsi(Math.max(a, x) + Math.max(0, -x) + 2, h + 2, [{ t, k: r.chyslo(1, 3) }], 'Трикутник на сітці з клітинок, одна його сторона горизонтальна', { klitynka: 24 }),
      vidpovid: (a * h) / 2,
      odynytsi: 'см²',
      pidkazka: 'Візьми за основу горизонтальну сторону, а висоту рахуй по вертикальній лінії сітки.',
      rozviazok: `Основа — ${skilky(a, 'клітинка', 'клітинки', 'клітинок')}, висота — ${skilky(h, 'клітинка', 'клітинки', 'клітинок')}: S = ${a} · ${h} : 2 = ${(a * h) / 2} см².`,
    };
  }
}

function romb(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 4, 20);
  if ((a * b) % 2) return romb(r);
  const [d1, d2] = [Math.max(a, b), Math.min(a, b)];
  const zMal = d1 / d2 < 2.4;
  return {
    pytannia: `Діагоналі ромба — ${d1} см і ${d2} см. Знайди його площу.`,
    malunok: zMal ? diahonali(d1, d2, [sm(d1), sm(d2)]) : undefined,
    vidpovid: (d1 * d2) / 2,
    odynytsi: 'см²',
    pidkazka: 'Діагоналі ромба перпендикулярні. Ромб займає половину прямокутника, сторони якого дорівнюють діагоналям.',
    rozviazok: `S = ${d1} · ${d2} : 2 = ${d1 * d2} : 2 = ${(d1 * d2) / 2} см².`,
  };
}

// ——— Рівень 2 ———

function nevidome(r: Vypadok): TrenZavdannia {
  const [a, h] = r.rizni(2, 3, 18);
  if ((a * h) % 2) return nevidome(r);
  const S = (a * h) / 2;
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: `Площа трикутника — ${S} см², одна з його сторін — ${a} см. Знайди висоту, проведену до цієї сторони.`,
      vidpovid: h,
      odynytsi: 'см',
      pidkazka: 'Площа — це половина добутку. Спершу знайди весь добуток.',
      rozviazok: `Подвоєна площа: ${S} · 2 = ${2 * S}. Висота: ${2 * S} : ${a} = ${h} см. Перевірка: ${a} · ${h} : 2 = ${S} ✓`,
    };
  if (typ === 1)
    return {
      pytannia: `Площа трикутника — ${S} см², одна з його висот — ${h} см. Знайди сторону, до якої її проведено.`,
      vidpovid: a,
      odynytsi: 'см',
      pidkazka: 'Площа — це половина добутку. Спершу знайди весь добуток.',
      rozviazok: `Подвоєна площа: ${S} · 2 = ${2 * S}. Сторона: ${2 * S} : ${h} = ${a} см. Перевірка: ${a} · ${h} : 2 = ${S} ✓`,
    };
  return {
    pytannia: `Площа прямокутного трикутника — ${S} см², один з катетів — ${a} см. Знайди другий катет.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: 'Площа — половина добутку катетів. Спершу подвой її.',
    rozviazok: `Добуток катетів: ${S} · 2 = ${2 * S}. Другий катет: ${2 * S} : ${a} = ${h} см.`,
  };
}

function druhaVysota(r: Vypadok): TrenZavdannia {
  for (let i = 0; ; i++) {
    const [a, b] = r.rizni(2, 6, 24);
    const h = r.chyslo(3, b);
    const h2 = (a * h) / b;
    if (h > b - 1 || !Number.isInteger(2 * h2) || h2 >= a || h2 === h) continue;
    const x = Math.sqrt(b * b - h * h);
    const o = { a, h, x, vysoty: ['B' as const, 'C' as const], pidpysy: { a: sm(a), AB: sm(b), h: sm(h), h2: '?' } };
    const zMal = i < 40;
    // Обидві основи висот — на сторонах, трикутник не надто плаский.
    if (zMal && (x > a * 0.6 || x < a * 0.2 || (a * x) / b > b * 0.85 || a / h > 2.4 || !trykutnykZruchnyi(o))) continue;
    return {
      pytannia: `Дві сторони трикутника — ${a} см і ${b} см. Висота до сторони ${a} см дорівнює ${h} см. Знайди висоту до сторони ${b} см.`,
      malunok: zMal ? trykutnyk(o) : undefined,
      vidpovid: dz(h2),
      odynytsi: 'см',
      pidkazka: 'Площа одна, тож добутки сторін на їхні висоти рівні.',
      rozviazok: `Подвоєна площа: ${a} · ${h} = ${a * h}. Друга висота: ${a * h} : ${b} = ${sm(h2)}. Перевірка: ${b} · ${dz(h2)} = ${a * h} ✓`,
    };
  }
}

function medianaDilyt(r: Vypadok): TrenZavdannia {
  const typ = r.chyslo(0, 2);
  const s = r.chyslo(4, 40);
  if (typ === 0)
    return {
      pytannia: `BM — медіана трикутника ABC, площа якого ${2 * s} см². Знайди площу трикутника ABM.`,
      malunok: trykutnyk({ a: 10, h: 6, x: r.vybir([2, 3, 6.5]), mediana: true, vysoty: [] }),
      vidpovid: s,
      odynytsi: 'см²',
      pidkazka: 'AM = MC, а висота з вершини B у трикутників ABM і MBC спільна.',
      rozviazok: `Основи AM і MC рівні, висота спільна, тож площі рівні: ${2 * s} : 2 = ${s} см².`,
    };
  if (typ === 1)
    return {
      pytannia: `BM — медіана трикутника ABC. Площа трикутника MBC — ${s} см². Знайди площу трикутника ABC.`,
      malunok: trykutnyk({ a: 10, h: 6, x: r.vybir([2, 3, 6.5]), mediana: true, vysoty: [] }),
      vidpovid: 2 * s,
      odynytsi: 'см²',
      pidkazka: 'Медіана ділить трикутник на два рівновеликі.',
      rozviazok: `Площа ABM така сама: ${s} см². Разом: ${s} · 2 = ${2 * s} см².`,
    };
  const [m, n] = r.vybir([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [3, 4], [5, 2]]);
  const k = r.chyslo(2, 9);
  const S = (m + n) * k;
  return {
    pytannia: `Точка D ділить сторону AC трикутника ABC на відрізки AD = ${m} см і DC = ${n} см. Площа трикутника ABC — ${S} см². Знайди площу трикутника ABD.`,
    malunok: fihura({ tochky: { A: [0, 0], B: [(m + n) * 0.35, (m + n) * 0.6], C: [m + n, 0], D: [m, 0] }, kontury: [{ v: 'ABC' }], zalyti: [{ v: 'ABD', k: 2 }], linii: [{ v: 'BD', k: 2 }], opys: 'Трикутник ABC, точка D на стороні AC сполучена з вершиною B', shyryna: 210, vysota: 130 }),
    vidpovid: m * k,
    odynytsi: 'см²',
    pidkazka: 'Висота з вершини B у трикутників ABD, DBC і ABC одна. Тож площі відносяться як основи.',
    rozviazok: `AC = ${m} + ${n} = ${m + n} см. На 1 см основи припадає ${S} : ${m + n} = ${k} см² площі. S(ABD) = ${m} · ${k} = ${m * k} см².`,
  };
}

function uParalelohrami(r: Vypadok): TrenZavdannia {
  const s = r.chyslo(6, 45);
  const m = r.vybir([2.2, 4, 5.4]);
  return {
    pytannia: `Площа паралелограма ABCD — ${2 * s} см². Точка M лежить на стороні BC. Знайди площу трикутника AMD.`,
    malunok: fihura({ tochky: { A: [0, 0], B: [2, 5], C: [10, 5], D: [8, 0], M: [2 + m, 5] }, kontury: [{ v: 'ABCD' }], zalyti: [{ v: 'AMD', k: 2 }], linii: [{ v: 'AM', k: 2 }, { v: 'DM', k: 2 }], opys: 'Паралелограм ABCD, точка M на стороні BC сполучена з вершинами A і D', shyryna: 230, vysota: 120 }),
    vidpovid: s,
    odynytsi: 'см²',
    pidkazka: 'У трикутника й паралелограма спільна основа AD. А яка висота?',
    rozviazok: `Основа AD спільна, висота теж однакова — відстань між прямими AD і BC. Трикутник — половина паралелограма: ${2 * s} : 2 = ${s} см².`,
  };
}

function diahonalRomba(r: Vypadok): TrenZavdannia {
  const [d1, d2] = r.rizni(2, 4, 20);
  if ((d1 * d2) % 2) return diahonalRomba(r);
  const S = (d1 * d2) / 2;
  if (r.shans())
    return {
      pytannia: `Площа ромба — ${S} см², одна з його діагоналей — ${d1} см. Знайди другу діагональ.`,
      vidpovid: d2,
      odynytsi: 'см',
      pidkazka: 'Площа ромба — половина добутку діагоналей. Спершу подвой площу.',
      rozviazok: `Добуток діагоналей: ${S} · 2 = ${2 * S}. Друга діагональ: ${2 * S} : ${d1} = ${d2} см.`,
    };
  const [a, b] = [Math.max(d1, d2), Math.min(d1, d2)];
  return {
    pytannia: `Повітряний змій має форму чотирикутника, діагоналі якого перпендикулярні й дорівнюють ${5 * a} см і ${5 * b} см. Знайди площу змія.`,
    malunok: a / b < 2.2 ? diahonali(a, b, [`${5 * a} см`, `${5 * b} см`], { cha: 0.3 }) : undefined,
    vidpovid: dz((25 * a * b) / 2),
    odynytsi: 'см²',
    pidkazka: 'Діагональ ділить змія на два трикутники з перпендикулярними до неї висотами. Разом це половина прямокутника.',
    rozviazok: `Чотирикутник — половина прямокутника ${5 * a} × ${5 * b}: ${5 * a} · ${5 * b} : 2 = ${des(25 * a * b, 0)} : 2 = ${dz((25 * a * b) / 2)} см².`,
  };
}

function yakyiVyraz(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, h] = [r.chyslo(6, 14), r.chyslo(4, 10)];
    const x = r.vybir([0.25, 0.35, 0.65]) * a;
    const b = Math.hypot(x, h);
    if (a / h > 2.4 || (a * h) % 2 || Math.abs(a - b) < 1.5) continue;
    const bt = Math.round(b * 10);
    const o = { a, h, x, pidpysy: { a: String(a), AB: des(bt, 1), h: String(h) } };
    if (bt % 10 === 0 || !trykutnykZruchnyi(o)) continue;
    return {
      pytannia: 'За яким виразом можна знайти площу трикутника?',
      malunok: trykutnyk(o),
      vidpovid: `${a} · ${h} : 2`,
      varianty: r.peremishaty([`${a} · ${h} : 2`, `${a} · ${h}`, `${des(bt, 1)} · ${h} : 2`]),
      pidkazka: 'До якої сторони проведено висоту? І що таке добуток сторони на висоту — трикутник чи паралелограм?',
      rozviazok: `Висота ${h} проведена до сторони ${a}, а трикутник — половина паралелограма: ${a} · ${h} : 2 = ${(a * h) / 2}. Без ділення на 2 вийде паралелограм, а сторона ${des(bt, 1)} має іншу висоту.`,
    };
  }
}

const TVERDZHENNIA: [string, boolean, string][] = [
  ['Медіана ділить трикутник на два рівновеликі трикутники.', true, 'Основи в них рівні, а висота спільна — так.'],
  ['Бісектриса ділить будь-який трикутник на два рівновеликі.', false, 'Бісектриса ділить сторону у відношенні двох інших сторін, тож основи загалом різні — ні.'],
  ['Якщо два трикутники мають рівні площі, то вони рівні.', false, 'Трикутники з катетами 2 і 6 та 3 і 4 мають площу 6, але вони різні — ні.'],
  ['Площа прямокутного трикутника дорівнює половині добутку його катетів.', true, 'Один катет — сторона, другий — висота до неї — так.'],
  ['Площа прямокутного трикутника дорівнює половині добутку катета на гіпотенузу.', false, 'Гіпотенуза не перпендикулярна до катета, тож вона не є висотою — ні.'],
  ['До найбільшої сторони трикутника проведено найменшу висоту.', true, 'Добуток сторони на її висоту — подвоєна площа, він однаковий для всіх сторін — так.'],
  ['Висота трикутника завжди лежить усередині нього.', false, 'У тупокутному трикутнику дві висоти падають на продовження сторін — ні.'],
  ['Площа ромба дорівнює добутку його діагоналей.', false, 'Добуток діагоналей — площа прямокутника навколо ромба, а ромб — його половина — ні.'],
  ['Якщо вершину трикутника рухати паралельно протилежній стороні, площа не зміниться.', true, 'Основа та сама, а відстань між паралельними прямими стала — так.'],
  ['Діагональ ділить трапецію на два рівновеликі трикутники.', false, 'Висоти в них рівні, а основи — це основи трапеції, вони різні — ні.'],
  ['Три медіани ділять трикутник на шість рівновеликих трикутників.', true, 'Сусідні маленькі трикутники мають рівні основи і спільну висоту, а кожна медіана ділить усю площу навпіл. Тож усі шість частин рівні за площею — так.'],
];
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [t, tak, chomu] = r.vybir(TVERDZHENNIA);
  return {
    pytannia: `Чи правильне твердження?\n«${t}»`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Постав питання: яка основа і яка до неї висота?',
    rozviazok: chomu,
  };
}

// ——— Рівень 3 ———

function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir(TRIIKY.slice(0, 8));
  const [pol, h] = r.shans() ? [p, q] : [q, p];
  const o = { a: 2 * pol, h, x: pol, pidpysy: { a: sm(2 * pol), AB: sm(c), BC: sm(c) } };
  const zMal = (2 * pol) / h < 2.7 && (2 * pol) / h > 0.7 && trykutnykZruchnyi(o);
  return {
    pytannia: `Основа рівнобедреного трикутника — ${2 * pol} см, а бічна сторона — ${c} см. Знайди його площу.`,
    malunok: zMal ? trykutnyk(o) : undefined,
    vidpovid: pol * h,
    odynytsi: 'см²',
    pidkazka: 'Висота до основи є й медіаною. Знайди її за теоремою Піфагора.',
    rozviazok: `Половина основи: ${2 * pol} : 2 = ${pol} см. Висота: √(${c}² − ${pol}²) = √${h * h} = ${h} см. S = ${2 * pol} · ${h} : 2 = ${pol * h} см².`,
  };
}

/** Висота до гіпотенузи: k(3, 4, 5) → 2,4k; інші трійки — коли виходить не більше двох знаків після коми. */
function doHipotenuzy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b, c] = r.vybir(TRIIKY);
    if ((100 * a * b) % c) continue;
    const h = (a * b) / c;
    return {
      pytannia: `Катети прямокутного трикутника — ${a} см і ${b} см. Знайди висоту, проведену до гіпотенузи.`,
      vidpovid: dz(h),
      odynytsi: 'см',
      pidkazka: 'Знайди гіпотенузу. Потім запиши подвоєну площу двічі: через катети і через гіпотенузу з її висотою.',
      rozviazok: `Гіпотенуза: √(${a}² + ${b}²) = √${c * c} = ${c} см. Подвоєна площа: ${a} · ${b} = ${a * b}. Висота: ${a * b} : ${c} = ${dz(h)} см.`,
    };
  }
}

function rombTryKroky(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir(TRIIKY);
  const [d1, d2] = [2 * q, 2 * p];
  const S = 2 * p * q;
  if (r.shans() && (100 * S) % c === 0)
    return {
      pytannia: `Діагоналі ромба — ${d2} см і ${d1} см. Знайди його висоту.`,
      vidpovid: dz(S / c),
      odynytsi: 'см',
      pidkazka: 'Площу ромба можна знайти двома способами: через діагоналі і через сторону з висотою. Сторону дасть теорема Піфагора.',
      rozviazok: `S = ${d2} · ${d1} : 2 = ${S} см². Половини діагоналей ${p} см і ${q} см — катети, тож сторона √(${p}² + ${q}²) = ${c} см. Висота: ${S} : ${c} = ${dz(S / c)} см.`,
    };
  const [vid, pv, pin] = r.shans() ? [d1, q, p] : [d2, p, q];
  return {
    pytannia: `Сторона ромба — ${c} см, а одна з його діагоналей — ${vid} см. Знайди площу ромба.`,
    vidpovid: S,
    odynytsi: 'см²',
    pidkazka: 'Діагоналі ромба перпендикулярні й діляться навпіл. Знайди половину другої діагоналі.',
    rozviazok: `Половина відомої діагоналі: ${vid} : 2 = ${pv} см. Половина другої: √(${c}² − ${pv}²) = √${pin * pin} = ${pin} см, уся — ${2 * pin} см. S = ${vid} · ${2 * pin} : 2 = ${S} см².`,
  };
}

function rivnostoronnii(r: Vypadok): TrenZavdannia {
  const pol = r.chyslo(1, 10);
  const a = 2 * pol;
  return {
    pytannia: `Сторона рівностороннього трикутника — ${a} см. Знайди його площу.`,
    vyraz: '$S = \\square\\sqrt{3}$ см²',
    vidpovid: pol * pol,
    nevidome: VIKNO,
    pidkazka: 'Проведи висоту: вона ділить основу навпіл. Знайди її за теоремою Піфагора.',
    rozviazok: `Половина основи — ${pol} см. Висота: $\\sqrt{${a * a} - ${pol * pol}} = \\sqrt{${3 * pol * pol}} = ${pol === 1 ? '' : pol}\\sqrt{3}$ см. Площа: $\\frac{1}{2} \\cdot ${a} \\cdot ${pol === 1 ? '' : pol}\\sqrt{3} = ${pol * pol === 1 ? '' : pol * pol}\\sqrt{3}$ см².`,
  };
}

function vidnoshenniaKatetiv(r: Vypadok): TrenZavdannia {
  const [m, n] = r.vybir([[1, 2], [2, 3], [3, 4], [2, 5], [1, 4], [3, 8], [5, 6]]);
  const k = r.chyslo(2, 7);
  if ((m * n * k * k) % 2) return vidnoshenniaKatetiv(r);
  const S = (m * n * k * k) / 2;
  return {
    pytannia: `Катети прямокутного трикутника відносяться як ${m} : ${n}, а його площа — ${S} см². Знайди більший катет.`,
    vidpovid: n * k,
    odynytsi: 'см',
    pidkazka: `Познач катети через ${m === 1 ? 'x' : `${m}x`} і ${n}x. Їхній добуток — подвоєна площа.`,
    rozviazok: `${m === 1 ? 'x' : `${m}x`} · ${n}x = ${2 * S}, x² = ${2 * S} : ${m * n} = ${k * k}, x = ${k}. Більший катет: ${n} · ${k} = ${n * k} см.`,
  };
}

function rivniannia(r: Vypadok): TrenZavdannia {
  const [h, d] = [r.chyslo(3, 14), r.chyslo(1, 8)];
  if ((h * (h + d)) % 2) return rivniannia(r);
  const S = (h * (h + d)) / 2;
  return {
    pytannia: `Сторона трикутника на ${d} см більша за висоту, проведену до неї. Площа трикутника — ${S} см². Знайди цю висоту.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: `Познач висоту через x, тоді сторона — x + ${d}. Їхній добуток — подвоєна площа.`,
    rozviazok: `x(x + ${d}) = ${2 * S}. Множники відрізняються на ${d}: ${h} · ${h + d} = ${2 * S}, тож висота ${h} см. Від'ємний корінь −${h + d} не підходить.`,
  };
}

function kut30(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 4, 18);
  const kut = r.vybir([30, 30, 150]);
  if ((a * b) % 2) return kut30(r);
  return {
    pytannia: `Дві сторони трикутника — ${a} см і ${b} см, а кут між ними — ${kut}°. Знайди площу.`,
    vidpovid: dz((a * b) / 4),
    odynytsi: 'см²',
    pidkazka: `Проведи висоту до сторони ${a} см. ${kut === 150 ? 'Вона опиниться поза трикутником, навпроти суміжного кута 180° − 150° = 30°.' : 'Вона лежить навпроти кута 30°.'}`,
    rozviazok: `Висота до сторони ${a} см — катет навпроти кута 30°${kut === 150 ? ' (суміжного зі 150°)' : ''}, гіпотенуза — ${b} см: ${b} : 2 = ${dz(b / 2)} см. S = ${a} · ${dz(b / 2)} : 2 = ${dz((a * b) / 4)} см².`,
  };
}

/** Трикутник усередині прямокутника: від прямокутника відрізаємо три прямокутні трикутники. */
function uPriamokutnyku(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(6, 12), r.chyslo(4, 8)];
    const [k, m] = [r.chyslo(1, a - 1), r.chyslo(1, b - 1)];
    // A(0;0), K на BC (BK = k), M на CD (CM = m).
    const [s1, s2, s3] = [(b * k) / 2, ((a - k) * m) / 2, (a * (b - m)) / 2];
    const S = a * b - s1 - s2 - s3;
    if (![s1, s2, s3].every((x) => Number.isInteger(x)) || a / b < 1.1 || a / b > 2.2 || k < 2 || a - k < 2 || m < 2 || b - m < 2) continue;
    return {
      pytannia: `У прямокутнику ABCD AD = ${a} см і AB = ${b} см. Точка K лежить на стороні BC, BK = ${k} см. Точка M лежить на стороні CD, CM = ${m} см. Знайди площу трикутника AKM.`,
      malunok: fihura({ tochky: { A: [0, 0], B: [0, b], C: [a, b], D: [a, 0], K: [k, b], M: [a, b - m] }, kontury: [{ v: 'ABCD' }], zalyti: [{ v: 'AKM', k: 2 }], linii: [{ v: 'AK', k: 2 }, { v: 'KM', k: 2 }, { v: 'AM', k: 2 }], opys: 'Прямокутник ABCD, усередині — трикутник AKM: K на стороні BC, M на стороні CD', shyryna: 210, vysota: 140 }),
      vidpovid: S,
      odynytsi: 'см²',
      pidkazka: 'Висоту трикутника AKM шукати важко. Простіше від площі прямокутника відняти три прямокутні трикутники.',
      rozviazok: `Прямокутник: ${a} · ${b} = ${a * b} см². S(ABK) = ${b} · ${k} : 2 = ${s1} см². S(KCM) = ${a - k} · ${m} : 2 = ${s2} см². S(ADM) = ${a} · ${b - m} : 2 = ${s3} см². Лишається: ${a * b} − ${s1} − ${s2} − ${s3} = ${S} см².`,
    };
  }
}

function fronton(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, h] = [r.chyslo(5, 12), r.chyslo(2, 5)];
    const S = (a * h) / 2;
    const n = r.vybir([2, 3, 4, 5, 6]);
    if (!Number.isInteger(S) || S % n || S / n < 2 || a / h < 1.6 || a / h > 3.6) continue;
    return {
      pytannia: `Фронтон будинку — трикутник завширшки ${a} м і заввишки ${h} м. Однієї банки фарби вистачає на ${n} м². Скільки банок потрібно?`,
      malunok: trykutnyk({ a, h, x: a / 2, pidpysy: { a: `${a} м`, h: `${h} м` }, bukvy: false, opys: 'Фронтон будинку: рівнобедрений трикутник з висотою' }),
      vidpovid: S / n,
      pidkazka: 'Спершу знайди площу фронтону — і не забудь поділити на 2.',
      rozviazok: `S = ${a} · ${h} : 2 = ${S} м². Банок: ${S} : ${n} = ${S / n}.`,
    };
  }
}

export default {
  rivni: ['сторона і висота, катети, ромб', 'невідомі, дві висоти, медіана', 'теорема Піфагора, рівняння, складені задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([ploshcha, ploshcha, priamokutnyi, naSitsi, romb])(r);
    if (riven === 2) return r.vybir([nevidome, nevidome, druhaVysota, medianaDilyt, medianaDilyt, uParalelohrami, diahonalRomba, yakyiVyraz, tverdzhennia, tverdzhennia])(r);
    return r.vybir([rivnobedrenyi, doHipotenuzy, rombTryKroky, rivnostoronnii, vidnoshenniaKatetiv, rivniannia, kut30, uPriamokutnyku, fronton])(r);
  },
} satisfies Henerator;
