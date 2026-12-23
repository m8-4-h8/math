// Площа трапеції: S = (a + b) : 2 · h і S = m · h, прямокутна трапеція, клітинки; невідомі висота, основа, середня лінія, діагональ
// ділить трапецію на трикутники, відношення основ, твердження; рівнобічна й прямокутна трапеції з теоремою Піфагора, кути 45° і 30°,
// перпендикулярні діагоналі (S = h²), вписане коло, рівняння, схил даху.
import { type Henerator, type Vypadok, type TrenZavdannia, des, skilky } from '../dopomoha.ts';
import { naKlityntsi, trapetsiia, trapetsiiaZruchna } from '../ploshchi.ts';
import type { P } from '../trykutnyky.ts';

const TN = ['так', 'ні'];
/** Число з половинками чи сотими — з комою: «4,5». */
const dz = (n: number) => des(Math.round(n * 100), 2);
const sm = (n: number) => `${dz(n)} см`;
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25]];

/** Основи a > b і висота h; відступ AH, з яким трапеція гарно виглядає. */
function rozmiry(r: Vypadok): { a: number; b: number; h: number; x: number } {
  for (;;) {
    const [b, a] = r.rizni(2, 3, 18).sort((p, q) => p - q);
    const h = r.chyslo(3, 12);
    if ((a + b) * h % 2 || a - b < 2 || a / h > 2.8 || a / h < 0.8 || b / a < 0.2) continue;
    return { a, b, h, x: r.vybir([0.25, 0.35, 0.5, 0.65]) * (a - b) };
  }
}

// ——— Рівень 1 ———

function ploshcha(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a, b, h, x } = rozmiry(r);
    const o = { a, b, h, x, pidpysy: { a: sm(a), b: sm(b), h: sm(h) } };
    if (!trapetsiiaZruchna(o)) continue;
    const S = ((a + b) * h) / 2;
    const zMal = r.shans(0.65);
    return {
      pytannia: zMal ? 'Знайди площу трапеції за даними на малюнку.' : `Основи трапеції — ${b} см і ${a} см, а висота — ${h} см. Знайди площу.`,
      malunok: zMal ? trapetsiia(o) : undefined,
      vidpovid: S,
      odynytsi: 'см²',
      pidkazka: 'Спершу додай основи, потім візьми половину суми й помнож на висоту.',
      rozviazok: `S = (${a} + ${b}) : 2 · ${h} = ${dz((a + b) / 2)} · ${h} = ${S} см².`,
    };
  }
}

function zaSerednoiu(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const m10 = r.shans() ? 10 * r.chyslo(4, 18) : r.krim(35, 155, [40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]);
    const h = r.chyslo(3, 14);
    return {
      pytannia: `Середня лінія трапеції — ${des(m10, 1)} см, а висота — ${h} см. Знайди площу.`,
      vidpovid: des(m10 * h, 1),
      odynytsi: 'см²',
      pidkazka: 'Середня лінія вже дорівнює половині суми основ, тож ділити на 2 ще раз не треба.',
      rozviazok: `S = m · h = ${des(m10, 1)} · ${h} = ${des(m10 * h, 1)} см².`,
    };
  }
  for (;;) {
    const { a, b, h, x } = rozmiry(r);
    if ((a + b) % 2) continue;
    const o = { a, b, h, x, serednia: true, pidpysy: { m: sm((a + b) / 2), h: sm(h) } };
    if (!trapetsiiaZruchna(o)) continue;
    return {
      pytannia: 'MN — середня лінія трапеції ABCD. Знайди площу трапеції.',
      malunok: trapetsiia(o),
      vidpovid: ((a + b) / 2) * h,
      odynytsi: 'см²',
      pidkazka: 'Середня лінія — це вже половина суми основ.',
      rozviazok: `S = m · h = ${(a + b) / 2} · ${h} = ${((a + b) / 2) * h} см².`,
    };
  }
}

function naSitsi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [b, a] = r.rizni(2, 1, 8).sort((p, q) => p - q);
    const h = r.chyslo(2, 5);
    const x = r.chyslo(-1, a - b + 1);
    if (((a + b) * h) % 2 || a - b < 2) continue;
    const zliva = Math.max(0, -x) + 1;
    const sh = Math.max(a, x + b) + Math.max(0, -x) + 2;
    let t: P[] = [[zliva, 1], [zliva + x, 1 + h], [zliva + x + b, 1 + h], [zliva + a, 1]];
    if (r.shans(0.3)) t = t.map(([p, q]) => [p, h + 2 - q]); // менша основа внизу
    return {
      pytannia: 'Сторона клітинки — 1 см. Знайди площу трапеції.',
      malunok: naKlityntsi(sh, h + 2, [{ t, k: r.chyslo(1, 3) }], 'Трапеція на сітці з клітинок, основи горизонтальні', { klitynka: 24 }),
      vidpovid: ((a + b) * h) / 2,
      odynytsi: 'см²',
      pidkazka: 'Полічи клітинки вздовж обох основ і відстань між ними по вертикалі.',
      rozviazok: `Основи: ${skilky(a, 'клітинка', 'клітинки', 'клітинок')} і ${skilky(b, 'клітинка', 'клітинки', 'клітинок')}, висота — ${h}. S = (${a} + ${b}) : 2 · ${h} = ${((a + b) * h) / 2} см².`,
    };
  }
}

function priamokutna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q, c] = r.vybir(TRIIKY.slice(0, 5));
    const [d, h] = r.shans() ? [p, q] : [q, p];
    const b = r.chyslo(3, 12);
    const a = b + d;
    if (((a + b) * h) % 2 || a / h > 2.8 || a / h < 0.8 || b / a < 0.25) continue;
    const o = { a, b, h, x: 0, pidpysy: { a: sm(a), b: sm(b), AB: sm(h), CD: sm(c) } };
    if (!trapetsiiaZruchna(o)) continue;
    return {
      pytannia: 'Знайди площу прямокутної трапеції. Одне з чисел на малюнку — зайве.',
      malunok: trapetsiia(o),
      vidpovid: ((a + b) * h) / 2,
      odynytsi: 'см²',
      pidkazka: 'Висотою є та бічна сторона, що перпендикулярна до основ.',
      rozviazok: `Висота — ${h} см. S = (${a} + ${b}) : 2 · ${h} = ${dz((a + b) / 2)} · ${h} = ${((a + b) * h) / 2} см². Похила сторона ${c} см не потрібна.`,
    };
  }
}

function vysota(r: Vypadok): TrenZavdannia {
  const { a, b, h } = rozmiry(r);
  const S = ((a + b) * h) / 2;
  return {
    pytannia: `Площа трапеції — ${S} см², а її основи — ${b} см і ${a} см. Знайди висоту.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: 'Знайди половину суми основ. На що її помножили, щоб вийшла площа?',
    rozviazok: `Половина суми основ: (${a} + ${b}) : 2 = ${dz((a + b) / 2)} см. Висота: ${S} : ${dz((a + b) / 2)} = ${h} см.`,
  };
}

// ——— Рівень 2 ———

function osnova(r: Vypadok): TrenZavdannia {
  const { a, b, h } = rozmiry(r);
  const S = ((a + b) * h) / 2;
  const [vid, sh] = r.shans() ? [a, b] : [b, a];
  return {
    pytannia: `Площа трапеції — ${S} см², висота — ${h} см, а одна з основ — ${vid} см. Знайди другу основу.`,
    vidpovid: sh,
    odynytsi: 'см',
    pidkazka: 'Спершу знайди суму основ: подвоєну площу поділи на висоту.',
    rozviazok: `Сума основ: ${2 * S} : ${h} = ${a + b} см. Друга основа: ${a + b} − ${vid} = ${sh} см. Перевірка: (${a} + ${b}) : 2 · ${h} = ${S} ✓`,
  };
}

function seredniaZaPloshcheiu(r: Vypadok): TrenZavdannia {
  const [m, h] = r.rizni(2, 3, 16);
  if (r.shans())
    return {
      pytannia: `Площа трапеції — ${m * h} см², а висота — ${h} см. Знайди середню лінію трапеції.`,
      vidpovid: m,
      odynytsi: 'см',
      pidkazka: 'S = m · h. Подвоювати площу тут не треба.',
      rozviazok: `m = S : h = ${m * h} : ${h} = ${m} см.`,
    };
  return {
    pytannia: `Площа трапеції — ${m * h} см², а висота — ${h} см. Знайди суму основ трапеції.`,
    vidpovid: 2 * m,
    odynytsi: 'см',
    pidkazka: 'Площа — це половина суми основ, помножена на висоту.',
    rozviazok: `Половина суми основ: ${m * h} : ${h} = ${m} см. Сума основ: ${m} · 2 = ${2 * m} см.`,
  };
}

function diahonalDilyt(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a, b, h, x } = rozmiry(r);
    if ((a * h) % 2 || (b * h) % 2) continue;
    const [Sb, Sm] = [(a * h) / 2, (b * h) / 2];
    const o = { a, b, h, x, vysoty: [], diahonal: 'BD' as const, pidpysy: { a: sm(a), b: sm(b) } };
    if (!trapetsiiaZruchna(o)) continue;
    const typ = r.chyslo(0, 2);
    const malunok = trapetsiia(o);
    if (typ === 0)
      return {
        pytannia: `Діагональ BD ділить трапецію ABCD на два трикутники. Площа трикутника BCD — ${Sm} см². Знайди площу трикутника ABD.`,
        malunok,
        vidpovid: Sb,
        odynytsi: 'см²',
        pidkazka: 'Висоти цих трикутників, проведені до основ трапеції, однакові. Знайди висоту за площею меншого.',
        rozviazok: `Висота: ${2 * Sm} : ${b} = ${h} см — однакова в обох трикутників. S(ABD) = ${a} · ${h} : 2 = ${Sb} см².`,
      };
    if (typ === 1)
      return {
        pytannia: `Діагональ BD ділить трапецію ABCD на два трикутники. Площа трикутника BCD — ${Sm} см². Знайди площу всієї трапеції.`,
        malunok,
        vidpovid: Sb + Sm,
        odynytsi: 'см²',
        pidkazka: 'Знайди висоту за площею трикутника BCD. Вона ж — висота трапеції.',
        rozviazok: `Висота: ${2 * Sm} : ${b} = ${h} см. S = (${a} + ${b}) : 2 · ${h} = ${Sb + Sm} см².`,
      };
    return {
      pytannia: `Площа трапеції ABCD — ${Sb + Sm} см². Діагональ BD ділить її на два трикутники. Знайди площу меншого.`,
      malunok,
      vidpovid: Sm,
      odynytsi: 'см²',
      pidkazka: 'Висоти трикутників рівні, тож менший — той, у якого менша основа. Знайди висоту трапеції.',
      rozviazok: `Висота: ${2 * (Sb + Sm)} : (${a} + ${b}) = ${h} см. Менший трикутник BCD: ${b} · ${h} : 2 = ${Sm} см².`,
    };
  }
}

function vidnoshenniaOsnov(r: Vypadok): TrenZavdannia {
  const [m, n] = r.vybir([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
  const [k, h] = [r.chyslo(2, 6), r.chyslo(3, 12)];
  if (((m + n) * k * h) % 2) return vidnoshenniaOsnov(r);
  const S = ((m + n) * k * h) / 2;
  const bilsha = r.shans();
  return {
    pytannia: `Основи трапеції відносяться як ${m} : ${n}, висота — ${h} см, а площа — ${S} см². Знайди ${bilsha ? 'більшу' : 'меншу'} основу.`,
    vidpovid: (bilsha ? n : m) * k,
    odynytsi: 'см',
    pidkazka: 'Спершу знайди суму основ. Скільки в ній рівних частин?',
    rozviazok: `Сума основ: ${2 * S} : ${h} = ${(m + n) * k} см. Частин ${m} + ${n} = ${m + n}, одна частина — ${k} см. Шукана основа: ${bilsha ? n : m} · ${k} = ${(bilsha ? n : m) * k} см.`,
  };
}

function riznytsiaOsnov(r: Vypadok): TrenZavdannia {
  const { a, b, h } = rozmiry(r);
  const S = ((a + b) * h) / 2;
  return {
    pytannia: `Одна основа трапеції на ${a - b} см більша за другу. Висота — ${h} см, площа — ${S} см². Знайди меншу основу.`,
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: 'Знайди суму основ. Далі — два числа за сумою і різницею.',
    rozviazok: `Сума основ: ${2 * S} : ${h} = ${a + b} см. Менша: (${a + b} − ${a - b}) : 2 = ${b} см. Перевірка: ${b} + ${a} = ${a + b} ✓`,
  };
}

function yakyiVyraz(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a, b, h, x } = rozmiry(r);
    const o = { a, b, h, x, pidpysy: { a: String(a), b: String(b), h: String(h) } };
    if (!trapetsiiaZruchna(o)) continue;
    const tak = `(${a} + ${b}) : 2 · ${h}`;
    return {
      pytannia: 'За яким виразом можна знайти площу трапеції?',
      malunok: trapetsiia(o),
      vidpovid: tak,
      varianty: r.peremishaty([tak, `(${a} + ${b}) · ${h}`, `${a} + ${b} : 2 · ${h}`]),
      pidkazka: 'На висоту множимо половину суми обох основ. Без дужок спершу виконається ділення.',
      rozviazok: `Половина суми основ, помножена на висоту: ${tak} = ${((a + b) * h) / 2}. Без «: 2» вийде площа двох таких трапецій, а без дужок на висоту помножиться лише половина меншої основи.`,
    };
  }
}

const TVERDZHENNIA: [string, boolean, string][] = [
  ['Площа трапеції дорівнює добутку її середньої лінії на висоту.', true, 'Середня лінія — половина суми основ, тож це та сама формула — так.'],
  ['Площа трапеції дорівнює добутку суми основ на висоту.', false, 'Це площа паралелограма з двох таких трапецій. Потрібна половина — ні.'],
  ['Діагональ ділить трапецію на два рівновеликі трикутники.', false, 'Висоти в них рівні, а основи різні, тож і площі різні — ні.'],
  ['Трапеції з відповідно рівними основами й рівними висотами рівновеликі.', true, 'У формулі лише основи й висота, бічні сторони не впливають — так.'],
  ['Відрізок, що сполучає середини основ, ділить трапецію на дві рівновеликі частини.', true, 'У частин половини тих самих основ і та сама висота — так.'],
  ['Середня лінія ділить трапецію на дві рівновеликі частини.', false, 'Висоти частин рівні, але в нижньої основи довші, тож вона більша — ні.'],
  ['Якщо обидві основи й висоту трапеції збільшити вдвічі, площа збільшиться в 4 рази.', true, 'Удвічі зросте і сума основ, і висота: 2 · 2 = 4 — так.'],
  ['Якщо обидві основи трапеції збільшити вдвічі, а висоту не змінювати, площа збільшиться вдвічі.', true, 'Сума основ зросте вдвічі, висота та сама — так.'],
  ['У формулу площі трапеції входять довжини бічних сторін.', false, 'Потрібні лише дві основи й висота — ні.'],
  ['Діагоналі ділять трапецію на чотири трикутники, і два з них — ті, що біля бічних сторін, — рівновеликі.', true, 'Трикутники ABD і ACD мають спільну основу AD і рівні висоти. Відкинь їхню спільну частину — лишаться рівні площі — так.'],
  ['Якщо площі двох трапецій рівні, то рівні й їхні середні лінії.', false, 'Середні лінії 4 і 3 з висотами 6 і 8 дають ту саму площу 24 — ні.'],
  ['Якщо висоту трапеції збільшити втричі, а основи не змінювати, площа збільшиться в 9 разів.', false, 'Змінився лише один множник, тож площа збільшиться в 3 рази — ні.'],
  ['Площа трапеції менша за площу прямокутника, сторони якого — більша основа й висота трапеції.', true, 'Половина суми основ менша за більшу основу — так.'],
];
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [t, tak, chomu] = r.vybir(TVERDZHENNIA);
  return {
    pytannia: `Чи правильне твердження?\n«${t}»`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Згадай формулу S = (a + b) : 2 · h і подивися, що в ній змінюється.',
    rozviazok: chomu,
  };
}

// ——— Рівень 3 ———

function rivnobichna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q, c] = r.vybir(TRIIKY.slice(0, 6));
    const [x, h] = r.shans() ? [p, q] : [q, p];
    const b = r.chyslo(3, 14);
    const a = b + 2 * x;
    if (a / h > 5 || b / a < 0.15) continue;
    const o = { a, b, h, x, vysoty: ['B' as const, 'C' as const], rivnobichna: true, pidpysy: { a: sm(a), b: sm(b), AB: sm(c) } };
    const zMal = a / h < 3 && a / h > 0.9 && trapetsiiaZruchna(o);
    return {
      pytannia: `Основи рівнобічної трапеції — ${b} см і ${a} см, а бічна сторона — ${c} см. Знайди площу.`,
      malunok: zMal ? trapetsiia(o) : undefined,
      vidpovid: ((a + b) / 2) * h,
      odynytsi: 'см²',
      pidkazka: 'Проведи дві висоти. Вони відтинають на більшій основі два рівні відрізки.',
      rozviazok: `Відрізок біля вершини: (${a} − ${b}) : 2 = ${x} см. Висота: √(${c}² − ${x}²) = √${h * h} = ${h} см. S = (${a} + ${b}) : 2 · ${h} = ${(a + b) / 2} · ${h} = ${((a + b) / 2) * h} см².`,
    };
  }
}

function priamokutnaPifahor(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q, c] = r.vybir(TRIIKY.slice(0, 6));
    const [d, h] = r.shans() ? [p, q] : [q, p];
    const b = r.chyslo(3, 14);
    const a = b + d;
    if (((a + b) * h) % 2 || a / h > 4) continue;
    const o = { a, b, h, x: 0, vysoty: ['C' as const], pidpysy: { a: sm(a), b: sm(b), CD: sm(c) } };
    const zMal = a / h < 3 && a / h > 0.8 && b / a > 0.2 && trapetsiiaZruchna(o);
    return {
      pytannia: `Основи прямокутної трапеції — ${b} см і ${a} см, а більша бічна сторона — ${c} см. Знайди площу.`,
      malunok: zMal ? trapetsiia(o) : undefined,
      vidpovid: ((a + b) * h) / 2,
      odynytsi: 'см²',
      pidkazka: 'Проведи висоту з кінця меншої основи: вона відтинає прямокутний трикутник з гіпотенузою — похилою стороною.',
      rozviazok: `Катет на більшій основі: ${a} − ${b} = ${d} см. Висота: √(${c}² − ${d}²) = √${h * h} = ${h} см. S = (${a} + ${b}) : 2 · ${h} = ${((a + b) * h) / 2} см².`,
    };
  }
}

function kut45(r: Vypadok): TrenZavdannia {
  const b = r.chyslo(3, 14);
  if (r.shans()) {
    const x = r.chyslo(2, 9);
    const a = b + 2 * x;
    return {
      pytannia: `Основи рівнобічної трапеції — ${b} см і ${a} см, а гострий кут дорівнює 45°. Знайди площу.`,
      vidpovid: (b + x) * x,
      odynytsi: 'см²',
      pidkazka: 'Проведи висоту. Прямокутний трикутник з кутом 45° рівнобедрений: висота дорівнює відрізку на основі.',
      rozviazok: `Відрізок біля вершини: (${a} − ${b}) : 2 = ${x} см. Кут 45°, тож висота теж ${x} см. S = (${a} + ${b}) : 2 · ${x} = ${b + x} · ${x} = ${(b + x) * x} см².`,
    };
  }
  const d = 2 * r.chyslo(1, 6);
  const a = b + d;
  return {
    pytannia: `Основи прямокутної трапеції — ${b} см і ${a} см, а гострий кут дорівнює 45°. Знайди площу.`,
    vidpovid: ((a + b) * d) / 2,
    odynytsi: 'см²',
    pidkazka: 'Проведи висоту з кінця меншої основи. Який трикутник вона відтинає?',
    rozviazok: `Різниця основ: ${a} − ${b} = ${d} см. Трикутник з кутом 45° рівнобедрений, тож висота теж ${d} см. S = (${a} + ${b}) : 2 · ${d} = ${((a + b) * d) / 2} см².`,
  };
}

function kut30(r: Vypadok): TrenZavdannia {
  const [b, a] = r.rizni(2, 4, 18).sort((p, q) => p - q);
  const c = 2 * r.chyslo(2, 8);
  if (((a + b) * c) % 4 || a - b < 2) return kut30(r);
  const h = c / 2;
  return {
    pytannia: `Основи трапеції — ${b} см і ${a} см. Бічна сторона завдовжки ${c} см утворює з більшою основою кут 30°. Знайди площу.`,
    vidpovid: ((a + b) * h) / 2,
    odynytsi: 'см²',
    pidkazka: 'Висота лежить навпроти кута 30° у прямокутному трикутнику, де бічна сторона — гіпотенуза.',
    rozviazok: `Висота: ${c} : 2 = ${h} см. S = (${a} + ${b}) : 2 · ${h} = ${dz((a + b) / 2)} · ${h} = ${((a + b) * h) / 2} см².`,
  };
}

function perpDiahonali(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const [b, a] = r.rizni(2, 2, 20).sort((p, q) => p - q);
    if ((a + b) % 2) return perpDiahonali(r);
    const m = (a + b) / 2;
    return {
      pytannia: `Діагоналі рівнобічної трапеції перпендикулярні, а її основи — ${b} см і ${a} см. Знайди площу.`,
      vidpovid: m * m,
      odynytsi: 'см²',
      pidkazka: 'Кожна діагональ утворює з основою кут 45°. Тому висота дорівнює середній лінії.',
      rozviazok: `Середня лінія: (${a} + ${b}) : 2 = ${m} см. Висота з вершини C відтинає рівнобедрений прямокутний трикутник з катетом (a + b) : 2, тож вона теж ${m} см. S = ${m} · ${m} = ${m * m} см².`,
    };
  }
  const h = r.chyslo(3, 16);
  return {
    pytannia: `Діагоналі рівнобічної трапеції перпендикулярні, а її висота — ${h} см. Знайди площу.`,
    vidpovid: h * h,
    odynytsi: 'см²',
    pidkazka: 'Кожна діагональ утворює з основою кут 45°. Що тоді можна сказати про висоту й середню лінію?',
    rozviazok: `У такій трапеції середня лінія дорівнює висоті: m = h = ${h} см. S = ${h} · ${h} = ${h * h} см².`,
  };
}

function vpysaneKolo(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir(TRIIKY.slice(0, 6));
  // Рівнобічна трапеція з вписаним колом: a + b = 2c, (a − b) : 2 = x < c, висота h, радіус h : 2.
  const [, h] = r.shans() ? [p, q] : [q, p];
  if (r.shans() && h % 2 === 0)
    return {
      pytannia: `У рівнобічну трапецію з бічною стороною ${c} см вписано коло радіуса ${h / 2} см. Знайди площу трапеції.`,
      vidpovid: c * h,
      odynytsi: 'см²',
      pidkazka: 'В описаному чотирикутнику суми протилежних сторін рівні. А висота — це діаметр кола.',
      rozviazok: `Сума основ дорівнює сумі бічних сторін: ${c} + ${c} = ${2 * c} см. Висота: ${h / 2} · 2 = ${h} см. S = ${2 * c} : 2 · ${h} = ${c * h} см².`,
    };
  return {
    pytannia: `У рівнобічну трапецію можна вписати коло. Бічна сторона трапеції — ${c} см, а висота — ${h} см. Знайди площу.`,
    vidpovid: c * h,
    odynytsi: 'см²',
    pidkazka: 'В описаному чотирикутнику суми протилежних сторін рівні. Яка тоді сума основ?',
    rozviazok: `Сума основ дорівнює сумі бічних сторін: ${c} + ${c} = ${2 * c} см. Половина суми основ: ${c} см. S = ${c} · ${h} = ${c * h} см².`,
  };
}

function rivniannia(r: Vypadok): TrenZavdannia {
  const [x, d] = [r.chyslo(3, 10), 2 * r.chyslo(1, 5)];
  // Висота й менша основа — x, більша — x + d: S = (2x + d) : 2 · x = x(x + d : 2).
  const S = x * (x + d / 2);
  return {
    pytannia: `Менша основа трапеції дорівнює її висоті, а більша основа на ${d} см довша за меншу. Площа трапеції — ${S} см². Знайди висоту.`,
    vidpovid: x,
    odynytsi: 'см',
    pidkazka: `Познач висоту через x. Тоді основи — x і x + ${d}, а половина їхньої суми — x + ${d / 2}.`,
    rozviazok: `x(x + ${d / 2}) = ${S}. Множники відрізняються на ${d / 2}: ${x} · ${x + d / 2} = ${S}, тож висота ${x} см. Від'ємний корінь −${x + d / 2} не підходить.`,
  };
}

function skhyl(r: Vypadok): TrenZavdannia {
  const b = r.chyslo(4, 9);
  const a = b + 2 * r.chyslo(1, 3);
  const h = r.chyslo(3, 6);
  const S = ((a + b) / 2) * h;
  const n = r.vybir([10, 12, 15]);
  return {
    pytannia: `Схил даху має форму трапеції: унизу ${a} м, угорі ${b} м, відстань між краями — ${h} м. На 1 м² треба ${skilky(n, 'черепиця', 'черепиці', 'черепиць')}. Скільки черепиць піде на схил?`,
    malunok: trapetsiia({ a, b, h, x: (a - b) / 2, pidpysy: { a: `${a} м`, b: `${b} м`, h: `${h} м` }, bukvy: false, opys: 'Схил даху у формі трапеції', vysota: 110 }),
    vidpovid: S * n,
    pidkazka: 'Спершу знайди площу схилу в квадратних метрах.',
    rozviazok: `S = (${a} + ${b}) : 2 · ${h} = ${(a + b) / 2} · ${h} = ${S} м². Черепиць: ${S} · ${n} = ${S * n}.`,
  };
}

export default {
  rivni: ['основи й висота, середня лінія, клітинки', 'невідомі, діагональ, відношення основ', 'теорема Піфагора, кути, рівняння'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([ploshcha, ploshcha, zaSerednoiu, naSitsi, priamokutna, vysota])(r);
    if (riven === 2) return r.vybir([osnova, seredniaZaPloshcheiu, diahonalDilyt, diahonalDilyt, vidnoshenniaOsnov, riznytsiaOsnov, yakyiVyraz, tverdzhennia, tverdzhennia])(r);
    return r.vybir([rivnobichna, rivnobichna, priamokutnaPifahor, kut45, kut30, perpDiahonali, vpysaneKolo, rivniannia, skhyl])(r);
  },
} satisfies Henerator;
