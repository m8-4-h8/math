// Піраміда. Площа поверхні та об'єм (Істер, геометрія 9, § 30): скільки граней, ребер і вершин у n-кутної піраміди,
// об'єм V = S·h : 3 (третина призми з тією самою основою й висотою), бічна поверхня правильної піраміди — півпериметр
// на апофему, повна — плюс ОДНА основа; висота, апофема й бічне ребро з прямокутних трикутників; прикладні задачі.
import { mnozh, raziv, VIKNO, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { piramida, pravylnyi } from '../prostir.ts';

const KV: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const TRIIKY: [number, number, number][] = [];
for (let a = 3; a <= 24; a++) for (let b = 3; b <= 40; b++) {
  const c = Math.round(Math.hypot(a, b));
  if (c * c === a * a + b * b && c <= 41) TRIIKY.push([a, b, c]);
}
const NAZVY: Record<number, string> = { 3: 'трикутна', 4: 'чотирикутна', 5: "п'ятикутна", 6: 'шестикутна', 7: 'семикутна', 8: 'восьмикутна', 9: "дев'ятикутна", 10: 'десятикутна' };

// ——— Рівень 1 ———

function obiem(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    for (;;) {
      const [S, h] = [r.chyslo(6, 60), r.chyslo(3, 24)];
      if ((S * h) % 3) continue;
      return {
        pytannia: `Площа основи піраміди дорівнює $${S}$ см², а висота — $${h}$ см. Знайди об'єм піраміди.`,
        vidpovid: (S * h) / 3,
        odynytsi: 'см³',
        pidkazka: 'Об\'єм піраміди — третина добутку площі основи на висоту.',
        rozviazok: `$V = \\frac{1}{3} \\cdot ${S} \\cdot ${h} = ${S * h} : 3 = ${(S * h) / 3}$ см³. Перевірка: призма з тією самою основою й висотою мала б об'єм $${S * h}$ см³ — утричі більше ✓`,
      };
    }
  }
  for (;;) {
    const [a, b, h] = [r.chyslo(3, 12), r.chyslo(3, 12), r.chyslo(3, 15)];
    if (a === b || (a * b * h) % 3) continue;
    return {
      pytannia: `Основа піраміди — прямокутник зі сторонами $${a}$ см і $${b}$ см, висота піраміди — $${h}$ см. Знайди об'єм піраміди.`,
      malunok: piramida({ osnova: [[-1.2, -0.8], [1.2, -0.8], [1.2, 0.8], [-1.2, 0.8]], h: 1.8, vysota: true, doVershyny: 0, osnovaKolir: true, pidpysy: { AB: `${a} см`, BC: `${b} см`, QO: `${h} см` } }),
      vidpovid: (a * b * h) / 3,
      odynytsi: 'см³',
      pidkazka: 'Спочатку площа основи-прямокутника, потім третина добутку площі основи на висоту.',
      rozviazok: `$S_{\\text{осн}} = ${a} \\cdot ${b} = ${a * b}$ см², $V = \\frac{1}{3} \\cdot ${a * b} \\cdot ${h} = ${(a * b * h) / 3}$ см³.`,
    };
  }
}

function lichba(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(3, 10);
  const shcho = r.vybir(['граней', 'ребер', 'вершин'] as const);
  const vid = shcho === 'граней' ? n + 1 : shcho === 'ребер' ? 2 * n : n + 1;
  return {
    pytannia: `Скільки ${shcho} у ${NAZVY[n].replace(/а$/, 'ої')} піраміди?`,
    malunok: n <= 8 ? piramida({ osnova: pravylnyi(n), h: 1.6, bezNazv: true }) : undefined,
    vidpovid: vid,
    pidkazka: `Основа — ${n}-кутник: у ньому $${n}$ ${mnozh(n, 'сторона', 'сторони', 'сторін')} і $${n}$ ${mnozh(n, 'вершина', 'вершини', 'вершин')}. А ще є вершина піраміди, і з неї до кожної вершини основи йде бічне ребро.`,
    rozviazok:
      shcho === 'граней'
        ? `$${n}$ ${mnozh(n, 'бічна грань-трикутник', 'бічні грані-трикутники', 'бічних граней-трикутників')} і одна основа: $${n} + 1 = ${vid}$.`
        : shcho === 'ребер'
          ? `$${n}$ ${mnozh(n, 'ребро', 'ребра', 'ребер')} основи і $${n}$ ${mnozh(n, 'бічне', 'бічні', 'бічних')}: $${n} \\cdot 2 = ${vid}$.`
          : `$${n}$ ${mnozh(n, 'вершина', 'вершини', 'вершин')} основи і вершина піраміди: $${n} + 1 = ${vid}$.`,
  };
}

function bichna(r: Vypadok): TrenZavdannia {
  const [a, l] = [r.chyslo(2, 14), r.chyslo(3, 20)];
  const povna = r.shans();
  const Sb = 2 * a * l;
  return {
    pytannia: `Сторона основи правильної чотирикутної піраміди дорівнює $${a}$ см, а апофема — $${l}$ см. Знайди площу ${povna ? 'повної' : 'бічної'} поверхні піраміди.`,
    malunok: piramida({ osnova: KV, h: 1.8, apofema: 0, osnovaKolir: povna, pidpysy: { AB: `${a} см`, QK: `${l} см` } }),
    vidpovid: povna ? Sb + a * a : Sb,
    odynytsi: 'см²',
    pidkazka: `Бічна грань — трикутник з основою $${a}$ см і висотою-апофемою $${l}$ см. Таких граней $4$.${povna ? ' Основа в піраміди одна.' : ''}`,
    rozviazok:
      `Одна грань: $\\frac{1}{2} \\cdot ${a} \\cdot ${l} = ${(a * l) / 2}$ см², чотири: $S_{\\text{бічн}} = 4 \\cdot ${(a * l) / 2} = ${Sb}$ см² (або півпериметр на апофему: $${2 * a} \\cdot ${l} = ${Sb}$).` +
      (povna ? ` Основа — квадрат: $${a}^2 = ${a * a}$ см². $S_{\\text{п.п.}} = ${Sb} + ${a * a} = ${Sb + a * a}$ см².` : ''),
  };
}

function pisok(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 30);
  const vPryzmu = r.shans();
  return {
    pytannia: vPryzmu
      ? `Піраміду й призму з однаковими основами й однаковими висотами наповнюють піском. У піраміду вміщується $${x}$ л піску. Скільки літрів піску вміститься в призму?`
      : `Піраміду й призму з однаковими основами й однаковими висотами наповнюють піском. У призму вміщується $${3 * x}$ л піску. Скільки літрів піску вміститься в піраміду?`,
    malunok: piramida({ osnova: KV, h: 1.8, pryzma: true, osnovaKolir: true, bezNazv: true }),
    vidpovid: vPryzmu ? 3 * x : x,
    odynytsi: 'л',
    pidkazka: 'Об\'єм піраміди — третина об\'єму призми з тією самою основою і висотою.',
    rozviazok: vPryzmu ? `Призма втричі більша: $${x} \\cdot 3 = ${3 * x}$ л.` : `Піраміда — третина призми: $${3 * x} : 3 = ${x}$ л.`,
  };
}

// ——— Рівень 2 ———

/** Правильна чотирикутна піраміда: половина діагоналі OA, висота QO і бічне ребро QA — прямокутний трикутник. */
function rebro(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, h, c] = r.vybir(TRIIKY);
    if (m > 15 || h > 24 || (2 * m * m * h) % 3) continue;
    const S = 2 * m * m;
    const V = (S * h) / 3;
    const zVyshchoho = r.shans();
    return zVyshchoho
      ? {
        pytannia: `Об'єм правильної чотирикутної піраміди дорівнює $${V}$ см³, а висота — $${h}$ см. Знайди бічне ребро піраміди.`,
        malunok: piramida({ osnova: KV, h: 1.8, vysota: true, doVershyny: 0, pidpysy: { QA: '?', QO: `${h} см` } }),
        vidpovid: c,
        odynytsi: 'см',
        pidkazka: 'З об\'єму знайди площу основи-квадрата, а з неї — половину діагоналі $OA$: площа квадрата — половина квадрата діагоналі.',
        rozviazok: `$V = \\frac{1}{3} S_{\\text{осн}} h$, тож $S_{\\text{осн}} = 3 \\cdot ${V} : ${h} = ${S}$ см². Діагональ квадрата: $AC^2 = 2 \\cdot ${S} = ${2 * S}$, $AC = ${2 * m}$ см, $OA = ${m}$ см. $QA = \\sqrt{${m}^2 + ${h}^2} = ${c}$ см.`,
      }
      : {
        pytannia: `Бічне ребро правильної чотирикутної піраміди дорівнює $${c}$ см, а висота — $${h}$ см. Знайди об'єм піраміди.`,
        malunok: piramida({ osnova: KV, h: 1.8, vysota: true, doVershyny: 0, pidpysy: { QA: `${c} см`, QO: `${h} см` } }),
        vidpovid: V,
        odynytsi: 'см³',
        pidkazka: 'Основа висоти $O$ — точка перетину діагоналей квадрата. З трикутника $QOA$ знайди $OA$ — половину діагоналі.',
        rozviazok: `$OA = \\sqrt{${c}^2 - ${h}^2} = ${m}$ см, діагональ $${2 * m}$ см. $S_{\\text{осн}} = ${2 * m} \\cdot ${2 * m} : 2 = ${S}$ см². $V = \\frac{1}{3} \\cdot ${S} \\cdot ${h} = ${V}$ см³.`,
      };
  }
}

/** Правильна чотирикутна піраміда: OK = a : 2, висота QO, апофема QK — прямокутний трикутник. */
function apofema(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q, l] = r.vybir(TRIIKY);
    if (p > 12 || q > 30) continue;
    const vyd = r.vybir(['zVysoty', 'zRebra'] as const);
    const a = 2 * p;
    if (vyd === 'zVysoty') {
      // p = OK, q = висота, l = апофема.
      const povna = r.shans();
      const Sb = 2 * a * l;
      return {
        pytannia: `Сторона основи правильної чотирикутної піраміди дорівнює $${a}$ см, а висота — $${q}$ см. Знайди площу ${povna ? 'повної' : 'бічної'} поверхні піраміди.`,
        malunok: piramida({ osnova: KV, h: 1.8, vysota: true, apofema: 0, pidpysy: { AB: `${a} см`, QO: `${q} см` } }),
        vidpovid: povna ? Sb + a * a : Sb,
        odynytsi: 'см²',
        pidkazka: 'Висота — не апофема! Апофема $QK$ — гіпотенуза трикутника $QOK$, де $OK$ — половина сторони основи.',
        rozviazok: `$OK = ${a} : 2 = ${p}$ см, $QK = \\sqrt{${p}^2 + ${q}^2} = ${l}$ см. $S_{\\text{бічн}} = 2 \\cdot ${a} \\cdot ${l} = ${Sb}$ см².${povna ? ` $S_{\\text{п.п.}} = ${Sb} + ${a}^2 = ${Sb + a * a}$ см².` : ''}`,
      };
    }
    // p = половина сторони, q = апофема, l = бічне ребро.
    const Sb = 2 * a * q;
    return {
      pytannia: `Сторона основи правильної чотирикутної піраміди дорівнює $${a}$ см, а бічне ребро — $${l}$ см. Знайди площу бічної поверхні піраміди.`,
      malunok: piramida({ osnova: KV, h: 1.8, apofema: 0, pidpysy: { AB: `${a} см`, QB: `${l} см` } }),
      vidpovid: Sb,
      odynytsi: 'см²',
      pidkazka: 'Бічна грань — рівнобедрений трикутник, апофема $QK$ ділить його основу навпіл. Знайди апофему з трикутника $QKB$.',
      rozviazok: `$KB = ${a} : 2 = ${p}$ см, $QK = \\sqrt{${l}^2 - ${p}^2} = ${q}$ см. $S_{\\text{бічн}} = 4 \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${q} = ${Sb}$ см².`,
    };
  }
}

function razy(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 5);
  const vyd = r.vybir(['h', 'storona', 'pryzma'] as const);
  if (vyd === 'pryzma') {
    return {
      pytannia: 'Піраміда і призма мають однакові основи й однакові висоти. У скільки разів об\'єм призми більший за об\'єм піраміди?',
      vidpovid: 3,
      pidkazka: 'Порівняй формули: $V_{\\text{призми}} = S h$, $V_{\\text{піраміди}} = \\frac{1}{3} S h$.',
      rozviazok: '$S h : \\frac{1}{3} S h = 3$ — утричі.',
    };
  }
  return vyd === 'h'
    ? {
      pytannia: `Висоту піраміди збільшили в $${k}$ ${raziv(k)}, а основу не змінили. У скільки разів збільшився об'єм піраміди?`,
      vidpovid: k,
      pidkazka: 'Об\'єм $\\frac{1}{3} S h$ пропорційний висоті.',
      rozviazok: `$\\frac{1}{3} S \\cdot ${k}h = ${k} \\cdot \\frac{1}{3} S h$ — у $${k}$ ${raziv(k)}.`,
    }
    : {
      pytannia: `Сторону основи правильної чотирикутної піраміди збільшили в $${k}$ ${raziv(k)}, а висоту не змінили. У скільки разів збільшився об'єм піраміди?`,
      vidpovid: k * k,
      pidkazka: 'Площа квадрата зі стороною $ka$ дорівнює $k^2a^2$.',
      rozviazok: `Площа основи стала $(${k}a)^2 = ${k * k}a^2$ — у $${k * k}$ ${raziv(k * k)} більша, і об'єм теж у $${k * k}$ ${raziv(k * k)}.`,
    };
}

// ——— Рівень 3 ———

/** Основа — прямокутник, усі бічні ребра рівні: основа висоти — центр прямокутника (30.11). */
const PRYAMOKUTNI: { a: number; b: number; m: number; h: number; c: number }[] = [];
for (const [a, b] of [[6, 8], [12, 16], [18, 24], [10, 24], [16, 30]] as [number, number][]) {
  const m = Math.hypot(a, b) / 2;
  for (const [p, q, c] of TRIIKY) if (p === m && q <= 40) PRYAMOKUTNI.push({ a, b, m, h: q, c });
}

function priamokutna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a, b, m, h, c } = r.vybir(PRYAMOKUTNI);
    if ((a * b * h) % 3) continue;
    const V = (a * b * h) / 3;
    return {
      pytannia: `Основа піраміди — прямокутник зі сторонами $${a}$ см і $${b}$ см. Усі бічні ребра піраміди дорівнюють $${c}$ см. Знайди об'єм піраміди.`,
      malunok: piramida({ osnova: [[-1.2, -0.8], [1.2, -0.8], [1.2, 0.8], [-1.2, 0.8]], h: 1.8, vysota: true, doVershyny: 0, pidpysy: { AB: `${b} см`, BC: `${a} см`, QA: `${c} см` } }),
      vidpovid: V,
      odynytsi: 'см³',
      pidkazka: 'Бічні ребра рівні, тож рівні і їхні проєкції $OA$, $OB$, $OC$, $OD$: основа висоти — точка перетину діагоналей. Знайди половину діагоналі, потім висоту.',
      rozviazok: `Діагональ основи $\\sqrt{${a}^2 + ${b}^2} = ${2 * m}$ см, $OA = ${m}$ см. Висота $QO = \\sqrt{${c}^2 - ${m}^2} = ${h}$ см. $V = \\frac{1}{3} \\cdot ${a} \\cdot ${b} \\cdot ${h} = ${V}$ см³.`,
    };
  }
}

/** Правильна трикутна піраміда: OA — радіус описаного кола основи, a = R√3, V = √3·R²·h : 4 (відповідь — □√3). */
function trykutna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [R, h, c] = r.vybir(TRIIKY);
    if (R > 15 || h > 24 || (R * R * h) % 4) continue;
    const kV = (R * R * h) / 4;
    return {
      pytannia: `Бічне ребро правильної трикутної піраміди дорівнює $${c}$ см, а висота — $${h}$ см. Знайди об'єм піраміди.`,
      malunok: piramida({ osnova: pravylnyi(3), h: 1.6, vysota: true, doVershyny: 0, pidpysy: { QA: `${c} см`, QO: `${h} см` } }),
      vyraz: '$V = \\square\\sqrt{3}$ см³',
      vidpovid: kV,
      nevidome: VIKNO,
      pidkazka: 'Основа висоти $O$ — центр правильного трикутника, $OA$ — радіус описаного кола: $R = \\frac{a}{\\sqrt{3}}$, тож $a = R\\sqrt{3}$.',
      rozviazok: `$OA = \\sqrt{${c}^2 - ${h}^2} = ${R}$ см, сторона основи $a = ${R}\\sqrt{3}$ см. $S_{\\text{осн}} = \\frac{a^2\\sqrt{3}}{4} = \\frac{${3 * R * R}\\sqrt{3}}{4}$ см². $V = \\frac{1}{3} \\cdot \\frac{${3 * R * R}\\sqrt{3}}{4} \\cdot ${h} = ${kV}\\sqrt{3}$ см³.`,
    };
  }
}

function dakh(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(3, 8);
    const l = r.chyslo(3, 7);
    const vyd = r.vybir(['dakh', 'namet'] as const);
    if (vyd === 'dakh') {
      const lysty = r.vybir([2, 4]);
      const S = 2 * a * l;
      if (S % lysty) continue;
      return {
        pytannia: `Дах башти має форму правильної чотирикутної піраміди зі стороною основи $${a}$ м і апофемою $${l}$ м. Скільки листів покрівлі по $${lysty}$ м² потрібно, щоб покрити дах (без запасу)?`,
        malunok: piramida({ osnova: KV, h: 1.8, apofema: 0, bezNazv: true }),
        vidpovid: S / lysty,
        pidkazka: 'Дах — лише бічна поверхня піраміди: основи-підлоги в нього немає.',
        rozviazok: `$S_{\\text{бічн}} = 4 \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${l} = ${S}$ м², листів $${S} : ${lysty} = ${S / lysty}$.`,
      };
    }
    const S = 2 * a * l + a * a;
    return {
      pytannia: `Намет має форму правильної чотирикутної піраміди зі стороною основи $${a}$ м і апофемою $${l}$ м. Скільки квадратних метрів тканини пішло на намет разом із дном (без швів)?`,
      malunok: piramida({ osnova: KV, h: 1.8, apofema: 0, osnovaKolir: true, bezNazv: true }),
      vidpovid: S,
      odynytsi: 'м²',
      pidkazka: 'З дном — це повна поверхня: чотири бічні грані і одна основа-квадрат.',
      rozviazok: `$S_{\\text{бічн}} = 2 \\cdot ${a} \\cdot ${l} = ${2 * a * l}$ м², дно $${a}^2 = ${a * a}$ м², разом $${2 * a * l} + ${a * a} = ${S}$ м².`,
    };
  }
}

export default {
  rivni: ['об\'єм і бічна поверхня', 'висота, апофема, бічне ребро', 'складніші й прикладні задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obiem, obiem, lichba, bichna, pisok])(r);
    if (riven === 2) return r.vybir([rebro, apofema, apofema, razy])(r);
    return r.vybir([priamokutna, trykutna, dakh, rebro])(r);
  },
} satisfies Henerator;
