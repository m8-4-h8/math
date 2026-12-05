// Площа круга, сектора і сегмента (Істер, геометрія 9, § 17): S = πr² (відповідь — число у віконці □π), радіус за
// площею, площа сектора πr²α : 360; радіус і кут за площею сектора, площа за довжиною кола, у скільки разів зростає
// площа, кільце; площа сегмента (сектор мінус чи плюс трикутник AOB; з π ≈ 3,14 або частинами в рамці),
// круги, вписані й описані навколо многокутників, заміна двох труб однією.
import { des, mnozh, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { kolo } from '../kolo.ts';

const VIKNO = '$\\square$';
const zPi = (nazva: string, k: number, od = 'см²'): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome'> => ({
  vyraz: `$${nazva} = \\square\\pi$ ${od}`,
  vidpovid: k,
  nevidome: VIKNO,
});
const kPi = (k: number) => (k === 1 ? '\\pi' : `${k}\\pi`);
const KUTY = [10, 15, 18, 20, 30, 36, 40, 45, 60, 72, 75, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];

/** Круг із сектором чи сегментом AB у α° (симетрично відносно вертикалі). */
function malKruh(alfa: number, vyd: 'sektor' | 'sehment', o: { r?: string; kut?: string } = {}) {
  const pochatok = 90 - alfa / 2;
  return kolo({
    tsentr: 'O',
    tochkaTsentru: true,
    naKoli: { A: pochatok, B: pochatok + alfa },
    vidrizky: [{ a: 'O', b: 'A', pidpys: o.r, vid: 'B', shtrykh: vyd === 'sehment' }, { a: 'O', b: 'B', shtrykh: vyd === 'sehment' }, ...(vyd === 'sehment' ? [{ a: 'A', b: 'B' }] : [])],
    kuty: alfa < 180 && alfa >= 30 && o.kut ? [{ v: 'O', a: 'A', b: 'B', pidpys: o.kut }] : [],
    zalyvky: [{ a: 'A', b: 'B', vyd }],
  });
}

// ——— Рівень 1 ———

function ploshchaKruha(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 15);
  if (r.shans()) {
    return {
      pytannia: `Знайди площу круга радіуса $${x}$ см.`,
      ...zPi('S', x * x),
      pidkazka: '$S = \\pi r^2$ — радіус підноси до квадрата.',
      rozviazok: `$S = \\pi \\cdot ${x}^2 = ${kPi(x * x)}$ см².`,
    };
  }
  const d = 2 * x;
  return {
    pytannia: `Знайди площу круга, діаметр якого $${d}$ см.`,
    ...zPi('S', x * x),
    pidkazka: 'Спершу радіус: $r = d : 2$, потім $S = \\pi r^2$.',
    rozviazok: `$r = ${d} : 2 = ${x}$ см, $S = \\pi \\cdot ${x}^2 = ${kPi(x * x)}$ см². Перевірка: $\\pi \\cdot ${d}^2 = ${kPi(d * d)}$ — це вчетверо більше, діаметр у формулу не підставляють ✓`,
  };
}

function radiusZaPloshcheiu(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 15);
  return {
    pytannia: `Площа круга дорівнює $${kPi(x * x)}$ см². Знайди його радіус.`,
    vidpovid: x,
    odynytsi: 'см',
    pidkazka: '$\\pi r^2 = S$: поділи на $\\pi$ і добудь корінь.',
    rozviazok: `$\\pi r^2 = ${kPi(x * x)}$, $r^2 = ${x * x}$, $r = ${x}$ см. Перевірка: $\\pi \\cdot ${x}^2 = ${kPi(x * x)}$ ✓`,
  };
}

function sektor(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir(KUTY);
    const x = r.chyslo(2, 12);
    if ((x * x * alfa) % 360) continue;
    const k = (x * x * alfa) / 360;
    if (k > 60) continue;
    return {
      pytannia: `Радіус круга $${x}$ см. Знайди площу сектора, центральний кут якого $${alfa}°$.`,
      malunok: malKruh(alfa, 'sektor', { r: `${x} см`, kut: `${alfa}°` }),
      ...zPi('S', k),
      pidkazka: `Сектор у $${alfa}°$ — це $\\frac{${alfa}}{360}$ круга: $S = \\frac{\\pi r^2 \\alpha}{360}$.`,
      rozviazok: `$S = \\frac{\\pi \\cdot ${x}^2 \\cdot ${alfa}}{360} = \\frac{${x * x * alfa}\\pi}{360} = ${kPi(k)}$ см². Перевірка: площа круга $${kPi(x * x)}$, а $${kPi(x * x)} \\cdot \\frac{${alfa}}{360} = ${kPi(k)}$ ✓`,
    };
  }
}

// ——— Рівень 2 ———

function radiusZaSektorom(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir(KUTY);
    const x = r.chyslo(2, 15);
    if ((x * x * alfa) % 360) continue;
    const k = (x * x * alfa) / 360;
    if (k > 200) continue;
    return {
      pytannia: `Площа сектора дорівнює $${kPi(k)}$ см², а його центральний кут — $${alfa}°$. Знайди радіус круга.`,
      vidpovid: x,
      odynytsi: 'см',
      pidkazka: 'Підстав у $S = \\frac{\\pi r^2 \\alpha}{360}$ і знайди спершу $r^2$.',
      rozviazok: `$\\frac{\\pi r^2 \\cdot ${alfa}}{360} = ${kPi(k)}$, тож $r^2 = \\frac{360 \\cdot ${k}}{${alfa}} = ${x * x}$ і $r = ${x}$ см. Перевірка: $\\frac{\\pi \\cdot ${x * x} \\cdot ${alfa}}{360} = ${kPi(k)}$ ✓`,
    };
  }
}

function kutZaSektorom(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir(KUTY);
    const x = r.chyslo(2, 12);
    if ((x * x * alfa) % 360) continue;
    const k = (x * x * alfa) / 360;
    if (k > 100) continue;
    return {
      pytannia: `Радіус круга $${x}$ см, а площа сектора — $${kPi(k)}$ см². Знайди центральний кут сектора.`,
      vidpovid: alfa,
      odynytsi: '°',
      pidkazka: `Площа всього круга $${kPi(x * x)}$ см². Яку її частину становить сектор?`,
      rozviazok: `Сектор становить $\\frac{${k}}{${x * x}}$ круга, тож $\\alpha = 360° \\cdot \\frac{${k}}{${x * x}} = ${alfa}°$. Перевірка: $\\frac{\\pi \\cdot ${x * x} \\cdot ${alfa}}{360} = ${kPi(k)}$ ✓`,
    };
  }
}

function zmina(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 6);
  if (r.shans()) {
    return {
      pytannia: `Радіус круга збільшили у ${k} ${mnozh(k, 'раз', 'рази', 'разів')}. У скільки разів збільшилась площа круга?`,
      vidpovid: k * k,
      pidkazka: 'Площа $\\pi r^2$ залежить від квадрата радіуса.',
      rozviazok: `Було $\\pi r^2$, стало $\\pi (${k}r)^2 = ${k * k}\\pi r^2$ — у $${k * k}$ ${mnozh(k * k, 'раз', 'рази', 'разів')}, а не в ${k}.`,
    };
  }
  return {
    pytannia: `Площа одного круга в ${k * k} ${mnozh(k * k, 'раз', 'рази', 'разів')} більша за площу другого. У скільки разів радіус першого круга більший за радіус другого?`,
    vidpovid: k,
    pidkazka: 'Площі відносяться як квадрати радіусів.',
    rozviazok: `$\\pi R^2 = ${k * k}\\pi r^2$, тож $R^2 = ${k * k}r^2$ і $R = ${k}r$ — у ${k} ${mnozh(k, 'раз', 'рази', 'разів')}.`,
  };
}

function zaDovzhynoiu(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 15);
  return {
    pytannia: `Довжина кола дорівнює $${kPi(2 * x)}$ см. Знайди площу круга, обмеженого цим колом.`,
    ...zPi('S', x * x),
    pidkazka: 'Спершу радіус з $2\\pi r = C$.',
    rozviazok: `$2\\pi r = ${kPi(2 * x)}$, $r = ${x}$ см, $S = \\pi \\cdot ${x}^2 = ${kPi(x * x)}$ см².`,
  };
}

function kiltse(r: Vypadok): TrenZavdannia {
  const R = r.chyslo(3, 12);
  const x = r.chyslo(1, R - 1);
  return {
    pytannia: `Знайди площу кільця між двома колами зі спільним центром, радіуси яких $${x}$ см і $${R}$ см.`,
    ...zPi('S', R * R - x * x),
    pidkazka: 'Кільце — це великий круг без малого: відніми площі.',
    rozviazok: `$\\pi \\cdot ${R}^2 - \\pi \\cdot ${x}^2 = ${kPi(R * R)} - ${kPi(x * x)} = ${kPi(R * R - x * x)}$ см².`,
  };
}

// ——— Рівень 3 ———

/** Сегмент з кутом 90° чи 270°: площа з π ≈ 3,14 (скінченний десятковий дріб). */
function sehment314(r: Vypadok): TrenZavdannia {
  const x = 2 * r.chyslo(1, 6);
  const alfa = r.vybir([90, 270]);
  const tryk = (x * x) / 2;
  // Усе в тисячних: сектор 3,14 · r² · α/360 = 3140 · r² · n / 4 = 785 · r² · n, де n = 1 (90°) чи 3 (270°).
  const sektTys = 785 * x * x * (alfa === 90 ? 1 : 3);
  const S = alfa === 90 ? sektTys - tryk * 1000 : sektTys + tryk * 1000;
  return {
    pytannia: `Радіус круга $${x}$ см. Знайди площу сегмента, якому відповідає центральний кут $${alfa}°$. Вважай $\\pi \\approx 3{,}14$.`,
    malunok: malKruh(alfa, 'sehment', { r: `${x} см`, kut: `${alfa}°` }),
    vidpovid: des(S, 3),
    odynytsi: 'см²',
    pidkazka: alfa === 90
      ? 'Сегмент менший за півкруг: від площі сектора відніми площу трикутника $AOB$.'
      : 'Сегмент більший за півкруг: до площі сектора додай площу трикутника $AOB$.',
    rozviazok: `Сектор: $3{,}14 \\cdot ${x}^2 \\cdot \\frac{${alfa}}{360} = ${des(sektTys, 3).replace(',', '{,}')}$; трикутник $AOB$: $\\frac{1}{2} \\cdot ${x} \\cdot ${x} = ${tryk}$. Сегмент: $${des(sektTys, 3).replace(',', '{,}')} ${alfa === 90 ? '-' : '+'} ${tryk} = ${des(S, 3).replace(',', '{,}')}$ см².`,
  };
}

/** Сегмент з кутом 60°, 120°, 240° чи 300°: S = kπ ∓ m√3, шукаємо одну з частин. */
function sehmentChastyny(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir([60, 120, 240, 300]);
    const x = 2 * r.chyslo(1, 6);
    if ((x * x * alfa) % 360) continue;
    const k = (x * x * alfa) / 360;
    const m = (x * x) / 4; // ½ r² sin α = r²√3/4
    const znak = alfa < 180 ? '-' : '+';
    const shukaiemoPi = r.shans();
    return {
      pytannia: `Радіус круга $${x}$ см. Знайди площу сегмента, якому відповідає центральний кут $${alfa}°$.`,
      malunok: malKruh(alfa, 'sehment', { r: `${x} см`, kut: `${alfa}°` }),
      vyraz: shukaiemoPi ? `$S = \\square\\pi ${znak} ${m}\\sqrt{3}$ см²` : `$S = ${kPi(k)} ${znak} \\square\\sqrt{3}$ см²`,
      vidpovid: shukaiemoPi ? k : m,
      nevidome: VIKNO,
      pidkazka: shukaiemoPi
        ? 'Число перед $\\pi$ — площа сектора: $\\frac{\\pi r^2 \\alpha}{360}$.'
        : 'Число перед $\\sqrt{3}$ — площа трикутника $AOB$: $\\frac{1}{2}r^2 \\sin\\alpha$.',
      rozviazok: `Сектор: $\\frac{\\pi \\cdot ${x * x} \\cdot ${alfa}}{360} = ${kPi(k)}$. Трикутник $AOB$: $\\frac{1}{2} \\cdot ${x}^2 \\cdot \\frac{\\sqrt{3}}{2} = ${m === 1 ? '' : m}\\sqrt{3}$. Кут ${alfa < 180 ? 'менший' : 'більший'} за $180°$, тож $S = ${kPi(k)} ${znak} ${m === 1 ? '' : m}\\sqrt{3}$ см².`,
    };
  }
}

const TRIIKY: [number, number, number][] = [[6, 8, 10], [5, 12, 13], [8, 15, 17], [12, 16, 20], [3, 4, 5], [9, 12, 15], [7, 24, 25]];

function kruhIMnohokutnyk(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['vpysanyiKv', 'opysanyiKv', 'tryk', 'truby'] as const);
  if (vyd === 'vpysanyiKv') {
    const a = 2 * r.chyslo(1, 10);
    return {
      pytannia: `Знайди площу круга, вписаного в квадрат зі стороною $${a}$ см.`,
      ...zPi('S', (a * a) / 4),
      pidkazka: 'Діаметр вписаного круга дорівнює стороні квадрата.',
      rozviazok: `$r = ${a} : 2 = ${a / 2}$ см, $S = \\pi \\cdot ${a / 2}^2 = ${kPi((a * a) / 4)}$ см².`,
    };
  }
  if (vyd === 'opysanyiKv') {
    const a = r.chyslo(2, 10);
    // R = a√2/2, R² = a²/2; для непарного a — десятковий дріб.
    const R2 = (a * a) / 2;
    return {
      pytannia: `Знайди площу круга, описаного навколо квадрата зі стороною $${a}$ см.`,
      vyraz: '$S = \\square\\pi$ см²',
      vidpovid: Number.isInteger(R2) ? R2 : des(a * a * 5, 1),
      nevidome: VIKNO,
      pidkazka: 'Діаметр описаного круга — діагональ квадрата $a\\sqrt{2}$, тож $R^2 = \\frac{a^2}{2}$.',
      rozviazok: `$R = \\frac{${a}\\sqrt{2}}{2}$, $R^2 = \\frac{${a * a} \\cdot 2}{4} = ${Number.isInteger(R2) ? R2 : des(a * a * 5, 1).replace(',', '{,}')}$, тож $S = ${Number.isInteger(R2) ? R2 : des(a * a * 5, 1).replace(',', '{,}')}\\pi$ см².`,
    };
  }
  if (vyd === 'tryk') {
    const [a, b, c] = r.vybir(TRIIKY.filter(([, , c]) => c % 2 === 0));
    const R = c / 2;
    return {
      pytannia: `Катети прямокутного трикутника $${a}$ см і $${b}$ см. Знайди площу круга, описаного навколо трикутника.`,
      ...zPi('S', R * R),
      pidkazka: 'Гіпотенуза прямокутного трикутника — діаметр описаного кола.',
      rozviazok: `Гіпотенуза $\\sqrt{${a * a} + ${b * b}} = ${c}$ см, $R = ${R}$ см, $S = \\pi \\cdot ${R}^2 = ${kPi(R * R)}$ см².`,
    };
  }
  const d = 2 * r.chyslo(2, 10);
  return {
    pytannia: `Дві труби діаметром по $${d}$ см замінюють однією з тією самою площею перерізу. Яким має бути її діаметр?`,
    vyraz: '$D = \\square\\sqrt{2}$ см',
    vidpovid: d,
    nevidome: VIKNO,
    pidkazka: 'Площа перерізу нової труби дорівнює сумі площ двох старих: $\\pi R^2 = 2\\pi r^2$.',
    rozviazok: `$r = ${d / 2}$ см, дві труби: $2 \\cdot \\pi \\cdot ${d / 2}^2 = ${kPi((d * d) / 2)}$. $\\pi R^2 = ${kPi((d * d) / 2)}$, $R^2 = ${(d * d) / 2}$, $R = ${d / 2}\\sqrt{2}$, тож $D = ${d}\\sqrt{2}$ см.`,
  };
}

export default {
  rivni: ['площа круга й сектора, радіус за площею', 'радіус і кут за сектором, у скільки разів, кільце', 'сегменти, круги й многокутники, труби'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([ploshchaKruha, radiusZaPloshcheiu, sektor, sektor])(r);
    if (riven === 2) return r.vybir([radiusZaSektorom, kutZaSektorom, zmina, zaDovzhynoiu, kiltse])(r);
    return r.vybir([sehment314, sehmentChastyny, sehmentChastyny, kruhIMnohokutnyk])(r);
  },
} satisfies Henerator;
