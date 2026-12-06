// Взаємне розміщення прямої і площини. Перпендикуляр до площини (Істер, геометрія 9, § 27): пряма лежить у площині
// грані, паралельна їй чи перетинає її; чи перпендикулярна пряма до площини грані; перпендикуляр, похила і проєкція
// (теорема Піфагора), дві похилі з однієї точки, відстань до площини від середини відрізка й вершини прямокутника.
import { type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import {
  GRANI, VERSHYNY, paralelepiped, perpendykuliarnaDoPloshchyny, ploshchyna, priamaIPloshchyna, tpriama, vershyna,
  type PriamaIPloshchyna,
} from '../prostir.ts';

type Pr = [string, string];
const PRIAMI: Pr[] = VERSHYNY.flatMap((a, i) => VERSHYNY.slice(i + 1).map((b): Pr => [a, b]));
const ROZM: PriamaIPloshchyna[] = ['лежить у площині', 'паралельна площині', 'перетинає площину'];
const tgran = (g: string[]) => g.map((v) => v.replace('1', '_1')).join('');
const V = (v: string) => vershyna(v, 2, 3, 5);

function rozmishchennia(r: Vypadok): TrenZavdannia {
  const rozm = r.vybir(ROZM);
  for (;;) {
    const [p, g] = [r.vybir(PRIAMI), r.vybir(GRANI)];
    if (priamaIPloshchyna(V(p[0]), V(p[1]), g.slice(0, 3).map(V)) !== rozm) continue;
    const spilni = p.filter((v) => g.includes(v as never));
    // Проєкція кінця прямої на площину грані — вершина цієї грані (для паралельної прямої).
    const k = [0, 1, 2].find((j) => g.every((u) => V(u)[j] === V(g[0])[j]))!;
    const proek = (x: string) => g.find((u) => [0, 1, 2].every((j) => j === k || V(u)[j] === V(x)[j]))!;
    return {
      pytannia: `$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед, $\\alpha$ — площина грані $${tgran(g)}$. Яке взаємне розміщення прямої $${tpriama(p)}$ і площини $\\alpha$?`,
      malunok: paralelepiped({ hran: { vershyny: g, nazva: 'α' }, vydileni: [{ vid: p, k: 4 }] }),
      vidpovid: rozm,
      varianty: ROZM,
      pidkazka: 'Якщо дві точки прямої лежать у площині, то й уся пряма. Пряма паралельна площині, якщо вона паралельна якійсь прямій цієї площини і не лежить у ній.',
      rozviazok:
        rozm === 'лежить у площині'
          ? `Обидві точки $${p.map((v) => v.replace('1', '_1')).join('$ і $')}$ лежать у грані, тож пряма лежить у площині $\\alpha$.`
          : rozm === 'паралельна площині'
            ? `Пряма $${tpriama(p)}$ не лежить у площині $\\alpha$ і паралельна прямій $${tpriama([proek(p[0]), proek(p[1])])}$ цієї площини — тож вона паралельна площині.`
            : `Пряма має з площиною одну спільну точку${spilni.length === 1 ? ` — $${spilni[0].replace('1', '_1')}$` : ''} — вона перетинає площину.`,
    };
  }
}

function perpendykuliarna(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  for (;;) {
    const [p, g] = [r.vybir(PRIAMI), r.vybir(GRANI)];
    if (priamaIPloshchyna(V(p[0]), V(p[1]), g.slice(0, 3).map(V)) !== 'перетинає площину') continue;
    if (perpendykuliarnaDoPloshchyny(V(p[0]), V(p[1]), g.slice(0, 3).map(V)) !== tak) continue;
    // Точка перетину — вершина грані; сусіди — кінці двох сторін грані з цієї вершини.
    const [v, w] = g.includes(p[0] as never) ? [p[0], p[1]] : [p[1], p[0]];
    const i = g.indexOf(v as never);
    const susidy = [g[(i + 1) % 4], g[(i + 3) % 4]];
    const skal = (n: string) => [0, 1, 2].reduce((s, k) => s + (V(w)[k] - V(v)[k]) * (V(n)[k] - V(v)[k]), 0);
    const ne = susidy.find((n) => Math.abs(skal(n)) > 1e-9) ?? susidy[0];
    const tv = (x: string) => x.replace('1', '_1');
    return {
      pytannia: `$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед, $\\alpha$ — площина грані $${tgran(g)}$. Чи перпендикулярна пряма $${tpriama(p)}$ до площини $\\alpha$?`,
      malunok: paralelepiped({ hran: { vershyny: g, nazva: 'α' }, vydileni: [{ vid: p, k: 4 }] }),
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Перпендикулярна до площини грані лише та пряма, що паралельна ребрам, які «стирчать» із цієї грані під прямим кутом. Перетнути площину ще замало.',
      rozviazok: tak
        ? `Так: $${tpriama(p)}$ — ребро, перпендикулярне до двох сторін $${tv(v)}${tv(susidy[0])}$ і $${tv(v)}${tv(susidy[1])}$ грані $${tgran(g)}$, які перетинаються, а отже, і до площини $\\alpha$.`
        : `Ні: пряма $${tpriama(p)}$ перетинає площину в точці $${tv(v)}$, але не перпендикулярна до прямої $${tv(v)}${tv(ne)}$ цієї площини, тож і до площини не перпендикулярна.`,
    };
  }
}

// ——— Перпендикуляр і похила ———

const TRIIKY: [number, number, number][] = [];
for (let a = 3; a <= 40; a++) for (let b = a + 1; b <= 45; b++) {
  const c = Math.round(Math.hypot(a, b));
  if (c * c === a * a + b * b) TRIIKY.push([a, b, c]);
}
const zKatetom = (x: number) => TRIIKY.flatMap(([a, b, c]) => (a === x ? [[b, c]] : b === x ? [[a, c]] : []));
const SPILNI = [...new Set(TRIIKY.flatMap(([a, b]) => [a, b]))].filter((x) => zKatetom(x).length >= 2);

function pokhyla(r: Vypadok): TrenZavdannia {
  const t = r.vybir(TRIIKY);
  const [d, p] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
  const l = t[2];
  const shukaty = r.vybir(['AK', 'KH', 'AH'] as const);
  const dano: Record<string, string> = { AH: `${d} см`, KH: `${p} см`, AK: `${l} см` };
  dano[shukaty] = '?';
  const vid = shukaty === 'AK' ? l : shukaty === 'KH' ? p : d;
  const umova = (['AH', 'KH', 'AK'] as const).filter((x) => x !== shukaty).map((x) => `$${x} = ${x === 'AH' ? d : x === 'KH' ? p : l}$ см`).join(', ');
  return {
    pytannia: `$AH$ — перпендикуляр, проведений з точки $A$ до площини $\\alpha$, $AK$ — похила, $KH$ — її проєкція. Знайди $${shukaty}$, якщо ${umova}.`,
    malunok: ploshchyna({
      nazva: 'α',
      tochky: [{ nazva: 'A', u: 0.4, v: 0.55, h: 0.75 }, { nazva: 'H', u: 0.4, v: 0.55 }, { nazva: 'K', u: 0.88, v: 0.18 }],
      vidrizky: [{ vid: ['A', 'H'], k: 4, pidpys: dano.AH }, { vid: ['A', 'K'], k: 1, pidpys: dano.AK }, { vid: ['H', 'K'], k: 2, pidpys: dano.KH }],
      priamyiKut: [['H', 'A', 'K']],
    }),
    vidpovid: vid,
    odynytsi: 'см',
    pidkazka: 'Перпендикуляр $AH$ перпендикулярний до кожної прямої площини через $H$, тож трикутник $AHK$ прямокутний з прямим кутом $H$, а похила $AK$ — його гіпотенуза.',
    rozviazok:
      shukaty === 'AK'
        ? `$AK = \\sqrt{${d}^2 + ${p}^2} = ${l}$ см.`
        : `$${shukaty} = \\sqrt{${l}^2 - ${shukaty === 'KH' ? d : p}^2} = ${vid}$ см.`,
  };
}

function dviPokhyli(r: Vypadok): TrenZavdannia {
  // Спільний катет — відстань d до площини; похили AB = l1, AC = l2, проєкції HB = p1, HC = p2.
  const d = r.vybir(SPILNI);
  const [[p1, l1], [p2, l2]] = r.peremishaty(zKatetom(d)).slice(0, 2);
  const shukatyD = r.shans();
  return {
    pytannia: `З точки до площини проведено дві похилі $${l1}$ см і $${l2}$ см завдовжки. Проєкція похилої $${l2}$ см на площину дорівнює $${p2}$ см. Знайди ${shukatyD ? 'відстань від цієї точки до площини' : 'проєкцію другої похилої на цю площину'}.`,
    malunok: ploshchyna({
      nazva: 'α',
      tochky: [{ nazva: 'A', u: 0.45, v: 0.55, h: 0.75 }, { nazva: 'H', u: 0.45, v: 0.55 }, { nazva: 'B', u: 0.1, v: 0.25 }, { nazva: 'C', u: 0.9, v: 0.2 }],
      vidrizky: [
        { vid: ['A', 'H'], k: 4, pidpys: shukatyD ? '?' : undefined },
        { vid: ['A', 'B'], k: 1, pidpys: `${l1} см` },
        { vid: ['A', 'C'], k: 1, pidpys: `${l2} см` },
        { vid: ['H', 'B'], k: 2, pidpys: shukatyD ? undefined : '?' },
        { vid: ['H', 'C'], k: 2, pidpys: `${p2} см` },
      ],
      priamyiKut: [['H', 'A', 'C']],
    }),
    vidpovid: shukatyD ? d : p1,
    odynytsi: 'см',
    pidkazka: 'Перпендикуляр $AH$ — спільний катет двох прямокутних трикутників $AHB$ і $AHC$. Знайди його з трикутника, де відомі дві сторони.',
    rozviazok: `$AH = \\sqrt{${l2}^2 - ${p2}^2} = ${d}$ см${shukatyD ? '.' : `, $HB = \\sqrt{${l1}^2 - ${d}^2} = ${p1}$ см.`}`,
  };
}

function seredyna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(1, 20), r.chyslo(1, 20)];
    if (a === b || (a + b) % 2) continue;
    return {
      pytannia: `Кінці відрізка, який не перетинає площину, віддалені від неї на $${a}$ см і $${b}$ см. Знайди відстань від площини до середини відрізка.`,
      vidpovid: (a + b) / 2,
      odynytsi: 'см',
      pidkazka: 'Перпендикуляри з кінців і середини до площини паралельні й лежать в одній площині. Разом з відрізком вони утворюють трапецію, а перпендикуляр із середини — її середня лінія.',
      rozviazok: `Шукана відстань — середня лінія трапеції з основами $${a}$ см і $${b}$ см, вона дорівнює $(${a} + ${b}) : 2 = ${(a + b) / 2}$ см.`,
    };
  }
}

// ——— Рівень 3 ———

function riznytsiaProektsii(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = r.vybir(SPILNI);
    const [[p1, l1], [p2, l2]] = r.peremishaty(zKatetom(d)).slice(0, 2).sort((x, y) => x[0] - y[0]);
    if (p1 === p2) continue;
    const delta = p2 - p1;
    const shukatyD = r.shans();
    return {
      pytannia: `З точки до площини проведено дві похилі, довжини яких $${l1}$ см і $${l2}$ см, а різниця їхніх проєкцій — $${delta}$ см. Знайди ${shukatyD ? 'відстань від точки до площини' : 'проєкцію меншої похилої'}.`,
      vidpovid: shukatyD ? d : p1,
      odynytsi: 'см',
      pidkazka: `Позначимо меншу проєкцію $x$, тоді більша — $x + ${delta}$. Перпендикуляр — спільний катет: $${l1}^2 - x^2 = ${l2}^2 - (x + ${delta})^2$.`,
      rozviazok: `$${l1}^2 - x^2 = ${l2}^2 - (x + ${delta})^2$, звідки $${2 * delta}x = ${l2 * l2 - l1 * l1 - delta * delta}$, $x = ${p1}$ см. Відстань $\\sqrt{${l1}^2 - ${p1}^2} = ${d}$ см.`,
    };
  }
}

function sumaPokhylykh(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = r.vybir(SPILNI);
    const [[p1, l1], [p2, l2]] = r.peremishaty(zKatetom(d)).slice(0, 2).sort((x, y) => x[0] - y[0]);
    if (p1 === p2) continue;
    const S = l1 + l2;
    const shukaty = r.vybir(['bilshu', 'vidstan'] as const);
    return {
      pytannia: `З точки до площини проведено дві похилі, сума довжин яких $${S}$ см, а їхні проєкції — $${p1}$ см і $${p2}$ см. Знайди ${shukaty === 'bilshu' ? 'довжину більшої похилої' : 'відстань від точки до площини'}.`,
      vidpovid: shukaty === 'bilshu' ? l2 : d,
      odynytsi: 'см',
      pidkazka: `Позначимо меншу похилу $x$, тоді більша — $${S} - x$. Перпендикуляр — спільний катет: $x^2 - ${p1}^2 = (${S} - x)^2 - ${p2}^2$.`,
      rozviazok: `$x^2 - ${p1 * p1} = (${S} - x)^2 - ${p2 * p2}$, звідки $${2 * S}x = ${S * S - p2 * p2 + p1 * p1}$, $x = ${l1}$ см. Більша похила $${S} - ${l1} = ${l2}$ см, відстань $\\sqrt{${l1}^2 - ${p1}^2} = ${d}$ см.`,
    };
  }
}

function priamokutnyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b, c] = [r.chyslo(1, 15), r.chyslo(1, 15), r.chyslo(1, 15)];
    const dd = a + c - b;
    if (dd < 1 || (a + c) % 2 || new Set([a, b, c]).size < 3) continue;
    const [fihura, nazva, A, B, C, D] = r.vybir([['Прямокутник', 'прямокутника', 'A', 'B', 'C', 'D'], ['Квадрат', 'квадрата', 'M', 'N', 'K', 'L'], ['Паралелограм', 'паралелограма', 'A', 'B', 'C', 'D']] as const);
    const shukatyD = r.shans();
    return {
      pytannia: `${fihura} $${A}${B}${C}${D}$ лежить по один бік від площини $\\alpha$. Його вершини $${A}$, $${B}$ і $${C}$ віддалені від неї на $${a}$ см, $${b}$ см і $${c}$ см. Знайди відстань від площини до ${shukatyD ? `вершини $${D}$` : `точки перетину діагоналей ${nazva}`}.`,
      vidpovid: shukatyD ? dd : (a + c) / 2,
      odynytsi: 'см',
      pidkazka: `Діагоналі ${nazva} точкою перетину діляться навпіл. Відстань від середини відрізка до площини — середнє арифметичне відстаней від його кінців.`,
      rozviazok: `Точка $O$ перетину діагоналей — середина $${A}${C}$, тож її відстань до площини дорівнює $(${a} + ${c}) : 2 = ${(a + c) / 2}$ см.${shukatyD ? ` Точка $O$ — також середина $${B}${D}$, тож відстані до $${B}$ і $${D}$ разом дають $${a + c}$ см, а до $${D}$ — $${a + c} - ${b} = ${dd}$ см.` : ''}`,
    };
  }
}

export default {
  rivni: ['пряма і площина, похила', 'з підступом', 'дві похилі й відстані'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([rozmishchennia, rozmishchennia, pokhyla, pokhyla])(r);
    if (riven === 2) return r.vybir([perpendykuliarna, dviPokhyli, seredyna])(r);
    return r.vybir([riznytsiaProektsii, sumaPokhylykh, priamokutnyk])(r);
  },
} satisfies Henerator;
