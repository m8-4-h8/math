// Найпростіші ірраціональні рівняння (програма НУШ для 10 класу; у підручнику Істера цієї теми немає): корінь дорівнює
// числу, усамітнення кореня, скільки коренів; ax + b під коренем, корінь дорівнює кореню, x² під коренем; сторонній корінь
// у √(ax + b) = kx + c, заміна √x = t, добуток із коренем, задачі про обрій, маятник, гальмівний слід і падіння.
import { ch, des, mnozh, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import { FORMULA, kandydaty, liniinyi, zChyslom } from '../irratsionalni.ts';
import { kor } from '../korin-n.ts';

const lin = (k: number, c: number) => liniinyi(k, c, FORMULA);
const chys = (k: number, c: number, x: number) => zChyslom(k, c, x, FORMULA);
const DO: Record<number, string> = { 2: 'до квадрата', 3: 'до куба', 4: 'до четвертого степеня', 5: "до п'ятого степеня" };
/** «$\sqrt{3 \cdot 7 + 4} = \sqrt{25} = 5$ ✓» */
const perevirka = (n: number, a: number, b: number, x: number, t: number) => `Перевірка: $${kor(n, chys(a, b, x))} = ${kor(n, a * x + b)} = ${tz(t)}$ ✓`;
/** Ненульове ціле за модулем не більше за m. */
const nenulove = (r: Vypadok, m: number) => r.krim(-m, m, [0]);

// ——— Рівень 1 ———

function korinDorivniuieChyslu(r: Vypadok): TrenZavdannia {
  const minus = r.shans(0.25);
  const n = r.vybir([2, 2, 2, 4]);
  const t = r.chyslo(1, n === 2 ? 12 : 4);
  const [a, b] = minus ? [-1, r.chyslo(2, 40)] : [1, nenulove(r, 40)];
  const x = (t ** n - b) / a;
  return {
    pytannia: "Розв'яжи рівняння.",
    vyraz: `$${kor(n, lin(a, b))} = ${t}$`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: `Корінь ${n === 2 ? '' : 'четвертого степеня '}дорівнює ${t}. Чому тоді дорівнює вираз під коренем?`,
    rozviazok: `Підносимо ${DO[n]}: $${lin(a, b)} = ${t ** n}$, тож $x = ${tz(x)}$. ${perevirka(n, a, b, x, t)}`,
  };
}

function korinNeparnoho(r: Vypadok): TrenZavdannia {
  const n = r.vybir([3, 3, 3, 5]);
  const t = r.vybir(n === 3 ? [1, 2, 3, 4, 5, 6, 10] : [1, 2, 3]) * (r.shans(0.65) ? -1 : 1);
  const b = nenulove(r, 30);
  const x = t ** n - b;
  return {
    pytannia: "Розв'яжи рівняння.",
    vyraz: `$${kor(n, lin(1, b))} = ${tz(t)}$`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: `${t < 0 ? 'Корінь непарного степеня буває від\'ємним, тож усе гаразд. ' : ''}Піднеси обидві частини ${DO[n]}.`,
    rozviazok: `Підносимо ${DO[n]}: $${lin(1, b)} = ${t ** n < 0 ? `(${t})^{${n}} = ` : ''}${t ** n}$, тож $x = ${tz(x)}$. ${perevirka(n, 1, b, x, t)}`,
  };
}

function usamitnyty(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(1, 11);
  const k = r.vybir([1, 1, 2, 3, 4, 5]);
  const b = nenulove(r, 15);
  const c = k * t + b;
  const kx = `${k === 1 ? '' : k}\\sqrt{x}`;
  return {
    pytannia: "Розв'яжи рівняння.",
    vyraz: `$${kx} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${tz(c)}$`,
    vidpovid: t * t,
    nevidome: '$x$',
    pidkazka: `Спершу усамітни корінь: перенеси ${ch(b)} праворуч, змінивши знак${k === 1 ? '' : `, а потім поділи обидві частини на ${k}`}. До квадрата підносимо лише тоді.`,
    rozviazok: `Усамітнюємо корінь: ${k === 1 ? '' : `$${kx} = ${k * t}$, `}$\\sqrt{x} = ${t}$. Підносимо до квадрата: $x = ${t * t}$. Перевірка: $${k === 1 ? '' : `${k} \\cdot `}${t} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${tz(c)}$ ✓`,
  };
}

/** Скільки коренів: 0, 1 або 2 — без обчислень видно зі знака правої частини й показника кореня. */
function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['parnyi', 'parnyi', 'neparnyi', 'kvadrat', 'kvadrat'] as const);
  let rivn: string, k: number, chomu: string;
  if (vyd === 'parnyi') {
    const n = r.vybir([2, 2, 4, 6]);
    const t = r.vybir([-1, -1, 1, 0]) * r.chyslo(1, 9);
    rivn = `${kor(n, lin(1, nenulove(r, 12)))} = ${t === 0 ? 0 : t}`;
    k = t < 0 ? 0 : 1;
    chomu = t < 0 ? 'Корінь парного степеня не буває від\'ємним, тож коренів немає' : `${t === 0 ? 'Нуль' : 'Додатне число'} праворуч: вираз під коренем має лише одне можливе значення, $${t ** n}$. Корінь один`;
  } else if (vyd === 'neparnyi') {
    const n = r.vybir([3, 5, 7]);
    rivn = `${kor(n, lin(1, nenulove(r, 12)))} = ${-r.chyslo(1, 9)}`;
    k = 1;
    chomu = "Корінь непарного степеня набуває всіх значень, і від'ємних теж, кожного — один раз. Корінь один";
  } else {
    const c = r.chyslo(2, 9);
    const kvadrat = c * c;
    k = r.vybir([0, 1, 2, 2]);
    const b = k === 1 ? kvadrat : k === 2 ? kvadrat - r.chyslo(1, Math.min(kvadrat - 1, 20)) : kvadrat + r.chyslo(1, 15);
    rivn = `\\sqrt{x^{2} + ${b}} = ${c}`;
    chomu = `Підносимо до квадрата: $x^{2} + ${b} = ${kvadrat}$, тобто $x^{2} = ${tz(kvadrat - b)}$. ${k === 0 ? "Квадрат не буває від'ємним, тож коренів немає" : k === 1 ? 'Корінь один: $x = 0$' : 'Коренів два: додатний і від\'ємний, і в обох випадках ліва частина та сама'}`;
  }
  return {
    pytannia: `Скільки коренів має рівняння $${rivn}$?`,
    vidpovid: k,
    pidkazka: vyd === 'kvadrat' ? 'Піднеси до квадрата й подивися, чому дорівнює x².' : 'Подивися на показник кореня і на знак числа праворуч.',
    rozviazok: `${chomu}. Відповідь: ${k}.`,
  };
}

// ——— Рівень 2 ———

function liniinyiPidKorenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 2, 2, 3, 3, 4]);
    const a = r.vybir([2, 3, 4, 5, 6, 2, 3, -2, -3, -4]);
    const t = n === 3 ? nenulove(r, 6) : r.chyslo(1, n === 2 ? 12 : 4);
    const x = nenulove(r, 20);
    const b = t ** n - a * x;
    if (b === 0 || Math.abs(b) > 70 || (a < 0 && b < 0)) continue;
    const s = a < 0 ? -1 : 1;
    return {
      pytannia: "Розв'яжи рівняння.",
      vyraz: `$${kor(n, lin(a, b))} = ${tz(t)}$`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: `Корінь уже сам. Піднеси обидві частини ${DO[n]}: вийде лінійне рівняння.`,
      rozviazok: `Підносимо ${DO[n]}: $${lin(a, b)} = ${tz(t ** n)}$, $${s * a}x = ${tz(s * (t ** n - b))}$, $x = ${tz(x)}$. ${perevirka(n, a, b, x, t)}`,
    };
  }
}

/** Корінь дорівнює кореню: числа під коренями рівні, але вони мають бути невід'ємні (для квадратних). */
function korinDorivniuieKoreniu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 2, 2, 3]);
    const [a, c] = r.rizni(2, 1, 6);
    const x = nenulove(r, 9);
    const u = r.chyslo(-9, 25);
    const [b, d] = [u - a * x, u - c * x];
    if (b === 0 || d === 0 || Math.abs(b) > 40 || Math.abs(d) > 40 || (u < 0 && r.shans(0.3))) continue;
    // Рівняння без коренів видно лише після перевірки, тож про кількість питаємо і тоді, коли корінь є.
    const proKilkist = (n === 2 && u < 0) || r.shans(0.25);
    const rivn = `${kor(n, lin(a, b))} = ${kor(n, lin(c, d))}`;
    const k = n === 2 && u < 0 ? 0 : 1;
    const [p, q] = a > c ? [a - c, d - b] : [c - a, b - d];
    const kroky = `Підносимо ${DO[n]}: $${lin(a, b)} = ${lin(c, d)}$, ${p === 1 ? '' : `$${p}x = ${tz(q)}$, `}$x = ${tz(x)}$.`;
    const pid = `Під обома коренями $${tz(u)}$`;
    if (proKilkist)
      return {
        pytannia: `Скільки коренів має рівняння $${rivn}$?`,
        vidpovid: k,
        pidkazka: `Знайди x, а тоді підстав його: яке число вийде під коренями? Чи добувається з нього ${n === 2 ? 'квадратний' : 'кубічний'} корінь?`,
        rozviazok: `${kroky} ${pid}: ${k ? (n === 3 && u < 0 ? "кубічний корінь з від'ємного числа існує, тож корінь один" : 'корінь існує, тож рівняння має один корінь') : "квадратний корінь з від'ємного числа не існує, тож коренів немає"}. Відповідь: ${k}.`,
      };
    return {
      pytannia: "Розв'яжи рівняння.",
      vyraz: `$${rivn}$`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: `Корені рівні, тож рівні й числа під ними. Не забудь перевірити, що ${n === 2 ? 'ці числа невід\'ємні' : 'рівність справджується'}.`,
      rozviazok: `${kroky} ${pid}, тож число підходить ✓`,
    };
  }
}

/** Під коренем квадратний тричлен або x² + b: обидва корені підходять, бо праворуч додатне число. */
function kvadratPidKorenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = r.chyslo(1, 12);
    if (r.shans(0.45)) {
      const x = r.chyslo(1, 12);
      const b = t * t - x * x;
      if (b === 0) continue;
      return {
        pytannia: 'Знайди додатний корінь рівняння.',
        vyraz: `$\\sqrt{${tex([b, 0, 1])}} = ${t}$`,
        vidpovid: x,
        nevidome: '$x$',
        pidkazka: 'Піднеси до квадрата, а тоді знайди x². Який додатний x дає такий квадрат?',
        rozviazok: `Підносимо до квадрата: $${tex([b, 0, 1])} = ${t * t}$, $x^{2} = ${x * x}$. Корені $${x}$ і $${-x}$, обидва підходять, бо $x^{2}$ у них однаковий. Додатний — $${x}$.`,
      };
    }
    const [x1, x2] = r.rizni(2, -8, 10).sort((a, b) => a - b);
    const [p, q] = [-(x1 + x2), x1 * x2 + t * t];
    if (p === 0 || q === 0 || Math.abs(q) > 80 || x1 === 0 || x2 === 0) continue;
    const bilshyi = r.shans();
    return {
      pytannia: `Знайди ${bilshyi ? 'більший' : 'менший'} корінь рівняння.`,
      vyraz: `$\\sqrt{${tex([q, p, 1])}} = ${t}$`,
      vidpovid: ch(bilshyi ? x2 : x1),
      nevidome: '$x$',
      pidkazka: 'Піднеси до квадрата й перенеси все в одну частину: вийде квадратне рівняння.',
      rozviazok: `Підносимо до квадрата: $${tex([q, p, 1])} = ${t * t}$, тобто $${tex([q - t * t, p, 1])} = 0$. Корені $${tz(x1)}$ і $${tz(x2)}$. Під коренем в обох випадках $${t * t}$, тож підходять обидва. ${bilshyi ? 'Більший' : 'Менший'} — $${tz(bilshyi ? x2 : x1)}$.`,
    };
  }
}

/** Усамітнення, коли під коренем уже вираз: c − k√(x + a) = d. */
function usamitnytyVyraz(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(1, 9);
  const a = nenulove(r, 20);
  const k = r.vybir([2, 3, 4, 5]);
  const minus = r.shans(0.4);
  const b = minus ? r.chyslo(2, 20) : nenulove(r, 15);
  const c = minus ? b - k * t : k * t + b;
  const x = t * t - a;
  const korin = `${k}${kor(2, lin(1, a))}`;
  const chysla = `${k} \\cdot ${t}`;
  return {
    pytannia: "Розв'яжи рівняння.",
    vyraz: minus ? `$${b} - ${korin} = ${tz(c)}$` : `$${korin} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${tz(c)}$`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: `Усамітни корінь: ${minus ? "знайди від'ємник" : `перенеси ${ch(b)} праворуч, змінивши знак`}, а потім поділи на ${k}. До квадрата підносимо лише тоді.`,
    rozviazok: `Усамітнюємо корінь: $${korin} = ${k * t}$, $${kor(2, lin(1, a))} = ${t}$. Підносимо до квадрата: $${lin(1, a)} = ${t * t}$, $x = ${tz(x)}$. Перевірка: $${minus ? `${b} - ${chysla}` : `${chysla} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`} = ${tz(c)}$ ✓`,
  };
}

/** «До квадрата підносимо всю частину»: середній доданок, який найчастіше гублять. */
function kvadratSumy(r: Vypadok): TrenZavdannia {
  const c = nenulove(r, 9);
  const a = r.vybir([1, 2, 3, 5, 7]);
  const b = r.chyslo(1, 40);
  return {
    pytannia: `Обидві частини рівняння $${kor(2, lin(a, b))} = ${lin(1, c)}$ підносять до квадрата. Яке число стоїть у віконці?`,
    vyraz: `$${lin(a, b)} = x^{2} ${c < 0 ? '-' : '+'} \\square x + ${c * c}$`,
    vidpovid: 2 * Math.abs(c),
    nevidome: '$\\square$',
    pidkazka: `Праворуч стоїть ${liniinyi(1, c)} у квадраті. Це не просто сума двох квадратів: є ще подвоєний добуток.`,
    rozviazok: `$(${lin(1, c)})^{2} = ${tex([c * c, 2 * c, 1])}$: подвоєний добуток $x$ і $${Math.abs(c)}$ — це $${2 * Math.abs(c)}x$.`,
  };
}

// ——— Рівень 3 ———

interface ZPriamoiu {
  a: number;
  b: number;
  k: number;
  c: number;
}
/** √(ax + b) = kx + c з двома цілими «кандидатами»; `skilkyStoronnikh` з них сторонні. */
function zPriamoiu(r: Vypadok, skilkyStoronnikh: number): ZPriamoiu {
  for (;;) {
    const k = r.vybir([1, 1, -1]);
    const c = r.chyslo(k < 0 ? 1 : -8, 12);
    const [x1, x2] = r.rizni(2, -9, 14);
    const [a, b] = [x1 + x2 + 2 * k * c, c * c - x1 * x2];
    const prava = [x1, x2].map((x) => k * x + c);
    if (a === 0 || Math.abs(a) > 12 || Math.abs(b) > 90 || (a < 0 && b <= 0) || prava.some((p) => p === 0 || Math.abs(p) > 12)) continue;
    if (prava.filter((p) => p < 0).length !== skilkyStoronnikh) continue;
    return { a, b, k, c };
  }
}
/** Квадратне рівняння, у яке перетворюється √(ax + b) = kx + c. */
const kvadratne = ({ a, b, k, c }: ZPriamoiu) => tex([c * c - b, 2 * k * c - a, 1]);
/** «$x = 9$: ліворуч $\sqrt{9} = 3$, праворуч $6 - 9 = -3$ — сторонній» */
const pidstanovka = ({ a, b, k, c }: ZPriamoiu) =>
  kandydaty(a, b, k, c)
    .map((t) => `При $x = ${tz(t.x)}$ ліворуч маємо $\\sqrt{${a * t.x + b}} = ${t.liva}$, а праворуч $${chys(k, c, t.x)}${chys(k, c, t.x) === tz(t.prava) ? '' : ` = ${tz(t.prava)}`}$: ${t.storonnii ? 'корінь сторонній' : 'підходить ✓'}`)
    .join('. ');

function zStoronnim(r: Vypadok): TrenZavdannia {
  const z = zPriamoiu(r, 1);
  const korin = kandydaty(z.a, z.b, z.k, z.c).find((t) => !t.storonnii)!.x;
  return {
    pytannia: "Розв'яжи рівняння.",
    vyraz: `$${kor(2, lin(z.a, z.b))} = ${lin(z.k, z.c)}$`,
    vidpovid: ch(korin),
    nevidome: '$x$',
    pidkazka: 'Піднеси обидві частини до квадрата: праворуч — квадрат двочлена. Вийде два числа, перевір кожне.',
    rozviazok: `Підносимо до квадрата: $${lin(z.a, z.b)} = ${z.k === 1 && z.c === 0 ? 'x' : `(${lin(z.k, z.c)})`}^{2}$, тобто $${kvadratne(z)} = 0$. ${pidstanovka(z)}. Відповідь: $${tz(korin)}$.`,
  };
}

function yakyiStoronnii(r: Vypadok): TrenZavdannia {
  const skilky = r.vybir([1, 1, 1, 0, 2]);
  const z = zPriamoiu(r, skilky);
  const chysla = kandydaty(z.a, z.b, z.k, z.c);
  const lyshe = (x: number) => `лише ${ch(x)}`;
  const vidpovid = skilky === 0 ? 'жоден' : skilky === 2 ? 'обидва' : lyshe(chysla.find((t) => t.storonnii)!.x);
  return {
    pytannia: `Рівняння $${kor(2, lin(z.a, z.b))} = ${lin(z.k, z.c)}$ піднесли до квадрата й дістали числа $${tz(chysla[0].x)}$ і $${tz(chysla[1].x)}$. Яке з них — сторонній корінь?`,
    vidpovid,
    varianty: [...chysla.map((t) => lyshe(t.x)), 'обидва', 'жоден'],
    pidkazka: "Підстав кожне число в праву частину. Чи може квадратний корінь дорівнювати від'ємному числу?",
    rozviazok: `${pidstanovka(z)}. Відповідь: ${vidpovid}.`,
  };
}

/** x − s√x + p = 0: заміна √x = t дає квадратне рівняння. */
function zamina(r: Vypadok): TrenZavdannia {
  for (;;) {
    const obydva = r.shans(0.35);
    const t1 = r.chyslo(2, 9);
    const t2 = obydva ? r.krim(1, 9, [t1]) : -r.chyslo(1, 9);
    const [s, p] = [t1 + t2, t1 * t2];
    if (s === 0) continue;
    const t = Math.max(t1, t2);
    const x = t * t;
    const [zs, ms] = [s > 0 ? '-' : '+', Math.abs(s)];
    const kvadr = tex([p, -s, 1], 't');
    return {
      pytannia: obydva ? 'Знайди більший корінь рівняння.' : "Розв'яжи рівняння.",
      vyraz: `$x ${zs} ${ms === 1 ? '' : ms}\\sqrt{x} ${p < 0 ? '-' : '+'} ${Math.abs(p)} = 0$`,
      vidpovid: x,
      nevidome: '$x$',
      pidkazka: 'x — це квадрат числа √x. Познач √x буквою t, і рівняння стане квадратним. Пам\'ятай, що t не буває від\'ємним.',
      rozviazok: `Нехай $\\sqrt{x} = t$, $t \\ge 0$: $${kvadr} = 0$. Корені $${tz(Math.min(t1, t2))}$ і $${t}$${obydva ? ', обидва додатні. Більший x дістаємо з більшого t' : ", від'ємний не підходить"}: $\\sqrt{x} = ${t}$, $x = ${x}$. Перевірка: $${x} ${zs} ${ms === 1 ? '' : `${ms} \\cdot `}${t} ${p < 0 ? '-' : '+'} ${Math.abs(p)} = 0$ ✓`,
    };
  }
}

/** Добуток дорівнює нулю, але другий множник має при цьому існувати. */
function dobutok(r: Vypadok): TrenZavdannia {
  for (;;) {
    if (r.shans(0.5)) {
      const [a, b] = r.rizni(2, -9, 12);
      if (a === 0 || b === 0) continue;
      const pidkhodyt = a > b;
      const k = pidkhodyt ? 2 : 1;
      const rivn = `(${lin(1, -a)})${kor(2, lin(1, -b))} = 0`;
      const chomu = `Другий множник дорівнює нулю при $x = ${tz(b)}$ — це корінь. Перший — при $x = ${tz(a)}$, але тоді під коренем $${chys(1, -b, a)} = ${tz(a - b)}$: ${pidkhodyt ? 'корінь існує, тож це теж корінь рівняння' : 'такого кореня не існує, тож число не підходить'}`;
      if (!pidkhodyt && r.shans(0.6))
        return {
          pytannia: "Розв'яжи рівняння.",
          vyraz: `$${rivn}$`,
          vidpovid: ch(b),
          nevidome: '$x$',
          pidkazka: 'Прирівняй до нуля кожен множник. А тоді перевір, чи існує корінь при кожному з цих чисел.',
          rozviazok: `${chomu}. Відповідь: $${tz(b)}$.`,
        };
      return {
        pytannia: `Скільки коренів має рівняння $${rivn}$?`,
        vidpovid: k,
        pidkazka: 'Прирівняй до нуля кожен множник. А тоді перевір, чи існує корінь при кожному з цих чисел.',
        rozviazok: `${chomu}. Відповідь: ${k}.`,
      };
    }
    const a = r.chyslo(2, 9);
    const b = r.krim(-a - 3, a + 3, [0, a, -a]);
    const koreni = [-a, a].filter((x) => x > b);
    if (koreni.length === 2 && r.shans(0.5)) continue;
    return {
      pytannia: `Знайди суму всіх коренів рівняння $(x^{2} - ${a * a})${kor(2, lin(1, -b))} = 0$.`,
      vidpovid: ch(koreni.reduce((s, x) => s + x, 0) + b),
      pidkazka: 'Перший множник дає два числа, другий — одне. Під коренем не може бути від\'ємного числа: перевір, які з них підходять.',
      rozviazok: `Другий множник дорівнює нулю при $x = ${tz(b)}$. Перший — при $x = ${a}$ і $x = ${-a}$. Під коренем має бути $${lin(1, -b)} \\ge 0$, тобто $x \\ge ${tz(b)}$: ${koreni.length === 2 ? 'підходять обидва' : koreni.length === 1 ? `підходить лише $${a}$` : 'не підходить жодне'}. ${koreni.length ? `Корені: $${[b, ...koreni].map(tz).join('$, $')}$, сума $${[b, ...koreni].map((x, i) => (i ? vd(x) : tz(x))).join(' + ')} = ${tz(koreni.reduce((s, x) => s + x, 0) + b)}$` : `Корінь один: $${tz(b)}$`}.`,
    };
  }
}

/** Формули з коренем із життя: треба знайти те, що під коренем. */
function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['obrii', 'maiatnyk', 'halma', 'padinnia'] as const);
  if (vyd === 'obrii') {
    const t = r.chyslo(2, 10);
    const d = tdes(36 * t, 1);
    return {
      pytannia: `Відстань до обрію в кілометрах наближено дорівнює $3{,}6\\sqrt{h}$, де $h$ — висота очей над землею в метрах. З якої висоти видно на $${d}$ км?`,
      vidpovid: t * t,
      odynytsi: 'м',
      pidkazka: `Склади рівняння й спершу знайди сам корінь: поділи ${des(36 * t, 1)} на 3,6.`,
      rozviazok: `$3{,}6\\sqrt{h} = ${d}$, $\\sqrt{h} = ${d} : 3{,}6 = ${t}$, $h = ${t}^{2} = ${t * t}$ м. Перевірка: $3{,}6 \\cdot ${t} = ${d}$ ✓`,
    };
  }
  if (vyd === 'maiatnyk') {
    const T = r.vybir([10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 40, 50, 60]);
    const s = T / 2; // корінь у десятих
    return {
      pytannia: `Одне повне коливання маятника триває приблизно $2\\sqrt{l}$ секунд, де $l$ — довжина нитки в метрах. Яка довжина нитки, якщо коливання триває $${tdes(T, 1)}$ с?`,
      vidpovid: des(s * s, 2),
      odynytsi: 'м',
      pidkazka: `Чому дорівнює корінь із l, якщо два таких корені — це ${des(T, 1)}?`,
      rozviazok: `$2\\sqrt{l} = ${tdes(T, 1)}$, $\\sqrt{l} = ${tdes(s, 1)}$, $l = ${tdes(s, 1)}^{2} = ${tdes(s * s, 2)}$ м. Перевірка: $2 \\cdot ${tdes(s, 1)} = ${tdes(T, 1)}$ ✓`,
    };
  }
  if (vyd === 'halma') {
    const t = r.chyslo(3, 9);
    return {
      pytannia: `Швидкість автомобіля визначають за гальмівним слідом: на сухому асфальті вона приблизно дорівнює $13\\sqrt{s}$ км/год, де $s$ — довжина сліду в метрах. Яка довжина сліду, якщо автомобіль їхав зі швидкістю ${13 * t} км/год?`,
      vidpovid: t * t,
      odynytsi: 'м',
      pidkazka: `Поділи ${13 * t} на 13 — це буде сам корінь. А що тоді під коренем?`,
      rozviazok: `$13\\sqrt{s} = ${13 * t}$, $\\sqrt{s} = ${t}$, $s = ${t}^{2} = ${t * t}$ м. Перевірка: $13 \\cdot ${t} = ${13 * t}$ ✓`,
    };
  }
  const t = r.vybir([1, 2, 3, 4, 5, 6]);
  return {
    pytannia: `Камінь падає з висоти $h$ метрів приблизно $\\sqrt{\\frac{h}{5}}$ секунд. З якої висоти він упав, якщо падав ${t} ${mnozh(t, 'секунду', 'секунди', 'секунд')}?`,
    vidpovid: 5 * t * t,
    odynytsi: 'м',
    pidkazka: `Корінь дорівнює ${t}. Знайди, чому дорівнює дріб під коренем, а тоді — h.`,
    rozviazok: `$\\frac{h}{5} = ${t}^{2} = ${t * t}$, тож $h = 5 \\cdot ${t * t} = ${5 * t * t}$ м. Перевірка: $\\sqrt{${5 * t * t} : 5} = ${t}$ ✓`,
  };
}

export default {
  rivni: ['корінь дорівнює числу', 'вираз під коренем, корінь дорівнює кореню', 'сторонні корені, заміна, добуток, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([korinDorivniuieChyslu, korinDorivniuieChyslu, korinNeparnoho, korinNeparnoho, usamitnyty, usamitnyty, skilkyKoreniv])(r);
    if (riven === 2) return r.vybir([liniinyiPidKorenem, liniinyiPidKorenem, korinDorivniuieKoreniu, korinDorivniuieKoreniu, kvadratPidKorenem, kvadratPidKorenem, usamitnytyVyraz, usamitnytyVyraz, kvadratSumy])(r);
    return r.vybir([zStoronnim, zStoronnim, yakyiStoronnii, zamina, dobutok, zadacha])(r);
  },
} satisfies Henerator;
