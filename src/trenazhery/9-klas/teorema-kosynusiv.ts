// Теорема косинусів (Істер, геометрія 9, § 11): сторона за двома сторонами й кутом між ними (60°, 90°, 120°, а також
// 45°, 135°, 30°, 150° зі стороною a√2 чи a√3), запис теореми для іншої сторони (кут — проти сторони), косинус кута за
// трьома сторонами, вид трикутника за знаком a² + b² − c² (найбільша сторона), невідома сторона через квадратне
// рівняння, діагоналі паралелограма (d₁² + d₂² = 2(a² + b²)), медіана за трьома сторонами.
import { rivnyiDrib, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { kutyTrykutnyka, type Forma } from '../trykutnyky.ts';

const LITERY = ['А', 'Б', 'В', 'Г'];
const VYDY = ['гострокутний', 'прямокутний', 'тупокутний'];
const NAZVY = [['A', 'B', 'C'], ['K', 'L', 'M'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['P', 'Q', 'R']];
const tsile = (n: number) => Number.isInteger(Math.sqrt(n));

/** Цілі випадки c² = a² + b² − 2ab·cos γ. Сторона a може бути з коренем: a√2 (кути 45°, 135°) чи a√3 (30°, 150°). */
interface Vypadok3 {
  a: number;
  korin: 1 | 2 | 3;
  b: number;
  kut: number;
  c: number;
}
const VYPADKY: Vypadok3[] = [];
for (let a = 1; a <= 16; a++)
  for (let b = 1; b <= 20; b++) {
    const dodaty = (korin: 1 | 2 | 3, kut: number, c2: number) => {
      const c = Math.sqrt(c2);
      if (Number.isInteger(c) && c <= 30) VYPADKY.push({ a, korin, b, kut, c });
    };
    if (a < b && b <= 16) {
      dodaty(1, 60, a * a + b * b - a * b);
      dodaty(1, 90, a * a + b * b);
      dodaty(1, 120, a * a + b * b + a * b);
    }
    if (a <= 12) {
      // a√2 і b: c² = 2a² + b² ∓ 2ab; a√3 і b: c² = 3a² + b² ∓ 3ab. Без «рівнобедрених» c = b і c = b/2.
      for (const [korin, kut, c2] of [
        [2, 45, 2 * a * a + b * b - 2 * a * b],
        [2, 135, 2 * a * a + b * b + 2 * a * b],
        [3, 30, 3 * a * a + b * b - 3 * a * b],
        [3, 150, 3 * a * a + b * b + 3 * a * b],
      ] as const) {
        const c = Math.sqrt(c2);
        if (c !== b && 2 * c !== b && c !== a) dodaty(korin, kut, c2);
      }
    }
  }

const COS: Record<number, string> = {
  30: '\\frac{\\sqrt{3}}{2}',
  45: '\\frac{\\sqrt{2}}{2}',
  60: '\\frac{1}{2}',
  90: '0',
  120: '-\\frac{1}{2}',
  135: '-\\frac{\\sqrt{2}}{2}',
  150: '-\\frac{\\sqrt{3}}{2}',
};
const storonaT = (a: number, korin: number) => (korin === 1 ? `${a}` : `${a === 1 ? '' : a}\\sqrt{${korin}}`);
const forma = (kut: number): Forma => (kut > 90 ? 'tupokutnyi' : kut === 90 ? 'priamokutnyi' : 'hostrokutnyi');

/** Сторона проти кута Z за сторонами ZX = b і ZY = a (a може бути з коренем). */
function storona(r: Vypadok, v: Vypadok3): TrenZavdannia {
  const { a: pa, korin, b: pb, kut, c } = v;
  const [X, Y, Z] = r.peremishaty(r.vybir(NAZVY));
  const aT = storonaT(pa, korin); // сторона ZY (може бути з коренем), ZX = pb
  const a2 = korin * pa * pa;
  const dodanok = c * c - a2 - pb * pb; // −2ab·cos γ
  const kvadratA = korin === 1 ? `${pa}^2` : `(${aT})^2`;
  const cosT = COS[kut].startsWith('-') ? `(${COS[kut]})` : COS[kut];
  const chysla =
    kut === 90
      ? `$${pb}^2 + ${kvadratA} = ${pb * pb} + ${a2} = ${c * c}$`
      : `$${pb}^2 + ${kvadratA} - 2 \\cdot ${pb} \\cdot ${aT} \\cdot ${cosT} = ${pb * pb} + ${a2} ${dodanok < 0 ? '-' : '+'} ${Math.abs(dodanok)} = ${c * c}$`;
  return {
    pytannia: `У трикутнику $${X}${Y}${Z}$ відомо: $${Z}${X} = ${pb}$ см, $${Z}${Y} = ${aT}$ см, $\\angle ${Z} = ${kut}°$. Знайди сторону $${X}${Y}$.`,
    malunok: kutyTrykutnyka({
      forma: forma(kut),
      litery: [X, Z, Y],
      pidpysy: [undefined, `${kut}°`, undefined],
      pidpysySt: [`${pb} см`, `${korin === 1 ? pa : `${pa === 1 ? '' : pa}√${korin}`} см`, '?'],
      priamyi: kut === 90,
    }),
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: `Сторона $${X}${Y}$ лежить проти кута $${Z}$: $${X}${Y}^2 = ${Z}${X}^2 + ${Z}${Y}^2 - 2 \\cdot ${Z}${X} \\cdot ${Z}${Y} \\cdot \\cos ${Z}$. Згадай, чому дорівнює $\\cos ${kut}°$.`,
    rozviazok:
      (kut === 90 ? 'Кут прямий — це теорема Піфагора: ' : `За теоремою косинусів, $\\cos ${kut}° = ${COS[kut]}$: `) +
      `${chysla}. Отже, $${X}${Y} = \\sqrt{${c * c}} = ${c}$ см.`,
  };
}

function storonaProsta(r: Vypadok) {
  const kut = r.vybir([60, 60, 90, 120]);
  return storona(r, r.vybir(VYPADKY.filter((v) => v.korin === 1 && v.kut === kut)));
}
const storonaTupyi = (r: Vypadok) => storona(r, r.vybir(VYPADKY.filter((v) => v.kut > 90)));
const storonaZKorenem = (r: Vypadok) => storona(r, r.vybir(VYPADKY.filter((v) => v.korin > 1)));

/** Три сторони, що утворюють трикутник (без рівностороннього). */
function storony(r: Vypadok, maks = 12): [number, number, number] {
  for (;;) {
    const s = [r.chyslo(2, maks), r.chyslo(2, maks), r.chyslo(2, maks)].sort((x, y) => x - y) as [number, number, number];
    if (s[0] + s[1] > s[2] && !(s[0] === s[2])) return s;
  }
}

/** cos кута за трьома сторонами: cos γ = (a² + b² − c²) / (2ab). */
function kosynus(r: Vypadok, tupyi: boolean): TrenZavdannia {
  for (;;) {
    const [p, q, t] = storony(r, 12);
    // Кут проти найбільшої сторони t (у тупокутному — тупий) або проти іншої.
    const [a, b, c] = tupyi ? [p, q, t] : r.vybir([[p, q, t], [p, t, q], [q, t, p]] as [number, number, number][]);
    const chys = a * a + b * b - c * c;
    if (chys === 0 || (tupyi ? chys > 0 : chys < 0)) continue;
    const [X, Y, Z] = r.peremishaty(r.vybir(NAZVY));
    // Сторони: ZX = a, ZY = b, XY = c (проти кута Z).
    const vid = vidpovidDrib(chys, 2 * a * b);
    const perevirka = rivnyiDrib(chys, 2 * a * b);
    const zapys = r.peremishaty([`$${X}${Y} = ${c}$`, `$${Y}${Z} = ${b}$`, `$${Z}${X} = ${a}$`]).join(', ');
    return {
      pytannia: `Сторони трикутника $${X}${Y}${Z}$: ${zapys}. Знайди $\\cos ${Z}$. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vid, perevirka)}.`,
      vidpovid: vid,
      perevirka,
      pokaz: `$${tvidpovidDrib(chys, 2 * a * b, false)}$`,
      pidkazka: `Кут $${Z}$ лежить проти сторони $${X}${Y}$: $\\cos ${Z} = \\frac{${Z}${X}^2 + ${Y}${Z}^2 - ${X}${Y}^2}{2 \\cdot ${Z}${X} \\cdot ${Y}${Z}}$.`,
      rozviazok:
        `Чисельник — $${a}^2 + ${b}^2 - ${c}^2 = ${a * a} + ${b * b} - ${c * c} = ${chys}$, знаменник — $2 \\cdot ${a} \\cdot ${b} = ${2 * a * b}$. ` +
        `$\\cos ${Z} = \\frac{${chys}}{${2 * a * b}} = ${tvidpovidDrib(chys, 2 * a * b, false)}$${chys < 0 ? ' — від\'ємний, кут тупий' : ''}.`,
    };
  }
}

/** Яка рівність — теорема косинусів для даної сторони (пастки: «+», не той кут, без 2). */
function zapysTeoremy(r: Vypadok): TrenZavdannia {
  const [X, Y, Z] = r.peremishaty(r.vybir(NAZVY));
  const st = (p: string, q: string) => (r.shans() ? `${p}${q}` : `${q}${p}`);
  const [ZX, ZY, XY] = [st(Z, X), st(Z, Y), st(X, Y)];
  const prava = `${ZX}^2 + ${ZY}^2`;
  // Спільний початок $XY^2 = ZX^2 + ZY^2$ — в умові, у варіантах лише кінець: так видно, чим вони різняться.
  const zapysy = r.peremishaty([
    { t: `- 2 \\cdot ${ZX} \\cdot ${ZY} \\cdot \\cos ${Z}`, prav: true },
    { t: `+ 2 \\cdot ${ZX} \\cdot ${ZY} \\cdot \\cos ${Z}`, prav: false },
    { t: `- 2 \\cdot ${ZX} \\cdot ${ZY} \\cdot \\cos ${X}`, prav: false },
    { t: `- ${ZX} \\cdot ${ZY} \\cdot \\cos ${Z}`, prav: false },
  ]);
  const i = zapysy.findIndex((z) => z.prav);
  return {
    pytannia: `Теорема косинусів для сторони $${XY}$ трикутника $${X}${Y}${Z}$: $${XY}^2 = ${prava} \\ldots$ Що стоїть замість трьох крапок?\n${zapysy.map((z, j) => `${LITERY[j]}) $${z.t}$`).join('\n')}`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka: `Квадрат сторони дорівнює сумі квадратів двох інших сторін мінус подвоєний добуток цих сторін на косинус кута між ними. Між $${ZX}$ і $${ZY}$ — кут $${Z}$.`,
    rozviazok: `${LITERY[i]}): сторона $${XY}$ лежить проти кута $${Z}$, а кут $${Z}$ — між сторонами $${ZX}$ і $${ZY}$. Перед подвоєним добутком — мінус.`,
  };
}

/** Вид трикутника за трьома сторонами (сторони — у випадковому порядку). */
function vydTrykutnyka(r: Vypadok): TrenZavdannia {
  const tsil = r.vybir(VYDY);
  let s: [number, number, number];
  if (tsil === 'прямокутний') {
    const [a, b, c] = r.vybir([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
    const k = a > 5 ? 1 : r.chyslo(1, 3);
    s = [a * k, b * k, c * k];
  } else
    for (;;) {
      s = storony(r, 15);
      const z = s[0] ** 2 + s[1] ** 2 - s[2] ** 2;
      if ((tsil === 'гострокутний' && z > 0) || (tsil === 'тупокутний' && z < 0)) break;
    }
  const [a, b, c] = s;
  const z = a * a + b * b - c * c;
  const pokaz = r.peremishaty([a, b, c]);
  return {
    pytannia: `Сторони трикутника дорівнюють ${pokaz.join(' см, ')} см. Який це трикутник?`,
    vidpovid: tsil,
    varianty: VYDY,
    pidkazka: 'Візьми найбільшу сторону $c$ і знайди знак $a^2 + b^2 - c^2$: він збігається зі знаком косинуса найбільшого кута.',
    rozviazok:
      `Найбільша сторона — ${c} см, проти неї найбільший кут. $${a}^2 + ${b}^2 - ${c}^2 = ${a * a} + ${b * b} - ${c * c} = ${z}$` +
      `${z === 0 ? ' — кут прямий (теорема Піфагора)' : z > 0 ? ' > 0 — найбільший кут гострий' : ' < 0 — найбільший кут тупий'}, трикутник ${tsil}.`,
  };
}

// ——— Рівень 3 ———

/** Невідома сторона при куті: c² = a² + b² − 2ab·cos γ — квадратне рівняння відносно b. */
function nevidomaStorona(r: Vypadok): TrenZavdannia {
  // 60°: беремо лише b > a (інакше два трикутники); 120°: корінь завжди один.
  const v = r.vybir(VYPADKY.filter((w) => w.korin === 1 && (w.kut === 120 || w.kut === 60)).flatMap((w) => (w.kut === 120 ? [w, { ...w, a: w.b, b: w.a }] : [w])));
  const { a, b, kut, c } = v;
  const [X, Y, Z] = r.peremishaty(r.vybir(NAZVY));
  // ZY = a відома, ZX = b шукаємо, XY = c відома, кут Z.
  const p = kut === 60 ? -a : a; // b² + p·b + q = 0
  const q = a * a - c * c;
  const inshyi = -p - b;
  const rivn = `b^2 ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}b ${q < 0 ? '-' : '+'} ${Math.abs(q)} = 0`;
  return {
    pytannia: `У трикутнику $${X}${Y}${Z}$ відомо: $${X}${Y} = ${c}$ см, $${Z}${Y} = ${a}$ см, $\\angle ${Z} = ${kut}°$. Знайди $${Z}${X}$.`,
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: `Познач $${Z}${X} = b$ і запиши теорему косинусів для сторони $${X}${Y}$ (вона проти кута $${Z}$). Вийде квадратне рівняння.`,
    rozviazok:
      `$${c}^2 = ${a}^2 + b^2 - 2 \\cdot ${a} \\cdot b \\cdot ${kut === 60 ? '\\frac{1}{2}' : '(-\\frac{1}{2})'}$, тобто $${rivn}$. ` +
      `Корені $b = ${b}$ і $b = ${inshyi}$; довжина додатна, тож $${Z}${X} = ${b}$ см. ` +
      `Перевірка: $${a}^2 + ${b}^2 ${kut === 60 ? '-' : '+'} ${a} \\cdot ${b} = ${a * a} + ${b * b} ${kut === 60 ? '-' : '+'} ${a * b} = ${c * c}$, це $${c}^2$ ✓`,
  };
}

/** Діагоналі паралелограма: d₁² + d₂² = 2(a² + b²). */
const PARALELOHRAMY: [number, number, number, number][] = [];
for (let a = 2; a <= 12; a++)
  for (let b = a; b <= 12; b++)
    for (let d1 = b - a + 1; d1 < a + b; d1++) {
      const d2kv = 2 * (a * a + b * b) - d1 * d1;
      const d2 = Math.sqrt(d2kv);
      if (Number.isInteger(d2) && d2 > b - a && d2 < a + b && d2 !== d1) PARALELOHRAMY.push([a, b, d1, d2]);
    }

function diahonali(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    // Сторони й кут між ними → діагональ (менша — проти гострого кута).
    const v = r.vybir(VYPADKY.filter((w) => w.korin === 1 && (w.kut === 60 || w.kut === 120)));
    const danyi = r.vybir([60, 120]);
    const mensha = v.kut === 60;
    return {
      pytannia: `Сторони паралелограма дорівнюють ${v.a} см і ${v.b} см, а один з його кутів — $${danyi}°$. Знайди ${mensha ? 'меншу' : 'більшу'} діагональ.`,
      vidpovid: v.c,
      odynytsi: 'см',
      pidkazka: `Діагональ з двома сторонами утворює трикутник. ${mensha ? 'Менша' : 'Більша'} діагональ лежить проти ${mensha ? 'гострого' : 'тупого'} кута паралелограма.`,
      rozviazok:
        `Сусідні кути паралелограма — $60°$ і $120°$. ${mensha ? 'Менша' : 'Більша'} діагональ лежить проти кута $${v.kut}°$, ` +
        `її квадрат — $${v.a}^2 + ${v.b}^2 ${v.kut === 60 ? '-' : '+'} ${v.a} \\cdot ${v.b} = ${v.a * v.a} + ${v.b * v.b} ${v.kut === 60 ? '-' : '+'} ${v.a * v.b} = ${v.c * v.c}$, діагональ $\\sqrt{${v.c * v.c}} = ${v.c}$ см.`,
    };
  }
  const [a, b, d1, d2] = r.vybir(PARALELOHRAMY);
  const suma = 2 * (a * a + b * b);
  return {
    pytannia: `Сторони паралелограма дорівнюють ${a} см і ${b} см, а одна з діагоналей — ${d1} см. Знайди другу діагональ.`,
    vidpovid: d2,
    odynytsi: 'см',
    pidkazka: 'Сума квадратів діагоналей паралелограма дорівнює сумі квадратів усіх чотирьох сторін: $d_{1}^2 + d_{2}^2 = 2(a^2 + b^2)$.',
    rozviazok: `$d_{2}^2 = 2(a^2 + b^2) - d_{1}^2$, тобто $2 \\cdot (${a}^2 + ${b}^2) - ${d1}^2 = ${suma} - ${d1 * d1} = ${d2 * d2}$, звідки $d_2 = \\sqrt{${d2 * d2}} = ${d2}$ см.`,
  };
}

/** Медіана до сторони c: m² = (2a² + 2b² − c²) / 4. */
const MEDIANY: [number, number, number, number][] = [];
for (let a = 2; a <= 20; a++)
  for (let b = a; b <= 20; b++)
    for (let c = b - a + 1; c < a + b && c <= 26; c++) {
      const m4 = 2 * a * a + 2 * b * b - c * c;
      if (m4 > 0 && m4 % 4 === 0 && tsile(m4 / 4)) MEDIANY.push([a, b, c, Math.sqrt(m4 / 4)]);
    }

function mediana(r: Vypadok): TrenZavdannia {
  const [a, b, c, m] = r.vybir(MEDIANY);
  const [X, Y, Z] = r.peremishaty(r.vybir(NAZVY));
  // XY = c, ZX = a, ZY = b; медіана з Z до середини XY.
  const m4 = 2 * a * a + 2 * b * b - c * c;
  return {
    pytannia: `Сторони трикутника $${X}${Y}${Z}$: $${Z}${X} = ${a}$ см, $${Z}${Y} = ${b}$ см, $${X}${Y} = ${c}$ см. Знайди медіану, проведену до сторони $${X}${Y}$.`,
    vidpovid: m,
    odynytsi: 'см',
    pidkazka: 'Медіана до сторони $c$: $m_c = \\frac{1}{2}\\sqrt{2a^2 + 2b^2 - c^2}$ (подвоєна медіана — діагональ паралелограма зі сторонами $a$ і $b$).',
    rozviazok: `$2 \\cdot ${a}^2 + 2 \\cdot ${b}^2 - ${c}^2 = ${2 * a * a} + ${2 * b * b} - ${c * c} = ${m4}$, $m = \\frac{1}{2}\\sqrt{${m4}} = \\frac{1}{2} \\cdot ${2 * m} = ${m}$ см.`,
  };
}

export default {
  rivni: ['як у прикладі', 'тупий кут і вид трикутника', 'рівняння, паралелограм, медіана'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([storonaProsta, storonaProsta, (v: Vypadok) => kosynus(v, false), zapysTeoremy])(r);
    if (riven === 2) return r.vybir([storonaTupyi, storonaZKorenem, vydTrykutnyka, (v: Vypadok) => kosynus(v, true)])(r);
    return r.vybir([nevidomaStorona, diahonali, mediana, vydTrykutnyka, storonaZKorenem])(r);
  },
} satisfies Henerator;
