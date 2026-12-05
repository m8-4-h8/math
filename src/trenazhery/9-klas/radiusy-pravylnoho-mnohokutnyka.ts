// Радіуси кіл і площа правильного многокутника (Істер, геометрія 9, § 15, п. 6–7): для трикутника, квадрата і
// шестикутника переходимо між стороною a, радіусом описаного кола R і радіусом вписаного кола r (відповідь з коренем —
// у віконці □√3); підступи: висота трикутника — не радіус, R − r і R + r у трикутнику; площа шестикутника, трикутника,
// квадрата і дванадцятикутника, S = ½Pr, різні многокутники, вписані в одне коло.
import { type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { pravylnyi } from '../mnohokutnyky.ts';

const VIKNO = '$\\square$';

/** Число k√u. */
interface Korin {
  k: number;
  u: number;
}
const kT = ({ k, u }: Korin) => (u === 1 ? `${k}` : `${k === 1 ? '' : k}\\sqrt{${u}}`);
const kTekst = ({ k, u }: Korin) => (u === 1 ? `${k}` : `${k === 1 ? '' : k}√${u}`);
/** k√u · √s (u, s — 1, 2 або 3). */
function naKorin({ k, u }: Korin, s: number): Korin {
  if (s === 1) return { k, u };
  if (u === 1) return { k, u: s };
  if (u === s) return { k: k * s, u: 1 };
  return { k, u: u * s };
}

type Element = 'a' | 'R' | 'r';
type N = 3 | 4 | 6;
const NAZVA: Record<N, { n: string; r: string; z: string }> = {
  3: { n: 'правильний трикутник', r: 'правильного трикутника', z: 'правильний трикутник' },
  4: { n: 'квадрат', r: 'квадрата', z: 'квадрат' },
  6: { n: 'правильний шестикутник', r: 'правильного шестикутника', z: 'правильний шестикутник' },
};

/** Родини (a, R, r) через натуральне t: у кожній трійці всі три числа — k√u з цілим k. */
function trijka(n: N, t: number, rodyna: 0 | 1): Record<Element, Korin> {
  if (n === 3) return rodyna ? { a: { k: 6 * t, u: 1 }, R: { k: 2 * t, u: 3 }, r: { k: t, u: 3 } } : { a: { k: 2 * t, u: 3 }, R: { k: 2 * t, u: 1 }, r: { k: t, u: 1 } };
  if (n === 4) return rodyna ? { a: { k: 2 * t, u: 2 }, R: { k: 2 * t, u: 1 }, r: { k: t, u: 2 } } : { a: { k: 2 * t, u: 1 }, R: { k: t, u: 2 }, r: { k: t, u: 1 } };
  return rodyna ? { a: { k: 2 * t, u: 3 }, R: { k: 2 * t, u: 3 }, r: { k: 3 * t, u: 1 } } : { a: { k: 2 * t, u: 1 }, R: { k: 2 * t, u: 1 }, r: { k: t, u: 3 } };
}

/** Формула «шукане = дане · √s · m : d» з таблиці. */
interface Formula {
  s: number;
  m: number;
  d: number;
  tex: string;
  pidst: (g: string) => string;
}
const f = (s: number, m: number, d: number, tex: string, pidst: (g: string) => string): Formula => ({ s, m, d, tex, pidst });
const FORMULY: Record<N, Record<string, Formula>> = {
  3: {
    'a>R': f(3, 1, 3, '\\frac{a\\sqrt{3}}{3}', (g) => `\\frac{${g} \\cdot \\sqrt{3}}{3}`),
    'a>r': f(3, 1, 6, '\\frac{a\\sqrt{3}}{6}', (g) => `\\frac{${g} \\cdot \\sqrt{3}}{6}`),
    'R>a': f(3, 1, 1, 'R\\sqrt{3}', (g) => `${g} \\cdot \\sqrt{3}`),
    'R>r': f(1, 1, 2, '\\frac{R}{2}', (g) => `\\frac{${g}}{2}`),
    'r>a': f(3, 2, 1, '2r\\sqrt{3}', (g) => `2 \\cdot ${g} \\cdot \\sqrt{3}`),
    'r>R': f(1, 2, 1, '2r', (g) => `2 \\cdot ${g}`),
  },
  4: {
    'a>R': f(2, 1, 2, '\\frac{a\\sqrt{2}}{2}', (g) => `\\frac{${g} \\cdot \\sqrt{2}}{2}`),
    'a>r': f(1, 1, 2, '\\frac{a}{2}', (g) => `\\frac{${g}}{2}`),
    'R>a': f(2, 1, 1, 'R\\sqrt{2}', (g) => `${g} \\cdot \\sqrt{2}`),
    'R>r': f(2, 1, 2, '\\frac{R\\sqrt{2}}{2}', (g) => `\\frac{${g} \\cdot \\sqrt{2}}{2}`),
    'r>a': f(1, 2, 1, '2r', (g) => `2 \\cdot ${g}`),
    'r>R': f(2, 1, 1, 'r\\sqrt{2}', (g) => `${g} \\cdot \\sqrt{2}`),
  },
  6: {
    'a>R': f(1, 1, 1, 'a', (g) => g),
    'a>r': f(3, 1, 2, '\\frac{a\\sqrt{3}}{2}', (g) => `\\frac{${g} \\cdot \\sqrt{3}}{2}`),
    'R>a': f(1, 1, 1, 'R', (g) => g),
    'R>r': f(3, 1, 2, '\\frac{R\\sqrt{3}}{2}', (g) => `\\frac{${g} \\cdot \\sqrt{3}}{2}`),
    'r>a': f(3, 2, 3, '\\frac{2r\\sqrt{3}}{3}', (g) => `\\frac{2 \\cdot ${g} \\cdot \\sqrt{3}}{3}`),
    'r>R': f(3, 2, 3, '\\frac{2r\\sqrt{3}}{3}', (g) => `\\frac{2 \\cdot ${g} \\cdot \\sqrt{3}}{3}`),
  },
};
/** Обчислює шукане за формулою і звіряє з трійкою. */
function zaFormuloiu(F: Formula, dane: Korin, ochikuvane: Korin): Korin {
  const x = naKorin(dane, F.s);
  const k = (x.k * F.m) / F.d;
  if (k !== ochikuvane.k || x.u !== ochikuvane.u) throw new Error(`формула не збіглася: ${F.tex}`);
  return { k, u: x.u };
}

/** Ланцюжок рівностей без повторів: «R = a = 4», а не «R = a = 4 = 4». */
const lantsiuh = (...chastyny: string[]) => chastyny.filter((c, i) => c !== chastyny[i - 1]).join(' = ');

/** Відповідь-довжина: ціла — у поле з «см», з коренем — число у віконці. */
function vidpovidDovzh(d: Korin, nazva: string): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome' | 'odynytsi'> {
  return d.u === 1 ? { vidpovid: d.k, odynytsi: 'см' } : { vyraz: `$${nazva} = \\square\\sqrt{${d.u}}$ см`, vidpovid: d.k, nevidome: VIKNO };
}
function vidpovidPloshchi(S: Korin): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome' | 'odynytsi'> {
  return S.u === 1 ? { vidpovid: S.k, odynytsi: 'см²' } : { vyraz: `$S = \\square\\sqrt{${S.u}}$ см²`, vidpovid: S.k, nevidome: VIKNO };
}

function dane(r: Vypadok, n: N, e: Element, x: Korin) {
  const nz = NAZVA[n];
  const X = `$${kT(x)}$ см`;
  if (e === 'a') return `Сторона ${nz.r} дорівнює ${X}.`;
  if (e === 'R') return r.shans() ? `${nz.z[0].toUpperCase()}${nz.z.slice(1)} вписано в коло радіуса ${X}.` : `Радіус кола, описаного навколо ${nz.r}, дорівнює ${X}.`;
  return r.shans() ? `${nz.z[0].toUpperCase()}${nz.z.slice(1)} описано навколо кола радіуса ${X}.` : `Радіус кола, вписаного в ${nz.z}, дорівнює ${X}.`;
}
const SHUKANE: Record<Element, string> = {
  a: 'Знайди його сторону.',
  R: 'Знайди радіус описаного кола.',
  r: 'Знайди радіус вписаного кола.',
};
const PIDKAZKA: Record<N, string> = {
  3: 'У трикутнику $OKA_2$ кут при центрі $60°$, тож $r = \\frac{R}{2}$, а половина сторони $\\frac{a}{2} = \\frac{R\\sqrt{3}}{2}$.',
  4: 'Радіус вписаного кола — половина сторони, а радіус описаного — половина діагоналі $a\\sqrt{2}$.',
  6: 'Радіуси ділять шестикутник на 6 рівносторонніх трикутників: $R = a$, а $r$ — висота такого трикутника, $\\frac{a\\sqrt{3}}{2}$.',
};

function malunok(n: N, dano: Element, shukane: Element, x: Korin) {
  const pidpys = (e: Element) => (e === dano ? `${kTekst(x)} см` : e === shukane ? '?' : undefined);
  const ye = (e: Element) => e === dano || e === shukane;
  return pravylnyi({ n, opysane: ye('R'), vpysane: ye('r'), R: pidpys('R'), r: pidpys('r'), a: pidpys('a'), tsentr: true });
}

/** Перехід між a, R і r за таблицею. */
function perekhid(r: Vypadok, pary: [Element, Element][]): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 4, 6] as N[]);
    const t = r.chyslo(1, 8);
    const T = trijka(n, t, r.vybir([0, 1] as const));
    const [g, q] = r.vybir(pary);
    if (T[q].u !== 1 && T[q].k === 1) continue;
    if (T[g].k > 40 || T[q].k > 40) continue;
    const F = FORMULY[n][`${g}>${q}`];
    const vidp = zaFormuloiu(F, T[g], T[q]);
    const nazvaQ = q === 'a' ? 'a' : q;
    return {
      pytannia: `${dane(r, n, g, T[g])} ${SHUKANE[q]}`,
      malunok: malunok(n, g, q, T[g]),
      ...vidpovidDovzh(vidp, nazvaQ),
      pidkazka: PIDKAZKA[n],
      rozviazok: `Для ${NAZVA[n].r} $${nazvaQ} = ${F.tex}$, тож $${lantsiuh(nazvaQ, F.pidst(kT(T[g])), kT(vidp))}$ см.`,
    };
  }
}

// ——— Рівень 2: підступи ———

/** Висота правильного трикутника складається з R і r: h = R + r = 3r. */
function vysota(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(1, 12);
  const h = 3 * t;
  const opysane = r.shans();
  return {
    pytannia: `Висота правильного трикутника дорівнює $${h}$ см. Знайди радіус ${opysane ? 'описаного' : 'вписаного'} кола.`,
    vidpovid: opysane ? 2 * t : t,
    odynytsi: 'см',
    pidkazka: 'Центр $O$ лежить на висоті й ділить її на $R$ (від вершини) і $r$ (до сторони), причому $R = 2r$.',
    rozviazok: `Висота $h = R + r = 2r + r = 3r$, тож $r = ${h} : 3 = ${t}$ см${opysane ? `, а $R = 2 \\cdot ${t} = ${2 * t}$ см` : ''}. Перевірка: $${2 * t} + ${t} = ${h}$ ✓`,
  };
}

/** R − r або R + r у правильному трикутнику. */
function rizniaSuma(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(2, 12);
  const suma = r.shans();
  const d = suma ? 3 * t : t;
  const shukane = r.vybir(['R', 'r'] as const);
  return {
    pytannia: `${suma ? 'Сума' : 'Різниця'} радіусів описаного і вписаного кіл правильного трикутника дорівнює $${d}$ см. Знайди ${shukane === 'R' ? 'радіус описаного' : 'радіус вписаного'} кола.`,
    vidpovid: shukane === 'R' ? 2 * t : t,
    odynytsi: 'см',
    pidkazka: 'У правильному трикутнику $R = 2r$. Позначимо $r = x$, тоді $R = 2x$.',
    rozviazok: `$R = 2r$, тож ${suma ? `$2x + x = ${d}$, $3x = ${d}$` : `$2x - x = ${d}$`}, $x = ${t}$. Отже, $r = ${t}$ см, $R = ${2 * t}$ см. Перевірка: $${2 * t} ${suma ? '+' : '-'} ${t} = ${d}$ ✓`,
  };
}

// ——— Рівень 3: площі й кілька многокутників ———

function ploshcha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['shest', 'tryk', 'kvadrat', 'dvanadtsiat', 'shestPr', 'trykR'] as const);
  const m = r.chyslo(1, 6);
  if (vyd === 'shest') {
    const a = 2 * m;
    return {
      pytannia: `Знайди площу правильного шестикутника зі стороною $${a}$ см.`,
      malunok: pravylnyi({ n: 6, trykutnyky: true, a: `${a} см` }),
      ...vidpovidPloshchi({ k: 6 * m * m, u: 3 }),
      pidkazka: 'Радіуси ділять шестикутник на 6 рівносторонніх трикутників зі стороною $a$, площа кожного $\\frac{a^2\\sqrt{3}}{4}$.',
      rozviazok: `Площа одного трикутника $\\frac{${a}^2\\sqrt{3}}{4} = ${kT({ k: m * m, u: 3 })}$, а шести — $6 \\cdot ${kT({ k: m * m, u: 3 })} = ${6 * m * m}\\sqrt{3}$ см².`,
    };
  }
  if (vyd === 'tryk') {
    const a = 2 * m + 2;
    const k = (a * a) / 4;
    return {
      pytannia: `Знайди площу правильного трикутника зі стороною $${a}$ см.`,
      malunok: pravylnyi({ n: 3, a: `${a} см` }),
      ...vidpovidPloshchi({ k, u: 3 }),
      pidkazka: 'Площа рівностороннього трикутника $S = \\frac{a^2\\sqrt{3}}{4}$ (або $\\frac{1}{2}a^2\\sin 60°$).',
      rozviazok: `$S = \\frac{${a}^2\\sqrt{3}}{4} = \\frac{${a * a}\\sqrt{3}}{4} = ${k}\\sqrt{3}$ см².`,
    };
  }
  if (vyd === 'kvadrat') {
    const R = m + 2;
    return {
      pytannia: `Квадрат вписано в коло радіуса $${R}$ см. Знайди площу квадрата.`,
      malunok: pravylnyi({ n: 4, opysane: true, R: `${R} см` }),
      vidpovid: 2 * R * R,
      odynytsi: 'см²',
      pidkazka: 'Діагоналі квадрата — діаметри кола, а площа квадрата дорівнює половині квадрата діагоналі.',
      rozviazok: `Діагональ $d = 2R = ${2 * R}$ см, $S = \\frac{d^2}{2} = \\frac{${4 * R * R}}{2} = ${2 * R * R}$ см². Перевірка: $a = R\\sqrt{2} = ${R}\\sqrt{2}$, $a^2 = ${2 * R * R}$ ✓`,
    };
  }
  if (vyd === 'dvanadtsiat') {
    const R = m + 1;
    return {
      pytannia: `Правильний дванадцятикутник вписано в коло радіуса $${R}$ см. Знайди його площу.`,
      malunok: pravylnyi({ n: 12, opysane: true, trykutnyky: true, R: `${R} см` }),
      vidpovid: 3 * R * R,
      odynytsi: 'см²',
      pidkazka: 'Радіуси ділять многокутник на 12 рівних трикутників з бічними сторонами $R$ і кутом $360° : 12 = 30°$ між ними.',
      rozviazok: `Площа одного трикутника $\\frac{1}{2} \\cdot ${R} \\cdot ${R} \\cdot \\sin 30° = \\frac{${R * R}}{4}$, а дванадцяти — $12 \\cdot \\frac{${R * R}}{4} = ${3 * R * R}$ см².`,
    };
  }
  if (vyd === 'shestPr') {
    // r = m√3, a = 2m, P = 12m, S = ½ · P · r = 6m²√3.
    const P = 12 * m;
    return {
      pytannia: `Периметр правильного шестикутника $${P}$ см, а радіус вписаного кола $${kT({ k: m, u: 3 })}$ см. Знайди площу шестикутника.`,
      malunok: pravylnyi({ n: 6, vpysane: true, r: `${kTekst({ k: m, u: 3 })} см` }),
      ...vidpovidPloshchi({ k: 6 * m * m, u: 3 }),
      pidkazka: 'Площа многокутника, описаного навколо кола: $S = \\frac{1}{2}P \\cdot r$.',
      rozviazok: `$S = \\frac{1}{2} \\cdot ${P} \\cdot ${kT({ k: m, u: 3 })} = ${6 * m * m}\\sqrt{3}$ см². Перевірка: сторона $${P} : 6 = ${2 * m}$, $6 \\cdot \\frac{${2 * m}^2\\sqrt{3}}{4} = ${6 * m * m}\\sqrt{3}$ ✓`,
    };
  }
  // Трикутник, вписаний у коло радіуса R = 2m: a = 2m√3, S = 3m²√3.
  const R = 2 * m;
  return {
    pytannia: `Правильний трикутник вписано в коло радіуса $${R}$ см. Знайди площу трикутника.`,
    malunok: pravylnyi({ n: 3, opysane: true, R: `${R} см` }),
    ...vidpovidPloshchi({ k: 3 * m * m, u: 3 }),
    pidkazka: 'Спершу знайди сторону: $a = R\\sqrt{3}$, а потім площу $\\frac{a^2\\sqrt{3}}{4}$.',
    rozviazok: `$a = ${R}\\sqrt{3}$ см, $a^2 = ${3 * R * R}$, $S = \\frac{${3 * R * R}\\sqrt{3}}{4} = ${3 * m * m}\\sqrt{3}$ см².`,
  };
}

/** Два правильні многокутники, вписані в одне коло: спершу R. */
function odneKolo(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [n1, n2] = r.vybir([[6, 3], [3, 6], [6, 4], [4, 6], [3, 4], [4, 3]] as [N, N][]);
    const t = r.chyslo(1, 6);
    // Обираємо родину так, щоб R був цілим або з коренем, і сторони обох многокутників — k√u з однаковим R.
    const T1 = trijka(n1, t, r.vybir([0, 1] as const));
    const R = T1.R;
    const F2 = FORMULY[n2]['R>a'];
    const x = naKorin(R, F2.s);
    const a2 = { k: (x.k * F2.m) / F2.d, u: x.u };
    if (!Number.isInteger(a2.k) || (a2.u !== 1 && a2.u !== 2 && a2.u !== 3) || a2.k > 40 || T1.a.k > 40) continue;
    if (a2.u !== 1 && a2.k === 1) continue;
    const F1 = FORMULY[n1]['a>R'];
    zaFormuloiu(F1, T1.a, R);
    return {
      pytannia: `У коло вписано ${NAZVA[n1].z} зі стороною $${kT(T1.a)}$ см. Знайди сторону ${NAZVA[n2].r}, вписаного в це саме коло.`,
      ...vidpovidDovzh(a2, 'a'),
      pidkazka: 'Спершу знайди радіус кола за першим многокутником, а потім — сторону другого.',
      rozviazok: `Радіус кола $${lantsiuh('R', F1.tex, F1.pidst(kT(T1.a)), kT(R))}$ см. Сторона ${NAZVA[n2].r}: $${lantsiuh('a', F2.tex, F2.pidst(kT(R)), kT(a2))}$ см.`,
    };
  }
}

export default {
  rivni: ['радіуси R і r за стороною', 'сторона за радіусом, висота трикутника, R − r', 'площі й два многокутники в одному колі'],
  zavdannia(r, riven) {
    if (riven === 1) return perekhid(r, [['a', 'R'], ['a', 'r']]);
    if (riven === 2) {
      return r.vybir([
        (v: Vypadok) => perekhid(v, [['R', 'a'], ['r', 'a'], ['R', 'r'], ['r', 'R']]),
        (v: Vypadok) => perekhid(v, [['R', 'a'], ['r', 'a'], ['R', 'r'], ['r', 'R']]),
        vysota,
        rizniaSuma,
      ])(r);
    }
    return r.vybir([ploshcha, ploshcha, odneKolo])(r);
  },
} satisfies Henerator;
