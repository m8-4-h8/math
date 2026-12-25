// Двогранний кут. Перпендикулярність площин (Істер, геометрія 10, § 8): точка на грані й відстань до ребра, величина двогранного
// кута, котрий кут лінійний, ознака перпендикулярності площин, відстані між точками двох перпендикулярних площин, задачі з
// життя. Довжини цілі: беремо кути 30°, 45°, 60° і готові набори чисел.
import type { Henerator, TrenZavdannia, Vypadok } from '../dopomoha.ts';
import { dviPloshchyny, tochkaNaHrani } from '../kutyVidstani.ts';
import { mnohohrannyk } from '../pererizy.ts';
import {
  kvadratITochka,
  priamokutnyiTrykutnykIPerpendykuliar,
  priamokutnykIPerpendykuliar,
  rivnobedrenyiIPerpendykuliar,
  triika,
  TRIIKY,
  zKatetom,
  zPifahora,
} from '../perpendykuliarnist.ts';
import { type Vershyna, type V3, VERSHYNY, nul, ploshchaNaMalunku, riz, skal, tnazva, vekt, vershyna } from '../prostir.ts';

const cm = (v: string, x: number | string) => `$${v} = ${x}$ см`;
const TTP = 'За теоремою про три перпендикуляри';
const PROEKTSIIA = 'проєкція точки $A$ на другу грань';

// ——— Рівень 1: точка на грані, величина кута, два прямокутники ———

/** Відстані AK (до ребра), AB (до грані), BK (від ребра до проєкції) для кута `phi`: котра половина котрої або котрі рівні. */
function vidTochky(r: Vypadok): TrenZavdannia {
  const phi = r.vybir([30, 45, 60]);
  const n = r.chyslo(3, 25);
  const pochatok = `Двогранний кут дорівнює $${phi}°$. Точка $A$ лежить на його грані, $AB$ — перпендикуляр до другої грані, $AK$ — перпендикуляр до ребра $a$.`;
  const liniinyi = `${TTP} $BK \\perp a$, тож $AKB$ — лінійний кут і дорівнює $${phi}°$.`;
  const naMalunku = (dano: string, d: number, shcho: string) => tochkaNaHrani({ phi, kut: `${phi}°`, pidpysy: { [dano]: `${d} см`, [shcho]: '?' } });
  if (phi === 45) {
    const [dano, shcho] = r.shans() ? ['AB', 'BK'] : ['BK', 'AB'];
    return {
      pytannia: `${pochatok} ${cm(dano, n)}. Знайди $${shcho}$.`,
      malunok: naMalunku(dano, n, shcho),
      vidpovid: n,
      odynytsi: 'см',
      pidkazka: 'Кут $AKB$ лінійний. Які гострі кути має прямокутний трикутник $ABK$?',
      rozviazok: `${liniinyi} Трикутник $ABK$ прямокутний з кутом $45°$, тому рівнобедрений: $${shcho} = ${dano} = ${n}$ см.`,
    };
  }
  // Навпроти 30° лежить половина гіпотенузи: для 30° це AB, для 60° — BK.
  const katet = phi === 30 ? 'AB' : 'BK';
  const chomu = phi === 30 ? 'Катет $AB$ лежить навпроти кута $30°$' : 'Кут $KAB$ дорівнює $90° - 60° = 30°$, а катет $BK$ лежить навпроти нього';
  const pidkazka = 'Кут $AKB$ лінійний, а трикутник $ABK$ прямокутний. Котрий катет лежить навпроти кута $30°$?';
  if (r.shans())
    return {
      pytannia: `${pochatok} ${cm('AK', 2 * n)}. Знайди $${katet}$.`,
      malunok: naMalunku('AK', 2 * n, katet),
      vidpovid: n,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${liniinyi} ${chomu}, тож $${katet} = ${2 * n} : 2 = ${n}$ см.`,
    };
  return {
    pytannia: `${pochatok} ${cm(katet, n)}. Знайди $AK$.`,
    malunok: naMalunku(katet, n, 'AK'),
    vidpovid: 2 * n,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${liniinyi} ${chomu}, тож $AK = ${n} \\cdot 2 = ${2 * n}$ см.`,
  };
}

function velychyna(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(3, 20);
  const k3 = `${n}\\sqrt{3}`;
  const s3 = `${n}√3`;
  const [phi, v1, t1, s1, v2, t2, s2, chomu] = r.vybir<[number, string, string, string, string, string, string, string]>([
    [30, 'AK', `${2 * n}`, `${2 * n}`, 'AB', `${n}`, `${n}`, `\\sin AKB = \\frac{${n}}{${2 * n}} = \\frac{1}{2}`],
    [60, 'AK', `${2 * n}`, `${2 * n}`, 'BK', `${n}`, `${n}`, `\\cos AKB = \\frac{${n}}{${2 * n}} = \\frac{1}{2}`],
    [45, 'AB', `${n}`, `${n}`, 'BK', `${n}`, `${n}`, `\\operatorname{tg} AKB = \\frac{${n}}{${n}} = 1`],
    [60, 'AK', `${2 * n}`, `${2 * n}`, 'AB', k3, s3, `\\sin AKB = \\frac{${k3}}{${2 * n}} = \\frac{\\sqrt{3}}{2}`],
    [30, 'AK', `${2 * n}`, `${2 * n}`, 'BK', k3, s3, `\\cos AKB = \\frac{${k3}}{${2 * n}} = \\frac{\\sqrt{3}}{2}`],
  ]);
  return {
    pytannia: `Точка $A$ лежить на грані гострого двогранного кута з ребром $a$. $AB$ — перпендикуляр до другої грані, $AK \\perp a$. ${cm(v1, t1)}, ${cm(v2, t2)}. Знайди двогранний кут.`,
    // Лінійний кут на малюнку видно без спотворення, тож малюємо не той, що у відповіді.
    malunok: tochkaNaHrani({ phi: 52, kut: '?', pidpysy: { [v1]: `${s1} см`, [v2]: `${s2} см` } }),
    vidpovid: phi,
    odynytsi: '°',
    pidkazka: `Кут $AKB$ лінійний. Котра функція цього кута дорівнює відношенню відрізків $${v2}$ і $${v1}$?`,
    rozviazok: `${TTP} $BK \\perp a$, тож $AKB$ — лінійний кут. $${chomu}$, тому двогранний кут дорівнює $${phi}°$.`,
  };
}

function priamokutnyky(r: Vypadok): TrenZavdannia {
  const [bc, bm, c] = triika(r);
  const dano = { BC: bc, BM: bm, CM: c };
  const shcho = r.vybir(['CM', 'CM', 'BC', 'BM'] as const);
  const vidomi = (Object.keys(dano) as (keyof typeof dano)[]).filter((x) => x !== shcho);
  return {
    pytannia: `Прямокутники $ABCD$ і $ABMN$ зі спільною стороною $AB$ лежать у перпендикулярних площинах. ${vidomi.map((x) => cm(x, dano[x])).join(', ')}. Знайди $${shcho}$.`,
    malunok: dviPloshchyny({ linii: ['CM'], pidpysy: { ...Object.fromEntries(vidomi.map((x) => [x, `${dano[x]} см`])), [shcho]: '?' } }),
    vidpovid: dano[shcho],
    odynytsi: 'см',
    pidkazka: '$BM$ лежить в одній площині і перпендикулярна до лінії перетину $AB$. Який тоді кут між $BM$ і $BC$?',
    rozviazok: `$BM \\perp AB$, а площини перпендикулярні, тож $BM$ перпендикулярна до площини $ABCD$. Кут $MBC$ прямий. $${shcho} = ${shcho === 'CM' ? zPifahora(bc, bm, '+', c) : zPifahora(c, shcho === 'BC' ? bm : bc, '-', dano[shcho])}.`,
  };
}

// ——— Рівень 2: котрий кут лінійний, ознака, тупий кут, призма, куб ———

function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [a, b] = r.peremishaty(['\\alpha', '\\beta']);
  const p = r.vybir(['b', 'm', 'k', 'l']);
  const [pytannia, vidpovid, chomu] = r.vybir<[string, 'так' | 'ні', string]>([
    [`Пряма $${p}$ лежить у площині $${b}$ і перпендикулярна до площини $${a}$. Чи обов'язково $${a} \\perp ${b}$?`, 'так', `Так. Площина $${b}$ проходить через пряму, перпендикулярну до площини $${a}$. Це ознака перпендикулярності площин.`],
    [`Площини $${a}$ і $${b}$ перпендикулярні. Пряма $${p}$ лежить у площині $${b}$. Чи обов'язково $${p} \\perp ${a}$?`, 'ні', `Ні. Пряма $${p}$ перпендикулярна до $${a}$ лише тоді, коли вона перпендикулярна до лінії перетину площин. Наприклад, діагональ дверей не перпендикулярна до підлоги.`],
    [`Перпендикулярні площини $${a}$ і $${b}$ перетинаються по прямій $c$. Пряма $${p}$ лежить у площині $${b}$, і $${p} \\perp c$. Чи обов'язково $${p} \\perp ${a}$?`, 'так', `Так. Пряма однієї з перпендикулярних площин, перпендикулярна до лінії перетину, перпендикулярна і до другої площини.`],
    [`Площини $${a}$ і $${b}$ перетинаються. Пряма $${p}$ площини $${b}$ перпендикулярна до однієї з прямих площини $${a}$. Чи обов'язково $${a} \\perp ${b}$?`, 'ні', `Ні. Перпендикулярні прямі знайдуться в будь-яких двох площинах, що перетинаються. Для ознаки $${p}$ має бути перпендикулярна до всієї площини $${a}$.`],
    [`Площини $${a}$ і $${b}$ перпендикулярні до площини $\\gamma$. Чи обов'язково $${a} \\parallel ${b}$?`, 'ні', 'Ні. Дві сусідні стіни перпендикулярні до підлоги, але перетинаються.'],
    [`Площини $${a}$ і $${b}$ перетинаються по прямій $c$, а площина $\\gamma$ перпендикулярна до цієї прямої. Чи обов'язково $\\gamma \\perp ${a}$?`, 'так', `Так. Площина $${a}$ проходить через пряму $c$, перпендикулярну до $\\gamma$. За ознакою площини перпендикулярні.`],
    [`Пряма $${p}$ перпендикулярна до площини $${a}$ і паралельна площині $${b}$. Чи обов'язково $${a} \\perp ${b}$?`, 'так', `Так. У площині $${b}$ є пряма, паралельна $${p}$. Вона теж перпендикулярна до $${a}$, тож за ознакою площини перпендикулярні.`],
    [`Точка $M$ не лежить у площині $${a}$. Чи правда, що через $M$ проходить лише одна площина, перпендикулярна до $${a}$?`, 'ні', `Ні. Проведемо через $M$ пряму, перпендикулярну до $${a}$. Кожна площина, що проходить через цю пряму, перпендикулярна до $${a}$, а таких площин безліч.`],
    [`Пряма $${p}$ перпендикулярна до площини $${a}$. Через $${p}$ провели дві різні площини. Чи обов'язково кожна з них перпендикулярна до $${a}$?`, 'так', `Так. Кожна з них проходить через пряму, перпендикулярну до $${a}$, тож за ознакою перпендикулярна до $${a}$.`],
  ]);
  return {
    pytannia,
    vidpovid,
    varianty: ['так', 'ні'],
    pidkazka: 'Уяви двері, підлогу і стіни. Чи є в одній площині пряма, перпендикулярна до всієї другої?',
    rozviazok: chomu,
  };
}

function kotryiLiniinyi(r: Vypadok): TrenZavdannia {
  const k = (s: string) => `$\\angle ${s}$`;
  const [fihura, rebro, hran, pravylnyi, inshi, malunok, chomu] = r.vybir<[string, string, string, string, string[], string, string]>([
    [
      '$ABCD$ — прямокутник, пряма $MA$ перпендикулярна до його площини',
      'CD',
      'MCD',
      'MDA',
      ['MCA', 'MDC', 'MCD'],
      priamokutnykIPerpendykuliar({ linii: ['MD', 'MC'], vPloshchyni: ['AC'] }),
      `$AD \\perp CD$, бо $ABCD$ — прямокутник. $AD$ — проєкція $MD$, тож за теоремою про три перпендикуляри $MD \\perp CD$. Обидві сторони кута $MDA$ перпендикулярні до ребра.`,
    ],
    [
      '$ABCD$ — прямокутник, пряма $MA$ перпендикулярна до його площини',
      'BC',
      'MBC',
      'MBA',
      ['MCA', 'MBC', 'MCB'],
      priamokutnykIPerpendykuliar({ linii: ['MB', 'MC'], vPloshchyni: ['AC'] }),
      `$AB \\perp BC$, бо $ABCD$ — прямокутник. $AB$ — проєкція $MB$, тож за теоремою про три перпендикуляри $MB \\perp BC$. Обидві сторони кута $MBA$ перпендикулярні до ребра.`,
    ],
    [
      'У трикутнику $ABC$ кут $C$ прямий, пряма $MA$ перпендикулярна до його площини',
      'BC',
      'MBC',
      'MCA',
      ['MBA', 'MCB', 'MBC'],
      priamokutnyiTrykutnykIPerpendykuliar({ linii: ['MB', 'MC'] }),
      `$AC \\perp BC$, бо кут $C$ прямий. $AC$ — проєкція $MC$, тож за теоремою про три перпендикуляри $MC \\perp BC$. Обидві сторони кута $MCA$ перпендикулярні до ребра.`,
    ],
    [
      'У трикутнику $ABC$ сторони $AB = AC$, $K$ — середина $BC$, пряма $MA$ перпендикулярна до площини трикутника',
      'BC',
      'MBC',
      'MKA',
      ['MBA', 'MCA', 'MBC'],
      rivnobedrenyiIPerpendykuliar({ linii: ['MB', 'MC', 'MK'], vPloshchyni: ['AK'] }),
      `Медіана $AK$ рівнобедреного трикутника є й висотою: $AK \\perp BC$. За теоремою про три перпендикуляри $MK \\perp BC$. Обидві сторони кута $MKA$ перпендикулярні до ребра.`,
    ],
    [
      '$O$ — центр квадрата $ABCD$, $K$ — середина $CD$, пряма $SO$ перпендикулярна до площини квадрата',
      'CD',
      'SCD',
      'SKO',
      ['SDO', 'SCO', 'SCD'],
      kvadratITochka({ linii: ['SC', 'SD', 'SK'], vPloshchyni: ['OK'] }),
      `$OK \\perp CD$, бо $K$ — середина сторони квадрата. За теоремою про три перпендикуляри $SK \\perp CD$. Обидві сторони кута $SKO$ перпендикулярні до ребра.`,
    ],
  ]);
  return {
    pytannia: `${fihura}. Котрий кут є лінійним кутом двогранного кута з ребром $${rebro}$, грані якого лежать у площинах $${hran}$ і $${fihura.includes('трикутник') ? 'ABC' : 'ABCD'}$?`,
    malunok,
    vidpovid: k(pravylnyi),
    varianty: r.peremishaty([pravylnyi, ...inshi].map(k)),
    pidkazka: `Обидві сторони лінійного кута перпендикулярні до ребра $${rebro}$. Котрі відрізки тут до нього перпендикулярні?`,
    rozviazok: chomu,
  };
}

function tupyi(r: Vypadok): TrenZavdannia {
  const phi = r.vybir([120, 135, 150]);
  const h = 180 - phi;
  const n = r.chyslo(3, 24);
  const pochatok = `Двогранний кут дорівнює $${phi}°$. Точка $A$ лежить на його грані.`;
  const zovni = `Двогранний кут тупий, тож основа перпендикуляра $B$ потрапляє на продовження другої грані за ребро. Кут $AKB$ суміжний з лінійним: $180° - ${phi}° = ${h}°$.`;
  const pidkazka = 'Намалюй переріз, перпендикулярний до ребра. Основа перпендикуляра лежить за ребром. Який тоді гострий кут прямокутного трикутника?';
  if (phi === 150)
    return {
      pytannia: `${pochatok} Відстань від неї до ребра $${2 * n}$ см. Знайди відстань від точки $A$ до площини другої грані.`,
      vidpovid: n,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${zovni} Катет навпроти кута $30°$ удвічі коротший за гіпотенузу: $${2 * n} : 2 = ${n}$ см.`,
    };
  if (phi === 120)
    return {
      pytannia: `${pochatok} Відстань від неї до ребра $${2 * n}$ см. На якій відстані від ребра лежить ${PROEKTSIIA.replace('другу грань', 'площину другої грані')}?`,
      vidpovid: n,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${zovni} $BK = AK \\cdot \\cos 60° = ${2 * n} : 2 = ${n}$ см.`,
    };
  return {
    pytannia: `${pochatok} Відстань від неї до площини другої грані $${n}$ см. На якій відстані від ребра лежить ${PROEKTSIIA.replace('другу грань', 'площину другої грані')}?`,
    vidpovid: n,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${zovni} Прямокутний трикутник з кутом $45°$ рівнобедрений: $BK = AB = ${n}$ см.`,
  };
}

const MNOHOKUTNYKY: [string, number][] = [["п'ятикутник", 5], ['шестикутник', 6], ['восьмикутник', 8], ["дев'ятикутник", 9], ['десятикутник', 10], ['дванадцятикутник', 12]];
function pryzma(r: Vypadok): TrenZavdannia {
  const chomu = 'Бічне ребро прямої призми перпендикулярне до основи, тож сторони основи, що виходять з його кінця, перпендикулярні до нього. Лінійний кут — це кут основи';
  const pidkazka = 'Бічне ребро прямої призми перпендикулярне до основи. Де тоді лежить лінійний кут?';
  if (r.shans(0.4)) {
    const [nazva, n] = r.vybir(MNOHOKUTNYKY);
    return {
      pytannia: `Основа прямої призми — правильний ${nazva}. Знайди двогранний кут між двома сусідніми бічними гранями.`,
      vidpovid: (180 * (n - 2)) / n,
      odynytsi: '°',
      pidkazka: `${pidkazka} Кут правильного $n$-кутника: $\\frac{180° \\cdot (n - 2)}{n}$.`,
      rozviazok: `${chomu}. $\\frac{180° \\cdot (${n} - 2)}{${n}} = ${(180 * (n - 2)) / n}°$.`,
    };
  }
  if (r.shans()) {
    const [a, b] = r.rizni(2, 25, 80);
    return {
      pytannia: `Основа прямої призми $ABCA_1B_1C_1$ — трикутник, у якому $\\angle A = ${a}°$, $\\angle B = ${b}°$. Знайди двогранний кут з ребром $CC_1$, гранями якого є бічні грані призми.`,
      malunok: mnohohrannyk({ vyd: 'pryzma', linii: [{ vid: ['C', 'C1'], k: 4 }] }),
      vidpovid: 180 - a - b,
      odynytsi: '°',
      pidkazka,
      rozviazok: `${chomu}, тобто $\\angle C = 180° - ${a}° - ${b}° = ${180 - a - b}°$.`,
    };
  }
  const x = r.chyslo(35, 80);
  const [v1, v2] = r.vybir([['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']]);
  return {
    pytannia: `Основа прямої призми $ABCDA_1B_1C_1D_1$ — паралелограм, у якому $\\angle ${v1} = ${x}°$. Знайди двогранний кут з ребром $${v2}${v2}_1$, гранями якого є бічні грані призми.`,
    vidpovid: 180 - x,
    odynytsi: '°',
    pidkazka: `${pidkazka} Чому дорівнює сума сусідніх кутів паралелограма?`,
    rozviazok: `${chomu}, тобто $\\angle ${v2} = 180° - ${x}° = ${180 - x}°$.`,
  };
}

const T = Object.fromEntries(VERSHYNY.map((v) => [v, vershyna(v)])) as Record<Vershyna, V3>;
const REBRA_KUBA = VERSHYNY.flatMap((p, i) => VERSHYNY.slice(i + 1).filter((q) => T[p].filter((x, j) => x !== T[q][j]).length === 1).map((q) => [p, q] as [Vershyna, Vershyna]));
/** Прямокутник, що лежить у площині pqx: чотири вершини куба по колу. */
function hranKuba(p: Vershyna, q: Vershyna, x: Vershyna): Vershyna[] {
  const n = vekt(riz(T[q], T[p]), riz(T[x], T[p]));
  const inshi = VERSHYNY.filter((v) => v !== p && v !== q && Math.abs(skal(n, riz(T[v], T[p]))) < 1e-9);
  // Після q іде та вершина, з якою q утворює сторону, перпендикулярну до ребра.
  const e = riz(T[q], T[p]);
  const pislia = inshi.find((v) => Math.abs(skal(riz(T[v], T[q]), e)) < 1e-9)!;
  return [p, q, pislia, inshi.find((v) => v !== pislia)!];
}
/** Двогранні кути куба: ребро pq, точки x та y на різних гранях; кут рахуємо за координатами. Площину, яку видно з ребра, не беремо. */
const KUTY_KUBA = REBRA_KUBA.flatMap(([p, q]) => {
  const e = riz(T[q], T[p]);
  // Складова напряму, перпендикулярна до ребра (ребро куба має довжину 1).
  const poperek = (x: Vershyna) => {
    const d = riz(T[x], T[p]);
    const s = skal(d, e);
    return d.map((c, i) => c - s * e[i]) as V3;
  };
  const inshi = VERSHYNY.filter((x) => x !== p && x !== q && ploshchaNaMalunku(hranKuba(p, q, x).map((v) => T[v])) > 0.2);
  return inshi.flatMap((x, i) =>
    inshi.slice(i + 1).flatMap((y) => {
      const [a, b] = [poperek(x), poperek(y)];
      if (nul(vekt(a, b))) return [];
      return [{ p, q, x, y, kut: Math.round((Math.acos(skal(a, b) / Math.sqrt(skal(a, a) * skal(b, b))) * 180) / Math.PI) }];
    }),
  );
});
function kub(r: Vypadok): TrenZavdannia {
  const { p, q, x, y, kut } = r.vybir(KUTY_KUBA);
  const rebro = `${tnazva(p)}${tnazva(q)}`;
  const hrani = [hranKuba(p, q, x), hranKuba(p, q, y)];
  // Лінійний кут у вершині p: сусід p у кожному з прямокутників.
  const [a, b] = hrani.map((h) => h[3]);
  const kutTeX = `${tnazva(a)}${tnazva(p)}${tnazva(b)}`;
  return {
    pytannia: `$ABCDA_1B_1C_1D_1$ — куб. Знайди двогранний кут з ребром $${rebro}$, грані якого проходять через точки $${tnazva(x)}$ і $${tnazva(y)}$.`,
    malunok: mnohohrannyk({ vyd: 'kub', linii: [{ vid: [p, q], k: 4 }], ploshchyny: hrani.map((h, i) => ({ tochky: h, k: i ? 1 : 3 })), vydileni: [x, y] }),
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: `Проведи в кожній грані перпендикуляр до ребра $${rebro}$ з однієї точки. Який кут вони утворюють у квадраті?`,
    rozviazok: `Перпендикуляри до ребра $${rebro}$ в точці $${tnazva(p)}$ лежать на прямих $${tnazva(p)}${tnazva(a)}$ і $${tnazva(p)}${tnazva(b)}$. Кут $${kutTeX}$ — ${kut === 90 ? 'кут квадрата' : 'кут між стороною і діагоналлю квадрата'}, він дорівнює $${kut}°$.`,
  };
}

// ——— Рівень 3: дві перпендикулярні площини, точка всередині кута, задачі з життя ———

/** Чотири числа, у яких квадрат останнього дорівнює сумі квадратів трьох перших. */
const CHETVIRKY = [[2, 3, 6, 7], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 10, 11, 15], [8, 9, 12, 17], [6, 10, 15, 19], [4, 13, 16, 21], [8, 11, 16, 21], [6, 13, 18, 23], [4, 6, 12, 14], [8, 8, 14, 18], [12, 12, 14, 22], [4, 12, 18, 22], [6, 9, 18, 21], [12, 12, 21, 27], [6, 8, 24, 26], [12, 16, 21, 29], [9, 12, 20, 25]] as const;

function vidrizokUPloshchynakh(r: Vypadok): TrenZavdannia {
  const cha = r.vybir(CHETVIRKY);
  const [aa, bb, ab1] = r.peremishaty(cha.slice(0, 3));
  const ab = cha[3];
  const dano: Record<string, number> = { AA1: aa, BB1: bb, A1B1: ab1, AB: ab };
  const shcho = r.vybir(['AB', 'AB', 'A1B1', 'BB1']);
  const tx = (s: string) => s.replaceAll('1', '_1');
  const vidomi = Object.keys(dano).filter((x) => x !== shcho);
  const inshi = vidomi.filter((x) => x !== 'AB');
  return {
    pytannia: `Кінці відрізка $AB$ лежать у двох перпендикулярних площинах. $AA_1$ і $BB_1$ — перпендикуляри до лінії їхнього перетину. ${vidomi.map((x) => cm(tx(x), dano[x])).join(', ')}. Знайди $${tx(shcho)}$.`,
    malunok: dviPloshchyny({ vyd: 'vidrizok', pidpysy: { ...Object.fromEntries(vidomi.map((x) => [x, `${dano[x]} см`])), [shcho]: '?' } }),
    vidpovid: dano[shcho],
    odynytsi: 'см',
    pidkazka: '$AA_1$ перпендикулярна до всієї другої площини, тож кут $AA_1B$ прямий. Застосуй теорему Піфагора двічі.',
    rozviazok: `$A_1B^2 = A_1B_1^2 + BB_1^2$, а кут $AA_1B$ прямий, тож $AB^2 = AA_1^2 + A_1B_1^2 + BB_1^2$. ${
      shcho === 'AB'
        ? `$AB = \\sqrt{${aa}^2 + ${ab1}^2 + ${bb}^2} = \\sqrt{${ab * ab}} = ${ab}$ см.`
        : `$${tx(shcho)} = \\sqrt{${ab}^2 - ${dano[inshi[0]]}^2 - ${dano[inshi[1]]}^2} = \\sqrt{${dano[shcho] ** 2}} = ${dano[shcho]}$ см.`
    }`,
  };
}

/** Рівнобедрений трикутник: бічна b, основа 2p, висота k; висота другого трикутника q і відстань між вершинами m. */
const PARY_TRYKUTNYKIV = TRIIKY.flatMap(([x, y, b]) => [[x, y], [y, x]].map(([p, k]) => ({ p, k, b })))
  .filter(({ p }) => p <= 16)
  .flatMap(({ p, k, b }) => zKatetom(k, 40).map(([q, m]) => ({ p, k, b, q, m })))
  .filter(({ k, q }) => q >= 3 && q <= 3 * k && k <= 3 * q);
function dvaTrykutnyky(r: Vypadok): TrenZavdannia {
  const { p, k, b, q, m } = r.vybir(PARY_TRYKUTNYKIV);
  const ploshcha = r.shans();
  return {
    pytannia: `Площини рівнобедрених трикутників $ABC$ і $ABD$ зі спільною основою $AB$ перпендикулярні. $AC = BC = ${b}$ см, $AB = ${2 * p}$ см, а ${ploshcha ? `площа трикутника $ABD$ дорівнює $${p * q}$ см²` : `висота $DK$ трикутника $ABD$ дорівнює $${q}$ см`}. Знайди $CD$.`,
    malunok: dviPloshchyny({ vyd: 'trykutnyky', linii: ['CD'], pidpysy: { AC: `${b} см`, CD: '?', ...(ploshcha ? {} : { DK: `${q} см` }) } }),
    vidpovid: m,
    odynytsi: 'см',
    pidkazka: 'Проведи висоти $CK$ і $DK$: в обох трикутників вони падають у середину основи. Чому кут $CKD$ прямий?',
    rozviazok: `$K$ — середина $AB$, $AK = ${p}$ см. $CK = ${zPifahora(b, p, '-', k)}. ${ploshcha ? `$DK = \\frac{2 \\cdot ${p * q}}{${2 * p}} = ${q}$ см. ` : ''}$CK \\perp AB$, а площини перпендикулярні, тож кут $CKD$ прямий. $CD = ${zPifahora(k, q, '+', m)}.`,
  };
}

function diahonal(r: Vypadok): TrenZavdannia {
  const cha = r.vybir(CHETVIRKY);
  const [ab, bc, an] = r.peremishaty(cha.slice(0, 3));
  const c = cha[3];
  return {
    pytannia: `Прямокутники $ABCD$ і $ABMN$ лежать у перпендикулярних площинах. $AB = ${ab}$ см, $BC = ${bc}$ см, $AN = ${an}$ см. Знайди $CN$.`,
    malunok: dviPloshchyny({ linii: ['CN'], tonki: ['AC'], pidpysy: { AB: `${ab} см`, BC: `${bc} см`, AN: `${an} см`, CN: '?' } }),
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: '$AN$ перпендикулярна до площини $ABCD$. Який кут у трикутнику $NAC$ прямий і чому дорівнює $AC^2$?',
    rozviazok: `$AN \\perp AB$, а площини перпендикулярні, тож $AN \\perp AC$. $AC^2 = AB^2 + BC^2$, тому $CN = \\sqrt{${an}^2 + ${ab}^2 + ${bc}^2} = \\sqrt{${c * c}} = ${c}$ см.`,
  };
}

function vseredyni(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    const n = r.chyslo(3, 30);
    return {
      pytannia: `Точка $M$ лежить усередині двогранного кута $60°$ і віддалена від кожної його грані на $${n}$ см. Знайди відстань від точки $M$ до ребра.`,
      vidpovid: 2 * n,
      odynytsi: 'см',
      pidkazka: 'Точка однаково віддалена від обох граней. Навпіл чи на різні частини ділить лінійний кут пряма, що сполучає її з ребром?',
      rozviazok: `Точка рівновіддалена від граней, тож відрізок $MK$ до ребра ділить лінійний кут навпіл: $60° : 2 = 30°$. Катет навпроти кута $30°$ удвічі коротший за гіпотенузу, тому $MK = ${n} \\cdot 2 = ${2 * n}$ см.`,
    };
  }
  const phi = r.chyslo(4, 33) * 5;
  const navpaky = r.shans();
  const [dano, x] = navpaky ? [180 - phi, phi] : [phi, 180 - phi];
  return {
    pytannia: navpaky
      ? `З точки $M$, що лежить усередині двогранного кута, опущено перпендикуляри $MA$ і $MB$ на його грані. Кут $AMB$ дорівнює $${dano}°$. Знайди двогранний кут.`
      : `Двогранний кут дорівнює $${dano}°$. З точки $M$, що лежить усередині нього, опущено перпендикуляри $MA$ і $MB$ на грані. Знайди кут $AMB$.`,
    vidpovid: x,
    odynytsi: '°',
    pidkazka: 'Площина $AMB$ перпендикулярна до ребра і перетинає його в точці $K$. Чому дорівнює сума кутів чотирикутника $MAKB$?',
    rozviazok: `Площина $AMB$ перпендикулярна до ребра й перетинає його в точці $K$, тож $AKB$ — лінійний кут. У чотирикутнику $MAKB$ кути $A$ і $B$ прямі, а сума всіх кутів $360°$. Тому $\\angle AMB + \\angle AKB = 180°$, і шуканий кут $180° - ${dano}° = ${x}°$.`,
  };
}

function zhyttia(r: Vypadok): TrenZavdannia {
  const vyd = r.chyslo(1, 4);
  if (vyd === 1) {
    const [shcho, stan, chyi, vid, do_] = r.vybir<[string, string, string, number, number]>([
      ['Кришку скрині', 'Закрита вона', 'її', 20, 35],
      ['Ляду погреба', 'Закрита вона', 'її', 35, 50],
      ['Люк на горище', 'Закритий він', 'його', 30, 45],
      ['Кришку рояля', 'Закрита вона', 'її', 60, 72],
    ]);
    const n = r.chyslo(vid, do_);
    return {
      pytannia: `${shcho} завширшки $${2 * n}$ см відкрили на $30°$. ${stan} лежить горизонтально. На скільки сантиметрів піднявся ${chyi} вільний край?`,
      vidpovid: n,
      odynytsi: 'см',
      pidkazka: 'Намалюй, як це видно збоку: ширина — гіпотенуза. Котрий катет показує, на скільки піднявся край?',
      rozviazok: `Ширина перпендикулярна до ребра, тож кут $30°$ лінійний. Висота лежить навпроти нього, тому вона вдвічі менша за ширину: $${2 * n} : 2 = ${n}$ см.`,
    };
  }
  if (vyd === 2) {
    const n = r.chyslo(4, 30) * 10;
    const vhoru = r.shans();
    return {
      pytannia: `Схил гори утворює з горизонтальною площиною двогранний кут $30°$. Канатна дорога йде вгору по схилу перпендикулярно до його підніжжя. ${vhoru ? `Її довжина $${2 * n}$ м. На скільки метрів вона піднімає пасажирів?` : `Вона піднімає пасажирів на $${n}$ м угору. Яка довжина дороги в метрах?`}`,
      vidpovid: vhoru ? n : 2 * n,
      odynytsi: 'м',
      pidkazka: 'Дорога перпендикулярна до ребра двогранного кута. Котрий відрізок лежить навпроти кута $30°$?',
      rozviazok: `Дорога і її проєкція перпендикулярні до підніжжя, тож кут між ними лінійний, $30°$. Висота — катет навпроти нього: ${vhoru ? `$${2 * n} : 2 = ${n}$ м` : `довжина дороги $${n} \\cdot 2 = ${2 * n}$ м`}.`,
    };
  }
  if (vyd === 3) {
    const n = r.chyslo(4, 9);
    const shyryna = r.shans();
    return {
      pytannia: `Скати куреня йдуть від гребеня до землі й утворюють із нею двогранні кути по $60°$. ${shyryna ? `Довжина кожного ската $${n}$ м. Яка ширина куреня внизу?` : `Ширина куреня внизу $${n}$ м. Яка довжина кожного ската?`}`,
      vidpovid: n,
      odynytsi: 'м',
      pidkazka: 'Намалюй переріз, перпендикулярний до гребеня. Які кути має цей трикутник?',
      rozviazok: `Переріз, перпендикулярний до гребеня, — трикутник із двома кутами по $60°$. Третій кут теж $60°$, тож трикутник рівносторонній, і всі його сторони по $${n}$ м.`,
    };
  }
  const nakhyl = r.chyslo(4, 14) * 5;
  const navpaky = r.shans();
  const [dano, x] = navpaky ? [180 - 2 * nakhyl, nakhyl] : [nakhyl, 180 - 2 * nakhyl];
  return {
    pytannia: navpaky
      ? `Двосхилий дах має однакові скати, двогранний кут між ними $${dano}°$. Під яким кутом до горизонтальної стелі нахилено кожен скат?`
      : `Обидва скати двосхилого даху нахилено до горизонтальної стелі під кутом $${dano}°$. Який двогранний кут між скатами?`,
    vidpovid: x,
    odynytsi: '°',
    pidkazka: 'Намалюй переріз, перпендикулярний до гребеня: це рівнобедрений трикутник. Чому дорівнює сума його кутів?',
    rozviazok: `Переріз, перпендикулярний до гребеня, — рівнобедрений трикутник, його кути лінійні. ${navpaky ? `$(180° - ${dano}°) : 2 = ${x}°$` : `$180° - 2 \\cdot ${dano}° = ${x}°$`}.`,
  };
}

export default {
  rivni: ['точка на грані, дві площини', 'лінійний кут, ознака, куб і призма', 'дві перпендикулярні площини і задачі з життя'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([vidTochky, vidTochky, velychyna, priamokutnyky])(r);
    if (riven === 2) return r.vybir([tverdzhennia, kotryiLiniinyi, tupyi, pryzma, kub])(r);
    return r.vybir([vidrizokUPloshchynakh, dvaTrykutnyky, diahonal, vseredyni, zhyttia, zhyttia])(r);
  },
} satisfies Henerator;
