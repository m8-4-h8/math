// Числові нерівності (Істер, алгебра 9, § 1): порівняння чисел через різницю a − b (звичайні й десяткові дроби,
// від'ємні числа, a − b = k, x + k = y), доведення нерівності спрощенням різниці частин, «чи правильна за будь-якого x»
// (квадрат не від'ємний, −x не завжди від'ємне), виділення квадрата, знак виразу, задачі «хто купив більше».
import { ch, des, dviOsoby, nsd, nsk, rid, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { dobutok, suma, tex, type Mnohochlen } from '../alhebra.ts';

const ZNAKY = ['<', '=', '>'];
const znak = (d: number) => (d > 0 ? '>' : d < 0 ? '<' : '=');
const tdr = (n: number, d: number) => `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
/** Дужка (v − k) для формули: k = 0 — просто v, k < 0 — (v + |k|). */
const muzh = (v: string, k: number) => (k === 0 ? v : k > 0 ? `(${v} - ${k})` : `(${v} + ${-k})`);
const kvadrat = (v: string, k: number) => `${muzh(v, k)}^2`;
const ZMINNI = ['a', 'b', 'x', 'm', 'p', 'c'];
/** Чи є у записі + або − поза дужками (тоді, віднімаючи, беремо його в дужки). */
function sumaZovni(s: string) {
  let hlybyna = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(' || s[i] === '{') hlybyna++;
    else if (s[i] === ')' || s[i] === '}') hlybyna--;
    else if (hlybyna === 0 && i > 0 && (s[i] === '+' || s[i] === '-')) return true;
  }
  return false;
}

// ——— Рівень 1 ———

// Два звичайні дроби з різними знаменниками: різниця через спільний знаменник.
function droby(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [b, d] = r.rizni(2, 3, 12);
    const a = r.chyslo(1, b - 1);
    const c = r.chyslo(1, d - 1);
    if (nsd(a, b) !== 1 || nsd(c, d) !== 1) continue;
    const s = nsk(b, d);
    if (s > 60) continue;
    const [p, q] = [a * (s / b), c * (s / d)];
    if (p === q || Math.abs(p - q) > 6) continue;
    const z = znak(p - q);
    return {
      pytannia: 'Порівняй числа за допомогою різниці.',
      vyraz: `$${tdr(a, b)}$ \\square $${tdr(c, d)}$`,
      vidpovid: z,
      varianty: ZNAKY,
      pidkazka: `Знайди різницю: зведи дроби до спільного знаменника ${s}.`,
      rozviazok: `$${tdr(a, b)} - ${tdr(c, d)} = ${tdr(p, s)} - ${tdr(q, s)} = ${tdr(p - q, s)} ${z === '>' ? '>' : '<'} 0$, тож $${tdr(a, b)} ${z} ${tdr(c, d)}$.`,
    };
  }
}

// Звичайний дріб і десятковий: дріб переводимо в десятковий.
function drobIDesiatkovyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = r.vybir([4, 5, 8, 20, 25, 40]);
    const n = r.chyslo(1, d - 1);
    if (nsd(n, d) !== 1) continue;
    const v = (n * 1000) / d; // у тисячних
    const w = r.shans(0.15) ? v : v + r.vybir([-100, -50, -20, -10, -5, 5, 10, 20, 50, 100]);
    if (w <= 0 || w >= 1000) continue;
    const drobZliva = r.shans();
    const [l, p] = drobZliva ? [v, w] : [w, v];
    const z = znak(l - p);
    const zapys = (x: number, drib: boolean) => (drib ? tdr(n, d) : tdes(x, 3));
    const L = zapys(l, drobZliva);
    const P = zapys(p, !drobZliva);
    const riznytsia = `${L} - ${P} = ${tdes(l, 3)} - ${tdes(p, 3)} = ${tdes(l - p, 3)}`;
    return {
      pytannia: 'Порівняй числа за допомогою різниці.',
      vyraz: `$${L}$ \\square $${P}$`,
      vidpovid: z,
      varianty: ZNAKY,
      pidkazka: `Запиши дріб десятковим: поділи ${n} на ${d}.`,
      rozviazok: `Дріб: $${tdr(n, d)} = ${n} : ${d} = ${tdes(v, 3)}$. Різниця: $${riznytsia}$${z === '=' ? ' — нуль, тож числа рівні' : ` — ${z === '>' ? 'додатна' : "від'ємна"}, тож $${L} ${z} ${P}$`}.`,
    };
  }
}

// Відома різниця a − b = k: знак різниці — це знак нерівності.
function zaRiznytseiu(r: Vypadok): TrenZavdannia {
  const [a, b] = r.vybir([['a', 'b'], ['m', 'n'], ['x', 'y'], ['p', 'q'], ['c', 'd']] as const);
  const k = r.vybir([r.chyslo(1, 40), -r.chyslo(1, 40), r.chyslo(1, 99) / 10, -r.chyslo(1, 99) / 10, 0]);
  const zapys = Number.isInteger(k) ? ch(k) : des(Math.round(k * 10), 1);
  const tzapys = zapys.replace('−', '-').replace(',', '{,}');
  const z = znak(k);
  return {
    pytannia: `Відомо, що $${a} - ${b} = ${tzapys}$. Порівняй $${a}$ і $${b}$.`,
    vyraz: `$${a}$ \\square $${b}$`,
    vidpovid: z,
    varianty: ZNAKY,
    pidkazka: "Яка різниця: додатна, від'ємна чи нуль?",
    rozviazok: `Різниця $${a} - ${b}$ ${k > 0 ? 'додатна' : k < 0 ? "від'ємна" : 'дорівнює нулю'}, тож $${a} ${z} ${b}$.`,
  };
}

// x + k = y, y − k = x…: яке число менше (більше)?
function rivnist(r: Vypadok): TrenZavdannia {
  const [x, y] = r.vybir([['x', 'y'], ['a', 'b'], ['m', 'n']] as const);
  const k = r.chyslo(2, 15);
  // Кожен запис і яке з чисел більше.
  const vydy = [
    { zapys: `${x} + ${k} = ${y}`, bilshe: y, rizn: `${x} - ${y} = ${x} - (${x} + ${k}) = -${k}` },
    { zapys: `${y} - ${k} = ${x}`, bilshe: y, rizn: `${x} - ${y} = (${y} - ${k}) - ${y} = -${k}` },
    { zapys: `${y} + ${k} = ${x}`, bilshe: x, rizn: `${x} - ${y} = (${y} + ${k}) - ${y} = ${k}` },
    { zapys: `${x} - ${k} = ${y}`, bilshe: x, rizn: `${x} - ${y} = ${x} - (${x} - ${k}) = ${k}` },
  ];
  const v = r.vybir(vydy);
  const pytatyBilshe = r.shans();
  const vidp = pytatyBilshe ? v.bilshe : v.bilshe === x ? y : x;
  return {
    pytannia: `Яке з чисел, $${x}$ чи $${y}$, ${pytatyBilshe ? 'більше' : 'менше'}, якщо $${v.zapys}$?`,
    vidpovid: vidp,
    varianty: [x, y],
    pidkazka: `Знайди різницю $${x} - ${y}$, підставивши одне число через інше.`,
    rozviazok: `$${v.rizn}$, тож ${v.bilshe === y ? `$${x} < ${y}$` : `$${x} > ${y}$`}. ${pytatyBilshe ? 'Більше' : 'Менше'} — $${vidp}$.`,
  };
}

// ——— Рівень 2 ———

// Від'ємні десяткові дроби: −1,2 і −1,25. Пастка — «більше цифр — більше число».
function vidiemni(r: Vypadok): TrenZavdannia {
  const tsili = r.chyslo(0, 9);
  const des1 = r.chyslo(2, 9);
  const h = r.chyslo(1, 9);
  const A = -(100 * tsili + 10 * des1);
  const B = r.shans() ? -(100 * tsili + 10 * des1 + h) : -(100 * tsili + 10 * (des1 - 1) + h);
  const [l, p] = r.shans() ? [A, B] : [B, A];
  const z = znak(l - p);
  const vd = (x: number) => `(${tdes(x, 2)})`;
  return {
    pytannia: 'Порівняй числа за допомогою різниці.',
    vyraz: `$${tdes(l, 2)}$ \\square $${tdes(p, 2)}$`,
    vidpovid: z,
    varianty: ZNAKY,
    pidkazka: 'Від лівого числа відніми праве. Мінус перед дужкою змінює знак числа в дужках.',
    rozviazok: `$${tdes(l, 2)} - ${vd(p)} = ${tdes(l, 2)} + ${tdes(-p, 2)} = ${tdes(l - p, 2)}$ — різниця ${l - p > 0 ? 'додатна' : "від'ємна"}, тож $${tdes(l, 2)} ${z} ${tdes(p, 2)}$.`,
  };
}

// Чи правильна нерівність за будь-якого x? Пастки: x² > 0, (x − k)² > 0, x > −x, kx > x.
function zavzhdy(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(1, 9);
  const c = r.chyslo(1, 9);
  const tak = [
    { n: `x^2 + ${c} > 0`, chomu: `$x^2 \\ge 0$, тож $x^2 + ${c} \\ge ${c} > 0$.` },
    { n: `${kvadrat('x', -k)} \\ge 0`, chomu: "Квадрат будь-якого числа не від'ємний." },
    { n: `-${kvadrat('x', k)} \\le 0`, chomu: `$${kvadrat('x', k)} \\ge 0$, а з мінусом попереду — не більше від нуля.` },
    { n: `${tex([k * k + c, -2 * k, 1])} > 0`, chomu: `$${tex([k * k + c, -2 * k, 1])} = ${kvadrat('x', k)} + ${c} \\ge ${c} > 0$.` },
    { n: `x^2 + ${k * k} \\ge ${2 * k}x`, chomu: `Різниця частин $x^2 - ${2 * k}x + ${k * k} = ${kvadrat('x', k)} \\ge 0$.` },
    { n: `x + ${k} > x`, chomu: `Різниця частин $(x + ${k}) - x = ${k} > 0$.` },
  ];
  const ni = [
    { n: 'x^2 > 0', chomu: 'При $x = 0$: $0 > 0$ — неправильно. Правильно $x^2 \\ge 0$.' },
    { n: `${kvadrat('x', k)} > 0`, chomu: `При $x = ${k}$: $(${k} - ${k})^2 = 0$, а $0 > 0$ — неправильно.` },
    { n: `${kvadrat('x', -k)} > 0`, chomu: `При $x = -${k}$: $(-${k} + ${k})^2 = 0$, а $0 > 0$ — неправильно.` },
    { n: 'x > -x', chomu: 'При $x = -2$: $-2 > 2$ — неправильно. Число $-x$ буває додатним.' },
    { n: `${k + 1}x > x`, chomu: `При $x = -1$: $${-(k + 1)} > -1$ — неправильно. Множник більший, але число від'ємне.` },
    { n: `${tex([k * k, 2 * k, 1])} > 0`, chomu: `$${tex([k * k, 2 * k, 1])} = ${kvadrat('x', -k)}$, при $x = -${k}$ це $0$, а $0 > 0$ — неправильно.` },
    { n: `x^2 + ${k * k} > ${2 * k}x`, chomu: `Різниця частин $${kvadrat('x', k)}$ при $x = ${k}$ дорівнює $0$, тож нерівність неправильна.` },
  ];
  const pravylna = r.shans();
  const v = r.vybir(pravylna ? tak : ni);
  return {
    pytannia: `Чи правильна нерівність $${v.n}$ за будь-якого значення $x$?`,
    vidpovid: pravylna ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: "Пошукай число, за якого нерівність неправильна. Спробуй x = 0, від'ємне x або значення, за якого дужка дорівнює нулю.",
    rozviazok: `${pravylna ? 'Так' : 'Ні'}. ${v.chomu}`,
  };
}

// Доведення: різниця лівої і правої частин — число.
interface Chastyna {
  t: string; // запис для формули
  p: Mnohochlen; // розкриті дужки
}
function riznytsiaStala(r: Vypadok): TrenZavdannia {
  const v = r.vybir(ZMINNI);
  const vyd = r.vybir(['kv', 'dk', 'lin', 'dobutok'] as const);
  let L: Chastyna;
  let P: Chastyna;
  let pidkazka: string;
  if (vyd === 'kv') {
    const m = r.chyslo(1, 9) * (r.shans(0.8) ? 1 : -1);
    const d = r.chyslo(1, 3);
    L = { t: kvadrat(v, m), p: [m * m, -2 * m, 1] };
    // Буква без дужки — першим множником: «a(a − 4)», а не «(a − 4)a».
    const [k1, k2] = m + d === 0 ? [m + d, m - d] : [m - d, m + d];
    P = { t: `${muzh(v, k1)}${muzh(v, k2)}`, p: dobutok([-k1, 1], [-k2, 1]) };
    pidkazka = 'Розкрий квадрат двочлена й перемнож дужки.';
  } else if (vyd === 'dk') {
    const m = r.chyslo(2, 12);
    L = { t: `(${v} + ${m})(${v} - ${m})`, p: [-m * m, 0, 1] };
    P = { t: `${v}^2`, p: [0, 0, 1] };
    pidkazka = `$(${v} + ${m})(${v} - ${m})$ — це різниця квадратів.`;
  } else if (vyd === 'lin') {
    const k = r.chyslo(2, 9);
    const c = r.krim(-9, 9, [0]);
    const e = r.krim(-9, 9, [0, Math.round(-c / k)]);
    if (c + k * e === 0) return riznytsiaStala(r);
    L = { t: tex([c, k], v), p: [c, k] };
    P = { t: `${k}${muzh(v, e)}`, p: [-k * e, k] };
    pidkazka = `Розкрий дужки: ${k} множимо на кожен доданок.`;
  } else {
    const k = r.krim(-9, 9, [0]);
    const c = r.krim(-12, 12, [0]);
    L = { t: `${v}${muzh(v, k)}`, p: [0, -k, 1] };
    P = { t: tex([c, -k, 1], v), p: [c, -k, 1] };
    pidkazka = `Розкрий дужки: $${v}${muzh(v, k)} = ${tex([0, -k, 1], v)}$.`;
  }
  if (r.shans()) [L, P] = [P, L];
  const riz = suma(L.p, P.p, -1);
  const d = riz[0];
  if (riz.slice(1).some((x) => x !== 0) || d === 0) throw new Error('різниця не стала');
  const z = znak(d);
  const vidnimaty = (c: Chastyna) => (sumaZovni(c.t) ? `(${c.t})` : c.t);
  const rozkryte = (p: Mnohochlen) => (p.filter((x) => x !== 0).length > 1 ? `(${tex(p, v)})` : tex(p, v));
  return {
    pytannia: `Доведи нерівність $${L.t} ${z} ${P.t}$. Спрости різницю лівої і правої частин.`,
    vyraz: `$${L.t} - ${vidnimaty(P)} =$`,
    vidpovid: ch(d),
    pidkazka,
    rozviazok: `$${L.t} - ${vidnimaty(P)} = ${tex(L.p, v)} - ${rozkryte(P.p)} = ${d}$. Різниця ${d > 0 ? 'додатна' : "від'ємна"} за будь-якого $${v}$, тож $${L.t} ${z} ${P.t}$.`,
  };
}

// ——— Рівень 3 ———

// Виділення квадрата: x² − 8x + 20 = (x − 4)² + □; з двома змінними — (x + 2)² + (y − 3)² + □.
function vydilytyKvadrat(r: Vypadok): TrenZavdannia {
  const q = r.chyslo(1, 15);
  if (r.shans(0.3)) {
    const m = r.krim(-6, 6, [0]);
    const n = r.krim(-6, 6, [0, m]);
    const vilnyi = m * m + n * n + q;
    const viraz = `x^2 ${-2 * m < 0 ? '-' : '+'} ${Math.abs(2 * m)}x + y^2 ${-2 * n < 0 ? '-' : '+'} ${Math.abs(2 * n)}y + ${vilnyi}`;
    return {
      pytannia: `Щоб довести, що $${viraz} > 0$, виділи квадрати двочленів. Заповни віконце.`,
      vyraz: `$${viraz} = ${kvadrat('x', m)} + ${kvadrat('y', n)} + \\square$`,
      vidpovid: q,
      pidkazka: `$${tex([m * m, -2 * m, 1])} = ${kvadrat('x', m)}$, а для $y$ додай і відніми $${n * n}$.`,
      rozviazok: `$${viraz} = (${tex([m * m, -2 * m, 1])}) + (${tex([n * n, -2 * n, 1], 'y')}) + ${q} = ${kvadrat('x', m)} + ${kvadrat('y', n)} + ${q}$. У віконці $${q}$. Квадрати не від'ємні, тож вираз не менший від $${q}$ і додатний.`,
    };
  }
  const v = r.vybir(['x', 'a', 'b', 'y']);
  const m = r.krim(-9, 9, [0]);
  const p: Mnohochlen = [m * m + q, -2 * m, 1];
  if (r.shans()) {
    return {
      pytannia: `Щоб довести, що $${tex(p, v)} > 0$, виділи квадрат двочлена. Заповни віконце.`,
      vyraz: `$${tex(p, v)} = ${kvadrat(v, m)} + \\square$`,
      vidpovid: q,
      pidkazka: `$${kvadrat(v, m)} = ${tex([m * m, -2 * m, 1], v)}$. Скільки лишилося від $${m * m + q}$?`,
      rozviazok: `$${tex(p, v)} = (${tex([m * m, -2 * m, 1], v)}) + ${q} = ${kvadrat(v, m)} + ${q}$. У віконці $${q}$. Квадрат не від'ємний, тож вираз не менший від $${q} > 0$.`,
    };
  }
  return {
    pytannia: `Яке найменше значення виразу $${tex(p, v)}$?`,
    vidpovid: q,
    pidkazka: `Виділи квадрат двочлена: половина від $${Math.abs(2 * m)}$ — це $${Math.abs(m)}$.`,
    rozviazok: `$${tex(p, v)} = ${kvadrat(v, m)} + ${q}$. Квадрат не менший від нуля і дорівнює нулю при $${v} = ${m}$. Найменше значення $${q}$.`,
  };
}

// Знак виразу за будь-якого x: завжди додатний, завжди від'ємний чи буває нулем.
const ZNAK_VYRAZU = ['завжди додатне', "завжди від'ємне", 'буває нулем'];
function zNulem(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(1, 9);
  const k = r.chyslo(1, 9);
  const klas = r.chyslo(0, 2);
  const vydy = [
    [
      { t: `x^2 + ${k}`, chomu: `$x^2 \\ge 0$, тож $x^2 + ${k} \\ge ${k} > 0$.` },
      { t: `${kvadrat('x', m)} + ${k}`, chomu: `Квадрат не від'ємний, тож вираз не менший від $${k}$.` },
      { t: `${kvadrat('x', m)} + ${kvadrat('x', -k)}`, chomu: `Обидва квадрати не від'ємні, а нулями одночасно бути не можуть: перший дорівнює нулю лише при $x = ${m}$, другий — при $x = -${k}$. Тож сума завжди додатна.` },
    ],
    [
      { t: `-x^2 - ${k}`, chomu: `$-x^2 \\le 0$, тож $-x^2 - ${k} \\le -${k} < 0$.` },
      { t: `-${kvadrat('x', m)} - ${k}`, chomu: `$-${kvadrat('x', m)} \\le 0$, тож вираз не більший від $-${k}$.` },
    ],
    [
      { t: kvadrat('x', m), chomu: `При $x = ${m}$ вираз дорівнює $0$, а при інших $x$ він додатний.` },
      { t: `-${kvadrat('x', -m)}`, chomu: `При $x = -${m}$ вираз дорівнює $0$, а при інших $x$ він від'ємний.` },
      { t: tex([m * m, -2 * m, 1]), chomu: `Це квадрат різниці $${kvadrat('x', m)}$: при $x = ${m}$ він дорівнює $0$.` },
    ],
  ];
  const v = r.vybir(vydy[klas]);
  return {
    pytannia: `Яке значення має вираз $${v.t}$ за будь-якого $x$?`,
    vidpovid: ZNAK_VYRAZU[klas],
    varianty: ZNAK_VYRAZU,
    pidkazka: "Квадрат не буває від'ємним. Чи може він дорівнювати нулю тут?",
    rozviazok: v.chomu,
  };
}

// Задача: половина грошей за однією ціною, половина — за іншою, проти всіх грошей за середньою ціною.
const TOVARY = [
  { mn: 'бейджики', rod: 'бейджиків', vid: 4, do_: 12 },
  { mn: 'олівці', rod: 'олівців', vid: 6, do_: 16 },
  { mn: 'зошити', rod: 'зошитів', vid: 14, do_: 30 },
  { mn: "м'ячі", rod: "м'ячів", vid: 120, do_: 300 },
];
function navpil(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = r.vybir(TOVARY);
    const krok = t.vid >= 100 ? 10 : 1;
    const [p1, p2] = r.rizni(2, t.vid / krok, t.do_ / krok).map((x) => x * krok).sort((a, b) => a - b);
    if ((p1 + p2) % 2 !== 0) continue;
    const ser = (p1 + p2) / 2;
    const L = nsk(nsk(2 * p1, 2 * p2), ser);
    const maks = t.vid >= 100 ? 12000 : 3000;
    if (L > maks) continue;
    const S = L * r.chyslo(1, Math.floor(maks / L));
    const h = S / 2;
    const [n1, n2, N2] = [h / p1, h / p2, S / ser];
    const N1 = n1 + n2;
    const navpilPersha = r.shans();
    const bilshe = r.shans();
    const [shkolaNavpil, shkolaSer] = navpilPersha ? ['Перша', 'Друга'] : ['Друга', 'Перша'];
    const vidp = bilshe === N1 > N2 ? shkolaNavpil.toLowerCase() : shkolaSer.toLowerCase();
    return {
      pytannia: `Дві школи витратили на ${t.mn} по ${ch(S)} грн. ${shkolaNavpil} школа за половину грошей купила ${t.mn} по ${p1} грн, а за другу половину — по ${p2} грн. ${shkolaSer} школа за всі гроші купила ${t.mn} по ${ser} грн. Яка школа купила ${bilshe ? 'більше' : 'менше'} ${t.rod}?`,
      vidpovid: vidp,
      varianty: ['перша', 'друга', 'однаково'],
      pidkazka: `Порахуй кількість у кожній школі: половина грошей — це ${ch(h)} грн.`,
      rozviazok: `${shkolaNavpil}: $${S} : 2 = ${h}$, $${h} : ${p1} = ${n1}$, $${h} : ${p2} = ${n2}$, разом $${n1} + ${n2} = ${N1}$. ${shkolaSer}: $${S} : ${ser} = ${N2}$. $${N1} > ${N2}$, тож ${bilshe ? 'більше' : 'менше'} купила ${vidp} школа.`,
    };
  }
}

// Задача: однакова кількість зошитів, усі за однією ціною проти третини за однією і решти за іншою.
function tretyna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [A, B] = dviOsoby(r);
    const N = r.vybir([6, 9, 12, 15, 18]);
    const [p1, p2] = r.rizni(2, 18, 40);
    const ser = (p1 + 2 * p2) / 3;
    const c = Math.round(ser) + r.vybir([-1, 0, 0, 1]);
    const T1 = N * c;
    const k = N / 3;
    const [u, w] = [k * p1, (N - k) * p2];
    const T2 = u + w;
    const menshe = r.shans();
    const vidp = T1 === T2 ? 'однаково' : (T1 < T2) === menshe ? A.imia : B.imia;
    if (T1 === T2 && r.shans(0.6)) continue;
    const porivn = T1 === T2 ? `$${T1} = ${T2}$, тож витратили однаково` : `$${T1} ${T1 < T2 ? '<' : '>'} ${T2}$, тож ${menshe ? 'менше' : 'більше'} ${rid(vidp === A.imia ? A : B, 'витратив', 'витратила')} ${vidp}`;
    return {
      pytannia: `${A.imia} і ${B.imia} купили по ${N} зошитів. ${A.imia} ${rid(A, 'купив усі', 'купила всі')} зошити по ${c} грн. ${B.imia} ${rid(B, 'купив', 'купила')} третину зошитів по ${p1} грн, а решту — по ${p2} грн. Хто витратив ${menshe ? 'менше' : 'більше'} грошей?`,
      vidpovid: vidp,
      varianty: [A.imia, B.imia, 'однаково'],
      pidkazka: `Третина від ${N} зошитів — це ${k}. Порахуй, скільки заплатив кожен.`,
      rozviazok: `${A.imia}: $${N} \\cdot ${c} = ${T1}$ грн. ${B.imia}: $${N} : 3 = ${k}$, $${k} \\cdot ${p1} = ${u}$, $${N} - ${k} = ${N - k}$, $${N - k} \\cdot ${p2} = ${w}$, разом $${u} + ${w} = ${T2}$ грн. ${porivn}.`,
    };
  }
}

export default {
  rivni: ['порівняння через різницю', 'з підступом', 'доведення і задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([droby, drobIDesiatkovyi, zaRiznytseiu, rivnist])(r);
    if (riven === 2) return r.vybir([vidiemni, zavzhdy, zavzhdy, riznytsiaStala])(r);
    return r.vybir([vydilytyKvadrat, zNulem, navpil, tretyna, riznytsiaStala])(r);
  },
} satisfies Henerator;
