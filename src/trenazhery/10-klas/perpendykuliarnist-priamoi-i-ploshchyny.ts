// Перпендикулярність прямої і площини (Істер, геометрія 10, § 6): кут між прямими куба (зокрема мимобіжними), пряма, перпендикулярна до
// грані, котрий кут прямий, чи перпендикулярні прямі; чи досить двох даних прямих, котрої прямої бракує, що випливає (паралельність і
// перпендикулярність разом), пряма, перпендикулярна до діагонального перерізу, скільки ребер і діагоналей; прямокутник, ромб і
// трикутник із перпендикуляром, стовпи з тросом, перевірка щогли рулеткою. Кути рахуємо за координатами вершин.
import { des, type Henerator, tdes, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { mnohohrannyk } from '../pererizy.ts';
import { dvaStovpy, kvadratITochka, priamokutnykIPerpendykuliar, serednaHipotenuzy, triika, TRIIKY, zKatetom, zPifahora } from '../perpendykuliarnist.ts';
import { GRANI, REBRA, VERSHYNY, nul, perpendykuliarnaDoPloshchyny, riz, rozmishchennia, skal, tploshchyna, tpriama, vekt, vershyna, type V3 } from '../prostir.ts';

const KUB = '$ABCDA_1B_1C_1D_1$ — куб.';
const T = Object.fromEntries(VERSHYNY.map((v) => [v, vershyna(v)])) as Record<string, V3>;
type Pr = [string, string];
const napriam = ([p, q]: Pr) => riz(T[q], T[p]);
/** Букви прямої за алфавітом: ['B', 'A1'] → A₁B. */
const poriadok = (l: Pr) => [...l].sort((x, y) => x[0].localeCompare(y[0]) || x.length - y.length) as Pr;
const t = (l: Pr) => `$${tpriama(poriadok(l))}$`;
const paralelni = (p: Pr, q: Pr) => nul(vekt(napriam(p), napriam(q)));
const kutMizh = (p: Pr, q: Pr) => {
  const [u, w] = [napriam(p), napriam(q)];
  return Math.round((Math.acos(Math.min(1, Math.abs(skal(u, w)) / Math.sqrt(skal(u, u) * skal(w, w)))) * 180) / Math.PI);
};
const REBRA_KUBA = REBRA.map((e) => poriadok(e as Pr));
const DIAHONALI = GRANI.flatMap(([a, b, c, d]): Pr[] => [poriadok([a, c]), poriadok([b, d])]);
const PRIAMI = [...REBRA_KUBA, ...DIAHONALI];
const PROSTOROVI: Pr[] = [['A', 'C1'], ['B', 'D1'], ['A1', 'C'], ['B1', 'D']];
const rebro = (l: Pr) => REBRA_KUBA.some((e) => e.join() === poriadok(l).join());
const hranZ = (...v: string[]) => GRANI.find((g) => v.every((x) => (g as string[]).includes(x))) as string[] | undefined;
const kub = (o: Parameters<typeof mnohohrannyk>[0] = {}) => mnohohrannyk({ vyd: 'kub', rozmiry: [1, 1, 1], W: 280, ...o });
const spysok = (tt: string[]) => (tt.length > 1 ? `${tt.slice(0, -1).join(', ')} і ${tt[tt.length - 1]}` : tt[0]);

// ——— Рівень 1: кути і прямі в кубі ———

/** Одну з прямих замінюємо паралельною, щоб вони мали спільну вершину або були діагоналями однієї грані. */
function zvesty(p: Pr, q: Pr): { stoit: Pr; stala: Pr; bula: Pr } {
  for (const [stoit, bula] of [[p, q], [q, p]]) {
    const stala = [bula, ...PRIAMI.filter((l) => paralelni(l, bula))].find((l) => l.some((v) => stoit.includes(v)));
    if (stala) return { stoit, stala, bula };
  }
  return { stoit: p, stala: [q, ...PRIAMI.filter((l) => paralelni(l, q))].find((l) => hranZ(...p, ...l))!, bula: q };
}

function chomuKut(p: Pr, q: Pr) {
  const { stoit, stala, bula } = zvesty(p, q);
  const pochatok = stala.join() === bula.join() ? 'Прямі перетинаються.' : `${t(stala).slice(0, -1)} \\parallel ${t(bula).slice(1)}, тож шукаємо кут між ${t(stoit)} і ${t(stala)}.`;
  const v = stala.find((x) => stoit.includes(x));
  const kintsi = [stoit, stala].map((l) => l.find((x) => x !== v)!);
  const [r1, r2] = [rebro(stoit), rebro(stala)];
  if (r1 && r2) return `${pochatok} Це сусідні сторони квадрата, кут між ними $90°$.`;
  if (r1 !== r2) {
    const [reb, dia] = r1 ? [stoit, stala] : [stala, stoit];
    return hranZ(...reb, ...dia)
      ? `${pochatok} Діагональ квадрата ділить його прямий кут навпіл: $45°$.`
      : `${pochatok} Ребро ${t(reb)} перпендикулярне до площини грані, у якій лежить ${t(dia)}, тож кут дорівнює $90°$.`;
  }
  return v
    ? `${pochatok} Трикутник $${tploshchyna([v, ...kintsi].sort())}$ рівносторонній: усі його сторони — діагоналі однакових граней. Кут дорівнює $60°$.`
    : `${pochatok} Це діагоналі одного квадрата, вони перпендикулярні: $90°$.`;
}

/** Дві прямі куба: ребра або діагоналі граней, частіше мимобіжні. */
function paraPriamykh(r: Vypadok, dobre: (kut: number) => boolean): [Pr, Pr] {
  for (;;) {
    const [p, q] = [r.vybir(PRIAMI), r.vybir(PRIAMI)];
    if (paralelni(p, q) || !dobre(kutMizh(p, q))) continue;
    if (rozmishchennia(T[p[0]], T[p[1]], T[q[0]], T[q[1]]) !== 'мимобіжні' && !r.shans(0.15)) continue;
    return [p, q];
  }
}
const dviPriami = (p: Pr, q: Pr) => kub({ linii: [{ vid: p, k: 4 }, { vid: q, k: 1 }] });

function kutVKubi(r: Vypadok): TrenZavdannia {
  const kut = r.vybir([45, 60, 60, 90]);
  const [p, q] = paraPriamykh(r, (k) => k === kut);
  return {
    pytannia: `${KUB} Знайди кут між прямими ${t(p)} і ${t(q)}.`,
    malunok: dviPriami(p, q),
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: 'Якщо спільної точки немає, заміни одну з прямих паралельною, щоб вони зустрілися. У якій фігурі лежить кут, що вийшов?',
    rozviazok: chomuKut(p, q),
  };
}

function chyPerpendykuliarni(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  const [p, q] = paraPriamykh(r, (k) => (k === 90) === tak);
  return {
    pytannia: `${KUB} Чи перпендикулярні прямі ${t(p)} і ${t(q)}?`,
    malunok: dviPriami(p, q),
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Перпендикулярні прямі в просторі можуть і не перетинатися. Перенеси одну з них паралельно і знайди кут.',
    rozviazok: chomuKut(p, q),
  };
}

function doHrani(r: Vypadok): TrenZavdannia {
  const g = r.vybir(GRANI) as string[];
  const doG = (l: Pr) => perpendykuliarnaDoPloshchyny(T[l[0]], T[l[1]], g.slice(0, 3).map((v) => T[v]));
  const dobra = r.vybir(REBRA_KUBA.filter(doG));
  const pokhyli = DIAHONALI.filter((d) => d.some((v) => g.includes(v)) && !d.every((v) => g.includes(v)));
  const khybni = [r.vybir(REBRA_KUBA.filter((e) => !doG(e))), ...r.peremishaty(pokhyli).slice(0, 2)];
  const v = dobra.find((x) => g.includes(x))!;
  const i = g.indexOf(v);
  const [s1, s2]: Pr[] = [[v, g[(i + 1) % 4]], [v, g[(i + 3) % 4]]];
  return {
    pytannia: `${KUB} Котра з прямих перпендикулярна до площини грані $${tploshchyna(g)}$?`,
    malunok: kub({ ploshchyny: [{ tochky: g, k: 3 }] }),
    vidpovid: t(dobra),
    varianty: r.peremishaty([dobra, ...khybni]).map(t),
    pidkazka: 'Шукай ребро, яке виходить із вершини цієї грані, але не лежить у ній. Які кути воно утворює зі сторонами грані?',
    rozviazok: `${t(dobra).slice(0, -1)} \\perp ${t(s1).slice(1)} і ${t(dobra).slice(0, -1)} \\perp ${t(s2).slice(1)}, бо грані куба — квадрати. Прямі ${t(s1)} і ${t(s2)} перетинаються, тож за ознакою ${t(dobra)} перпендикулярна до площини грані.`,
  };
}

function kotryiPriamyi(r: Vypadok): TrenZavdannia {
  const v = r.vybir(['B', 'C', 'D']);
  const inshi = ['B', 'C', 'D'];
  const khybni = r.peremishaty([...inshi.map((x) => `M${x}A`), ...inshi.map((x) => `AM${x}`)]).slice(0, 3);
  const kut = (s: string) => `$\\angle ${s}$`;
  return {
    pytannia: `Пряма $MA$ перпендикулярна до площини ${r.vybir(['прямокутника', 'паралелограма'])} $ABCD$. Котрий із кутів прямий?`,
    malunok: priamokutnykIPerpendykuliar({ linii: ['MB', 'MC', 'MD'], vPloshchyni: ['AC'] }),
    vidpovid: kut(`MA${v}`),
    varianty: r.peremishaty([`MA${v}`, ...khybni]).map(kut),
    pidkazka: 'Пряма, перпендикулярна до площини, утворює прямий кут із кожною прямою в ній. У якій точці $MA$ зустрічає ці прямі?',
    rozviazok: `Пряма $A${v}$ лежить у площині $ABCD$, а $MA$ перпендикулярна до кожної прямої цієї площини. Отже, кут $MA${v}$ прямий.`,
  };
}

// ——— Рівень 2: чи досить цього ———

interface Fihura {
  /** Назва в родовому відмінку: після «до сторін …» — повна, після «до площини …» — коротка. */
  fihura: string;
  ploshcha: string;
  /** До чого перпендикулярна пряма a, чи досить цього і чому. */
  vypadky: [string, boolean, string][];
}
const PARAL = 'Ці прямі паралельні, тобто мають один напрям. Ознака вимагає двох прямих, які перетинаються.';
const chotyrykutnyk = (rod: string): Fihura => ({
  fihura: `${rod} $ABCD$`,
  ploshcha: rod,
  vypadky: [
    ['сторін $AB$ і $BC$', true, 'Сторони $AB$ і $BC$ перетинаються в точці $B$.'],
    ['сторін $AB$ і $AD$', true, 'Сторони $AB$ і $AD$ перетинаються в точці $A$.'],
    ['сторін $AB$ і $CD$', false, PARAL],
    ['сторін $BC$ і $AD$', false, PARAL],
    ['діагоналей $AC$ і $BD$', true, 'Діагоналі перетинаються.'],
    ['сторони $CD$ і діагоналі $AC$', true, 'Прямі $CD$ і $AC$ перетинаються в точці $C$.'],
  ],
});
const FIHURY: Fihura[] = [
  {
    fihura: 'трикутника $ABC$',
    ploshcha: 'трикутника',
    vypadky: [
      ['сторін $AB$ і $AC$', true, 'Сторони $AB$ і $AC$ перетинаються в точці $A$.'],
      ['сторони $AB$ і медіани $CM$', true, 'Медіана $CM$ перетинає сторону $AB$ у точці $M$.'],
      ['сторони $BC$ і паралельної їй середньої лінії', false, PARAL],
    ],
  },
  chotyrykutnyk('паралелограма'),
  chotyrykutnyk('прямокутника'),
  chotyrykutnyk('ромба'),
  {
    fihura: 'трапеції $ABCD$ ($AD \\parallel BC$)',
    ploshcha: 'трапеції',
    vypadky: [
      ['обох основ', false, PARAL],
      ['обох бічних сторін', true, 'Бічні сторони не паралельні, тож прямі, на яких вони лежать, перетинаються.'],
      ['основи $AD$ і бічної сторони $AB$', true, 'Сторони $AD$ і $AB$ перетинаються в точці $A$.'],
      ['основи $BC$ і середньої лінії', false, 'Середня лінія трапеції паралельна основам. Напрям один, а ознака вимагає двох прямих, які перетинаються.'],
    ],
  },
  {
    fihura: 'правильного шестикутника $ABCDEF$',
    ploshcha: 'шестикутника',
    vypadky: [
      ['сторін $AB$ і $DE$', false, `Протилежні сторони правильного шестикутника паралельні. ${PARAL}`],
      ['сторін $AB$ і $BC$', true, 'Сторони $AB$ і $BC$ перетинаються в точці $B$.'],
      ['сторін $AB$ і $CD$', true, 'Прямі $AB$ і $CD$ не паралельні, тож перетинаються, якщо їх продовжити.'],
    ],
  },
  {
    fihura: 'круга',
    ploshcha: 'круга',
    vypadky: [
      ['двох діаметрів', true, 'Два діаметри перетинаються в центрі.'],
      ['двох паралельних хорд', false, PARAL],
      ['хорд $AB$ і $AC$', true, 'Хорди перетинаються в точці $A$.'],
    ],
  },
];

function chyDosyt(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FIHURY);
  const tak = r.shans();
  const [do_, , chomu] = r.vybir(f.vypadky.filter((v) => v[1] === tak));
  return {
    pytannia: `Пряма $${r.vybir(['a', 'b', 'c', 'm'])}$ перпендикулярна до ${do_} ${f.fihura}. Чи обов'язково вона перпендикулярна до площини ${f.ploshcha}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Ознака вимагає двох прямих цієї площини, і вони мають перетинатися. Чи перетинаються ці?',
    rozviazok: tak ? `${chomu} За ознакою пряма перпендикулярна до площини.` : `${chomu} Пряма може бути похилою до площини.`,
  };
}

function brakuie(r: Vypadok): TrenZavdannia {
  const rod = r.vybir(['паралелограма', 'прямокутника', 'ромба']);
  const [dana, paral] = r.vybir([['AB', 'CD'], ['BC', 'AD'], ['CD', 'AB'], ['AD', 'BC']]);
  const dobra = r.vybir([...['AB', 'BC', 'CD', 'AD'].filter((s) => s !== dana && s !== paral), 'AC', 'BD']);
  const DOSYT = `жодної, досить $${dana}$`;
  return {
    pytannia: `Пряма $${r.vybir(['a', 'b', 'c', 'm'])}$ перпендикулярна до сторони $${dana}$ ${rod} $ABCD$. Для якої ще прямої треба перевірити прямий кут, щоб довести перпендикулярність до площини?`,
    vidpovid: `$${dobra}$`,
    varianty: r.peremishaty([`$${dobra}$`, `$${paral}$`, DOSYT]),
    pidkazka: 'Друга пряма має йти в іншому напрямку, тобто перетинати першу.',
    rozviazok: `Прямі $${dana}$ і $${paral}$ паралельні, це той самий напрям. А $${dobra}$ перетинає $${dana}$, тож за ознакою двох таких прямих досить.`,
  };
}

const PO_RIZNOMU = 'може бути по-різному';
function shchoVyplyvaie(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.peremishaty(['a', 'b', 'c', 'm', 'n', 'p']);
  const [al, be] = r.peremishaty(['\\alpha', '\\beta', '\\gamma']);
  const [umova, shcho, vidpovid, chomu] = r.vybir<[string, string, string, string]>([
    [`Різні прямі $${a}$ і $${b}$ перпендикулярні до площини $${al}$`, `прямі $${a}$ і $${b}$`, 'паралельні', 'Дві прямі, перпендикулярні до однієї площини, паралельні, як два стовпи, що стоять рівно.'],
    [`$${a} \\parallel ${b}$ і $${a} \\perp ${al}$`, `пряма $${b}$ і площина $${al}$`, 'перпендикулярні', `Пряма $${b}$ має той самий напрям, що й $${a}$, тож утворює з прямими площини такі самі кути.`],
    [`$${al} \\parallel ${be}$ і $${a} \\perp ${al}$`, `пряма $${a}$ і площина $${be}$`, 'перпендикулярні', 'Пряма, перпендикулярна до однієї з паралельних площин, перпендикулярна й до другої: стовп стоїть рівно і до підлоги, і до стелі.'],
    [`Різні площини $${al}$ і $${be}$ перпендикулярні до прямої $${a}$`, `площини $${al}$ і $${be}$`, 'паралельні', 'Дві площини, перпендикулярні до однієї прямої, паралельні, як полиці, крізь які проходить одна стійка.'],
    [`У просторі прямі $${a}$ і $${b}$ перпендикулярні до прямої $${c}$`, `прямі $${a}$ і $${b}$`, PO_RIZNOMU, 'У куті кімнати три ребра попарно перпендикулярні, а дві ніжки стола, перпендикулярні до того самого краю, паралельні. Отже, буває по-різному.'],
    [`$${a} \\perp ${al}$, а пряма $${b}$ лежить у площині $${al}$`, `прямі $${a}$ і $${b}$`, 'перпендикулярні', 'Пряма, перпендикулярна до площини, перпендикулярна до кожної прямої в ній.'],
    [`$${a} \\perp ${al}$ і $${b} \\parallel ${al}$`, `прямі $${a}$ і $${b}$`, 'перпендикулярні', `У площині $${al}$ є пряма, паралельна $${b}$, а $${a}$ перпендикулярна до кожної прямої цієї площини.`],
    [`Прямі $${a}$ і $${b}$ паралельні площині $${al}$`, `прямі $${a}$ і $${b}$`, PO_RIZNOMU, 'Уяви дві лінії на стелі, паралельній підлозі: вони можуть бути паралельними, перпендикулярними або перетинатися під іншим кутом.'],
    [`Пряма $${a}$ перпендикулярна до прямої $${b}$, яка лежить у площині $${al}$`, `пряма $${a}$ і площина $${al}$`, PO_RIZNOMU, 'Однієї прямої замало: пряма може бути і перпендикулярною до площини, і похилою, і навіть лежати в ній.'],
  ]);
  return {
    pytannia: `${umova}. Як розміщені ${shcho}?`,
    vidpovid,
    varianty: ['паралельні', 'перпендикулярні', PO_RIZNOMU],
    pidkazka: 'Уяви стовпи, підлогу, стелю й куток кімнати. Чи можна придумати два різні приклади?',
    rozviazok: chomu,
  };
}

function doPererizu(r: Vypadok): TrenZavdannia {
  const g = r.vybir(GRANI) as string[];
  const [p, d]: Pr[] = r.peremishaty([[g[0], g[2]], [g[1], g[3]]]);
  const navproty = (v: string) => REBRA_KUBA.find((e) => e.includes(v) && !e.every((x) => g.includes(x)))!.find((x) => x !== v)!;
  const ploshchyna = [d[0], d[1], navproty(d[1]), navproty(d[0])];
  const doP = (l: Pr) => perpendykuliarnaDoPloshchyny(T[l[0]], T[l[1]], ploshchyna.slice(0, 3).map((v) => T[v]));
  const khybni = [
    r.vybir(REBRA_KUBA.filter((e) => !e.every((v) => ploshchyna.includes(v)))),
    r.vybir(DIAHONALI.filter((x) => !doP(x) && !x.every((v) => ploshchyna.includes(v)))),
    r.vybir(PROSTOROVI.filter((x) => !doP(x) && !x.every((v) => ploshchyna.includes(v)))),
  ];
  const e: Pr = [d[0], navproty(d[0])];
  return {
    pytannia: `${KUB} Котра з прямих перпендикулярна до зафарбованої площини $${tploshchyna(ploshchyna)}$?`,
    malunok: kub({ ploshchyny: [{ tochky: ploshchyna, k: 1 }] }),
    vidpovid: t(p),
    varianty: r.peremishaty([p, ...khybni]).map(t),
    pidkazka: 'Шукай пряму, перпендикулярну до двох сторін зафарбованого прямокутника. Одна з цих сторін — діагональ грані. Що ти знаєш про діагоналі квадрата?',
    rozviazok: `${t(p).slice(0, -1)} \\perp ${t(d).slice(1)}, бо це діагоналі квадрата. ${t(p).slice(0, -1)} \\perp ${t(e).slice(1)}, бо ребро ${t(e)} перпендикулярне до площини грані $${tploshchyna(g)}$. Прямі ${t(d)} і ${t(e)} лежать у зафарбованій площині й перетинаються, тож за ознакою ${t(p)} до неї перпендикулярна.`,
  };
}

function skilkyPerpendykuliarnykh(r: Vypadok): TrenZavdannia {
  const [doChoho, nazva]: [Pr, string] = r.shans() ? [r.vybir(REBRA_KUBA), 'ребра'] : [r.vybir(DIAHONALI), 'діагоналі грані'];
  const [sered, shcho]: [Pr[], string] = r.shans(0.6) ? [REBRA_KUBA, 'ребер'] : [DIAHONALI, 'діагоналей граней'];
  const usi = sered.filter((l) => l.join() !== doChoho.join() && kutMizh(l, doChoho) === 90);
  return {
    pytannia: `${KUB} Скільки ${shcho} куба перпендикулярні до ${nazva} ${t(doChoho)}? Рахуй і ті, що з ${nazva === 'ребра' ? 'ним' : 'нею'} не перетинаються.`,
    malunok: kub({ linii: [{ vid: doChoho, k: 4 }] }),
    vidpovid: usi.length,
    pidkazka: nazva === 'ребра' ? 'Це ребро перпендикулярне до двох граней куба, а отже, до кожної прямої в них.' : 'Які ребра перпендикулярні до грані, у якій лежить ця діагональ? А яка діагональ перпендикулярна до неї в тому самому квадраті?',
    rozviazok: `${shcho === 'ребер' ? 'Це ребра' : 'Це діагоналі'} ${spysok(usi.map(t))}. Усього $${usi.length}$.`,
  };
}

// ——— Рівень 3: обчислення ———

/** Прямокутник a × b з цілою діагоналлю d, перпендикуляр h і цілий відрізок MC. */
const PRIAMOKUTNYKY = TRIIKY.flatMap(([x, y, d]) => [[x, y, d], [y, x, d]]).flatMap(([a, b, d]) => zKatetom(d).map(([h, m]) => ({ a, b, d, h, m })));

function priamokutnyk(r: Vypadok): TrenZavdannia {
  const { a, b, h, d, m } = r.vybir(PRIAMOKUTNYKY);
  const shcho = r.vybir(['MC', 'MC', 'MA', 'BC'] as const);
  const dano = { AB: a, BC: b, MA: h, MC: m };
  const vidomi = (Object.keys(dano) as (keyof typeof dano)[]).filter((x) => x !== shcho);
  const pidpysy = Object.fromEntries([...vidomi.map((x) => [x, `${dano[x]} см`]), [shcho, '?']]);
  const chomu = '$AC$ лежить у площині прямокутника, тож кут $MAC$ прямий.';
  return {
    pytannia: `Пряма $MA$ перпендикулярна до площини прямокутника $ABCD$. ${vidomi.map((x) => `$${x} = ${dano[x]}$ см`).join(', ')}. Знайди $${shcho}$.`,
    malunok: priamokutnykIPerpendykuliar({ linii: ['MC'], vPloshchyni: ['AC'], pidpysy }),
    vidpovid: dano[shcho],
    odynytsi: 'см',
    pidkazka: 'Тут два прямокутні трикутники: один у площині прямокутника, другий — із прямим кутом при вершині A. Почни з того, у якому відомо дві сторони.',
    rozviazok:
      shcho === 'MC'
        ? `У трикутнику $ABC$: $AC = ${zPifahora(a, b, '+', d)}. ${chomu} $MC = ${zPifahora(h, d, '+', m)}.`
        : shcho === 'MA'
          ? `У трикутнику $ABC$: $AC = ${zPifahora(a, b, '+', d)}. ${chomu} $MA = ${zPifahora(m, d, '-', h)}.`
          : `${chomu} $AC = ${zPifahora(m, h, '-', d)}. У трикутнику $ABC$: $BC = ${zPifahora(d, a, '-', b)}.`,
  };
}

function romb(r: Vypadok): TrenZavdannia {
  const kvadrat = r.shans(0.35);
  const [h, p, c] = triika(r);
  let q = p;
  if (!kvadrat) while (q === p || q > 2 * p || p > 2 * q) q = r.chyslo(3, 24);
  const [v, para] = r.vybir([['A', 'AC'], ['C', 'AC'], ['B', 'BD'], ['D', 'BD']]);
  const druha = para === 'AC' ? 'BD' : 'AC';
  const dano = kvadrat ? `$AC = BD = ${2 * p}$ см` : r.shans() ? `$${para} = ${2 * p}$ см, $${druha} = ${2 * q}$ см` : `$${druha} = ${2 * q}$ см, $${para} = ${2 * p}$ см`;
  return {
    pytannia: `Діагоналі ${kvadrat ? 'квадрата' : 'ромба'} $ABCD$ перетинаються в точці $O$, ${dano}. Пряма $SO$ перпендикулярна до площини ${kvadrat ? 'квадрата' : 'ромба'}, $SO = ${h}$ см. Знайди $S${v}$.`,
    malunok: kvadratITochka({ linii: [`S${v}`], vPloshchyni: ['AC', 'BD'], pidpysy: { SO: `${h} см`, [`S${v}`]: '?' } }),
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: `Точка $O$ ділить діагоналі навпіл. Знайди $O${v}$ і розглянь прямокутний трикутник $SO${v}$.`,
    rozviazok: `$O${v} = ${2 * p} : 2 = ${p}$ см. Пряма $O${v}$ лежить у площині ${kvadrat ? 'квадрата' : 'ромба'}, тож кут $SO${v}$ прямий: $S${v} = ${zPifahora(h, p, '+', c)}.`,
  };
}

/** Прямокутний трикутник з катетами a, b: половина гіпотенузи m, перпендикуляр h, відстань km. */
const MEDIANY = TRIIKY.filter(([, , c]) => c % 2 === 0).flatMap(([a, b, c]) => zKatetom(c / 2, 40).map(([h, z]) => ({ a, b, c, m: c / 2, h, z })));

function mediana(r: Vypadok): TrenZavdannia {
  const { a: a0, b: b0, c, m, h, z } = r.vybir(MEDIANY);
  const [a, b] = r.shans() ? [a0, b0] : [b0, a0];
  return {
    pytannia: `У трикутнику $ABC$ кут $C$ прямий, $AC = ${a}$ см, $BC = ${b}$ см, $M$ — середина $AB$. Пряма $KC$ перпендикулярна до площини трикутника, $KC = ${h}$ см. Знайди $KM$.`,
    malunok: serednaHipotenuzy({ linii: ['KM'], vPloshchyni: ['CM'], pidpysy: { AC: `${a} см`, BC: `${b} см`, KC: `${h} см`, KM: '?' } }),
    vidpovid: z,
    odynytsi: 'см',
    pidkazka: 'Медіана, проведена до гіпотенузи, дорівнює її половині. А який кут між KC і цією медіаною?',
    rozviazok: `$AB = ${zPifahora(a, b, '+', c)}, медіана $CM = ${c} : 2 = ${m}$ см. Кут $KCM$ прямий, бо $CM$ лежить у площині трикутника. $KM = ${zPifahora(h, m, '+', z)}.`,
  };
}

const STOVPY = [
  { shcho: 'Два стовпи', yaki: 'заввишки', tros: 'Між верхівками натягнуто трос', yoho: 'Яка довжина троса', dovzh: 'завдовжки', nyz: 'нижчого стовпа', vys: 'вищого стовпа' },
  { shcho: 'Дві щогли', yaki: 'заввишки', tros: 'Між верхівками натягнуто гірлянду', yoho: 'Яка довжина гірлянди', dovzh: 'завдовжки', nyz: 'нижчої щогли', vys: 'вищої щогли' },
  { shcho: 'Дві антени', yaki: 'заввишки', tros: 'Між верхівками натягнуто дріт', yoho: 'Яка довжина дроту', dovzh: 'завдовжки', nyz: 'нижчої антени', vys: 'вищої антени' },
] as const;

function stovpy(r: Vypadok): TrenZavdannia {
  const s = r.vybir(STOVPY);
  const [d, riznytsia, l] = triika(r);
  const nyz = r.chyslo(2, 9);
  const vys = nyz + riznytsia;
  const shcho = r.vybir(['tros', 'tros', 'vidstan', 'vysota'] as const);
  const m = (x: number) => `$${x}$ м`;
  const livyi = r.shans();
  const pidpysy = { AA: shcho === 'vysota' && !livyi ? '?' : `${livyi ? nyz : vys} м`, BB: shcho === 'vysota' && livyi ? '?' : `${livyi ? vys : nyz} м`, AB: shcho === 'vidstan' ? '?' : `${d} м`, T: shcho === 'tros' ? '?' : `${l} м` };
  const pytannia = {
    tros: `${s.shcho} ${s.yaki} ${m(nyz)} і ${m(vys)} перпендикулярні до землі, відстань між ними ${m(d)}. ${s.tros}. ${s.yoho}?`,
    vidstan: `${s.shcho} ${s.yaki} ${m(nyz)} і ${m(vys)} перпендикулярні до землі. ${s.tros} ${s.dovzh} ${m(l)}. Яка відстань між ними на землі?`,
    vysota: `${s.shcho} перпендикулярні до землі, відстань між ними ${m(d)}. ${s.tros} ${s.dovzh} ${m(l)}. Висота ${s.nyz} ${m(nyz)}. Яка висота ${s.vys}?`,
  }[shcho];
  const pochatok = 'Дві прямі, перпендикулярні до землі, паралельні, тож усе лежить в одній площині. Від нижчої верхівки проводимо відрізок, паралельний землі.';
  return {
    pytannia,
    malunok: dvaStovpy({ a: livyi ? nyz : vys, b: livyi ? vys : nyz, d, pidpysy }),
    vidpovid: { tros: l, vidstan: d, vysota: vys }[shcho],
    odynytsi: 'м',
    pidkazka: 'Проведи від нижчої верхівки відрізок, паралельний землі. Він ділить фігуру на прямокутник і прямокутний трикутник.',
    rozviazok: {
      tros: `${pochatok} Катети трикутника: $${d}$ м і $${vys} - ${nyz} = ${riznytsia}$ м. Гіпотенуза $${zPifahora(d, riznytsia, '+', l, 'м')}.`,
      vidstan: `${pochatok} Один катет $${vys} - ${nyz} = ${riznytsia}$ м, гіпотенуза $${l}$ м. Другий катет $${zPifahora(l, riznytsia, '-', d, 'м')}.`,
      vysota: `${pochatok} Гіпотенуза $${l}$ м, один катет $${d}$ м. Другий катет $${zPifahora(l, d, '-', riznytsia, 'м')}. Висота $${nyz} + ${riznytsia} = ${vys}$ м.`,
    }[shcho],
  };
}

/** Позначки на землі й на щоглі, у десятих метра. */
const RULETKA = [[9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [6, 8, 10], [21, 28, 35], [10, 24, 26], [5, 12, 13], [8, 15, 17], [16, 30, 34], [7, 24, 25]] as const;

function ruletka(r: Vypadok): TrenZavdannia {
  let [p, h, q] = r.vybir(RULETKA) as unknown as [number, number, number];
  if (r.shans()) [p, h] = [h, p];
  const m = (x: number) => `$${tdes(x, 1)}$ м`;
  const obchyslennia = `$\\sqrt{${tdes(p, 1)}^2 + ${tdes(h, 1)}^2} = ${tdes(q, 1)}$ м`;
  if (r.shans(0.55))
    return {
      pytannia: `Щоб перевірити, чи щогла перпендикулярна до землі, на щоглі ставлять позначку на висоті ${m(h)}, а на землі за ${m(p)} від основи. Якою має бути відстань між позначками, якщо кут прямий?`,
      vidpovid: des(q, 1),
      odynytsi: 'м',
      pidkazka: 'Відрізки на щоглі й на землі — катети прямокутного трикутника.',
      rozviazok: `Відстань між позначками — гіпотенуза: ${obchyslennia}.`,
    };
  const tak = r.shans();
  const q2 = tak ? q : q + r.vybir([-1, 1, 2]);
  const [v1, v2] = tak || r.shans() ? [q, q2] : [q2, q];
  return {
    pytannia: `На щоглі поставили позначку на висоті ${m(h)}, а на землі дві позначки за ${m(p)} від основи, у різних, не протилежних напрямках. Рулетка показала відстані ${m(v1)} і ${m(v2)}. Чи перпендикулярна щогла до землі?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Якою була б відстань між позначками, якби кут був прямий? Порівняй з обома вимірами.',
    rozviazok: `Якщо кут прямий, відстань дорівнює ${obchyslennia}. ${tak ? 'Обидва виміри такі, тож щогла перпендикулярна до двох прямих, які перетинаються, а отже, і до землі.' : `Один із вимірів інший, $${tdes(q2, 1)}$ м, тож у цьому напрямку кут не прямий, і щогла похила.`}`,
  };
}

export default {
  rivni: ['кути і прямі в кубі', 'чи досить цього', 'обчислення'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([kutVKubi, kutVKubi, doHrani, kotryiPriamyi, chyPerpendykuliarni])(r);
    if (riven === 2) return r.vybir([chyDosyt, brakuie, shchoVyplyvaie, shchoVyplyvaie, doPererizu, skilkyPerpendykuliarnykh])(r);
    return r.vybir([priamokutnyk, romb, mediana, stovpy, ruletka])(r);
  },
} satisfies Henerator;
