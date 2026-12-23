// Поняття площі, площа прямокутника і квадрата: S = a · b, невідома сторона, площа за периметром, клітинки; одиниці площі, як
// змінюється площа зі сторонами, рівновеликі фігури, правильні й неправильні твердження; складені фігури, доріжка, плитка, поле,
// діагональ, бісектриса, відношення сторін, рівняння.
import { type Henerator, type Vypadok, type TrenZavdannia, ch, des, raziv, skilky } from '../dopomoha.ts';
import { fihura, kutova, naKlityntsi, priamokutnyk } from '../ploshchi.ts';
import type { P } from '../trykutnyky.ts';

const TN = ['так', 'ні'];
const sm = (n: number | string) => `${typeof n === 'number' ? ch(n) : n} см`;
const klityn = (n: number) => skilky(n, 'клітинка', 'клітинки', 'клітинок');

// ——— Рівень 1 ———

function ploshcha(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(5, 16);
  const b10 = r.shans() ? 10 * r.krim(3, 12, [a]) : r.krim(21, 95, [30, 40, 50, 60, 70, 80, 90]);
  const b = des(b10, 1);
  const S = des(a * b10, 1);
  return {
    pytannia: `Сторони прямокутника — ${sm(a)} і ${b} см. Знайди його площу.`,
    malunok: priamokutnyk(a, b10 / 10, [sm(a), `${b} см`]),
    vidpovid: S,
    odynytsi: 'см²',
    pidkazka: 'Площа прямокутника — добуток його сусідніх сторін.',
    rozviazok: `S = ${a} · ${b} = ${S} см².`,
  };
}

function storona(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 4, 18);
  return {
    pytannia: `Площа прямокутника — ${a * b} см², одна з його сторін — ${sm(a)}. Знайди сусідню сторону.`,
    malunok: priamokutnyk(Math.max(a, b), Math.min(a, b), a > b ? [sm(a), '?'] : ['?', sm(a)]),
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: 'Площа — добуток двох сторін. Відомі добуток і один множник.',
    rozviazok: `${a * b} : ${a} = ${b} см. Перевірка: ${a} · ${b} = ${a * b} ✓`,
  };
}

function kvadrat(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(3, 20);
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: `Сторона квадрата — ${sm(a)}. Знайди його площу.`,
      vidpovid: a * a,
      odynytsi: 'см²',
      pidkazka: 'Квадрат — це прямокутник з рівними сторонами.',
      rozviazok: `S = ${a} · ${a} = ${a * a} см².`,
    };
  if (typ === 1)
    return {
      pytannia: `Площа квадрата — ${a * a} см². Знайди його сторону.`,
      malunok: priamokutnyk(6, 6, ['?', undefined], { kvadrat: true }),
      vidpovid: a,
      odynytsi: 'см',
      pidkazka: 'Яке число, помножене саме на себе, дає цю площу?',
      rozviazok: `${a} · ${a} = ${a * a}, тож сторона — √${a * a} = ${a} см.`,
    };
  return {
    pytannia: `Периметр квадрата — ${sm(4 * a)}. Знайди його площу.`,
    vidpovid: a * a,
    odynytsi: 'см²',
    pidkazka: 'Спершу знайди сторону: периметр — це чотири рівні сторони.',
    rozviazok: `Сторона: ${4 * a} : 4 = ${a} см. Площа: ${a} · ${a} = ${a * a} см².`,
  };
}

function zaPerymetrom(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 3, 16);
  const p = 2 * (a + b);
  return {
    pytannia: `Периметр прямокутника — ${sm(p)}, одна з його сторін — ${sm(a)}. Знайди площу.`,
    vidpovid: a * b,
    odynytsi: 'см²',
    pidkazka: 'Півпериметр — це сума двох сусідніх сторін. Знайди другу сторону.',
    rozviazok: `Сума сусідніх сторін: ${p} : 2 = ${a + b} см. Друга сторона: ${a + b} − ${a} = ${b} см. Площа: ${a} · ${b} = ${a * b} см².`,
  };
}

/** Фігура з клітинок: літера Г, літера П, прямокутник зі зрізаним кутом. */
function naSitsi(r: Vypadok): TrenZavdannia {
  const typ = r.chyslo(0, 2);
  let t: P[];
  let S: number;
  let roz: string;
  let pid: string;
  if (typ === 0) {
    const [a, b] = [r.chyslo(5, 9), r.chyslo(4, 6)];
    const [c, d] = [r.chyslo(1, a - 2), r.chyslo(1, b - 2)];
    t = [[0, 0], [a, 0], [a, b - d], [a - c, b - d], [a - c, b], [0, b]];
    S = a * b - c * d;
    roz = `Розріж на два прямокутники: ${a} · ${b - d} = ${a * (b - d)} і ${a - c} · ${d} = ${(a - c) * d}. Разом: ${a * (b - d)} + ${(a - c) * d} = ${klityn(S)}, тобто ${S} см².`;
    pid = 'Розріж фігуру на два прямокутники й додай їхні площі.';
  } else if (typ === 1) {
    const [w, sered, b] = [r.chyslo(1, 2), r.chyslo(2, 4), r.chyslo(4, 6)];
    const h = r.chyslo(1, b - 2);
    const a = 2 * w + sered;
    t = [[0, 0], [w, 0], [w, b - h], [a - w, b - h], [a - w, 0], [a, 0], [a, b], [0, b]];
    S = a * b - sered * (b - h);
    roz = `Увесь прямокутник: ${a} · ${b} = ${a * b}. Виріз: ${sered} · ${b - h} = ${sered * (b - h)}. Різниця: ${a * b} − ${sered * (b - h)} = ${klityn(S)}, тобто ${S} см².`;
    pid = 'Добудуй фігуру до прямокутника й відніми виріз.';
  } else {
    const b = r.vybir([2, 4]);
    const a = r.chyslo(b + 2, 9);
    t = [[0, 0], [a, 0], [a - b, b], [0, b]];
    S = a * b - (b * b) / 2;
    roz = `Прямокутник: ${a - b} · ${b} = ${klityn((a - b) * b)}. Трикутник — половина квадрата: ${b} · ${b} : 2 = ${(b * b) / 2}. Разом: ${(a - b) * b} + ${(b * b) / 2} = ${klityn(S)}, тобто ${S} см².`;
    pid = 'Трикутник справа — половина квадрата: його половинки клітинок складаються в цілі.';
  }
  const dzerkalo = r.shans();
  const [sh, v] = [Math.max(...t.map((p) => p[0])), Math.max(...t.map((p) => p[1]))];
  if (dzerkalo) t = t.map(([x, y]) => [sh - x, y]);
  return {
    pytannia: 'Сторона клітинки — 1 см. Знайди площу фігури.',
    malunok: naKlityntsi(sh + 2, v + 2, [{ t: t.map(([x, y]): P => [x + 1, y + 1]), k: r.chyslo(1, 3) }], 'Фігура на сітці з клітинок', { klitynka: 24 }),
    vidpovid: S,
    odynytsi: 'см²',
    pidkazka: pid,
    rozviazok: roz,
  };
}

// ——— Рівень 2 ———

/** [більша одиниця, менша, у скільки разів, чому]. */
const ODYNYTSI: [string, string, number, string][] = [
  ['м²', 'дм²', 100, '1 м = 10 дм, тож 1 м² = 10 · 10 = 100 дм²'],
  ['дм²', 'см²', 100, '1 дм = 10 см, тож 1 дм² = 10 · 10 = 100 см²'],
  ['см²', 'мм²', 100, '1 см = 10 мм, тож 1 см² = 10 · 10 = 100 мм²'],
  ['м²', 'см²', 10000, '1 м = 100 см, тож 1 м² = 100 · 100 = 10 000 см²'],
  ['га', 'м²', 10000, '1 га — квадрат зі стороною 100 м, тож 1 га = 100 · 100 = 10 000 м²'],
  ['км²', 'га', 100, '1 км = 1000 м, а сторона гектара — 100 м, тож 1 км² = 10 · 10 = 100 га'],
];
function odynytsi(r: Vypadok): TrenZavdannia {
  const [velyka, mala, u, chomu] = r.vybir(ODYNYTSI);
  const doMenshoi = r.shans();
  if (doMenshoi) {
    const k = r.chyslo(2, 25);
    return {
      pytannia: `Скільки ${mala} ${k === 11 ? 'в' : 'у'} ${k} ${velyka}?`,
      vidpovid: ch(k * u),
      odynytsi: mala,
      pidkazka: 'Одиниці площі — квадрати. Порахуй, скільки малих квадратів уміститься у великому.',
      rozviazok: `${chomu}. ${k} · ${ch(u)} = ${ch(k * u)} ${mala}.`,
    };
  }
  const k10 = r.shans() ? 10 * r.chyslo(2, 30) : r.krim(11, 95, [20, 30, 40, 50, 60, 70, 80, 90]);
  const cile = (k10 * u) / 10;
  return {
    pytannia: `Вирази ${ch(cile)} ${mala} у ${velyka}.`,
    vidpovid: des(k10, 1),
    odynytsi: velyka,
    pidkazka: 'Більших одиниць буде менше. У скільки разів одна одиниця більша за другу? Не в 10!',
    rozviazok: `${chomu}. ${ch(cile)} : ${ch(u)} = ${des(k10, 1)} ${velyka}.`,
  };
}

/** Сотка (ар) — одиниця, якою міряють городи. */
function sotky(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 40);
  if (r.shans())
    return {
      pytannia: `Площа городу — ${skilky(n, 'сотка', 'сотки', 'соток')} (сотка — це ар). Скільки це квадратних метрів?`,
      vidpovid: ch(100 * n),
      odynytsi: 'м²',
      pidkazka: 'Сотка — це квадрат зі стороною 10 м.',
      rozviazok: `1 сотка = 10 · 10 = 100 м². ${n} · 100 = ${ch(100 * n)} м².`,
    };
  const [a, b] = [10 * r.chyslo(2, 6), 5 * r.chyslo(4, 12)];
  return {
    pytannia: `Город має форму прямокутника ${a} м на ${b} м. Скільки це соток? (Сотка, або ар, — це 100 м².)`,
    vidpovid: des(a * b, 2),
    pidkazka: 'Спершу знайди площу у квадратних метрах.',
    rozviazok: `S = ${a} · ${b} = ${ch(a * b)} м². ${ch(a * b)} : 100 = ${Number.isInteger((a * b) / 100) ? skilky((a * b) / 100, 'сотка', 'сотки', 'соток') : `${des(a * b, 2)} сотки`}.`,
  };
}

function rizniOdynytsi(r: Vypadok): TrenZavdannia {
  const [a, b] = [r.chyslo(2, 9), 5 * r.chyslo(3, 17)];
  const typ = r.shans();
  if (typ && b !== 10 * a)
    return {
      pytannia: `Сторони прямокутника — ${a} дм і ${b} см. Знайди його площу у см².`,
      vidpovid: ch(10 * a * b),
      odynytsi: 'см²',
      pidkazka: 'Спершу вирази обидві сторони в сантиметрах.',
      rozviazok: `${a} дм = ${10 * a} см. S = ${10 * a} · ${b} = ${ch(10 * a * b)} см².`,
    };
  const [m, w] = [r.chyslo(2, 5), 5 * r.chyslo(9, 18)];
  return {
    pytannia: `Стільниця завдовжки ${m} м і завширшки ${w} см. Знайди її площу у м².`,
    vidpovid: des(m * w, 2),
    odynytsi: 'м²',
    pidkazka: 'Спершу вирази ширину в метрах: 1 см = 0,01 м.',
    rozviazok: `${w} см = ${des(w, 2)} м. S = ${m} · ${des(w, 2)} = ${des(m * w, 2)} м².`,
  };
}

function zminaStorin(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 7);
  const typ = r.chyslo(0, 4);
  const fig = r.vybir(['прямокутника', 'квадрата']);
  const zbilsh = r.shans(0.65);
  if (typ === 0)
    return {
      pytannia: `Кожну сторону ${fig} ${zbilsh ? 'збільшили' : 'зменшили'} в ${k} ${raziv(k)}. У скільки разів ${zbilsh ? 'збільшилася' : 'зменшилася'} площа?`,
      vidpovid: k * k,
      pidkazka: 'Змінилися обидва множники в добутку a · b, а не один.',
      rozviazok: `Площа — добуток двох сторін, і кожна змінилася в ${k} ${raziv(k)}: ${k} · ${k} = ${k * k}.`,
    };
  if (typ === 1) {
    const [m, n] = r.rizni(2, 2, 7);
    return {
      pytannia: `Одну сторону прямокутника збільшили в ${m} ${raziv(m)}, а сусідню — в ${n} ${raziv(n)}. У скільки разів збільшилася площа?`,
      vidpovid: m * n,
      pidkazka: 'Нова площа — (a · перше число) · (b · друге число). Згрупуй множники.',
      rozviazok: `Множники перемножуються: ${m} · ${n} = ${m * n}.`,
    };
  }
  if (typ === 2)
    return {
      pytannia: `Площа квадрата збільшилася в ${k * k} ${raziv(k * k)}. У скільки разів збільшилася його сторона?`,
      vidpovid: k,
      pidkazka: 'Сторона входить у площу двічі: a · a.',
      rozviazok: `${k} · ${k} = ${k * k}, тож сторона збільшилася в √${k * k} = ${k} ${raziv(k)}.`,
    };
  if (typ === 3) {
    const n = r.chyslo(2, 4);
    const m = n * r.chyslo(2, 4);
    return {
      pytannia: `Довжину прямокутника збільшили в ${m} ${raziv(m)}, а ширину зменшили в ${n} ${raziv(n)}. У скільки разів збільшилася площа?`,
      vidpovid: m / n,
      pidkazka: 'Одна зміна множить площу, друга — ділить.',
      rozviazok: `${m} : ${n} = ${m / n}.`,
    };
  }
  const S = r.chyslo(5, 20);
  const q = r.chyslo(2, 4);
  return {
    pytannia: `Площа ${fig} — ${S} см². Кожну його сторону збільшили в ${q} ${raziv(q)}. Знайди нову площу.`,
    vidpovid: S * q * q,
    odynytsi: 'см²',
    pidkazka: `Збільшилися обидві сторони, тож площа зросла не в ${q} ${raziv(q)}, а більше.`,
    rozviazok: `Площа збільшилася в ${q} · ${q} = ${q * q} ${raziv(q * q)}: ${S} · ${q * q} = ${S * q * q} см².`,
  };
}

/** [сторони прямокутника, сторона рівновеликого квадрата]. */
const ZKVADRATOM: [number, number, number][] = [
  [2, 8, 4], [4, 9, 6], [3, 12, 6], [2, 18, 6], [4, 16, 8], [5, 20, 10], [3, 27, 9], [8, 18, 12], [9, 16, 12], [4, 25, 10],
  [6, 24, 12], [5, 45, 15], [9, 25, 15], [7, 28, 14], [2, 32, 8], [12, 27, 18], [8, 32, 16], [4, 36, 12], [16, 25, 20],
];
function rivnovelyki(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const [a, b, k] = r.vybir(ZKVADRATOM);
    return {
      pytannia: `Прямокутник зі сторонами ${sm(a)} і ${sm(b)} рівновеликий квадрату. Знайди сторону квадрата.`,
      vidpovid: k,
      odynytsi: 'см',
      pidkazka: 'Рівновеликі — отже, мають рівні площі. Знайди площу прямокутника.',
      rozviazok: `Площа прямокутника: ${a} · ${b} = ${a * b} см². Така сама площа квадрата, тож його сторона √${a * b} = ${k} см. Перевірка: ${k} · ${k} = ${k * k} ✓`,
    };
  }
  for (;;) {
    const [a, b, c] = r.rizni(3, 3, 16);
    if ((a * b) % c || (a * b) / c > 30 || (a * b) / c < 2 || (a * b) / c === c) continue;
    return {
      pytannia: `Два прямокутники рівновеликі. Сторони першого — ${sm(a)} і ${sm(b)}, одна зі сторін другого — ${sm(c)}. Знайди другу його сторону.`,
      vidpovid: (a * b) / c,
      odynytsi: 'см',
      pidkazka: 'У рівновеликих фігур рівні площі, а не сторони.',
      rozviazok: `Площа першого: ${a} · ${b} = ${a * b} см². У другого така сама: ${a * b} : ${c} = ${(a * b) / c} см.`,
    };
  }
}

/** Чи рівновеликі два прямокутники: пастка — рівні периметри. */
function chyRivnovelyki(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  for (;;) {
    const [a, b] = [r.chyslo(2, 9), r.chyslo(6, 20)];
    const c = r.krim(2, 14, [a, b]);
    const d = tak ? (a * b) / c : a + b - c;
    if (!Number.isInteger(d) || d < 2 || d > 30 || d === a || d === b || c === d || a === b) continue;
    if (!tak && a * b === c * d) continue;
    return {
      pytannia: `Сторони одного прямокутника — ${sm(a)} і ${sm(b)}, другого — ${sm(c)} і ${sm(d)}. Чи рівновеликі вони?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: TN,
      pidkazka: 'Рівновеликі — з рівними площами. Рівні периметри ще нічого не означають.',
      rozviazok: `Площі: ${a} · ${b} = ${a * b} см² і ${c} · ${d} = ${c * d} см². ${tak ? 'Однакові — так.' : `Різні — ні, хоч периметри однакові (${2 * (a + b)} см).`}`,
    };
  }
}

const TVERDZHENNIA: [string, boolean, string][] = [
  ['Рівні многокутники мають рівні площі.', true, 'Рівні фігури можна накласти одну на одну, тож місця вони займають однаково — так.'],
  ['Якщо площі двох многокутників рівні, то й самі многокутники рівні.', false, 'Прямокутники 3 см на 4 см і 2 см на 6 см мають площу 12 см², але форми різні — ні.'],
  ['Якщо периметри двох прямокутників рівні, то й площі рівні.', false, 'Прямокутник 1 см на 5 см і квадрат 3 см на 3 см мають периметр 12 см, а площі 5 см² і 9 см² — ні.'],
  ['Якщо площі двох прямокутників рівні, то й периметри рівні.', false, 'Прямокутники 2 см на 6 см і 3 см на 4 см мають площу 12 см², а периметри 16 см і 14 см — ні.'],
  ['Якщо площі двох квадратів рівні, то й самі квадрати рівні.', true, 'Сторона квадрата — корінь з площі. Рівні площі — рівні сторони — так.'],
  ['Діагональ ділить прямокутник на два рівновеликі трикутники.', true, 'Ці трикутники рівні за двома катетами, а в рівних фігур рівні площі — так.'],
  ['Якщо прямокутник розрізати й скласти з усіх частин іншу фігуру без накладань, площа не зміниться.', true, 'Площа фігури — сума площ її частин, а частини ті самі — так.'],
  ['Якщо сторону квадрата збільшити вдвічі, його площа теж збільшиться вдвічі.', false, 'Збільшуються обидва множники: 2 · 2 = 4, площа збільшиться вчетверо — ні.'],
  ['В одному квадратному метрі 100 квадратних дециметрів.', true, '1 м = 10 дм, тож 1 м² = 10 · 10 = 100 дм² — так.'],
  ['В одному квадратному метрі 100 квадратних сантиметрів.', false, '1 м = 100 см, тож 1 м² = 100 · 100 = 10 000 см² — ні.'],
  ['Площа многокутника може дорівнювати нулю.', false, 'Площа многокутника — завжди додатна величина — ні.'],
  ['Рівновеликі прямокутники, у яких рівна одна сторона, рівні між собою.', true, 'Друга сторона — площа, поділена на першу, тож вона теж однакова — так.'],
];
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [t, tak, chomu] = r.vybir(TVERDZHENNIA);
  return {
    pytannia: `Чи правильне твердження?\n«${t}»`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Спробуй на прикладі: візьми прямокутники з маленькими сторонами й порахуй.',
    rozviazok: chomu,
  };
}

// ——— Рівень 3 ———

function skladena(r: Vypadok): TrenZavdannia {
  const [a, b] = [r.chyslo(7, 12), r.chyslo(6, 10)];
  const [c, d] = [r.chyslo(2, a - 3), r.chyslo(2, b - 3)];
  const S = a * b - c * d;
  return {
    pytannia: 'Кімната має форму літери Г, усі кути прямі. Знайди площу підлоги.',
    malunok: kutova(a, b, c, d, { pidpysy: { AF: `${a} м`, AB: `${b} м`, BC: `${a - c} м`, EF: `${b - d} м` } }),
    vidpovid: S,
    odynytsi: 'м²',
    pidkazka: 'Розріж кімнату на два прямокутники. Яких розмірів бракує? Знайди їх відніманням.',
    rozviazok: `Нижній прямокутник: ${a} · ${b - d} = ${a * (b - d)} м². Верхній: висота ${b} − ${b - d} = ${d} м, площа ${a - c} · ${d} = ${(a - c) * d} м². Разом: ${a * (b - d)} + ${(a - c) * d} = ${S} м².`,
  };
}

function dorizhka(r: Vypadok): TrenZavdannia {
  const [a, b, w] = [r.chyslo(8, 20), r.chyslo(5, 12), r.vybir([1, 1, 2])];
  const [A, B] = [a + 2 * w, b + 2 * w];
  return {
    pytannia: `Навколо прямокутної клумби ${a} м на ${b} м — доріжка завширшки ${w} м. Знайди площу доріжки.`,
    malunok: fihura({
      tochky: { A: [0, 0], B: [0, B], C: [A, B], D: [A, 0], K: [w, w], L: [w, w + b], M: [w + a, w + b], N: [w + a, w] },
      kontury: [{ v: 'ABCD', k: 2 }, { v: 'KLMN', k: 3 }],
      bukvy: '',
      nadpysy: [{ p: [A / 2, B / 2], t: `${a} м × ${b} м`, k: 3 }],
      opys: `Прямокутна клумба ${a} м на ${b} м, навколо неї доріжка однакової ширини`,
      shyryna: 230,
      vysota: 150,
    }),
    vidpovid: A * B - a * b,
    odynytsi: 'м²',
    pidkazka: 'Доріжка — це великий прямокутник без клумби. На скільки більша кожна його сторона? Доріжка є з обох боків.',
    rozviazok: `Великий прямокутник: ${a} + ${2 * w} = ${A} м і ${b} + ${2 * w} = ${B} м, його площа ${A} · ${B} = ${A * B} м². Клумба: ${a} · ${b} = ${a * b} м². Доріжка: ${A * B} − ${a * b} = ${A * B - a * b} м².`,
  };
}

/** Плитка: [сторони в см, скільки таких в 1 м²]. */
const PLYTKA: [number, number, number][] = [[20, 20, 25], [50, 50, 4], [10, 20, 50], [25, 40, 10], [20, 25, 20], [20, 50, 10], [25, 25, 16]];
function plytka(r: Vypadok): TrenZavdannia {
  const [a, b] = [r.chyslo(2, 6), r.chyslo(2, 5)];
  const [c, d, k] = r.vybir(PLYTKA);
  // Плитки мають лягати рядами, без різання.
  const riadamy = (x: number, y: number) => (100 * a) % x === 0 && (100 * b) % y === 0;
  if (!riadamy(c, d) && !riadamy(d, c)) return plytka(r);
  return {
    pytannia: `Підлогу ${a} м на ${b} м викладають плиткою ${c} см на ${d} см. Скільки плиток потрібно?`,
    vidpovid: ch(a * b * k),
    pidkazka: 'Вирази обидві площі в однакових одиницях і поділи.',
    rozviazok: `Підлога: ${a} · ${b} = ${a * b} м² = ${ch(a * b * 10000)} см². Плитка: ${c} · ${d} = ${ch(c * d)} см². Плиток: ${ch(a * b * 10000)} : ${ch(c * d)} = ${ch(a * b * k)}.`,
  };
}

function pole(r: Vypadok): TrenZavdannia {
  const [a, b] = [r.chyslo(3, 12), r.chyslo(2, 6)];
  const ha = a * b;
  if (r.shans())
    return {
      pytannia: `Поле має форму прямокутника ${ch(100 * a)} м на ${ch(100 * b)} м. Скільки це гектарів?`,
      vidpovid: ha,
      odynytsi: 'га',
      pidkazka: 'Гектар — це квадрат зі стороною 100 м, тобто 10 000 м².',
      rozviazok: `S = ${ch(100 * a)} · ${ch(100 * b)} = ${ch(ha * 10000)} м². ${ch(ha * 10000)} : 10 000 = ${ha} га.`,
    };
  const t = r.chyslo(3, 7);
  return {
    pytannia: `Поле має форму прямокутника ${ch(100 * a)} м на ${ch(100 * b)} м. З кожного гектара зібрали ${t} т пшениці. Скільки тонн зібрали з усього поля?`,
    vidpovid: ha * t,
    odynytsi: 'т',
    pidkazka: 'Спершу знайди площу в гектарах: 1 га = 10 000 м².',
    rozviazok: `S = ${ch(100 * a)} · ${ch(100 * b)} = ${ch(ha * 10000)} м² = ${ha} га. Зібрали: ${t} · ${ha} = ${ha * t} т.`,
  };
}

function riznytsia(r: Vypadok): TrenZavdannia {
  const [x, d] = [r.chyslo(3, 14), r.chyslo(1, 9)];
  const S = x * (x + d);
  return {
    pytannia: `Одна сторона прямокутника на ${sm(d)} більша за сусідню, а площа — ${S} см². Знайди меншу сторону.`,
    vidpovid: x,
    odynytsi: 'см',
    pidkazka: `Познач меншу сторону через x, тоді більша — x + ${d}. Склади рівняння.`,
    rozviazok: `x(x + ${d}) = ${S}. Множники відрізняються на ${d}: ${x} · ${x + d} = ${S}, тож менша сторона ${x} см (від'ємний корінь −${x + d} не підходить).`,
  };
}

function vidnoshennia(r: Vypadok): TrenZavdannia {
  const [m, n] = r.vybir([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4], [4, 5]]);
  const k = r.chyslo(2, 9);
  const S = m * n * k * k;
  const per = r.shans();
  return {
    pytannia: `Сторони прямокутника відносяться як ${m} : ${n}, а його площа — ${S} см². Знайди ${per ? 'периметр прямокутника' : 'більшу сторону'}.`,
    vidpovid: per ? 2 * k * (m + n) : n * k,
    odynytsi: 'см',
    pidkazka: `Познач сторони через ${m === 1 ? 'x' : `${m}x`} і ${n}x. Площа — їхній добуток, тож у ньому буде x².`,
    rozviazok: `${m === 1 ? 'x' : `${m}x`} · ${n}x = ${S}, ${m * n}x² = ${S}, x² = ${k * k}, x = ${k}. Сторони: ${m === 1 ? `${k} см` : `${m} · ${k} = ${m * k} см`} і ${n} · ${k} = ${n * k} см.${per ? ` Периметр: 2 · (${m * k} + ${n * k}) = ${2 * k * (m + n)} см.` : ''}`,
  };
}

const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [10, 24, 26], [15, 20, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
function diahonal(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.vybir(TRIIKY);
  const [vidoma, inshi] = r.shans() ? [a, b] : [b, a];
  const [sh, v] = [Math.max(a, b), Math.max(Math.min(a, b), Math.max(a, b) * 0.4)];
  return {
    pytannia: `Діагональ прямокутника — ${sm(c)}, а одна з його сторін — ${sm(vidoma)}. Знайди площу прямокутника.`,
    malunok: priamokutnyk(sh, v, vidoma === sh ? [sm(vidoma), undefined] : [undefined, sm(vidoma)], { diahonal: sm(c) }),
    vidpovid: a * b,
    odynytsi: 'см²',
    pidkazka: 'Діагональ і дві сусідні сторони утворюють прямокутний трикутник. Знайди другу сторону за теоремою Піфагора.',
    rozviazok: `Друга сторона: √(${c}² − ${vidoma}²) = √(${c * c} − ${vidoma * vidoma}) = √${inshi * inshi} = ${inshi} см. Площа: ${vidoma} · ${inshi} = ${a * b} см².`,
  };
}

function bisektrysa(r: Vypadok): TrenZavdannia {
  const [m, n] = [r.chyslo(3, 9), r.chyslo(3, 9)];
  return {
    pytannia: `Бісектриса кута A прямокутника ABCD перетинає сторону BC у точці E, BE = ${sm(m)}, EC = ${sm(n)}. Знайди площу прямокутника.`,
    malunok: fihura({
      tochky: { A: [0, 0], B: [0, m], C: [m + n, m], D: [m + n, 0], E: [m, m] },
      kontury: [{ v: 'ABCD' }],
      linii: [{ v: 'AE', k: 2 }],
      priami: ['BAC', 'DAC'],
      pidpysy: { BE: sm(m), EC: sm(n) },
      opys: 'Прямокутник ABCD, бісектриса кута A перетинає сторону BC у точці E',
      shyryna: 220,
      vysota: 130,
    }),
    vidpovid: m * (m + n),
    odynytsi: 'см²',
    pidkazka: 'Бісектриса ділить прямий кут на два по 45°. Який тоді трикутник ABE?',
    rozviazok: `У трикутнику ABE кут B прямий, а кут A дорівнює 45°, тож він рівнобедрений: AB = BE = ${m} см. BC: ${m} + ${n} = ${m + n} см. Площа: ${m} · ${m + n} = ${m * (m + n)} см².`,
  };
}

function kvadratBilshyi(r: Vypadok): TrenZavdannia {
  const [x, d] = [r.chyslo(3, 15), r.chyslo(1, 5)];
  const pryrist = 2 * d * x + d * d;
  return {
    pytannia: `Сторону квадрата збільшили на ${sm(d)}, і його площа збільшилася на ${pryrist} см². Знайди, якою була сторона.`,
    vidpovid: x,
    odynytsi: 'см',
    pidkazka: `Познач сторону через x: нова площа (x + ${d})², стара x². Скористайся формулою квадрата суми.`,
    rozviazok: `(x + ${d})² − x² = ${pryrist}, тобто ${2 * d}x + ${d * d} = ${pryrist}, ${2 * d}x = ${pryrist - d * d}, x = ${x} см. Перевірка: ${x + d}² − ${x}² = ${(x + d) ** 2} − ${x * x} = ${pryrist} ✓`,
  };
}

export default {
  rivni: ['площа, сторона, клітинки', 'одиниці, рівновеликі фігури, зміна сторін', 'складені фігури, рівняння, задачі з життя'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([ploshcha, ploshcha, storona, kvadrat, zaPerymetrom, naSitsi, naSitsi])(r);
    if (riven === 2) return r.vybir([odynytsi, sotky, rizniOdynytsi, zminaStorin, zminaStorin, rivnovelyki, rivnovelyki, chyRivnovelyki, tverdzhennia, tverdzhennia])(r);
    return r.vybir([skladena, skladena, dorizhka, plytka, pole, riznytsia, vidnoshennia, diahonal, bisektrysa, kvadratBilshyi])(r);
  },
} satisfies Henerator;
