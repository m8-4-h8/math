// Побудова перерізів (10 клас, програма НУШ): у якій грані лежить відрізок, який відрізок — сторона перерізу, скільки
// сторін, що буває, а що ні; чи правильно побудовано переріз, скільки сторін дасть площина через три точки, яка фігура
// вийде, як провести наступну сторону, з чим перетнути пряму, щоб дістати слід; довжини, периметри й площі перерізів.
// Перерізи рахує src/trenazhery/pererizy.ts.
import { type Henerator, type TrenZavdannia, type Vypadok, naDrib, nsd } from '../dopomoha.ts';
import { TILA, type Mistse, type VydTila, imiaHrani, mizh, mnohohrannyk, pererizTila, poPoriadku, rebraPoPoriadku, spilnaHran, tochkyTila, uPloshchyni } from '../pererizy.ts';
import { type V3, nazva, proektsiia, rozmishchennia, rozmishchenniaPloshchyn, tploshchyna } from '../prostir.ts';

type Pr = [string, string];
/** Точка на ребрі: ребро і частка шляху від першої вершини. */
type NaRebri = [string, string, number];

const imia = (vyd: VydTila, p: string[]) => tploshchyna(poPoriadku(vyd, p));
const imiaKnopka = (vyd: VydTila, p: string[]) => poPoriadku(vyd, p).map(nazva).join('');
const ploshcha = (g: string[]) => tploshchyna(imiaHrani(g));
const knopka = (g: string[]) => imiaHrani(g).map(nazva).join('');
const RODOVYI = { tetraedr: 'тетраедра', piramida: 'піраміди', pryzma: 'призми', kub: 'куба', paralelepiped: 'паралелепіпеда' } as const;
const TILO = ['tetraedr', 'piramida', 'pryzma', 'kub', 'paralelepiped'] as const;
const BUKVY = ['M', 'N', 'K', 'L', 'P', 'Q'];
const korobka = (vyd: VydTila) => vyd === 'kub' || vyd === 'paralelepiped';
/** Точка на ребрі тіла з координатами вершин `T`. */
const de = (T: Record<string, V3>, [a, b, t]: NaRebri) => mizh(T[a], T[b], t);
const hranDvokh = (vyd: VydTila, p: NaRebri, q: NaRebri) => {
  const T = TILA[vyd].vershyny;
  return spilnaHran(vyd, de(T, p), de(T, q));
};

/** Чи видно багатокутник на малюнку: коли дивимося на площину майже «з ребра», переріз злипається в лінію. */
function vydno(p: V3[], mezha = 0.08) {
  const q = p.map(proektsiia);
  const dali = (i: number) => q[(i + 1) % q.length];
  const ploshchaMal = Math.abs(q.reduce((s, [x, y], i) => s + x * dali(i)[1] - dali(i)[0] * y, 0)) / 2;
  const naidovsha = Math.max(...q.flatMap((a, i) => q.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));
  return ploshchaMal > mezha * naidovsha ** 2;
}

const CHASTKY = [1 / 2, 1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4];
/** Вершини перерізу площиною через три точки на ребрах; null — якщо площина проходить через вершину тіла чи впритул до неї, або якщо переріз на малюнку злипається. */
function vershynyPererizu(vyd: VydTila, try_: [NaRebri, NaRebri, NaRebri]): NaRebri[] | null {
  const T = TILA[vyd].vershyny;
  const p = try_.map((x) => de(T, x)) as [V3, V3, V3];
  if (spilnaHran(vyd, ...p)) return null;
  const dovzh = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const v = pererizTila(vyd, p).map(({ t, rebro: [a, b] }): NaRebri => [a, b, a === b ? 0 : dovzh(t, T[a]) / dovzh(T[b], T[a])]);
  return v.every((x) => x[2] > 0.12 && x[2] < 0.88) && vydno(v.map((x) => de(T, x))) ? v : null;
}
/** Випадкові три точки на різних ребрах, площина через які дає переріз зі `storin` сторін. */
function tryTochky(r: Vypadok, vyd: VydTila, storin: number, chastky = CHASTKY) {
  for (;;) {
    const try_ = r
      .peremishaty(rebraPoPoriadku(vyd))
      .slice(0, 3)
      .map((e): NaRebri => [...e, r.vybir(chastky)]) as [NaRebri, NaRebri, NaRebri];
    const v = vershynyPererizu(vyd, try_);
    if (v?.length === storin) return { try_, v };
  }
}
const naibilshe = (vyd: VydTila) => TILA[vyd].hrani.length;
/** Грані, у яких лежать сторони перерізу з вершинами `v` (по колу). */
const hraniPererizu = (vyd: VydTila, v: NaRebri[]) => v.map((x, i) => hranDvokh(vyd, x, v[(i + 1) % v.length])!);

/** «Точка M — середина ребра AB» або «Точка M лежить на ребрі AB, AM : MB = 1 : 2». */
function opysTochky(vyd: VydTila, n: string, [a, b, t]: NaRebri) {
  const rebro = `$${imia(vyd, [a, b])}$`;
  if (Math.abs(t - 0.5) < 1e-9) return `Точка $${n}$ — середина ребра ${rebro}.`;
  const [p, q] = ([[1, 2], [2, 1], [1, 3], [3, 1]] as [number, number][]).find(([x, y]) => Math.abs(x / (x + y) - t) < 1e-9)!;
  return `Точка $${n}$ лежить на ребрі ${rebro}, $${tploshchyna([a, n])} : ${tploshchyna([n, b])} = ${p} : ${q}$.`;
}

// ——— Рівень 1: сторони перерізу ———

function hranVidrizka(r: Vypadok): TrenZavdannia {
  const NI = 'у жодній, він усередині тіла';
  const ie = r.shans(0.65);
  for (;;) {
    const vyd = r.vybir(TILO);
    const [e, f] = r.peremishaty(rebraPoPoriadku(vyd)).slice(0, 2);
    const [m, n]: NaRebri[] = [[...e, r.vybir([0.35, 0.5, 0.65])], [...f, r.vybir([0.35, 0.5, 0.65])]];
    const g = hranDvokh(vyd, m, n);
    if (Boolean(g) !== ie) continue;
    const inshi = r.peremishaty(TILA[vyd].hrani.filter((x) => x !== g)).slice(0, g ? 2 : 3);
    const spilna = e.find((v) => f.includes(v));
    return {
      pytannia: `${TILA[vyd].umova}. Точка $M$ лежить на ребрі $${imia(vyd, e)}$, точка $N$ — на ребрі $${imia(vyd, f)}$. У якій грані лежить відрізок $MN$?`,
      malunok: mnohohrannyk({ vyd, tochky: { M: m, N: n } }),
      vidpovid: g ? knopka(g) : NI,
      varianty: [...r.peremishaty(g ? [g, ...inshi] : inshi).map(knopka), NI],
      pidkazka: 'Випиши грані, у яких лежить перше ребро, і грані, у яких лежить друге. Чи є спільна?',
      rozviazok: g
        ? `Ребра $${imia(vyd, e)}$ і $${imia(vyd, f)}$ лежать у грані $${ploshcha(g)}$, тож і відрізок $MN$ лежить у ній. Якщо площина перерізу проходить через $M$ і $N$, то $MN$ — його сторона.`
        : `Ребра $${imia(vyd, e)}$ і $${imia(vyd, f)}$ ${spilna ? `мають спільну вершину $${tploshchyna([spilna])}$, але спільної грані не мають` : 'не мають спільної грані'}. Відрізок $MN$ проходить усередині тіла, тож стороною перерізу не буде.`,
    };
  }
}

function yakaStorona(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['piramida', 'pryzma', 'kub', 'paralelepiped'] as const);
    const { try_ } = tryTochky(r, vyd, r.chyslo(4, naibilshe(vyd)));
    const pary = ([[0, 1], [1, 2], [0, 2]] as const).map(([i, j]) => ({ n: `${BUKVY[i]}${BUKVY[j]}`, g: hranDvokh(vyd, try_[i], try_[j]) }));
    const dobri = pary.filter((x) => x.g);
    if (dobri.length !== 1) continue;
    const [{ n, g }] = dobri;
    return {
      pytannia: `${TILA[vyd].umova}. Точки $M$, $N$ і $K$ лежать на ребрах $${imia(vyd, try_[0].slice(0, 2) as Pr)}$, $${imia(vyd, try_[1].slice(0, 2) as Pr)}$ і $${imia(vyd, try_[2].slice(0, 2) as Pr)}$. Який із відрізків буде стороною перерізу площиною $MNK$?`,
      malunok: mnohohrannyk({ vyd, tochky: Object.fromEntries(try_.map((x, i) => [BUKVY[i], x])) }),
      vidpovid: n,
      varianty: pary.map((x) => x.n),
      pidkazka: 'Сторона перерізу лежить в одній грані. Для кожного відрізка спробуй назвати грань, у якій лежать обидва його кінці.',
      rozviazok: `Точки $${n[0]}$ і $${n[1]}$ лежать у грані $${ploshcha(g!)}$, тож $${n}$ — сторона перерізу. Кінці двох інших відрізків спільної грані не мають, тому ці відрізки проходять усередині тіла.`,
    };
  }
}

function porakhuiStorony(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(TILO);
  const n = r.chyslo(3, naibilshe(vyd));
  const { try_, v } = tryTochky(r, vyd, n);
  const hrani = hraniPererizu(vyd, v);
  return {
    pytannia: `Площина перетинає ${{ tetraedr: 'тетраедр $DABC$', piramida: 'піраміду $SABCD$', pryzma: 'трикутну призму $ABCA_1B_1C_1$', kub: 'куб $ABCDA_1B_1C_1D_1$', paralelepiped: 'паралелепіпед $ABCDA_1B_1C_1D_1$' }[vyd]}. Скільки граней вона зачепила?`,
    malunok: mnohohrannyk({ vyd, pereriz: { cherez: try_ as [Mistse, Mistse, Mistse] } }),
    vidpovid: n,
    pidkazka: 'Кожна сторона перерізу лежить в окремій грані. Не забудь про сторони, проведені пунктиром.',
    rozviazok: `У перерізу $${n}$ ${n === 3 || n === 4 ? 'сторони' : 'сторін'}, і кожна лежить в окремій грані: ${hrani.map((g) => `$${ploshcha(g)}$`).join(', ')}. Отже, площина зачепила $${n}$ ${n === 3 || n === 4 ? 'грані' : 'граней'}.`,
  };
}

// [тіло, фігура, чи може бути перерізом, пояснення]
const BUVAIE: [string, string, boolean, string][] = [
  ['куба', 'рівностороннім трикутником', true, 'Наприклад, площина $AB_1D_1$: сторони перерізу — діагоналі трьох рівних граней.'],
  ['куба', 'прямокутним трикутником', false, 'Площина відтинає на трьох ребрах однієї вершини відрізки $x$, $y$, $z$, і квадрати сторін трикутника дорівнюють $x^2 + y^2$, $y^2 + z^2$, $z^2 + x^2$. Сума двох із них завжди більша за третій, тож усі кути гострі.'],
  ['куба', 'трапецією', true, 'Наприклад, площина через $A_1$, $C_1$ і середину ребра $AB$.'],
  ['куба', 'правильним шестикутником', true, 'Наприклад, площина через середини ребер $AB$, $BC$ і $CC_1$: вона зачіпає всі шість граней.'],
  ['куба', 'семикутником', false, 'Кожна сторона лежить в окремій грані, а граней у куба лише $6$.'],
  ['куба', "п'ятикутником", true, "Наприклад, площина через середини ребер $AB$, $BC$ і $DD_1$ зачіпає п'ять граней."],
  ['куба', "правильним п'ятикутником", false, "Серед п'яти граней куба є дві пари паралельних, тож у перерізу дві пари паралельних сторін. У правильного п'ятикутника паралельних сторін немає."],
  ['куба', 'прямокутником, який не є квадратом', true, 'Наприклад, переріз $ACC_1A_1$: діагональ грані довша за ребро.'],
  ['куба', 'ромбом, який не є квадратом', true, 'Наприклад, площина через $A$, $C_1$ і середину ребра $BB_1$.'],
  ['куба', 'чотирикутником без паралельних сторін', false, 'Якщо площина перетинає чотири грані куба, серед них є дві протилежні. Сторони перерізу в них паралельні.'],
  ['тетраедра', "п'ятикутником", false, 'У тетраедра лише $4$ грані, тож сторін у перерізу не більше ніж $4$.'],
  ['тетраедра', 'чотирикутником', true, 'Так буде, якщо площина зачепить усі чотири грані.'],
  ['тетраедра', 'паралелограмом', true, 'Проведи площину паралельно двом мимобіжним ребрам, наприклад $AC$ і $BD$.'],
  ['чотирикутної піраміди', "п'ятикутником", true, "Граней у неї $5$, і площина може зачепити їх усі."],
  ['чотирикутної піраміди', 'шестикутником', false, 'Граней у неї лише $5$, тож сторін у перерізу не більше ніж $5$.'],
  ['трикутної призми', "п'ятикутником", true, 'Граней у неї $5$, і площина може зачепити їх усі.'],
  ['трикутної призми', 'шестикутником', false, 'Граней у неї лише $5$, тож сторін у перерізу не більше ніж $5$.'],
  ['прямокутного паралелепіпеда', 'шестикутником', true, 'Граней у нього $6$, і площина може зачепити їх усі.'],
  ['прямокутного паралелепіпеда', 'восьмикутником', false, 'Граней у нього лише $6$, тож сторін у перерізу не більше ніж $6$.'],
];
// [тіло, скільки граней, як порахувати]
const NAIBILSHE: [string, number, string][] = [
  ['тетраедра', 4, 'У тетраедра $4$ грані.'],
  ['чотирикутної піраміди', 5, 'Граней $4 + 1 = 5$: чотири бічні й основа.'],
  ['трикутної призми', 5, 'Граней $3 + 2 = 5$: три бічні й дві основи.'],
  ['прямокутного паралелепіпеда', 6, 'Граней $6$.'],
  ["п'ятикутної піраміди", 6, "Граней $5 + 1 = 6$: п'ять бічних і основа."],
  ['шестикутної піраміди', 7, 'Граней $6 + 1 = 7$: шість бічних і основа.'],
  ["п'ятикутної призми", 7, "Граней $5 + 2 = 7$: п'ять бічних і дві основи."],
  ['шестикутної призми', 8, 'Граней $6 + 2 = 8$: шість бічних і дві основи.'],
];

function shchoBuvaie(r: Vypadok): TrenZavdannia {
  if (r.shans(0.3)) {
    const [tilo, n, poiasn] = r.vybir(NAIBILSHE);
    return {
      pytannia: `Яку найбільшу кількість сторін може мати переріз ${tilo}?`,
      vidpovid: n,
      pidkazka: 'Кожна сторона перерізу лежить в окремій грані. Скільки граней у цього тіла?',
      rozviazok: `${poiasn} Площина може зачепити їх усі, а в кожній грані лише одна сторона перерізу. Отже, найбільше $${n}$.`,
    };
  }
  const treba = r.shans();
  const [tilo, fihura, tak, poiasn] = r.vybir(BUVAIE.filter((x) => x[2] === treba));
  return {
    pytannia: `Чи може переріз ${tilo} бути ${fihura}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Скільки граней у тіла? Чи є серед них паралельні? Спробуй уявити ніж, який розрізає кубик сиру.',
    rozviazok: `${tak ? 'Так.' : 'Ні.'} ${poiasn}`,
  };
}

// ——— Рівень 2: будуємо переріз ———

const POMYLKY = {
  ni: 'помилки немає',
  hran: 'одна сторона не лежить у грані',
  par: 'сторони в паралельних гранях не паралельні',
} as const;
type Pomylka = keyof typeof POMYLKY;

/** Кут між прямими на малюнку, градуси: щоб непаралельність було видно. */
const kutNaMaliunku = (a: V3, b: V3, c: V3, d: V3) => {
  const napriam = (p: V3, q: V3) => {
    const [[x1, y1], [x2, y2]] = [proektsiia(p), proektsiia(q)];
    return Math.atan2(y2 - y1, x2 - x1);
  };
  const k = (Math.abs(napriam(a, b) - napriam(c, d)) * 180) / Math.PI;
  return Math.min(k % 180, 180 - (k % 180));
};
/** Пари сторін контуру, що лежать у паралельних гранях. */
function paralelniStorony(vyd: VydTila, v: NaRebri[]) {
  const T = TILA[vyd].vershyny;
  const n = v.length;
  const storony = v.map((x, i) => ({ i, j: (i + 1) % n, g: spilnaHran(vyd, de(T, x), de(T, v[(i + 1) % n]))! }));
  return storony.flatMap((s, i) =>
    storony.slice(i + 1).filter((q) => rozmishchenniaPloshchyn(s.g.map((x) => T[x]), q.g.map((x) => T[x])) === 'паралельні').map((q) => [s, q] as const),
  );
}

function chyPravylno(r: Vypadok): TrenZavdannia {
  const pomylka: Pomylka = r.vybir(['ni', 'hran', 'par']);
  for (;;) {
    const vyd = pomylka === 'par' ? r.vybir(['kub', 'paralelepiped'] as const) : r.vybir(TILO);
    const T = TILA[vyd].vershyny;
    const naib = Math.min(5, naibilshe(vyd));
    let { v } = tryTochky(r, vyd, pomylka === 'ni' ? r.chyslo(vyd === 'tetraedr' ? 3 : 4, naib) : pomylka === 'hran' ? r.chyslo(4, naib) : 4, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]);
    let rozviazok = '';
    const x = r.chyslo(0, v.length - 1);
    if (pomylka === 'hran') v = v.filter((_, i) => i !== x);
    if (pomylka === 'par') {
      // Пересуваємо одну вершину вздовж її ребра: усі сторони лишаються в гранях, а паралельність зникає.
      const [a, b, t] = v[x];
      const nove = r.vybir([0.12, 0.25, 0.5, 0.75, 0.88]);
      if (Math.abs(nove - t) < 0.35) continue;
      v = v.map((y, i) => (i === x ? [a, b, nove] : y));
    }
    if (!vydno(v.map((y) => de(T, y)))) continue;
    const imena = v.map((_, i) => BUKVY[i]);
    const storona = (i: number) => `${imena[i]}${imena[(i + 1) % v.length]}`;
    if (pomylka === 'hran') {
      const i = v.findIndex((y, j) => !hranDvokh(vyd, y, v[(j + 1) % v.length]));
      rozviazok = `Точки $${imena[i]}$ і $${imena[(i + 1) % v.length]}$ лежать на ребрах $${imia(vyd, v[i].slice(0, 2) as Pr)}$ і $${imia(vyd, v[(i + 1) % v.length].slice(0, 2) as Pr)}$, а спільної грані ці ребра не мають. Відрізок $${storona(i)}$ проходить усередині тіла, тож стороною перерізу бути не може.`;
    } else {
      const pary = paralelniStorony(vyd, v);
      const P = v.map((y) => de(T, y));
      if (pomylka === 'par') {
        const para = pary.find(([s, q]) => kutNaMaliunku(P[s.i], P[s.j], P[q.i], P[q.j]) > 14);
        if (!para) continue;
        const [s, q] = para;
        rozviazok = `Кожна сторона лежить у грані. Але грані $${ploshcha(s.g)}$ і $${ploshcha(q.g)}$ паралельні, тож сторони $${storona(s.i)}$ і $${storona(q.i)}$ у них мають бути паралельні. На малюнку це не так.`;
      } else {
        rozviazok = `Кожна сторона лежить у своїй грані: ${v.map((_, i) => `$${storona(i)}$ — у $${ploshcha(hranDvokh(vyd, v[i], v[(i + 1) % v.length])!)}$`).join(', ')}.${pary.length ? ` Сторони в паралельних гранях паралельні: ${pary.map(([s, q]) => `$${storona(s.i)} \\parallel ${[...storona(q.i)].reverse().join('')}$`).join(', ')}.` : ''} Помилки немає.`;
      }
    }
    return {
      pytannia: `Учні побудували переріз ${RODOVYI[vyd]} площиною $MNK$ (дивись малюнок). Чи є в побудові помилка?`,
      malunok: mnohohrannyk({
        vyd,
        tochky: Object.fromEntries(v.map((y, i) => [imena[i], y])),
        ploshchyny: [{ tochky: imena, k: 4 }],
        linii: imena.map((n, i) => ({ vid: [n, imena[(i + 1) % imena.length]] as Pr, k: 4 })),
      }),
      vidpovid: POMYLKY[pomylka],
      varianty: Object.values(POMYLKY),
      pidkazka: korobka(vyd) || vyd === 'pryzma' ? 'Для кожної сторони назви грань, у якій лежать обидва її кінці. Потім порівняй сторони в паралельних гранях.' : 'Для кожної сторони назви грань, у якій лежать обидва її кінці.',
      rozviazok,
    };
  }
}

function skilkyStorin(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['tetraedr', 'piramida', 'pryzma', 'kub', 'kub', 'paralelepiped'] as const);
  const n = r.chyslo(vyd === 'tetraedr' ? 3 : 4, naibilshe(vyd));
  const { try_, v } = tryTochky(r, vyd, n, r.shans(0.6) ? [1 / 2] : CHASTKY);
  const vidomi = try_.map((x) => [x[0], x[1]].sort().join());
  const inshi = v.filter((x) => !vidomi.includes([x[0], x[1]].sort().join())).map((x) => `$${imia(vyd, [x[0], x[1]])}$`);
  const usiSeredyny = try_.every((x) => x[2] === 1 / 2);
  const umova = usiSeredyny
    ? `Точки $M$, $N$ і $K$ — середини ребер $${imia(vyd, [try_[0][0], try_[0][1]])}$, $${imia(vyd, [try_[1][0], try_[1][1]])}$ і $${imia(vyd, [try_[2][0], try_[2][1]])}$.`
    : try_.map((x, i) => opysTochky(vyd, BUKVY[i], x)).join(' ');
  return {
    pytannia: `${TILA[vyd].umova}. ${umova} Скільки сторін має переріз площиною $MNK$?`,
    malunok: mnohohrannyk({ vyd, tochky: Object.fromEntries(try_.map((x, i) => [BUKVY[i], x])) }),
    vidpovid: n,
    pidkazka: 'Сполучи точки, що лежать в одній грані. Далі шукай паралельні грані або продовжуй сторону до перетину з прямою, на якій лежить ребро.',
    rozviazok: `${inshi.length ? `Крім даних точок, площина перетинає ще ${inshi.length === 1 ? 'ребро' : 'ребра'} ${inshi.length > 1 ? `${inshi.slice(0, -1).join(', ')} і ${inshi[inshi.length - 1]}` : inshi[0]}. ` : 'Кожні дві з цих точок лежать в одній грані, інших ребер площина не перетинає. '}У перерізу $${n}$ ${n < 5 ? 'вершини' : 'вершин'}, тож і сторін $${n}$. Вони лежать у гранях ${hraniPererizu(vyd, v).map((g) => `$${ploshcha(g)}$`).join(', ')}.`,
  };
}

type Fihura = 'рівносторонній трикутник' | 'рівнобедрений трикутник' | 'квадрат' | 'прямокутник' | 'ромб' | 'трапеція' | "п'ятикутник" | 'правильний шестикутник';
// [умова, точки на ребрах, через які три точки проходить площина, фігура, пояснення]
const FIHURY: [string, Record<string, NaRebri>, [string, string, string], Fihura, string][] = [
  ['Площина проходить через вершини $A$, $B_1$ і $D_1$', {}, ['A', 'B1', 'D1'], 'рівносторонній трикутник', 'Сторони перерізу — діагоналі трьох рівних граней, тож усі вони рівні.'],
  ['Точки $M$, $N$ і $K$ — середини ребер $AB$, $BC$ і $BB_1$', { M: ['A', 'B', 0.5], N: ['B', 'C', 0.5], K: ['B', 'B1', 0.5] }, ['M', 'N', 'K'], 'рівносторонній трикутник', 'Кожна сторона вдвічі коротша за діагональ грані, тож усі сторони рівні.'],
  ['Точка $K$ — середина ребра $CC_1$, площина проходить через $B$, $D$ і $K$', { K: ['C', 'C1', 0.5] }, ['B', 'D', 'K'], 'рівнобедрений трикутник', '$BK = DK$, бо трикутники $BCK$ і $DCK$ рівні. А $BD$ — діагональ грані, і вона довша за $BK$.'],
  ['Площина проходить через вершини $A$, $C$ і $C_1$', {}, ['A', 'C', 'C1'], 'прямокутник', 'Переріз $ACC_1A_1$ має прямі кути, але $AC$ — діагональ грані, а $AA_1$ — ребро. Вони не рівні, тож це не квадрат.'],
  ['Площина проходить через вершини $A$, $B$ і $C_1$', {}, ['A', 'B', 'C1'], 'прямокутник', 'Переріз $ABC_1D_1$ має прямі кути, але $BC_1$ — діагональ грані, а $AB$ — ребро. Це не квадрат.'],
  ['Точка $M$ — середина ребра $BB_1$, площина проходить через $A$, $D$ і $M$', { M: ['B', 'B1', 0.5] }, ['A', 'D', 'M'], 'прямокутник', 'Через $M$ проводимо $MN \\parallel AD$. Ребро $AD$ перпендикулярне до $AM$, а $AM$ довша за ребро. Це прямокутник, але не квадрат.'],
  ['Точки $M$, $N$ і $K$ — середини ребер $AA_1$, $BB_1$ і $CC_1$', { M: ['A', 'A1', 0.5], N: ['B', 'B1', 0.5], K: ['C', 'C1', 0.5] }, ['M', 'N', 'K'], 'квадрат', 'Площина $MNK$ паралельна грані $ABCD$, і переріз дорівнює цій грані.'],
  ['Точка $M$ — середина ребра $AB$, площина проходить через $A_1$, $C_1$ і $M$', { M: ['A', 'B', 0.5] }, ['A1', 'C1', 'M'], 'трапеція', 'У нижній грані сторона $MN \\parallel A_1C_1$, але вона вдвічі коротша: $N$ — середина $BC$.'],
  ['Точки $M$ і $N$ — середини ребер $A_1B_1$ і $B_1C_1$, площина проходить через $A$, $M$ і $N$', { M: ['A1', 'B1', 0.5], N: ['B1', 'C1', 0.5] }, ['A', 'M', 'N'], 'трапеція', 'У нижній грані сторона проходить через $A$ паралельно $MN$ — це $AC$. Вона вдвічі довша за $MN$.'],
  ['Точка $M$ — середина ребра $BB_1$, площина проходить через $A$, $C_1$ і $M$', { M: ['B', 'B1', 0.5] }, ['A', 'C1', 'M'], 'ромб', 'Четверта вершина — середина ребра $DD_1$. Усі сторони рівні, а діагоналі різні: діагональ куба довша за діагональ грані. Тож це ромб, але не квадрат.'],
  ['Точки $M$, $N$ і $K$ — середини ребер $AB$, $BC$ і $CC_1$', { M: ['A', 'B', 0.5], N: ['B', 'C', 0.5], K: ['C', 'C1', 0.5] }, ['M', 'N', 'K'], 'правильний шестикутник', 'Площина проходить ще через середини ребер $C_1D_1$, $A_1D_1$ і $AA_1$. Кожна сторона вдвічі коротша за діагональ грані.'],
  ['Точки $M$ і $N$ — середини ребер $AB$ і $AD$, площина проходить через $M$, $N$ і $C_1$', { M: ['A', 'B', 0.5], N: ['A', 'D', 0.5] }, ['M', 'N', 'C1'], "п'ятикутник", "Пряма $MN$ перетинає прямі $BC$ і $CD$ у двох точках сліду. З них прямі до $C_1$ перетинають ребра $BB_1$ і $DD_1$. Разом п'ять вершин."],
  ['Точки $M$ і $N$ — середини ребер $AB$ і $BC$, площина проходить через $M$, $N$ і $D_1$', { M: ['A', 'B', 0.5], N: ['B', 'C', 0.5] }, ['M', 'N', 'D1'], "п'ятикутник", "Пряма $MN$ перетинає прямі $AD$ і $CD$ у двох точках сліду. З них прямі до $D_1$ перетинають ребра $AA_1$ і $CC_1$. Разом п'ять вершин."],
];
/** Фігури, які теж правильні для цієї відповіді: у кнопки їх не беремо. */
const TEZH: Partial<Record<Fihura, Fihura[]>> = { квадрат: ['прямокутник', 'ромб'], 'рівносторонній трикутник': ['рівнобедрений трикутник'] };

function yakaFihura(r: Vypadok): TrenZavdannia {
  const [umova, tochky, cherez, fihura, poiasn] = r.vybir(FIHURY);
  const inshi = [...new Set(FIHURY.map((x) => x[3]))].filter((x) => x !== fihura && !TEZH[fihura]?.includes(x));
  return {
    pytannia: `$ABCDA_1B_1C_1D_1$ — куб. ${umova}. Яка фігура вийде в перерізі${cherez.join() === 'M,N,K' ? ' площиною $MNK$' : ''}?`,
    malunok: mnohohrannyk({ vyd: 'kub', tochky, vydileni: cherez.filter((v) => !tochky[v]) }),
    vidpovid: fihura,
    varianty: r.peremishaty([fihura, ...r.peremishaty(inshi).slice(0, 3)]),
    pidkazka: 'Побудуй переріз: сполучи точки однієї грані, а в паралельних гранях проведи паралельні сторони. Тоді порівняй довжини сторін.',
    rozviazok: `${poiasn} Відповідь: ${fihura}.`,
  };
}

/** Прямі, на яких лежать ребра грані. */
const rebraHrani = (g: string[]): Pr[] => g.map((v, i) => [v, g[(i + 1) % g.length]]);

/** Чи лежить точка p у площині грані g. */
const naHrani = (vyd: VydTila, g: string[], p: V3) => uPloshchyni(p, g.map((x) => TILA[vyd].vershyny[x]));

function nastupnaStorona(r: Vypadok): TrenZavdannia {
  const paralelno = r.shans(0.45);
  for (;;) {
    const vyd = paralelno ? r.vybir(['kub', 'paralelepiped', 'pryzma'] as const) : r.vybir(TILO);
    const { try_, v } = tryTochky(r, vyd, r.chyslo(4, naibilshe(vyd)), [0.25, 0.4, 0.5, 0.6, 0.75]);
    const T = TILA[vyd].vershyny;
    const [M, N, K] = try_.map((x) => de(T, x));
    const g = spilnaHran(vyd, M, N);
    // Грань, у якій відома лише точка K.
    const h = TILA[vyd].hrani.find((x) => x !== g && try_[2].slice(0, 2).every((y) => x.includes(y as string)) && !naHrani(vyd, x, M) && !naHrani(vyd, x, N));
    if (!g || !h || naHrani(vyd, g, K)) continue;
    // У грані h справді є сторона перерізу.
    if (!v.some((x, i) => naHrani(vyd, h, de(T, x)) && naHrani(vyd, h, de(T, v[(i + 1) % v.length])))) continue;
    const parHrani = rozmishchenniaPloshchyn(g.map((x) => T[x]), h.map((x) => T[x])) === 'паралельні';
    if (parHrani !== paralelno) continue;
    const spilne = rebraHrani(g).find((e) => e.every((x) => h.includes(x)));
    if (!paralelno && (!spilne || rozmishchennia(M, N, T[spilne[0]], T[spilne[1]]) !== 'перетинаються')) continue;
    // Для паралельних граней хибна «точка перетину» — з ребром другої грані (ці прямі не перетинаються).
    const e = spilne ?? r.vybir(rebraHrani(h).filter((x) => rozmishchennia(M, N, T[x[0]], T[x[1]]) === 'мимобіжні'));
    if (!e) continue;
    const vershyna = r.vybir(h.filter((x) => !try_[2].slice(0, 2).includes(x)));
    const PAR = 'через K паралельно MN';
    const SLID = `через K і точку перетину прямих MN та ${imiaKnopka(vyd, e)}`;
    const rebraTxt = try_.map((x) => `$${imia(vyd, [x[0], x[1]])}$`);
    return {
      pytannia: `${TILA[vyd].umova}. Точки $M$, $N$ і $K$ лежать на ребрах ${rebraTxt[0]}, ${rebraTxt[1]} і ${rebraTxt[2]}. $MN$ — сторона перерізу в грані $${ploshcha(g)}$. Як провести сторону в грані $${ploshcha(h)}$?`,
      malunok: mnohohrannyk({ vyd, tochky: { M: try_[0], N: try_[1], K: try_[2] }, linii: [{ vid: ['M', 'N'], k: 4 }], ploshchyny: [{ tochky: imiaHrani(h), k: 3 }] }),
      vidpovid: paralelno ? PAR : SLID,
      varianty: r.peremishaty([PAR, SLID, `через K і вершину ${nazva(vershyna)}`, 'через K і точку M']),
      pidkazka: `Чи паралельні грані $${ploshcha(g)}$ і $${ploshcha(h)}$? Якщо так, паралельними будуть і сторони. Якщо ні, шукай точку, спільну для прямої $MN$ і площини $${ploshcha(h)}$.`,
      rozviazok: paralelno
        ? `Грані $${ploshcha(g)}$ і $${ploshcha(h)}$ паралельні. Площина перетинає їх по паралельних прямих, тож через $K$ проводимо пряму, паралельну $MN$.`
        : `Прямі $MN$ і $${imia(vyd, e)}$ лежать у площині $${ploshcha(g)}$ і не паралельні. Точка їх перетину належить і площині перерізу, і площині $${ploshcha(h)}$. Точка $K$ — друга спільна точка. Через них і проходить шукана пряма, слід.`,
    };
  }
}

function slid(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['piramida', 'piramida', 'kub', 'paralelepiped', 'pryzma', 'tetraedr'] as const);
  const osnova = vyd === 'pryzma' || vyd === 'tetraedr' ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
  const [a, b] = r.peremishaty(osnova).slice(0, 2);
  const bichne = (x: string): Pr => (vyd === 'piramida' ? ['S', x] : vyd === 'tetraedr' ? ['D', x] : [`${x}1`, x]);
  const [t1, t2] = r.vybir([[0.3, 0.6], [0.6, 0.3], [0.35, 0.7], [0.7, 0.35], [0.25, 0.65], [0.65, 0.25]] as const);
  const usi = osnova.flatMap((x, i) => osnova.slice(i + 1).map((y): Pr => [x, y]));
  const ta = (e: Pr) => e.includes(a) && e.includes(b);
  const inshi = r.peremishaty(usi.filter((e) => !ta(e))).slice(0, 3);
  const ploshchynaMN = vyd === 'piramida' ? ['S', a, b] : vyd === 'tetraedr' ? ['D', a, b] : [a, b, `${b}1`, `${a}1`];
  const nazvaPl = vyd === 'piramida' || vyd === 'tetraedr' ? tploshchyna([ploshchynaMN[0], ...poPoriadku(vyd, [a, b])]) : ploshcha(ploshchynaMN);
  return {
    pytannia: `${TILA[vyd].umova}. Точки $M$ і $N$ лежать на ребрах $${imia(vyd, bichne(a))}$ і $${imia(vyd, bichne(b))}$. Щоб знайти слід площини перерізу на площині $ABC$, пряму $MN$ продовжують до перетину з однією з прямих. З якою?`,
    malunok: mnohohrannyk({ vyd, tochky: { M: [...bichne(a), t1], N: [...bichne(b), t2] }, linii: [{ vid: ['M', 'N'], k: 4 }], ploshchyny: [{ tochky: osnova, k: 3 }] }),
    vidpovid: imiaKnopka(vyd, [a, b]),
    varianty: r.peremishaty([[a, b], ...inshi]).map((e) => imiaKnopka(vyd, e)),
    pidkazka: 'Перетинатися можуть лише прямі однієї площини. Яка пряма площини $ABC$ лежить в одній площині з $MN$?',
    rozviazok: `Прямі $MN$ і $${imia(vyd, [a, b])}$ лежать в одній площині $${nazvaPl}$ і не паралельні, тож перетинаються. Точка перетину належить і площині перерізу, і площині $ABC$. З рештою названих прямих $MN$ мимобіжна.`,
  };
}

// ——— Рівень 3: довжини, периметри, площі ———

const RIZNI: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]];

function paralelohram(r: Vypadok): TrenZavdannia {
  const [x, y, z, w] = r.peremishaty(['A', 'B', 'C', 'D']);
  const [p, q] = r.vybir(RIZNI);
  const s = p + q;
  const i = r.chyslo(2, s > 4 ? 4 : 6);
  const j = r.krim(2, s > 4 ? 4 : 6, [i]);
  const [xz, yw, mn, mk] = [i * s, j * s, i * q, j * p];
  const e = (...v: string[]) => imia('tetraedr', v);
  const t = p / s;
  // M на XY, N на YZ, L на ZW, K на XW: MN ∥ XZ, MK ∥ YW.
  const tochky: Record<string, Mistse> = { M: [x, y, t], N: [z, y, t], L: [z, w, t], K: [x, w, t] };
  const vidn = p === q ? `Точка $M$ — середина ребра $${e(x, y)}$.` : `Точка $M$ лежить на ребрі $${e(x, y)}$, $${x}M : M${y} = ${p} : ${q}$.`;
  const g = nsd(p, s);
  const hran = (...v: string[]) => ploshcha(v);
  const shcho = r.vybir(['P', 'P', 'MN', 'zP'] as const);
  const pochatok = `$DABC$ — тетраедр. ${vidn} Площина проходить через $M$ паралельно ребрам $${e(x, z)}$ і $${e(y, w)}$.`;
  // Площина, паралельна AB і CD, видна майже «з ребра», тож тетраедр для неї трохи повертаємо.
  const kut = ['AB', 'CD'].includes(e(x, z)) ? 20 : 0;
  const malunok = mnohohrannyk({ vyd: 'tetraedr', kut, tochky, pereriz: { cherez: ['M', 'N', 'K'] }, linii: [{ vid: [x, z], k: 1 }, { vid: [y, w], k: 1 }] });
  const chomuMN = `Площина паралельна $${e(x, z)}$, тож перетинає грань $${hran(x, y, z)}$ по $MN \\parallel ${e(x, z)}$.`;
  const obchMN = `$MN : ${e(x, z)} = M${y} : ${e(x, y)} = ${q / g} : ${s / g}$, тож $MN = ${naDrib(xz, q / g, s / g)} = ${mn}$ см.`;
  const obchMK = `Так само $MK \\parallel ${e(y, w)}$ і $MK : ${e(y, w)} = ${x}M : ${e(x, y)} = ${p / g} : ${s / g}$, тож $MK = ${naDrib(yw, p / g, s / g)} = ${mk}$ см.`;
  if (shcho === 'MN') {
    return {
      pytannia: `${pochatok} Вона перетинає ребро $${e(y, z)}$ у точці $N$. Знайди $MN$, якщо $${e(x, z)} = ${xz}$ см.`,
      malunok,
      vidpovid: mn,
      odynytsi: 'см',
      pidkazka: `Чому $MN \\parallel ${e(x, z)}$? Трикутники $M${y}N$ і $${x}${y}${z}$ подібні.`,
      rozviazok: `${chomuMN} ${obchMN}`,
    };
  }
  const P = 2 * (mn + mk);
  if (shcho === 'zP') {
    return {
      pytannia: `${pochatok} Периметр перерізу $${P}$ см, $${e(x, z)} = ${xz}$ см. Знайди сторону перерізу, паралельну ребру $${e(y, w)}$.`,
      malunok,
      vidpovid: mk,
      odynytsi: 'см',
      pidkazka: 'Переріз — паралелограм. Одну його сторону знайди з подібних трикутників, другу — з периметра.',
      rozviazok: `${chomuMN} ${obchMN} Переріз — паралелограм, його півпериметр $${P} : 2 = ${mn + mk}$ см. Друга сторона $${mn + mk} - ${mn} = ${mk}$ см.`,
    };
  }
  return {
    pytannia: `${pochatok} Знайди периметр перерізу, якщо $${e(x, z)} = ${xz}$ см, $${e(y, w)} = ${yw}$ см.`,
    malunok,
    vidpovid: P,
    odynytsi: 'см',
    pidkazka: `Сторони перерізу паралельні ребрам $${e(x, z)}$ і $${e(y, w)}$. Знайди дві сусідні сторони з подібних трикутників.`,
    rozviazok: `${chomuMN} ${obchMN} ${obchMK} Протилежні сторони перерізу теж паралельні цим ребрам, тож він — паралелограм. Периметр $2 \\cdot (${mn} + ${mk}) = ${P}$ см.`,
  };
}

const TRIIKY: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [12, 5, 13], [5, 12, 13], [12, 9, 15], [9, 12, 15], [8, 15, 17], [15, 8, 17]];

function priamokutnyk(r: Vypadok): TrenZavdannia {
  const [ab, bm, am] = r.vybir(TRIIKY);
  const ad = r.krim(3, 14, [ab, bm, am]);
  const vys = bm + r.chyslo(1, 4);
  const livoruch = r.shans() && vydno([[0, 0, 0], [ab, 0, bm], [ab, ad, bm], [0, ad, 0]], 0.05);
  // Площина через ребро AD і точку M на BB₁ або через BC і точку M на AA₁.
  const [a, b, d, n, c] = livoruch ? ['A', 'B', 'D', 'C', 'BCC_1B_1'] : ['B', 'A', 'C', 'D', 'ADD_1A_1'];
  const [S, P] = [am * ad, 2 * (am + ad)];
  const ploshchaPytannia = r.shans(0.65);
  const rebroMN = livoruch ? 'AD' : 'BC';
  return {
    pytannia: `${TILA.paralelepiped.umova}, $AB = ${ab}$ см, $${rebroMN} = ${ad}$ см. Точка $M$ лежить на ребрі $${b}${b}_1$, $${b}M = ${bm}$ см. Знайди ${ploshchaPytannia ? 'площу' : 'периметр'} перерізу площиною $${rebroMN}M$.`,
    malunok: mnohohrannyk({
      vyd: 'paralelepiped',
      rozmiry: [ab, ad, vys],
      tochky: { M: [b, `${b}1`, bm / vys], N: [n, `${n}1`, bm / vys] },
      pereriz: { cherez: [a, d, 'M'] },
    }),
    vidpovid: ploshchaPytannia ? S : P,
    odynytsi: ploshchaPytannia ? 'см²' : 'см',
    pidkazka: `У грані $${c}$ сторона перерізу паралельна $${rebroMN}$. Який чотирикутник вийшов? Його другу сторону $${a}M$ дає теорема Піфагора.`,
    rozviazok: `Протилежні грані паралельні, тож у грані $${c}$ сторона $MN \\parallel ${rebroMN}$. Ребро $${rebroMN}$ перпендикулярне до грані $ABB_1A_1$, а отже, і до $${a}M$. Переріз — прямокутник. $${a}M = \\sqrt{${ab}^2 + ${bm}^2} = \\sqrt{${am * am}} = ${am}$ см. ${ploshchaPytannia ? `Площа $${am} \\cdot ${ad} = ${S}$ см².` : `Периметр $2 \\cdot (${am} + ${ad}) = ${P}$ см.`}`,
  };
}

function chotyryVysoty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [ak, bl, cm] = [r.chyslo(2, 14), r.chyslo(2, 14), r.chyslo(2, 14)];
    const dn = ak + cm - bl;
    if (dn < 2 || dn > 14 || new Set([ak, bl, cm, dn]).size < 4) continue;
    const vys = Math.max(ak, bl, cm, dn) + 2;
    const rozmiry: V3 = [vys * 1.3, vys * 1.1, vys];
    const tochky: Record<string, Mistse> = { K: ['A', 'A1', ak / vys], L: ['B', 'B1', bl / vys], M: ['C', 'C1', cm / vys], N: ['D', 'D1', dn / vys] };
    const T = tochkyTila('paralelepiped', tochky, rozmiry);
    if (!vydno([T.K, T.L, T.M, T.N])) continue;
    const V = { AK: ak, BL: bl, CM: cm, DN: dn };
    const shukane = r.vybir(['AK', 'BL', 'CM', 'DN'] as const);
    const dano = (Object.keys(V) as (keyof typeof V)[]).filter((x) => x !== shukane);
    const [para, druha] = shukane === 'AK' || shukane === 'CM' ? [['AK', 'CM'], ['BL', 'DN']] : [['BL', 'DN'], ['AK', 'CM']];
    const susid = para.find((x) => x !== shukane) as keyof typeof V;
    const suma = V[druha[0] as keyof typeof V] + V[druha[1] as keyof typeof V];
    return {
      pytannia: `Площина перетинає бічні ребра $AA_1$, $BB_1$, $CC_1$ і $DD_1$ прямокутного паралелепіпеда в точках $K$, $L$, $M$ і $N$. Відомо, що ${dano.map((x) => `$${x} = ${V[x]}$ см`).join(', ')}. Знайди $${shukane}$.`,
      malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry, tochky, pereriz: { cherez: ['K', 'L', 'M'] } }),
      vidpovid: V[shukane],
      odynytsi: 'см',
      pidkazka: 'Сторони в протилежних гранях паралельні, тож переріз — паралелограм. Його діагоналі діляться точкою перетину навпіл. На якій висоті ця точка?',
      rozviazok: `Сторони перерізу в протилежних гранях паралельні, тож $KLMN$ — паралелограм. Середини його діагоналей $KM$ і $LN$ збігаються, тому $${para[0]} + ${para[1]} = ${druha[0]} + ${druha[1]}$. Отже, $${shukane} = ${V[druha[0] as keyof typeof V]} + ${V[druha[1] as keyof typeof V]} - ${V[susid]} = ${suma - V[susid]}$ см.`,
    };
  }
}

function paralelniHrani(r: Vypadok): TrenZavdannia {
  const [p, q] = r.vybir(RIZNI);
  const s = p + q;
  const i = r.chyslo(2, s > 4 ? 4 : 6);
  const j = r.krim(2, s > 4 ? 4 : 6, [i]);
  // AM : MB = q : p, тож BM = ip, BN = jp.
  const [ab, bc, am, bm, bn] = [i * s, j * s, i * q, i * p, j * p];
  const g = nsd(p, s);
  const shukatyCN = r.shans(0.35);
  return {
    pytannia: `${TILA.paralelepiped.umova}, $AB = ${ab}$ см, $BC = ${bc}$ см. Точка $M$ лежить на ребрі $AB$, $AM = ${am}$ см. Площина $A_1C_1M$ перетинає ребро $BC$ у точці $N$. Знайди $${shukatyCN ? 'CN' : 'BN'}$.`,
    malunok: mnohohrannyk({ vyd: 'paralelepiped', rozmiry: [ab, bc, 0.7 * Math.max(ab, bc)], tochky: { M: ['A', 'B', q / s], N: ['B', 'C', p / s] }, pereriz: { cherez: ['A1', 'C1', 'M'] } }),
    vidpovid: shukatyCN ? bc - bn : bn,
    odynytsi: 'см',
    pidkazka: 'Верхня і нижня грані паралельні. Як розміщені $MN$ і $A_1C_1$? А $MN$ і $AC$?',
    rozviazok: `Грані $ABCD$ і $A_1B_1C_1D_1$ паралельні, тож $MN \\parallel A_1C_1$, а отже, $MN \\parallel AC$. $\\triangle MBN \\sim \\triangle ABC$, $BM = ${ab} - ${am} = ${bm}$ см, $BN : BC = BM : BA = ${p / g} : ${s / g}$. $BN = ${naDrib(bc, p / g, s / g)} = ${bn}$ см.${shukatyCN ? ` Тоді $CN = ${bc} - ${bn} = ${bc - bn}$ см.` : ''}`,
  };
}

const POLOVYNA = 0.5;
// [умова, малюнок, k, пояснення]: периметр або площа перерізу дорівнює k√2.
const KORENI: { umova: string; tochky: Record<string, Mistse>; cherez: [string, string, string]; shcho: 'Периметр' | 'Площа'; k: (a: number) => number; chomu: (a: number) => string }[] = [
  {
    umova: 'Площина проходить через вершини $A$, $B_1$ і $D_1$.',
    tochky: {},
    cherez: ['A', 'B1', 'D1'],
    shcho: 'Периметр',
    k: (a) => 3 * a,
    chomu: (a) => `Сторони перерізу — діагоналі трьох граней, кожна $${a}\\sqrt{2}$ см. Периметр $3 \\cdot ${a}\\sqrt{2} = ${3 * a}\\sqrt{2}$ см.`,
  },
  {
    umova: 'Точки $M$, $N$ і $K$ — середини ребер $AB$, $BC$ і $CC_1$. Площина проходить через ці точки.',
    tochky: { M: ['A', 'B', POLOVYNA], N: ['B', 'C', POLOVYNA], K: ['C', 'C1', POLOVYNA] },
    cherez: ['M', 'N', 'K'],
    shcho: 'Периметр',
    k: (a) => 3 * a,
    chomu: (a) => `Переріз — правильний шестикутник, його вершини — середини ребер. Сторона вдвічі коротша за діагональ грані: $${a / 2}\\sqrt{2}$ см. Периметр $6 \\cdot ${a / 2}\\sqrt{2} = ${3 * a}\\sqrt{2}$ см.`,
  },
  {
    umova: 'Точки $M$, $N$ і $K$ — середини ребер $AB$, $BC$ і $BB_1$. Площина проходить через ці точки.',
    tochky: { M: ['A', 'B', POLOVYNA], N: ['B', 'C', POLOVYNA], K: ['B', 'B1', POLOVYNA] },
    cherez: ['M', 'N', 'K'],
    shcho: 'Периметр',
    k: (a) => (3 * a) / 2,
    chomu: (a) => `Кожна сторона трикутника $MNK$ — середня лінія трикутника, відтятого діагоналлю грані: $${a / 2}\\sqrt{2}$ см. Периметр $3 \\cdot ${a / 2}\\sqrt{2} = ${(3 * a) / 2}\\sqrt{2}$ см.`,
  },
  {
    umova: 'Площина проходить через вершини $A$, $C$ і $C_1$.',
    tochky: {},
    cherez: ['A', 'C', 'C1'],
    shcho: 'Площа',
    k: (a) => a * a,
    chomu: (a) => `Переріз $ACC_1A_1$ — прямокутник, $AA_1 = ${a}$ см, $AC = ${a}\\sqrt{2}$ см. Площа $${a} \\cdot ${a}\\sqrt{2} = ${a * a}\\sqrt{2}$ см².`,
  },
];

function zKorenem(r: Vypadok): TrenZavdannia {
  const z = r.vybir(KORENI);
  const a = 2 * r.chyslo(z.shcho === 'Площа' ? 1 : 2, z.shcho === 'Площа' ? 5 : 8);
  return {
    pytannia: `$ABCDA_1B_1C_1D_1$ — куб із ребром $${a}$ см. ${z.umova} ${z.shcho} перерізу можна записати як $k\\sqrt{2}$ ${z.shcho === 'Площа' ? 'см²' : 'см'}. Знайди $k$.`,
    malunok: mnohohrannyk({ vyd: 'kub', tochky: z.tochky, pereriz: { cherez: z.cherez } }),
    vidpovid: z.k(a),
    nevidome: '$k$',
    pidkazka: `Діагональ грані куба з ребром $a$ дорівнює $a\\sqrt{2}$. Як пов'язані з нею сторони перерізу?`,
    rozviazok: `${z.chomu(a)} Отже, $k = ${z.k(a)}$.`,
  };
}

/** П'ятикутний переріз куба: P на AD, Q на CD, M на BB₁. Де він перетинає AA₁? */
function visotaSlidu(r: Vypadok): TrenZavdannia {
  // DP = DQ = частка ребра; AR : BM = (1 − частка) : (2 − частка) = p : q.
  const [n, d, p, q] = r.vybir([[1, 2, 1, 3], [1, 2, 1, 3], [1, 3, 2, 5], [2, 3, 1, 4], [3, 4, 1, 5]] as const);
  for (;;) {
    const a = d * r.chyslo(2, 24 / d);
    const bm = q * r.chyslo(1, Math.floor(24 / q));
    if (bm >= a || bm < a / 4) continue;
    const dp = (a * n) / d;
    const [ax, xb, ar] = [a - dp, 2 * a - dp, (bm * p) / q];
    const seredyny = n * 2 === d;
    return {
      pytannia: `$ABCDA_1B_1C_1D_1$ — куб із ребром $${a}$ см. ${seredyny ? 'Точки $P$ і $Q$ — середини ребер $AD$ і $CD$' : `Точки $P$ і $Q$ лежать на ребрах $AD$ і $CD$, $DP = DQ = ${dp}$ см`}, точка $M$ лежить на ребрі $BB_1$, $BM = ${bm}$ см. Площина $PQM$ перетинає ребро $AA_1$ у точці $R$. Знайди $AR$.`,
      malunok: mnohohrannyk({ vyd: 'kub', tochky: { P: ['D', 'A', n / d], Q: ['D', 'C', n / d], M: ['B', 'B1', bm / a], R: ['A', 'A1', ar / a] }, pereriz: { cherez: ['P', 'Q', 'M'] } }),
      vidpovid: ar,
      odynytsi: 'см',
      pidkazka: 'Продовж $PQ$ до перетину з прямою $AB$ у точці $X$. Тоді $X$, $R$ і $M$ лежать на одній прямій, а трикутники $XAR$ і $XBM$ подібні.',
      rozviazok: `Нехай прямі $PQ$ і $AB$ перетинаються в точці $X$. Трикутники $PAX$ і $PDQ$ подібні й рівнобедрені: $DP = DQ$, тож $AX = AP = ${a} - ${dp} = ${ax}$ см. Тоді $XB = ${ax} + ${a} = ${xb}$ см. $\\triangle XAR \\sim \\triangle XBM$: $AR : BM = XA : XB = ${ax} : ${xb} = ${p} : ${q}$. Отже, $AR = ${naDrib(bm, p, q)} = ${ar}$ см.`,
    };
  }
}

export default {
  rivni: ['сторони перерізу', 'будуємо переріз', 'довжини, периметри, площі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([hranVidrizka, hranVidrizka, yakaStorona, porakhuiStorony, shchoBuvaie])(r);
    if (riven === 2) return r.vybir([chyPravylno, chyPravylno, skilkyStorin, yakaFihura, nastupnaStorona, slid])(r);
    return r.vybir([paralelohram, paralelohram, priamokutnyk, chotyryVysoty, paralelniHrani, zKorenem, visotaSlidu])(r);
  },
} satisfies Henerator;
