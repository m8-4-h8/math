// Конус. Площа поверхні та об'єм (Істер, геометрія 9, § 32): бічна поверхня πrl (розгортка — сектор радіуса l), повна
// πr(l + r), об'єм — третина циліндра; відповідь — число у віконці □π. Невідомі радіус, висоту чи твірну знаходимо з
// прямокутного трикутника AOB. Пастки: твірна замість висоти, діаметр замість радіуса, конус без основи (ковпак,
// намет), у скільки разів. Рівень 3: обернені задачі, переплавлення в циліндр, тканина на намет, купа піску, маса.
import { kPi, raziv, skilky, tdes, VIKNO, zPi, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { konus, rozghortkaKonusa } from '../prostir.ts';

/** Пропорції малюнка: висота відносно радіуса в межах 0,8–2,8, щоб конус не був ні «тарілкою», ні «голкою». */
const vyglyad = (r: number, h: number) => ({ r: 1, h: Math.min(2.8, Math.max(0.8, h / r)) });
const vysotaKonusa = (r: number, l: number) => Math.sqrt(l * l - r * r);
/** Прямокутні трикутники з цілими сторонами: катет, катет, гіпотенуза. */
const TRIIKY = [
  [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41],
];
/** Конус із цілими радіусом, висотою і твірною; занадто плаский не беремо. */
function konusZTriiky(r: Vypadok) {
  for (;;) {
    const [a, b, l] = r.vybir(TRIIKY);
    const [rr, h] = r.shans() ? [a, b] : [b, a];
    if (rr <= 3 * h) return { rr, h, l, V: (rr * rr * h) / 3 };
  }
}
/** Округлення без сумнівів: дробова частина далеко від 0,5, тож проміжне округлення відповіді не змінить. */
const bezSumniviv = (x: number, zapas = 0.1) => Math.abs(x - Math.floor(x) - 0.5) > zapas;
/** «=», якщо число вийшло точним, інакше «≈». */
const znak = (tochne: number, okruhlene: number) => (Math.abs(tochne - okruhlene) < 1e-9 ? '=' : '\\approx');

// ——— Рівень 1 ———

/** Радіус і твірна, схожі на справжній конус: твірна в 1,2–3 рази довша за радіус. */
function radiusITvirna(r: Vypadok, doR = 12): [number, number] {
  const rr = r.chyslo(2, doR);
  return [rr, r.chyslo(Math.ceil(rr * 1.2), Math.max(8, Math.min(3 * rr, rr + 15)))];
}

function bichna(r: Vypadok): TrenZavdannia {
  const [rr, l] = radiusITvirna(r);
  return {
    pytannia: `Радіус основи конуса дорівнює $${rr}$ см, а твірна — $${l}$ см. Знайди площу бічної поверхні конуса.`,
    malunok: konus({ ...vyglyad(rr, vysotaKonusa(rr, l)), osnovy: true, pidpysy: { r: `${rr} см`, l: `${l} см` } }),
    ...zPi('S_{\\text{бічн}}', rr * l),
    pidkazka: 'Бічна поверхня конуса: $\\pi$ помножити на радіус основи і на твірну.',
    rozviazok: `$S_{\\text{бічн}} = \\pi r l = \\pi \\cdot ${rr} \\cdot ${l} = ${kPi(rr * l)}$ см².`,
  };
}

function obiem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [rr, h] = [r.chyslo(2, 10), r.chyslo(2, 20)];
    if ((rr * rr * h) % 3) continue;
    const V = (rr * rr * h) / 3;
    return {
      pytannia: `Радіус основи конуса дорівнює $${rr}$ см, а висота — $${h}$ см. Знайди об'єм конуса.`,
      malunok: konus({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: `${rr} см`, h: `${h} см` } }),
      ...zPi('V', V, 'см³'),
      pidkazka: 'Знайди об\'єм циліндра з такою самою основою і висотою ($\\pi r^2 h$). Конус — його третина.',
      rozviazok: `$V = \\frac{1}{3}\\pi r^2 h$. Циліндр мав би $\\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(rr * rr * h)}$, а конус — третину: $${rr * rr * h} : 3 = ${V}$, тож $V = ${kPi(V)}$ см³.`,
    };
  }
}

function povna(r: Vypadok): TrenZavdannia {
  const [rr, l] = radiusITvirna(r, 10);
  const [Sb, So] = [rr * l, rr * rr];
  return {
    pytannia: `Радіус основи конуса дорівнює $${rr}$ см, а твірна — $${l}$ см. На малюнку — розгортка конуса. Знайди площу повної поверхні.`,
    malunok: rozghortkaKonusa({ r: Math.min(0.6, Math.max(0.25, rr / l)), l: 1, pidpysy: { r: `${rr} см`, l: `${l} см` } }),
    ...zPi('S_{\\text{п.п.}}', Sb + So),
    pidkazka: 'Повна поверхня — сектор (бічна поверхня $\\pi r l$) і один круг-основа $\\pi r^2$.',
    rozviazok: `Сектор: $\\pi \\cdot ${rr} \\cdot ${l} = ${kPi(Sb)}$, основа: $\\pi \\cdot ${rr}^2 = ${kPi(So)}$. $S_{\\text{п.п.}} = ${kPi(Sb)} + ${kPi(So)} = ${kPi(Sb + So)}$ см². Перевірка: $\\pi r(l + r) = \\pi \\cdot ${rr} \\cdot ${l + rr} = ${kPi(Sb + So)}$ ✓`,
  };
}

function rozghortka(r: Vypadok): TrenZavdannia {
  const [rr, l] = radiusITvirna(r);
  const malunok = (pidpysy: { r?: string; l?: string; duha?: string }) => rozghortkaKonusa({ r: 0.4, l: 1, pidpysy });
  if (r.shans(0.7)) {
    return {
      pytannia: `Радіус основи конуса дорівнює $${rr}$ см, а твірна — $${l}$ см. Бічну поверхню розгорнули — вийшов сектор. Знайди довжину його дуги.`,
      malunok: malunok({ r: `${rr} см`, l: `${l} см`, duha: '?' }),
      ...zPi('C', 2 * rr, 'см'),
      pidkazka: 'Коли конус був складений, ця дуга лежала на колі основи.',
      rozviazok: `Дуга сектора — це коло основи: $2\\pi r = 2\\pi \\cdot ${rr} = ${kPi(2 * rr)}$ см.`,
    };
  }
  return {
    pytannia: `Радіус основи конуса дорівнює $${rr}$ см, а твірна — $${l}$ см. Бічну поверхню розгорнули — вийшов сектор. Знайди радіус цього сектора.`,
    malunok: malunok({ r: `${rr} см`, l: '?' }),
    vidpovid: l,
    odynytsi: 'см',
    pidkazka: 'Сторони сектора — це лінія розрізу. Уздовж якого відрізка розрізали конус?',
    rozviazok: `Конус розрізали по твірній, тож радіус сектора дорівнює твірній — $${l}$ см, а не радіусу основи.`,
  };
}

/** Конус і циліндр з рівними основами й висотами: 1 : 3. */
function tretyna(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 40);
  const shukaiemoKonus = r.shans();
  return {
    pytannia: `Конус і циліндр мають рівні основи та рівні висоти. Об'єм ${shukaiemoKonus ? 'циліндра' : 'конуса'} — $${kPi(shukaiemoKonus ? 3 * k : k)}$ см³. Знайди об'єм ${shukaiemoKonus ? 'конуса' : 'циліндра'}.`,
    malunok: konus({ r: 1, h: 1.6, osnovy: true, tsylindr: true }),
    ...zPi('V', shukaiemoKonus ? k : 3 * k, 'см³'),
    pidkazka: 'Воду з конуса переливають у такий циліндр. Скільки разів доведеться це зробити, щоб його наповнити?',
    rozviazok: shukaiemoKonus
      ? `Конус — третина циліндра: $${3 * k} : 3 = ${k}$, тож $V = ${kPi(k)}$ см³.`
      : `Циліндр утричі більший: $3 \\cdot ${k} = ${3 * k}$, тож $V = ${kPi(3 * k)}$ см³.`,
  };
}

const VIDRIZKY = {
  BA: ['твірна', 'Відрізок сполучає вершину $B$ з точкою $A$ кола основи — це твірна.'],
  BO: ['висота', 'Відрізок іде від вершини $B$ до центра основи $O$ під прямим кутом до неї — це висота.'],
  OA: ['радіус основи', 'Відрізок сполучає центр основи $O$ з точкою $A$ її кола — це радіус основи.'],
} as const;

function nazva(r: Vypadok): TrenZavdannia {
  const v = r.vybir(['BA', 'BO', 'OA'] as const);
  return {
    pytannia: 'На малюнку — конус. Як називають виділений відрізок?',
    malunok: konus({ r: 1, h: r.vybir([1.2, 1.5, 1.9]), osnovy: true, vydileno: v }),
    vidpovid: VIDRIZKY[v][0],
    varianty: ['твірна', 'висота', 'радіус основи'],
    pidkazka: 'Подивись, які дві точки він сполучає: вершину $B$, центр основи $O$ чи точку кола $A$.',
    rozviazok: VIDRIZKY[v][1],
  };
}

// ——— Рівень 2 ———

function cherezTrykutnyk(r: Vypadok): TrenZavdannia {
  const { rr, h, l, V } = konusZTriiky(r);
  const dano = r.vybir(['rh', 'lr', 'lh'] as const);
  const shcho = dano === 'lr' ? 'V' : dano === 'rh' ? r.vybir(['Sb', 'Sp'] as const) : r.vybir(['V', 'Sb'] as const);
  const UMOVA = {
    rh: `Радіус основи конуса дорівнює $${rr}$ см, а висота — $${h}$ см.`,
    lr: `Твірна конуса дорівнює $${l}$ см, а радіус основи — $${rr}$ см.`,
    lh: `Твірна конуса дорівнює $${l}$ см, а висота — $${h}$ см.`,
  };
  const KROK = {
    rh: `$l = \\sqrt{${rr}^2 + ${h}^2} = \\sqrt{${l * l}} = ${l}$ см.`,
    lr: `$h = \\sqrt{${l}^2 - ${rr}^2} = \\sqrt{${h * h}} = ${h}$ см.`,
    lh: `$r = \\sqrt{${l}^2 - ${h}^2} = \\sqrt{${rr * rr}} = ${rr}$ см.`,
  };
  const SPERSHU = { rh: 'твірну', lr: 'висоту', lh: 'радіус' };
  const SHCHO = {
    V: { nazva: 'об\'єм конуса', vid: zPi('V', V, 'см³'), krok: `$V = \\frac{1}{3}\\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(V)}$ см³.` },
    Sb: { nazva: 'площу бічної поверхні конуса', vid: zPi('S_{\\text{бічн}}', rr * l), krok: `$S_{\\text{бічн}} = \\pi \\cdot ${rr} \\cdot ${l} = ${kPi(rr * l)}$ см².` },
    Sp: {
      nazva: 'площу повної поверхні конуса',
      vid: zPi('S_{\\text{п.п.}}', rr * (l + rr)),
      krok: `$S_{\\text{п.п.}} = \\pi \\cdot ${rr} \\cdot (${l} + ${rr}) = ${kPi(rr * (l + rr))}$ см².`,
    },
  }[shcho];
  const pidpysy = { r: dano === 'lh' ? '?' : `${rr} см`, h: dano === 'lr' ? '?' : `${h} см`, l: dano === 'rh' ? '?' : `${l} см` };
  return {
    pytannia: `${UMOVA[dano]} Знайди ${SHCHO.nazva}.`,
    malunok: konus({ ...vyglyad(rr, h), osnovy: true, pidpysy }),
    ...SHCHO.vid,
    pidkazka: `Радіус, висота і твірна — сторони прямокутного трикутника, і твірна в ньому — гіпотенуза. Спершу знайди ${SPERSHU[dano]}.`,
    rozviazok: `${KROK[dano]} ${SHCHO.krok}`,
  };
}

function diametr(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    const [rr, l] = radiusITvirna(r, 10);
    return {
      pytannia: `Діаметр основи конуса дорівнює $${2 * rr}$ см, а твірна — $${l}$ см. Знайди площу бічної поверхні конуса.`,
      malunok: konus({ ...vyglyad(rr, vysotaKonusa(rr, l)), osnovy: true, pidpysy: { d: `${2 * rr} см`, l: `${l} см` } }),
      ...zPi('S_{\\text{бічн}}', rr * l),
      pidkazka: 'У формулі $\\pi r l$ стоїть радіус, а дано діаметр. Радіус — половина діаметра.',
      rozviazok: `$r = ${2 * rr} : 2 = ${rr}$ см, $S_{\\text{бічн}} = \\pi \\cdot ${rr} \\cdot ${l} = ${kPi(rr * l)}$ см².`,
    };
  }
  for (;;) {
    const [rr, h] = [r.chyslo(2, 10), r.chyslo(2, 20)];
    if ((rr * rr * h) % 3) continue;
    const V = (rr * rr * h) / 3;
    return {
      pytannia: `Діаметр основи конуса дорівнює $${2 * rr}$ см, а висота — $${h}$ см. Знайди об'єм конуса.`,
      malunok: konus({ ...vyglyad(rr, h), osnovy: true, pidpysy: { d: `${2 * rr} см`, h: `${h} см` } }),
      ...zPi('V', V, 'см³'),
      pidkazka: 'У формулі $\\frac{1}{3}\\pi r^2 h$ стоїть радіус, а дано діаметр. Радіус — половина діаметра.',
      rozviazok: `$r = ${2 * rr} : 2 = ${rr}$ см, $V = \\frac{1}{3}\\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(V)}$ см³.`,
    };
  }
}

/** Річ, у якої основа є або її немає: [умова, основа, радіус від–до, твірна від–до, одиниці, запитання]. */
const RECHI = [
  ['Святковий ковпак з картону має форму конуса', false, [7, 10], [20, 30], 'см', 'Скільки квадратних сантиметрів картону пішло на нього (без швів)?'],
  ['Лійка з жерсті має форму конуса', false, [5, 9], [11, 20], 'см', 'Скільки квадратних сантиметрів жерсті пішло на неї (без швів)?'],
  ['Паперовий стаканчик для води має форму конуса', false, [3, 5], [8, 12], 'см', 'Скільки квадратних сантиметрів паперу пішло на нього (без швів)?'],
  ['Намет без дна має форму конуса', false, [2, 3], [4, 6], 'м', 'Скільки квадратних метрів тканини пішло на нього (без швів)?'],
  ['Намет разом із дном має форму конуса', true, [2, 3], [4, 6], 'м', 'Скільки квадратних метрів тканини пішло на нього (без швів)?'],
  ['Дерев\'яний конус пофарбували з усіх боків', true, [3, 10], [12, 25], 'см', 'Знайди площу пофарбованої поверхні.'],
  ['Суцільну сталеву деталь у формі конуса вкрили лаком повністю', true, [3, 9], [10, 20], 'см', 'Знайди площу вкритої лаком поверхні.'],
] as const;

function zOsnovoiuChyBez(r: Vypadok): TrenZavdannia {
  const [umova, osnova, mezhiR, mezhiL, od, zapytannia] = r.vybir(RECHI);
  const [rr, l] = [r.chyslo(mezhiR[0], mezhiR[1]), r.chyslo(mezhiL[0], mezhiL[1])];
  const Sb = rr * l;
  const S = osnova ? Sb + rr * rr : Sb;
  return {
    pytannia: `${umova}: радіус основи — $${rr}$ ${od}, твірна — $${l}$ ${od}. ${zapytannia}`,
    malunok: konus({ ...vyglyad(rr, vysotaKonusa(rr, l)), pidpysy: { r: `${rr} ${od}`, l: `${l} ${od}` } }),
    ...zPi('S', S, `${od}²`),
    pidkazka: 'Уяви цю річ: основа закрита чи відкрита? Закрита — повна поверхня $\\pi r(l + r)$, відкрита — лише бічна $\\pi r l$.',
    rozviazok: osnova
      ? `Основа закрита, тож потрібна повна поверхня: $\\pi \\cdot ${rr} \\cdot (${l} + ${rr}) = ${kPi(S)}$ ${od}².`
      : `Основи немає, тож потрібна лише бічна поверхня: $\\pi \\cdot ${rr} \\cdot ${l} = ${kPi(S)}$ ${od}².`,
  };
}

function razy(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 5);
  const vyd = r.vybir(['rV', 'hV', 'rS', 'lS'] as const);
  const [shcho, inshe] = { rV: ['Радіус основи', 'висоту'], hV: ['Висоту', 'радіус основи'], rS: ['Радіус основи', 'твірну'], lS: ['Твірну', 'радіус основи'] }[vyd];
  const obiemna = vyd === 'rV' || vyd === 'hV';
  return {
    pytannia: `${shcho} конуса збільшили в $${k}$ ${raziv(k)}, а ${inshe} не змінили. У скільки разів ${obiemna ? 'збільшився об\'єм конуса' : 'збільшилася площа бічної поверхні конуса'}?`,
    vidpovid: vyd === 'rV' ? k * k : k,
    pidkazka: `Подивись, у якому степені змінена величина входить у ${obiemna ? '$\\frac{1}{3}\\pi r^2 h$' : '$\\pi r l$'}.`,
    rozviazok: {
      rV: `$\\frac{1}{3}\\pi (${k}r)^2 h = ${k * k} \\cdot \\frac{1}{3}\\pi r^2 h$ — радіус у квадраті, тож у $${k * k}$ ${raziv(k * k)}, а не в $${k}$.`,
      hV: `$\\frac{1}{3}\\pi r^2 \\cdot ${k}h = ${k} \\cdot \\frac{1}{3}\\pi r^2 h$ — у $${k}$ ${raziv(k)}.`,
      rS: `$\\pi \\cdot ${k}r \\cdot l = ${k} \\cdot \\pi r l$ — у $${k}$ ${raziv(k)}.`,
      lS: `$\\pi r \\cdot ${k}l = ${k} \\cdot \\pi r l$ — у $${k}$ ${raziv(k)}.`,
    }[vyd],
  };
}

function obertannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(2, 12), r.chyslo(2, 12)];
    if (a === b || (a * b) % 3) continue;
    const [Va, Vb] = [(b * b * a) / 3, (a * a * b) / 3]; // навколо a: висота a, радіус b
    if (r.shans(0.6)) {
      return {
        pytannia: `Прямокутний трикутник з катетами $${a}$ см і $${b}$ см обертають навколо катета $${a}$ см. Знайди об'єм утвореного конуса.`,
        malunok: konus({ r: 1, h: 1.4, trykutnyk: true }),
        ...zPi('V', Va, 'см³'),
        pidkazka: `Катет $${a}$ см, навколо якого обертають, стає висотою, а другий катет — радіусом основи.`,
        rozviazok: `$h = ${a}$ см, $r = ${b}$ см: $V = \\frac{1}{3}\\pi \\cdot ${b}^2 \\cdot ${a} = ${kPi(Va)}$ см³.`,
      };
    }
    const [m, n] = a < b ? [a, b] : [b, a];
    return {
      pytannia: `Прямокутний трикутник з катетами $${m}$ см і $${n}$ см обертають навколо одного з катетів — виходить конус. Навколо якого катета треба обертати, щоб об'єм був більшим?`,
      vidpovid: `навколо катета ${m} см`,
      varianty: [`навколо катета ${m} см`, `навколо катета ${n} см`, 'однаково'],
      pidkazka: 'Катет, навколо якого обертають, стає висотою, а другий — радіусом. Порахуй обидва об\'єми.',
      rozviazok: `Навколо $${m}$: $r = ${n}$, $V = \\frac{1}{3}\\pi \\cdot ${n}^2 \\cdot ${m} = ${kPi(Math.max(Va, Vb))}$. Навколо $${n}$: $r = ${m}$, $V = \\frac{1}{3}\\pi \\cdot ${m}^2 \\cdot ${n} = ${kPi(Math.min(Va, Vb))}$. Більший об'єм — навколо меншого катета: радіус входить у квадраті.`,
    };
  }
}

/** Твірна — гіпотенуза, тож вона довша і за висоту, і за радіус. */
function chyIsnuie(r: Vypadok): TrenZavdannia {
  const isnuie = r.shans();
  const [m, n] = r.rizni(2, 4, 20).sort((x, y) => x - y);
  const [l, x] = isnuie ? [n, m] : [m, n];
  const [nazvaX, znakhidnyi] = r.vybir([['висота', 'висоту'], ['радіус основи', 'радіус']] as const);
  return {
    pytannia: `Чи існує конус, у якого твірна дорівнює $${l}$ см, а ${nazvaX} — $${x}$ см?`,
    vidpovid: isnuie ? 'Так' : 'Ні',
    varianty: ['Так', 'Ні'],
    pidkazka: 'Радіус, висота і твірна — сторони прямокутного трикутника. Котра з них найдовша?',
    rozviazok: isnuie
      ? `Твірна — гіпотенуза, вона має бути найдовшою. $${l} > ${x}$ — такий конус існує.`
      : `Твірна — гіпотенуза, вона завжди довша за ${znakhidnyi}. Тут $${l} < ${x}$ — такого конуса немає.`,
  };
}

// ——— Рівень 3 ———

function obernena(r: Vypadok): TrenZavdannia {
  const { rr, h, l, V } = konusZTriiky(r);
  const vyd = r.vybir(['V', 'Sb', 'Sp'] as const);
  if (vyd === 'V') {
    const povnu = r.shans();
    const S = povnu ? rr * (l + rr) : rr * l;
    return {
      pytannia: `Об'єм конуса дорівнює $${kPi(V)}$ см³, а висота — $${h}$ см. Знайди площу ${povnu ? 'повної' : 'бічної'} поверхні конуса.`,
      malunok: konus({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: '?', h: `${h} см`, l: '?' } }),
      ...zPi(povnu ? 'S_{\\text{п.п.}}' : 'S_{\\text{бічн}}', S),
      pidkazka: 'З формули об\'єму знайди радіус: $r^2 = 3V : (\\pi h)$. Потім твірну — за теоремою Піфагора.',
      rozviazok: `$r^2 = 3 \\cdot ${V} : ${h} = ${rr * rr}$, $r = ${rr}$ см. $l = \\sqrt{${rr}^2 + ${h}^2} = ${l}$ см. ${povnu ? `$S_{\\text{п.п.}} = \\pi \\cdot ${rr} \\cdot (${l} + ${rr}) = ${kPi(S)}$` : `$S_{\\text{бічн}} = \\pi \\cdot ${rr} \\cdot ${l} = ${kPi(S)}$`} см².`,
    };
  }
  const Sb = rr * l;
  const Sp = rr * (l + rr);
  return {
    pytannia: vyd === 'Sb'
      ? `Площа бічної поверхні конуса дорівнює $${kPi(Sb)}$ см², а твірна — $${l}$ см. Знайди об'єм конуса.`
      : `Площа повної поверхні конуса дорівнює $${kPi(Sp)}$ см², а радіус основи — $${rr}$ см. Знайди об'єм конуса.`,
    malunok: konus({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: vyd === 'Sb' ? '?' : `${rr} см`, h: '?', l: vyd === 'Sb' ? `${l} см` : '?' } }),
    ...zPi('V', V, 'см³'),
    pidkazka: vyd === 'Sb'
      ? 'З $\\pi r l$ знайди радіус, а потім висоту — катет прямокутного трикутника з гіпотенузою $l$.'
      : 'З $\\pi r(l + r)$ знайди суму $l + r$, далі твірну, а потім висоту за теоремою Піфагора.',
    rozviazok: `${vyd === 'Sb' ? `$r = ${Sb} : ${l} = ${rr}$ см.` : `$l + r = ${Sp} : ${rr} = ${l + rr}$, $l = ${l + rr} - ${rr} = ${l}$ см.`} $h = \\sqrt{${l}^2 - ${rr}^2} = ${h}$ см. $V = \\frac{1}{3}\\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(V)}$ см³.`,
  };
}

function pereplavka(r: Vypadok): TrenZavdannia {
  const metal = r.vybir(['Свинцевий', 'Мідний', 'Олов\'яний', 'Алюмінієвий']);
  const vyd = r.vybir(['konusVTsylindr', 'tsylindrVKonus', 'toiSamyiRadius'] as const);
  if (vyd === 'konusVTsylindr') {
    const k = r.chyslo(1, 8);
    const rr = 3 * k;
    return {
      pytannia: `${metal} конус з радіусом основи $${rr}$ см переплавили в циліндр такої самої висоти. Знайди радіус $R$ основи циліндра.`,
      vyraz: '$R = \\square\\sqrt{3}$ см',
      vidpovid: k,
      nevidome: VIKNO,
      pidkazka: 'Об\'єм не змінився: $\\frac{1}{3}\\pi r^2 h = \\pi R^2 h$. Скороти однакове і знайди $R^2$.',
      rozviazok: `$R^2 = \\frac{1}{3} \\cdot ${rr}^2 = ${(rr * rr) / 3}$, $R = \\sqrt{${(rr * rr) / 3}} = ${k === 1 ? '' : k}\\sqrt{3}$ см.`,
    };
  }
  if (vyd === 'tsylindrVKonus') {
    const R = r.chyslo(2, 12);
    return {
      pytannia: `${metal} циліндр з радіусом основи $${R}$ см переплавили в конус такої самої висоти. Знайди радіус $r$ основи конуса.`,
      vyraz: '$r = \\square\\sqrt{3}$ см',
      vidpovid: R,
      nevidome: VIKNO,
      pidkazka: 'Об\'єм не змінився: $\\frac{1}{3}\\pi r^2 h = \\pi R^2 h$. Скороти однакове і знайди $r^2$.',
      rozviazok: `$r^2 = 3 \\cdot ${R}^2 = ${3 * R * R}$, $r = \\sqrt{${3 * R * R}} = ${R}\\sqrt{3}$ см.`,
    };
  }
  const x = r.chyslo(2, 12);
  const zKonusa = r.shans();
  return {
    pytannia: zKonusa
      ? `${metal} конус заввишки $${3 * x}$ см переплавили в циліндр з такою самою основою. Знайди висоту циліндра.`
      : `${metal} циліндр заввишки $${x}$ см переплавили в конус з такою самою основою. Знайди висоту конуса.`,
    vidpovid: zKonusa ? x : 3 * x,
    odynytsi: 'см',
    pidkazka: 'Об\'єм і основа ті самі. Конус з такою самою висотою був би втричі меншим за циліндр — як це виправити висотою?',
    rozviazok: zKonusa
      ? `$\\frac{1}{3} S \\cdot ${3 * x} = S \\cdot H$, тож $H = ${3 * x} : 3 = ${x}$ см.`
      : `$S \\cdot ${x} = \\frac{1}{3} S \\cdot h$, тож $h = 3 \\cdot ${x} = ${3 * x}$ см.`,
  };
}

function zShvamy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const namet = r.shans();
    // Радіус і твірна — у десятих метра (намет) або в цілих сантиметрах (лійка).
    const [r10, l10] = namet ? [r.vybir([15, 18, 20, 25, 30]), r.vybir([25, 30, 35, 40, 45, 50])] : [10 * r.chyslo(5, 9), 10 * r.chyslo(12, 22)];
    if (l10 < 1.3 * r10) continue;
    const p = r.vybir([2, 4, 5, 6, 10]);
    const S = (314 * r10 * l10) / 10000; // площа без швів
    const zShvy = (314 * r10 * l10 * (100 + p)) / 1000000;
    const [vid, krat] = namet ? [Math.round(zShvy * 10), 10] : [Math.round(zShvy), 1];
    if (!bezSumniviv(zShvy * krat)) continue;
    const [tr, tl, od] = [tdes(r10, 1), tdes(l10, 1), namet ? 'м' : 'см'];
    const d = tdes(2 * r10, 1);
    return {
      pytannia: namet
        ? `Намет без дна має форму конуса: діаметр основи $${d}$ м, твірна $${tl}$ м. Скільки квадратних метрів тканини треба, якщо на шви додають ще $${p}\\,\\%$? Візьми $\\pi \\approx 3{,}14$ і округли до десятих.`
        : `Лійка з жерсті має форму конуса: діаметр $${d}$ см, твірна $${tl}$ см. Скільки квадратних сантиметрів жерсті треба, якщо на шви додають ще $${p}\\,\\%$? Візьми $\\pi \\approx 3{,}14$ і округли до цілих.`,
      malunok: konus({ ...vyglyad(r10, vysotaKonusa(r10, l10)), pidpysy: { d: `${d.replace('{,}', ',')} ${od}`, l: `${tl.replace('{,}', ',')} ${od}` } }),
      vidpovid: tdes(vid, namet ? 1 : 0).replace('{,}', ','),
      odynytsi: `${od}²`,
      pidkazka: `Радіус — половина діаметра. Основи немає, тож потрібна $\\pi r l$, а потім помнож на $${tdes(100 + p, 2)}$.`,
      rozviazok: `$r = ${d} : 2 = ${tr}$ ${od}, $S_{\\text{бічн}} \\approx 3{,}14 \\cdot ${tr} \\cdot ${tl} = ${tdes(Math.round(S * 10000), 4)}$ ${od}². Зі швами: $${tdes(Math.round(S * 10000), 4)} \\cdot ${tdes(100 + p, 2)} ${znak(zShvy * krat, vid)} ${tdes(vid, namet ? 1 : 0)}$ ${od}².`,
    };
  }
}

/** Насипані матеріали: [родовий відмінок, т/м³ у десятих, [радіус, висота] в десятих метра]. */
const KUPY = [
  ['піску', 16, [[20, 12], [25, 15], [30, 18], [30, 20], [40, 24], [40, 25], [45, 30], [50, 30]]],
  ['щебеню', 14, [[20, 15], [30, 20], [30, 21], [40, 28], [45, 30], [50, 35]]],
  ['зерна', 8, [[30, 15], [40, 20], [50, 25], [60, 30]]],
] as const;

function kupa(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [choho, gust, rozmiry] = r.vybir(KUPY);
    const [r10, h10] = r.vybir(rozmiry);
    const vantazh = r.vybir([5, 8, 10, 15, 20]);
    const reisy = (pi: number) => (pi * (r10 / 10) ** 2 * (h10 / 10) * (gust / 10)) / 3 / vantazh;
    const n = Math.ceil(reisy(3.14));
    // Відповідь не має залежати від того, скільки знаків π узяли і як округлили проміжні числа.
    if (n < 2 || n > 12 || Math.ceil(reisy(Math.PI) + 0.03) !== n || Math.ceil(reisy(3.14) - 0.03) !== n) continue;
    const V = (3.14 * (r10 / 10) ** 2 * (h10 / 10)) / 3;
    const m = (V * gust) / 10;
    const obkhvat = r.shans();
    const [tr, th] = [tdes(r10, 1), tdes(h10, 1)];
    return {
      pytannia: `Купа ${choho} має форму конуса заввишки $${th}$ м, ${obkhvat ? `а довжина кола її основи — $${tdes(628 * r10, 3)}$ м` : `а діаметр її основи — $${tdes(2 * r10, 1)}$ м`}. Маса $1$ м³ ${choho} — $${tdes(gust, 1)}$ т. За скільки рейсів вивезе купу самоскид, який бере $${vantazh}$ т? Візьми $\\pi \\approx 3{,}14$.`,
      vidpovid: n,
      pidkazka: `${obkhvat ? 'Радіус — з довжини кола: $r = C : (2\\pi)$.' : 'Радіус — половина діаметра.'} Далі об'єм, маса і ділення на вантажопідйомність. Неповний рейс — теж рейс.`,
      rozviazok: `$r = ${obkhvat ? `${tdes(628 * r10, 3)} : 6{,}28` : `${tdes(2 * r10, 1)} : 2`} = ${tr}$ м. $V \\approx 3{,}14 \\cdot ${tr}^2 \\cdot ${th} : 3 \\approx ${tdes(Math.round(V * 100), 2)}$ м³, маса $\\approx ${tdes(Math.round(m * 10), 1)}$ т. $${tdes(Math.round(m * 10), 1)} : ${vantazh} \\approx ${tdes(Math.round((m / vantazh) * 100), 2)}$, тож ${skilky(n, 'рейс', 'рейси', 'рейсів')}.`,
    };
  }
}

const METALY = [['алюмінієвий', 'алюмінію', 27], ['сталевий', 'сталі', 78], ['мідний', 'міді', 89], ['свинцевий', 'свинцю', 113]] as const;

function masa(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [yakyi, choho, gust] = r.vybir(METALY);
    const cherezTvirnu = r.shans();
    const [rr, h, l] = cherezTvirnu ? r.vybir([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]]) : [r.chyslo(2, 6), r.chyslo(3, 12), 0];
    if ((rr * rr * h) % 3) continue;
    const k = (rr * rr * h) / 3;
    const m = (314 * k * gust) / 1000;
    if (!bezSumniviv(m)) continue;
    return {
      pytannia: `Суцільний ${yakyi} конус має радіус основи $${rr}$ см і ${cherezTvirnu ? `твірну $${l}$` : `висоту $${h}$`} см. Густина ${choho} — $${tdes(gust, 1)}$ г/см³. Знайди масу конуса. Візьми $\\pi \\approx 3{,}14$ і округли до цілих грамів.`,
      malunok: konus({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: `${rr} см`, ...(cherezTvirnu ? { l: `${l} см`, h: '?' } : { h: `${h} см` }) } }),
      vidpovid: Math.round(m),
      odynytsi: 'г',
      pidkazka: `${cherezTvirnu ? 'Висоту знайди за теоремою Піфагора. ' : ''}Маса — густина, помножена на об'єм.`,
      rozviazok: `${cherezTvirnu ? `$h = \\sqrt{${l}^2 - ${rr}^2} = ${h}$ см. ` : ''}$V = \\frac{1}{3}\\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(k)} \\approx ${tdes(314 * k, 2)}$ см³. Маса: $${tdes(gust, 1)} \\cdot ${tdes(314 * k, 2)} ${znak(m, Math.round(m))} ${tdes(Math.round(m), 0)}$ г.`,
    };
  }
}

export default {
  rivni: ['бічна, повна поверхня й об\'єм', 'через трикутник, діаметр, основа є чи ні', 'обернені й прикладні задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([bichna, bichna, obiem, obiem, povna, rozghortka, tretyna, nazva])(r);
    if (riven === 2) return r.vybir([cherezTrykutnyk, cherezTrykutnyk, cherezTrykutnyk, diametr, zOsnovoiuChyBez, zOsnovoiuChyBez, razy, obertannia, chyIsnuie])(r);
    return r.vybir([obernena, obernena, pereplavka, zShvamy, kupa, masa])(r);
  },
} satisfies Henerator;
