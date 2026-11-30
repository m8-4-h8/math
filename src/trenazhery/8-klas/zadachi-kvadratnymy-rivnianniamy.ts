// Квадратне рівняння як математична модель: прямокутник x(x + d) = S, ряди в залі, числа з відомим добутком,
// «кожен з кожним» (n(n − 1) : 2 партій, n(n − 1) подарунків), діагоналі n(n − 3) : 2, висота h = vt − 5t²,
// рамка навколо фото, доріжка навколо клумби, катети за теоремою Піфагора. Головне — відібрати корені за змістом.
import { skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { dTeX, koreniTeX, rivn } from '../kvadratni.ts';

// Розв'язок зведеного рівняння x² + px + q = 0 з цілими коренями.
const krokyZvedenoho = (p: number, q: number) => `$${rivn(1, p, q)}$, $${dTeX(1, p, q)}$, ${koreniTeX(1, p, p * p - 4 * q)}`;

// Прямокутник: одна сторона на d більша за другу, площа S. Питаємо меншу, більшу сторону або периметр.
function pryamokutnyk(r: Vypadok, shcho: 'mensha' | 'bilsha' | 'perymetr'): TrenZavdannia {
  const w = r.chyslo(3, 25);
  const d = r.chyslo(2, 12);
  const S = w * (w + d);
  const [obiekt, od] = r.vybir([
    ['прямокутника', 'см'],
    ['прямокутної ділянки', 'м'],
    ['прямокутного аркуша картону', 'см'],
    ['прямокутної кімнати', 'м'],
  ] as const);
  if (od === 'м' && obiekt.includes('кімнати') && w > 8) return pryamokutnyk(r, shcho);
  const P = 2 * (w + w + d);
  const pytannia = {
    mensha: 'Знайди меншу сторону.',
    bilsha: 'Знайди більшу сторону.',
    perymetr: 'Знайди периметр.',
  }[shcho];
  const vidpovid = { mensha: w, bilsha: w + d, perymetr: P }[shcho];
  const kinets = {
    mensha: `Менша сторона ${w} ${od}.`,
    bilsha: `Більша сторона ${w} + ${d} = ${w + d} ${od}.`,
    perymetr: `Сторони ${w} ${od} і ${w + d} ${od}, тож P = 2 · (${w} + ${w + d}) = ${P} ${od}.`,
  }[shcho];
  return {
    pytannia: `Одна сторона ${obiekt} на ${d} ${od} більша за другу, а площа дорівнює ${S} ${od}². ${pytannia}`,
    vidpovid,
    odynytsi: od,
    pidkazka: `Познач меншу сторону x ${od}, тоді більша (x + ${d}) ${od}. Площа — їх добуток.`,
    rozviazok: `$x(x + ${d}) = ${S}$, ${krokyZvedenoho(d, -S)}. Довжина не буває від'ємною, тож x = ${w}. ${kinets} Перевірка: ${w} · ${w + d} = ${S} ✓`,
  };
}

// Ряди в залі: місць у ряду на d більше, ніж рядів (або на d менше).
function riady(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(8, 30);
  const d = r.chyslo(2, 10);
  const bilshe = r.shans(0.7);
  const m = bilshe ? n + d : n - d;
  if (m < 5) return riady(r);
  const N = n * m;
  const zal = r.vybir(['кінотеатрі', 'концертній залі', 'актовій залі школи']);
  return {
    pytannia: `У ${zal} ${N} місць. Кількість місць у кожному ряду на ${d} ${bilshe ? 'більша' : 'менша'} за кількість рядів. Скільки рядів у залі?`,
    vidpovid: n,
    pidkazka: `Познач кількість рядів x. Тоді в кожному ряду x ${bilshe ? '+' : '−'} ${d} місць, а всього місць — добуток.`,
    rozviazok: `$x(x ${bilshe ? '+' : '-'} ${d}) = ${N}$, ${krokyZvedenoho(bilshe ? d : -d, -N)}. Кількість рядів додатна, тож ${n}. Перевірка: ${n} · ${m} = ${N} ✓`,
  };
}

// Два натуральні числа: одне на d більше за друге, добуток P (d = 1 — послідовні числа).
function chysla(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(4, 30);
  const d = r.chyslo(1, 9);
  const P = x * (x + d);
  const bilshe = r.shans();
  const umova = d === 1 ? `Добуток двох послідовних натуральних чисел дорівнює ${P}.` : `Одне з двох натуральних чисел на ${d} більше за друге, а їх добуток дорівнює ${P}.`;
  return {
    pytannia: `${umova} Знайди ${bilshe ? 'більше' : 'менше'} з цих чисел.`,
    vidpovid: bilshe ? x + d : x,
    pidkazka: `Познач менше число n, тоді більше n + ${d}.`,
    rozviazok: `$n(n + ${d}) = ${P}$, ${krokyZvedenoho(d, -P).replace(/x/g, 'n')}. Число натуральне, тож n = ${x}; ${bilshe ? `більше: ${x} + ${d} = ${x + d}` : `менше — ${x}`}. Перевірка: ${x} · ${x + d} = ${P} ✓`,
  };
}

// «Кожен з кожним»: партії, рукостискання, матчі — n(n − 1) : 2; подарунки, листівки — n(n − 1), без ділення на 2.
function kozhenZKozhnym(r: Vypadok): TrenZavdannia {
  const navpil = r.shans(0.6);
  const n = navpil ? r.chyslo(4, 16) : r.chyslo(3, 12);
  const P = navpil ? (n * (n - 1)) / 2 : n * (n - 1);
  const umova = navpil
    ? r.vybir([
        `На шаховому турнірі кожен учасник зіграв з кожним по одній партії. Усього зіграли ${skilky(P, 'партію', 'партії', 'партій')}. Скільки шахістів грало?`,
        `Під час зустрічі кожен потиснув руку кожному. Усього було ${skilky(P, 'рукостискання', 'рукостискання', 'рукостискань')}. Скільки людей прийшло на зустріч?`,
        `У шкільному турнірі з волейболу кожна команда зіграла з кожною по одному матчу. Усього зіграли ${skilky(P, 'матч', 'матчі', 'матчів')}. Скільки команд брало участь?`,
      ])
    : r.vybir([
        `Друзі обмінялися листівками: кожен подарував кожному по одній. Усього було ${skilky(P, 'листівку', 'листівки', 'листівок')}. Скільки друзів?`,
        `Члени родини підготували подарунки: кожен — кожному іншому по одному. Під ялинкою опинилося ${skilky(P, 'подарунок', 'подарунки', 'подарунків')}. Скільки людей у родині?`,
      ]);
  const D = 1 + 4 * (navpil ? 2 * P : P);
  return {
    pytannia: umova,
    vidpovid: n,
    pidkazka: navpil
      ? 'Кожен з n учасників — у парі з n − 1 іншими, але так кожну пару пораховано двічі.'
      : 'Кожен з n людей подарував n − 1 подарунків. Тут кожен подарунок окремий — ділити на 2 не треба.',
    rozviazok: navpil
      ? `Кожну пару пораховано двічі, тож $\\frac{n(n - 1)}{2} = ${P}$, $n(n - 1) = ${2 * P}$, $n^2 - n - ${2 * P} = 0$, $D = 1 + 4 \\cdot ${2 * P} = ${D}$, $\\sqrt{D} = ${2 * n - 1}$, $n = \\frac{1 + ${2 * n - 1}}{2} = ${n}$ (другий корінь від'ємний). Перевірка: ${n} · ${n - 1} : 2 = ${P} ✓`
      : `Кожен подарунок окремий, тож $n(n - 1) = ${P}$, $n^2 - n - ${P} = 0$, $D = 1 + 4 \\cdot ${P} = ${D}$, $\\sqrt{D} = ${2 * n - 1}$, $n = \\frac{1 + ${2 * n - 1}}{2} = ${n}$ (другий корінь від'ємний). Перевірка: ${n} · ${n - 1} = ${P} ✓`,
  };
}

// Опуклий многокутник має Q діагоналей: n(n − 3) : 2 = Q.
function diahonali(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(5, 20);
  const Q = (n * (n - 3)) / 2;
  const D = 9 + 8 * Q;
  return {
    pytannia: `Опуклий многокутник має ${skilky(Q, 'діагональ', 'діагоналі', 'діагоналей')}. Скільки в нього вершин?`,
    vidpovid: n,
    pidkazka: 'З кожної з n вершин виходить n − 3 діагоналі (не до себе і не до двох сусідніх), і кожну діагональ пораховано двічі.',
    rozviazok: `$\\frac{n(n - 3)}{2} = ${Q}$, $n^2 - 3n - ${2 * Q} = 0$, $D = 9 + 4 \\cdot ${2 * Q} = ${D}$, $\\sqrt{D} = ${2 * n - 3}$, $n = \\frac{3 + ${2 * n - 3}}{2} = ${n}$ (другий корінь від'ємний). Перевірка: ${n} · ${n - 3} : 2 = ${Q} ✓`,
  };
}

// Сума сусідніх сторін s і площа S: обидва корені — це дві сторони того самого прямокутника.
function sumaStorin(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 3, 20).sort((u, v) => u - v);
  const s = a + b;
  const S = a * b;
  const bilsha = r.shans();
  return {
    pytannia: `Сума двох сусідніх сторін прямокутника ${s} см, а його площа ${S} см². Знайди ${bilsha ? 'більшу' : 'меншу'} сторону.`,
    vidpovid: bilsha ? b : a,
    odynytsi: 'см',
    pidkazka: `Якщо одна сторона x см, то друга (${s} − x) см.`,
    rozviazok: `$x(${s} - x) = ${S}$, ${krokyZvedenoho(-s, S)}. Обидва корені підходять: якщо одна сторона ${a} см, то друга ${s} − ${a} = ${b} см, і навпаки. ${bilsha ? 'Більша' : 'Менша'} — ${bilsha ? b : a} см. Перевірка: ${a} · ${b} = ${S} ✓`,
  };
}

// Висота тіла h = vt − 5t²: на висоті h тіло буває двічі (угору і вниз); падіння — h = 0.
function vysota(r: Vypadok, padinnia = false): TrenZavdannia {
  const t1 = r.chyslo(1, 3);
  const t2 = r.chyslo(t1 + 1, t1 + 4);
  const s = t1 + t2;
  const v = 5 * s;
  const h = 5 * t1 * t2;
  const [tilo, vono] = v <= 25 ? ['М\'яч підкинули', 'він'] : ['Сигнальну ракету випустили', 'вона'];
  const formula = `Висоту (у м) через t с знаходять за формулою h = ${v}t − 5t².`;
  const zamina = (k: string) => k.replace(/x/g, 't');
  if (padinnia) {
    return {
      pytannia: `${tilo} вертикально вгору зі швидкістю ${v} м/с. ${formula} Через скільки секунд ${vono} впаде на землю?`,
      vidpovid: s,
      odynytsi: 'с',
      pidkazka: 'На землі висота дорівнює 0. Винеси t за дужки.',
      rozviazok: `$${v}t - 5t^2 = 0$, $5t(${s} - t) = 0$, тож t = 0 (момент кидка) або t = ${s}. Упаде через ${s} с. Перевірка: ${v} · ${s} − 5 · ${s * s} = 0 ✓`,
    };
  }
  const vpershe = r.shans();
  return {
    pytannia: `${tilo} вертикально вгору зі швидкістю ${v} м/с. ${formula} Через скільки секунд ${vono} ${vono === 'він' ? (vpershe ? 'уперше' : 'удруге') : vpershe ? 'вперше' : 'вдруге'} опиниться на висоті ${h} м?`,
    vidpovid: vpershe ? t1 : t2,
    odynytsi: 'с',
    pidkazka: `Підстав h = ${h}, перенеси все в один бік і поділи на 5.`,
    rozviazok: `$${v}t - 5t^2 = ${h}$, $5t^2 - ${v}t + ${h} = 0$, ділимо на 5: ${zamina(krokyZvedenoho(-s, t1 * t2))}. Обидва корені підходять: через ${t1} с тіло летить угору, через ${t2} с — падає. ${vpershe ? 'Уперше' : 'Удруге'} — через ${vpershe ? t1 : t2} с. Перевірка: ${v} · ${vpershe ? t1 : t2} − 5 · ${(vpershe ? t1 : t2) ** 2} = ${h} ✓`,
  };
}

// Рамка сталої ширини навколо фото a × b: (a + 2x)(b + 2x) − ab = R.
function ramka(r: Vypadok): TrenZavdannia {
  const [a, b] = r.vybir([
    [10, 15],
    [9, 13],
    [13, 18],
    [15, 21],
    [20, 30],
    [21, 30],
    [30, 40],
  ] as const);
  const x = r.chyslo(1, 5);
  const s = a + b;
  const R = (a + 2 * x) * (b + 2 * x) - a * b;
  const [A, B, C] = [2, s, -R / 2];
  return {
    pytannia: `Фото розміром ${a} × ${b} см вставили в рамку сталої ширини. Площа рамки ${R} см². Яка ширина рамки?`,
    vidpovid: x,
    odynytsi: 'см',
    pidkazka: 'Якщо ширина рамки x см, то фото разом з рамкою має сторони (a + 2x) і (b + 2x). Площа рамки — різниця площ.',
    rozviazok: `$(${a} + 2x)(${b} + 2x) - ${a * b} = ${R}$, $4x^2 + ${2 * s}x - ${R} = 0$, ділимо на 2: $${rivn(A, B, C)}$, $${dTeX(A, B, C)}$, ${koreniTeX(A, B, B * B - 4 * A * C)}. Ширина додатна — ${x} см. Перевірка: ${a + 2 * x} · ${b + 2 * x} − ${a * b} = ${R} ✓`,
  };
}

// Доріжка сталої ширини навколо клумби на ділянці A × B: (A − 2x)(B − 2x) = F. Обидва корені додатні, але один завеликий.
function dorizhka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(1, 3);
    const B = r.chyslo(2 * x + 2, 14);
    const A = r.chyslo(B + 1, 20);
    if ((A + B) % 2) continue;
    const F = (A - 2 * x) * (B - 2 * x);
    const x2 = (A + B) / 2 - x;
    const [k1, k0] = [-(A + B), x * (A + B) - 2 * x * x];
    return {
      pytannia: `Ділянка має форму прямокутника ${A} × ${B} м. Посередині зробили прямокутну клумбу площею ${F} м² так, що навколо неї до меж ділянки лишилася доріжка сталої ширини. Яка ширина доріжки?`,
      vidpovid: x,
      odynytsi: 'м',
      pidkazka: 'Якщо ширина доріжки x м, то сторони клумби (A − 2x) і (B − 2x). Перевір обидва корені за змістом.',
      rozviazok: `$(${A} - 2x)(${B} - 2x) = ${F}$, $4x^2 - ${2 * (A + B)}x + ${A * B - F} = 0$, ділимо на 2: $${rivn(2, k1, k0)}$, $${dTeX(2, k1, k0)}$, ${koreniTeX(2, k1, k1 * k1 - 8 * k0)}. Корінь ${x2} не підходить: сторона клумби була б ${B} − 2 · ${x2} = ${B - 2 * x2} м. Отже, ${x} м. Перевірка: ${A - 2 * x} · ${B - 2 * x} = ${F} ✓`,
    };
  }
}

// Прямокутний трикутник: катети відрізняються на d, гіпотенуза c. x² + (x + d)² = c² → x² + dx − ab = 0.
function pifahor(r: Vypadok): TrenZavdannia {
  const [a0, b0, c0] = r.vybir([
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
    [20, 21, 29],
    [9, 40, 41],
    [12, 35, 37],
  ] as const);
  const k = a0 === 3 ? r.chyslo(1, 6) : 1;
  const [a, b, c] = [a0 * k, b0 * k, c0 * k];
  const d = b - a;
  const perymetr = r.shans();
  return {
    pytannia: `Один з катетів прямокутного трикутника на ${d} см більший за другий, а гіпотенуза дорівнює ${c} см. ${perymetr ? 'Знайди периметр трикутника.' : 'Знайди менший катет.'}`,
    vidpovid: perymetr ? a + b + c : a,
    odynytsi: 'см',
    pidkazka: `Менший катет x см, більший (x + ${d}) см. За теоремою Піфагора сума квадратів катетів дорівнює квадрату гіпотенузи.`,
    rozviazok: `$x^2 + (x + ${d})^2 = ${c}^2$, $2x^2 + ${2 * d}x + ${d * d} = ${c * c}$, ділимо на 2 і переносимо: ${krokyZvedenoho(d, -a * b)}. Катет додатний — ${a} см, другий ${a} + ${d} = ${b} см.${perymetr ? ` Периметр: ${a} + ${b} + ${c} = ${a + b + c} см.` : ''} Перевірка: ${a * a} + ${b * b} = ${c * c} ✓`,
  };
}

// Добуток двох послідовних натуральних чисел на Q більший за їх суму: n(n + 1) − (2n + 1) = Q.
function dobutokISuma(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(5, 25);
  const Q = n * n - n - 1;
  const bilshe = r.shans();
  return {
    pytannia: `Добуток двох послідовних натуральних чисел на ${Q} більший за їх суму. Знайди ${bilshe ? 'більше' : 'менше'} з цих чисел.`,
    vidpovid: bilshe ? n + 1 : n,
    pidkazka: 'Числа n і n + 1. Добуток мінус сума дорівнює даному числу.',
    rozviazok: `$n(n + 1) - (n + n + 1) = ${Q}$, $n^2 - n - 1 = ${Q}$, ${krokyZvedenoho(-1, -(Q + 1)).replace(/x/g, 'n')}. Натуральне — ${n}, числа ${n} і ${n + 1}. Перевірка: ${n} · ${n + 1} − (${n} + ${n + 1}) = ${Q} ✓`,
  };
}

export default {
  rivni: ['площа, ряди, числа', 'відбір коренів і «кожен з кожним»', 'рух, рамка, доріжка, Піфагор'],
  zavdannia(r, riven) {
    if (riven === 1)
      return r.vybir([
        (v: Vypadok) => pryamokutnyk(v, 'mensha'),
        (v: Vypadok) => pryamokutnyk(v, 'bilsha'),
        riady,
        chysla,
      ])(r);
    if (riven === 2)
      return r.vybir([kozhenZKozhnym, kozhenZKozhnym, diahonali, (v: Vypadok) => pryamokutnyk(v, 'perymetr'), sumaStorin, (v: Vypadok) => vysota(v)])(r);
    return r.vybir([(v: Vypadok) => vysota(v), (v: Vypadok) => vysota(v, true), ramka, dorizhka, pifahor, dobutokISuma])(r);
  },
} satisfies Henerator;
