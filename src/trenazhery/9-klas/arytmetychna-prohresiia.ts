// Арифметична прогресія (Істер, алгебра 9, § 16): різниця (зокрема від'ємна й десяткова), n-й член за формулою
// aₙ = a₁ + d(n − 1), вибір прогресії серед послідовностей, перший член і різниця за двома членами, чи містить
// прогресія число, перший від'ємний член, середнє арифметичне сусідів, aₖ + aₗ = aₚ + aₛ, задачі.
import { ch, des, tdes, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chlen, tex } from '../alhebra.ts';
import { chl, perelik } from '../poslidovnosti.ts';

// Значення зберігаємо в десятих частках: 328 — це 32,8. Так десяткові дроби рахуються без похибок.
const D = (v: number) => des(v, 1);
const T = (v: number) => tdes(v, 1);
const TV = (v: number) => (v < 0 ? `(${T(v)})` : T(v));
const BUKVY = ['a', 'b', 'c', 'x', 'y'];
const LITERY = ['А', 'Б', 'В', 'Г'];
const NI = 'ні';

/** «32{,}8 + (-0{,}4) \cdot 19 = 32{,}8 - 7{,}6 = 25{,}2» — обчислення aₙ = a₁ + d(n − 1). */
function lantsiuh(a1: number, d: number, n: number) {
  const kroky = d * (n - 1);
  const an = a1 + kroky;
  const persha = `${T(a1)} + ${TV(d)} \\cdot ${n - 1}`;
  const druha = `${T(a1)} ${kroky < 0 ? '-' : '+'} ${T(Math.abs(kroky))}`;
  return n - 1 === 1 || Math.abs(d) === 10 ? `${persha} = ${T(an)}` : `${persha} = ${druha} = ${T(an)}`;
}

/** Перші члени прогресії. */
const pershi = (a1: number, d: number, k: number) => Array.from({ length: k }, (_, i) => a1 + i * d);

/** Різниця: ціла або десяткова, ненульова. */
const riznytsia10 = (r: Vypadok, desiatkova: boolean) =>
  desiatkova ? r.krim(-25, 25, [-20, -10, 0, 10, 20]) : 10 * r.krim(-9, 9, [0]);

// ——— Рівень 1 ———

function znaidyRiznytsiu(r: Vypadok, pidstup: boolean): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const desiatkova = pidstup && r.shans(0.6);
  const d = pidstup && !desiatkova ? -10 * r.chyslo(2, 9) : riznytsia10(r, desiatkova);
  const a1 = desiatkova ? r.chyslo(-60, 90) : 10 * r.chyslo(-15, 30);
  const chleny = pershi(a1, d, 4);
  return {
    pytannia: `Знайди різницю арифметичної прогресії $(${b}_n)$: ${perelik(chleny.map(D))}; …`,
    vidpovid: D(d),
    nevidome: '$d$',
    pidkazka: `Від другого члена відніми перший: $d = ${b}_2 - ${b}_1$. ${d < 0 ? 'Члени зменшуються — якою має бути різниця?' : ''}`.trim(),
    rozviazok: `d = ${chl(b, 2)} − ${chl(b, 1)}, тобто $${T(chleny[1])} - ${TV(a1)} = ${T(d)}$. Перевірка: $${T(chleny[2])} - ${TV(chleny[1])} = ${T(d)}$ ✓`,
  };
}

function ntyiChlen(r: Vypadok, desiatkova: boolean): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const a1 = desiatkova ? r.krim(-150, 400, [0]) : 10 * r.krim(-30, 40, [0]);
  const d = riznytsia10(r, desiatkova);
  const n = r.chyslo(5, desiatkova ? 30 : 40);
  const an = a1 + d * (n - 1);
  return {
    pytannia: `В арифметичній прогресії $(${b}_n)$ $${b}_1 = ${T(a1)}$, $d = ${T(d)}$. Знайди $${b}_{${n}}$.`,
    vidpovid: D(an),
    pidkazka: `Від $${b}_1$ до $${b}_{${n}}$ — ${n - 1} кроків по $d$: $${b}_{${n}} = ${b}_1 + ${n - 1}d$.`,
    rozviazok: `За формулою ${chl(b, 'n')} = ${chl(b, 1)} + d(n − 1) маємо $${lantsiuh(a1, d, n)}$.`,
  };
}

/** Яка з послідовностей — арифметична прогресія (А–Г). */
function chyProhresiia(r: Vypadok, pidstup: boolean): TrenZavdannia {
  for (;;) {
    const a1 = r.chyslo(-9, 15);
    const d = pidstup && r.shans(0.4) ? 0 : r.krim(-6, 7, [0]);
    const prohresiia = pershi(a1, d, 4);
    const x = r.chyslo(1, 9);
    const c = r.chyslo(1, 5);
    const khybni = r.peremishaty([
      [a1, a1 + d, a1 + 2 * d, a1 + 3 * d + r.vybir([-1, 1])], // остання різниця інша
      [c, c + 1, c + 3, c + 6], // різниці 1, 2, 3
      [x, -x, x, -x], // знаки чергуються
      [c, 2 * c, 4 * c, 8 * c], // множимо на 2
      [x * x, (x + 1) ** 2, (x + 2) ** 2, (x + 3) ** 2], // квадрати
      [a1, a1 + d, a1 + d, a1 + 2 * d], // повтор посередині
    ]).slice(0, 3);
    const usi = r.peremishaty([prohresiia, ...khybni]);
    const zapysy = usi.map((s) => perelik(s.map(ch)));
    if (new Set(zapysy).size < 4) continue;
    const i = usi.indexOf(prohresiia);
    const rizn = (s: number[]) => s.slice(1).map((v, j) => ch(v - s[j])).join(', ');
    return {
      pytannia: `Яка з послідовностей — арифметична прогресія? ${zapysy.map((z, j) => `${LITERY[j]}) ${z}`).join('.  ')}.`,
      vidpovid: LITERY[i],
      varianty: LITERY,
      pidkazka: 'Порахуй різниці сусідніх членів (наступний мінус попередній). У прогресії вони всі однакові.',
      rozviazok: `Різниці сусідніх членів: ${usi.map((s, j) => `${LITERY[j]}) ${rizn(s)}`).join('; ')}. Однакові лише у ${LITERY[i]}${d === 0 ? ' (усі нулі: стала послідовність — теж прогресія, $d = 0$)' : ''}.`,
    };
  }
}

// ——— Рівень 2 ———

function pershyiChlen(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const desiatkova = r.shans(0.3);
  const d = riznytsia10(r, desiatkova);
  const a1 = desiatkova ? r.krim(-90, 90, [0]) : 10 * r.krim(-25, 25, [0]);
  const k = r.chyslo(3, 15);
  const ak = a1 + d * (k - 1);
  return {
    pytannia: `В арифметичній прогресії $(${b}_n)$ $${b}_{${k}} = ${T(ak)}$, $d = ${T(d)}$. Знайди $${b}_1$.`,
    vidpovid: D(a1),
    nevidome: `$${b}_1$`,
    pidkazka: `$${b}_{${k}} = ${b}_1 + ${k - 1}d$. Тож $${b}_1 = ${b}_{${k}} - ${k - 1}d$.`,
    rozviazok: `${chl(b, 1)} = ${chl(b, k)} − ${k - 1}d, тобто $${T(ak)} - ${k - 1} \\cdot ${TV(d)} = ${T(a1)}$. Перевірка: $${lantsiuh(a1, d, k)}$ ✓`,
  };
}

function riznytsiaZDvokh(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const k = r.chyslo(4, 21);
  const d = r.shans(0.3) ? 5 * r.krim(-5, 5, [0, -2, 2, -4, 4]) : 10 * r.krim(-7, 7, [0]);
  const a1 = 10 * r.krim(-20, 30, [0]);
  const ak = a1 + d * (k - 1);
  return {
    pytannia: `В арифметичній прогресії $(${b}_n)$ $${b}_1 = ${T(a1)}$, $${b}_{${k}} = ${T(ak)}$. Знайди різницю $d$.`,
    vidpovid: D(d),
    nevidome: '$d$',
    pidkazka: `$${b}_{${k}} = ${b}_1 + ${k - 1}d$ — між першим і ${k}-м членом ${k - 1} кроків, а не ${k}.`,
    rozviazok: `${chl(b, k)} = ${chl(b, 1)} + ${k - 1}d, тож ${k - 1}d = ${chl(b, k)} − ${chl(b, 1)}, тобто $${T(ak)} - ${TV(a1)} = ${T(ak - a1)}$, і $d = ${T(ak - a1)} : ${k - 1} = ${T(d)}$.`,
  };
}

function chyMistyt(r: Vypadok): TrenZavdannia {
  const a1 = r.krim(-20, 30, [0]);
  const d = r.krim(-8, 9, [0, 1, -1]);
  const vyd = r.vybir(['tak', 'tak', 'ni'] as const);
  const n0 = r.chyslo(8, 45);
  const x = a1 + d * (n0 - 1) + (vyd === 'ni' ? r.chyslo(1, Math.abs(d) - 1) * Math.sign(d) : 0);
  const k = d; // aₙ = dn + (a₁ − d)
  const c = a1 - d;
  const formula = tex([c, k], 'n');
  const prava = x - c;
  return {
    pytannia: `Чи є число ${ch(x)} членом арифметичної прогресії ${perelik(pershi(a1, d, 3).map(ch))}; …? Якщо так, запиши його номер; якщо ні, напиши «ні».`,
    vidpovid: vyd === 'tak' ? n0 : [NI, 'не є', 'не'],
    pidkazka: `Знайди $d$, запиши формулу $a_n = a_1 + d(n - 1)$ і розв'яжи рівняння $a_n = ${x}$. Номер має бути натуральним.`,
    rozviazok:
      `d = ${ch(a1 + d)} − ${a1 < 0 ? `(${ch(a1)})` : ch(a1)} = ${ch(d)}; aₙ = ${ch(a1)} + ${d < 0 ? `(${ch(d)})` : d}(n − 1), тобто $a_n = ${formula}$. ` +
      `$${formula} = ${x}$, $${k}n = ${prava}$, ` +
      (vyd === 'tak' ? `$n = ${n0}$ — натуральне, тож ${ch(x)} = ${chl('a', n0)}.` : `$n = ${chastka(prava, k)}$ — не ціле число, тож ${ch(x)} у прогресії немає.`),
  };
}

/** Різниця прогресії aₙ = kn + c — це k, а не c. */
function formulaDn(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const k = r.krim(-9, 9, [0, 1, -1]);
  const c = r.krim(-15, 15, [0, k]);
  const p = [c, k];
  if (r.shans()) {
    return {
      pytannia: `Арифметичну прогресію задано формулою $${b}_n = ${tex(p, 'n')}$. Знайди її різницю.`,
      vidpovid: k,
      pokaz: ch(k),
      nevidome: '$d$',
      pidkazka: `Знайди два сусідні члени, наприклад $${b}_1$ і $${b}_2$, і відніми.`,
      rozviazok: `${chl(b, 1)} = ${ch(k + c)}, ${chl(b, 2)} = ${ch(2 * k + c)}, d = ${chl(b, 2)} − ${chl(b, 1)} = ${ch(k)}. Різниця — це коефіцієнт при n, а не вільний член.`,
    };
  }
  const m = r.chyslo(3, 12);
  const suma = 3 * (k * m + c);
  return {
    pytannia: `Арифметичну прогресію задано формулою $${b}_n = ${tex(p, 'n')}$. Знайди суму $${b}_{${m - 1}} + ${b}_{${m}} + ${b}_{${m + 1}}$.`,
    vidpovid: suma,
    pokaz: ch(suma),
    pidkazka: `Середній член — середнє арифметичне сусідніх, тож сума трьох сусідніх членів дорівнює $3 \\cdot ${b}_{${m}}$.`,
    rozviazok: `${[m - 1, m, m + 1].map((n) => `${chl(b, n)} = ${ch(k * n + c)}`).join(', ')}; сума: ${[m - 1, m, m + 1].map((n) => ch(k * n + c)).join(' + ').replace(/\+ −/g, '− ')} = ${ch(suma)}.`,
  };
}

// ——— Рівень 3 ———

/** Скорочений дріб або десятковий запис для формули. */
function chastka(chys: number, znam: number) {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const s = g(Math.abs(chys), Math.abs(znam));
  const [p, q] = [chys / s, znam / s];
  if (q === 1) return `${p}`;
  if (10 % q === 0) return tdes((p * 10) / q, 1);
  return `\\frac{${p}}{${q}}`;
}

function pershyiVidiemnyi(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const vidiemnyi = r.shans();
  const krok = r.vybir([2, 3, 4, 5, 6, 8, 15, 25]); // |d| у десятих
  const m = r.chyslo(8, 40);
  const zalyshok = r.shans(0.35) ? 0 : r.chyslo(1, krok - 1);
  const a1Abs = krok * m + zalyshok;
  // Спадна прогресія з додатного a₁ або зростаюча з від'ємного.
  const [a1, d] = vidiemnyi ? [a1Abs, -krok] : [-a1Abs, krok];
  const vidpovid = m + 2; // aₘ₊₁ = ±залишок (або 0), aₘ₊₂ — уже з іншим знаком
  const slovo = vidiemnyi ? "від'ємного" : 'додатного';
  const nul = zalyshok === 0 ? ` (${chl(b, m + 1)} = 0 — ще не ${vidiemnyi ? "від'ємний" : 'додатний'})` : '';
  return {
    pytannia: `В арифметичній прогресії $(${b}_n)$ $${b}_1 = ${T(a1)}$, $d = ${T(d)}$. Знайди номер першого ${slovo} члена.`,
    vidpovid,
    nevidome: '$n$',
    pidkazka: `Розв'яжи нерівність $${T(a1)} + ${TV(d)}(n - 1) ${vidiemnyi ? '<' : '>'} 0$ і візьми найменше натуральне $n$.`,
    rozviazok: `$${T(a1)} + ${TV(d)}(n - 1) ${vidiemnyi ? '<' : '>'} 0$, $n - 1 > ${chastka(a1Abs, krok)}$, тож найменше $n - 1 = ${m + 1}$, $n = ${vidpovid}$${nul}. Перевірка: ${chl(b, vidpovid)} = $${lantsiuh(a1, d, vidpovid)}$.`,
  };
}

function seredniArytm(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  if (r.shans()) {
    // Три послідовні члени: середній — півсума сусідніх.
    const k = r.chyslo(3, 30);
    const d = r.krim(-90, 90, [0]);
    const ak = r.chyslo(-200, 300);
    const [lv, pr] = [ak - d, ak + d];
    return {
      pytannia: `В арифметичній прогресії $${b}_{${k - 1}} = ${T(lv)}$, $${b}_{${k + 1}} = ${T(pr)}$. Знайди $${b}_{${k}}$.`,
      vidpovid: D(ak),
      pidkazka: 'Кожен член прогресії (з другого) — середнє арифметичне двох сусідніх.',
      rozviazok: `${chl(b, k)} = (${chl(b, k - 1)} + ${chl(b, k + 1)}) : 2, тобто $(${T(lv)} + ${TV(pr)}) : 2 = ${T(lv + pr)} : 2 = ${T(ak)}$.`,
    };
  }
  // Між двома числами вставити кілька так, щоб вийшла прогресія.
  const skilkyVstavyty = r.chyslo(1, 5);
  const krokiv = skilkyVstavyty + 1;
  const d = r.shans(0.4) ? r.krim(-25, 25, [0, -20, -10, 10, 20]) : 10 * r.krim(-6, 6, [0]);
  const pochatok = 10 * r.chyslo(-10, 30);
  const kinets = pochatok + krokiv * d;
  return {
    pytannia: `Між числами ${D(pochatok)} і ${D(kinets)} вставили ${skilky(skilkyVstavyty, 'число', 'числа', 'чисел')} так, що разом із цими двома вийшла арифметична прогресія. Знайди її різницю.`,
    vidpovid: D(d),
    nevidome: '$d$',
    pidkazka: `Членів усього ${krokiv + 1}, тож від першого до останнього — ${krokiv} кроків по $d$.`,
    rozviazok: `${D(pochatok)} — перший член, ${D(kinets)} — ${krokiv + 1}-й, тож $${T(kinets)} = ${T(pochatok)} + ${krokiv}d$, $d = (${T(kinets)} - ${TV(pochatok)}) : ${krokiv} = ${T(d)}$. Прогресія: ${perelik(pershi(pochatok, d, krokiv + 1).map(D))}.`,
  };
}

function dvaChleny(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const [k, m] = r.rizni(2, 2, 25).sort((x, y) => x - y);
    const d = 10 * r.krim(-8, 8, [0]);
    const a1 = 10 * r.krim(-30, 30, [0]);
    const [ak, am] = [a1 + d * (k - 1), a1 + d * (m - 1)];
    const p = r.krim(1, 30, [k, m]);
    const ap = a1 + d * (p - 1);
    const shukaty = r.vybir(['a1', 'ap'] as const);
    if (Math.abs(ap) > 4000) continue;
    const kroky = `$${b}_{${m}} - ${b}_{${k}} = ${chlen(m - k, 'd', 1)}$, тобто $${T(am)} - ${TV(ak)} = ${chlen(m - k, 'd', 1)}$, $d = ${T(d)}$`;
    return {
      pytannia: `В арифметичній прогресії $${b}_{${k}} = ${T(ak)}$, $${b}_{${m}} = ${T(am)}$. Знайди $${shukaty === 'a1' ? `${b}_1` : `${b}_{${p}}`}$.`,
      vidpovid: D(shukaty === 'a1' ? a1 : ap),
      pidkazka: `Між $${b}_{${k}}$ і $${b}_{${m}}$ — ${m - k} кроків по $d$. Спершу знайди $d$.`,
      rozviazok:
        `${kroky}. ` +
        (shukaty === 'a1'
          ? `${chl(b, 1)} = ${chl(b, k)} − ${k - 1 === 1 ? '' : k - 1}d, тобто $${T(ak)} - ${k - 1} \\cdot ${TV(d)} = ${T(a1)}$.`
          : `${chl(b, p)} = ${chl(b, k)} + (${p} − ${k})d, тобто $${T(ak)} + ${TV(d)} \\cdot ${p - k < 0 ? `(${p - k})` : p - k} = ${T(ap)}$.`),
    };
  }
}

/** aₖ + aₗ = aₚ + aₛ, якщо k + l = p + s; зокрема aₖ + aₗ = 2aₘ, якщо k + l = 2m. */
function vlastyvist(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const [k, l] = r.rizni(2, 1, 30).sort((x, y) => x - y);
    const s = 10 * r.krim(-60, 60, [0]);
    if (r.shans() && (k + l) % 2 === 0) {
      const m = (k + l) / 2;
      return {
        pytannia: `В арифметичній прогресії $${b}_{${k}} + ${b}_{${l}} = ${T(s)}$. Знайди $${b}_{${m}}$.`,
        vidpovid: D(s / 2),
        pidkazka: `$${k} + ${l} = ${m} + ${m}$, тож $${b}_{${k}} + ${b}_{${l}} = 2${b}_{${m}}$.`,
        rozviazok: `Номери: ${k} + ${l} = ${m} + ${m}, тож ${chl(b, k)} + ${chl(b, l)} = 2${chl(b, m)}, і ${chl(b, m)} = $${T(s)} : 2 = ${T(s / 2)}$.`,
      };
    }
    if (l - k < 3) continue;
    const p = r.chyslo(k + 1, l - 1);
    const q = k + l - p;
    if (q <= p) continue;
    return {
      pytannia: `В арифметичній прогресії $${b}_{${k}} + ${b}_{${l}} = ${T(s)}$. Знайди $${b}_{${p}} + ${b}_{${q}}$.`,
      vidpovid: D(s),
      pidkazka: `Порівняй суми номерів: $${k} + ${l}$ і $${p} + ${q}$.`,
      rozviazok: `${k} + ${l} = ${p} + ${q} = ${k + l}, тож ${chl(b, p)} + ${chl(b, q)} = ${chl(b, k)} + ${chl(b, l)} = ${D(s)}.`,
    };
  }
}

interface Siuzhet {
  umova: (a1: number, d: number, n: number) => string;
  a1: (r: Vypadok) => number;
  d: (r: Vypadok) => number;
  n: (r: Vypadok) => number;
  odynytsi?: string;
}

const SIUZHETY: Siuzhet[] = [
  {
    // Ряди в залі.
    umova: (a1, d, n) => `У першому ряду амфітеатру ${skilky(a1 / 10, 'місце', 'місця', 'місць')}, а в кожному наступному — на ${d / 10} більше. Скільки місць у ${n}-му ряду?`,
    a1: (r) => 10 * r.chyslo(8, 30),
    d: (r) => 10 * r.chyslo(1, 4),
    n: (r) => r.chyslo(6, 25),
  },
  {
    umova: (a1, d, n) => `Першого дня учень прочитав ${skilky(a1 / 10, 'сторінку', 'сторінки', 'сторінок')}, а кожного наступного дня читав на ${skilky(-d / 10, 'сторінку', 'сторінки', 'сторінок')} менше. Скільки сторінок він прочитав ${n}-го дня?`,
    a1: (r) => 10 * r.chyslo(40, 80),
    d: (r) => -10 * r.chyslo(2, 4),
    n: (r) => r.chyslo(5, 12),
  },
  {
    umova: (a1, d, n) => `Тіло падає: за першу секунду воно пролетіло ${D(a1)} м, а за кожну наступну — на ${D(d)} м більше, ніж за попередню. Скільки метрів воно пролетіло за секунду з номером ${n}?`,
    a1: () => 49,
    d: () => 98,
    n: (r) => r.chyslo(3, 9),
    odynytsi: 'м',
  },
  {
    umova: (a1, d, n) => `Першого тижня Оля відклала ${D(a1)} грн, а кожного наступного — на ${D(d)} грн більше. Скільки гривень вона відкладе ${n}-го тижня?`,
    a1: (r) => 10 * r.vybir([20, 25, 30, 40, 50]),
    d: (r) => 10 * r.vybir([5, 10, 15, 20]),
    n: (r) => r.chyslo(6, 20),
    odynytsi: 'грн',
  },
  {
    umova: (a1, d, n) => `Восени вода в озері щоранку на ${D(-d)} °C холодніша, ніж напередодні. Першого ранку вона мала ${D(a1)} °C. Якою буде температура води на ${n}-й ранок?`,
    a1: (r) => r.chyslo(240, 280),
    d: (r) => -r.vybir([2, 3, 4, 5]),
    n: (r) => r.chyslo(4, 10),
    odynytsi: '°C',
  },
];

function zadachaTekst(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SIUZHETY);
  const [a1, d, n] = [s.a1(r), s.d(r), s.n(r)];
  const an = a1 + d * (n - 1);
  return {
    pytannia: s.umova(a1, d, n),
    vidpovid: D(an),
    odynytsi: s.odynytsi,
    pidkazka: `Це арифметична прогресія з $a_1 = ${T(a1)}$ і $d = ${T(d)}$. Від першого до ${n}-го — ${n - 1} кроків.`,
    rozviazok: `a₁ = ${D(a1)}, d = ${D(d)}; за формулою aₙ = a₁ + d(n − 1) маємо $${lantsiuh(a1, d, n)}$.`,
  };
}

export default {
  rivni: ['різниця, n-й член', 'перший член, різниця за двома, чи містить число', 'задачі, властивості, перший від\'ємний'],
  zavdannia(r, riven) {
    if (riven === 1)
      return r.vybir([
        (r: Vypadok) => znaidyRiznytsiu(r, false),
        (r: Vypadok) => ntyiChlen(r, false),
        (r: Vypadok) => ntyiChlen(r, true),
        (r: Vypadok) => chyProhresiia(r, false),
      ])(r);
    if (riven === 2)
      return r.vybir([
        (r: Vypadok) => znaidyRiznytsiu(r, true),
        pershyiChlen,
        riznytsiaZDvokh,
        chyMistyt,
        (r: Vypadok) => chyProhresiia(r, true),
        formulaDn,
      ])(r);
    return r.vybir([zadachaTekst, zadachaTekst, dvaChleny, vlastyvist, pershyiVidiemnyi, seredniArytm])(r);
  },
} satisfies Henerator;
