// Взаємне розміщення площин (Істер, геометрія 9, § 28): площини через вершини прямокутного паралелепіпеда паралельні
// чи перетинаються, по якій прямій, чи перпендикулярні (за означенням — через площину грані, перпендикулярну до спільної
// прямої); на скільки частин ділять простір площини; паралельні прямі між паралельними площинами; відстань між площинами.
import { type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import {
  GRANI, PLOSHCHYNY_PAR, nazva, paralelepiped, perpendykuliarnaDoPloshchyny, perpendykuliarniVershyny, perpendykuliarniVershynyPl,
  ploshchyna, ploshchynyVershyn, tploshchyna, tpriama, vershyna,
} from '../prostir.ts';

type Pr = [string, string];
const V = (v: string) => vershyna(v, 2, 3, 5);
const t1 = (v: string) => v.replace('1', '_1');
/** Вершини в алфавітному порядку (A, A₁, B, …), щоб та сама пряма завжди звалася однаково: AB, а не BA. */
const poriadok = (x: string[]) => [...x].sort((u, w) => 'ABCD'.indexOf(u[0]) - 'ABCD'.indexOf(w[0]) || u.length - w.length);
const spilni = (p: string[], q: string[]) => poriadok(p.filter((v) => q.includes(v)));
const pryamaNazva = (x: string[]) => poriadok(x).map(nazva).join('');
const malunok = (p: string[], q: string[]) =>
  paralelepiped({ hrani: [{ vershyny: p, nazva: 'α', k: 3 }, { vershyny: q, nazva: 'β', k: 1 }] });
const UMOVA = '$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед';

/** Пара різних площин паралелепіпеда: паралельні або такі, що перетинаються по прямій через дві вершини. */
function para(r: Vypadok, umova: (p: string[], q: string[]) => boolean): [string[], string[]] {
  for (;;) {
    const [p, q] = [r.vybir(PLOSHCHYNY_PAR), r.vybir(PLOSHCHYNY_PAR)];
    const rozm = ploshchynyVershyn(p, q);
    if (rozm === 'збігаються') continue;
    if (rozm === 'перетинаються' && spilni(p, q).length !== 2) continue;
    if (umova(p, q)) return [p, q];
  }
}

function rozmishchennia(r: Vypadok): TrenZavdannia {
  const paral = r.shans(0.4);
  const [p, q] = para(r, (a, b) => (ploshchynyVershyn(a, b) === 'паралельні') === paral);
  const m = spilni(p, q);
  return {
    pytannia: `${UMOVA}. Яке взаємне розміщення площин $${tploshchyna(p)}$ і $${tploshchyna(q)}$?`,
    malunok: malunok(p, q),
    vidpovid: paral ? 'паралельні' : 'перетинаються',
    varianty: ['паралельні', 'перетинаються'],
    pidkazka: 'Пошукай спільні вершини. Дві спільні точки — і вже є спільна пряма.',
    rozviazok: paral
      ? `Площини $${tploshchyna(p)}$ і $${tploshchyna(q)}$ — протилежні грані, спільних точок у них немає — вони паралельні.`
      : `Обидві площини містять точки $${t1(m[0])}$ і $${t1(m[1])}$, тож і пряму $${tpriama(m as Pr)}$ — вони перетинаються по ній.`,
  };
}

function priamaPeretynu(r: Vypadok): TrenZavdannia {
  const [p, q] = para(r, (a, b) => ploshchynyVershyn(a, b) === 'перетинаються');
  const m = spilni(p, q);
  const vsi = [p, q].flatMap((g) => g.flatMap((a, i) => g.slice(i + 1).map((b) => [a, b])));
  const inshi = r.peremishaty(vsi.filter((x) => !(x.includes(m[0]) && x.includes(m[1])))).map(pryamaNazva);
  const varianty = r.peremishaty([pryamaNazva(m), ...[...new Set(inshi)].slice(0, 2)]);
  return {
    pytannia: `${UMOVA}. По якій прямій перетинаються площини $${tploshchyna(p)}$ і $${tploshchyna(q)}$?`,
    malunok: malunok(p, q),
    vidpovid: pryamaNazva(m),
    varianty,
    pidkazka: 'Знайди дві вершини, які лежать в обох площинах: пряма через них і є прямою перетину.',
    rozviazok: `Спільні вершини площин — $${t1(m[0])}$ і $${t1(m[1])}$, тож площини перетинаються по прямій $${tpriama(m as Pr)}$.`,
  };
}

function skilkyHranej(r: Vypadok): TrenZavdannia {
  const g = r.vybir(GRANI);
  const vyd = r.vybir(['паралельні', 'перпендикулярні', 'перетинають'] as const);
  const inshi = GRANI.filter((x) => x !== g);
  const vidp = inshi.filter((x) =>
    vyd === 'паралельні' ? ploshchynyVershyn(g, x) === 'паралельні'
      : vyd === 'перпендикулярні' ? perpendykuliarniVershynyPl(g, x) : ploshchynyVershyn(g, x) === 'перетинаються');
  const shcho = vyd === 'паралельні' ? 'паралельні грані' : vyd === 'перпендикулярні' ? 'перпендикулярні до грані' : 'перетинають площину грані';
  return {
    pytannia: `Скільки граней прямокутного паралелепіпеда $ABCDA_1B_1C_1D_1$ ${shcho} $${tploshchyna(g)}$?`,
    malunok: paralelepiped({ hran: { vershyny: g } }),
    vidpovid: vidp.length,
    pidkazka: 'У паралелепіпеда $6$ граней. Протилежна грань паралельна, а з кожною сусідньою грань має спільне ребро.',
    rozviazok: `${vidp.map((x) => `$${tploshchyna(x)}$`).join(', ')} — ${vidp.length === 1 ? 'одна грань' : `${vidp.length} грані`}.`,
  };
}

function dviPloshchyny(r: Vypadok): TrenZavdannia {
  const paral = r.shans();
  return {
    pytannia: `На скільки частин ділять простір дві ${paral ? 'паралельні площини' : 'площини, що перетинаються'}?`,
    vidpovid: paral ? 3 : 4,
    pidkazka: paral ? 'Згадай підлогу і стелю кімнати: що під підлогою, між ними і над стелею?' : 'Уяви розгорнуту книжку з двох сторінок, продовжених за корінець в обидва боки.',
    rozviazok: paral ? 'Частина під нижньою площиною, між площинами і над верхньою — $3$ частини.' : 'Кожна площина ділить простір на дві частини, а друга розрізає кожну з них ще навпіл: $2 \\cdot 2 = 4$.',
  };
}

// ——— Рівень 2 ———

function perpendykuliarni(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  for (;;) {
    const [p, q] = para(r, (a, b) => ploshchynyVershyn(a, b) === 'перетинаються');
    const m = spilni(p, q) as Pr;
    // Спільна пряма — ребро? Тоді грань, перпендикулярна до нього, перетинає площини по прямих з вершини.
    const F = GRANI.find((g) => g.includes(m[0] as never) && perpendykuliarnaDoPloshchyny(V(m[0]), V(m[1]), g.slice(0, 3).map(V)));
    if (!F) continue;
    const v = m[0];
    const [pp, qq] = [p, q].map((x) => [v, x.find((u) => u !== v && F.includes(u as never))!] as Pr);
    if (!pp[1] || !qq[1]) continue;
    const perp = perpendykuliarniVershyny(pp, qq);
    if (perp !== perpendykuliarniVershynyPl(p, q)) throw new Error('перпендикулярність площин порахована по-різному');
    if (perp !== tak) continue;
    return {
      pytannia: `${UMOVA}, у якого всі ребра різної довжини. Чи перпендикулярні площини $${tploshchyna(p)}$ і $${tploshchyna(q)}$?`,
      malunok: malunok(p, q),
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: `Площини перетинаються по прямій $${tpriama(m)}$. Візьми грань, перпендикулярну до $${tpriama(m)}$, і подивись, по яких прямих вона перетинає обидві площини.`,
      rozviazok:
        `Площини перетинаються по ребру $${tpriama(m)}$. Грань $${tploshchyna(F)}$ перпендикулярна до нього і перетинає площини по прямих $${tpriama(poriadok(pp) as Pr)}$ і $${tpriama(poriadok(qq) as Pr)}$. ` +
        (tak
          ? `Це сусідні сторони прямокутника $${tploshchyna(F)}$, кут між ними прямий — площини перпендикулярні.`
          : `Одна з них — діагональ прямокутника $${tploshchyna(F)}$, а не сторона, тож кут між ними не прямий — площини не перпендикулярні, хоча й перетинаються.`),
    };
  }
}

// [питання, відповідь, варіанти, пояснення]
const MIRKUVANNIA: [string, string, string[], string][] = [
  ['Площини $\\alpha$ і $\\beta$ паралельні площині $\\gamma$. Яке взаємне розміщення площин $\\alpha$ і $\\beta$?', 'паралельні', ['паралельні', 'перетинаються'], 'Як підлога, стеля і площина посередині між ними: дві площини, паралельні третій, паралельні між собою.'],
  ['Площини $\\alpha$ і $\\beta$ паралельні, площина $\\gamma$ перетинає площину $\\alpha$. Яке взаємне розміщення площин $\\beta$ і $\\gamma$?', 'перетинаються', ['паралельні', 'перетинаються'], 'Якби $\\gamma$ була паралельна $\\beta$, то була б паралельна й $\\alpha$. Отже, $\\gamma$ перетинає і $\\beta$ — як стіна перетинає і підлогу, і стелю.'],
  ['Площини $\\alpha$ і $\\beta$ паралельні, пряма $a$ лежить у площині $\\alpha$, а пряма $b$ — у площині $\\beta$. Чи можуть прямі $a$ і $b$ перетинатися?', 'ні', ['так', 'ні'], 'Спільна точка прямих була б спільною точкою площин, а паралельні площини спільних точок не мають.'],
  ['Площини $\\alpha$ і $\\beta$ паралельні, пряма $a$ лежить у площині $\\alpha$, а пряма $b$ — у площині $\\beta$. Чи можуть прямі $a$ і $b$ бути мимобіжними?', 'так', ['так', 'ні'], 'Так: $AB$ у нижній основі паралелепіпеда і $B_1C_1$ у верхній — мимобіжні.'],
  ['Площини $\\alpha$ і $\\beta$ паралельні, пряма $a$ лежить у площині $\\alpha$, а пряма $b$ — у площині $\\beta$. Чи можуть прямі $a$ і $b$ бути паралельними?', 'так', ['так', 'ні'], 'Так: $AB$ у нижній основі паралелепіпеда і $A_1B_1$ у верхній — паралельні.'],
  ['Площини $\\alpha$ і $\\beta$ перетинаються, пряма $a$ лежить у площині $\\alpha$, а пряма $b$ — у площині $\\beta$. Чи можуть прямі $a$ і $b$ бути паралельними?', 'так', ['так', 'ні'], 'Так: у грані $ABCD$ пряма $AB$, у грані $ABB_1A_1$ пряма $A_1B_1$ — вони паралельні.'],
  ['Площини $\\alpha$ і $\\beta$ перетинаються, пряма $a$ лежить у площині $\\alpha$, а пряма $b$ — у площині $\\beta$. Чи можуть прямі $a$ і $b$ бути мимобіжними?', 'так', ['так', 'ні'], 'Так: у грані $ABCD$ пряма $AD$, у грані $ABB_1A_1$ пряма $BB_1$ — вони мимобіжні.'],
  ['Кожна з площин $\\alpha$ і $\\beta$ паралельна прямій $m$. Чи можуть площини $\\alpha$ і $\\beta$ перетинатися?', 'так', ['так', 'ні'], 'Так: площини $ABB_1A_1$ і $ADD_1A_1$ обидві паралельні прямій $CC_1$, а перетинаються по $AA_1$.'],
  ['Дві різні площини перпендикулярні до однієї й тієї самої прямої. Яке їхнє взаємне розміщення?', 'паралельні', ['паралельні', 'перетинаються'], 'Паралельні: як нижня і верхня основи паралелепіпеда, обидві перпендикулярні до ребра $AA_1$.'],
  ['Чи можуть дві різні площини мати рівно одну спільну точку?', 'ні', ['так', 'ні'], 'Ні: якщо площини перетинаються, то по прямій — спільних точок одразу безліч.'],
  ['Дві різні площини мають дві спільні точки $A$ і $B$. Чи є в них інші спільні точки?', 'так', ['так', 'ні'], 'Так: обидві площини містять пряму $AB$, тож усі її точки — спільні.'],
];

function mirkuvannia(r: Vypadok): TrenZavdannia {
  const [pytannia, vidpovid, varianty, rozviazok] = r.vybir(MIRKUVANNIA);
  return {
    pytannia,
    vidpovid,
    varianty,
    pidkazka: 'Перевір на моделі: підлога, стеля і стіни кімнати або грані паралелепіпеда.',
    rozviazok,
  };
}

function vidstan(r: Vypadok): TrenZavdannia {
  const l = r.chyslo(6, 20);
  const d = r.vybir([l - r.chyslo(1, 4), l, l + r.chyslo(1, 3)]);
  const mozhe = d <= l;
  return {
    pytannia: `Площини $\\alpha$ і $\\beta$ паралельні. Кінець $A$ відрізка $AB$ лежить у площині $\\alpha$, кінець $B$ — у площині $\\beta$, $AB = ${l}$ см. Чи може відстань від точки $A$ до площини $\\beta$ дорівнювати $${d}$ см?`,
    vidpovid: mozhe ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Відстань — довжина перпендикуляра. Чи може перпендикуляр бути довшим за похилу з тієї самої точки?',
    rozviazok: mozhe
      ? `Так: відстань — довжина перпендикуляра з $A$ до $\\beta$, а він не довший за $AB$${d === l ? ' (дорівнює, якщо $AB$ сам перпендикулярний до площин)' : ''}: $${d} \\le ${l}$.`
      : `Ні: перпендикуляр з $A$ до площини $\\beta$ не довший за відрізок $AB$, тож відстань не більша за $${l}$ см, а $${d} > ${l}$.`,
  };
}

// ——— Рівень 3 ———

function paralelohram(r: Vypadok): TrenZavdannia {
  const [x, y] = [r.chyslo(2, 12), r.chyslo(5, 20)];
  const vyd = r.vybir(['B1B2', 'A2B2', 'P'] as const);
  const dano: Record<string, string> = { A1A2: `${y} см`, A1B1: `${x} см` };
  if (vyd === 'B1B2') dano.B1B2 = '?';
  if (vyd === 'A2B2') dano.A2B2 = '?';
  return {
    pytannia: `Паралельні прямі $a$ і $b$ перетинають площину $\\alpha$ у точках $A_1$ і $B_1$, а паралельну їй площину $\\beta$ — у точках $A_2$ і $B_2$. $A_1B_1 = ${x}$ см, $A_1A_2 = ${y}$ см. Знайди ${vyd === 'B1B2' ? '$B_1B_2$' : vyd === 'A2B2' ? '$A_2B_2$' : 'периметр чотирикутника $A_1B_1B_2A_2$'}.`,
    malunok: ploshchyna({
      nazva: 'α',
      druha: { h: 0.75, nazva: 'β' },
      tochky: [{ nazva: 'A₁', u: 0.25, v: 0.3 }, { nazva: 'B₁', u: 0.7, v: 0.35 }, { nazva: 'A₂', u: 0.4, v: 0.75, h: 0.75 }, { nazva: 'B₂', u: 0.85, v: 0.8, h: 0.75 }],
      vidrizky: [
        { vid: ['A₁', 'A₂'], k: 4, pidpys: dano.A1A2, podovzhyty: true },
        { vid: ['B₁', 'B₂'], k: 4, pidpys: dano.B1B2, podovzhyty: true },
        { vid: ['A₁', 'B₁'], k: 2, pidpys: dano.A1B1 },
        { vid: ['A₂', 'B₂'], k: 2, pidpys: dano.A2B2 },
      ],
    }),
    vidpovid: vyd === 'B1B2' ? y : vyd === 'A2B2' ? x : 2 * (x + y),
    odynytsi: 'см',
    pidkazka: 'Площина паралельних прямих $a$ і $b$ перетинає паралельні площини по паралельних прямих $A_1B_1$ і $A_2B_2$. Який чотирикутник вийшов?',
    rozviazok: `$A_1B_1 \\parallel A_2B_2$ і $A_1A_2 \\parallel B_1B_2$, тож $A_1B_1B_2A_2$ — паралелограм: $A_2B_2 = A_1B_1 = ${x}$ см, $B_1B_2 = A_1A_2 = ${y}$ см.${vyd === 'P' ? ` Периметр $2 \\cdot (${x} + ${y}) = ${2 * (x + y)}$ см.` : ''}`,
  };
}

const TRIIKY: [number, number, number][] = [];
for (let a = 3; a <= 30; a++) for (let b = 3; b <= 40; b++) {
  const c = Math.round(Math.hypot(a, b));
  if (c * c === a * a + b * b && c <= 45) TRIIKY.push([a, b, c]);
}

function mizhPloshchynamy(r: Vypadok): TrenZavdannia {
  const [d, p, l] = r.vybir(TRIIKY);
  const shukaty = r.vybir(['AB', 'BH', 'AH'] as const);
  const dano: Record<string, string> = { AB: `${l} см`, BH: `${d} см`, AH: `${p} см` };
  dano[shukaty] = '?';
  const umova = (['AB', 'BH', 'AH'] as const).filter((x) => x !== shukaty);
  const opysy: Record<string, string> = { AB: `$AB = ${l}$ см`, BH: `відстань між площинами дорівнює $${d}$ см`, AH: `проєкція $AH$ відрізка на площину $\\alpha$ дорівнює $${p}$ см` };
  const pytaty: Record<string, string> = { AB: 'довжину відрізка $AB$', BH: 'відстань між площинами', AH: 'проєкцію $AH$ відрізка на площину $\\alpha$' };
  return {
    pytannia: `Кінці відрізка $AB$ лежать у паралельних площинах $\\alpha$ і $\\beta$, $BH$ — перпендикуляр до площини $\\alpha$. ${umova.map((x) => opysy[x]).join(', ').replace(/^./, (c) => c.toUpperCase())}. Знайди ${pytaty[shukaty]}.`,
    malunok: ploshchyna({
      nazva: 'α',
      druha: { h: 0.75, nazva: 'β' },
      tochky: [{ nazva: 'A', u: 0.3, v: 0.15 }, { nazva: 'H', u: 0.75, v: 0.55 }, { nazva: 'B', u: 0.75, v: 0.55, h: 0.75 }],
      vidrizky: [{ vid: ['A', 'B'], k: 1, pidpys: dano.AB }, { vid: ['B', 'H'], k: 4, pidpys: dano.BH }, { vid: ['A', 'H'], k: 2, pidpys: dano.AH }],
      priamyiKut: [['H', 'A', 'B']],
    }),
    vidpovid: shukaty === 'AB' ? l : shukaty === 'BH' ? d : p,
    odynytsi: 'см',
    pidkazka: 'Перпендикуляр $BH$ — це відстань між площинами. Трикутник $ABH$ прямокутний з прямим кутом $H$, $AB$ — гіпотенуза.',
    rozviazok:
      shukaty === 'AB'
        ? `$AB = \\sqrt{${d}^2 + ${p}^2} = ${l}$ см.`
        : `$${shukaty} = \\sqrt{${l}^2 - ${shukaty === 'BH' ? p : d}^2} = ${shukaty === 'BH' ? d : p}$ см.`,
  };
}

function chastyny(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 4);
  const vyd = r.vybir(['paral', 'priama', 'kut'] as const);
  if (vyd === 'kut') {
    return {
      pytannia: 'На скільки частин ділять простір три площини, які попарно перпендикулярні, як підлога і дві сусідні стіни кімнати (продовжені безмежно)?',
      vidpovid: 8,
      pidkazka: 'Дві стіни, що перетинаються, ділять простір на $4$ частини. А підлога розрізає кожну з них ще навпіл.',
      rozviazok: 'Дві стіни дають $4$ частини, підлога ділить кожну навпіл: $4 \\cdot 2 = 8$ — як вісім кубиків навколо спільної вершини.',
    };
  }
  const n2 = ['дві', 'три', 'чотири'][n - 2];
  return vyd === 'paral'
    ? {
      pytannia: `На скільки частин ділять простір ${n2} паралельні площини?`,
      vidpovid: n + 1,
      pidkazka: 'Згадай поверхи будинку: перекриття — площини. Скільки «шарів» між ними і зовні?',
      rozviazok: `Кожна нова паралельна площина додає ще один «шар»: $${n} + 1 = ${n + 1}$ частин.`,
    }
    : {
      pytannia: `Через одну пряму проведено ${n2} різні площини. На скільки частин вони ділять простір?`,
      vidpovid: 2 * n,
      pidkazka: 'Уяви сторінки книжки, продовжені за корінець в обидва боки: кожна площина — дві «півсторінки».',
      rozviazok: `Кожна площина дає дві півплощини від спільної прямої, разом $2 \\cdot ${n} = ${2 * n}$ півплощин, і між сусідніми — $${2 * n}$ частин.`,
    };
}

export default {
  rivni: ['паралельні чи перетинаються', 'з підступом', 'відрізки між площинами'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([rozmishchennia, rozmishchennia, priamaPeretynu, skilkyHranej, dviPloshchyny])(r);
    if (riven === 2) return r.vybir([perpendykuliarni, perpendykuliarni, mirkuvannia, mirkuvannia, vidstan])(r);
    return r.vybir([paralelohram, mizhPloshchynamy, mizhPloshchynamy, chastyny])(r);
  },
} satisfies Henerator;
