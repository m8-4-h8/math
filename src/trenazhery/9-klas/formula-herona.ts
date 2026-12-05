// Формула Герона і радіуси кіл (Істер, геометрія 9, § 14, п. 3–5): площа за трьома сторонами через півпериметр,
// висота через площу (найбільша — до найменшої сторони), R = abc / (4S), r = S / p, радіуси прямокутного трикутника
// R = c / 2 і r = (a + b − c) / 2, яка формула правильна, пастка «периметр замість півпериметра», S = pr навпаки.
// Трикутники — з цілими сторонами й цілою площею; дробові відповіді — скінченні десяткові дроби.
import { des, nsd, tch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const LITERY = ['А', 'Б', 'В', 'Г'];

interface Tr {
  a: number;
  b: number;
  c: number;
  p: number;
  S: number;
}
/** Трикутники зі сторонами до 40, цілою площею (до 600) і не надто «плоскі». */
const HERONOVI: Tr[] = [];
for (let a = 3; a <= 40; a++)
  for (let b = a; b <= 40; b++)
    for (let c = b; c < a + b && c <= 40; c++) {
      if ((a + b + c) % 2) continue;
      const p = (a + b + c) / 2;
      const d = p * (p - a) * (p - b) * (p - c);
      const S = Math.round(Math.sqrt(d));
      if (S * S === d && S <= 600 && S >= 6) HERONOVI.push({ a, b, c, p, S });
    }
const PIFAHOROVI: [number, number, number][] = [
  [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41], [15, 20, 25],
];

/** n / d скінченним десятковим дробом (не більше `znakiv` знаків після коми) або null. */
function desDrib(n: number, d: number, znakiv = 2): string | null {
  const k = nsd(n, d);
  const [ch, zn] = [n / k, d / k];
  for (let z = 0; z <= znakiv; z++) {
    const st = 10 ** z;
    if (st % zn === 0) return des((ch * st) / zn, z);
  }
  return null;
}
/** Як записати те саме в формулі: «8,125» → «8{,}125». */
const tD = (s: string) => s.replace(',', '{,}');
const storonyT = (x: number[]) => `$${x[0]}$ см, $${x[1]}$ см і $${x[2]}$ см`;
/** Кроки формули Герона для сторін у порядку x. */
function heron(t: Tr, x: number[]) {
  const d = t.p * (t.p - x[0]) * (t.p - x[1]) * (t.p - x[2]);
  return `$p = (${x[0]} + ${x[1]} + ${x[2]}) : 2 = ${t.p}$, $S = \\sqrt{${t.p} \\cdot ${t.p - x[0]} \\cdot ${t.p - x[1]} \\cdot ${t.p - x[2]}} = \\sqrt{${tch(d)}} = ${t.S}$ см²`;
}
function trykutnyk(r: Vypadok, umova: (t: Tr) => boolean = () => true): [Tr, number[]] {
  for (;;) {
    const t = r.vybir(HERONOVI);
    if (umova(t)) return [t, r.peremishaty([t.a, t.b, t.c])];
  }
}

// ——— Рівень 1 ———

function ploshcha(r: Vypadok): TrenZavdannia {
  const [t, x] = trykutnyk(r, (t) => t.S <= 400 && t.a * t.a + t.b * t.b !== t.c * t.c);
  return {
    pytannia: `Знайди площу трикутника зі сторонами ${storonyT(x)}.`,
    vidpovid: t.S,
    odynytsi: 'см²',
    pidkazka: `Спершу півпериметр: $p = (${x[0]} + ${x[1]} + ${x[2]}) : 2$. Потім $S = \\sqrt{p(p - a)(p - b)(p - c)}$.`,
    rozviazok: `${heron(t, x)}.`,
  };
}

/** Висота до сторони за відомою площею. */
function vysotaZaPloshcheiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t, x] = trykutnyk(r);
    const st = r.vybir(x);
    const h = desDrib(2 * t.S, st, 1);
    if (!h) continue;
    return {
      pytannia: `Площа трикутника зі сторонами ${storonyT(x)} дорівнює $${t.S}$ см². Знайди висоту, проведену до сторони $${st}$ см.`,
      vidpovid: h,
      odynytsi: 'см',
      pidkazka: `$S = \\frac{1}{2} \\cdot a \\cdot h_a$, тож $h_a = \\frac{2S}{a}$.`,
      rozviazok: `$h = 2 \\cdot ${t.S} : ${st} = ${tD(h)}$ см.`,
    };
  }
}

/** Прямокутний трикутник: R = c / 2, r = (a + b − c) / 2. */
function pryamokutnyi(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.vybir(PIFAHOROVI);
  const [k1, k2] = r.peremishaty([a, b]);
  if (r.shans()) {
    const R = des(5 * c, 1);
    return {
      pytannia: `Катети прямокутного трикутника $${k1}$ см і $${k2}$ см, гіпотенуза $${c}$ см. Знайди радіус описаного кола.`,
      vidpovid: R,
      odynytsi: 'см',
      pidkazka: 'Центр кола, описаного навколо прямокутного трикутника, — середина гіпотенузи.',
      rozviazok: `$R = \\frac{c}{2} = ${c} : 2 = ${tD(R)}$ см.`,
    };
  }
  const rr = (a + b - c) / 2;
  return {
    pytannia: `Катети прямокутного трикутника $${k1}$ см і $${k2}$ см, гіпотенуза $${c}$ см. Знайди радіус вписаного кола.`,
    vidpovid: rr,
    odynytsi: 'см',
    pidkazka: 'Для прямокутного трикутника $r = \\frac{a + b - c}{2}$, де $a$, $b$ — катети, $c$ — гіпотенуза.',
    rozviazok: `$r = (${k1} + ${k2} - ${c}) : 2 = ${rr}$ см. Перевірка: $S = \\frac{1}{2} \\cdot ${a} \\cdot ${b} = ${(a * b) / 2}$, $p = ${(a + b + c) / 2}$, $r = S : p = ${rr}$ ✓`,
  };
}

/** Яка формула правильна: Герон, r, R. */
function formula(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['heron', 'heron', 'r', 'R']);
  const [pr, khybni, pytannia, pidkazka, poiasnennia] =
    vyd === 'heron'
      ? [
          'S = \\sqrt{p(p - a)(p - b)(p - c)}',
          ['S = \\sqrt{P(P - a)(P - b)(P - c)}', 'S = p(p - a)(p - b)(p - c)', 'S = \\sqrt{(p - a)(p - b)(p - c)}', 'S = \\frac{1}{2}\\sqrt{p(p - a)(p - b)(p - c)}'],
          'Сторони трикутника $a$, $b$, $c$, $P$ — його периметр, $p$ — півпериметр. За якою формулою знаходять площу?',
          'Формула Герона: під коренем — добуток півпериметра і трьох різниць «півпериметр мінус сторона».',
          'під коренем добуток чотирьох множників, і всі з півпериметром $p$, а не з периметром.',
        ]
      : vyd === 'r'
        ? [
            'r = \\frac{S}{p}',
            ['r = \\frac{S}{P}', 'r = \\frac{abc}{4S}', 'r = \\frac{2S}{a}', 'r = \\frac{p}{S}'],
            'Сторони трикутника $a$, $b$, $c$, $S$ — його площа, $P$ — периметр, $p$ — півпериметр. За якою формулою знаходять радіус вписаного кола?',
            'Центр вписаного кола ділить трикутник на три трикутники з висотою $r$: $S = pr$.',
            '$S = \\frac{1}{2}ar + \\frac{1}{2}br + \\frac{1}{2}cr = pr$. А $\\frac{abc}{4S}$ — радіус описаного кола, $\\frac{2S}{a}$ — висота.',
          ]
        : [
            'R = \\frac{abc}{4S}',
            ['R = \\frac{abc}{2S}', 'R = \\frac{abc}{S}', 'R = \\frac{S}{p}', 'R = \\frac{4S}{abc}'],
            'Сторони трикутника $a$, $b$, $c$, $S$ — його площа, $p$ — півпериметр. За якою формулою знаходять радіус описаного кола?',
            'Підстав $\\sin\\gamma = \\frac{c}{2R}$ (теорема синусів) у $S = \\frac{1}{2}ab\\sin\\gamma$.',
            '$S = \\frac{1}{2}ab \\cdot \\frac{c}{2R} = \\frac{abc}{4R}$, звідси $R = \\frac{abc}{4S}$. А $\\frac{S}{p}$ — радіус вписаного кола.',
          ];
  const zapysy = r.peremishaty([{ t: pr, prav: true }, ...r.peremishaty(khybni).slice(0, 3).map((t) => ({ t, prav: false }))]);
  const i = zapysy.findIndex((z) => z.prav);
  return {
    pytannia: `${pytannia}\n${zapysy.map((z, j) => `${LITERY[j]}) $${z.t}$`).join('\n')}`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka,
    rozviazok: `${LITERY[i]}): ${poiasnennia}`,
  };
}

// ——— Рівень 2 ———

/** Найбільша чи найменша висота за трьома сторонами. */
function vysota(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t, x] = trykutnyk(r, (t) => t.a < t.b && t.b < t.c);
    const naib = r.shans();
    const st = naib ? t.a : t.c;
    const h = desDrib(2 * t.S, st, 2);
    if (!h) continue;
    return {
      pytannia: `Знайди ${naib ? 'найбільшу' : 'найменшу'} висоту трикутника зі сторонами ${storonyT(x)}.`,
      vidpovid: h,
      odynytsi: 'см',
      pidkazka: `$h_a = \\frac{2S}{a}$: що коротша сторона, то довша висота до неї. Тож ${naib ? 'найбільша' : 'найменша'} висота проведена до ${naib ? 'найменшої' : 'найбільшої'} сторони.`,
      rozviazok: `${heron(t, x)}. ${naib ? 'Найбільша' : 'Найменша'} висота — до сторони $${st}$: $h = 2 \\cdot ${t.S} : ${st} = ${tD(h)}$ см.`,
    };
  }
}

/** Радіус вписаного кола за трьома сторонами. */
function radiusVpysanoho(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t, x] = trykutnyk(r, (t) => t.S <= 400);
    const rr = desDrib(t.S, t.p, 2);
    if (!rr) continue;
    return {
      pytannia: `Знайди радіус кола, вписаного в трикутник зі сторонами ${storonyT(x)}.`,
      vidpovid: rr,
      odynytsi: 'см',
      pidkazka: 'Спершу площа за формулою Герона, потім $r = \\frac{S}{p}$ — ділимо на півпериметр, а не на периметр.',
      rozviazok: `${heron(t, x)}. $r = ${t.S} : ${t.p} = ${tD(rr)}$ см.`,
    };
  }
}

/** Радіус описаного кола за трьома сторонами. */
function radiusOpysanoho(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t, x] = trykutnyk(r, (t) => t.S <= 400);
    const R = desDrib(t.a * t.b * t.c, 4 * t.S, 3);
    if (!R) continue;
    return {
      pytannia: `Знайди радіус кола, описаного навколо трикутника зі сторонами ${storonyT(x)}.`,
      vidpovid: R,
      odynytsi: 'см',
      pidkazka: 'Спершу площа за формулою Герона, потім $R = \\frac{abc}{4S}$.',
      rozviazok: `${heron(t, x)}. $R = ${x[0]} \\cdot ${x[1]} \\cdot ${x[2]} : (4 \\cdot ${t.S}) = ${tch(t.a * t.b * t.c)} : ${4 * t.S} = ${tD(R)}$ см.`,
    };
  }
}

/** Пастка: дано периметр, а r = S / p (півпериметр). */
function perymetr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t] = trykutnyk(r);
    const rr = desDrib(t.S, t.p, 2);
    if (!rr || t.S === t.p * 2) continue;
    return {
      pytannia: `Площа трикутника $${t.S}$ см², а його периметр $${2 * t.p}$ см. Знайди радіус вписаного кола.`,
      vidpovid: rr,
      odynytsi: 'см',
      pidkazka: '$S = pr$, де $p$ — півпериметр, тобто половина периметра.',
      rozviazok: `$p = ${2 * t.p} : 2 = ${t.p}$ см, $r = ${t.S} : ${t.p} = ${tD(rr)}$ см.`,
    };
  }
}

// ——— Рівень 3 ———

/** Рівнобедрений трикутник: r або R. */
function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t] = trykutnyk(r, (t) => (t.a === t.b || t.b === t.c) && t.a !== t.c);
    const bichna = t.b;
    const osnova = t.a === t.b ? t.c : t.a;
    const x = [bichna, bichna, osnova];
    const opysane = r.shans();
    const v = opysane ? desDrib(t.a * t.b * t.c, 4 * t.S, 3) : desDrib(t.S, t.p, 2);
    if (!v) continue;
    return {
      pytannia: `Бічна сторона рівнобедреного трикутника $${bichna}$ см, а основа $${osnova}$ см. Знайди радіус ${opysane ? 'описаного' : 'вписаного'} кола.`,
      vidpovid: v,
      odynytsi: 'см',
      pidkazka: `Сторони трикутника: $${bichna}$, $${bichna}$ і $${osnova}$. Площа — за формулою Герона, потім ${opysane ? '$R = \\frac{abc}{4S}$' : '$r = \\frac{S}{p}$'}.`,
      rozviazok: `${heron(t, x)}. ${opysane ? `$R = ${bichna} \\cdot ${bichna} \\cdot ${osnova} : (4 \\cdot ${t.S}) = ${tch(t.a * t.b * t.c)} : ${4 * t.S} = ${tD(v)}$` : `$r = ${t.S} : ${t.p} = ${tD(v)}$`} см.`,
    };
  }
}

/** Прямокутний трикутник: спершу третя сторона за теоремою Піфагора. */
function pryamokutnyiPifahor(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.vybir(PIFAHOROVI);
  const [k1, k2] = r.peremishaty([a, b]);
  if (r.shans()) {
    const rr = (a + b - c) / 2;
    return {
      pytannia: `Катети прямокутного трикутника $${k1}$ см і $${k2}$ см. Знайди радіус вписаного кола.`,
      vidpovid: rr,
      odynytsi: 'см',
      pidkazka: 'Спершу гіпотенуза за теоремою Піфагора, потім $r = \\frac{a + b - c}{2}$.',
      rozviazok: `$c = \\sqrt{${k1 * k1} + ${k2 * k2}} = \\sqrt{${c * c}} = ${c}$ см, $r = (${k1} + ${k2} - ${c}) : 2 = ${rr}$ см.`,
    };
  }
  const R = des(5 * c, 1);
  return {
    pytannia: `Катети прямокутного трикутника $${k1}$ см і $${k2}$ см. Знайди радіус описаного кола.`,
    vidpovid: R,
    odynytsi: 'см',
    pidkazka: 'Центр описаного кола — середина гіпотенузи. Гіпотенузу знайди за теоремою Піфагора.',
    rozviazok: `$c = \\sqrt{${k1 * k1} + ${k2 * k2}} = \\sqrt{${c * c}} = ${c}$ см, $R = ${c} : 2 = ${tD(R)}$ см.`,
  };
}

/** S = pr навпаки: площа за радіусом і периметром або периметр за площею й радіусом. */
function pr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t] = trykutnyk(r);
    if (t.S % t.p) continue; // r — ціле
    const rr = t.S / t.p;
    if (r.shans()) {
      return {
        pytannia: `Радіус кола, вписаного в трикутник, $${rr}$ см, а периметр трикутника $${2 * t.p}$ см. Знайди площу трикутника.`,
        vidpovid: t.S,
        odynytsi: 'см²',
        pidkazka: '$S = pr$, де $p$ — півпериметр.',
        rozviazok: `$p = ${2 * t.p} : 2 = ${t.p}$ см, $S = ${t.p} \\cdot ${rr} = ${t.S}$ см².`,
      };
    }
    return {
      pytannia: `Площа трикутника $${t.S}$ см², а радіус вписаного кола $${rr}$ см. Знайди периметр трикутника.`,
      vidpovid: 2 * t.p,
      odynytsi: 'см',
      pidkazka: '$S = pr$ дає півпериметр. А периметр удвічі більший.',
      rozviazok: `$p = S : r = ${t.S} : ${rr} = ${t.p}$ см, периметр $2 \\cdot ${t.p} = ${2 * t.p}$ см.`,
    };
  }
}

export default {
  rivni: ['площа, висота, прямокутний трикутник', 'найбільша висота, R і r за трьома сторонами', 'рівнобедрений, Піфагор, S = pr навпаки'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([ploshcha, ploshcha, vysotaZaPloshcheiu, pryamokutnyi, formula])(r);
    if (riven === 2) return r.vybir([vysota, radiusVpysanoho, radiusOpysanoho, perymetr, formula])(r);
    return r.vybir([rivnobedrenyi, pryamokutnyiPifahor, pr, vysota, radiusOpysanoho])(r);
  },
} satisfies Henerator;
