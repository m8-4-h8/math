// Теорема синусів (Істер, геометрія 9, § 12): a / sin α = b / sin β = 2R. Сторона за стороною і двома кутами (кути
// 30°…150° з табличними синусами, сторони з коренями k√2, k√3), спершу третій кут, радіус описаного кола і сторона за
// радіусом, запис теореми (сторона — проти кута), кут за двома сторонами (один чи два розв'язки: sin φ = sin(180° − φ)),
// синуси десятковими дробами, проти більшого кута — більша сторона, діагональ рівнобічної трапеції за радіусом,
// радіус за двома сторонами й кутом між ними (спершу теорема косинусів).
import { des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { trykutnykZaKutamy } from '../trykutnyky.ts';
import { kolo } from '../kolo.ts';

const LITERY = ['А', 'Б', 'В', 'Г'];
const VIKNO = '$\\square$';
const NAZVY = [['A', 'B', 'C'], ['K', 'L', 'M'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['P', 'Q', 'R'], ['S', 'T', 'K']];
const KUTY = [30, 45, 60, 90, 120, 135, 150];
/** sin φ = √p / 2, тобто 2 sin φ = √p. */
const P: Record<number, number> = { 30: 1, 45: 2, 60: 3, 90: 4, 120: 3, 135: 2, 150: 1 };
const SIN_T = ['', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'];
const DVA_SIN = ['', '1', '\\sqrt{2}', '\\sqrt{3}', '2'];
/** Гострий (або прямий) кут із синусом √p / 2. */
const HOSTRYI = ['', 30, 45, 60, 90];

// ——— Довжини виду k√u ———

interface Dovzh {
  k: number;
  u: number;
}
const dT = ({ k, u }: Dovzh) => (u === 1 ? `${k}` : `${k === 1 ? '' : k}\\sqrt{${u}}`);
const dP = ({ k, u }: Dovzh) => (u === 1 ? `${k}` : `${k === 1 ? '' : k}√${u}`);
const rivni = (a: Dovzh, b: Dovzh) => a.k === b.k && a.u === b.u;

/** s = t² · w, w без квадратів. */
function rozklasty(s: number): [number, number] {
  for (let f = Math.floor(Math.sqrt(s)); f > 1; f--) if (s % (f * f) === 0) return [f, s / (f * f)];
  return [1, s];
}
/** d · √p (без обмежень). */
function mnozhyty(d: Dovzh, p: number): Dovzh {
  const [t, w] = rozklasty(d.u * p);
  return { k: d.k * t, u: w };
}
/** d · √pV / √pN, якщо вийде k√u з цілим k і u ∈ {1, 2, 3}. */
function perevesty(d: Dovzh, pV: number, pN: number): Dovzh | null {
  const [t, w] = rozklasty(d.u * pV * pN);
  const chys = d.k * t;
  if (chys % pN || w > 3) return null;
  return { k: chys / pN, u: w };
}
/** Кроки від N / √pN до відповіді x (з позбавленням від кореня в знаменнику). */
function sproshchennia(N: Dovzh, pN: number, x: Dovzh): string[] {
  const kroky = [pN === 1 ? dT(N) : `\\frac{${dT(N)}}{${DVA_SIN[pN]}}`];
  if ((pN === 2 || pN === 3) && N.u % pN !== 0) kroky.push(`\\frac{${dT(mnozhyty(N, pN))}}{${pN}}`);
  kroky.push(dT(x));
  return kroky.filter((k, i) => k !== kroky[i - 1]);
}
/** Відповідь-довжина: ціла — у поле з «см», з коренем — число у віконці. */
function vidpovidDovzh(d: Dovzh, nazva: string): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome' | 'odynytsi'> {
  return d.u === 1 ? { vidpovid: d.k, odynytsi: 'см' } : { vyraz: `$${nazva} = \\square\\sqrt{${d.u}}$ см`, vidpovid: d.k, nevidome: VIKNO };
}
const vidrizok = (r: Vypadok, a: string, b: string) => (r.shans() ? a + b : b + a);
/** Назва трикутника (букви у звичному порядку) і його вершини в довільних ролях. */
function nazva(r: Vypadok): [string, string, string, string] {
  const n = r.vybir(NAZVY);
  const [a, b, c] = r.peremishaty(n);
  return [n.join(''), a, b, c];
}

// ——— Малюнки ———

/**
 * Трикутник XYZ, вписаний у коло: справжні кути γ при Z і α при X (дуга XY — 2γ, дуга YZ — 2α), підписи сторони XY,
 * радіуса і кутів. Якщо γ тупий, трикутник у колі виходить вузькою смужкою біля хорди й підписи налазять один на
 * одного — тоді малюємо сам трикутник (радіус лишається в умові).
 */
function koloZTrykutnykom(
  r: Vypadok,
  [X, Y, Z]: string[],
  gamma: number,
  o: { st: string; R: string; kutZ?: string; kutX?: string; kutY?: string; alfa?: number },
) {
  const alfa = o.alfa ?? Math.round((180 - gamma) * r.vybir([0.3, 0.4, 0.5, 0.6, 0.7]));
  if (gamma > 90)
    return trykutnykZaKutamy(
      [
        { l: X, kut: alfa, pidpys: o.kutX },
        { l: Y, kut: 180 - gamma - alfa, pidpys: o.kutY },
        { l: Z, kut: gamma, pidpys: o.kutZ, st: o.st },
      ],
      r.shans(),
    );
  const pov = r.vybir([-15, 0, 15]);
  const kuty = [
    { v: Z, a: X, b: Y, pidpys: o.kutZ },
    { v: X, a: Y, b: Z, pidpys: o.kutX },
    { v: Y, a: Z, b: X, pidpys: o.kutY },
  ].filter((k) => k.pidpys);
  return kolo({
    naKoli: { [X]: 270 - gamma + pov, [Y]: 270 + gamma + pov, [Z]: 270 + gamma + 2 * alfa + pov },
    mnohokutnyk: [X, Y, Z],
    // Радіус ведемо до вершини, кут при якій не підписано (інакше лінія ріже підпис кута). При прямому куті центр —
    // середина XY, радіус ліг би на сторону: його не малюємо, R — в умові.
    vidrizky: [
      { a: X, b: Y, pidpys: o.st, k: o.st === '?' ? 4 : 1, vid: Z },
      ...(gamma === 90 ? [] : [{ a: 'O', b: o.kutZ ? (o.kutX ? Y : X) : Z, shtrykh: true, pidpys: o.R, vid: o.kutZ ? Z : Y }]),
    ],
    kuty,
  });
}

// ——— Рівень 1 ———

/** Сторона проти кута β за стороною проти кута α (третій кут — дано або ні). */
function storona(r: Vypadok, tretii: boolean): TrenZavdannia {
  for (;;) {
    const [al, be] = [r.vybir(KUTY), r.vybir(KUTY)];
    if (al === be || al + be >= 180) continue;
    const ga = 180 - al - be;
    const d: Dovzh = { k: r.chyslo(2, 12), u: r.vybir([1, 1, 2, 3]) };
    const x = perevesty(d, P[be], P[al]);
    if (!x || x.k > 40 || rivni(x, d) || (x.u > 1 && x.k === 1)) continue;
    // Вершини: A — кут α (проти даної сторони), B — кут β (проти шуканої), C — третій кут.
    const [T, A, B, C] = nazva(r);
    const dana = vidrizok(r, B, C);
    const shukana = vidrizok(r, A, C);
    // У «третьому» випадку одного з кутів α, β не дано — його знаходимо через суму кутів.
    const nemaie = tretii ? r.vybir(['A', 'B']) : '';
    const vidomi = [
      nemaie !== 'A' ? `$\\angle ${A} = ${al}°$` : '',
      nemaie !== 'B' ? `$\\angle ${B} = ${be}°$` : '',
      tretii ? `$\\angle ${C} = ${ga}°$` : '',
    ].filter(Boolean);
    const shukanyiKut = nemaie === 'A' ? A : B;
    const krokKuta = tretii
      ? `Спершу третій кут: $\\angle ${shukanyiKut} = 180° - ${nemaie === 'A' ? be : al}° - ${ga}° = ${nemaie === 'A' ? al : be}°$. `
      : '';
    const kroky = [`\\frac{${dT(d)} \\cdot ${SIN_T[P[be]]}}{${SIN_T[P[al]]}}`, ...sproshchennia(mnozhyty(d, P[be]), P[al], x)];
    return {
      pytannia: `У трикутнику $${T}$ відомо: $${dana} = ${dT(d)}$ см, ${r.peremishaty(vidomi).join(', ')}. Знайди $${shukana}$.`,
      malunok: trykutnykZaKutamy([
        { l: A, kut: al, pidpys: nemaie === 'A' ? undefined : `${al}°`, st: `${dP(d)} см` },
        { l: B, kut: be, pidpys: nemaie === 'B' ? undefined : `${be}°`, st: '?' },
        { l: C, kut: ga, pidpys: tretii ? `${ga}°` : undefined },
      ], r.shans()),
      ...vidpovidDovzh(x, shukana),
      pidkazka: tretii
        ? `Сторона $${shukana}$ лежить проти кута $${B}$, а $${dana}$ — проти кута $${A}$. Кута $${shukanyiKut}$ не дано: знайди його із суми кутів трикутника.`
        : `Сторона $${shukana}$ лежить проти кута $${B}$, а $${dana}$ — проти кута $${A}$: $\\frac{${shukana}}{\\sin ${B}} = \\frac{${dana}}{\\sin ${A}}$.`,
      rozviazok:
        krokKuta +
        `За теоремою синусів $\\frac{${shukana}}{\\sin ${B}} = \\frac{${dana}}{\\sin ${A}}$, тому ` +
        `$${shukana} = \\frac{${dana} \\cdot \\sin ${B}}{\\sin ${A}} = ${kroky.join(' = ')}$ см.`,
    };
  }
}
const storonaPriamo = (r: Vypadok) => storona(r, false);
const storonaTretii = (r: Vypadok) => storona(r, true);

/** Радіус описаного кола за стороною і протилежним кутом (або сторона за радіусом). */
function radius(r: Vypadok): TrenZavdannia {
  const [T, X, Y, Z] = nazva(r);
  const XY = vidrizok(r, X, Y);
  const ga = r.vybir(KUTY);
  const p = P[ga];
  if (r.shans(0.55)) {
    // Дано сторону — шукаємо R = XY / (2 sin Z).
    for (;;) {
      const d: Dovzh = { k: r.chyslo(2, 14), u: r.vybir([1, 1, 2, 3]) };
      const R = perevesty(d, 1, p);
      if (!R || R.k > 30 || (R.u > 1 && R.k === 1)) continue;
      return {
        pytannia: `У трикутнику $${T}$ відомо: $${XY} = ${dT(d)}$ см, $\\angle ${Z} = ${ga}°$. Знайди радіус кола, описаного навколо трикутника.`,
        malunok: koloZTrykutnykom(r, [X, Y, Z], ga, { st: `${dP(d)} см`, R: '?', kutZ: `${ga}°` }),
        ...vidpovidDovzh(R, 'R'),
        pidkazka: `Наслідок з теореми синусів: $\\frac{${XY}}{\\sin ${Z}} = 2R$ — сторона лежить проти кута $${Z}$.`,
        rozviazok: `$\\frac{${XY}}{\\sin ${Z}} = 2R$, тому $R = \\frac{${XY}}{2 \\sin ${Z}} = \\frac{${dT(d)}}{2 \\cdot ${SIN_T[p]}} = ${sproshchennia(d, p, R).join(' = ')}$ см.`,
      };
    }
  }
  // Дано радіус — шукаємо сторону XY = 2R · sin Z = R√p.
  const R = r.chyslo(2, 15);
  const x = mnozhyty({ k: R, u: 1 }, p);
  return {
    pytannia: `Радіус кола, описаного навколо трикутника $${T}$, дорівнює ${R} см, $\\angle ${Z} = ${ga}°$. Знайди сторону $${XY}$.`,
    malunok: koloZTrykutnykom(r, [X, Y, Z], ga, { st: '?', R: `${R} см`, kutZ: `${ga}°` }),
    ...vidpovidDovzh(x, XY),
    pidkazka: `$\\frac{${XY}}{\\sin ${Z}} = 2R$, тож $${XY} = 2R \\cdot \\sin ${Z}$.`,
    rozviazok: `$${XY} = 2R \\cdot \\sin ${Z} = 2 \\cdot ${R} \\cdot ${SIN_T[p]} = ${dT(x)}$ см.`,
  };
}

/** Яка рівність правильна: сторона ділиться на синус протилежного кута. */
function zapysTeoremy(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    // Трикутник з буквами: сторони й кути.
    const [T, X, Y, Z] = nazva(r);
    const sides: [string, string][] = [
      [vidrizok(r, X, Y), Z],
      [vidrizok(r, Y, Z), X],
      [vidrizok(r, X, Z), Y],
    ];
    const [[s1, k1], [s2, k2]] = r.peremishaty(sides);
    const kuty = [X, Y, Z];
    const vsi: { t: string; prav: boolean }[] = [];
    for (const v1 of kuty)
      for (const v2 of kuty)
        if (v1 !== v2) vsi.push({ t: `\\frac{${s1}}{\\sin ${v1}} = \\frac{${s2}}{\\sin ${v2}}`, prav: v1 === k1 && v2 === k2 });
    const zapysy = r.peremishaty([vsi.find((z) => z.prav)!, ...r.peremishaty(vsi.filter((z) => !z.prav)).slice(0, 3)]);
    const i = zapysy.findIndex((z) => z.prav);
    return {
      pytannia: `Яка рівність правильна для трикутника $${T}$?\n${zapysy.map((z, j) => `${LITERY[j]}) $${z.t}$`).join('\n')}`,
      vidpovid: LITERY[i],
      varianty: LITERY,
      pidkazka: 'У теоремі синусів сторону ділять на синус кута, що лежить проти неї, — тобто при вершині, якої в назві сторони немає.',
      rozviazok: `${LITERY[i]}): проти сторони $${s1}$ лежить кут $${k1}$, проти сторони $${s2}$ — кут $${k2}$.`,
    };
  }
  // Як у підручнику: проти сторони a лежить кут α, проти b — кут β.
  let al: number;
  let be: number;
  do {
    al = 5 * r.chyslo(4, 24);
    be = 5 * r.chyslo(4, 24);
  } while (al === be || al + be >= 175);
  const a = `\\sin ${al}°`;
  const b = `\\sin ${be}°`;
  const pravylni = [`\\frac{a}{${a}} = \\frac{b}{${b}}`, `a \\cdot ${b} = b \\cdot ${a}`, `\\frac{a}{b} = \\frac{${a}}{${b}}`, `\\frac{${a}}{a} = \\frac{${b}}{b}`];
  const khybni = [`\\frac{a}{${b}} = \\frac{b}{${a}}`, `a \\cdot ${a} = b \\cdot ${b}`, `\\frac{a}{b} = \\frac{${b}}{${a}}`, `\\frac{${a}}{b} = \\frac{${b}}{a}`];
  const zapysy = r.peremishaty([{ t: r.vybir(pravylni), prav: true }, ...r.peremishaty(khybni).slice(0, 3).map((t) => ({ t, prav: false }))]);
  const i = zapysy.findIndex((z) => z.prav);
  return {
    pytannia: `У трикутнику проти сторони $a$ лежить кут $${al}°$, а проти сторони $b$ — кут $${be}°$. Яка рівність правильна?\n${zapysy.map((z, j) => `${LITERY[j]}) $${z.t}$`).join('\n')}`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka: `Почни з теореми синусів $\\frac{a}{${a}} = \\frac{b}{${b}}$ і перевір кожну рівність: чи виходить вона з цієї пропорції?`,
    rozviazok: `${LITERY[i]}): за теоремою синусів $\\frac{a}{${a}} = \\frac{b}{${b}}$, а в пропорції можна переставляти крайні й середні члени. В інших рівностях синус «не того» кута.`,
  };
}

// ——— Рівень 2 ———

/** Кут проти сторони b за сторонами a, b і кутом α проти a: sin β = b · sin α / a. Один або два розв'язки. */
function kut(r: Vypadok): TrenZavdannia {
  const dva = r.shans(0.45);
  for (;;) {
    const al = r.vybir(KUTY);
    const pB = r.vybir([1, 2, 3, 4]);
    const b0 = HOSTRYI[pB];
    const kandydaty = [b0, 180 - b0].filter((b, i, s) => s.indexOf(b) === i && al + b < 180);
    if (!kandydaty.length || (kandydaty.length === 2) !== dva) continue;
    const a: Dovzh = { k: r.chyslo(1, 12), u: r.vybir([1, 1, 2, 3]) };
    const b = perevesty(a, pB, P[al]);
    if (!b || b.k > 30 || rivni(a, b) || (a.k === 1 && a.u === 1)) continue;
    const [T, A, B, C] = nazva(r);
    const BC = vidrizok(r, B, C); // проти A
    const AC = vidrizok(r, A, C); // проти B
    const vidp = kandydaty.length === 2 ? [`${b0} або ${180 - b0}`, `${180 - b0} або ${b0}`] : [kandydaty[0]];
    const druhyi = 180 - b0;
    const pro2 =
      b0 === 90
        ? 'Синус дорівнює 1 лише в прямого кута.'
        : al + druhyi < 180
          ? `Такий синус мають кути $${b0}°$ і $180° - ${b0}° = ${druhyi}°$. Обидва підходять: $${al}° + ${druhyi}° = ${al + druhyi}° < 180°$, тож задача має два розв'язки.`
          : `Такий синус мають кути $${b0}°$ і $${druhyi}°$, але $${al}° + ${druhyi}° = ${al + druhyi}°$ — це не менше за $180°$, тож кут $${druhyi}°$ не підходить.`;
    return {
      pytannia: `У трикутнику $${T}$ відомо: $${BC} = ${dT(a)}$ см, $${AC} = ${dT(b)}$ см, $\\angle ${A} = ${al}°$. Знайди кут $${B}$. Якщо можливих значень два, запиши обидва через «або».`,
      vidpovid: vidp,
      pokaz: kandydaty.length === 2 ? `$${b0}°$ або $${druhyi}°$` : `$${kandydaty[0]}°$`,
      pidkazka: `Знайди $\\sin ${B}$ з рівності $\\frac{${AC}}{\\sin ${B}} = \\frac{${BC}}{\\sin ${A}}$. Згадай: $\\sin(180° - \\varphi) = \\sin \\varphi$, і сума двох кутів трикутника менша за $180°$.`,
      rozviazok:
        `$\\sin ${B} = \\frac{${AC} \\cdot \\sin ${A}}{${BC}} = \\frac{${dT(b)} \\cdot ${SIN_T[P[al]]}}{${dT(a)}} = ${SIN_T[pB]}$. ` + pro2,
    };
  }
}

/** Кут проти сторони за відношенням сторони до радіуса: sin φ = a / (2R). Два розв'язки (крім 90°). */
function kutZaRadiusom(r: Vypadok): TrenZavdannia {
  const p = r.vybir([1, 1, 2, 2, 3, 3, 4]);
  const b0 = HOSTRYI[p];
  const vidp = b0 === 90 ? [90] : [`${b0} або ${180 - b0}`, `${180 - b0} або ${b0}`];
  const R = r.chyslo(2, 12);
  const a = mnozhyty({ k: R, u: 1 }, p);
  const umova =
    p === 1 && r.shans()
      ? 'Сторона трикутника дорівнює радіусу описаного навколо нього кола.'
      : `Сторона трикутника дорівнює ${dT(a).includes('\\') ? `$${dT(a)}$` : a.k} см, а радіус описаного навколо нього кола — ${R} см.`;
  return {
    pytannia: `${umova} Знайди кут, що лежить проти цієї сторони. Якщо можливих значень два, запиши обидва через «або».`,
    vidpovid: vidp,
    pokaz: b0 === 90 ? '$90°$' : `$${b0}°$ або $${180 - b0}°$`,
    pidkazka: 'З $\\frac{a}{\\sin \\alpha} = 2R$ маємо $\\sin \\alpha = \\frac{a}{2R}$. Згадай, які кути від $0°$ до $180°$ мають такий синус.',
    rozviazok:
      `$\\sin \\alpha = \\frac{a}{2R} = ${umova.startsWith('Сторона трикутника дорівнює радіусу') ? '\\frac{R}{2R}' : `\\frac{${dT(a)}}{2 \\cdot ${R}}`} = ${SIN_T[p]}$. ` +
      (b0 === 90 ? 'Синус дорівнює 1 лише в прямого кута: $\\alpha = 90°$.' : `Такий синус мають кути $${b0}°$ і $${180 - b0}°$ — підходить кожен (інші кути трикутника можуть бути будь-якими).`),
  };
}

/** Синуси десятковими дробами (як 12.3, 12.4). */
function desiatkovi(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    // sin A, sin B, a → b.
    for (;;) {
      const [s1, s2] = r.rizni(2, 1, 9);
      const t = r.chyslo(1, 6);
      const [a, b] = [s1 * t, s2 * t];
      if (a < 2 || b > 60) continue;
      const nab = a * s2; // a · sin B · 10
      return {
        pytannia: `У трикутнику $ABC$: $\\sin A = ${tdes(s1, 1)}$, $\\sin B = ${tdes(s2, 1)}$, $a = ${a}$ см. Знайди сторону $b$.`,
        vidpovid: b,
        odynytsi: 'см',
        pidkazka: 'Сторона $b$ лежить проти кута $B$: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$.',
        rozviazok: `$b = \\frac{a \\cdot \\sin B}{\\sin A}$, тобто $b = ${a} \\cdot ${tdes(s2, 1)} : ${tdes(s1, 1)} = ${tdes(nab, 1)} : ${tdes(s1, 1)} = ${b}$ см.`,
      };
    }
  }
  // a, b, sin A → sin B.
  for (;;) {
    const a = r.chyslo(2, 12);
    const b = r.krim(2, 15, [a]);
    const s = r.chyslo(1, 9);
    const sto = (b * s * 10) / a; // sin B · 100
    if (!Number.isInteger(sto) || sto >= 100) continue;
    return {
      pytannia: `У трикутнику $ABC$: $a = ${a}$ см, $b = ${b}$ см, $\\sin A = ${tdes(s, 1)}$. Знайди $\\sin B$.`,
      vidpovid: des(sto, 2),
      pidkazka: 'З теореми синусів $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$ виходить $\\sin B = \\frac{b \\cdot \\sin A}{a}$.',
      rozviazok: `$\\sin B = \\frac{b \\cdot \\sin A}{a}$, тобто $${b} \\cdot ${tdes(s, 1)} : ${a} = ${tdes(b * s, 1)} : ${a} = ${tdes(sto, 2)}$.`,
    };
  }
}

/** Проти більшого кута лежить більша сторона. */
function naibilsha(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [T, A, B, C] = nazva(r);
    const al = r.chyslo(20, 110);
    const be = r.chyslo(20, 110);
    const ga = 180 - al - be;
    if (ga < 15 || new Set([al, be, ga]).size < 3) continue;
    const menshu = r.shans(0.35);
    const kuty = [al, be, ga];
    const i = kuty.indexOf(menshu ? Math.min(...kuty) : Math.max(...kuty));
    const proty = [`${B}${C}`, `${A}${C}`, `${A}${B}`];
    return {
      pytannia: `У трикутнику $${T}$: $\\angle ${A} = ${al}°$, $\\angle ${B} = ${be}°$. Яка сторона ${menshu ? 'найменша' : 'найбільша'}?`,
      vidpovid: proty[i],
      varianty: [`${A}${B}`, `${B}${C}`, `${A}${C}`],
      pidkazka: `Знайди третій кут. За теоремою синусів проти ${menshu ? 'меншого' : 'більшого'} кута лежить ${menshu ? 'менша' : 'більша'} сторона.`,
      rozviazok: `$\\angle ${C} = 180° - ${al}° - ${be}° = ${ga}°$. ${menshu ? 'Найменший' : 'Найбільший'} кут — $\\angle ${[A, B, C][i]} = ${kuty[i]}°$, проти нього лежить сторона $${proty[i]}$.`,
    };
  }
}

// ——— Рівень 3 ———

/** Радіус за двома сторонами й кутом між ними: спершу третя сторона за теоремою косинусів. */
const VYPADKY: { a: Dovzh; b: number; kut: number; c: number; R: Dovzh }[] = [];
for (let a = 1; a <= 12; a++)
  for (let b = 2; b <= 16; b++)
    for (const [u, kut, c2] of [
      [1, 60, a * a + b * b - a * b],
      [1, 120, a * a + b * b + a * b],
      [1, 90, a * a + b * b],
      [2, 45, 2 * a * a + b * b - 2 * a * b],
      [2, 135, 2 * a * a + b * b + 2 * a * b],
      [3, 30, 3 * a * a + b * b - 3 * a * b],
      [3, 150, 3 * a * a + b * b + 3 * a * b],
    ] as const) {
      const c = Math.sqrt(c2);
      if (!Number.isInteger(c) || c > 30 || (u === 1 && a >= b) || c === b || c === a) continue;
      const R = perevesty({ k: c, u: 1 }, 1, P[kut]);
      if (R) VYPADKY.push({ a: { k: a, u }, b, kut, c, R });
    }

function radiusDviStorony(r: Vypadok): TrenZavdannia {
  const { a, b, kut: ga, c, R } = r.vybir(VYPADKY);
  const [T, X, Y, Z] = nazva(r);
  const [ZX, ZY] = [vidrizok(r, Z, X), vidrizok(r, Z, Y)];
  const a2 = a.u * a.k * a.k;
  const dob = c * c - a2 - b * b; // −2ab·cos γ
  const kvA = a.u === 1 ? `${a.k}^2` : `(${dT(a)})^2`;
  const cosT = { 30: '\\frac{\\sqrt{3}}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{1}{2}', 90: '0', 120: '(-\\frac{1}{2})', 135: '(-\\frac{\\sqrt{2}}{2})', 150: '(-\\frac{\\sqrt{3}}{2})' }[ga];
  const p = P[ga];
  // Справжній кут при X (проти ZY) — лише для форми малюнка.
  const kutX = (Math.acos((b * b + c * c - a2) / (2 * b * c)) * 180) / Math.PI;
  const kosynusy =
    ga === 90
      ? `$${X}${Y}^2 = ${b}^2 + ${kvA}$ (теорема Піфагора), тобто ${b * b} + ${a2} = ${c * c}`
      : `$${X}${Y}^2 = ${b}^2 + ${kvA} - 2 \\cdot ${b} \\cdot ${dT(a)} \\cdot ${cosT}$, тобто ${b * b} + ${a2} ${dob < 0 ? '−' : '+'} ${Math.abs(dob)} = ${c * c}`;
  return {
    pytannia: `У трикутнику $${T}$ відомо: $${ZX} = ${b}$ см, $${ZY} = ${dT(a)}$ см, $\\angle ${Z} = ${ga}°$. Знайди радіус кола, описаного навколо трикутника.`,
    malunok: trykutnykZaKutamy([
      { l: X, kut: kutX, st: `${dP(a)} см` },
      { l: Y, kut: 180 - kutX - ga, st: `${b} см` },
      { l: Z, kut: ga, pidpys: `${ga}°` },
    ], r.shans()),
    ...vidpovidDovzh(R, 'R'),
    pidkazka: `Радіус дає сторона проти відомого кута: $\\frac{${X}${Y}}{\\sin ${Z}} = 2R$. Сторону $${X}${Y}$ спершу знайди за теоремою косинусів.`,
    rozviazok:
      `${kosynusy}, $${X}${Y} = ${c}$ см. ` +
      `$R = \\frac{${X}${Y}}{2 \\sin ${Z}} = \\frac{${c}}{2 \\cdot ${SIN_T[p]}} = ${sproshchennia({ k: c, u: 1 }, p, R).join(' = ')}$ см.`,
  };
}

/** Сторона за радіусом і двома кутами: спершу третій кут. */
function radiusIKuty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const ga = r.vybir(KUTY);
    const al = 5 * r.chyslo(2, 30);
    const be = 180 - ga - al;
    if (be < 10 || al === be || al === ga || be === ga) continue;
    const R = r.chyslo(2, 14);
    const x = mnozhyty({ k: R, u: 1 }, P[ga]);
    const [T, X, Y, Z] = nazva(r);
    const XY = vidrizok(r, X, Y);
    return {
      pytannia: `У трикутнику $${T}$: $\\angle ${X} = ${al}°$, $\\angle ${Y} = ${be}°$, а радіус описаного кола дорівнює ${R} см. Знайди сторону $${XY}$.`,
      malunok: koloZTrykutnykom(r, [X, Y, Z], ga, { st: '?', R: `${R} см`, kutX: `${al}°`, kutY: `${be}°`, alfa: al }),
      ...vidpovidDovzh(x, XY),
      pidkazka: `Сторона $${XY}$ лежить проти кута $${Z}$. Знайди його, а тоді $${XY} = 2R \\cdot \\sin ${Z}$.`,
      rozviazok: `$\\angle ${Z} = 180° - ${al}° - ${be}° = ${ga}°$. $${XY} = 2R \\cdot \\sin ${Z} = 2 \\cdot ${R} \\cdot ${SIN_T[P[ga]]} = ${dT(x)}$ см.`,
    };
  }
}

/** Діагональ рівнобічної трапеції за радіусом описаного кола і кутом трапеції. */
function trapetsiia(r: Vypadok): TrenZavdannia {
  const fi = r.vybir([30, 45, 60, 120, 135, 150]);
  const p = P[fi];
  const R = r.chyslo(2, 12);
  const d = mnozhyty({ k: R, u: 1 }, p);
  const tupyi = fi > 90;
  // Вершини A, D — більша основа (знизу), B, C — менша. Гострий кут — при A, тупий — при B.
  const malunok = kolo({
    naKoli: { A: 205, D: 335, C: 60, B: 120 },
    mnohokutnyk: ['A', 'B', 'C', 'D'],
    vidrizky: [tupyi ? { a: 'A', b: 'C', pidpys: '?', k: 4, t: 0.3, vid: 'B' } : { a: 'B', b: 'D', pidpys: '?', k: 4, t: 0.3, vid: 'A' }, { a: 'O', b: tupyi ? 'D' : 'C', shtrykh: true, pidpys: `${R} см` }],
    kuty: [tupyi ? { v: 'B', a: 'C', b: 'A', pidpys: `${fi}°` } : { v: 'A', a: 'B', b: 'D', pidpys: `${fi}°` }],
  });
  const [diag, vershyna, trykutnyk3] = tupyi ? ['AC', 'B', 'ABC'] : ['BD', 'A', 'ABD'];
  return {
    pytannia: `Навколо рівнобічної трапеції $ABCD$ (основи $AD$ і $BC$) описано коло радіуса ${R} см, $\\angle ${vershyna} = ${fi}°$. Знайди діагональ $${diag}$.`,
    malunok,
    ...vidpovidDovzh(d, diag),
    pidkazka: `Це коло описане й навколо трикутника $${trykutnyk3}$. У ньому діагональ $${diag}$ лежить проти кута $${vershyna}$.`,
    rozviazok: `Коло описане навколо трикутника $${trykutnyk3}$, і $${diag}$ лежить проти кута $${vershyna}$: $${diag} = 2R \\cdot \\sin ${vershyna} = 2 \\cdot ${R} \\cdot ${SIN_T[p]} = ${dT(d)}$ см.`,
  };
}

export default {
  rivni: ['як у прикладі', 'третій кут і два розв\'язки', 'радіус і задачі на два кроки'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([storonaPriamo, storonaPriamo, radius, zapysTeoremy])(r);
    if (riven === 2) return r.vybir([storonaTretii, kut, kut, kutZaRadiusom, desiatkovi, naibilsha])(r);
    return r.vybir([radiusDviStorony, radiusIKuty, trapetsiia, kut, storonaTretii])(r);
  },
} satisfies Henerator;
