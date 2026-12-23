// Задачі на системи рівнянь другого степеня (Істер, алгебра 9, § 14): два числа за сумою й добутком (зокрема
// від'ємні), вибір системи до умови, прямокутник за периметром і площею, катети за сумою й гіпотенузою, різниця
// й сума квадратів, ділянка після зміни сторін; робота (принтери, задачі), зустріч, кінотеатр, двоцифрове число.
import { skilky, skorotyty, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tkoef, tz, vd } from '../alhebra.ts';
import { liva } from '../kvadratni.ts';
import { forma } from '../systemy.ts';

const sys = (a: string, b: string) => `\\begin{cases} ${a} \\\\ ${b} \\end{cases}`;
/** t² − st + p для формули (змінна `z`). */
const kv = (s: number, p: number, z = 't') => liva([[1, 2], [-s, 1], [p, 0]]).replace(/x/g, z);
const chT = (n: number) => (n < 0 ? `−${-n}` : `${n}`);
const des = (n: number) => String(n).replace('.', ',');

// ——— Рівень 1 ———

function sumaDobutok(r: Vypadok, vidiemni = false): TrenZavdannia {
  for (;;) {
    const [p, q] = vidiemni ? [r.chyslo(-12, -1), r.chyslo(1, 12)] : r.rizni(2, 1, 15).sort((a, b) => a - b);
    if (p === q || p + q === 0) continue;
    const [s, d] = [p + q, p * q];
    const bilshe = r.shans();
    const v = bilshe ? q : p;
    return {
      pytannia: `Сума двох чисел дорівнює ${chT(s)}, а їхній добуток — ${chT(d)}. Знайди ${bilshe ? 'більше' : 'менше'} з цих чисел.`,
      vidpovid: chT(v),
      pidkazka: `Склади систему x + y = ${chT(s)}, xy = ${chT(d)}. Числа x і y — корені рівняння t² ${s > 0 ? '−' : '+'} ${tkoef(Math.abs(s), 't')} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = 0.`,
      rozviazok: `$${sys(`x + y = ${tz(s)}`, `xy = ${tz(d)}`)}$, тож $x$ і $y$ — корені рівняння $${kv(s, d)} = 0$: $${tz(p)}$ і $${tz(q)}$. ${bilshe ? 'Більше' : 'Менше'} — $${tz(v)}$. Перевірка: $${tz(p)} + ${vd(q)} = ${tz(s)}$ ✓`,
    };
  }
}

const KONTEKSTY_PR: [string, string, number, number][] = [
  ['ділянки прямокутної форми', 'м', 8, 40],
  ['прямокутника', 'см', 2, 20],
  ['прямокутної кімнати', 'м', 2, 9],
  ['прямокутного аркуша', 'см', 10, 30],
];

function pryamokutnyk(r: Vypadok): TrenZavdannia {
  const [nazva, od, vid, do_] = r.vybir(KONTEKSTY_PR);
  const [a, b] = r.rizni(2, vid, do_).sort((s, t) => s - t);
  const [P, S] = [2 * (a + b), a * b];
  const bilsha = r.shans();
  return {
    pytannia: `Периметр ${nazva} дорівнює ${P} ${od}, а площа — ${S} ${od}². Знайди ${bilsha ? 'більшу' : 'меншу'} сторону.`,
    vidpovid: bilsha ? b : a,
    odynytsi: od,
    pidkazka: `Половина периметра — це сума двох сусідніх сторін: x + y = ${P / 2}, а xy = ${S}.`,
    rozviazok: `Сторони $x$ і $y$: $x + y = ${P} : 2 = ${P / 2}$, $xy = ${S}$. Це корені рівняння $${kv(a + b, S)} = 0$: $${a}$ і $${b}$. ${bilsha ? 'Більша' : 'Менша'} сторона — ${bilsha ? b : a} ${od}. Перевірка: $2 \\cdot (${a} + ${b}) = ${P}$ ✓`,
  };
}

type Vyd = 'suma' | 'riznytsia' | 'dobutok' | 'sumaKv';
const RIVN: Record<Vyd, (v: number) => string> = {
  suma: (v) => `x + y = ${v}`,
  riznytsia: (v) => `x - y = ${v}`,
  dobutok: (v) => `xy = ${v}`,
  sumaKv: (v) => `x^2 + y^2 = ${v}`,
};
const SLOVA: Record<Vyd, (v: number) => string> = {
  suma: (v) => `сума чисел $x$ і $y$ дорівнює $${v}$`,
  riznytsia: (v) => `різниця чисел $x$ і $y$ дорівнює $${v}$`,
  dobutok: (v) => `їхній добуток — $${v}$`,
  sumaKv: (v) => `сума їхніх квадратів — $${v}$`,
};
const PARA: Record<Vyd, Vyd> = { suma: 'riznytsia', riznytsia: 'suma', dobutok: 'sumaKv', sumaKv: 'dobutok' };
const LITERY = ['А', 'Б', 'В', 'Г'];

function vybirSystemy(r: Vypadok): TrenZavdannia {
  const k1 = r.vybir<Vyd>(['suma', 'riznytsia']);
  const k2 = r.vybir<Vyd>(['dobutok', 'sumaKv']);
  // Значення беремо з пари справжніх чисел, щоб умова була правдоподібною.
  const [y0, x0] = r.rizni(2, 1, 9).sort((a, b) => a - b);
  const znach: Record<Vyd, number> = { suma: x0 + y0, riznytsia: x0 - y0, dobutok: x0 * y0, sumaKv: x0 * x0 + y0 * y0 };
  const [v1, v2] = [znach[k1], znach[k2]];
  if (v1 === v2) return vybirSystemy(r);
  const pravylna = sys(RIVN[k1](v1), RIVN[k2](v2));
  const usi = r.peremishaty([
    pravylna,
    sys(RIVN[k1](v2), RIVN[k2](v1)),
    sys(RIVN[PARA[k1]](v1), RIVN[k2](v2)),
    sys(RIVN[k1](v1), RIVN[PARA[k2]](v2)),
  ]);
  const lit = LITERY[usi.indexOf(pravylna)];
  const umova = SLOVA[k1](v1);
  return {
    pytannia: `${umova.charAt(0).toUpperCase()}${umova.slice(1)}, а ${SLOVA[k2](v2)}. Яка система відповідає умові? ${usi.map((s, i) => `${LITERY[i]}) $${s}$`).join('; ')}.`,
    vidpovid: lit,
    varianty: LITERY,
    pidkazka: 'Кожну частину умови перетвори на рівняння і порівняй з варіантами.',
    rozviazok: `${umova.charAt(0).toUpperCase()}${umova.slice(1)}: $${RIVN[k1](v1)}$; ${SLOVA[k2](v2)}: $${RIVN[k2](v2)}$. Це система ${lit}.`,
  };
}

// ——— Рівень 2 ———

const TRIIKY: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [12, 35, 37],
  [9, 40, 41],
];

function katety(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a0, b0, c0] = r.vybir(TRIIKY);
    const k = r.chyslo(1, 6);
    const [a, b, c] = [a0 * k, b0 * k, c0 * k];
    if (c > 60) continue;
    const perymetr = r.shans(0.4);
    const menshyi = r.shans();
    const s = a + b;
    return {
      pytannia: perymetr
        ? `Периметр прямокутного трикутника ${a + b + c} см, а гіпотенуза — ${c} см. Знайди ${menshyi ? 'менший' : 'більший'} катет.`
        : `Сума катетів прямокутного трикутника ${s} см, а гіпотенуза — ${c} см. Знайди ${menshyi ? 'менший' : 'більший'} катет.`,
      vidpovid: menshyi ? a : b,
      odynytsi: 'см',
      pidkazka: `${perymetr ? `Сума катетів — периметр без гіпотенузи: ${a + b + c} − ${c} = ${s}. ` : ''}Склади систему: a + b = ${s}, a² + b² = ${c}².`,
      rozviazok: `${perymetr ? `Сума катетів: $${a + b + c} - ${c} = ${s}$. ` : ''}$a + b = ${s}$, $a^2 + b^2 = ${c * c}$. Підставляємо $b = ${s} - a$: $a^2 + (${s} - a)^2 = ${c * c}$, $${kv(s, a * b, 'a')} = 0$, звідки $a = ${a}$ або $a = ${b}$. Катети ${a} і ${b} см. Перевірка: $${a}^2 + ${b}^2 = ${c * c}$ ✓`,
    };
  }
}

function riznytsiaKvadraty(r: Vypadok): TrenZavdannia {
  const y = r.chyslo(1, 12);
  const d = r.chyslo(1, 6);
  const x = y + d;
  const q = x * x + y * y;
  const bilshe = r.shans();
  return {
    pytannia: `Різниця двох натуральних чисел дорівнює ${d}, а сума їхніх квадратів — ${q}. Знайди ${bilshe ? 'більше' : 'менше'} з цих чисел.`,
    vidpovid: bilshe ? x : y,
    pidkazka: `x − y = ${d}, x² + y² = ${q}. Підстав x = y + ${d} у друге рівняння.`,
    rozviazok: `$x = y + ${d}$, тоді $(y + ${d})^2 + y^2 = ${q}$, $2y^2 + ${2 * d}y - ${q - d * d} = 0$, $${liva([[1, 2], [d, 1], [-x * y, 0]]).replace(/x/g, 'y')} = 0$: $y = ${y}$ або $y = -${x}$. Натуральне — $y = ${y}$, тоді $x = ${x}$. Перевірка: $${x}^2 + ${y}^2 = ${q}$ ✓`,
  };
}

function dilyanka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(6, 25);
    const y = r.chyslo(3, x - 1);
    const da = r.krim(-3, 3, [0]);
    const db = r.krim(-3, 3, [0]);
    const [S1, S2] = [x * y, (x + da) * (y + db)];
    if (S2 === S1) continue;
    // db·x + da·y = L; разом з xy = S1: db·X² − L·X + da·S1 = 0.
    const L = S2 - S1 - da * db;
    const D = L * L - 4 * db * da * S1;
    if (D < 0) continue;
    const koreni = [(L - Math.sqrt(D)) / (2 * db), (L + Math.sqrt(D)) / (2 * db)];
    const dobri = koreni.filter((X) => {
      const Y = S1 / X;
      return X > Y + 1e-9 && Y > 0 && X + da > 0 && Y + db > 0;
    });
    if (dobri.length !== 1 && !(dobri.length === 2 && Math.abs(dobri[0] - dobri[1]) < 1e-9)) continue;
    const zm = (d: number) => (d > 0 ? 'збільшити' : 'зменшити');
    const pyt = r.vybir(['perymetr', 'dovzhyna', 'shyryna'] as const);
    const [vidpovid, shcho, krok] =
      pyt === 'perymetr'
        ? [2 * (x + y), 'довжину огорожі початкової ділянки', `Огорожа: $P = 2 \\cdot (${x} + ${y}) = ${2 * (x + y)}$ м.`]
        : pyt === 'dovzhyna'
          ? [x, 'довжину початкової ділянки', `Довжина — ${x} м.`]
          : [y, 'ширину початкової ділянки', `Ширина — ${y} м.`];
    const pl = (d: number) => (d > 0 ? '+' : '-');
    return {
      pytannia: `Ділянка прямокутної форми має площу ${S1} м², її довжина більша за ширину. Якщо довжину ${zm(da)} на ${Math.abs(da)} м, а ширину ${zm(db)} на ${Math.abs(db)} м, площа стане ${S2} м². Знайди ${shcho}.`,
      vidpovid,
      odynytsi: 'м',
      pidkazka: `xy = ${S1}, (x ${pl(da)} ${Math.abs(da)})(y ${pl(db)} ${Math.abs(db)}) = ${S2}. Розкрий дужки і заміни xy на ${S1}.`,
      rozviazok: `Довжина $x$ м, ширина $y$ м: $xy = ${S1}$, $(x ${pl(da)} ${Math.abs(da)})(y ${pl(db)} ${Math.abs(db)}) = ${S2}$. Розкриваємо дужки й замінюємо $xy$ на $${S1}$: $${db > 0 ? forma(db, da) : forma(-db, -da)} = ${tz(db > 0 ? L : -L)}$. Підстановкою в $xy = ${S1}$ дістаємо $x = ${x}$, $y = ${y}$ (інший корінь не підходить за умовою). ${krok} Перевірка: $${x + da} \\cdot ${y + db} = ${S2}$ ✓`,
    };
  }
}

// ——— Рівень 3 ———

function robota(r: Vypadok): TrenZavdannia {
  for (;;) {
    const pryntery = r.shans();
    const d = r.chyslo(1, pryntery ? 5 : 3);
    const y = r.chyslo(pryntery ? 6 : 3, pryntery ? 30 : 15);
    const x = y - d;
    if (x < 2) continue;
    const nsk = (x * y) / gcd(x, y);
    const max = pryntery ? 300 : 120;
    const kratni = [];
    for (let n = nsk; n <= max; n += nsk) if (n >= (pryntery ? 60 : 24)) kratni.push(n);
    if (!kratni.length) continue;
    const N = r.vybir(kratni);
    const t = N / x - N / y;
    if (t < 1) continue;
    const povilnyi = r.shans();
    const P = (N * d) / t; // xy
    const kroky = `Множимо друге рівняння на $xy$: $${N}(y - x) = ${t}xy$, тож $xy = ${N} \\cdot ${d} : ${t} = ${P}$. Тоді $x(x + ${d}) = ${P}$, $${liva([[1, 2], [d, 1], [-P, 0]])} = 0$: $x = ${x}$ (від'ємний корінь відкидаємо), $y = ${y}$.`;
    if (pryntery)
      return {
        pytannia: `Кожен з двох принтерів має надрукувати ${N} сторінок. Перший друкує за хвилину на ${skilky(d, 'сторінку', 'сторінки', 'сторінок')} менше, ніж другий, і тому працював на ${skilky(t, 'хвилину', 'хвилини', 'хвилин')} довше. Скільки сторінок за хвилину друкує ${povilnyi ? 'перший' : 'другий'} принтер?`,
        vidpovid: povilnyi ? x : y,
        pidkazka: `Нехай перший друкує x стор/хв, а другий — y. Тоді y − x = ${d}, а час: ${N}/x − ${N}/y = ${t}.`,
        rozviazok: `$${sys(`y - x = ${d}`, `\\frac{${N}}{x} - \\frac{${N}}{y} = ${t}`)}$. ${kroky} Перевірка: $${N} : ${x} - ${N} : ${y} = ${t}$ ✓`,
      };
    return {
      pytannia: `Під час канікул Яна та Олег мали розв'язати по ${N} задач. Яна щодня розв'язувала на ${skilky(d, 'задачу', 'задачі', 'задач')} більше, ніж Олег, тому впоралася на ${skilky(t, 'день', 'дні', 'днів')} раніше. Скільки задач щодня розв'язував${povilnyi ? ' Олег' : 'а Яна'}?`,
      vidpovid: povilnyi ? x : y,
      pidkazka: `Олег — x задач на день, Яна — y. Тоді y − x = ${d}, а днів: ${N}/x − ${N}/y = ${t}.`,
      rozviazok: `$${sys(`y - x = ${d}`, `\\frac{${N}}{x} - \\frac{${N}}{y} = ${t}`)}$. ${kroky} Перевірка: $${N} : ${x} - ${N} : ${y} = ${t}$ ✓`,
    };
  }
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function zustrich(r: Vypadok): TrenZavdannia {
  for (;;) {
    const avto = r.shans();
    const [v2, v1] = avto ? r.rizni(2, 8, 20).map((v) => v * 5).sort((a, b) => a - b) : r.rizni(2, 8, 25).sort((a, b) => a - b);
    const S = v1 + v2;
    const [m1, m2] = [(60 * S) / v1, (60 * S) / v2];
    if (!Number.isInteger(m1) || !Number.isInteger(m2)) continue;
    const t = m2 - m1;
    if (t < 5 || t > 120) continue;
    const [kto, kudy] = avto ? ['Два автомобілі', 'містами'] : ['Двоє велосипедистів', 'селами'];
    const shvydshyi = r.shans();
    const [sn, sd] = skorotyty(t, 60);
    return {
      pytannia: `${kto} виїхали одночасно назустріч одне одному з двох пунктів, відстань між якими ${S} км, і зустрілися через годину. Не зупиняючись, вони поїхали далі з тими самими швидкостями, і один прибув у пункт призначення на ${skilky(t, 'хвилину', 'хвилини', 'хвилин')} пізніше за другого. Знайди швидкість ${shvydshyi ? 'швидшого' : 'повільнішого'}, км/год.`,
      vidpovid: shvydshyi ? v1 : v2,
      odynytsi: 'км/год',
      pidkazka: `Швидкості x і y км/год (x > y). За годину разом проїхали ${S} км: x + y = ${S}. Час: ${S}/y − ${S}/x = ${t}/60 год.`,
      rozviazok: `$x + y = ${S}$ (за годину разом проїхали всю відстань) і $\\frac{${S}}{y} - \\frac{${S}}{x} = \\frac{${sn}}{${sd}}$ ($${t}$ хв у годинах). Підстановкою $y = ${S} - x$ дістаємо $x = ${v1}$, $y = ${v2}$. Перевірка: повільніший їде $${S} : ${v2} \\cdot 60 = ${m2}$ хв, швидший — $${m1}$ хв, $${m2} - ${m1} = ${t}$ ✓`,
    };
  }
}

function kinoteatr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const r0 = r.chyslo(8, 30);
    const s0 = r.chyslo(10, 30);
    const ds = r.chyslo(1, 5);
    const [N, M] = [r0 * s0, (r0 + 1) * (s0 + ds)];
    if (N > 700) continue;
    const B = M - N - ds; // ds·r + s = B
    const inshyi = N / (ds * r0); // інший корінь ds·r² − B·r + N = 0
    const tsilyi = Number.isInteger(inshyi) && inshyi !== r0;
    let umova = '';
    if (tsilyi) {
      if (inshyi < r0) {
        const K = Math.max(inshyi, Math.floor((r0 - 1) / 5) * 5);
        umova = `, якщо спочатку рядів було більше за ${K}`;
      } else {
        const K = Math.min(inshyi, Math.ceil((r0 + 1) / 5) * 5);
        umova = `, якщо спочатку рядів було менше за ${K}`;
      }
    }
    const pyt = r.vybir(['stalo', 'bulo', 'mists'] as const);
    const [vidpovid, shcho] =
      pyt === 'stalo'
        ? [r0 + 1, 'Скільки рядів стало']
        : pyt === 'bulo'
          ? [r0, 'Скільки рядів було спочатку']
          : [s0 + ds, 'Скільки місць стало в кожному ряду'];
    return {
      pytannia: `У кінотеатрі було ${skilky(N, 'місце', 'місця', 'місць')} в однакових рядах. Коли в кожному ряду додали ${skilky(ds, 'місце', 'місця', 'місць')} і додали ще один ряд, усього стало ${skilky(M, 'місце', 'місця', 'місць')}. ${shcho}${umova}?`,
      vidpovid,
      pidkazka: `Рядів r, місць у ряду s: rs = ${N}, (r + 1)(s + ${ds}) = ${M}.`,
      rozviazok: `$rs = ${N}$, $(r + 1)(s + ${ds}) = ${M}$, тобто $rs + ${ds === 1 ? '' : ds}r + s + ${ds} = ${M}$, звідки ${ds === 1 ? '' : `$${ds}r + s = ${B}$, `}$s = ${B} - ${ds === 1 ? '' : ds}r$. Тоді $r(${B} - ${ds === 1 ? '' : ds}r) = ${N}$, $${liva([[ds, 2], [-B, 1], [N, 0]]).replace(/x/g, 'r')} = 0$: $r = ${r0}$${tsilyi ? ` або $r = ${inshyi}$ (не підходить за умовою)` : ' (другий корінь дробовий — не підходить)'}. Було ${skilky(r0, 'ряд', 'ряди', 'рядів')}, у кожному ${skilky(s0, 'місце', 'місця', 'місць')}; стало ${skilky(r0 + 1, 'ряд', 'ряди', 'рядів')}, у кожному ${skilky(s0 + ds, 'місце', 'місця', 'місць')}. Перевірка: $${r0 + 1} \\cdot ${s0 + ds} = ${M}$ ✓`,
    };
  }
}

/** Двоцифрові числа, які однозначно задаються «у k разів більше за суму цифр і в m разів — за добуток». */
const DVOTSYFROVI = (() => {
  const vsi: { n: number; a: number; b: number; k: number; m: number }[] = [];
  for (let n = 11; n <= 99; n++) {
    const [a, b] = [Math.floor(n / 10), n % 10];
    if (!b) continue;
    const k = n / (a + b);
    const m = n / (a * b);
    if (Number.isInteger(k) && Number.isInteger(m * 2) && m > 1) vsi.push({ n, a, b, k, m });
  }
  return vsi.filter((v) => {
    let odnakovi = 0;
    for (let n = 10; n <= 99; n++) {
      const [a, b] = [Math.floor(n / 10), n % 10];
      if (n === v.k * (a + b) && n === v.m * a * b) odnakovi++;
    }
    return odnakovi === 1;
  });
})();

const razy = (k: number) => (Number.isInteger(k) ? skilky(k, 'раз', 'рази', 'разів') : `${des(k)} раза`);

function dvotsyfrove(r: Vypadok): TrenZavdannia {
  const { n, a, b, k, m } = r.vybir(DVOTSYFROVI);
  return {
    pytannia: `Знайди двоцифрове число, яке в ${razy(k)} більше за суму своїх цифр і в ${razy(m)} більше за їхній добуток.`,
    vidpovid: n,
    pidkazka: `Цифри a і b: 10a + b = ${k}(a + b) і 10a + b = ${des(m)}ab. З першого рівняння вирази b через a.`,
    rozviazok: `$10a + b = ${k}(a + b)$, тож $${10 - k}a = ${k - 1}b$. Друге рівняння: $10a + b = ${String(m).replace('.', '{,}')}ab$. Звідси $a = ${a}$, $b = ${b}$, число ${n}. Перевірка: $${n} : ${a + b} = ${k}$, $${n} : ${a * b} = ${String(m).replace('.', '{,}')}$ ✓`,
  };
}

export default {
  rivni: ['числа, прямокутник, вибір системи', 'катети, різниця, ділянка', 'робота, рух, кінотеатр, цифри'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(r: Vypadok) => sumaDobutok(r), pryamokutnyk, vybirSystemy])(r);
    if (riven === 2) return r.vybir([(r: Vypadok) => sumaDobutok(r, true), katety, riznytsiaKvadraty, dilyanka])(r);
    return r.vybir([robota, zustrich, kinoteatr, dvotsyfrove, dilyanka])(r);
  },
} satisfies Henerator;
