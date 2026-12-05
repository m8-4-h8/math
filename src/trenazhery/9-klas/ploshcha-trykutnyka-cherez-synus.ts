// Площа трикутника через синус (Істер, геометрія 9, § 14, п. 1–2): S = ½ab sin γ (кути 30°…150° з табличними
// синусами, площа з коренем — у віконці □√3), паралелограм і ромб S = ab sin γ, рівносторонній трикутник, яка формула
// правильна; сторона і кут за площею, «не той» кут (спершу сума кутів), чотирикутник через діагоналі; рівнобедрений
// трикутник за кутом при вершині й площею, паралелограм за висотами, площа за трьома сторонами (кут 60° чи 120°).
import { type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { trykutnykZaKutamy } from '../trykutnyky.ts';
import { chotyrykutnyk } from '../chotyrykutnyky.ts';

const LITERY = ['А', 'Б', 'В', 'Г'];
const VIKNO = '$\\square$';
const NAZVY = [['A', 'B', 'C'], ['K', 'L', 'M'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['P', 'Q', 'R']];
const KUTY = [30, 45, 60, 90, 120, 135, 150];
const NE_PRIAMI = [30, 45, 60, 120, 135, 150];
/** sin φ = √p / 2. */
const P: Record<number, number> = { 30: 1, 45: 2, 60: 3, 90: 4, 120: 3, 135: 2, 150: 1 };
const SIN_T = ['', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'];
const sinT = (kut: number) => SIN_T[P[kut]];

/** Число k√u. */
interface Korin {
  k: number;
  u: number;
}
const kT = ({ k, u }: Korin) => (u === 1 ? `${k}` : `${k === 1 ? '' : k}\\sqrt{${u}}`);

/** ½ · N · sin φ (m = 2, трикутник) або N · sin φ (m = 1, паралелограм) — якщо коефіцієнт цілий. */
function ploshcha(N: number, kut: number, m: 1 | 2): Korin | null {
  const p = P[kut];
  const [t, u] = p === 4 ? [2, 1] : [1, p];
  if ((N * t) % (2 * m)) return null;
  return { k: (N * t) / (2 * m), u };
}
/** Відповідь-площа: ціла — у поле з «см²», з коренем — число у віконці. */
function vidpovidPloshchi(S: Korin): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome' | 'odynytsi'> {
  return S.u === 1 ? { vidpovid: S.k, odynytsi: 'см²' } : { vyraz: `$S = \\square\\sqrt{${S.u}}$ см²`, vidpovid: S.k, nevidome: VIKNO };
}
const vidrizok = (r: Vypadok, a: string, b: string) => (r.shans() ? a + b : b + a);
/** Назва трикутника (букви у звичному порядку) і його вершини в довільних ролях. */
function nazva(r: Vypadok): [string, string, string, string] {
  const n = r.vybir(NAZVY);
  const [a, b, c] = r.peremishaty(n);
  return [n.join(''), a, b, c];
}
/** Кути проти сторін a і b трикутника зі сторонами a, b і кутом γ між ними (для форми малюнка). */
function kutyProty(a: number, b: number, g: number): [number, number] {
  const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos((g * Math.PI) / 180));
  const al = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
  return [al, 180 - g - al];
}
/** Трикутник ABC: сторони BC = a і AC = b, кут C між ними (підписи — як в умові). */
function malTr(r: Vypadok, [A, B, C]: string[], a: number, b: number, g: number, o: { kutA?: string; kutB?: string; kutC?: string } = {}) {
  const [al, be] = kutyProty(a, b, g);
  return trykutnykZaKutamy(
    [
      { l: A, kut: al, st: `${a} см`, pidpys: o.kutA },
      { l: B, kut: be, st: `${b} см`, pidpys: o.kutB },
      { l: C, kut: g, pidpys: o.kutC ?? `${g}°` },
    ],
    r.shans(),
  );
}

// ——— Рівень 1 ———

/** Площа за двома сторонами й кутом між ними. */
function trykutnyk(r: Vypadok, kuty: number[] = KUTY): TrenZavdannia {
  for (;;) {
    const g = r.vybir(kuty);
    const [a, b] = [r.chyslo(2, 14), r.chyslo(2, 14)];
    const S = ploshcha(a * b, g, 2);
    if (!S || S.k > 70) continue;
    const [T, A, B, C] = nazva(r);
    const [BC, AC] = [vidrizok(r, B, C), vidrizok(r, A, C)];
    return {
      pytannia: `У трикутнику $${T}$ $${BC} = ${a}$ см, $${AC} = ${b}$ см, $\\angle ${C} = ${g}°$. Знайди площу трикутника.`,
      malunok: malTr(r, [A, B, C], a, b, g),
      ...vidpovidPloshchi(S),
      pidkazka: `Кут $${C}$ лежить між сторонами $${BC}$ і $${AC}$: $S = \\frac{1}{2} \\cdot ${BC} \\cdot ${AC} \\cdot \\sin ${C}$.${g > 90 ? ` Синус тупого кута: $\\sin ${g}° = \\sin ${180 - g}°$.` : ''}`,
      rozviazok: `$\\sin ${g}° = ${sinT(g)}$, тож $S = \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${sinT(g)} = ${kT(S)}$ см².`,
    };
  }
}

/** Площа паралелограма чи ромба: S = ab sin γ (без половини). */
function paralelohram(r: Vypadok, kuty: number[] = NE_PRIAMI): TrenZavdannia {
  for (;;) {
    const g = r.vybir(kuty);
    const romb = r.shans(0.35);
    const a = r.chyslo(3, 14);
    const b = romb ? a : r.krim(3, 14, [a]);
    const S = ploshcha(a * b, g, 1);
    if (!S || S.k > 120) continue;
    const tupyi = g > 90;
    // У форм паралелограма й ромба кут A гострий, кут B — тупий; підписуємо дві сторони при потрібному куті:
    // довшу (BC чи AD) — більшим числом.
    const st = `${Math.max(a, b)} см`;
    const korotka = romb ? undefined : `${Math.min(a, b)} см`;
    const malunok = chotyrykutnyk({
      forma: romb ? 'romb' : 'paralelohram',
      storony: tupyi ? [korotka, st] : [korotka, undefined, undefined, st],
      kuty: tupyi ? [undefined, `${g}°`] : [`${g}°`],
    });
    return {
      pytannia: romb
        ? `Сторона ромба $${a}$ см, а ${tupyi ? 'тупий' : 'гострий'} кут $${g}°$. Знайди площу ромба.`
        : `Сторони паралелограма $${a}$ см і $${b}$ см, а кут між ними $${g}°$. Знайди площу паралелограма.`,
      malunok,
      ...vidpovidPloshchi(S),
      pidkazka: romb
        ? `Ромб — паралелограм з рівними сторонами: $S = a^2 \\sin\\alpha$.${tupyi ? ` $\\sin ${g}° = \\sin ${180 - g}°$.` : ''}`
        : `Діагональ ділить паралелограм на два рівні трикутники, тож $S = ab\\sin\\gamma$ — без половини.${tupyi ? ` $\\sin ${g}° = \\sin ${180 - g}°$.` : ''}`,
      rozviazok: `$\\sin ${g}° = ${sinT(g)}$, тож $S = ${romb ? `${a}^2` : `${a} \\cdot ${b}`} \\cdot ${sinT(g)} = ${kT(S)}$ см².`,
    };
  }
}

/** Рівносторонній трикутник: S = a²√3 / 4. */
function rivnostoronnii(r: Vypadok): TrenZavdannia {
  const a = 2 * r.chyslo(1, 10);
  return {
    pytannia: `Знайди площу рівностороннього трикутника зі стороною $${a}$ см.`,
    vyraz: `$S = \\square\\sqrt{3}$ см²`,
    vidpovid: (a * a) / 4,
    nevidome: VIKNO,
    pidkazka: 'Усі кути рівностороннього трикутника по $60°$: $S = \\frac{1}{2} \\cdot a \\cdot a \\cdot \\sin 60° = \\frac{a^2\\sqrt{3}}{4}$.',
    rozviazok: `$S = \\frac{1}{2} \\cdot ${a} \\cdot ${a} \\cdot \\frac{\\sqrt{3}}{2} = \\frac{${a * a}\\sqrt{3}}{4} = ${kT({ k: (a * a) / 4, u: 3 })}$ см².`,
  };
}

/** Яка формула дає площу: кут між сторонами, половина, синус. */
function formula(r: Vypadok): TrenZavdannia {
  if (r.shans(0.65)) {
    const [T, X, Y, Z] = nazva(r);
    const [s1, s2] = [vidrizok(r, X, Y), vidrizok(r, Y, Z)];
    const pr = `\\frac{1}{2} \\cdot ${s1} \\cdot ${s2} \\cdot \\sin ${Y}`;
    const khybni = [
      `\\frac{1}{2} \\cdot ${s1} \\cdot ${s2} \\cdot \\sin ${X}`,
      `\\frac{1}{2} \\cdot ${s1} \\cdot ${s2} \\cdot \\sin ${Z}`,
      `${s1} \\cdot ${s2} \\cdot \\sin ${Y}`,
      `\\frac{1}{2} \\cdot ${s1} \\cdot ${s2} \\cdot \\cos ${Y}`,
    ];
    const zapysy = r.peremishaty([{ t: pr, prav: true }, ...r.peremishaty(khybni).slice(0, 3).map((t) => ({ t, prav: false }))]);
    const i = zapysy.findIndex((z) => z.prav);
    return {
      pytannia: `За якою формулою можна знайти площу трикутника $${T}$?\n${zapysy.map((z, j) => `${LITERY[j]}) $S = ${z.t}$`).join('\n')}`,
      vidpovid: LITERY[i],
      varianty: LITERY,
      pidkazka: `Потрібна половина добутку двох сторін на синус кута між ними. Сторони $${s1}$ і $${s2}$ сходяться у вершині $${Y}$.`,
      rozviazok: `${LITERY[i]}): сторони $${s1}$ і $${s2}$ мають спільну вершину $${Y}$, тож кут між ними — $\\angle ${Y}$; у трикутника є половина, і потрібен синус, а не косинус.`,
    };
  }
  const pr = 'AB \\cdot AD \\cdot \\sin A';
  const khybni = ['\\frac{1}{2} \\cdot AB \\cdot AD \\cdot \\sin A', 'AB \\cdot AD \\cdot \\cos A', 'AB \\cdot BD \\cdot \\sin A', 'AB \\cdot AC \\cdot \\sin A'];
  const zapysy = r.peremishaty([{ t: pr, prav: true }, ...r.peremishaty(khybni).slice(0, 3).map((t) => ({ t, prav: false }))]);
  const i = zapysy.findIndex((z) => z.prav);
  return {
    pytannia: `За якою формулою можна знайти площу паралелограма $ABCD$?\n${zapysy.map((z, j) => `${LITERY[j]}) $S = ${z.t}$`).join('\n')}`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka: 'Діагональ $BD$ ділить паралелограм на два рівні трикутники $ABD$ і $CDB$. Яка площа в трикутника $ABD$?',
    rozviazok: `${LITERY[i]}): $S_{ABD} = \\frac{1}{2} \\cdot AB \\cdot AD \\cdot \\sin A$, а паралелограм складається з двох таких трикутників — половина зникає. $AC$ і $BD$ — діагоналі, а не сторони.`,
  };
}

// ——— Рівень 2 ———

/** Сторона за площею, другою стороною й кутом між ними. */
function storonaZaPloshcheiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const g = r.vybir(KUTY);
    const [a, b] = [r.chyslo(2, 16), r.chyslo(2, 14)];
    const S = ploshcha(a * b, g, 2);
    const koef = ploshcha(a, g, 2); // ½ · a · sin γ
    if (!S || !koef || S.k > 80 || (koef.k === 1 && koef.u === 1) || a === b) continue;
    const [T, A, B, C] = nazva(r);
    const [BC, AC] = [vidrizok(r, B, C), vidrizok(r, A, C)];
    return {
      pytannia: `У трикутнику $${T}$ $${BC} = ${a}$ см, $\\angle ${C} = ${g}°$, а площа дорівнює $${kT(S)}$ см². Знайди $${AC}$.`,
      vidpovid: b,
      odynytsi: 'см',
      pidkazka: `Кут $${C}$ лежить між сторонами $${BC}$ і $${AC}$. Підстав відоме у $S = \\frac{1}{2} \\cdot ${BC} \\cdot ${AC} \\cdot \\sin ${C}$.`,
      rozviazok: `$\\frac{1}{2} \\cdot ${a} \\cdot ${sinT(g)} = ${kT(koef)}$, тому $${kT(koef)} \\cdot ${AC} = ${kT(S)}$ і $${AC} = ${b}$ см.`,
    };
  }
}

/** Кут між сторонами за площею (гострий чи тупий — сказано в умові). */
function kutZaPloshcheiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const g = r.vybir(NE_PRIAMI);
    const [a, b] = [r.chyslo(3, 14), r.chyslo(3, 14)];
    const S = ploshcha(a * b, g, 2);
    if (!S || S.k > 80 || a === b) continue;
    const tupyi = g > 90;
    const dva = [180 - g, g].sort((x, y) => x - y);
    return {
      pytannia: `Дві сторони трикутника $${a}$ см і $${b}$ см, а його площа $${kT(S)}$ см². Знайди кут між цими сторонами, якщо він ${tupyi ? 'тупий' : 'гострий'}.`,
      vidpovid: g,
      odynytsi: '°',
      pidkazka: `$\\sin\\gamma = \\frac{2S}{ab}$. Потім згадай, який ${tupyi ? 'тупий' : 'гострий'} кут має такий синус.`,
      rozviazok: `$\\sin\\gamma = \\frac{2 \\cdot ${kT(S)}}{${a} \\cdot ${b}} = ${sinT(g)}$. Такий синус мають кути $${dva[0]}°$ і $${dva[1]}°$; кут ${tupyi ? 'тупий' : 'гострий'}, тож $\\gamma = ${g}°$.`,
    };
  }
}

/** Дано кути не між сторонами: спершу третій кут, потім площа. */
function neToiKut(r: Vypadok): TrenZavdannia {
  for (;;) {
    const g = r.vybir(KUTY);
    const x = 5 * r.chyslo(3, 26);
    const z = 180 - g - x;
    if (z < 15 || x === g || z === g) continue;
    const [a, b] = [r.chyslo(2, 14), r.chyslo(2, 14)];
    const S = ploshcha(a * b, g, 2);
    if (!S || S.k > 70) continue;
    const [T, A, B, C] = nazva(r);
    const [BC, AC] = [vidrizok(r, B, C), vidrizok(r, A, C)];
    return {
      pytannia: `У трикутнику $${T}$ $${BC} = ${a}$ см, $${AC} = ${b}$ см, $\\angle ${A} = ${x}°$, $\\angle ${B} = ${z}°$. Знайди площу трикутника.`,
      malunok: malTr(r, [A, B, C], a, b, g, { kutA: `${x}°`, kutB: `${z}°`, kutC: '' }),
      ...vidpovidPloshchi(S),
      pidkazka: `Потрібен кут між сторонами $${BC}$ і $${AC}$ — це $\\angle ${C}$. Знайди його через суму кутів трикутника.`,
      rozviazok: `$\\angle ${C} = 180° - ${x}° - ${z}° = ${g}°$. $S = \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${sinT(g)} = ${kT(S)}$ см².`,
    };
  }
}

/** Чотирикутник через діагоналі: S = ½ d₁d₂ sin φ (прямокутник, рівнобічна трапеція, ромб, будь-який). */
function diahonali(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['чотирикутника', 'прямокутника', 'рівнобічної трапеції', 'ромба']);
    const romb = vyd === 'ромба';
    const rivni = vyd === 'прямокутника' || vyd === 'рівнобічної трапеції';
    const g = romb ? 90 : r.vybir(rivni ? NE_PRIAMI : KUTY);
    const d1 = r.chyslo(3, 16);
    const d2 = rivni ? d1 : r.krim(3, 16, [d1]);
    const S = ploshcha(d1 * d2, g, 2);
    if (!S || S.k > 100) continue;
    const umova = romb
      ? `Діагоналі ромба $${d1}$ см і $${d2}$ см. Знайди площу ромба.`
      : rivni
        ? `Діагональ ${vyd} $${d1}$ см, а кут між діагоналями $${g}°$. Знайди площу ${vyd}.`
        : `Діагоналі опуклого чотирикутника $${d1}$ см і $${d2}$ см, а кут між ними $${g}°$. Знайди площу чотирикутника.`;
    return {
      pytannia: umova,
      ...vidpovidPloshchi(S),
      pidkazka: romb
        ? 'Діагоналі ромба перпендикулярні: $\\varphi = 90°$, а $S = \\frac{1}{2}d_1 d_2 \\sin\\varphi$.'
        : `$S = \\frac{1}{2}d_1 d_2 \\sin\\varphi$.${rivni ? ` Діагоналі ${vyd} рівні.` : ''}`,
      rozviazok: `${romb ? 'Діагоналі ромба перпендикулярні, тож ' : rivni ? `Діагоналі ${vyd} рівні, тож ` : ''}$S = \\frac{1}{2} \\cdot ${d1} \\cdot ${d2} \\cdot ${sinT(g)} = ${kT(S)}$ см².`,
    };
  }
}

// ——— Рівень 3 ———

/** Рівнобедрений трикутник: кут при вершині й площа → бічна сторона. */
function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const g = r.vybir([30, 45, 90, 120, 135, 150]);
    const b = r.chyslo(2, 16);
    const S = ploshcha(b * b, g, 2);
    if (!S || S.k > 100) continue;
    return {
      pytannia: `Кут при вершині рівнобедреного трикутника $${g}°$, а його площа $${kT(S)}$ см². Знайди бічну сторону.`,
      vidpovid: b,
      odynytsi: 'см',
      pidkazka: `Кут при вершині лежить між бічними сторонами: $S = \\frac{1}{2} \\cdot b \\cdot b \\cdot \\sin ${g}°$.`,
      rozviazok: `$\\frac{1}{2} \\cdot b^2 \\cdot ${sinT(g)} = ${kT(S)}$, звідси $b^2 = ${b * b}$ і $b = ${b}$ см.`,
    };
  }
}

/** Рівносторонній трикутник: сторона за площею або площа за периметром. */
function rivnostoronniiNavpaky(r: Vypadok): TrenZavdannia {
  const a = 2 * r.chyslo(1, 10);
  const S = { k: (a * a) / 4, u: 3 };
  if (r.shans()) {
    return {
      pytannia: `Площа рівностороннього трикутника $${kT(S)}$ см². Знайди його сторону.`,
      vidpovid: a,
      odynytsi: 'см',
      pidkazka: 'Площа рівностороннього трикутника $S = \\frac{a^2\\sqrt{3}}{4}$.',
      rozviazok: `$\\frac{a^2\\sqrt{3}}{4} = ${kT(S)}$, тож $a^2 = ${a * a}$ і $a = ${a}$ см.`,
    };
  }
  return {
    pytannia: `Периметр рівностороннього трикутника $${3 * a}$ см. Знайди його площу.`,
    vyraz: `$S = \\square\\sqrt{3}$ см²`,
    vidpovid: S.k,
    nevidome: VIKNO,
    pidkazka: 'Спершу сторона: периметр поділи на 3. Потім $S = \\frac{a^2\\sqrt{3}}{4}$.',
    rozviazok: `Сторона $a = ${3 * a} : 3 = ${a}$ см, $S = \\frac{${a * a}\\sqrt{3}}{4} = ${kT(S)}$ см².`,
  };
}

/** Паралелограм за двома висотами й кутом: сторона a = h₂ : sin γ, S = a · h₁. */
function paralelohramVysoty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const g = r.vybir(NE_PRIAMI);
    const h1 = r.chyslo(2, 12);
    const h2 = r.krim(2, 12, [h1]);
    const p = P[g];
    // a = h₂ / sin γ = 2h₂ / √p.
    let a: Korin;
    if (p === 1) a = { k: 2 * h2, u: 1 };
    else if (p === 2) a = { k: h2, u: 2 };
    else {
      if (h2 % 3) continue;
      a = { k: (2 * h2) / 3, u: 3 };
    }
    const S = { k: a.k * h1, u: a.u };
    if (S.k > 150) continue;
    return {
      pytannia: `Висоти паралелограма $${h1}$ см і $${h2}$ см, а ${g > 90 ? 'тупий' : 'гострий'} кут $${g}°$. Знайди площу паралелограма.`,
      ...vidpovidPloshchi(S),
      pidkazka: `Висота $${h2}$ см, проведена з кінця сторони $a$ на сусідню сторону, — катет проти кута $${g > 90 ? 180 - g : g}°$, а сторона $a$ — гіпотенуза. Знайди $a$, а потім $S = a \\cdot ${h1}$.`,
      rozviazok: `$${h2} = a \\cdot \\sin ${g}°$, тож $a = ${kT(a)}$ см (висота $${h1}$ см проведена до цієї сторони). $S = ${kT(a)} \\cdot ${h1} = ${kT(S)}$ см².`,
    };
  }
}

/** Площа за трьома сторонами: кут 60° чи 120° — за теоремою косинусів. */
const TRIIKY: [number, number, number, number][] = [
  [3, 8, 7, 60], [5, 8, 7, 60], [6, 16, 14, 60], [8, 15, 13, 60], [10, 16, 14, 60], [9, 24, 21, 60], [15, 24, 21, 60], [16, 21, 19, 60],
  [5, 16, 19, 120], [6, 10, 14, 120], [7, 8, 13, 120], [12, 20, 28, 120], [14, 16, 26, 120], [11, 24, 31, 120],
];
function tryStorony(r: Vypadok): TrenZavdannia {
  const [a, b, c, g] = r.vybir(TRIIKY);
  const S = ploshcha(a * b, g, 2)!;
  const storony = r.peremishaty([a, b, c]);
  const chys = a * a + b * b - c * c;
  return {
    pytannia: `Сторони трикутника $${storony.join('$ см, $')}$ см. Знайди його площу.`,
    ...vidpovidPloshchi(S),
    pidkazka: `Знайди за теоремою косинусів кут, що лежить проти сторони $${c}$ см, а потім $S = \\frac{1}{2}ab\\sin\\gamma$.`,
    rozviazok: `Кут $\\gamma$ проти сторони $${c}$: $\\cos\\gamma = \\frac{${a * a} + ${b * b} - ${c * c}}{2 \\cdot ${a} \\cdot ${b}} = \\frac{${chys}}{${2 * a * b}}$, тобто $${g === 60 ? '\\frac{1}{2}' : '-\\frac{1}{2}'}$, і $\\gamma = ${g}°$. $S = \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot \\frac{\\sqrt{3}}{2} = ${kT(S)}$ см².`,
  };
}

export default {
  rivni: ['як у прикладі', 'кут не між сторонами, сторона і кут за площею', 'висоти, три сторони, задачі навпаки'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([trykutnyk, trykutnyk, (x: Vypadok) => paralelohram(x), rivnostoronnii, formula])(r);
    if (riven === 2) return r.vybir([(x: Vypadok) => trykutnyk(x, [120, 135, 150]), storonaZaPloshcheiu, kutZaPloshcheiu, neToiKut, diahonali])(r);
    return r.vybir([rivnobedrenyi, rivnostoronniiNavpaky, paralelohramVysoty, tryStorony, kutZaPloshcheiu, diahonali])(r);
  },
} satisfies Henerator;
