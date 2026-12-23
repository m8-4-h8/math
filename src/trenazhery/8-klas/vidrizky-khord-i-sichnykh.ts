// Відрізки хорд, січних і дотичної: добутки частин двох хорд рівні, для січних — «зовнішня частина на всю січну»,
// для дотичної — її квадрат. Частина хорди, уся хорда, вибір рівності; хорда, поділена навпіл; дотична, хорда всередині
// січної; уламок тарілки й арка (радіус за хордою і висотою дуги), рівняння, точка на відомій відстані від центра.
import { des, nsd, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { type KhordyOpts, khordy, khordyZruchni, type SichniOpts, sichni, sichniZruchni, ulamok } from '../vidrizkyKola.ts';

const ABV = ['А', 'Б', 'В'];
type Pyat = [string, string, string, string, string];
/** Кінці першої і другої хорди (чи січної) та їхня спільна точка. */
const LITERY: Pyat[] = [
  ['A', 'B', 'C', 'D', 'M'],
  ['A', 'B', 'C', 'D', 'K'],
  ['P', 'Q', 'E', 'F', 'M'],
  ['K', 'L', 'P', 'T', 'M'],
];
const sm = (n: number) => `${n} см`;
const kv = (n: number) => n * n;
const korin = (n: number) => `$\\sqrt{${kv(n)}} = ${n}$`;

/** Хорди: a · b = c · d, усі частини різні за парами. */
function khordyChysla(r: Vypadok) {
  for (;;) {
    const [p, q, u, v] = [r.chyslo(1, 4), r.chyslo(1, 5), r.chyslo(1, 4), r.chyslo(1, 5)];
    const [a, b, c, d] = [p * q, u * v, p * u, q * v];
    if (Math.min(a, b, c, d) < 2 || Math.max(a, b, c, d) > 20 || new Set([a, b, c, d]).size < 4) continue;
    if (Math.max(a, b) > 4 * Math.min(a, b) || Math.max(c, d) > 4 * Math.min(c, d)) continue;
    return { a, b, c, d };
  }
}
/** Січні: зовнішня частина a й уся b, зовнішня c й уся d; a · b = c · d. */
function sichniChysla(r: Vypadok) {
  for (;;) {
    const [p, q, u, v] = [r.chyslo(1, 5), r.chyslo(1, 5), r.chyslo(2, 6), r.chyslo(2, 6)];
    const [a, b, c, d] = [p * q, u * v, p * u, q * v];
    const [x, y] = [a / b, c / d];
    if (a === c || a < 3 || c < 3 || b > 30 || d > 30 || x < 0.28 || x > 0.68 || y < 0.28 || y > 0.68) continue;
    return { a, b, c, d };
  }
}
/** Дотична: MA = p²t, MB = q²t, MC = pqt. */
function dotychnaChysla(r: Vypadok) {
  for (;;) {
    const [p, q] = r.rizni(2, 1, 6).sort((x, y) => x - y);
    const t = r.chyslo(1, 5);
    const [a, b, c] = [p * p * t, q * q * t, p * q * t];
    if (nsd(p, q) !== 1 || a < 2 || b > 36 || a / b < 0.24 || a / b > 0.7) continue;
    return { a, b, c };
  }
}
type Chysla = { a: number; b: number; c: number; d: number };
/** Хорди з такими числами й положенням, щоб усі підписи (їх будує `pid`) вмістилися біля своїх відрізків. */
function dviKhordy(r: Vypadok, litery: Pyat, pid: (x: Chysla) => KhordyOpts['pidpysy'], chysla: (r: Vypadok) => Chysla = khordyChysla) {
  for (;;) {
    const x = chysla(r);
    const o: KhordyOpts = { am: x.a, mb: x.b, cm: x.c, litery, kut: r.chyslo(62, 84), povorot: r.vybir([-25, -12, 0, 10, 22]), pidpysy: pid(x) };
    if (khordyZruchni(o)) return { ...x, malunok: khordy(o) };
  }
}
/** Те саме для двох січних. */
function dviSichni(r: Vypadok, litery: Pyat, pid: (x: Chysla) => SichniOpts['pidpysy']) {
  for (;;) {
    const x = sichniChysla(r);
    const o: SichniOpts = { ma: x.a, mb: x.b, mc: x.c, litery, dzerkalo: r.shans(), pidpysy: pid(x) };
    if (sichniZruchni(o)) return { ...x, malunok: sichni(o) };
  }
}
/** Те саме для дотичної й січної. */
function dotychnaISichna(r: Vypadok, litery: Pyat, pid: (x: { a: number; b: number; c: number }) => SichniOpts['pidpysy']) {
  for (;;) {
    const x = dotychnaChysla(r);
    const o: SichniOpts = { ma: x.a, mb: x.b, litery, dzerkalo: r.shans(), pidpysy: pid(x) };
    if (sichniZruchni(o)) return { ...x, malunok: sichni(o) };
  }
}

// ——— Рівень 1 ———

function chastynaKhordy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  // Яку з чотирьох частин шукаємо.
  const n = r.chyslo(0, 3);
  const pid = (i: number, x: number) => (i === n ? '?' : sm(x));
  const { a, b, c, d, malunok } = dviKhordy(r, l, (x) => ({ AM: pid(0, x.a), MB: pid(1, x.b), CM: pid(2, x.c), MD: pid(3, x.d) }));
  const nazvy = [A + M, M + B, C + M, M + D];
  const dovzhyny = [a, b, c, d];
  const [para, znai] = n < 2 ? [1 - n, [2, 3]] : [5 - n, [0, 1]];
  const dobutok = dovzhyny[znai[0]] * dovzhyny[znai[1]];
  return {
    pytannia: `Хорди ${A}${B} і ${C}${D} перетинаються в точці ${M}. ${[0, 1, 2, 3].filter((i) => i !== n).map((i) => `${nazvy[i]} = ${sm(dovzhyny[i])}`).join(', ')}. Знайди ${nazvy[n]}.`,
    malunok,
    vidpovid: dovzhyny[n],
    odynytsi: 'см',
    pidkazka: `Добуток частин однієї хорди дорівнює добутку частин другої: ${A}${M} · ${M}${B} = ${C}${M} · ${M}${D}.`,
    rozviazok: `Хорда, у якій відомі обидві частини: ${dovzhyny[znai[0]]} · ${dovzhyny[znai[1]]} = ${dobutok}. У другій хорді добуток такий самий, тож ${nazvy[n]} дорівнює ${dobutok} : ${dovzhyny[para]} = ${dovzhyny[n]} см.`,
  };
}

function usiaKhorda(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const { a, b, c, d, malunok } = dviKhordy(r, l, (x) => ({ AM: sm(x.a), MB: sm(x.b), CM: sm(x.c) }));
  return {
    pytannia: `Хорди ${A}${B} і ${C}${D} перетинаються в точці ${M}. ${A}${M} = ${sm(a)}, ${M}${B} = ${sm(b)}, ${C}${M} = ${sm(c)}. Знайди довжину всієї хорди ${C}${D}.`,
    malunok,
    vidpovid: c + d,
    odynytsi: 'см',
    pidkazka: `Спершу знайди частину ${M}${D}, а потім додай обидві частини хорди ${C}${D}.`,
    rozviazok: `${M}${D} дорівнює ${a} · ${b} : ${c} = ${d} см. Уся хорда ${c} + ${d} = ${c + d} см.`,
  };
}

function yakaRivnist(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const { malunok } = dviKhordy(r, l, () => ({}));
  const pravylna = r.vybir([`${A}${M} · ${M}${B} = ${C}${M} · ${M}${D}`, `${C}${M} · ${M}${D} = ${A}${M} · ${M}${B}`]);
  const hybni = r.peremishaty([
    `${A}${M} · ${C}${M} = ${M}${B} · ${M}${D}`,
    `${A}${M} · ${M}${D} = ${C}${M} · ${M}${B}`,
    `${A}${M} + ${M}${B} = ${C}${M} + ${M}${D}`,
  ]).slice(0, 2);
  const vsi = r.peremishaty([pravylna, ...hybni]);
  return {
    pytannia: `Хорди ${A}${B} і ${C}${D} перетинаються в точці ${M}. Яка рівність правильна?\n${vsi.map((v, i) => `${ABV[i]}) ${v}`).join('\n')}`,
    malunok,
    vidpovid: ABV[vsi.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: 'У кожному добутку мають бути дві частини тієї самої хорди.',
    rozviazok: `Перемножуємо частини однієї хорди: ${A}${M} і ${M}${B}, а потім другої: ${C}${M} і ${M}${D}. Ці добутки рівні.`,
  };
}

// ——— Рівень 2 ———

/** Відомо зовнішню частину й усю січну — шукаємо другу січну. */
function druhaSichna(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const { a, b, c, d, malunok } = dviSichni(r, l, (x) => ({ MA: sm(x.a), MB: sm(x.b), MC: sm(x.c), MD: '?' }));
  return {
    pytannia: `З точки ${M} поза колом проведено дві січні. Перша перетинає коло в точках ${A} і ${B}, друга — в точках ${C} і ${D}. ${M}${A} = ${sm(a)}, ${M}${B} = ${sm(b)}, ${M}${C} = ${sm(c)}. Знайди ${M}${D}.`,
    malunok,
    vidpovid: d,
    odynytsi: 'см',
    pidkazka: `Для кожної січної множимо відрізок від ${M} до ближчої точки на відрізок від ${M} до дальшої.`,
    rozviazok: `${M}${A} · ${M}${B} дорівнює ${a} · ${b} = ${a * b}. Для другої січної добуток такий самий: ${M}${D} дорівнює ${a * b} : ${c} = ${d} см.`,
  };
}

/** Пастка: дано хорду AB, а в добутку — вся січна MB. */
function zVnutrishnoiu(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const shukaiemoKhordu = r.shans();
  const { a, b, c, d, malunok } = dviSichni(r, l, (x) => ({ MA: sm(x.a), AB: sm(x.b - x.a), MC: sm(x.c), [shukaiemoKhordu ? 'CD' : 'MD']: '?' }));
  return {
    pytannia: `З точки ${M} проведено дві січні: ${M}${A}${B} і ${M}${C}${D}. ${M}${A} = ${sm(a)}, ${A}${B} = ${sm(b - a)}, ${M}${C} = ${sm(c)}. Знайди ${shukaiemoKhordu ? `хорду ${C}${D}` : `всю січну ${M}${D}`}.`,
    malunok,
    vidpovid: shukaiemoKhordu ? d - c : d,
    odynytsi: 'см',
    pidkazka: `${A}${B} — лише частина січної. Спершу знайди всю січну ${M}${B}.`,
    rozviazok: `Уся перша січна ${a} + ${b - a} = ${b} см. Добуток ${a} · ${b} = ${a * b}, тож ${M}${D} дорівнює ${a * b} : ${c} = ${d} см.${shukaiemoKhordu ? ` Хорда ${C}${D} дорівнює ${d} − ${c} = ${d - c} см.` : ''}`,
  };
}

function yakaRivnistSichnykh(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const dot = r.shans();
  const { malunok } = dot ? dotychnaISichna(r, l, () => ({})) : dviSichni(r, l, () => ({}));
  const pravylna = dot ? `${M}${C}² = ${M}${A} · ${M}${B}` : `${M}${A} · ${M}${B} = ${M}${C} · ${M}${D}`;
  const hybni = dot ? [`${M}${C}² = ${M}${A} · ${A}${B}`, `${M}${C}² = ${M}${B} · ${A}${B}`] : [`${M}${A} · ${A}${B} = ${M}${C} · ${C}${D}`, `${M}${A} · ${M}${C} = ${M}${B} · ${M}${D}`];
  const vsi = r.peremishaty([pravylna, ...hybni]);
  return {
    pytannia: `${dot ? `${M}${C} — дотична до кола, ${M}${A}${B} — січна.` : `${M}${A}${B} і ${M}${C}${D} — січні.`} Яка рівність правильна?\n${vsi.map((v, i) => `${ABV[i]}) ${v}`).join('\n')}`,
    malunok,
    vidpovid: ABV[vsi.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: `Усі відрізки в рівності починаються в точці ${M}.`,
    rozviazok: `Беремо відрізки від точки ${M}: до ближчої точки кола ${M}${A} і до дальшої ${M}${B}. ${dot ? `Їхній добуток дорівнює квадрату дотичної ${M}${C}.` : `Їхній добуток такий самий, як ${M}${C} · ${M}${D}.`} Хорда ${A}${B} у рівність не входить.`,
  };
}

/** Одна хорда ділить другу навпіл. */
function navpil(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const usia = r.shans();
  const { a, b, c, malunok } = dviKhordy(r, l, (x) => ({ AM: sm(x.a), MB: sm(x.b), CM: '?', MD: '?' }), (rr) => {
    const x = dotychnaChysla(rr);
    return { ...x, d: x.c };
  });
  return {
    pytannia: `Хорда ${A}${B} ділить хорду ${C}${D} навпіл у точці ${M}. ${A}${M} = ${sm(a)}, ${M}${B} = ${sm(b)}. Знайди ${usia ? `довжину хорди ${C}${D}` : `відрізок ${C}${M}`}.`,
    malunok,
    vidpovid: usia ? 2 * c : c,
    odynytsi: 'см',
    pidkazka: `${C}${M} і ${M}${D} рівні, тож їхній добуток — це квадрат: ${C}${M}² = ${A}${M} · ${M}${B}.`,
    rozviazok: `${C}${M}² дорівнює ${a} · ${b} = ${a * b}. ${korin(c)}, тож ${C}${M} = ${c} см.${usia ? ` Уся хорда 2 · ${c} = ${2 * c} см.` : ''}`,
  };
}

// ——— Рівень 3 ———

function dotychna(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, , M] = l;
  const typ = r.chyslo(0, 2);
  const { a, b, c, malunok } = dotychnaISichna(r, l, (x) => [
    { MA: sm(x.a), AB: sm(x.b - x.a), MC: '?' },
    { MA: sm(x.a), AB: '?', MC: sm(x.c) },
    { MA: '?', MB: sm(x.b), MC: sm(x.c) },
  ][typ]);
  const vstup = `З точки ${M} проведено до кола дотичну ${M}${C} і січну, що перетинає коло в точках ${A} і ${B} (${A} ближче до ${M}).`;
  if (typ === 0)
    return {
      pytannia: `${vstup} ${M}${A} = ${sm(a)}, ${A}${B} = ${sm(b - a)}. Знайди ${M}${C}.`,
      malunok,
      vidpovid: c,
      odynytsi: 'см',
      pidkazka: `${M}${C}² = ${M}${A} · ${M}${B}. ${M}${B} — уся січна, а не хорда ${A}${B}.`,
      rozviazok: `${M}${B} дорівнює ${a} + ${b - a} = ${b} см. ${M}${C}² дорівнює ${a} · ${b} = ${a * b}. ${korin(c)}, тож ${M}${C} = ${c} см.`,
    };
  if (typ === 1)
    return {
      pytannia: `${vstup} ${M}${C} = ${sm(c)}, ${M}${A} = ${sm(a)}. Знайди хорду ${A}${B}.`,
      malunok,
      vidpovid: b - a,
      odynytsi: 'см',
      pidkazka: `З рівності ${M}${C}² = ${M}${A} · ${M}${B} знайди всю січну ${M}${B}, а потім відніми ${M}${A}.`,
      rozviazok: `${M}${C}² дорівнює ${c} · ${c} = ${kv(c)}. ${M}${B} дорівнює ${kv(c)} : ${a} = ${b} см. ${A}${B} дорівнює ${b} − ${a} = ${b - a} см.`,
    };
  return {
    pytannia: `${vstup} ${M}${C} = ${sm(c)}, ${M}${B} = ${sm(b)}. Знайди ${M}${A}.`,
    malunok,
    vidpovid: a,
    odynytsi: 'см',
    pidkazka: `Квадрат дотичної дорівнює добутку всієї січної на її зовнішню частину: ${M}${C}² = ${M}${A} · ${M}${B}.`,
    rozviazok: `${M}${C}² дорівнює ${c} · ${c} = ${kv(c)}. ${M}${A} дорівнює ${kv(c)} : ${b} = ${a} см.`,
  };
}

/** Уламок тарілки: половина хорди a, висота дуги h, решта діаметра a² : h. */
const TARILKY: [number, number][] = [[8, 4], [6, 2], [6, 3], [6, 4], [10, 5], [10, 4], [12, 8], [12, 6], [9, 3], [4, 2], [12, 9], [12, 4], [15, 9], [14, 7]];
/** Арка: половина прольоту й висота, м. */
const ARKY: [number, number][] = [[4, 2], [6, 4], [3, 1], [12, 8], [2, 1], [12, 6], [20, 8], [15, 5], [6, 2], [10, 5], [8, 4], [12, 4]];
function ulamokAboArka(r: Vypadok): TrenZavdannia {
  const arka = r.shans(0.45);
  const [a, h] = r.vybir(arka ? ARKY : TARILKY);
  const x = (a * a) / h;
  const D = h + x;
  const od = arka ? 'м' : 'см';
  const o = (n: number) => `${n} ${od}`;
  const poiasn = `Хорда поділена навпіл, тож ${a} · ${a} = ${h} · x, звідси x дорівнює ${a * a} : ${h} = ${x} ${od}. Діаметр ${h} + ${x} = ${D} ${od}`;
  if (arka)
    return {
      pytannia: `Арка мосту — дуга кола. Ширина прольоту — ${o(2 * a)}, найбільша висота арки — ${o(h)}. Знайди радіус кола в метрах.`,
      malunok: ulamok({ pivkhorda: a, vysota: h, arka: true, kolo: false, r: h / a > 0.6 ? 105 : 130, pidpysy: { AB: o(2 * a), CM: o(h) } }),
      vidpovid: des(D * 5, 1),
      odynytsi: 'м',
      pidkazka: `Доповни дугу до кола й продовж висоту арки до діаметра. Дві хорди перетинаються: одна поділена на ${a} і ${a}, друга — на ${h} і x.`,
      rozviazok: `${poiasn}, а радіус ${D} : 2 = ${des(D * 5, 1)} м.`,
    };
  const radius = r.shans();
  return {
    pytannia: `Археологи знайшли уламок круглої тарілки. Між двома точками краю ${o(2 * a)}, а від середини цього відрізка до краю під прямим кутом — ${o(h)}. Знайди ${radius ? 'радіус' : 'діаметр'} тарілки.`,
    malunok: ulamok({ pivkhorda: a, vysota: h, kolo: false, r: h / a > 0.6 ? 105 : 130, pidpysy: { AM: o(a), MB: o(a), CM: o(h) } }),
    vidpovid: radius ? des(D * 5, 1) : D,
    odynytsi: 'см',
    pidkazka: `Перпендикуляр через середину хорди проходить через центр, тож це частина діаметра. Його друга частина — x: ${a} · ${a} = ${h} · x.`,
    rozviazok: `${poiasn}${radius ? `, а радіус ${D} : 2 = ${des(D * 5, 1)} см` : ''}.`,
  };
}

/** Відома вся хорда й добуток: x(S − x) = P. */
function chastynyZaSumoiu(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D, M] = l;
  const { a, b, c, d, malunok } = dviKhordy(r, l, (x) => ({ AM: sm(x.a), MB: sm(x.b) }));
  const [men, bil] = [Math.min(c, d), Math.max(c, d)];
  const S = c + d;
  const P = a * b;
  return {
    pytannia: `Хорди ${A}${B} і ${C}${D} перетинаються в точці ${M}. ${A}${M} = ${sm(a)}, ${M}${B} = ${sm(b)}, уся хорда ${C}${D} = ${sm(S)}. На які частини точка ${M} ділить хорду ${C}${D}? Запиши довжину меншої частини.`,
    malunok,
    vidpovid: men,
    odynytsi: 'см',
    pidkazka: `Познач частину хорди x, тоді друга — ${S} − x. Їхній добуток дорівнює ${a} · ${b}.`,
    rozviazok: `x(${S} − x) = ${P}, тобто x² − ${S}x + ${P} = 0. Сума коренів ${S}, добуток ${P}: це ${men} і ${bil}. Перевірка: ${men} + ${bil} = ${S}, ${men} · ${bil} = ${P}. Менша частина — ${men} см.`,
  };
}

/** Точка M на відстані d від центра: добуток частин хорди (R − d)(R + d). */
function zTsentrom(r: Vypadok): TrenZavdannia {
  for (;;) {
    const R = r.chyslo(5, 15);
    const d = r.chyslo(1, R - 2);
    const P = (R - d) * (R + d);
    const mozhna: number[] = [];
    for (let x = R - d + 1; x < R + d; x++) if (P % x === 0 && x !== P / x) mozhna.push(x);
    if (!mozhna.length) continue;
    const am = r.vybir(mozhna);
    return {
      pytannia: `Радіус кола — ${sm(R)}. Точка M лежить усередині кола на відстані ${sm(d)} від центра. Через неї проведено хорду AB, AM = ${sm(am)}. Знайди MB.`,
      vidpovid: P / am,
      odynytsi: 'см',
      pidkazka: `Проведи через M діаметр: точка M ділить його на частини ${R} − ${d} і ${R} + ${d}. Добутки частин рівні.`,
      rozviazok: `Точка M ділить діаметр на ${R} − ${d} = ${R - d} і ${R} + ${d} = ${R + d} см. Добуток ${R - d} · ${R + d} = ${P}. MB дорівнює ${P} : ${am} = ${P / am} см.`,
    };
  }
}

export default {
  rivni: ['дві хорди', 'дві січні: уся січна, а не частина', 'дотична, уламок тарілки, арка, рівняння'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([chastynaKhordy, chastynaKhordy, usiaKhorda, yakaRivnist])(r);
    if (riven === 2) return r.vybir([druhaSichna, druhaSichna, zVnutrishnoiu, zVnutrishnoiu, yakaRivnistSichnykh, navpil])(r);
    return r.vybir([dotychna, dotychna, ulamokAboArka, chastynyZaSumoiu, zTsentrom])(r);
  },
} satisfies Henerator;
