// Перетворення графіків уздовж осі x (програма НУШ для 10 класу, додаткові теми; у підручнику Істера їх немає): куди переходить
// точка для f(kx), f(x/k), f(−x), який це стиск чи розтяг, формула за описом і за малюнком, швидкість відео; f(|x|) поруч із
// |f(x)|, −f(x) та f(−x) на малюнку, кількість нулів, область визначення, значення; кілька кроків: f(kx + c), зсув після винесення
// множника, нуль, область визначення, початок графіка √(kx + c) + n, y = |kx + c| на малюнку.
import { ch, des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz } from '../alhebra.ts';
import { FORMULA, liniinyi, TEKST } from '../irratsionalni.ts';
import { lamana, peretvoryty, uKRaziv, VYDY, type Vuzly } from '../peretvorennia-x.ts';
import { hrafikSvg } from '../sitka.ts';

const lin = (k: number, c: number) => liniinyi(k, c, FORMULA);
const linT = (k: number, c: number) => liniinyi(k, c, TEKST);
/** «удвічі», «утричі»… */
const RAZY: Record<number, string> = { 2: 'удвічі', 3: 'утричі', 4: 'учетверо', 5: "уп'ятеро" };
const parT = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const parF = (x: number, y: number) => `(${tz(x)}; ${tz(y)})`;

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

// ——— Рівень 1: множник і мінус біля x ———

function tochka(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['stysk', 'stysk', 'roztiah', 'minus'] as const);
  const k = r.chyslo(2, 5);
  const b = r.krim(-9, 9, [0]);
  const nova = vyd === 'roztiah' ? k * r.krim(-6, 6, [0]) : r.krim(vyd === 'minus' ? -12 : -8, vyd === 'minus' ? 12 : 8, [0]);
  const a = vyd === 'stysk' ? k * nova : vyd === 'roztiah' ? nova / k : -nova;
  const useredyni = vyd === 'stysk' ? `${k}x` : vyd === 'roztiah' ? `\\frac{x}{${k}}` : '-x';
  const f = vyd === 'roztiah' ? `f\\left(${useredyni}\\right)` : `f(${useredyni})`;
  const shcho = vyd === 'stysk' ? `стиск до осі $y$ ${RAZY[k]}` : vyd === 'roztiah' ? `розтяг від осі $y$ ${RAZY[k]}` : 'відображення відносно осі $y$';
  return {
    pytannia: `Точка $${parF(a, b)}$ лежить на графіку $y = f(x)$. Яку абсцису має відповідна точка графіка $y = ${f}$?`,
    vidpovid: ch(nova),
    pidkazka: `Щоб значення було те саме, усередину має потрапити ${ch(a)}. При якому x так буде?`,
    rozviazok: `$${useredyni} = ${tz(a)}$, тож $x = ${tz(nova)}$. Ордината лишається $${tz(b)}$. Це ${shcho}.`,
  };
}

type Diia = 'stX' | 'roX' | 'stY' | 'roY';
const DII: Record<Diia, { opys: (k: number) => string; tex: (k: number) => string; tekst: (k: number) => string; chomu: (k: number) => string }> = {
  stX: {
    opys: (k) => `стиснути до осі y ${RAZY[k]}`,
    tex: (k) => `f(${k}x)`,
    tekst: (k) => `y = f(${k}x)`,
    chomu: (k) => `Множник стоїть біля $x$, тож змінюються абсциси, і то навпаки: їх ділимо на $${k}$`,
  },
  roX: {
    opys: (k) => `розтягнути від осі y ${RAZY[k]}`,
    tex: (k) => `f\\left(\\frac{x}{${k}}\\right)`,
    tekst: (k) => `y = f(x/${k})`,
    chomu: (k) => `Аргумент поділили на $${k}$, тож абсциси змінюються навпаки: їх множимо на $${k}$`,
  },
  roY: {
    opys: (k) => `розтягнути від осі x ${RAZY[k]}`,
    tex: (k) => `${k}f(x)`,
    tekst: (k) => `y = ${k}f(x)`,
    chomu: (k) => `Множник стоїть перед $f$, тож змінюються ординати: їх множимо на $${k}$`,
  },
  stY: {
    opys: (k) => `стиснути до осі x ${RAZY[k]}`,
    tex: (k) => `\\frac{1}{${k}}f(x)`,
    tekst: (k) => `y = f(x)/${k}`,
    chomu: (k) => `Множник стоїть перед $f$, тож змінюються ординати: їх ділимо на $${k}$`,
  },
};
const VSI_DII = Object.keys(DII) as Diia[];
const diia = (r: Vypadok) => r.vybir<Diia>(['stX', 'stX', 'roX', 'roX', 'stY', 'roY']);
const PIDKAZKA_DII = 'Де стоїть множник? Біля x він змінює абсциси, і то навпаки. Перед f він змінює ординати.';

function yakDistaty(r: Vypadok): TrenZavdannia {
  const [d, k] = [diia(r), r.chyslo(2, 5)];
  if (r.shans(0.2)) {
    const zovni = r.shans();
    const [vidnosnoX, vidnosnoY] = ['відобразити відносно осі x', 'відобразити відносно осі y'];
    const pravylna = zovni ? vidnosnoX : vidnosnoY;
    return {
      pytannia: `Як дістати графік $y = ${zovni ? '-f(x)' : 'f(-x)'}$ з графіка $y = f(x)$?`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, [vidnosnoX, vidnosnoY, 'зсунути на 1 вліво', 'зсунути на 1 вниз']),
      pidkazka: 'Що змінює мінус: аргумент чи значення функції?',
      rozviazok: zovni
        ? 'Мінус стоїть перед $f$, тож значення змінюють знак: точка $(2; 3)$ переходить у $(2; -3)$. Це відображення відносно осі $x$.'
        : 'Мінус стоїть біля $x$, тож абсциси змінюють знак: точка $(2; 3)$ переходить у $(-2; 3)$. Це відображення відносно осі $y$.',
    };
  }
  const pravylna = DII[d].opys(k);
  return {
    pytannia: `Як дістати графік $y = ${DII[d].tex(k)}$ з графіка $y = f(x)$?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, VSI_DII.map((v) => DII[v].opys(k))),
    pidkazka: PIDKAZKA_DII,
    rozviazok: `${DII[d].chomu(k)}. Отже, графік треба ${pravylna}.`,
  };
}

function formulaZaOpysom(r: Vypadok): TrenZavdannia {
  const [d, k] = [diia(r), r.chyslo(2, 5)];
  const pravylna = DII[d].tekst(k);
  const opys = { stX: 'стиснули до осі y', roX: 'розтягнули від осі y', stY: 'стиснули до осі x', roY: 'розтягнули від осі x' }[d].replace(/([xy])$/, '$$$1$$');
  return {
    pytannia: `Графік $y = f(x)$ ${opys} ${RAZY[k]}. Яка формула нового графіка?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, VSI_DII.map((v) => DII[v].tekst(k))),
    pidkazka: 'Що змінюється в точок: абсциси чи ординати? Абсциси змінює множник біля x, і то навпаки.',
    rozviazok: `${DII[d].chomu(k)}. Тому ${pravylna}.`,
  };
}

/** Швидкість відео чи подкасту: момент T на швидкості ×k настає в T : k. [k у сотих, T = крок · n]. */
const SHVYDKOSTI = [
  [125, 5],
  [150, 3],
  [200, 2],
  [50, 1],
  [75, 3],
] as const;
function shvydkist(r: Vypadok): TrenZavdannia {
  const [k, krok] = r.vybir(SHVYDKOSTI);
  const n = r.chyslo(Math.ceil(12 / krok), Math.floor((k < 100 ? 45 : 88) / krok));
  const T = krok * n;
  const nova = (T * 100) / k;
  const sh = `$\\times ${tdes(k, 2)}$`;
  const pidkazka = k > 100 ? 'Швидкість більша, тож часу треба менше.' : 'Швидкість менша, тож часу треба більше.';
  const dil = `${T} : ${tdes(k, 2)} = ${nova}`;
  const vyd = r.vybir(['moment', 'moment', 'tryvalist', 'navpaky'] as const);
  if (vyd === 'moment')
    return {
      pytannia: `У записі матчу гол забито на ${T}-й хвилині. Запис дивляться на швидкості ${sh}. На якій хвилині перегляду побачать гол?`,
      vidpovid: nova,
      pidkazka,
      rozviazok: `За $t$ хвилин минає $${tdes(k, 2)}t$ хвилин запису. $${tdes(k, 2)}t = ${T}$, тож $t = ${dil}$.`,
    };
  if (vyd === 'tryvalist')
    return {
      pytannia: `Лекція триває ${T} хв. Скільки хвилин її слухатимуть на швидкості ${sh}?`,
      vidpovid: nova,
      odynytsi: 'хв',
      pidkazka,
      rozviazok: `Час змінюється навпаки: ділимо на швидкість. $${dil}$ хв.`,
    };
  return {
    pytannia: `На швидкості ${sh} подкаст прослухали за ${nova} хв. Скільки хвилин він триває на звичайній швидкості?`,
    vidpovid: T,
    odynytsi: 'хв',
    pidkazka: `За кожну хвилину минає ${des(k, 2)} хвилини запису.`,
    rozviazok: `$${nova} \\cdot ${tdes(k, 2)} = ${T}$ хв. Перевірка: $${dil}$ ✓`,
  };
}

const VIKNO = { xMin: -8, xMax: 8, yMin: -4, yMax: 5 };
const vershyny = (v: Vuzly) => v.map(([x, y]) => `(${des(Math.round(x * 100), 2)}; ${des(Math.round(y * 100), 2)})`).join(', ');
const malunokLamanykh = (stara: Vuzly, nova: Vuzly) =>
  hrafikSvg(VIKNO, [{ vuzly: stara, punktyr: true }, { vuzly: nova, kintsi: true }], `Пунктиром ламана — графік y = f(x) з вершинами ${vershyny(stara)}. Суцільною лінією новий графік з вершинами ${vershyny(nova)}`);
/** Абсциси за зростанням з кроком `krok` у межах ±`mezha` і ординати, у яких сусідні різні. */
function vypadkovaLamana(r: Vypadok, skilky: number, mezha: number, krok: number, ordynaty: number[]): Vuzly {
  const xs = r.peremishaty(Array.from({ length: (2 * mezha) / krok + 1 }, (_, i) => i * krok - mezha)).slice(0, skilky).sort((p, q) => p - q);
  const v: Vuzly = [];
  for (const x of xs) v.push([x, r.vybir(ordynaty.filter((y) => y !== v[v.length - 1]?.[1]))]);
  return v;
}

function formulaZMalunka(r: Vypadok): TrenZavdannia {
  const d = r.vybir<Diia>(['stX', 'stX', 'roX', 'roX', 'roY', 'stY']);
  for (;;) {
    const stara = vypadkovaLamana(r, 5, d === 'roX' ? 4 : 8, d === 'stX' ? 2 : 1, d === 'roY' ? [-2, -1, 0, 1, 2] : d === 'stY' ? [-4, -2, 0, 2, 4] : [-3, -2, -1, 1, 2, 3, 4]);
    const nova = (v: Diia): Vuzly => (v === 'stX' ? uKRaziv(stara, 2) : v === 'roX' ? uKRaziv(stara, 0.5) : stara.map(([x, y]) => [x, v === 'roY' ? 2 * y : y / 2]));
    const [xs, ys] = [stara.map(([x]) => x), stara.map(([, y]) => y)];
    // Ламана має бути достатньо широка й висока, щоб зміну було видно.
    if (xs[4] - xs[0] < (d === 'roX' ? 6 : 10) || Math.max(...ys) - Math.min(...ys) < 3) continue;
    const pravylna = DII[d].tekst(2);
    const X = d === 'stX' || d === 'roX';
    return {
      malunok: malunokLamanykh(stara, nova(d)),
      pytannia: 'Пунктиром — графік $y = f(x)$, суцільною лінією — графік, який дістали з нього. Яка формула нового графіка?',
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, VSI_DII.map((v) => DII[v].tekst(2))),
      pidkazka: 'Простеж за однією вершиною. Що в неї змінилося: абсциса чи ордината? У скільки разів?',
      rozviazok: `${X ? 'Висота вершин та сама, змінилися абсциси' : 'Абсциси вершин ті самі, змінилися висоти'}: графік ${d === 'stX' ? 'удвічі вужчий' : d === 'roX' ? 'удвічі ширший' : d === 'roY' ? 'удвічі вищий' : 'удвічі нижчий'}. ${X ? 'Множник біля $x$ діє навпаки' : 'Множник стоїть перед $f$'}, тож ${pravylna}.`,
    };
  }
}

// ——— Рівень 2: модуль, область визначення, нулі ———

function minusChyModul(r: Vypadok): TrenZavdannia {
  for (;;) {
    const stara = vypadkovaLamana(r, 5, 7, 1, [-3, -2, -1, 1, 2, 3, 4]);
    const [x0, x4] = [stara[0][0], stara[4][0]];
    // Потрібні обидва боки від осі y й обидва боки від осі x.
    if (x0 > -4 || x4 < 4 || stara.some(([x]) => x === 0) || !stara.some(([x, y]) => x > 0 && y < 0) || !stara.some(([, y]) => y > 0)) continue;
    const novi = VYDY.map(({ vyd, nazva }) => ({ nazva, v: peretvoryty(stara, vyd) }));
    if (new Set([stara, ...novi.map((n) => n.v)].map((v) => JSON.stringify(v))).size < 5) continue;
    const { nazva, v } = r.vybir(novi);
    const chomu: Record<string, string> = {
      minusZovni: 'Увесь графік відображено відносно осі $x$: знак змінили значення',
      minusUseredyni: 'Увесь графік відображено відносно осі $y$: знак змінив аргумент',
      modulZovni: 'Нижню частину відображено вгору, решта на місці: модуль узяли від значень',
      modulUseredyni: 'Праворуч від осі $y$ усе на місці, а ліворуч стоїть відображена права частина: модуль узяли від аргументу',
    };
    return {
      malunok: malunokLamanykh(stara, v),
      pytannia: 'Пунктиром — графік $y = f(x)$, суцільною лінією — графік, який дістали з нього. Яка формула нового графіка?',
      vidpovid: nazva,
      varianty: r.peremishaty(novi.map((n) => n.nazva)),
      pidkazka: 'Що лишилося на місці, а що відобразилося? Відносно якої осі?',
      rozviazok: `${chomu[VYDY.find((z) => z.nazva === nazva)!.vyd]}. Отже, ${nazva}.`,
    };
  }
}

const perelik = (xs: number[]) => (xs.length > 1 ? `${xs.slice(0, -1).map((x) => `$${tz(x)}$`).join(', ')} і $${tz(xs[xs.length - 1])}$` : `$${tz(xs[0])}$`);
const NULIV = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'нуль' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? 'нулі' : 'нулів'}`;

function skilkyNuliv(r: Vypadok): TrenZavdannia {
  const xs = r.rizni(r.chyslo(3, 4), -9, 9).sort((a, b) => a - b);
  const vyd = r.vybir(['modulX', 'modulX', 'modulX', 'insha'] as const);
  const pochatok = `Функція $f$ визначена на всій числовій прямій і має лише такі нулі: ${perelik(xs)}.`;
  if (vyd === 'insha') {
    const k = r.chyslo(2, 4);
    const [zapys, chomu] = r.vybir([
      ['f(-x)', 'Відображення відносно осі $y$ лише міняє знак кожного нуля'],
      [`f(${k}x)`, `Кожен нуль ділимо на $${k}$, нових не з'являється і старі не зникають`],
      ['|f(x)|', 'Модуль дорівнює нулю там само, де й сама функція'],
    ] as const);
    return {
      pytannia: `${pochatok} Скільки нулів має функція $y = ${zapys}$?`,
      vidpovid: xs.length,
      pidkazka: 'Що стається з кожним нулем? Чи з\'являються нові?',
      rozviazok: `${chomu}. Тому нулів стільки ж: ${xs.length}.`,
    };
  }
  const [dodatni, nul] = [xs.filter((x) => x > 0), xs.includes(0)];
  const v = 2 * dodatni.length + (nul ? 1 : 0);
  return {
    pytannia: `${pochatok} Скільки нулів має функція $y = f(|x|)$?`,
    vidpovid: v,
    pidkazka: "Ліва частина графіка зникає. Які нулі лишаються праворуч від осі y і скільки їх стане після відображення?",
    rozviazok: `${dodatni.length ? `Праворуч від осі $y$ ${dodatni.length > 1 ? 'лишаються' : 'лишається'} ${perelik(dodatni)}, відображення додає ${perelik(dodatni.map((x) => -x).reverse())}.` : 'Додатних нулів немає.'} ${nul ? 'Нуль $0$ стоїть на осі $y$ і лишається один. ' : ''}Усього ${NULIV(v)}.`,
  };
}

function kvadratZModulem(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['oba', 'oba', 'odyn', 'nul', 'vidiemni'] as const);
  const [r1, r2] =
    vyd === 'oba' ? r.rizni(2, 1, 8) : vyd === 'odyn' ? [-r.chyslo(1, 7), r.chyslo(1, 8)] : vyd === 'nul' ? [0, r.chyslo(2, 9)] : [-r.chyslo(1, 6), -r.chyslo(1, 6)];
  const [p, q] = [r1 + r2, r1 * r2];
  if (p === 0) return kvadratZModulem(r);
  const m = Math.abs(p) === 1 ? '' : Math.abs(p);
  const zapys = `x^{2} ${p > 0 ? '-' : '+'} ${m}|x|${q === 0 ? '' : ` ${q > 0 ? '+' : '-'} ${Math.abs(q)}`}`;
  const nuli = [...new Set([r1, r2])].sort((a, b) => a - b);
  const dodatni = nuli.filter((x) => x > 0);
  const v = 2 * dodatni.length + (nuli.includes(0) ? 1 : 0);
  return {
    pytannia: `Скільки нулів має функція $y = ${zapys}$?`,
    vidpovid: v,
    pidkazka: `Це $f(|x|)$ для $f(x) = ${tex([q, -p, 1])}$. Які нулі $f$ лежать праворуч від осі $y$?`,
    rozviazok: `$x^{2} = |x|^{2}$, тож це $f(|x|)$ для $f(x) = ${tex([q, -p, 1])}$. ${nuli.length > 1 ? 'Нулі' : 'Нуль'} $f$: ${perelik(nuli)}. ${dodatni.length ? `${nuli.length === dodatni.length ? (nuli.length > 1 ? 'Обидва додатні, тож лишаються' : 'Він додатний, тож лишається') : `Додатний лише ${perelik(dodatni)}, він лишається`}, і відображення додає ${perelik(dodatni.map((x) => -x).reverse())}.` : "Додатних серед них немає, а $|x|$ від'ємним не буває."} ${nuli.includes(0) ? 'Нуль $0$ лишається один. ' : ''}Усього ${NULIV(v)}.`,
  };
}

/** Область визначення y = f(kx + c), якщо f визначена на [a; b]. */
function oblast(r: Vypadok, zZsuvom: boolean): TrenZavdannia {
  const k = zZsuvom ? r.vybir([2, 2, 3, 4, -1, -2]) : r.vybir([2, 3, 4, 5, -1, -1]);
  const [x1, x2] = r.rizni(2, -8, 9).sort((p, q) => p - q);
  const c = zZsuvom ? r.krim(-9, 9, [0]) : 0;
  const [a, b] = [k * x1 + c, k * x2 + c].sort((p, q) => p - q);
  const naibilshe = r.shans();
  const useredyni = lin(k, c);
  return {
    pytannia: `Функція $f$ визначена на проміжку $[${tz(a)}; ${tz(b)}]$. Знайди ${naibilshe ? 'найбільше' : 'найменше'} число з області визначення функції $y = f(${useredyni})$.`,
    vidpovid: ch(naibilshe ? x2 : x1),
    pidkazka: `Усередину можна підставляти лише числа від ${ch(a)} до ${ch(b)}. Запиши подвійну нерівність для $${useredyni}$.`,
    rozviazok: `$${tz(a)} \\le ${useredyni} \\le ${tz(b)}$, тож $${tz(x1)} \\le x \\le ${tz(x2)}$${k < 0 ? " (ділимо на від'ємне число, тож знаки перевертаються)" : ''}. ${naibilshe ? 'Найбільше' : 'Найменше'} число $${tz(naibilshe ? x2 : x1)}$.`,
  };
}

function obchyslyty(r: Vypadok): TrenZavdannia {
  const p = r.krim(-6, 6, [0]);
  const x = r.krim(-5, 5, [0]);
  const f = (u: number) => u * u + p * u;
  const vyd = r.vybir(['f(-x)', 'f(|x|)', '|f(x)|', '-f(x)', 'f(2x)', '2f(x)'] as const);
  const [useredyni, vidp] = {
    'f(-x)': [-x, f(-x)],
    'f(|x|)': [Math.abs(x), f(Math.abs(x))],
    '|f(x)|': [x, Math.abs(f(x))],
    '-f(x)': [x, -f(x) || 0],
    'f(2x)': [2 * x, f(2 * x)],
    '2f(x)': [x, 2 * f(x)],
  }[vyd];
  const znach = f(useredyni);
  const pidst = `${useredyni < 0 ? `(${tz(useredyni)})` : useredyni}^{2} ${p > 0 ? '+' : '-'} ${Math.abs(p) === 1 ? '' : `${Math.abs(p)} \\cdot `}${useredyni < 0 ? `(${tz(useredyni)})` : useredyni}`;
  const zovni = vyd === '|f(x)|' ? ` Тоді $|${tz(znach)}| = ${tz(vidp)}$.` : vyd === '-f(x)' ? ` Змінюємо знак: $${tz(vidp)}$.` : vyd === '2f(x)' ? ` Подвоюємо: $${tz(vidp)}$.` : '';
  return {
    pytannia: `$f(x) = x^{2} ${p > 0 ? '+' : '-'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x$. Чому дорівнює $${vyd}$ при $x = ${tz(x)}$?`,
    vidpovid: ch(vidp),
    pidkazka: vyd.startsWith('f') ? 'Спершу знайди, яке число потрапить усередину, а тоді підстав його замість x.' : 'Спершу знайди f(x), а мінус, модуль чи множник застосуй до результату.',
    rozviazok: `Усередині стоїть $${tz(useredyni)}$. Підставляємо: $${pidst} = ${tz(znach)}$.${zovni}`,
  };
}

// ——— Рівень 3: кілька кроків ———

function kilkaKrokiv(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 2, 3, 4, -1, -1, -2]);
  const c = r.krim(-9, 9, [0]);
  const x = r.krim(-6, 6, [0]);
  const a = k * x + c;
  const b = r.krim(-6, 6, [0]);
  const A = r.vybir([1, 1, 2, 3, -1, -2]);
  const n = A === 1 && r.shans(0.4) ? 0 : r.krim(-9, 9, [0]);
  const y = A * b + n;
  const zovni = `${A === 1 ? '' : A === -1 ? '-' : A}f(${lin(k, c)})${n === 0 ? '' : ` ${n > 0 ? '+' : '-'} ${Math.abs(n)}`}`;
  const ord = A === 1 && n === 0 ? `Ордината лишається $${tz(b)}$` : `Ордината: $${Math.abs(A) === 1 ? `${A < 0 ? '-' : ''}${A < 0 && b < 0 ? `(${tz(b)})` : tz(b)}` : `${tz(A)} \\cdot ${b < 0 ? `(${tz(b)})` : b}`}${n === 0 ? '' : ` ${n > 0 ? '+' : '-'} ${Math.abs(n)}`} = ${tz(y)}$`;
  return {
    pytannia: `Точка $${parF(a, b)}$ лежить на графіку $y = f(x)$. Яка точка відповідає їй на графіку $y = ${zovni}$? Запиши у вигляді $(x; y)$.`,
    vidpovid: parT(x, y),
    pidkazka: `Абсциса: усередину має потрапити ${ch(a)}, розв'яжи рівняння. Ордината: що роблять зі значенням f зовні дужок?`,
    rozviazok: `Абсциса: $${lin(k, c)} = ${tz(a)}$, тож $x = ${tz(x)}$. ${ord}. Точка $${parF(x, y)}$.`,
  };
}

function yakyiZsuv(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 5);
  const m = r.krim(-6, 6, [0]);
  const c = -k * m;
  const zsuv = (d: number) => `на ${Math.abs(d)} ${d > 0 ? 'вправо' : 'вліво'}`;
  const pravylna = zsuv(m);
  return {
    pytannia: `Графік $y = f(${k}x)$ зсунули вздовж осі $x$ і дістали графік $y = f(${lin(k, c)})$. Як його зсунули?`,
    vidpovid: pravylna,
    varianty: r.peremishaty([zsuv(m), zsuv(-m), zsuv(k * m), zsuv(-k * m)]),
    pidkazka: `Винеси ${k} за дужки: зсув — це число, яке стоїть поруч із самим x.`,
    rozviazok: `$${lin(k, c)} = ${k}(${lin(1, -m)})$, тобто замість $x$ стоїть $${lin(1, -m)}$. Це зсув ${pravylna}.`,
  };
}

function nulPislia(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 2, 3, 4, 5, -1, -2]);
  const x = r.krim(-8, 8, [0]);
  const c = r.krim(-12, 12, [0]);
  const a = k * x + c;
  return {
    pytannia: `Функція $f$ має єдиний нуль $${tz(a)}$. Знайди нуль функції $y = f(${lin(k, c)})$.`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: `Функція дорівнює нулю, коли всередині стоїть ${ch(a)}.`,
    rozviazok: `$${lin(k, c)} = ${tz(a)}$, тож $${lin(k, 0)} = ${tz(a - c)}$ і $x = ${tz(x)}$.`,
  };
}

function pochatokKorenia(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 3, 4, -1, -1, -2, -3]);
  const x = r.krim(-7, 7, [0]);
  const c = -k * x;
  const n = r.krim(-7, 7, [0]);
  const zovni = ` ${n > 0 ? '+' : '-'} ${Math.abs(n)}`;
  return {
    pytannia: `У якій точці починається графік функції $y = \\sqrt{${lin(k, c)}}${zovni}$? Запиши у вигляді $(x; y)$.`,
    vidpovid: parT(x, n),
    pidkazka: 'Графік $y = \\sqrt{x}$ починається там, де під коренем нуль. А тут коли під коренем нуль?',
    rozviazok: `$${lin(k, c)} = 0$ при $x = ${tz(x)}$. Корінь тоді дорівнює $0$, тож $y = ${tz(n)}$. Точка $${parF(x, n)}$, далі графік іде ${k > 0 ? 'вправо' : 'вліво'}.`,
  };
}

function modulNaMalunku(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 2, 3]);
  const m = r.krim(-4, 4, [0]);
  const zapys = (kk: number, c: number) => `y = |${linT(kk, c)}|`;
  const pravylna = zapys(k, -k * m);
  return {
    malunok: hrafikSvg({ xMin: -7, xMax: 7, yMin: -1, yMax: 6 }, [{ f: Math.abs, punktyr: true }, { f: (x) => Math.abs(k * (x - m)) }], `Пунктиром графік y = |x|, суцільною лінією вужчий «кут» з вершиною ${parT(m, 0)}, який проходить через точку ${parT(m + 1, k)}`),
    pytannia: 'Пунктиром — графік $y = |x|$, суцільною лінією — графік, який дістали з нього. Яка формула нового графіка?',
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [zapys(k, k * m), zapys(k, -m), zapys(1, -m)]),
    pidkazka: 'Де вершина «кута»? Там вираз під модулем дорівнює нулю. А на скільки графік піднімається за одну клітинку?',
    rozviazok: `За одну клітинку графік піднімається на $${k}$, тож біля $x$ стоїть множник $${k}$. Вершина при $x = ${tz(m)}$, а $${lin(k, -k * m)} = 0$ саме там. Отже, ${pravylna}.`,
  };
}

export default {
  rivni: ['множник і мінус біля x', 'модуль, нулі, область визначення', 'кілька кроків'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([tochka, tochka, yakDistaty, formulaZaOpysom, shvydkist, shvydkist, formulaZMalunka])(r);
    if (riven === 2) return r.vybir([minusChyModul, minusChyModul, skilkyNuliv, kvadratZModulem, (v: Vypadok) => oblast(v, false), obchyslyty])(r);
    return r.vybir([kilkaKrokiv, kilkaKrokiv, yakyiZsuv, nulPislia, pochatokKorenia, (v: Vypadok) => oblast(v, true), modulNaMalunku])(r);
  },
} satisfies Henerator;
