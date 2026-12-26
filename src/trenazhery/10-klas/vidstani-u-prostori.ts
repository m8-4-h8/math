// Відстані в просторі (Істер, геометрія 10, § 9): між ребрами, прямими й гранями прямокутного паралелепіпеда, між паралельними
// площинами, від середини відрізка до площини, між мимобіжними прямими (три способи), від точки до відрізка й півплощини,
// від лампи до плінтуса, від центра основи до бічної грані. Відстані між ребрами рахуємо за координатами вершин.
import { type Henerator, type TrenZavdannia, type Vypadok, des, tdes } from '../dopomoha.ts';
import { mnohohrannyk, vidrizokIPloshchyna } from '../pererizy.ts';
import { kvadratITochka, pokhyliDoPloshchyny, triika, zKatetom, zPifahora } from '../perpendykuliarnist.ts';
import { type Vershyna, type V3, REBRA, riz, skal, tnazva, tpriama, vekt, vershyna } from '../prostir.ts';

const KOROBKA = '$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед';
const f1 = (x: number) => tdes(Math.round(x * 10), 1);

// ——— Прямокутний паралелепіпед: відстані за координатами ———

/** Відстань між мимобіжними чи паралельними прямими p1p2 і q1q2. */
function mizhPriamymy(p1: V3, p2: V3, q1: V3, q2: V3) {
  const [d, e, w] = [riz(p2, p1), riz(q2, q1), riz(q1, p1)];
  const n = vekt(d, e);
  const l = Math.sqrt(skal(n, n));
  if (l > 1e-9) return Math.abs(skal(w, n)) / l;
  const s = vekt(w, d);
  return Math.sqrt(skal(s, s) / skal(d, d));
}
type Rebro = [Vershyna, Vershyna];
const napriam = ([p, q]: Rebro) => riz(vershyna(q), vershyna(p)).findIndex((x) => Math.abs(x) > 1e-9);
/** Пари мимобіжних ребер і ребро, яке є їхнім спільним перпендикуляром. */
const MYMOBIZHNI = REBRA.flatMap((p, i) =>
  REBRA.slice(i + 1).flatMap((q) => {
    if (napriam(p) === napriam(q) || p.some((v) => q.includes(v))) return [];
    const spilne = REBRA.find((x) => x.some((v) => p.includes(v)) && x.some((v) => q.includes(v)))!;
    return [{ p: p as Rebro, q: q as Rebro, spilne: spilne as Rebro }];
  }),
);
/** Грані в парах паралельних і ребро між ними. */
const PARY_HRANEI: [string, string, Rebro][] = [['ABCD', 'A_1B_1C_1D_1', ['A', 'A1']], ['ABB_1A_1', 'DCC_1D_1', ['A', 'D']], ['ADD_1A_1', 'BCC_1B_1', ['A', 'B']]];
const VYMIRY = ['AB', 'AD', 'AA_1'];

/** Три різні виміри коробки й підписи на трьох видимих ребрах. */
function korobka(r: Vypadok) {
  const [a, b, c] = r.rizni(3, 3, 15);
  return {
    v: [a, b, c],
    dano: `$AB = ${a}$ см, $AD = ${b}$ см, $AA_1 = ${c}$ см`,
    pidpysy: { AB: `${a} см`, BC: `${b} см`, AA1: `${c} см` },
    rozmiry: [1.2, 1.1, 1] as V3,
  };
}
const dovzhyna = (v: number[], e: Rebro) => v[napriam(e)];
const rivne = (v: number[], e: Rebro) => {
  const i = napriam(e);
  return tpriama(e) === VYMIRY[i] ? `$${tpriama(e)} = ${v[i]}$ см` : `$${tpriama(e)} = ${VYMIRY[i]} = ${v[i]}$ см`;
};

// ——— Рівень 1: ребра й грані, паралельні площини, середина відрізка ———

function mizhRebramy(r: Vypadok): TrenZavdannia {
  const { v, dano, pidpysy, rozmiry } = korobka(r);
  const { p, q, spilne } = r.vybir(MYMOBIZHNI);
  return {
    pytannia: `${KOROBKA}, ${dano}. Знайди відстань між прямими $${tpriama(p)}$ і $${tpriama(q)}$.`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry, linii: [{ vid: p, k: 1 }, { vid: q, k: 2 }], pidpysy }),
    vidpovid: dovzhyna(v, spilne),
    odynytsi: 'см',
    pidkazka: 'Котре ребро перетинає обидві прямі й перпендикулярне до кожної з них?',
    rozviazok: `Ребро $${tpriama(spilne)}$ перетинає обидві прямі й перпендикулярне до них. Це спільний перпендикуляр: ${rivne(v, spilne)}.`,
  };
}

function doHrani(r: Vypadok): TrenZavdannia {
  const { v, dano, pidpysy, rozmiry } = korobka(r);
  const [g1, g2, e] = r.vybir(PARY_HRANEI);
  if (r.shans(0.35))
    return {
      pytannia: `${KOROBKA}, ${dano}. Знайди відстань між площинами $${g1}$ і $${g2}$.`,
      malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry, pidpysy }),
      vidpovid: dovzhyna(v, e),
      odynytsi: 'см',
      pidkazka: 'Котрі ребра перпендикулярні до обох цих граней?',
      rozviazok: `Грані паралельні, а ребро $${tpriama(e)}$ перпендикулярне до обох. Відстань: ${rivne(v, e)}.`,
    };
  // Пряма однієї грані (ребро або діагональ) і паралельна їй друга грань.
  const [hran, insha] = r.shans() ? [g1, g2] : [g2, g1];
  const vv = hran.match(/[A-D](_1)?/g)!;
  const [i, j] = r.vybir([[0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [1, 3]]);
  const diahonal = j - i === 2;
  return {
    pytannia: `${KOROBKA}, ${dano}. Знайди відстань від прямої $${vv[i]}${vv[j]}$ до площини $${insha}$.`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry, linii: [{ vid: [vv[i].replace('_', ''), vv[j].replace('_', '')], k: 2 }], pidpysy }),
    vidpovid: dovzhyna(v, e),
    odynytsi: 'см',
    pidkazka: 'Пряма паралельна цій площині, тож усі її точки однаково віддалені. Візьми вершину: котре ребро веде від неї до площини?',
    rozviazok: `Пряма лежить у площині $${hran}$, паралельній площині $${insha}$.${diahonal ? ' Те, що це діагональ, нічого не змінює.' : ''} Відстань — довжина ребра між цими гранями: ${rivne(v, e)}.`,
  };
}

function paralelniPloshchyny(r: Vypadok): TrenZavdannia {
  const [h, p, l] = triika(r);
  const vidstan = r.shans(0.7);
  return {
    pytannia: vidstan
      ? `Кінці відрізка $AB$ лежать у двох паралельних площинах. $AB = ${l}$ см, а його проєкція на одну з них $${p}$ см. Знайди відстань між площинами.`
      : `Відстань між паралельними площинами $${h}$ см. Кінці відрізка $AB$ лежать у цих площинах, його проєкція на одну з них $${p}$ см. Знайди $AB$.`,
    malunok: pokhyliDoPloshchyny({ pidpysy: vidstan ? { AB: `${l} см`, HB: `${p} см`, AH: '?' } : { AB: '?', HB: `${p} см`, AH: `${h} см` } }),
    vidpovid: vidstan ? h : l,
    odynytsi: 'см',
    pidkazka: 'Опусти з точки $A$ перпендикуляр $AH$ на другу площину. Його довжина і є відстанню між площинами.',
    rozviazok: `$AH$ — перпендикуляр до площини, $HB$ — проєкція, кут $AHB$ прямий. $${vidstan ? `AH = ${zPifahora(l, p, '-', h)}` : `AB = ${zPifahora(h, p, '+', l)}`}.`,
  };
}

function seredyna(r: Vypadok): TrenZavdannia {
  const c = r.chyslo(4, 20);
  const d = r.krim(-8, 8, [0]);
  const [a, b] = [c - d, c + d];
  if (a < 1 || b < 1 || Math.max(a, b) > 3.2 * Math.min(a, b)) return seredyna(r);
  const naKinets = r.shans(0.35);
  const mal = (pidpysy: Record<string, string>) => vidrizokIPloshchyna({ a, b, t: 0.5, perpendykuliary: true, pidpysy });
  const trapetsiia = '$AA_1B_1B$ — трапеція, а $CC_1$ — її середня лінія.';
  if (naKinets)
    return {
      pytannia: `Відрізок $AB$ не перетинає площину $\\alpha$. Точка $A$ віддалена від неї на $${a}$ см, а середина $C$ відрізка — на $${c}$ см. Знайди відстань від точки $B$ до площини.`,
      malunok: mal({ A: `${a} см`, C: `${c} см`, B: '?' }),
      vidpovid: b,
      odynytsi: 'см',
      pidkazka: 'Відстань від середини — середнє арифметичне відстаней від кінців.',
      rozviazok: `${trapetsiia} $AA_1 + BB_1 = 2 \\cdot CC_1 = 2 \\cdot ${c} = ${2 * c}$ см, тож $BB_1 = ${2 * c} - ${a} = ${b}$ см.`,
    };
  return {
    pytannia: `Відрізок $AB$ не перетинає площину $\\alpha$. Його кінці віддалені від неї на $${a}$ см і $${b}$ см. Знайди відстань від середини $C$ відрізка до площини.`,
    malunok: mal({ A: `${a} см`, B: `${b} см`, C: '?' }),
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: 'Перпендикуляри з кінців і відрізок утворюють трапецію. Чим у ній є $CC_1$?',
    rozviazok: `${trapetsiia} $CC_1 = \\frac{${a} + ${b}}{2} = ${c}$ см.`,
  };
}

// ——— Рівень 2: мимобіжні прямі, відрізок крізь площину, котрий відрізок є відстанню ———

/** Бічне ребро з вершини `v` і діагональ основи, на яку падає висота прямокутного трикутника з вершиною `v`. */
const BICHNI: [Vershyna, Vershyna, string, [string, string]][] = [['A', 'A1', 'BD', ['AB', 'AD']], ['B', 'B1', 'AC', ['AB', 'BC']], ['C', 'C1', 'BD', ['BC', 'CD']], ['D', 'D1', 'AC', ['AD', 'CD']]];

function doDiahonali(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(1, 12);
  const [x, y] = r.shans() ? [3 * k, 4 * k] : [4 * k, 3 * k];
  const d = 5 * k;
  const h = 2.4 * k;
  const [v, v1, dia, [s1, s2]] = r.vybir(BICHNI);
  // Стороні AB (або CD) відповідає перший вимір коробки, а AD (або BC) — другий.
  const [ab, ad] = ['AB', 'CD'].includes(s1) ? [x, y] : [y, x];
  const doPloshchyny = r.shans(0.4);
  const pl = `${dia}${tnazva(`${dia[1]}1`)}`;
  return {
    pytannia: `${KOROBKA}, $AB = ${ab}$ см, $AD = ${ad}$ см. Знайди відстань між ${doPloshchyny ? `прямою $${v}${tnazva(v1)}$ і площиною $${pl}$` : `прямими $${v}${tnazva(v1)}$ і $${dia}$`}.`,
    malunok: mnohohrannyk({
      vyd: 'paralelepiped',
      rozmiry: [ab / d + 0.55, ad / d + 0.55, 1],
      linii: [{ vid: [v, v1], k: 1 }, { vid: [dia[0], dia[1]], k: 2 }],
      ploshchyny: doPloshchyny ? [{ tochky: [dia[0], dia[1], `${dia[1]}1`, `${dia[0]}1`], k: 3 }] : [],
      pidpysy: { AB: `${ab} см`, BC: `${ad} см` },
    }),
    vidpovid: des(Math.round(h * 10), 1),
    odynytsi: 'см',
    pidkazka: `Проведи з точки $${v}$ перпендикуляр до $${dia}$. Це висота прямокутного трикутника, а не половина діагоналі.`,
    rozviazok: `Проведемо $${v}K \\perp ${dia}$. $${v}K$ перпендикулярна й до бічних ребер, тож це шукана відстань. $${dia} = ${zPifahora(x, y, '+', d)}. Висота до гіпотенузи: $${v}K = \\frac{${x} \\cdot ${y}}{${d}} = ${f1(h)}$ см.`,
  };
}

function kvadratnaOsnova(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 20);
  const c = r.krim(4, 40, [n, 2 * n]);
  const [v, v1, dia] = r.vybir(BICHNI);
  const druha = dia === 'BD' ? 'AC' : 'BD';
  return {
    pytannia: `Основа $ABCD$ прямокутного паралелепіпеда $ABCDA_1B_1C_1D_1$ — квадрат з діагоналлю $${2 * n}$ см, $AA_1 = ${c}$ см. Знайди відстань між прямими $${v}${tnazva(v1)}$ і $${dia}$.`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry: [1.1, 1.1, 1.25], linii: [{ vid: [v, v1], k: 1 }, { vid: [dia[0], dia[1]], k: 2 }] }),
    vidpovid: n,
    odynytsi: 'см',
    pidkazka: `Діагоналі квадрата перпендикулярні. Де перпендикуляр із точки $${v}$ зустріне $${dia}$? Чи всі числа з умови потрібні?`,
    rozviazok: `Діагоналі квадрата перпендикулярні, тож $${v}O \\perp ${dia}$, де $O$ — центр основи. $${v}O$ перпендикулярна й до $${v}${tnazva(v1)}$. Отже, відстань — половина діагоналі $${druha}$: $${2 * n} : 2 = ${n}$ см. Висота $AA_1$ не потрібна.`,
  };
}

/** Діагоналі протилежних граней: лежать у паралельних площинах, але самі не паралельні. */
const DIAHONALI: [string, string, Rebro, string, string][] = [
  ['AC', 'B1D1', ['A', 'A1'], 'ABCD', 'A_1B_1C_1D_1'],
  ['BD', 'A1C1', ['A', 'A1'], 'ABCD', 'A_1B_1C_1D_1'],
  ['AB1', 'D1C', ['A', 'D'], 'ABB_1A_1', 'DCC_1D_1'],
  ['A1B', 'C1D', ['A', 'D'], 'ABB_1A_1', 'DCC_1D_1'],
  ['AD1', 'B1C', ['A', 'B'], 'ADD_1A_1', 'BCC_1B_1'],
  ['A1D', 'BC1', ['A', 'B'], 'ADD_1A_1', 'BCC_1B_1'],
];
const dvi = (s: string) => s.match(/[A-D]1?/g) as Rebro;
/** Лише справді мимобіжні пари, і відстань за координатами дорівнює ребру між площинами. */
const MYMOBIZHNI_DIAHONALI = DIAHONALI.filter(([p, q, e]) => {
  const [[a, b], [c, d]] = [dvi(p), dvi(q)].map((x) => x.map((v) => vershyna(v, 2, 3, 5)));
  const n = vekt(riz(b, a), riz(d, c));
  return skal(n, n) > 1e-9 && Math.abs(mizhPriamymy(a, b, c, d) - [2, 3, 5][napriam(e)]) < 1e-9;
});

function diahonaliHranei(r: Vypadok): TrenZavdannia {
  const { v, dano, pidpysy, rozmiry } = korobka(r);
  const [p, q, e, g1, g2] = r.vybir(MYMOBIZHNI_DIAHONALI);
  return {
    pytannia: `${KOROBKA}, ${dano}. Знайди відстань між прямими $${tpriama(dvi(p))}$ і $${tpriama(dvi(q))}$.`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry, linii: [{ vid: dvi(p), k: 1 }, { vid: dvi(q), k: 2 }], pidpysy }),
    vidpovid: dovzhyna(v, e),
    odynytsi: 'см',
    pidkazka: 'Знайди дві паралельні грані, у яких лежать ці прямі.',
    rozviazok: `$${tpriama(dvi(p))}$ лежить у площині $${g1}$, а $${tpriama(dvi(q))}$ — у паралельній їй площині $${g2}$. Відстань між прямими дорівнює відстані між площинами: ${rivne(v, e)}.`,
  };
}

function kriz(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 2, 24);
  if ((a + b) % 2 || Math.max(a, b) > 4 * Math.min(a, b) || Math.abs(a - b) < 2) return kriz(r);
  const c = Math.abs(a - b) / 2;
  return {
    pytannia: `Відрізок $AB$ перетинає площину $\\alpha$. Точка $A$ віддалена від неї на $${a}$ см, точка $B$ — на $${b}$ см. Знайди відстань від середини відрізка $AB$ до площини.`,
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: 'Кінці лежать по різні боки від площини. Висоту нижнього кінця запиши з мінусом, а тоді знайди середнє арифметичне.',
    rozviazok: `Точки лежать по різні боки, тож висота однієї додатна, а другої від'ємна. Середина: $\\frac{${Math.max(a, b)} - ${Math.min(a, b)}}{2} = ${c}$ см.`,
  };
}

function kotryiVidrizok(r: Vypadok): TrenZavdannia {
  const { p, q, spilne } = r.vybir(MYMOBIZHNI);
  // Хибні: відрізки між іншими кінцями цих самих ребер.
  const [a, b] = [spilne.find((v) => p.includes(v))!, spilne.find((v) => q.includes(v))!];
  const [a2, b2] = [p.find((v) => v !== a)!, q.find((v) => v !== b)!];
  const k = (x: Vershyna, y: Vershyna) => `$${tnazva(x)}${tnazva(y)}$`;
  const vidpovid = k(a, b);
  return {
    pytannia: `${KOROBKA}. Довжина котрого відрізка дорівнює відстані між прямими $${tpriama(p)}$ і $${tpriama(q)}$?`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry: [1.25, 1.2, 1], linii: [{ vid: p, k: 1 }, { vid: q, k: 2 }] }),
    vidpovid,
    varianty: r.peremishaty([vidpovid, k(a, b2), k(a2, b), k(a2, b2)]),
    pidkazka: 'Відрізок має утворювати прямі кути з обома прямими.',
    rozviazok: `${vidpovid} перпендикулярний і до $${tpriama(p)}$, і до $${tpriama(q)}$: це спільний перпендикуляр. Решта відрізків сполучають ці прямі, але мають бути довшими, бо не перпендикулярні хоча б до однієї з них.`,
  };
}

// ——— Рівень 3: відрізок, півплощина, кімната, міст, піраміда ———

function doVidrizka(r: Vypadok): TrenZavdannia {
  const [h, p, l] = triika(r);
  const vseredyni = r.shans(0.35);
  const dali = r.chyslo(p + 1, p + 15);
  const [ha, hb] = r.shans() ? [p, dali] : [dali, p];
  return {
    pytannia: `Точка $M$ віддалена від прямої $AB$ на $${h}$ см, $MH$ — перпендикуляр до цієї прямої. $HA = ${ha}$ см, $HB = ${hb}$ см, і точка $H$ ${vseredyni ? 'лежить між точками $A$ і $B$' : 'не лежить на відрізку $AB$'}. Знайди відстань від точки $M$ до відрізка $AB$.`,
    vidpovid: vseredyni ? h : l,
    odynytsi: 'см',
    pidkazka: 'Чи належить основа перпендикуляра відрізку? Якщо ні, найближча точка — один із кінців. Котрий?',
    rozviazok: vseredyni
      ? `Точка $H$ належить відрізку, тож відстань — це перпендикуляр $MH = ${h}$ см.`
      : `Точка $H$ не належить відрізку, тож найближчий його кінець — $${ha === p ? 'A' : 'B'}$. $M${ha === p ? 'A' : 'B'} = ${zPifahora(h, p, '+', l)}.`,
  };
}

function dron(r: Vypadok): TrenZavdannia {
  const [h, p, l] = triika(r);
  const nadVodoiu = r.shans(0.65);
  const [suho, voda, bereh] = r.vybir([['суходолу', 'річкою', 'берега річки'], ['суходолу', 'озером', 'берега озера'], ['поля', 'дорогою', 'краю поля']]);
  const doPolia = suho === 'поля';
  return {
    pytannia: `Дрон завис на висоті $${h}$ м над ${nadVodoiu ? voda : doPolia ? 'полем' : 'суходолом'}. Від точки під ним до прямого ${bereh} $${p}$ м. Яка відстань від дрона до ${suho}?`,
    vidpovid: nadVodoiu ? l : h,
    odynytsi: 'м',
    pidkazka: `Чи належить ${doPolia ? 'полю' : 'суходолу'} точка просто під дроном? Якщо ні, найближча точка лежить на краю.`,
    rozviazok: nadVodoiu
      ? `Точка під дроном не належить ${doPolia ? 'полю' : 'суходолу'}, тож найближча точка — на краю. Відстань $${zPifahora(h, p, '+', l, 'м')}.`
      : `Точка просто під дроном належить ${doPolia ? 'полю' : 'суходолу'}, тож відстань — це висота, $${h}$ м. Відстань до краю тут зайва.`,
  };
}

/** Кімнати: половина ширини, висота, відстань — у десятих частках метра. */
const KIMNATY = [[18, 24, 30], [32, 24, 40], [21, 28, 35], [24, 32, 40], [36, 27, 45], [20, 48, 52], [15, 36, 39], [27, 36, 45], [40, 30, 50], [48, 36, 60], [60, 25, 65], [28, 21, 35], [45, 60, 75], [30, 40, 50]];
function kimnata(r: Vypadok): TrenZavdannia {
  const [p, h, l] = r.vybir(KIMNATY);
  const de = h > 40 ? 'Спортивна зала' : h > 33 ? 'Зал' : 'Кімната';
  return {
    pytannia: `${de} завширшки $${tdes(2 * p, 1)}$ м і заввишки $${tdes(h, 1)}$ м. Лампа висить під стелею посередині між двома довгими стінами. Яка відстань від лампи до лінії, де довга стіна сходиться з підлогою?`,
    vidpovid: des(l, 1),
    odynytsi: 'м',
    pidkazka: 'Точка підлоги під лампою віддалена від стіни на половину ширини. Тепер теорема про три перпендикуляри і теорема Піфагора.',
    rozviazok: `Точка під лампою віддалена від стіни на $${tdes(2 * p, 1)} : 2 = ${tdes(p, 1)}$ м. Відрізок від лампи до тієї самої точки плінтуса теж перпендикулярний до нього: $\\sqrt{${tdes(h, 1)}^2 + ${tdes(p, 1)}^2} = ${tdes(l, 1)}$ м.`,
  };
}

/** Спільний перпендикуляр h і дві похилі: [проєкція, похила]. */
const PARY = [6, 8, 9, 12, 15, 16, 20, 21, 24, 30].flatMap((h) => {
  const v = zKatetom(h, 45);
  return v.flatMap((a, i) => v.slice(i + 1).map((b) => ({ h, a, b })));
});
function dvaVidrizky(r: Vypadok): TrenZavdannia {
  const { h, a: [p1, l1], b: [p2, l2] } = r.vybir(PARY);
  const pochatok = `Кінці відрізків $AB$ і $CD$ лежать у двох паралельних площинах.`;
  const spilne = `Відстань між площинами для обох відрізків та сама: $h = ${zPifahora(l1, p1, '-', h)}.`;
  const pidkazka = 'Спершу знайди відстань між площинами: вона спільна для обох відрізків.';
  if (r.shans())
    return {
      pytannia: `${pochatok} $AB = ${l1}$ см, а проєкції відрізків $AB$ і $CD$ на одну з площин $${p1}$ см і $${p2}$ см. Знайди $CD$.`,
      vidpovid: l2,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${spilne} $CD = ${zPifahora(h, p2, '+', l2)}.`,
    };
  return {
    pytannia: `${pochatok} $AB = ${l1}$ см, $CD = ${l2}$ см, а проєкція відрізка $AB$ на одну з площин $${p1}$ см. Знайди проєкцію відрізка $CD$.`,
    vidpovid: p2,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${spilne} Проєкція $CD$ дорівнює $${zPifahora(l2, h, '-', p2)}.`,
  };
}

/** Квадрат останнього числа дорівнює сумі квадратів трьох перших; перше — висота мосту. */
const MOSTY = [[6, 6, 7, 11], [6, 10, 15, 19], [8, 11, 16, 21], [8, 9, 12, 17], [6, 2, 9, 11], [12, 3, 4, 13], [12, 4, 6, 14], [6, 13, 18, 23], [10, 6, 15, 19], [9, 8, 12, 17], [6, 9, 18, 21], [12, 8, 9, 17]] as const;
function mist(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    const { h, a: [p, l] } = r.vybir(PARY.filter((x) => x.h <= 16));
    return {
      pytannia: `Міст проходить над прямою дорогою на висоті $${h}$ м. Пішохід стоїть на мосту просто над дорогою, а машина вже від'їхала на $${p}$ м від місця під ним. Яка зараз відстань між пішоходом і машиною?`,
      vidpovid: l,
      odynytsi: 'м',
      pidkazka: 'Висота мосту перпендикулярна до дороги. Який трикутник утворюють пішохід, місце під ним і машина?',
      rozviazok: `Висота перпендикулярна до дороги, тож трикутник прямокутний, відстань $${zPifahora(h, p, '+', l, 'м')}. Найменшою, $${h}$ м, вона була під мостом.`,
    };
  }
  const [h, x, y, l] = r.vybir(MOSTY);
  const [m, n] = r.shans() ? [x, y] : [y, x];
  return {
    pytannia: `Міст проходить над дорогою на висоті $${h}$ м, згори вони перетинаються під прямим кутом. Машина на дорозі за $${m}$ м від місця під мостом, велосипедист на мосту за $${n}$ м від місця над дорогою. Яка відстань між ними?`,
    vidpovid: l,
    odynytsi: 'м',
    pidkazka: 'Спершу подивися згори: там прямокутний трикутник із катетами вздовж дороги і мосту. Потім додай висоту.',
    rozviazok: `Згори квадрат відстані $${m}^2 + ${n}^2$, а висота мосту перпендикулярна до землі. Разом маємо $\\sqrt{${h}^2 + ${m}^2 + ${n}^2} = \\sqrt{${l * l}} = ${l}$ м.`,
  };
}

function doBichnoiHrani(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(1, 8);
  const [p, h] = r.shans() ? [3 * k, 4 * k] : [4 * k, 3 * k];
  return {
    pytannia: `$O$ — центр квадрата $ABCD$ зі стороною $${2 * p}$ см, пряма $SO$ перпендикулярна до його площини, $SO = ${h}$ см. Знайди відстань від точки $O$ до площини $SCD$.`,
    malunok: kvadratITochka({ linii: ['SC', 'SD', 'SK'], vPloshchyni: ['OK'], pidpysy: { SO: `${h} см`, AD: `${2 * p} см` } }),
    vidpovid: des(24 * k, 1),
    odynytsi: 'см',
    pidkazka: 'Нехай $K$ — середина $CD$. Площина $SOK$ перпендикулярна до $CD$. Проведи в трикутнику $SOK$ висоту до гіпотенузи $SK$.',
    rozviazok: `$K$ — середина $CD$, $OK = ${2 * p} : 2 = ${p}$ см. $CD$ перпендикулярна до площини $SOK$, тому висота $OP$ трикутника $SOK$ перпендикулярна і до $SK$, і до $CD$: це відстань до площини $SCD$. $SK = ${zPifahora(h, p, '+', 5 * k)}, $OP = \\frac{${h} \\cdot ${p}}{${5 * k}} = ${tdes(24 * k, 1)}$ см.`,
  };
}

export default {
  rivni: ['ребра, грані, паралельні площини', 'мимобіжні прямі, середина відрізка', 'відрізок, кімната, міст, піраміда'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([mizhRebramy, doHrani, paralelniPloshchyny, seredyna])(r);
    if (riven === 2) return r.vybir([doDiahonali, doDiahonali, kvadratnaOsnova, diahonaliHranei, kriz, kotryiVidrizok])(r);
    return r.vybir([doVidrizka, dron, kimnata, dvaVidrizky, mist, doBichnoiHrani])(r);
  },
} satisfies Henerator;
