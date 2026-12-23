// Сума n перших членів арифметичної прогресії (Істер, алгебра 9, § 17): Sₙ за першим і останнім членом, за a₁ і d,
// сума 1 + 2 + … + N, непарних і парних чисел, сума за формулою n-го члена, сума кратних чисел (скільки їх),
// сума від aₖ до aₘ, член за формулою суми (aₙ = Sₙ − Sₙ₋₁), скільки членів додати, задачі.
import { ch, des, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, vd } from '../alhebra.ts';
import { chl, perelik } from '../poslidovnosti.ts';

const BUKVY = ['a', 'b', 'c', 'x', 'y'];
const S = (n: number | string) => chl('S', n);

/** «(6 + 44) \cdot 20 : 2 = 1000 : 2 = 500» */
function zaKrainimy(a1: number, an: number, n: number) {
  const dobutok = (a1 + an) * n;
  return `(${a1} + ${vd(an)}) \\cdot ${n} : 2 = ${dobutok} : 2 = ${dobutok / 2}`;
}

/** «(2 \cdot 4 + 3 \cdot 29) \cdot 30 : 2 = 95 \cdot 30 : 2 = 1425» */
function zaRiznytseiu(a1: number, d: number, n: number) {
  const duzhka = 2 * a1 + d * (n - 1);
  return `(2 \\cdot ${vd(a1)} + ${vd(d)} \\cdot ${n - 1}) \\cdot ${n} : 2 = ${vd(duzhka)} \\cdot ${n} : 2 = ${(duzhka * n) / 2}`;
}

const suma = (a1: number, d: number, n: number) => (n * (2 * a1 + d * (n - 1))) / 2;

// ——— Рівень 1 ———

function sumaZaKrainimy(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const a1 = r.krim(-20, 30, [0]);
  const d = r.krim(-6, 8, [0]);
  const n = r.chyslo(6, 30);
  const an = a1 + d * (n - 1);
  const s = suma(a1, d, n);
  return {
    pytannia: `В арифметичній прогресії $(${b}_n)$ $${b}_1 = ${a1}$, $${b}_{${n}} = ${an}$. Знайди суму ${n} перших членів.`,
    vidpovid: s,
    pokaz: ch(s),
    pidkazka: `$S_n = \\frac{${b}_1 + ${b}_n}{2} \\cdot n$: середнє першого й останнього, помножене на кількість членів.`,
    rozviazok: `${S(n)} = (${chl(b, 1)} + ${chl(b, n)}) · ${n} : 2, тобто $${zaKrainimy(a1, an, n)}$.`,
  };
}

function sumaZaRiznytseiu(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const a1 = r.krim(-15, 25, [0]);
  const d = r.krim(-5, 6, [0]);
  const n = r.chyslo(5, 25);
  const s = suma(a1, d, n);
  const pershi = r.shans();
  return {
    pytannia: pershi
      ? `Знайди суму ${n} перших членів арифметичної прогресії ${perelik([a1, a1 + d, a1 + 2 * d].map(ch))}; …`
      : `В арифметичній прогресії $(${b}_n)$ $${b}_1 = ${a1}$, $d = ${d}$. Знайди $S_{${n}}$ — суму ${n} перших членів.`,
    vidpovid: s,
    pokaz: ch(s),
    pidkazka: `${pershi ? `Різниця $d = ${a1 + d} - ${vd(a1)} = ${d}$. ` : ''}Без останнього члена зручна формула $S_n = \\frac{2a_1 + d(n - 1)}{2} \\cdot n$.`,
    rozviazok: `${pershi ? `d = ${ch(d)}. ` : ''}${S(n)} = (2a₁ + d(n − 1)) · n : 2, тобто $${zaRiznytseiu(a1, d, n)}$.`,
  };
}

function gauss(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['usi', 'neparni', 'parni'] as const);
  const n = r.chyslo(vyd === 'usi' ? 20 : 10, vyd === 'usi' ? 200 : 60);
  const [a1, d] = vyd === 'usi' ? [1, 1] : vyd === 'neparni' ? [1, 2] : [2, 2];
  const an = a1 + d * (n - 1);
  const s = suma(a1, d, n);
  const zapys = `${perelik([a1, a1 + d, a1 + 2 * d].map(String)).replace(/; /g, ' + ')} + … + ${an}`;
  return {
    pytannia: `Обчисли суму $${zapys}$.`,
    vidpovid: s,
    pokaz: ch(s),
    pidkazka:
      vyd === 'usi'
        ? `Це прогресія з $a_1 = 1$, $d = 1$, у ній ${an} членів. Пари «перший + останній» дають по ${a1 + an}.`
        : `Спершу порахуй, скільки тут доданків: $${an} = ${a1} + 2 \\cdot (n - 1)$.`,
    rozviazok:
      vyd === 'usi'
        ? `Доданків ${n}, ${S(n)} = (1 + ${an}) · ${n} : 2, тобто $${zaKrainimy(a1, an, n)}$.`
        : `${an} = ${a1} + 2 · (n − 1), тож n = ${n}. ${S(n)} = (${a1} + ${an}) · ${n} : 2, тобто $${zaKrainimy(a1, an, n)}$.`,
  };
}

// ——— Рівень 2 ———

function zaFormuloiu(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const k = r.krim(-6, 7, [0]);
  const c = r.krim(-12, 12, [0]);
  const n = r.chyslo(8, 30);
  const [a1, an] = [k + c, k * n + c];
  const s = ((a1 + an) * n) / 2;
  return {
    pytannia: `Знайди суму ${n} перших членів послідовності $${b}_n = ${tex([c, k], 'n')}$.`,
    vidpovid: s,
    pokaz: ch(s),
    pidkazka: `Формула виду $dn + b$ задає арифметичну прогресію. Знайди $${b}_1$ і $${b}_{${n}}$.`,
    rozviazok: `${chl(b, 1)} = ${ch(a1)}, ${chl(b, n)} = ${ch(an)}; ${S(n)} = (${chl(b, 1)} + ${chl(b, n)}) · ${n} : 2, тобто $${zaKrainimy(a1, an, n)}$.`,
  };
}

function kratni(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(3, 13);
  const dvotsyfrovi = r.shans();
  let pershe: number;
  let ostannie: number;
  let umova: string;
  if (dvotsyfrovi) {
    pershe = Math.ceil(10 / k) * k;
    ostannie = Math.floor(99 / k) * k;
    umova = `усіх двоцифрових натуральних чисел, кратних ${k}`;
  } else {
    const N = r.chyslo(60, 400);
    pershe = k;
    ostannie = Math.floor(N / k) * k;
    if (ostannie === N) return kratni(r);
    umova = `усіх натуральних чисел, кратних ${k}, які не перевищують ${N}`;
  }
  const n = (ostannie - pershe) / k + 1;
  const s = ((pershe + ostannie) * n) / 2;
  return {
    pytannia: `Знайди суму ${umova}.`,
    vidpovid: s,
    pokaz: ch(s),
    pidkazka: `Це прогресія $${pershe}; ${pershe + k}; \\ldots; ${ostannie}$ з різницею ${k}. Скільки в ній членів?`,
    rozviazok: `Числа ${pershe}; ${pershe + k}; …; ${ostannie} — прогресія з d = ${k}. ${ostannie} = ${pershe} + ${k} · (n − 1), тож n = ${n}. ${S(n)} = (${pershe} + ${ostannie}) · ${n} : 2, тобто $${zaKrainimy(pershe, ostannie, n)}$.`,
  };
}

/** Sₙ = pn² + qn: aₘ = Sₘ − Sₘ₋₁. */
function chlenZaSumoiu(r: Vypadok): TrenZavdannia {
  const p = r.krim(-4, 5, [0]);
  const q = r.krim(-9, 9, [0]);
  const m = r.chyslo(2, 15);
  const Sf = (n: number) => p * n * n + q * n;
  const am = Sf(m) - Sf(m - 1);
  return {
    pytannia: `Суму $n$ перших членів послідовності задано формулою $S_n = ${tex([0, q, p], 'n')}$. Знайди $a_{${m}}$.`,
    vidpovid: am,
    pokaz: ch(am),
    pidkazka: `$S_{${m}}$ — сума ${m} перших членів, $S_{${m - 1}}$ — на один член менше. Тож $a_{${m}} = S_{${m}} - S_{${m - 1}}$.`,
    rozviazok: `${S(m)} = ${ch(Sf(m))}, ${S(m - 1)} = ${ch(Sf(m - 1))}; a${chl('', m)} = ${S(m)} − ${S(m - 1)}, тобто $${Sf(m)} - ${vd(Sf(m - 1))} = ${am}$.`,
  };
}

/** Сума від aₖ до aₘ: членів m − k + 1. */
function vidDo(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const a1 = r.krim(-10, 20, [0]);
  const d = r.krim(-5, 6, [0]);
  const k = r.chyslo(3, 12);
  const m = k + r.chyslo(4, 15);
  const [ak, am] = [a1 + d * (k - 1), a1 + d * (m - 1)];
  const n = m - k + 1;
  const s = ((ak + am) * n) / 2;
  return {
    pytannia: `В арифметичній прогресії $(${b}_n)$ $${b}_1 = ${a1}$, $d = ${d}$. Знайди суму $${b}_{${k}} + ${b}_{${k + 1}} + \\ldots + ${b}_{${m}}$.`,
    vidpovid: s,
    pokaz: ch(s),
    pidkazka: `Знайди $${b}_{${k}}$ і $${b}_{${m}}$. Скільки членів від ${k}-го до ${m}-го включно? Не ${m - k}!`,
    rozviazok: `${chl(b, k)} = ${ch(ak)}, ${chl(b, m)} = ${ch(am)}, членів ${m} − ${k} + 1 = ${n}. Сума: (${chl(b, k)} + ${chl(b, m)}) · ${n} : 2, тобто $${zaKrainimy(ak, am, n)}$.`,
  };
}

// ——— Рівень 3 ———

function skilkyChleniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a1 = r.chyslo(1, 12);
    const d = r.chyslo(1, 6);
    const n = r.chyslo(5, 20);
    const s = suma(a1, d, n);
    // dn² + (2a₁ − d)n − 2S = 0
    const p = [-2 * s, 2 * a1 - d, d];
    const g = [p[0], p[1], p[2]].reduce((x, y) => nsd(x, y));
    const q = p.map((v) => v / g);
    const inshyi = -q[1] / q[2] - n; // сума коренів −b/a
    const chys = Math.abs(-q[1] - n * q[2]);
    const sk = nsd(chys, q[2]);
    const inshyiT = Number.isInteger(inshyi) ? `${inshyi}` : `-\\frac{${chys / sk}}{${q[2] / sk}}`;
    if (inshyi >= 0) continue;
    return {
      pytannia: `Скільки перших членів арифметичної прогресії ${perelik([a1, a1 + d, a1 + 2 * d].map(String))}; … треба додати, щоб отримати ${s}?`,
      vidpovid: n,
      nevidome: '$n$',
      pidkazka: `Запиши $S_n = \\frac{2 \\cdot ${a1} + ${d === 1 ? '' : d}(n - 1)}{2} \\cdot n = ${s}$ і розв'яжи квадратне рівняння.`,
      rozviazok: `(2 · ${a1} + ${d === 1 ? '' : d}(n − 1)) · n : 2 = ${s}, тобто $${tex(q, 'n')} = 0$. Корені: $n = ${n}$ і $n = ${inshyiT}$; від'ємний не підходить. Перевірка: $${zaRiznytseiu(a1, d, n)}$ ✓`,
    };
  }
}
const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : Math.abs(a));

function pershyiZaSumoiu(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const a1 = r.krim(-15, 20, [0]);
  const d = r.krim(-5, 6, [0]);
  const n = r.chyslo(6, 20);
  const s = suma(a1, d, n);
  return {
    pytannia: `Сума ${n} перших членів арифметичної прогресії $(${b}_n)$ дорівнює ${ch(s)}, різниця $d = ${d}$. Знайди $${b}_1$.`,
    vidpovid: a1,
    pokaz: ch(a1),
    nevidome: `$${b}_1$`,
    pidkazka: `$S_{${n}} = \\frac{2${b}_1 + ${vd(d)} \\cdot ${n - 1}}{2} \\cdot ${n}$. Підстав суму і розв'яжи рівняння.`,
    rozviazok: `(2${chl(b, 1)} + ${d < 0 ? `(${ch(d)})` : d} · ${n - 1}) · ${n} : 2 = ${ch(s)}, тож 2${chl(b, 1)} ${d < 0 ? '−' : '+'} ${Math.abs(d * (n - 1))} = ${ch((2 * s) / n)}, 2${chl(b, 1)} = ${ch(2 * a1)}, ${chl(b, 1)} = ${ch(a1)}. Перевірка: $${zaRiznytseiu(a1, d, n)}$ ✓`,
  };
}

interface Siuzhet {
  umova: (a1: number, d: number, n: number, an: number) => string;
  pidkazka: string;
  dani: (r: Vypadok) => [number, number, number];
}

const SIUZHETY: Siuzhet[] = [
  {
    umova: (a1, d, n) =>
      `У першому ряду амфітеатру ${skilky(a1, 'місце', 'місця', 'місць')}, а в кожному наступному — на ${d} більше. Скільки всього місць у ${n} рядах?`,
    pidkazka: 'Кількості місць у рядах — арифметична прогресія. Шукаємо суму її членів.',
    dani: (r) => [r.chyslo(8, 30), r.chyslo(1, 4), r.chyslo(8, 25)],
  },
  {
    umova: (a1, d, n, an) =>
      `Колоди складено штабелем: у нижньому ряду ${skilky(a1, 'колода', 'колоди', 'колод')}, у кожному вищому — на одну менше, а у верхньому — ${skilky(an, 'колода', 'колоди', 'колод')}. Скільки колод у штабелі?`,
    pidkazka: 'Спершу знайди кількість рядів: від нижнього до верхнього щоразу на 1 менше.',
    dani: (r) => {
      const a1 = r.chyslo(10, 25);
      const an = r.chyslo(1, a1 - 5);
      return [a1, -1, a1 - an + 1];
    },
  },
  {
    umova: (a1, d, n) =>
      `Першого дня Андрій віджався ${skilky(a1, 'раз', 'рази', 'разів')}, а кожного наступного — на ${skilky(d, 'раз', 'рази', 'разів')} більше. Скільки разів він віджався за ${n} днів?`,
    pidkazka: 'Кількості віджимань за дні — арифметична прогресія. Шукаємо суму.',
    dani: (r) => [r.chyslo(5, 15), r.chyslo(1, 3), r.chyslo(7, 21)],
  },
  {
    umova: (a1, d, n) =>
      `Годинник щогодини б'є стільки разів, котра година: о першій — раз, о другій — двічі і так далі. Скільки ударів він зробить від першої до ${n}-ї години включно?`,
    pidkazka: 'Удари: 1; 2; 3; … — прогресія з першим членом 1 і різницею 1.',
    dani: (r) => [1, 1, r.chyslo(5, 12)],
  },
  {
    umova: (a1, d, n) =>
      `Першого тижня Оля відклала ${a1} грн, а кожного наступного — на ${d} грн більше, ніж попереднього. Скільки гривень вона відкладе за ${n} тижнів?`,
    pidkazka: 'Внески за тижні — арифметична прогресія. Шукаємо суму внесків.',
    dani: (r) => [r.vybir([20, 25, 30, 40, 50]), r.vybir([5, 10, 15, 20]), r.chyslo(6, 20)],
  },
];

function zadacha(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SIUZHETY);
  const [a1, d, n] = s.dani(r);
  const an = a1 + d * (n - 1);
  const sum = suma(a1, d, n);
  return {
    pytannia: s.umova(a1, d, n, an),
    vidpovid: sum,
    pidkazka: s.pidkazka,
    rozviazok: `a₁ = ${a1}, d = ${ch(d)}, n = ${n}, aₙ = ${an}. ${S(n)} = (a₁ + aₙ) · n : 2, тобто $${zaKrainimy(a1, an, n)}$.`,
  };
}

/** Тіло падає: за першу секунду 4,9 м, за кожну наступну на 9,8 м більше. Шлях за n секунд. */
function padinnia(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 8);
  const s10 = 49 * n * n; // у десятих метра
  const an10 = 49 + 98 * (n - 1);
  return {
    pytannia: `Тіло падає: за першу секунду воно пролітає 4,9 м, а за кожну наступну — на 9,8 м більше, ніж за попередню. Скільки метрів воно пролетить за ${n} ${n <= 4 ? 'перші секунди' : 'перших секунд'}?`,
    vidpovid: des(s10, 1),
    odynytsi: 'м',
    pidkazka: 'Відстані за секунди — прогресія: a₁ = 4,9, d = 9,8. Шукаємо суму n перших членів.',
    rozviazok: `a${chl('', n)} = 4,9 + 9,8 · ${n - 1} = ${des(an10, 1)}; ${S(n)} = (4,9 + ${des(an10, 1)}) · ${n} : 2, тобто $(4{,}9 + ${des(an10, 1).replace(',', '{,}')}) \\cdot ${n} : 2 = ${des(s10, 1).replace(',', '{,}')}$.`,
  };
}

export default {
  rivni: ['Sₙ за формулою, 1 + 2 + … + N', 'кратні числа, aₙ = Sₙ − Sₙ₋₁, від aₖ до aₘ', 'скільки членів, a₁ за сумою, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([sumaZaKrainimy, sumaZaRiznytseiu, gauss])(r);
    if (riven === 2) return r.vybir([zaFormuloiu, kratni, chlenZaSumoiu, vidDo])(r);
    return r.vybir([skilkyChleniv, pershyiZaSumoiu, zadacha, zadacha, padinnia])(r);
  },
} satisfies Henerator;
