// Паралельність прямої і площини (Істер, геометрія 10, § 4): чи паралельна пряма MN площині грані (точки M і N на ребрах
// тетраедра, піраміди, призми чи куба), якій площині вона паралельна, скільки ребер паралельні площині, прямі й площини
// довкола нас; що можливо, а що ні; яка пряма площини паралельна даній; по якій прямій перетинаються дві площини; довжини,
// коли площина паралельна стороні трикутника, основам трапеції або ребру основи піраміди. Розміщення рахуємо за координатами.
import { type Henerator, type TrenZavdannia, type Vypadok, naDrib, nsd } from '../dopomoha.ts';
import { trapetsiiaIPloshchyna, trykutnykIPloshchyna } from '../paralelnist.ts';
import { TILA, type Mistse, type VydTila, imiaHrani, mnohohrannyk, poPoriadku, rebraPoPoriadku, spilnaHran, tochkyTila, uPloshchyni } from '../pererizy.ts';
import { PLOSHCHYNY_PAR, type PriamaIPloshchyna, type V3, priamaIPloshchyna, rozmishchennia, tploshchyna } from '../prostir.ts';

const BUKVY = ['А', 'Б', 'В'];
type Pr = [string, string];
type Tochky = Record<string, V3>;
const TRY = ['лежить у площині', 'паралельна площині', 'перетинає площину'] as const satisfies PriamaIPloshchyna[];
const TILO = ['tetraedr', 'piramida', 'pryzma', 'kub'] as const;
const RODOVYI = { piramida: 'піраміди', pryzma: 'призми', kub: 'куба', paralelepiped: 'паралелепіпеда' } as const;

const imia = (vyd: VydTila, p: string[]) => tploshchyna(poPoriadku(vyd, p));
const ploshcha = (g: string[]) => tploshchyna(imiaHrani(g));
/** Площини граней і діагональні площини тіла. */
const diahonalni = (vyd: VydTila): string[][] => (vyd === 'kub' || vyd === 'paralelepiped' ? PLOSHCHYNY_PAR.slice(6) : vyd === 'piramida' ? [['S', 'A', 'C'], ['S', 'B', 'D']] : []);
const ploshchyny = (vyd: VydTila): string[][] => [...TILA[vyd].hrani, ...diahonalni(vyd)];
const yak = (T: Tochky, p: Pr, g: string[]) => priamaIPloshchyna(T[p[0]], T[p[1]], g.map((v) => T[v]));
const paralelni = (T: Tochky, p: Pr, q: Pr) => rozmishchennia(T[p[0]], T[p[1]], T[q[0]], T[q[1]]) === 'паралельні';
const u = (T: Tochky, v: string, g: string[]) => uPloshchyni(T[v], g.map((x) => T[x]));

// ——— Рівень 1: паралельна площині чи ні ———

const VIDN: [number, number][] = [[1, 1], [1, 1], [1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]];

interface PriamaMN {
  vyd: VydTila;
  tochky: Record<string, Mistse>;
  T: Tochky;
  /** Умова: де лежать M і N. */
  umova: string;
  /** Ребра, паралельність яким видно одразу (з середньої лінії, подібності чи паралелограма). */
  storony: Pr[];
  chomu: (storona: Pr) => string;
}
/** Точки M і N ділять дві сторони однієї грані в однаковому відношенні, тож MN паралельна ребру. */
function priamaMN(r: Vypadok): PriamaMN {
  const vyd = r.vybir(TILO);
  const g0 = r.vybir(TILA[vyd].hrani);
  const i = r.chyslo(0, g0.length - 1);
  const g = [...g0.slice(i), ...g0.slice(0, i)];
  const [p, q] = r.vybir(VIDN);
  const t = p / (p + q);
  const navpil = p === q;
  const [e1, e2]: Pr[] = g.length === 3 ? [[g[0], g[1]], [g[0], g[2]]] : [[g[0], g[1]], [g[3], g[2]]];
  const tochky: Record<string, Mistse> = { M: [...e1, t], N: [...e2, t] };
  const vidn = ([a, b]: Pr, x: string) => `${tploshchyna([a, x])} : ${tploshchyna([x, b])}`;
  const umova = navpil
    ? `Точки $M$ і $N$ — середини ребер $${imia(vyd, e1)}$ і $${imia(vyd, e2)}$.`
    : `Точки $M$ і $N$ лежать на ребрах $${imia(vyd, e1)}$ і $${imia(vyd, e2)}$, $${vidn(e1, 'M')} = ${vidn(e2, 'N')} = ${p} : ${q}$.`;
  const storony: Pr[] = g.length === 3 ? [[g[1], g[2]]] : [[g[1], g[2]], [g[0], g[3]]];
  const chomu = (s: Pr) => {
    const vysnovok = `$MN \\parallel ${imia(vyd, s)}$`;
    if (g.length === 3) return `${navpil ? `$MN$ — середня лінія трикутника $${ploshcha(g)}$` : `Точки $M$ і $N$ ділять сторони трикутника $${ploshcha(g)}$ в однаковому відношенні`}, тож ${vysnovok}.`;
    return `${navpil ? `$M$ і $N$ — середини протилежних сторін паралелограма $${ploshcha(g)}$` : `$M$ і $N$ ділять протилежні сторони паралелограма $${ploshcha(g)}$ в однаковому відношенні`}, тож ${vysnovok}.`;
  };
  return { vyd, tochky, T: tochkyTila(vyd, tochky), umova, storony, chomu };
}

/** Чому пряма MN так розміщена відносно площини: ознака, спільна точка або площина, що перетинає паралельну пряму. */
function poiasnennia(c: PriamaMN, g: string[]) {
  const { vyd, T, storony } = c;
  const nazvaPl = ploshcha(g);
  const stan = yak(T, ['M', 'N'], g);
  if (stan === 'лежить у площині') return `Точки $M$ і $N$ лежать у площині $${nazvaPl}$, тож і вся пряма $MN$ лежить у ній.`;
  const spilna = (['M', 'N'] as const).find((x) => u(T, x, g));
  if (stan === 'перетинає площину' && spilna) return `Точка $${spilna}$ лежить у площині $${nazvaPl}$, а точка $${spilna === 'M' ? 'N' : 'M'}$ — ні. Отже, пряма $MN$ перетинає цю площину в точці $${spilna}$.`;
  if (stan === 'перетинає площину') {
    const s = storony.find((e) => e.filter((v) => u(T, v, g)).length === 1);
    if (!s) return undefined;
    return `${c.chomu(s)} Пряма $${imia(vyd, s)}$ перетинає площину $${nazvaPl}$ у точці $${tploshchyna(s.filter((v) => u(T, v, g)))}$. Отже, паралельна їй пряма $MN$ теж перетинає цю площину.`;
  }
  const usi = rebraPoPoriadku(vyd).filter((e) => paralelni(T, ['M', 'N'], e) && e.every((v) => u(T, v, g)));
  const ta = usi.find((e) => storony.some((s) => s.every((v) => e.includes(v))));
  const f = ta ?? usi[0];
  if (!f) return undefined;
  const persha = ta ?? storony[0];
  const lantsiuh = ta ? c.chomu(ta) : `${c.chomu(persha)} А $${imia(vyd, persha)} \\parallel ${imia(vyd, f)}$, тож і $MN \\parallel ${imia(vyd, f)}$.`;
  return `${lantsiuh} Пряма $${imia(vyd, f)}$ лежить у площині $${nazvaPl}$, а $MN$ — ні. За ознакою $MN$ паралельна цій площині.`;
}

const maliunok = (c: PriamaMN, g?: string[], inshi: { vid: Pr; k: number }[] = []) =>
  mnohohrannyk({ vyd: c.vyd, tochky: c.tochky, ploshchyny: g ? [{ tochky: imiaHrani(g), k: 3 }] : [], linii: [{ vid: ['M', 'N'], k: 4, priama: true }, ...inshi] });

function yakRozmishchena(r: Vypadok): TrenZavdannia {
  const treba = r.vybir(TRY);
  for (;;) {
    const c = priamaMN(r);
    const g = r.vybir(ploshchyny(c.vyd));
    if (yak(c.T, ['M', 'N'], g) !== treba) continue;
    const rozviazok = poiasnennia(c, g);
    if (!rozviazok) continue;
    return {
      pytannia: `${TILA[c.vyd].umova}. ${c.umova} Як розміщена пряма $MN$ відносно площини $${ploshcha(g)}$?`,
      malunok: maliunok(c, g),
      vidpovid: treba,
      varianty: [...TRY],
      pidkazka: 'Спершу знайди ребро, паралельне прямій $MN$. Чи лежить воно в цій площині? А чи лежать у ній самі точки $M$ і $N$?',
      rozviazok,
    };
  }
}

function yakiiPloshchyni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const c = priamaMN(r);
    const usi = r.peremishaty(ploshchyny(c.vyd));
    const tak = usi.find((g) => yak(c.T, ['M', 'N'], g) === 'паралельна площині');
    const ni = usi.filter((g) => yak(c.T, ['M', 'N'], g) !== 'паралельна площині').slice(0, 3);
    if (!tak || ni.length < 3) continue;
    const poiasn = poiasnennia(c, tak);
    if (!poiasn) continue;
    const lezhyt = ni.find((g) => yak(c.T, ['M', 'N'], g) === 'лежить у площині');
    return {
      pytannia: `${TILA[c.vyd].umova}. ${c.umova} Якій із площин паралельна пряма $MN$?`,
      malunok: maliunok(c),
      vidpovid: nazvaKnopky(tak),
      varianty: r.peremishaty([tak, ...ni]).map(nazvaKnopky),
      pidkazka: 'Знайди ребро, паралельне прямій $MN$. Площина, у якій воно лежить, — кандидат, якщо в ній не лежить сама $MN$.',
      rozviazok: `${poiasn} ${lezhyt ? `У площині $${ploshcha(lezhyt)}$ пряма $MN$ лежить, решту площин перетинає.` : 'Решту площин $MN$ перетинає.'}`,
    };
  }
}
/** Назва площини на кнопці: «ABB₁A₁». */
const nazvaKnopky = (g: string[]) => imiaHrani(g).map((v) => v.replace('1', '₁')).join('');

function skilkyReber(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['kub', 'kub', 'paralelepiped', 'paralelepiped', 'pryzma', 'piramida'] as const);
    const T = tochkyTila(vyd);
    const g = r.vybir(ploshchyny(vyd));
    const rebra = rebraPoPoriadku(vyd);
    const par = rebra.filter((e) => yak(T, e, g) === 'паралельна площині');
    if (!par.length) continue;
    const vPloshchyni = rebra.filter((e) => yak(T, e, g) === 'лежить у площині');
    // Пару беремо в спільній грані: там паралельність видно одразу.
    const para = (e: Pr) => {
      const usi = vPloshchyni.filter((f) => paralelni(T, e, f));
      return usi.find((f) => spilnaHran(vyd, ...[...e, ...f].map((v) => T[v]))) ?? usi[0];
    };
    const pary = par.map((e) => `$${imia(vyd, e)} \\parallel ${imia(vyd, para(e))}$`);
    return {
      pytannia: `${TILA[vyd].umova}. Скільки ребер ${RODOVYI[vyd]} паралельні площині $${ploshcha(g)}$?`,
      malunok: mnohohrannyk({ vyd, ploshchyny: [{ tochky: imiaHrani(g), k: 3 }] }),
      vidpovid: par.length,
      pidkazka: 'Для кожного ребра став два запитання: чи не лежить воно в цій площині і чи є в площині паралельне йому ребро?',
      rozviazok: `Ребро паралельне площині, якщо не лежить у ній і паралельне якійсь її прямій. Підходять: ${pary.join(', ')}. ${par.length === 1 ? 'Таке ребро одне.' : `Разом таких ребер $${par.length}$.`} Решта ребер лежать у площині або перетинають її.`,
    };
  }
}

// [пряма і площина, розміщення, пояснення]
const DOVKOLA: [string, PriamaIPloshchyna, string][] = [
  ['Вільний вертикальний край відчинених дверей і площина стіни', 'паралельна площині', 'Край паралельний прямій на завісах, а вона лежить у площині стіни.'],
  ['Вільний вертикальний край зачинених дверей і площина стіни', 'лежить у площині', 'Коли двері зачинено, вони лежать у площині стіни, і їхній край теж.'],
  ['Верхній край відчинених дверей і площина стіни', 'перетинає площину', 'Він починається біля завіс, тож має зі стіною одну спільну точку.'],
  ['Дріт, натягнутий між верхівками двох однакових стовпів, і рівне поле', 'паралельна площині', 'Стовпи й дріт утворюють прямокутник, тож дріт паралельний прямій на землі між основами стовпів.'],
  ['Лінія штрафного кидка на підлозі спортзалу і площина підлоги', 'лежить у площині', 'Лінію намальовано на підлозі, тож усі її точки лежать у площині підлоги.'],
  ['Прямий цвях, вбитий у стіну, і площина стіни', 'перетинає площину', 'Цвях проходить крізь поверхню стіни в одній точці.'],
  ['Карниз, обидва кінці якого на 20 см нижче від стелі, і площина стелі', 'паралельна площині', 'Обидва кінці однаково віддалені від стелі, тож карниз із нею не зустрінеться.'],
  ['Поручень, прикріплений до стіни кронштейнами однакової довжини, і площина стіни', 'паралельна площині', 'Поручень на однаковій відстані від стіни по всій довжині, тож спільних точок із нею не має.'],
  ['Шов між двома рядами плитки на стіні і площина цієї стіни', 'лежить у площині', 'Шов — частина стіни.'],
  ['Флагшток посеред рівної площі і площина цієї площі', 'перетинає площину', 'Флагшток має з поверхнею площі одну точку — там, де він стоїть.'],
  ['Перекладина турніка, стовпчики якого однакової висоти, і рівний майданчик під ним', 'паралельна площині', 'Стовпчики однакові, тож перекладина паралельна прямій між їхніми основами.'],
  ['Канат, натягнутий від вершини щогли до палуби, і площина палуби', 'перетинає площину', 'Канат закріплено на палубі в одній точці, а верхівка щогли над нею.'],
  ['Лінійка, що лежить на парті, і площина парти', 'лежить у площині', 'Край лінійки торкається парти всією довжиною.'],
  ['Труба опалення, що йде з першого поверху на другий, і площина стелі', 'перетинає площину', 'Труба проходить крізь стелю.'],
  ['Горизонтальна стріла баштового крана і рівний будівельний майданчик', 'паралельна площині', 'Стріла по всій довжині на однаковій висоті, тож до землі не наближається.'],
  ['Діагональ екрана телевізора і площина цього екрана', 'лежить у площині', 'Кінці діагоналі — кути екрана, тож уся вона лежить у його площині.'],
];

function dovkola(r: Vypadok): TrenZavdannia {
  const treba = r.vybir(TRY);
  const [shcho, vidpovid, poiasn] = r.vybir(DOVKOLA.filter((x) => x[1] === treba));
  return {
    pytannia: `${shcho}. Яке розміщення прямої відносно площини?`,
    vidpovid,
    varianty: [...TRY],
    pidkazka: 'Уяви, що пряма і площина не закінчуються. Скільки в них спільних точок: жодної, одна чи безліч?',
    rozviazok: poiasn,
  };
}

// ——— Рівень 2: що можливо, а що ні ———

const STANY = {
  пар: 'лише паралельна площині',
  леж: 'лише лежить у площині',
  пер: 'лише перетинає площину',
  'пар леж': 'паралельна площині або лежить у ній',
  'пар пер': 'паралельна площині або перетинає її',
  'леж пер': 'лежить у площині або перетинає її',
  усі: 'будь-яким із трьох способів',
} as const;
// [умова, як може бути розміщена пряма b відносно α, пояснення]
const PRIAMA_I_PLOSHCHYNA: [string, keyof typeof STANY, string][] = [
  ['Прямі $a$ і $b$ паралельні, пряма $a$ паралельна площині $\\alpha$', 'пар леж', 'Перетинати $\\alpha$ пряма $b$ не може: тоді її перетинала б і паралельна $a$. А лежати в $\\alpha$ — може.'],
  ['Прямі $a$ і $b$ паралельні, пряма $a$ лежить у площині $\\alpha$', 'пар леж', 'Якщо $b$ не лежить в $\\alpha$, то за ознакою паралельна їй. Але $b$ може й лежати в $\\alpha$ поруч з $a$.'],
  ['Прямі $a$ і $b$ паралельні, $a$ лежить у площині $\\alpha$, а на прямій $b$ є точка поза $\\alpha$', 'пар', 'Пряма $b$ не лежить в $\\alpha$ і паралельна її прямій $a$. За ознакою $b$ паралельна $\\alpha$.'],
  ['Прямі $a$ і $b$ паралельні, пряма $a$ перетинає площину $\\alpha$', 'пер', 'Площина, що перетинає одну з двох паралельних прямих, перетинає й другу.'],
  ['Прямі $a$ і $b$ перетинаються, пряма $a$ паралельна площині $\\alpha$', 'пар пер', 'Спільна точка прямих не лежить в $\\alpha$, тож $b$ у цій площині лежати не може. Решта два випадки можливі.'],
  ['Прямі $a$ і $b$ перетинаються, пряма $a$ лежить у площині $\\alpha$', 'леж пер', 'Точка перетину прямих лежить в $\\alpha$, тож $b$ має з площиною спільну точку. Паралельною вона бути не може.'],
  ['Прямі $a$ і $b$ мимобіжні, пряма $a$ лежить у площині $\\alpha$', 'пар пер', 'Лежати в $\\alpha$ пряма $b$ не може: тоді обидві прямі були б в одній площині. У кубі $AB$ лежить у площині $ABC$, а мимобіжні з нею $A_1D_1$ і $CC_1$ — одна паралельна цій площині, друга її перетинає.'],
  ['Прямі $a$ і $b$ мимобіжні, пряма $a$ паралельна площині $\\alpha$', 'усі', 'Візьми за $\\alpha$ площину $ABC$ куба, а за $a$ — ребро $A_1B_1$. З ним мимобіжні $BC$, що лежить у площині, $CC_1$, що її перетинає, і пряма через середини $AA_1$ та $DD_1$, що їй паралельна.'],
  ['Пряма $b$ паралельна прямій, по якій площина $\\alpha$ перетинає площину $\\beta$', 'пар леж', 'У площині $\\alpha$ є пряма, паралельна $b$, — це пряма перетину. Тож $b$ або паралельна $\\alpha$, або лежить у ній.'],
  ['Дві точки прямої $b$ лежать по один бік від площини $\\alpha$ на однаковій відстані від неї', 'пар', 'Прямі, проведені з цих точок перпендикулярно до площини, рівні й паралельні, тож виходить прямокутник. Його сторона лежить в $\\alpha$ і паралельна $b$.'],
  ['Дві точки прямої $b$ лежать по різні боки від площини $\\alpha$', 'пер', 'Щоб перейти з одного боку на другий, пряма мусить пройти крізь площину.'],
  ['Пряма $b$ паралельна двом різним прямим площини $\\alpha$', 'пар леж', 'Ці дві прямі паралельні між собою, тож друга нічого не додає. Пряма $b$ може лежати в $\\alpha$ або бути їй паралельною.'],
  ['Пряма $b$ не має спільних точок із прямою $a$, що лежить у площині $\\alpha$', 'усі', 'Пряма $b$ може лежати в $\\alpha$ паралельно $a$, може бути паралельна $\\alpha$, а може перетинати $\\alpha$ осторонь від $a$.'],
  ['Пряма $b$ перпендикулярна до прямої $a$, що лежить у площині $\\alpha$', 'усі', 'Подивись на куб і пряму $AB$ у площині $ABC$. Перпендикулярні до неї $BC$ лежить у площині, $BB_1$ її перетинає, а $B_1C_1$ їй паралельна.'],
];

const NABORY = {
  пер: 'лише перетинаються',
  пар: 'лише паралельні',
  мим: 'лише мимобіжні',
  'пер пар': 'перетинаються або паралельні',
  'пер мим': 'перетинаються або мимобіжні',
  'пар мим': 'паралельні або мимобіжні',
  усі: 'будь-яким із трьох способів',
} as const;
// [умова, про які прямі питаємо, відповідь, пояснення]
const DVI_PRIAMI: [string, string, keyof typeof NABORY, string][] = [
  ['Пряма $a$ паралельна площині $\\alpha$, пряма $b$ лежить у цій площині', '$a$ і $b$', 'пар мим', 'Спільних точок у них немає, бо $a$ не має спільних точок із площиною. Якщо напрямки однакові, прямі паралельні, а якщо різні — мимобіжні.'],
  ['Кожна з різних прямих $a$ і $b$ паралельна площині $\\alpha$', '$a$ і $b$', 'усі', 'Візьми площину $ABC$ куба. Їй паралельні $A_1B_1$ і $C_1D_1$ (паралельні), $A_1B_1$ і $B_1C_1$ (перетинаються). А пряма через середини $AA_1$ і $DD_1$ мимобіжна з $A_1B_1$.'],
  ['Пряма $a$ паралельна площині $\\alpha$. Площина $\\beta$ проходить через $a$ і перетинає $\\alpha$ по прямій $b$', '$a$ і $b$', 'пар', 'Це властивість прямої, паралельної площині: обидві прямі лежать у $\\beta$, а спільної точки мати не можуть.'],
  ['Пряма $a$ паралельна площині $\\alpha$, пряма $b$ перетинає цю площину', '$a$ і $b$', 'пер мим', 'Якби прямі були паралельні, то площина, що перетинає $b$, перетинала б і $a$. Решта два випадки можливі.'],
  ['Площини $\\alpha$ і $\\beta$ перетинаються по прямій $b$. Пряма $a$ паралельна кожній із цих площин', '$a$ і $b$', 'пар', 'Через точку прямої $b$ проведемо пряму, паралельну $a$. Вона лежить і в $\\alpha$, і в $\\beta$, тож збігається з $b$.'],
  ['Прямі $a$ і $d$ паралельні. Площина $\\alpha$ проходить через $a$, площина $\\beta$ — через $d$, і вони перетинаються по прямій $b$, відмінній від $a$ і $d$', '$a$ і $b$', 'пар', 'За ознакою $a \\parallel \\beta$, бо $a \\parallel d$. Площина $\\alpha$ проходить через $a$ і перетинає $\\beta$ по прямій $b$, тож $b \\parallel a$. Так влаштований гребінь даху.'],
  ['Прямі $a$ і $c$ лежать у площині $\\alpha$ і перетинаються. Пряма $b$ паралельна $a$, але в $\\alpha$ не лежить', '$b$ і $c$', 'мим', 'За ознакою $b \\parallel \\alpha$, тож спільної точки з $c$ немає. А якби $b \\parallel c$, то й $a \\parallel c$, що суперечить умові.'],
  ['Дві різні площини проходять через пряму, паралельну площині $\\alpha$, і перетинають $\\alpha$ по прямих $a$ і $b$', '$a$ і $b$', 'пар', 'Кожна з прямих $a$ і $b$ паралельна даній прямій. Дві прямі, паралельні третій, паралельні між собою.'],
];

function mozhlyvo(r: Vypadok): TrenZavdannia {
  if (r.shans(0.6)) {
    const [umova, stan, poiasn] = r.vybir(PRIAMA_I_PLOSHCHYNA);
    const inshi = r.peremishaty((Object.keys(STANY) as (keyof typeof STANY)[]).filter((x) => x !== stan)).slice(0, 3);
    return {
      pytannia: `${umova}. Як може бути розміщена пряма $b$ відносно площини $\\alpha$?`,
      vidpovid: STANY[stan],
      varianty: r.peremishaty([stan, ...inshi]).map((x) => STANY[x]),
      pidkazka: 'Перевір по черзі три випадки: чи може пряма $b$ лежати в площині, бути їй паралельною, перетинати її? Шукай приклади на кубі.',
      rozviazok: `${poiasn} Відповідь: ${STANY[stan]}.`,
    };
  }
  const [umova, pro, nabir, poiasn] = r.vybir(DVI_PRIAMI);
  const inshi = r.peremishaty((Object.keys(NABORY) as (keyof typeof NABORY)[]).filter((x) => x !== nabir)).slice(0, 3);
  return {
    pytannia: `${umova}. Як можуть бути розміщені прямі ${pro}?`,
    vidpovid: NABORY[nabir],
    varianty: r.peremishaty([nabir, ...inshi]).map((x) => NABORY[x]),
    pidkazka: 'Перевір по черзі: чи можуть прямі мати спільну точку? А чи можуть вони бути паралельні? Шукай приклади на кубі.',
    rozviazok: `${poiasn} Відповідь: ${NABORY[nabir]}.`,
  };
}

const PRAVDA = [
  'якщо пряма не лежить у площині й паралельна якійсь прямій цієї площини, то вона паралельна площині',
  'пряма, паралельна площині, не має з нею спільних точок',
  'через точку поза площиною проходить безліч прямих, паралельних цій площині',
  'якщо пряма паралельна площині, то в цій площині є безліч прямих, паралельних їй',
  'якщо пряма паралельна кожній з двох площин, що перетинаються, то вона паралельна прямій їх перетину',
  'якщо площина перетинає одну з двох паралельних прямих, то перетинає й другу',
  'якщо площина проходить через пряму, паралельну другій площині, і перетинає її, то пряма перетину паралельна даній прямій',
];
// [хибне твердження, чому]
const NEPRAVDA: [string, string][] = [
  ['пряма, паралельна площині, паралельна кожній прямій цієї площини', 'у кубі $A_1B_1$ паралельна площині $ABC$, але мимобіжна з $BC$'],
  ['якщо пряма паралельна прямій, що лежить у площині, то вона паралельна й самій площині', 'вона може сама лежати в цій площині'],
  ['дві прямі, паралельні одній площині, паралельні між собою', 'у кубі $A_1B_1$ і $B_1C_1$ паралельні площині $ABC$, але перетинаються'],
  ['через точку поза площиною проходить єдина пряма, паралельна цій площині', 'таких прямих безліч'],
  ['якщо одна з двох паралельних прямих паралельна площині, то й друга їй паралельна', 'друга може лежати в цій площині'],
  ['якщо пряма не лежить у площині, то вона їй паралельна', 'вона може перетинати площину'],
  ['якщо пряма мимобіжна з прямою, що лежить у площині, то вона паралельна цій площині', 'у кубі $CC_1$ мимобіжна з $AB$, але площину $ABC$ перетинає'],
  ['якщо пряма паралельна двом площинам, то ці площини паралельні', 'у кубі $BB_1$ паралельна площинам $ADD_1$ і $CDD_1$, а вони перетинаються'],
];

function yakeTverdzhennia(r: Vypadok): TrenZavdannia {
  const khybne = r.shans(0.4);
  const p = r.peremishaty(PRAVDA).slice(0, khybne ? 2 : 1);
  const n = r.peremishaty(NEPRAVDA).slice(0, khybne ? 1 : 2);
  const spysok = r.peremishaty([...p.map((t) => ({ t, chomu: '' })), ...n.map(([t, x]) => ({ t, chomu: x }))]);
  const i = spysok.findIndex((x) => Boolean(x.chomu) === khybne);
  const chomuNi = spysok.flatMap((x, j) => (x.chomu ? [`Твердження ${BUKVY[j]} хибне: ${x.chomu}.`] : []));
  return {
    pytannia: `Яке з тверджень ${khybne ? 'хибне' : 'правильне'}? ${spysok.map((x, j) => `${BUKVY[j]}) ${x.t}`).join('; ')}.`,
    vidpovid: BUKVY[i],
    varianty: BUKVY,
    pidkazka: 'Шукай приклад проти кожного твердження серед ребер і граней куба. Один такий приклад — і твердження хибне.',
    rozviazok: `${chomuNi.join(' ')} ${khybne ? 'Решта тверджень правильні.' : `Правильне — ${BUKVY[i]}.`}`,
  };
}

/** Площина проходить через MN і вершину: по якій прямій вона перетинає площину, паралельну MN? */
function pryamaPeretynu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const c = priamaMN(r);
    const { vyd, T } = c;
    const g = r.vybir(TILA[vyd].hrani.filter((h) => yak(T, ['M', 'N'], h) === 'паралельна площині'));
    const x = r.vybir(g);
    const hraniv = rebraPoPoriadku(vyd).filter((e) => e.every((v) => u(T, v, g)));
    const s = hraniv.find((e) => paralelni(T, ['M', 'N'], e))!;
    // Якщо вершина — кінець паралельного ребра, відповідь видно одразу.
    if (s.includes(x)) continue;
    const poiasn = poiasnennia(c, g);
    if (!poiasn) continue;
    const cherez = (e: Pr) => `проходить через ${bez(x)} паралельно ${bez(...poPoriadku(vyd, e))}`;
    const inshi = hraniv.filter((e) => e !== s && !e.includes(x) && !paralelni(T, s, e)).map(cherez);
    const zVershynoiu = g.filter((v) => v !== x).map((v) => `збігається з ${bez(...poPoriadku(vyd, [x, v]))}`);
    // Для паралелограма пряма через x паралельно s — це ребро грані: називаємо її «через точку», а ребро в кнопки не беремо.
    const same = hraniv.find((e) => e.includes(x) && paralelni(T, s, e));
    const khybni = r.peremishaty([...inshi, ...zVershynoiu.filter((k) => !same || k !== `збігається з ${bez(...same)}`)]).slice(0, 3);
    if (khybni.length < 2) continue;
    const vidpovid = cherez(s);
    return {
      pytannia: `${TILA[vyd].umova}. ${c.umova} Через пряму $MN$ і точку $${tploshchyna([x])}$ проведено площину. Де лежить пряма, по якій вона перетинає площину $${ploshcha(g)}$?`,
      malunok: mnohohrannyk({ vyd, tochky: c.tochky, ploshchyny: [{ tochky: imiaHrani(g), k: 3 }], linii: [{ vid: ['M', 'N'], k: 4 }], vydileni: [x] }),
      vidpovid,
      varianty: r.peremishaty([vidpovid, ...khybni]),
      pidkazka: `Точка $${tploshchyna([x])}$ лежить в обох площинах. А напрям прямої підкаже властивість: чи паралельна $MN$ площині $${ploshcha(g)}$?`,
      rozviazok: `${poiasn} За властивістю проведена площина перетинає $${ploshcha(g)}$ по прямій, паралельній $MN$, а отже, й $${imia(vyd, s)}$. Ця пряма проходить через спільну точку $${tploshchyna([x])}$.`,
    };
  }
}
/** Букви для кнопок, де немає формул: A1 → A₁. */
const bez = (...v: string[]) => v.map((x) => x.replace('1', '₁')).join('');

// ——— Рівень 3: довжини ———

const RIZNI: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]];

function trykutnyk(r: Vypadok): TrenZavdannia {
  const [p, q] = r.vybir(RIZNI);
  const s = p + q;
  const k = r.chyslo(2, s > 4 ? 5 : 8);
  const [ab, mn] = [k * s, k * p];
  const j = r.chyslo(2, s > 4 ? 4 : 6);
  const [cm, ma, ca] = [j * p, j * q, j * s];
  const vyd = r.vybir(['MN', 'MN', 'AB', 'AB', 'dovzhynyMN', 'dovzhynyAB', 'CM', 'ploshcha'] as const);
  const pochatok = 'Площина $\\alpha$ паралельна стороні $AB$ трикутника $ABC$ і перетинає сторони $AC$ і $BC$ у точках $M$ і $N$.';
  const vidn = p === q ? '$M$ — середина сторони $AC$' : `$CM : MA = ${p} : ${q}$`;
  const chomu = 'Площина $ABC$ проходить через $AB \\parallel \\alpha$ і перетинає $\\alpha$ по прямій $MN$, тож $MN \\parallel AB$ і $\\triangle CMN \\sim \\triangle CAB$.';
  const pidkazka = 'Спершу поясни, чому $MN \\parallel AB$. Тоді трикутники $CMN$ і $CAB$ подібні. Порівнюй $CM$ з усією стороною $CA$, а не з $MA$.';
  const mal = (pidpysy: NonNullable<Parameters<typeof trykutnykIPloshchyna>[0]['pidpysy']>) => trykutnykIPloshchyna({ t: p / s, pidpysy });
  const kk = nsd(p, s);
  if (vyd === 'ploshcha') {
    const m = r.chyslo(1, s > 4 ? 3 : 6);
    const [vsia, mala] = [s * s * m, p * p * m];
    const shukatyMalu = r.shans(0.65);
    return {
      pytannia: `${pochatok} Відомо, що ${vidn}, а площа трикутника $${shukatyMalu ? 'ABC' : 'CMN'}$ дорівнює $${shukatyMalu ? vsia : mala}$ см². Знайди площу трикутника $${shukatyMalu ? 'CMN' : 'ABC'}$.`,
      malunok: mal({}),
      vidpovid: shukatyMalu ? mala : vsia,
      odynytsi: 'см²',
      pidkazka: 'Трикутники $CMN$ і $CAB$ подібні. Відношення площ дорівнює квадрату коефіцієнта подібності.',
      rozviazok: `${chomu} Коефіцієнт подібності $CM : CA = ${p / kk} : ${s / kk}$, тож площі відносяться як $${(p / kk) ** 2} : ${(s / kk) ** 2}$. ${shukatyMalu ? `$S_{CMN} = ${naDrib(vsia, (p / kk) ** 2, (s / kk) ** 2)} = ${mala}$ см².` : `$S_{ABC} = ${naDrib(mala, (s / kk) ** 2, (p / kk) ** 2)} = ${vsia}$ см².`}`,
    };
  }
  if (vyd === 'CM') {
    return {
      pytannia: `${pochatok} Відомо, що $AB = ${ab}$ см, $MN = ${mn}$ см, $CA = ${ca}$ см. Знайди $CM$.`,
      malunok: mal({ AB: `${ab} см`, MN: `${mn} см` }),
      vidpovid: cm,
      odynytsi: 'см',
      pidkazka: 'Спершу поясни, чому $MN \\parallel AB$. Тоді трикутники $CMN$ і $CAB$ подібні: $CM$ так відноситься до $CA$, як $MN$ до $AB$.',
      rozviazok: `${chomu} $CM : CA = MN : AB = ${mn} : ${ab} = ${p / kk} : ${s / kk}$. Отже, $CM = ${naDrib(ca, p / kk, s / kk)} = ${cm}$ см.`,
    };
  }
  const shukatyMN = vyd === 'MN' || vyd === 'dovzhynyMN';
  const zDovzhynamy = vyd.startsWith('dovzhyny');
  const dano = zDovzhynamy ? `$CM = ${cm}$ см, $MA = ${ma}$ см` : vidn;
  return {
    pytannia: `${pochatok} Відомо, що ${dano}, $${shukatyMN ? 'AB' : 'MN'} = ${shukatyMN ? ab : mn}$ см. Знайди $${shukatyMN ? 'MN' : 'AB'}$.`,
    malunok: mal({ AB: shukatyMN ? `${ab} см` : '?', MN: shukatyMN ? '?' : `${mn} см`, ...(zDovzhynamy ? { CM: `${cm} см`, MA: `${ma} см` } : {}) }),
    vidpovid: shukatyMN ? mn : ab,
    odynytsi: 'см',
    pidkazka,
    rozviazok:
      `${chomu} ` +
      (zDovzhynamy ? `$CA = ${cm} + ${ma} = ${ca}$ см, тож $MN : AB = CM : CA = ${cm} : ${ca}${cm === p / kk ? '' : ` = ${p / kk} : ${s / kk}`}$. ` : `$MN : AB = CM : CA = ${p} : ${s}$. `) +
      (shukatyMN ? `Отже, $MN = ${naDrib(ab, p / kk, s / kk)} = ${mn}$ см.` : `Отже, $AB = ${naDrib(mn, s / kk, p / kk)} = ${ab}$ см.`),
  };
}

function trapetsiia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.vybir(RIZNI);
    const s = p + q;
    const [i, j] = [r.chyslo(2, s > 4 ? 5 : 8), r.chyslo(1, s > 4 ? 4 : 6)];
    if (i <= j || i > 4 * j) continue;
    const [ad, bc] = [i * s, j * s];
    if (bc < 3 || ad > 40) continue;
    const [mk, kn] = [j * p, i * q];
    const mn = mk + kn;
    const shukatyAD = r.shans(0.3);
    const seredyna = p === q;
    const vidn = seredyna ? '$M$ — середина сторони $AB$' : `$AM : MB = ${p} : ${q}$`;
    const pochatok = '$ABCD$ — трапеція з основами $AD$ і $BC$. Площина, паралельна основам, перетинає бічні сторони $AB$ і $CD$ у точках $M$ і $N$.';
    const chomu = 'Площина трапеції перетинає дану площину по прямій $MN$, тож $MN \\parallel AD$ і $MN \\parallel BC$.';
    const g = nsd(p, s);
    const [ps, qs, ss] = [p / g, q / g, s / g];
    return {
      pytannia: `${pochatok} Відомо, що ${vidn}, $${shukatyAD ? 'MN' : 'AD'} = ${shukatyAD ? mn : ad}$ см, $BC = ${bc}$ см. Знайди $${shukatyAD ? 'AD' : 'MN'}$.`,
      malunok: trapetsiiaIPloshchyna({ t: p / s, ad, bc, pidpysy: { AD: shukatyAD ? '?' : `${ad} см`, BC: `${bc} см`, MN: shukatyAD ? `${mn} см` : '?' } }),
      vidpovid: shukatyAD ? ad : mn,
      odynytsi: 'см',
      pidkazka: seredyna ? 'Чому $MN \\parallel AD$? Як називають відрізок, що сполучає середини бічних сторін трапеції?' : 'Проведи діагональ $AC$. Вона розбиває $MN$ на відрізки $MK$ і $KN$. Кожен знайди зі своєї пари подібних трикутників.',
      rozviazok: seredyna
        ? `${chomu} $M$ — середина $AB$, тож $MN$ — середня лінія трапеції. ${shukatyAD ? `$AD = 2 \\cdot ${mn} - ${bc} = ${ad}$ см.` : `$MN = \\frac{${ad} + ${bc}}{2} = ${mn}$ см.`}`
        : `${chomu} Діагональ $AC$ перетинає $MN$ у точці $K$. $\\triangle AMK \\sim \\triangle ABC$: $MK = ${naDrib(bc, ps, ss)} = ${mk}$ см. ` +
          (shukatyAD
            ? `Тоді $KN = ${mn} - ${mk} = ${kn}$ см. $\\triangle CKN \\sim \\triangle CAD$ і $CN : CD = BM : BA = ${qs} : ${ss}$, тож $AD = ${naDrib(kn, ss, qs)} = ${ad}$ см.`
            : `$\\triangle CKN \\sim \\triangle CAD$ і $CN : CD = BM : BA = ${qs} : ${ss}$, тож $KN = ${naDrib(ad, qs, ss)} = ${kn}$ см. Отже, $MN = ${mk} + ${kn} = ${mn}$ см.`),
    };
  }
}

function piramida(r: Vypadok): TrenZavdannia {
  const [p, q] = r.vybir(RIZNI);
  const s = p + q;
  const k = r.chyslo(2, s > 4 ? 5 : 8);
  const [ab, mn] = [k * s, k * p];
  const shukatyMN = r.shans(0.6);
  const t = p / s;
  const g = nsd(p, s);
  const vidn = p === q ? '$M$ — середина ребра $SC$' : `точка $M$ лежить на ребрі $SC$, $SM : MC = ${p} : ${q}$`;
  return {
    pytannia: `${TILA.piramida.umova}, ${vidn}. Площина $ABM$ перетинає ребро $SD$ у точці $N$. Знайди $${shukatyMN ? 'MN' : 'AB'}$, якщо $${shukatyMN ? 'AB' : 'MN'} = ${shukatyMN ? ab : mn}$ см.`,
    malunok: mnohohrannyk({ vyd: 'piramida', tochky: { M: ['S', 'C', t], N: ['S', 'D', t] }, pereriz: { cherez: ['A', 'B', 'M'] } }),
    vidpovid: shukatyMN ? mn : ab,
    odynytsi: 'см',
    pidkazka: 'Чому пряма $AB$ паралельна площині $SCD$? Що тоді можна сказати про пряму $MN$, по якій площина $ABM$ перетинає $SCD$?',
    rozviazok:
      `$AB \\parallel CD$, тож за ознакою $AB$ паралельна площині $SCD$. Площина $ABM$ проходить через $AB$ і перетинає $SCD$ по прямій $MN$. За властивістю $MN \\parallel AB$, а отже, $MN \\parallel CD$. ` +
      `$\\triangle SMN \\sim \\triangle SCD$, тож $MN : CD = SM : SC = ${p / g} : ${s / g}$, а $CD = AB$. ` +
      (shukatyMN ? `$MN = ${naDrib(ab, p / g, s / g)} = ${mn}$ см.` : `$AB = ${naDrib(mn, s / g, p / g)} = ${ab}$ см.`),
  };
}

export default {
  rivni: ['паралельна площині чи ні', 'що можливо, а що ні', 'довжини: трикутник, трапеція, піраміда'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakRozmishchena, yakRozmishchena, yakiiPloshchyni, skilkyReber, dovkola])(r);
    if (riven === 2) return r.vybir([mozhlyvo, mozhlyvo, pryamaPeretynu, yakeTverdzhennia])(r);
    return r.vybir([trykutnyk, trykutnyk, trykutnyk, trapetsiia, trapetsiia, piramida])(r);
  },
} satisfies Henerator;
