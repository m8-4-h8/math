// Довжина кола і дуги (Істер, геометрія 9, § 16): C = 2πR = πd, l = πRα : 180 (відповідь — число у віконці □π);
// радіус за довжиною кола, радіус і градусна міра за довжиною дуги, як змінюється довжина кола, коли радіус
// збільшують на x чи в k разів; оберти колеса й блока (π ≈ 3,14), дуга, яку стягує хорда, кола многокутників,
// шлях кінця хвилинної стрілки.
import { des, mnozh, skorotyty, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { kolo } from '../kolo.ts';

const VIKNO = '$\\square$';
const zPi = (nazva: string, k: number, od = 'см'): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome'> => ({
  vyraz: `$${nazva} = \\square\\pi$ ${od}`,
  vidpovid: k,
  nevidome: VIKNO,
});
const kPi = (k: number) => (k === 1 ? '\\pi' : `${k}\\pi`);
const KUTY_DUHY = [10, 15, 20, 30, 36, 40, 45, 60, 72, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];

/** Коло з дугою AB у α° (α ≤ 180 — ще й центральний кут) і радіусом OA з підписом. */
function malDuha(alfa: number, o: { R?: string; duha?: string; kut?: string }) {
  const pochatok = alfa > 180 ? 270 - alfa / 2 : 90 - alfa / 2;
  return kolo({
    tsentr: 'O',
    tochkaTsentru: true,
    naKoli: { A: pochatok, B: pochatok + alfa },
    vidrizky: [{ a: 'O', b: 'A', pidpys: o.R }, { a: 'O', b: 'B' }],
    kuty: alfa < 180 && o.kut ? [{ v: 'O', a: 'A', b: 'B', pidpys: o.kut }] : [],
    dugy: [{ a: 'A', b: 'B', pidpys: o.duha }],
  });
}

// ——— Рівень 1 ———

function dovzhynaKola(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 25);
  if (r.shans()) {
    return {
      pytannia: `Знайди довжину кола радіуса $${x}$ см.`,
      ...zPi('C', 2 * x),
      pidkazka: '$C = 2\\pi R$.',
      rozviazok: `$C = 2\\pi \\cdot ${x} = ${kPi(2 * x)}$ см. Перевірка: діаметр $${2 * x}$ см, $C = \\pi d = ${kPi(2 * x)}$ ✓`,
    };
  }
  return {
    pytannia: `Знайди довжину кола, діаметр якого $${x}$ см.`,
    ...zPi('C', x),
    pidkazka: '$C = \\pi d$ — діаметр уже дано, двійка не потрібна.',
    rozviazok: `$C = \\pi d = ${kPi(x)}$ см. Перевірка: радіус $${tdes(x * 5, 1)}$ см, $2\\pi \\cdot ${tdes(x * 5, 1)} = ${kPi(x)}$ ✓`,
  };
}

function radiusZaDovzhynoiu(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(3, 40);
  const R = des(k * 5, 1);
  return {
    pytannia: `Довжина кола дорівнює $${kPi(k)}$ см. Знайди його радіус.`,
    vidpovid: R,
    odynytsi: 'см',
    pidkazka: '$2\\pi R = C$: поділи довжину кола на $2\\pi$.',
    rozviazok: `$R = \\frac{C}{2\\pi} = \\frac{${kPi(k)}}{2\\pi} = ${tdes(k * 5, 1)}$ см. Перевірка: $2\\pi \\cdot ${tdes(k * 5, 1)} = ${kPi(k)}$ ✓`,
  };
}

function duha(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir(KUTY_DUHY);
    const R = r.chyslo(2, 30);
    if ((R * alfa) % 180) continue;
    const k = (R * alfa) / 180;
    if (k > 40) continue;
    return {
      pytannia: `Радіус кола $${R}$ см. Знайди довжину дуги, градусна міра якої $${alfa}°$.`,
      malunok: malDuha(alfa, { R: `${R} см`, duha: '?', kut: `${alfa}°` }),
      ...zPi('l', k),
      pidkazka: `Дуга в $${alfa}°$ — це $\\frac{${alfa}}{360}$ кола: $l = \\frac{\\pi R\\alpha}{180}$.`,
      rozviazok: `$l = \\frac{\\pi \\cdot ${R} \\cdot ${alfa}}{180} = ${kPi(k)}$ см. Перевірка: довжина кола $${kPi(2 * R)}$, а $${kPi(2 * R)} \\cdot \\frac{${alfa}}{360} = ${kPi(k)}$ ✓`,
    };
  }
}

// ——— Рівень 2 ———

function radiusZaDuhoiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir(KUTY_DUHY);
    const R = r.chyslo(2, 40);
    if ((R * alfa) % 180) continue;
    const k = (R * alfa) / 180;
    if (k > 40) continue;
    return {
      pytannia: `Довжина дуги кола дорівнює $${kPi(k)}$ см, а її градусна міра — $${alfa}°$. Знайди радіус кола.`,
      malunok: malDuha(alfa, { R: '?', duha: `${kPi(k).replace('\\pi', 'π')} см`, kut: `${alfa}°` }),
      vidpovid: R,
      odynytsi: 'см',
      pidkazka: 'Підстав відоме в $l = \\frac{\\pi R\\alpha}{180}$ і розв\'яжи рівняння відносно $R$.',
      rozviazok: `$\\frac{\\pi R \\cdot ${alfa}}{180} = ${kPi(k)}$, тож $R = \\frac{180 \\cdot ${k}}{${alfa}} = ${R}$ см. Перевірка: $\\frac{\\pi \\cdot ${R} \\cdot ${alfa}}{180} = ${kPi(k)}$ ✓`,
    };
  }
}

function miraZaDuhoiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const alfa = r.vybir(KUTY_DUHY);
    const R = r.chyslo(2, 40);
    if ((R * alfa) % 180) continue;
    const k = (R * alfa) / 180;
    if (k > 40) continue;
    const [p, q] = skorotyty(k, 2 * R);
    return {
      pytannia: `Радіус кола $${R}$ см, а довжина дуги — $${kPi(k)}$ см. Знайди градусну міру дуги.`,
      malunok: malDuha(alfa, { R: `${R} см`, duha: `${kPi(k).replace('\\pi', 'π')} см`, kut: '?' }),
      vidpovid: alfa,
      odynytsi: '°',
      pidkazka: `Яку частину кола становить дуга? Довжина всього кола $${kPi(2 * R)}$ см.`,
      rozviazok: `Довжина кола $2\\pi \\cdot ${R} = ${kPi(2 * R)}$ см, дуга становить $\\frac{${p}}{${q}}$ кола, тож $\\alpha = 360° \\cdot \\frac{${p}}{${q}} = ${alfa}°$. Перевірка: $\\frac{\\pi \\cdot ${R} \\cdot ${alfa}}{180} = ${kPi(k)}$ ✓`,
    };
  }
}

function zminaRadiusa(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const x = r.chyslo(2, 15);
    const zbilshyly = r.shans();
    const slovo = zbilshyly ? 'збільшиться' : 'зменшиться';
    return {
      pytannia: `Радіус кола ${zbilshyly ? 'збільшили' : 'зменшили'} на $${x}$ см. На скільки ${slovo} довжина кола?`,
      ...zPi('\\Delta C', 2 * x),
      pidkazka: 'Позначимо радіус $R$. Було $2\\pi R$, стало $2\\pi(R \\pm x)$ — знайди різницю.',
      rozviazok: `$2\\pi(R ${zbilshyly ? '+' : '-'} ${x}) = 2\\pi R ${zbilshyly ? '+' : '-'} ${kPi(2 * x)}$: довжина кола ${slovo} на $${kPi(2 * x)}$ см — однаково для будь-якого кола.`,
    };
  }
  const k = r.chyslo(2, 10);
  return {
    pytannia: `Радіус кола збільшили у ${k} ${mnozh(k, 'раз', 'рази', 'разів')}. У скільки разів збільшилась довжина кола?`,
    vidpovid: k,
    pidkazka: 'Довжина кола $C = 2\\pi R$ пропорційна радіусу.',
    rozviazok: `Було $2\\pi R$, стало $2\\pi \\cdot ${k}R = ${k} \\cdot 2\\pi R$ — у ${k} ${mnozh(k, 'раз', 'рази', 'разів')}. Це не площа: квадрата тут немає.`,
  };
}

// ——— Рівень 3 ———

function oberty(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const d = r.chyslo(8, 30);
    const N = r.chyslo(2, 12);
    return {
      pytannia: `Вантаж піднімають за допомогою блока діаметром $${d}$ см. На скільки підніметься вантаж за ${N} ${mnozh(N, 'оберт', 'оберти', 'обертів')} блока?`,
      ...zPi('h', N * d),
      pidkazka: 'За один оберт мотузка намотується на довжину кола блока: $C = \\pi d$.',
      rozviazok: `Один оберт — $${kPi(d)}$ см, а ${N} — $${N} \\cdot ${kPi(d)} = ${kPi(N * d)}$ см.`,
    };
  }
  for (;;) {
    const d = r.vybir([50, 60, 70, 80]);
    const N = 50 * r.chyslo(2, 20);
    if ((N * d * 314) % 10000) continue;
    const m = (N * d * 314) / 10000;
    return {
      pytannia: `Діаметр колеса $${d}$ см. Яку відстань проїде колесо за ${N} обертів? Вважай $\\pi \\approx 3{,}14$, відповідь дай у метрах.`,
      vidpovid: m,
      odynytsi: 'м',
      pidkazka: 'За один оберт колесо проходить довжину свого кола $C = \\pi d$.',
      rozviazok: `Один оберт: $3{,}14 \\cdot ${d} = ${des(314 * d, 2).replace(',', '{,}')}$ см. ${N} обертів: $${des(314 * d, 2).replace(',', '{,}')} \\cdot ${N} = ${m * 100}$ см, тобто $${m}$ м.`,
    };
  }
}

function khorda(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(1, 8);
  if (r.shans()) {
    const R = 3 * t;
    const bilsha = r.shans();
    return {
      pytannia: `Хорда $AB$ кола дорівнює його радіусу, $${R}$ см. Знайди довжину ${bilsha ? 'більшої' : 'меншої'} дуги $AB$.`,
      malunok: kolo({ tsentr: 'O', tochkaTsentru: true, naKoli: { A: 60, B: 120 }, vidrizky: [{ a: 'A', b: 'B', rysky: 1 }, { a: 'O', b: 'A', pidpys: `${R} см`, rysky: 1 }, { a: 'O', b: 'B', rysky: 1 }] }),
      ...zPi('l', bilsha ? 5 * t : t),
      pidkazka: 'Трикутник $AOB$ рівносторонній ($OA = OB = AB$), тож центральний кут $AOB = 60°$.',
      rozviazok: `$\\angle AOB = 60°$, менша дуга $\\frac{\\pi \\cdot ${R} \\cdot 60}{180} = ${kPi(t)}$ см${bilsha ? `, а більша — $360° - 60° = 300°$: $\\frac{\\pi \\cdot ${R} \\cdot 300}{180} = ${kPi(5 * t)}$ см` : ''}.`,
    };
  }
  const R = 2 * t + 2;
  return {
    pytannia: `Хорду $AB$ кола радіуса $${R}$ см видно з центра під прямим кутом. Знайди довжину меншої дуги $AB$.`,
    malunok: kolo({ tsentr: 'O', tochkaTsentru: true, naKoli: { A: 45, B: 135 }, vidrizky: [{ a: 'A', b: 'B' }, { a: 'O', b: 'A', pidpys: `${R} см` }, { a: 'O', b: 'B' }], priamiKuty: [['O', 'A', 'B']] }),
    ...zPi('l', R / 2),
    pidkazka: 'Центральний кут $AOB = 90°$ — це чверть кола.',
    rozviazok: `$l = \\frac{\\pi \\cdot ${R} \\cdot 90}{180} = ${kPi(R / 2)}$ см. Перевірка: довжина кола $${kPi(2 * R)}$, чверть — $${kPi(R / 2)}$ ✓`,
  };
}

const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]];

function kolaMnohokutnykiv(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['tryk', 'kvadrat', 'shest'] as const);
  if (vyd === 'tryk') {
    const [a, b, c] = r.vybir(TRIIKY);
    return {
      pytannia: `Катети прямокутного трикутника $${a}$ см і $${b}$ см. Знайди довжину кола, описаного навколо трикутника.`,
      ...zPi('C', c),
      pidkazka: 'Центр кола, описаного навколо прямокутного трикутника, — середина гіпотенузи, тож гіпотенуза — діаметр.',
      rozviazok: `Гіпотенуза $\\sqrt{${a * a} + ${b * b}} = \\sqrt{${c * c}} = ${c}$ см — це діаметр, тож $C = \\pi d = ${kPi(c)}$ см.`,
    };
  }
  const a = r.chyslo(2, 20);
  if (vyd === 'kvadrat') {
    return {
      pytannia: `Коло вписано в квадрат зі стороною $${a}$ см. Знайди довжину кола.`,
      ...zPi('C', a),
      pidkazka: 'Діаметр вписаного кола дорівнює стороні квадрата.',
      rozviazok: `$d = ${a}$ см, $C = \\pi d = ${kPi(a)}$ см.`,
    };
  }
  return {
    pytannia: `Коло описано навколо правильного шестикутника зі стороною $${a}$ см. Знайди довжину кола.`,
    ...zPi('C', 2 * a),
    pidkazka: 'У правильного шестикутника сторона дорівнює радіусу описаного кола.',
    rozviazok: `$R = a_6 = ${a}$ см, $C = 2\\pi \\cdot ${a} = ${kPi(2 * a)}$ см.`,
  };
}

function strilka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const L = r.chyslo(3, 15);
    const t = r.vybir([5, 10, 15, 20, 25, 30, 40, 45, 50]);
    if ((L * t) % 30) continue;
    const k = (L * t) / 30;
    return {
      pytannia: `Хвилинна стрілка годинника завдовжки $${L}$ см. Який шлях проходить її кінець за ${t} хвилин?`,
      ...zPi('l', k),
      pidkazka: 'За 60 хвилин стрілка обертається на $360°$, тож за 1 хвилину — на $6°$.',
      rozviazok: `За ${t} хв стрілка обертається на $6° \\cdot ${t} = ${6 * t}°$. Шлях кінця — дуга: $\\frac{\\pi \\cdot ${L} \\cdot ${6 * t}}{180} = ${kPi(k)}$ см.`,
    };
  }
}

export default {
  rivni: ['довжина кола й дуги, радіус за довжиною кола', 'радіус і градусна міра за дугою, зміна радіуса', 'колеса, хорди, кола многокутників, годинник'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([dovzhynaKola, radiusZaDovzhynoiu, duha, duha])(r);
    if (riven === 2) return r.vybir([radiusZaDuhoiu, miraZaDuhoiu, zminaRadiusa])(r);
    return r.vybir([oberty, khorda, kolaMnohokutnykiv, strilka])(r);
  },
} satisfies Henerator;
