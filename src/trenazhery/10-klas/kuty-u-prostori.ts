// Кути в просторі (Істер, геометрія 10, § 10): кут між прямою і площиною (похила та її проєкція), кут між площинами, площа
// ортогональної проєкції, діагональ паралелепіпеда, прямі й площини куба, нахил ребра і грані піраміди, дах, ухил дороги, тінь.
// Кути беремо 0°, 30°, 45°, 60°, 90°; кути в кубі рахуємо за координатами. На малюнку кут завжди той самий, щоб не видавав відповіді.
import { type Henerator, type TrenZavdannia, type Vypadok, des, tdes } from '../dopomoha.ts';
import { kutMizhPloshchynamy } from '../kutyVidstani.ts';
import { mnohohrannyk } from '../pererizy.ts';
import { kvadratITochka, pokhyliDoPloshchyny, triika, zPifahora } from '../perpendykuliarnist.ts';
import { type Vershyna, type V3, GRANI, REBRA, VERSHYNY, ploshchaNaMalunku, riz, skal, tnazva, tploshchyna, tpriama, vekt, vershyna } from '../prostir.ts';

const cm = (v: string, x: number | string) => `$${v} = ${x}$ см`;
const TG = '\\operatorname{tg}';

// ——— Рівень 1: похила та її проєкція, дві площини, площа проєкції ———

/** Два відрізки прямокутного трикутника, за якими видно кут: [кут, перший, його довжина (TeX і текст), другий …, функція]. */
type Dano = [number, string, string, string, string, string, string, string];
function dani(n: number, kut: string, [perp, proek, pokh]: [string, string, string]): Dano[] {
  const [t, s] = [`${n}\\sqrt{3}`, `${n}√3`];
  const [o, d] = [`${n}`, `${2 * n}`];
  const drib = (a: string, b: string, x: string, y: string, r: string) => `\\frac{${a}}{${b}} = \\frac{${x}}{${y}} = ${r}`;
  return [
    [30, perp, o, o, pokh, d, d, `\\sin ${kut} = ${drib(perp, pokh, o, d, '\\frac{1}{2}')}`],
    [60, proek, o, o, pokh, d, d, `\\cos ${kut} = ${drib(proek, pokh, o, d, '\\frac{1}{2}')}`],
    [45, perp, o, o, proek, o, o, `${TG} ${kut} = ${drib(perp, proek, o, o, '1')}`],
    [60, perp, t, s, proek, o, o, `${TG} ${kut} = ${drib(perp, proek, t, o, '\\sqrt{3}')}`],
    [30, proek, t, s, pokh, d, d, `\\cos ${kut} = ${drib(proek, pokh, t, d, '\\frac{\\sqrt{3}}{2}')}`],
    [60, perp, t, s, pokh, d, d, `\\sin ${kut} = ${drib(perp, pokh, t, d, '\\frac{\\sqrt{3}}{2}')}`],
  ];
}

function kutPokhyloi(r: Vypadok): TrenZavdannia {
  const [phi, v1, t1, s1, v2, t2, s2, chomu] = r.vybir(dani(r.chyslo(2, 25), 'ABH', ['AH', 'HB', 'AB']));
  return {
    pytannia: `$AH$ — перпендикуляр до площини $\\alpha$, $AB$ — похила. ${cm(v1, t1)}, ${cm(v2, t2)}. Знайди кут між прямою $AB$ і площиною $\\alpha$.`,
    malunok: pokhyliDoPloshchyny({ kut: '?', pidpysy: { [v1]: `${s1} см`, [v2]: `${s2} см` } }),
    vidpovid: phi,
    odynytsi: '°',
    pidkazka: `Проєкція похилої — $HB$, тож шуканий кут $ABH$. Котра його функція пов'язує $${v1}$ і $${v2}$?`,
    rozviazok: `$HB$ — проєкція похилої $AB$, тож кут між прямою і площиною — це $ABH$. $${chomu}$, тому він дорівнює $${phi}°$.`,
  };
}

function storonaPokhyloi(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(3, 30);
  const phi = r.vybir([30, 45, 60]);
  // Навпроти 30° — половина похилої: для кута 30° це AH, для 60° — HB; за 45° рівні AH і HB.
  const [a, b] = phi === 30 ? ['AH', 'AB'] : phi === 60 ? ['HB', 'AB'] : ['AH', 'HB'];
  const dovzhyna: Record<string, number> = { [a]: n, [b]: phi === 45 ? n : 2 * n };
  const [dano, shcho] = r.shans() ? [a, b] : [b, a];
  const nazvy: Record<string, string> = { AH: 'відстань $AH$ від точки $A$ до площини', HB: 'проєкцію $HB$ цієї похилої', AB: 'довжину похилої $AB$' };
  return {
    pytannia: `Похила $AB$ утворює з площиною $\\alpha$ кут $${phi}°$, $AH$ — перпендикуляр до площини. ${cm(dano, dovzhyna[dano])}. Знайди ${nazvy[shcho]}.`,
    malunok: pokhyliDoPloshchyny({ kut: `${phi}°`, pidpysy: { [dano]: `${dovzhyna[dano]} см`, [shcho]: '?' } }),
    vidpovid: dovzhyna[shcho],
    odynytsi: 'см',
    pidkazka: 'Кут $ABH$ дано, а кут $AHB$ прямий. Яким є цей прямокутний трикутник?',
    rozviazok:
      phi === 45
        ? `$ABH = 45°$, тож прямокутний трикутник $ABH$ рівнобедрений: $${shcho} = ${dano} = ${n}$ см.`
        : `${phi === 30 ? 'Катет $AH$ лежить навпроти кута $30°$' : 'Кут $BAH$ дорівнює $90° - 60° = 30°$, а катет $HB$ лежить навпроти нього'}, тож він удвічі коротший за похилу: $${shcho} = ${shcho === 'AB' ? `${n} \\cdot 2 = ${2 * n}` : `${2 * n} : 2 = ${n}`}$ см.`,
  };
}

function mizhPloshchynamy(r: Vypadok): TrenZavdannia {
  const x = r.krim(11, 85, [55, 60]);
  const t = 180 - x;
  const vyd = r.vybir(['tupyi', 'tupyi', 'hostryi', 'navpaky'] as const);
  if (vyd === 'navpaky')
    return {
      pytannia: `Кут між площинами $\\alpha$ і $\\beta$ дорівнює $${x}°$. Знайди найбільший із двогранних кутів, які вони утворюють.`,
      malunok: kutMizhPloshchynamy({ phi: 58, hostryi: `${x}°`, tupyi: '?' }),
      vidpovid: t,
      odynytsi: '°',
      pidkazka: 'Кут між площинами — найменший із двогранних кутів. Скільки градусів разом мають два сусідні?',
      rozviazok: `Сусідні двогранні кути разом дають $180°$, тож більший дорівнює $180° - ${x}° = ${t}°$.`,
    };
  const tup = vyd === 'tupyi';
  return {
    pytannia: `Один із двогранних кутів, утворених площинами $\\alpha$ і $\\beta$, дорівнює $${tup ? t : x}°$. Знайди кут між цими площинами.`,
    malunok: kutMizhPloshchynamy({ phi: 58, hostryi: tup ? '?' : `${x}°`, tupyi: tup ? `${t}°` : '' }),
    vidpovid: x,
    odynytsi: '°',
    pidkazka: 'Кут між площинами — найменший із двогранних кутів, які вони утворюють. Чи буває він тупим?',
    rozviazok: tup ? `Сусідній двогранний кут $180° - ${t}° = ${x}°$. Він менший, тож це і є кут між площинами.` : `Сусідній двогранний кут $180° - ${x}° = ${t}°$, а кут між площинами — найменший, $${x}°$.`,
  };
}

const MNOHOKUTNYKY = ['трикутника', 'чотирикутника', "п'ятикутника", 'шестикутника', 'многокутника'];
function ploshchaProiektsii(r: Vypadok): TrenZavdannia {
  const shcho = r.vybir(MNOHOKUTNYKY);
  const vyd = r.vybir(['kut60', 'cos', 'cos', 'navpaky', 'kut'] as const);
  const n = r.chyslo(3, 40);
  const formula = "$S' = S \\cdot \\cos\\varphi$";
  if (vyd === 'kut')
    return {
      pytannia: `Площа ${shcho} $${2 * n}$ см², а площа його ортогональної проєкції на площину $\\alpha$ дорівнює $${n}$ см². Знайди кут між площиною ${shcho} і площиною $\\alpha$.`,
      vidpovid: 60,
      odynytsi: '°',
      pidkazka: `${formula}. Виразь звідси $\\cos\\varphi$.`,
      rozviazok: `$\\cos\\varphi = \\frac{S'}{S} = \\frac{${n}}{${2 * n}} = \\frac{1}{2}$, тож кут дорівнює $60°$.`,
    };
  if (vyd === 'kut60')
    return {
      pytannia: `Площа ${shcho} $${2 * n}$ см². Його площина утворює з площиною $\\alpha$ кут $60°$. Знайди площу ортогональної проєкції ${shcho} на площину $\\alpha$.`,
      vidpovid: n,
      odynytsi: 'см²',
      pidkazka: 'Проєкція менша за саму фігуру. На що треба помножити площу?',
      rozviazok: `${formula}, тож $S' = ${2 * n} \\cdot \\cos 60° = ${2 * n} \\cdot \\frac{1}{2} = ${n}$ см².`,
    };
  const c = r.vybir([2, 4, 6, 8, 9]);
  const S = 10 * r.chyslo(1, 12);
  const Sp = (S * c) / 10;
  if (vyd === 'navpaky')
    return {
      pytannia: `Площа ортогональної проєкції ${shcho} на площину $\\alpha$ дорівнює $${Sp}$ см². Косинус кута між площинами $${tdes(c, 1)}$. Знайди площу самого ${shcho}.`,
      vidpovid: S,
      odynytsi: 'см²',
      pidkazka: 'Фігура більша за свою проєкцію. Помножити на косинус чи поділити?',
      rozviazok: `${formula}, тож $S = \\frac{S'}{\\cos\\varphi} = \\frac{${Sp}}{${tdes(c, 1)}} = ${S}$ см².`,
    };
  return {
    pytannia: `Площа ${shcho} $${S}$ см². Косинус кута між його площиною і площиною $\\alpha$ дорівнює $${tdes(c, 1)}$. Знайди площу ортогональної проєкції ${shcho} на площину $\\alpha$.`,
    vidpovid: Sp,
    odynytsi: 'см²',
    pidkazka: 'Проєкція менша за саму фігуру. На що треба помножити площу?',
    rozviazok: `${formula}, тож $S' = ${S} \\cdot ${tdes(c, 1)} = ${Sp}$ см².`,
  };
}

// ——— Рівень 2: паралелепіпед, куб, піраміда, трикутник ———

const PARALELEPIPED = '$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед';
/** Діагональ паралелепіпеда pq₁ і її проєкція на основу pq. */
const DIAHONALI: [Vershyna, Vershyna, Vershyna][] = [['A', 'C', 'C1'], ['B', 'D', 'D1'], ['C', 'A', 'A1'], ['D', 'B', 'B1']];

function diahonalKorobky(r: Vypadok): TrenZavdannia {
  const [x, y, d] = triika(r);
  const [p, q, q1] = r.vybir(DIAHONALI);
  const [diah, pr, bik] = [tpriama([p, q1]), tpriama([p, q]), tpriama([q, q1])];
  const kut = `${tnazva(q1)}${p}${q}`;
  const [phi, dano, chomu, pidpys] = r.vybir<[number, string, string, Record<string, string>]>([
    [45, cm('AA_1', d), `$${TG} ${kut} = \\frac{${bik}}{${pr}} = \\frac{${d}}{${d}} = 1$`, { AA1: `${d} см` }],
    [60, cm('AA_1', `${d}\\sqrt{3}`), `$${TG} ${kut} = \\frac{${bik}}{${pr}} = \\frac{${d}\\sqrt{3}}{${d}} = \\sqrt{3}$`, { AA1: `${d}√3 см` }],
    [60, cm(diah, 2 * d), `$\\cos ${kut} = \\frac{${pr}}{${diah}} = \\frac{${d}}{${2 * d}} = \\frac{1}{2}$`, {}],
  ]);
  return {
    pytannia: `${PARALELEPIPED}, ${cm('AB', x)}, ${cm('AD', y)}, ${dano}. Знайди кут між прямою $${diah}$ і площиною $ABCD$.`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry: [1.05, 1.4, 1.5], linii: [{ vid: [p, q], k: 1 }, { vid: [p, q1], k: 2 }], duhy: [{ kut: [p, q, q1], pidpys: '?' }], pidpysy: { AB: `${x} см`, BC: `${y} см`, ...pidpys } }),
    vidpovid: phi,
    odynytsi: '°',
    pidkazka: `Проєкція діагоналі $${diah}$ на основу — діагональ $${pr}$ прямокутника. Знайди її довжину.`,
    rozviazok: `$${bik}$ — перпендикуляр до основи, тож $${pr}$ — проєкція $${diah}$, а шуканий кут — $${kut}$. $${pr} = ${zPifahora(x, y, '+', d)}. ${chomu}, тому кут дорівнює $${phi}°$.`,
  };
}

const T = Object.fromEntries(VERSHYNY.map((v) => [v, vershyna(v)])) as Record<Vershyna, V3>;
const dovzhyna = (a: V3) => Math.sqrt(skal(a, a));
const normal = (g: Vershyna[]) => vekt(riz(T[g[1]], T[g[0]]), riz(T[g[2]], T[g[0]]));
const spilnaKoordynata = (p: Vershyna, q: Vershyna) => [0, 1, 2].filter((i) => T[p][i] === T[q][i]);
/** Діагональ тіла qp і грань, що проходить через p: проєкція на грань — діагональ грані, інші промені — сторони грані. */
const KUTY_Z_HRANIAMY = VERSHYNY.flatMap((p) => {
  const q = VERSHYNY.find((v) => !spilnaKoordynata(p, v).length)!;
  return GRANI.filter((g) => g.includes(p)).map((g) => {
    const vis = [0, 1, 2].find((i) => g.every((v) => T[v][i] === T[p][i]))!;
    const osnova = g.find((v) => [0, 1, 2].every((i) => i === vis || T[v][i] === T[q][i]))!;
    return { p, q, g, osnova, inshi: g.filter((v) => v !== p && v !== osnova) };
  });
});
function kotryiKut(r: Vypadok): TrenZavdannia {
  const { p, q, g, osnova, inshi } = r.vybir(KUTY_Z_HRANIAMY);
  const k = (v: Vershyna) => `$\\angle ${tnazva(q)}${tnazva(p)}${tnazva(v)}$`;
  const priama = tpriama([p, q]);
  return {
    pytannia: `${PARALELEPIPED}. Котрий кут є кутом між прямою $${priama}$ і площиною $${tploshchyna(g)}$?`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry: [1.55, 1.2, 0.95], linii: [{ vid: [p, q], k: 2 }], ploshchyny: [{ tochky: g, k: 3 }] }),
    vidpovid: k(osnova),
    varianty: r.peremishaty([osnova, ...inshi].map(k)),
    pidkazka: `З точки $${tnazva(q)}$ опусти перпендикуляр на цю грань. Це ребро паралелепіпеда. Куди воно веде?`,
    rozviazok: `Ребро $${tpriama([q, osnova])}$ — перпендикуляр до грані, тож проєкція прямої $${priama}$ — діагональ грані $${tpriama([p, osnova])}$. Кут між прямою та її проєкцією — ${k(osnova)}.`,
  };
}

/** Ребра й діагоналі граней куба. */
const PRIAMI = VERSHYNY.flatMap((p, i) => VERSHYNY.slice(i + 1).filter((q) => spilnaKoordynata(p, q).length > 0).map((q) => [p, q] as [Vershyna, Vershyna]));
const kutPriamoi = ([p, q]: [Vershyna, Vershyna], g: Vershyna[]) => {
  const [d, n] = [riz(T[q], T[p]), normal(g)];
  return Math.round((Math.asin(Math.min(1, Math.abs(skal(d, n)) / dovzhyna(d) / dovzhyna(n))) * 180) / Math.PI);
};
const PRIAMI_I_HRANI = PRIAMI.flatMap((pr) => GRANI.filter((g) => !pr.every((v) => g.includes(v))).map((g) => ({ pr, g, kut: kutPriamoi(pr, g) })));
/** Діагональний переріз куба через протилежні ребра і грань, що має з ним спільне ребро. Переріз, який видно з ребра, не беремо. */
const PLOSHCHYNY = REBRA.flatMap(([p, q]) => {
  const vis = riz(T[q], T[p]).findIndex((x) => x !== 0);
  const [p2, q2] = [p, q].map((v) => VERSHYNY.find((w) => spilnaKoordynata(v, w).join() === String(vis))!);
  if (ploshchaNaMalunku([p, q, q2, p2].map((v) => T[v])) < 0.2) return [];
  return GRANI.filter((g) => g.includes(p) && g.includes(q)).map((g) => ({ p, q, pereriz: [p, q, q2, p2], g }));
});
function kub(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    const { p, q, pereriz, g } = r.vybir(PLOSHCHYNY);
    const susid = g.find((v) => v !== p && v !== q && spilnaKoordynata(p, v).length === 2)!;
    const n = [normal(pereriz), normal(g)];
    const kut = Math.round((Math.acos(Math.abs(skal(n[0], n[1])) / dovzhyna(n[0]) / dovzhyna(n[1])) * 180) / Math.PI);
    return {
      pytannia: `$ABCDA_1B_1C_1D_1$ — куб. Знайди кут між площинами $${tploshchyna(pereriz)}$ і $${tploshchyna(g)}$.`,
      malunok: mnohohrannyk({ vyd: 'kub', linii: [{ vid: [p, q], k: 4 }], ploshchyny: [{ tochky: pereriz, k: 1 }, { tochky: g, k: 3 }] }),
      vidpovid: kut,
      odynytsi: '°',
      pidkazka: `Площини перетинаються по прямій $${tpriama([p, q])}$. Проведи в кожній із них перпендикуляр до неї з точки $${tnazva(p)}$.`,
      rozviazok: `Лінія перетину — $${tpriama([p, q])}$. Перпендикуляри до неї з точки $${tnazva(p)}$: сторона грані $${tpriama([p, susid])}$ і діагональ сусідньої грані $${tpriama([p, pereriz[3]])}$. Кут між стороною і діагоналлю квадрата дорівнює $${kut}°$.`,
    };
  }
  const kut = r.vybir([45, 45, 45, 90, 0]);
  const { pr, g } = r.vybir(PRIAMI_I_HRANI.filter((x) => x.kut === kut));
  const [a, b] = pr;
  // Кінець, що лежить у грані (якщо такий є), і проєкція другого кінця.
  const [u, w] = g.includes(a) ? [a, b] : [b, a];
  const vis = [0, 1, 2].find((i) => g.every((v) => T[v][i] === T[g[0]][i]))!;
  const pid = g.find((v) => [0, 1, 2].every((i) => i === vis || T[v][i] === T[w][i]))!;
  return {
    pytannia: `$ABCDA_1B_1C_1D_1$ — куб. Знайди кут між прямою $${tpriama(pr)}$ і площиною $${tploshchyna(g)}$.`,
    malunok: mnohohrannyk({ vyd: 'kub', linii: [{ vid: pr, k: 2 }], ploshchyny: [{ tochky: g, k: 3 }] }),
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: 'Чи перетинає пряма цю площину? Якщо так, проведи проєкцію і подивися, який кут вони утворюють у грані куба.',
    rozviazok:
      kut === 90
        ? `Ребро $${tpriama(pr)}$ перпендикулярне до двох сторін грані, що виходять з точки $${tnazva(u)}$. Отже, воно перпендикулярне до площини, і кут дорівнює $90°$.`
        : kut === 0
          ? `Пряма $${tpriama(pr)}$ лежить у протилежній грані, тож паралельна площині $${tploshchyna(g)}$. Кут дорівнює $0°$.`
          : `$${tpriama([w, pid])}$ — перпендикуляр до площини, тож проєкція прямої — $${tpriama([u, pid])}$. Кут $${tnazva(w)}${tnazva(u)}${tnazva(pid)}$ — кут між діагоналлю і стороною квадрата, він дорівнює $45°$.`,
  };
}

function piramida(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(2, 15);
  const pochatok = '$O$ — центр квадрата $ABCD$, $SO$ — перпендикуляр до його площини';
  const hran = r.shans(0.6);
  // Трикутник SOK для грані, SOA для ребра: катет в основі m, гіпотенуза — похила.
  const [kut, v, l] = hran ? ['SKO', 'OK', 'SK'] : ['SAO', 'OA', 'SA'];
  const osnova = hran ? cm('AB', 2 * m) : cm('AC', 2 * m);
  const chomuV = hran ? `$OK = ${2 * m} : 2 = ${m}$ см` : `$OA = ${2 * m} : 2 = ${m}$ см`;
  const chomuKut = hran
    ? 'Лінія перетину площин — $CD$. $OK \\perp CD$, а за теоремою про три перпендикуляри й $SK \\perp CD$, тож шуканий кут — $SKO$'
    : '$OA$ — проєкція ребра $SA$ на площину квадрата, тож шуканий кут — $SAO$';
  const shchoKut = hran ? 'кут між площинами $SCD$ і $ABCD$' : 'кут між прямою $SA$ і площиною $ABCD$';
  const mal = (pidpysy: Record<string, string>, duha: string) =>
    kvadratITochka({ linii: hran ? ['SC', 'SD', 'SK'] : ['SA', 'SC'], vPloshchyni: [hran ? 'OK' : 'AC'], duhy: { [kut]: duha }, pidpysy });
  const pidpysOsnovy = hran ? { AD: `${2 * m} см` } : {};
  const pidkazka = hran ? 'Нехай $K$ — середина $CD$. Котрі два відрізки, проведені з точки $K$, перпендикулярні до $CD$?' : 'Проєкція ребра $SA$ на площину квадрата — половина діагоналі $AC$.';
  const deK = hran ? ', $K$ — середина $CD$' : '';
  if (r.shans(0.3))
    return {
      pytannia: `${pochatok}. ${osnova}, а ${shchoKut} дорівнює $45°$. Знайди $SO$.`,
      malunok: mal({ SO: '?', ...pidpysOsnovy }, '45°'),
      vidpovid: m,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${chomuKut}. ${chomuV}. Прямокутний трикутник з кутом $45°$ рівнобедрений, тому $SO = ${v} = ${m}$ см.`,
    };
  const [phi, dano, chomu, pidpys] = r.vybir<[number, string, string, Record<string, string>]>([
    [45, cm('SO', m), `$${TG} ${kut} = \\frac{SO}{${v}} = \\frac{${m}}{${m}} = 1$`, { SO: `${m} см` }],
    [60, cm(l, 2 * m), `$\\cos ${kut} = \\frac{${v}}{${l}} = \\frac{${m}}{${2 * m}} = \\frac{1}{2}$`, hran ? {} : { SA: `${2 * m} см` }],
    [60, cm('SO', `${m}\\sqrt{3}`), `$${TG} ${kut} = \\frac{SO}{${v}} = \\frac{${m}\\sqrt{3}}{${m}} = \\sqrt{3}$`, { SO: `${m}√3 см` }],
  ]);
  return {
    pytannia: `${pochatok}${dano.includes('SK') ? deK : ''}. ${osnova}, ${dano}. Знайди ${shchoKut}.`,
    malunok: mal({ ...pidpys, ...pidpysOsnovy }, '?'),
    vidpovid: phi,
    odynytsi: '°',
    pidkazka,
    rozviazok: `${chomuKut}. ${chomuV}. ${chomu}, тому кут дорівнює $${phi}°$.`,
  };
}

function trykutnyk(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    // Рівнобедрений трикутник: бічна b, половина основи p, висота k парна, тоді відстань k/2 дає кут 30°.
    let [p, k, b] = triika(r);
    if (k % 2) [p, k] = [k, p];
    if (k % 2) return trykutnyk(r);
    return {
      pytannia: `Основа $BC$ рівнобедреного трикутника $ABC$ лежить у площині $\\alpha$. $AB = AC = ${b}$ см, $BC = ${2 * p}$ см. Точка $A$ віддалена від площини $\\alpha$ на $${k / 2}$ см. Знайди кут між площиною трикутника і площиною $\\alpha$.`,
      vidpovid: 30,
      odynytsi: '°',
      pidkazka: 'Проведи висоту $AK$ трикутника. Вона перпендикулярна до лінії перетину площин. Знайди її довжину.',
      rozviazok: `$K$ — середина $BC$, $AK \\perp BC$, $AK = ${zPifahora(b, p, '-', k)}. $AH$ — перпендикуляр до площини, тоді $HK \\perp BC$, і шуканий кут — $AKH$. $\\sin AKH = \\frac{${k / 2}}{${k}} = \\frac{1}{2}$, тож він дорівнює $30°$.`,
    };
  }
  const n = r.chyslo(3, 25);
  const inshyi = r.chyslo(3, 25);
  const kutom = r.shans();
  return {
    pytannia: `Катет $BC$ прямокутного трикутника $ABC$ з прямим кутом $C$ лежить у площині $\\alpha$. $AC = ${2 * n}$ см, $BC = ${inshyi}$ см. ${kutom ? `Точка $A$ віддалена від площини $\\alpha$ на $${n}$ см. Знайди кут між площиною трикутника і площиною $\\alpha$.` : `Кут між площиною трикутника і площиною $\\alpha$ дорівнює $30°$. Знайди відстань від точки $A$ до площини $\\alpha$.`}`,
    vidpovid: kutom ? 30 : n,
    odynytsi: kutom ? '°' : 'см',
    pidkazka: 'Лінія перетину площин — $BC$. Котра сторона трикутника до неї перпендикулярна? Чи всі числа потрібні?',
    rozviazok: `$AC \\perp BC$. Нехай $AH$ — перпендикуляр до площини, тоді й $HC \\perp BC$, тож кут між площинами — $ACH$. ${kutom ? `$\\sin ACH = \\frac{${n}}{${2 * n}} = \\frac{1}{2}$, кут дорівнює $30°$.` : `$AH$ лежить навпроти кута $30°$, тож дорівнює половині $AC$: $${2 * n} : 2 = ${n}$ см.`} Довжина $BC$ не потрібна.`,
  };
}

// ——— Рівень 3: дах, ухил, тінь, трос, проєкція трикутника, два кути в одній фігурі ———

function dakh(r: Vypadok): TrenZavdannia {
  const c = r.vybir([8, 9, 6, 5]);
  const [a, b] = [r.chyslo(6, 18), r.chyslo(5, 12)];
  const plan = a * b;
  if (a <= b || (plan * 10) % c) return dakh(r);
  const S = (plan * 10) / c;
  const kosynus = `$\\cos\\varphi = ${tdes(c, 1)}$`;
  if (r.shans(0.3))
    return {
      pytannia: `Площа двосхилого даху $${S}$ м². Обидва схили нахилені до горизонтальної площини під кутом $\\varphi$, ${kosynus}. Яку площу на землі накриває цей дах?`,
      vidpovid: plan,
      odynytsi: 'м²',
      pidkazka: 'Накрита площа — це проєкція даху. Вона більша чи менша за площу самого даху?',
      rozviazok: `$S' = S \\cdot \\cos\\varphi = ${S} \\cdot ${tdes(c, 1)} = ${plan}$ м².`,
    };
  return {
    pytannia: `Двосхилий дах накриває будинок розміром $${a} \\times ${b}$ м. Обидва схили нахилені до горизонтальної площини під кутом $\\varphi$, ${kosynus}. Скільки квадратних метрів покрівлі потрібно, якщо не рахувати звисів?`,
    vidpovid: S,
    odynytsi: 'м²',
    pidkazka: 'План будинку — це проєкція даху. Дах більший чи менший за план?',
    rozviazok: `Проєкція даху $S' = ${a} \\cdot ${b} = ${plan}$ м². $S = \\frac{S'}{\\cos\\varphi} = \\frac{${plan}}{${tdes(c, 1)}} = ${S}$ м².`,
  };
}

function ukhyl(r: Vypadok): TrenZavdannia {
  const oznachennia = 'Ухил — це тангенс кута між дорогою і горизонтальною площиною, записаний у відсотках.';
  if (r.shans(0.45)) {
    // Пандус: висота в сантиметрах, ухил 5, 6 або 8 %; проєкція в метрах.
    const u = r.vybir([5, 6, 8]);
    const p10 = r.chyslo(4, 20) * 5;
    const h1000 = u * p10;
    if (h1000 % 10 || h1000 > 800) return ukhyl(r);
    return {
      pytannia: `${oznachennia.replace('дорогою', 'пандусом')} Пандус з ухилом $${u}\\%$ піднімається на $${tdes(h1000 / 10, 2)}$ м. Яка довжина його проєкції на землю?`,
      vidpovid: des(p10, 1),
      odynytsi: 'м',
      pidkazka: 'Тангенс — це відношення висоти до проєкції. Запиши відсотки десятковим дробом.',
      rozviazok: `$${TG}\\varphi = ${tdes(u, 2)}$, тож проєкція $${tdes(h1000 / 10, 2)} : ${tdes(u, 2)} = ${tdes(p10, 1)}$ м.`,
    };
  }
  const u = r.vybir([4, 5, 6, 8, 10, 12, 15]);
  const p = r.chyslo(2, 24) * 50;
  const h = (u * p) / 100;
  if (h % 1) return ukhyl(r);
  if (r.shans())
    return {
      pytannia: `${oznachennia} Дорога піднялася на $${h}$ м, а її проєкція на горизонтальну площину $${p}$ м. Знайди ухил у відсотках.`,
      vidpovid: u,
      odynytsi: '%',
      pidkazka: 'Тангенс кута нахилу — це відношення висоти до проєкції.',
      rozviazok: `$${TG}\\varphi = \\frac{${h}}{${p}} = ${tdes(u, 2)}$, тобто $${u}\\%$.`,
    };
  return {
    pytannia: `${oznachennia} Ухил дороги $${u}\\%$, а довжина її проєкції на горизонтальну площину $${p}$ м. На скільки метрів вона піднялася?`,
    vidpovid: h,
    odynytsi: 'м',
    pidkazka: 'Тангенс — це відношення висоти до проєкції. Як звідси знайти висоту?',
    rozviazok: `$${TG}\\varphi = ${tdes(u, 2)}$, тож висота $${p} \\cdot ${tdes(u, 2)} = ${h}$ м.`,
  };
}

function shchohla(r: Vypadok): TrenZavdannia {
  if (r.shans(0.45)) {
    const [shcho, vid, do_] = r.vybir<[string, number, number]>([['Стовп', 3, 9], ['Щогла', 6, 15], ['Ялинка', 2, 8], ['Вежа', 15, 40]]);
    const n = r.chyslo(vid, do_);
    const [phi, h, t, chomu] = r.vybir<[number, string, string, string]>([
      [45, `${n}`, `${n}`, `\\frac{${n}}{${n}} = 1`],
      [60, `${n}\\sqrt{3}`, `${n}`, `\\frac{${n}\\sqrt{3}}{${n}} = \\sqrt{3}`],
      [30, `${n}`, `${n}\\sqrt{3}`, `\\frac{${n}}{${n}\\sqrt{3}} = \\frac{1}{\\sqrt{3}}`],
    ]);
    return {
      pytannia: `${shcho} заввишки $${h}$ м відкидає на горизонтальну землю тінь завдовжки $${t}$ м. Під яким кутом до землі падають сонячні промені?`,
      vidpovid: phi,
      odynytsi: '°',
      pidkazka: 'Тінь — це проєкція променя на землю. Котра функція кута — відношення висоти до тіні?',
      rozviazok: `Промінь, висота і тінь утворюють прямокутний трикутник, а тінь — проєкція променя. $${TG}\\varphi = ${chomu}$, тож кут дорівнює $${phi}°$.`,
    };
  }
  const n = r.chyslo(4, 24);
  const [phi, umova, vidpovid, chomu] = r.vybir<[number, string, number, string]>([
    [30, `Довжина троса $${2 * n}$ м. Яка висота щогли?`, n, `Висота лежить навпроти кута $30°$, тож дорівнює половині троса: $${2 * n} : 2 = ${n}$ м.`],
    [30, `Висота щогли $${n}$ м. Яка довжина троса?`, 2 * n, `Висота лежить навпроти кута $30°$, тож трос удвічі довший: $${n} \\cdot 2 = ${2 * n}$ м.`],
    [60, `Трос закріплено на землі за $${n}$ м від щогли. Яка його довжина?`, 2 * n, `Проєкція троса лежить навпроти кута $90° - 60° = 30°$, тож трос удвічі довший: $${n} \\cdot 2 = ${2 * n}$ м.`],
    [45, `Висота щогли $${n}$ м. За скільки метрів від неї закріплено трос на землі?`, n, `Прямокутний трикутник з кутом $45°$ рівнобедрений, тож проєкція дорівнює висоті: $${n}$ м.`],
  ]);
  return {
    pytannia: `Від верхівки щогли до землі натягнуто трос. Він утворює із землею кут $${phi}°$. ${umova}`,
    vidpovid,
    odynytsi: 'м',
    pidkazka: 'Щогла перпендикулярна до землі. Де в цьому трикутнику проєкція троса, і навпроти чого лежить кут $30°$ або $45°$?',
    rozviazok: chomu,
  };
}

/** Трикутники з цілими сторонами й парною площею: [a, b, c, S]. */
const TRYKUTNYKY = [[13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [10, 10, 12, 48], [13, 13, 10, 60], [13, 13, 24, 60], [17, 17, 16, 120], [15, 15, 18, 108], [6, 8, 10, 24], [5, 12, 13, 30], [3, 4, 5, 6], [9, 12, 15, 54], [8, 15, 17, 60], [7, 24, 25, 84], [10, 13, 13, 60], [10, 17, 21, 84], [7, 15, 20, 42], [9, 10, 17, 36], [11, 13, 20, 66], [20, 20, 24, 192]] as const;
function proiektsiiaTrykutnyka(r: Vypadok): TrenZavdannia {
  const t = r.vybir(TRYKUTNYKY);
  const [a, b, c] = r.peremishaty(t.slice(0, 3));
  const S = t[3];
  const p = (a + b + c) / 2;
  const storony = [...t.slice(0, 3)].sort((x, y) => x - y);
  const priamokutnyi = storony[0] ** 2 + storony[1] ** 2 === storony[2] ** 2;
  const rivni = storony[0] === storony[1] ? [storony[0], storony[2]] : storony[1] === storony[2] ? [storony[1], storony[0]] : null;
  const ploshcha = priamokutnyi
    ? `Трикутник прямокутний, бо $${storony[0]}^2 + ${storony[1]}^2 = ${storony[2]}^2$. $S = \\frac{1}{2} \\cdot ${storony[0]} \\cdot ${storony[1]} = ${S}$ см².`
    : rivni
      ? `Висота до основи $\\sqrt{${rivni[0]}^2 - ${rivni[1] / 2}^2} = ${(2 * S) / rivni[1]}$ см, $S = \\frac{1}{2} \\cdot ${rivni[1]} \\cdot ${(2 * S) / rivni[1]} = ${S}$ см².`
      : `За формулою Герона $p = ${p}$ см, $S = \\sqrt{${p} \\cdot ${p - a} \\cdot ${p - b} \\cdot ${p - c}} = ${S}$ см².`;
  const kut = r.shans(0.4);
  return {
    pytannia: `Сторони трикутника $${a}$ см, $${b}$ см і $${c}$ см. ${kut ? `Площа його ортогональної проєкції на площину $\\alpha$ дорівнює $${S / 2}$ см². Знайди кут між площиною трикутника і площиною $\\alpha$.` : `Його площина утворює з площиною $\\alpha$ кут $60°$. Знайди площу ортогональної проєкції трикутника на площину $\\alpha$.`}`,
    vidpovid: kut ? 60 : S / 2,
    odynytsi: kut ? '°' : 'см²',
    pidkazka: 'Спершу знайди площу самого трикутника. Чи не прямокутний він і чи не рівнобедрений?',
    rozviazok: `${ploshcha} ${kut ? `$\\cos\\varphi = \\frac{${S / 2}}{${S}} = \\frac{1}{2}$, тож кут дорівнює $60°$.` : `$S' = ${S} \\cdot \\cos 60° = ${S / 2}$ см².`}`,
  };
}

function dvaKuty(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(1, 9);
  const [x, y, z] = r.vybir([[3, 4, 5], [4, 3, 5], [7, 24, 25], [24, 7, 25]]);
  const [bc, ac, ab] = [x, y, z].map((v) => v * (z === 25 ? Math.min(k, 3) : 2 * k));
  // sin = (AC / 2) / AB — десятковий дріб із двома знаками.
  const s100 = (50 * ac) / ab;
  const danoAB = r.shans();
  const ah = ac / 2;
  const vid = Number.isInteger(ah) ? `${ah}` : tdes(ah * 10, 1);
  return {
    pytannia: `Катет $BC$ прямокутного трикутника $ABC$ з прямим кутом $C$ лежить у площині $\\alpha$. $AC = ${ac}$ см, ${danoAB ? cm('AB', ab) : cm('BC', bc)}. Кут між площиною трикутника і площиною $\\alpha$ дорівнює $30°$. Знайди синус кута між прямою $AB$ і площиною $\\alpha$.`,
    vidpovid: des(s100, 2),
    pidkazka: 'Опусти перпендикуляр $AH$ на площину $\\alpha$. З котрого трикутника знайти $AH$, а в котрому лежить шуканий кут?',
    rozviazok: `$AH$ — перпендикуляр до площини. $AC \\perp BC$, тож і $HC \\perp BC$, кут $ACH = 30°$, а $AH = ${ac} : 2 = ${vid}$ см. ${danoAB ? '' : `$AB = ${zPifahora(ac, bc, '+', ab)}. `}Проєкція $AB$ — $HB$, тому шуканий кут $ABH$: $\\sin ABH = \\frac{AH}{AB} = \\frac{${vid}}{${ab}} = ${tdes(s100, 2)}$.`,
  };
}

export default {
  rivni: ['похила і проєкція, кут між площинами', 'куб, паралелепіпед, піраміда', 'дах, ухил, тінь, два кути в одній фігурі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([kutPokhyloi, storonaPokhyloi, mizhPloshchynamy, ploshchaProiektsii])(r);
    if (riven === 2) return r.vybir([diahonalKorobky, kotryiKut, kub, piramida, piramida, trykutnyk])(r);
    return r.vybir([dakh, ukhyl, shchohla, proiektsiiaTrykutnyka, dvaKuty])(r);
  },
} satisfies Henerator;
