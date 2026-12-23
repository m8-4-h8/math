// Площа паралелограма: S = a · h (висота до цієї сторони), невідомі висота й сторона, ромб, клітинки; друга висота, шарнірна рамка,
// який вираз дає площу, чи може бути така площа, правильні й неправильні твердження; кут 30° (150°), 45° і 60°, висота за теоремою
// Піфагора, діагональ, перпендикулярна до сторони, периметр і дві висоти, рівняння, доріжка через газон, паркувальні місця.
import { type Henerator, type Vypadok, type TrenZavdannia, VIKNO, des, raziv, skilky } from '../dopomoha.ts';
import { fihura, naKlityntsi, paralelohram, paralelohramZruchnyi, sharnir as malSharnir, tochkyParalelohrama } from '../ploshchi.ts';
import type { P } from '../trykutnyky.ts';

const TN = ['так', 'ні'];
/** Число з половинками — з комою: «4,5». */
const dz = (n: number) => des(Math.round(n * 100), 2);

/** Сторона a (основа), сусідня b, висота до a — цілі, щоб паралелограм гарно виглядав. */
function rozmiry(r: Vypadok, romb = false): { a: number; b: number; h: number } {
  for (;;) {
    const a = r.chyslo(6, 15);
    const b = romb ? a : r.krim(4, 12, [a]);
    const h = r.chyslo(3, b - 1);
    if (h / b < 0.55 || a / h > 3.2 || a / h < 1) continue;
    return { a, b, h };
  }
}

// ——— Рівень 1 ———

function ploshcha(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    const a = r.chyslo(4, 20);
    const h10 = r.shans() ? 10 * r.chyslo(3, 15) : r.krim(21, 95, [30, 40, 50, 60, 70, 80, 90]);
    return {
      pytannia: `Сторона паралелограма — ${a} см, а висота, проведена до неї, — ${des(h10, 1)} см. Знайди площу паралелограма.`,
      vidpovid: des(a * h10, 1),
      odynytsi: 'см²',
      pidkazka: 'Площа паралелограма — добуток сторони на висоту, проведену до неї.',
      rozviazok: `S = ${a} · ${des(h10, 1)} = ${des(a * h10, 1)} см².`,
    };
  }
  for (;;) {
    const { a, b, h } = rozmiry(r);
    const o = { a, b, h, pidpysy: { a: `${a} см`, b: `${b} см`, ha: `${h} см` } };
    if (!paralelohramZruchnyi(o)) continue;
    return {
      pytannia: 'Знайди площу паралелограма за даними на малюнку. Одне з трьох чисел — зайве.',
      malunok: paralelohram(o),
      vidpovid: a * h,
      odynytsi: 'см²',
      pidkazka: 'Висота утворює зі стороною прямий кут. Похила бічна сторона — не висота.',
      rozviazok: `Висота ${h} см проведена до сторони ${a} см: S = ${a} · ${h} = ${a * h} см². Бічна сторона ${b} см не потрібна.`,
    };
  }
}

function vysota(r: Vypadok): TrenZavdannia {
  const [a, h] = r.rizni(2, 3, 16);
  if (r.shans())
    return {
      pytannia: `Площа паралелограма — ${a * h} см², одна з його сторін — ${a} см. Знайди висоту, проведену до цієї сторони.`,
      vidpovid: h,
      odynytsi: 'см',
      pidkazka: 'Площа — добуток сторони й висоти. Відомі добуток і один множник.',
      rozviazok: `${a * h} : ${a} = ${h} см. Перевірка: ${a} · ${h} = ${a * h} ✓`,
    };
  return {
    pytannia: `Площа паралелограма — ${a * h} см², одна з його висот — ${h} см. Знайди сторону, до якої проведено цю висоту.`,
    vidpovid: a,
    odynytsi: 'см',
    pidkazka: 'Площа — добуток сторони й висоти. Відомі добуток і один множник.',
    rozviazok: `${a * h} : ${h} = ${a} см. Перевірка: ${a} · ${h} = ${a * h} ✓`,
  };
}

function naSitsi(r: Vypadok): TrenZavdannia {
  const [a, h] = [r.chyslo(2, 6), r.chyslo(2, 5)];
  const s = r.krim(-5, 5, [0]);
  const x = Math.max(0, -s) + 1;
  const t: P[] = [[x, 1], [x + a, 1], [x + a + s, 1 + h], [x + s, 1 + h]];
  return {
    pytannia: 'Сторона клітинки — 1 см. Знайди площу паралелограма.',
    malunok: naKlityntsi(a + Math.abs(s) + 2, h + 2, [{ t, k: r.chyslo(1, 3) }], 'Паралелограм на сітці з клітинок, дві його сторони горизонтальні', { klitynka: 24 }),
    vidpovid: a * h,
    odynytsi: 'см²',
    pidkazka: 'Візьми за основу горизонтальну сторону. Висоту рахуй по вертикальній лінії сітки, навіть якщо вона поза фігурою.',
    rozviazok: `Основа — ${skilky(a, 'клітинка', 'клітинки', 'клітинок')}, висота — ${skilky(h, 'клітинка', 'клітинки', 'клітинок')}: S = ${a} · ${h} = ${a * h} см².`,
  };
}

function romb(r: Vypadok): TrenZavdannia {
  const typ = r.chyslo(0, 2);
  const a = r.chyslo(4, 16);
  const h = r.chyslo(2, a - 1);
  if (typ === 0) {
    for (;;) {
      const m = rozmiry(r, true);
      const o = { ...m, romb: true, pidpysy: { a: `${m.a} см`, ha: `${m.h} см` } };
      if (!paralelohramZruchnyi(o)) continue;
      return {
        pytannia: `Сторона ромба — ${m.a} см, а висота — ${m.h} см. Знайди його площу.`,
        malunok: paralelohram(o),
        vidpovid: m.a * m.h,
        odynytsi: 'см²',
        pidkazka: 'Ромб — це паралелограм, тож формула та сама.',
        rozviazok: `S = ${m.a} · ${m.h} = ${m.a * m.h} см².`,
      };
    }
  }
  if (typ === 1)
    return {
      pytannia: `Периметр ромба — ${4 * a} см, а його висота — ${h} см. Знайди площу ромба.`,
      vidpovid: a * h,
      odynytsi: 'см²',
      pidkazka: 'У ромба всі сторони рівні. Знайди сторону за периметром.',
      rozviazok: `Сторона: ${4 * a} : 4 = ${a} см. S = ${a} · ${h} = ${a * h} см².`,
    };
  return {
    pytannia: `Площа ромба — ${a * h} см², а його периметр — ${4 * a} см. Знайди висоту ромба.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: 'Спершу знайди сторону ромба.',
    rozviazok: `Сторона: ${4 * a} : 4 = ${a} см. Висота: ${a * h} : ${a} = ${h} см.`,
  };
}

// ——— Рівень 2 ———

/** Сторони a, b і висоти до них: a · ha = b · hb, усі — цілі або з половинкою. */
function dviVysoty(r: Vypadok, tsili = false): { a: number; b: number; ha: number; hb: number } {
  for (;;) {
    const [a, b] = r.rizni(2, 5, 18);
    const ha = r.chyslo(2, b - 1);
    const hb = (a * ha) / b;
    if (!Number.isInteger(tsili ? hb : 2 * hb) || hb === ha || hb < 2) continue;
    return { a, b, ha, hb };
  }
}

function druhaVysota(r: Vypadok): TrenZavdannia {
  for (let i = 0; ; i++) {
    const { a, b, ha, hb } = dviVysoty(r);
    const o = { a, b, h: ha, vysoty: ['a' as const, 'b' as const], pidpysy: { a: `${a} см`, b: `${b} см`, ha: `${ha} см`, hb: '?' } };
    const zMal = i < 30;
    if (zMal && (ha / b < 0.5 || a / ha > 3 || !paralelohramZruchnyi(o))) continue;
    return {
      pytannia: `Сторони паралелограма — ${a} см і ${b} см. Висота до сторони ${a} см дорівнює ${ha} см. Знайди висоту до сторони ${b} см.`,
      malunok: zMal ? paralelohram(o) : undefined,
      vidpovid: dz(hb),
      odynytsi: 'см',
      pidkazka: 'Площа одна, а порахувати її можна двома способами: через кожну сторону і її висоту.',
      rozviazok: `S = ${a} · ${ha} = ${a * ha} см². Друга висота: ${a * ha} : ${b} = ${dz(hb)} см. Перевірка: ${b} · ${dz(hb)} = ${a * ha} ✓`,
    };
  }
}

function menshaBilsha(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = dviVysoty(r);
    // До більшої сторони — менша висота.
    const [A, B, hA, hB] = x.a > x.b ? [x.a, x.b, x.ha, x.hb] : [x.b, x.a, x.hb, x.ha];
    const dana = r.shans();
    const [d, sh] = dana ? [hA, hB] : [hB, hA];
    if (!Number.isInteger(2 * d)) continue;
    return {
      pytannia: `Сторони паралелограма — ${B} см і ${A} см, а його ${dana ? 'менша' : 'більша'} висота — ${dz(d)} см. Знайди ${dana ? 'більшу' : 'меншу'} висоту.`,
      vidpovid: dz(sh),
      odynytsi: 'см',
      pidkazka: 'До якої сторони проведено меншу висоту — до більшої чи до меншої? Добуток сторони й її висоти той самий.',
      rozviazok: `Менша висота проведена до більшої сторони, більша — до меншої. S = ${dana ? A : B} · ${dz(d)} = ${dz(A * hA)} см². Шукана висота: ${dz(A * hA)} : ${dana ? B : A} = ${dz(sh)} см.`,
    };
  }
}

function ramka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(6, 12), r.chyslo(4, 9)];
    const h = r.chyslo(2, b - 1);
    if (a <= b || h / b < 0.4) continue;
    if (r.shans())
      return {
        pytannia: `Прямокутну рамку ${a} см на ${b} см з чотирьох планок нахилили, і вийшов паралелограм з висотою ${h} см до довшої сторони. На скільки зменшилася площа?`,
        vidpovid: a * (b - h),
        odynytsi: 'см²',
        pidkazka: 'Сторони ті самі, а висота менша. Порахуй обидві площі.',
        rozviazok: `Було: ${a} · ${b} = ${a * b} см². Стало: ${a} · ${h} = ${a * h} см². Різниця: ${a * b} − ${a * h} = ${a * (b - h)} см².`,
      };
    return {
      pytannia: `Прямокутну рамку ${a} см на ${b} см з чотирьох планок нахилили, і площа стала ${a * h} см². Знайди висоту паралелограма, проведену до довшої сторони.`,
      vidpovid: h,
      odynytsi: 'см',
      pidkazka: 'Довша сторона не змінилася. Поділи на неї нову площу.',
      rozviazok: `${a * h} : ${a} = ${h} см. Була висота ${b} см, а після нахилу стала меншою.`,
    };
  }
}

function yakyiVyraz(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a, b, h } = rozmiry(r);
    const o = { a, b, h, pidpysy: { a: String(a), b: String(b), ha: String(h) } };
    if (a === h || !paralelohramZruchnyi(o)) continue; // коли a = h, вирази b · h і a · b однакові
    return {
      pytannia: 'За яким виразом можна знайти площу паралелограма?',
      malunok: paralelohram(o),
      vidpovid: `${a} · ${h}`,
      varianty: r.peremishaty([`${a} · ${h}`, `${b} · ${h}`, `${a} · ${b}`]),
      pidkazka: 'До якої сторони проведено висоту на малюнку? Шукай прямий кут.',
      rozviazok: `Висота ${h} утворює прямий кут зі стороною ${a}, тож площа — ${a} · ${h} = ${a * h}. Вираз ${b} · ${h} бере висоту не тієї сторони, а ${a} · ${b} — площа прямокутника.`,
    };
  }
}

function chyMozhe(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 4, 12);
  const mozhe = r.shans();
  const S = mozhe ? r.chyslo(Math.ceil(a * b * 0.4), a * b - 1) : r.chyslo(a * b + 1, Math.ceil(a * b * 1.3));
  return {
    pytannia: `Сторони паралелограма — ${a} см і ${b} см. Чи може його площа дорівнювати ${S} см²?`,
    vidpovid: mozhe ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Висота не довша за бічну сторону. Коли площа найбільша?',
    rozviazok: `Висота до сторони ${a} см не більша за ${b} см, тож найбільша площа — у прямокутника: ${a} · ${b} = ${a * b} см². ${mozhe ? `${S} менше за ${a * b} — може.` : `${S} більше за ${a * b} — не може.`}`,
  };
}

function zmina(r: Vypadok): TrenZavdannia {
  const [m, n] = [r.chyslo(2, 6), r.chyslo(2, 5)];
  if (r.shans())
    return {
      pytannia: `Сторону паралелограма збільшили в ${m} ${raziv(m)}, а висоту, проведену до неї, — в ${n} ${raziv(n)}. У скільки разів збільшилася площа?`,
      vidpovid: m * n,
      pidkazka: 'Змінилися обидва множники в добутку a · h.',
      rozviazok: `${m} · ${n} = ${m * n}, тож площа збільшилася в ${m * n} ${raziv(m * n)}.`,
    };
  const S = n * r.chyslo(3, 12);
  return {
    pytannia: `Площа паралелограма — ${S} см². Сторону збільшили в ${m} ${raziv(m)}, а висоту до неї зменшили в ${n} ${raziv(n)}. Знайди нову площу.`,
    vidpovid: (S / n) * m,
    odynytsi: 'см²',
    pidkazka: 'Одна зміна множить площу, друга — ділить.',
    rozviazok: `${S} · ${m} : ${n} = ${(S / n) * m} см².`,
  };
}

const TVERDZHENNIA: [string, boolean, string][] = [
  ['Площа будь-якого паралелограма дорівнює добутку двох його сусідніх сторін.', false, 'Так буває лише в прямокутника. Загалом сторону множимо на висоту, а вона коротша за похилу сторону — ні.'],
  ['Паралелограми зі спільною основою і рівними висотами до неї рівновеликі.', true, 'Площа — добуток основи на висоту, а вони однакові — так.'],
  ['До більшої сторони паралелограма проведено меншу висоту.', true, 'Добуток сторони й висоти сталий: більша сторона — менша висота — так.'],
  ['Висота паралелограма завжди лежить усередині нього.', false, 'У дуже похилого паралелограма основа висоти потрапляє на продовження сторони — ні.'],
  ['Якщо сторони одного паралелограма дорівнюють сторонам другого, то їхні площі рівні.', false, 'Рамку з планок можна нахилити: сторони ті самі, а висота і площа менші — ні.'],
  ['Усі висоти ромба рівні.', true, 'Кожна висота — це площа, поділена на сторону, а сторони рівні — так.'],
  ['Якщо висоти паралелограма, проведені до сусідніх сторін, рівні, то це ромб.', true, 'З a · h = b · h випливає a = b, тож сусідні сторони рівні — так.'],
  ['Серед паралелограмів зі сторонами 5 см і 8 см найбільшу площу має прямокутник.', true, 'Висота найбільша, коли вона дорівнює самій бічній стороні, тобто кут прямий — так.'],
  ['Діагональ ділить паралелограм на два рівновеликі трикутники.', true, 'Ці трикутники рівні за трьома сторонами, тож і площі рівні — так.'],
  ['Якщо площі двох паралелограмів рівні, то й периметри рівні.', false, 'Прямокутники 2 см на 6 см і 3 см на 4 см мають площу 12 см², а периметри 16 см і 14 см — ні.'],
  ['Висота паралелограма може бути довшою за бічну сторону, що виходить з тієї самої вершини.', false, 'Висота — перпендикуляр, а бічна сторона — похила з тієї самої точки. Похила не коротша за перпендикуляр — ні.'],
];
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [t, tak, chomu] = r.vybir(TVERDZHENNIA);
  return {
    pytannia: `Чи правильне твердження?\n«${t}»`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Згадай формулу S = a · h і рамку з планок, яку можна нахилити.',
    rozviazok: chomu,
  };
}

// ——— Рівень 3 ———

function kut30(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 4, 16);
  const kut = r.vybir([30, 30, 150]);
  const h = b / 2;
  const S = a * h;
  return {
    pytannia: `Сторони паралелограма — ${a} см і ${b} см, а один з його кутів дорівнює ${kut}°. Знайди площу.`,
    vidpovid: dz(S),
    odynytsi: 'см²',
    pidkazka: `${kut === 150 ? 'Гострий кут цього паралелограма — 180° − 150° = 30°. ' : ''}Проведи висоту: у прямокутному трикутнику вона лежить навпроти кута 30°.`,
    rozviazok: `${kut === 150 ? 'Гострий кут: 180° − 150° = 30°. ' : ''}Висота до сторони ${a} см — катет навпроти кута 30°, а гіпотенуза — ${b} см: ${b} : 2 = ${dz(h)} см. S = ${a} · ${dz(h)} = ${dz(S)} см².`,
  };
}

function kutZKorenem(r: Vypadok): TrenZavdannia {
  const [kut, k] = r.vybir([[60, 3], [120, 3], [45, 2], [135, 2]] as [number, number][]);
  const [a, b] = [r.chyslo(3, 12), 2 * r.chyslo(2, 7)];
  const hostryi = kut > 90 ? 180 - kut : kut;
  const S = (a * b) / 2;
  return {
    pytannia: `Сторони паралелограма — ${a} см і ${b} см, а один з його кутів дорівнює ${kut}°. Знайди площу.`,
    vyraz: `$S = \\square\\sqrt{${k}}$ см²`,
    vidpovid: S,
    nevidome: VIKNO,
    pidkazka: `Висота до сторони ${a} см дорівнює ${b} · sin ${hostryi}°. ${hostryi === 60 ? 'sin 60° = √3/2.' : 'sin 45° = √2/2.'}`,
    rozviazok: `${kut > 90 ? `Гострий кут: 180° − ${kut}° = ${hostryi}°. ` : ''}Висота: $${b} \\cdot \\frac{\\sqrt{${k}}}{2} = ${b / 2 === 1 ? '' : b / 2}\\sqrt{${k}}$ см. Площа: $${a} \\cdot ${b / 2}\\sqrt{${k}} = ${S}\\sqrt{${k}}$ см².`,
  };
}

const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
function pifahor(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q, c] = r.vybir(TRIIKY);
    const [x, h] = r.shans() ? [p, q] : [q, p];
    const y = r.chyslo(3, 14);
    const a = x + y;
    if (a / h > 3.4 || a / h < 0.9 || x / a < 0.2 || y / a < 0.2) continue;
    return {
      pytannia: `Висота BH паралелограма ABCD ділить сторону AD на відрізки AH = ${x} см і HD = ${y} см. Знайди площу паралелограма, якщо AB = ${c} см.`,
      malunok: fihura({ tochky: tochkyParalelohrama(a, c, h), kontury: [{ v: 'ABCD' }], vysoty: [{ z: 'B', na: 'AD', o: 'H' }], opys: 'Паралелограм ABCD з висотою BH', shyryna: 230, vysota: 130 }),
      vidpovid: a * h,
      odynytsi: 'см²',
      pidkazka: 'Трикутник ABH прямокутний. Знайди висоту за теоремою Піфагора, а сторону AD — додаванням.',
      rozviazok: `BH = √(${c}² − ${x}²) = √${c * c - x * x} = ${h} см. AD = ${x} + ${y} = ${a} см. S = ${a} · ${h} = ${a * h} см².`,
    };
  }
}

function diahonalPerp(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir(TRIIKY);
  const [a, d] = r.shans() ? [p, q] : [q, p];
  const B: P = [(a * a) / c, (a * d) / c];
  return {
    pytannia: `Діагональ BD паралелограма ABCD перпендикулярна до сторони AB. AB = ${a} см, AD = ${c} см. Знайди площу паралелограма.`,
    malunok: fihura({
      tochky: { A: [0, 0], B, C: [B[0] + c, B[1]], D: [c, 0] },
      kontury: [{ v: 'ABCD' }],
      linii: [{ v: 'BD', k: 2 }],
      priami: ['BAD'],
      opys: 'Паралелограм ABCD, діагональ BD утворює прямий кут зі стороною AB',
      shyryna: 240,
      vysota: 130,
    }),
    vidpovid: a * d,
    odynytsi: 'см²',
    pidkazka: 'BD перпендикулярна до AB, тож вона і є висотою до цієї сторони.',
    rozviazok: `BD = √(${c}² − ${a}²) = √${c * c - a * a} = ${d} см. Це висота до сторони AB: S = ${a} · ${d} = ${a * d} см².`,
  };
}

function perymetrIVysoty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { a, b, ha, hb } = dviVysoty(r, true);
    if (a < b) continue;
    const pivp = a + b;
    return {
      pytannia: `Периметр паралелограма — ${2 * pivp} см, а його висоти — ${ha} см і ${hb} см. Знайди площу.`,
      vidpovid: a * ha,
      odynytsi: 'см²',
      pidkazka: `Познач сторону, до якої проведено висоту ${ha} см, через x. Тоді сусідня — ${pivp} − x. Площа та сама за обома висотами.`,
      rozviazok: `Сума сусідніх сторін ${2 * pivp} : 2 = ${pivp} см. ${ha}x = ${hb}(${pivp} − x), ${ha + hb}x = ${hb * pivp}, x = ${a} см. S = ${a} · ${ha} = ${a * ha} см². Перевірка: ${b} · ${hb} = ${b * hb} ✓`,
    };
  }
}

function rivniannia(r: Vypadok): TrenZavdannia {
  const [h, d] = [r.chyslo(3, 12), r.chyslo(1, 8)];
  const S = h * (h + d);
  return {
    pytannia: `Висота паралелограма на ${d} см коротша за сторону, до якої вона проведена, а площа дорівнює ${S} см². Знайди цю висоту.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: `Познач висоту через x, тоді сторона — x + ${d}. Склади рівняння.`,
    rozviazok: `x(x + ${d}) = ${S}. Множники відрізняються на ${d}: ${h} · ${h + d} = ${S}, тож висота ${h} см. Від'ємний корінь −${h + d} не підходить.`,
  };
}

function dorizhka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b, w] = [r.chyslo(15, 40), r.chyslo(8, 20), r.chyslo(2, 4)];
    if (a / b > 2.4 || a / b < 1.3) continue;
    const s = Math.round(a * 0.25);
    const x = Math.round(a * 0.3);
    return {
      pytannia: `Через прямокутний газон ${a} м на ${b} м навскоси проклали доріжку. Уздовж кожної довгої сторони вона займає ${w} м. Знайди площу трави, що лишилася.`,
      malunok: fihura({
        tochky: { A: [0, 0], B: [0, b], C: [a, b], D: [a, 0], K: [x, 0], L: [x + s, b], M: [x + s + w, b], N: [x + w, 0] },
        kontury: [{ v: 'ABCD', k: 3 }],
        zalyti: [{ v: 'KLMN', k: 2, op: 0.5 }],
        linii: [{ v: 'KL', k: 2, tovshch: 2 }, { v: 'NM', k: 2, tovshch: 2 }],
        pidpysy: { AB: `${b} м` },
        bukvy: '',
        nadpysy: [],
        opys: `Прямокутний газон, через який навскоси від однієї довгої сторони до другої йде доріжка`,
        shyryna: 230,
        vysota: 140,
      }),
      vidpovid: (a - w) * b,
      odynytsi: 'м²',
      pidkazka: `Доріжка — паралелограм зі стороною ${w} м. Яка в нього висота?`,
      rozviazok: `Доріжка: ${w} · ${b} = ${w * b} м². Весь газон: ${a} · ${b} = ${a * b} м². Трава: ${a * b} − ${w * b} = ${(a - w) * b} м².`,
    };
  }
}

function parkovka(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(5, 24);
  const w10 = r.vybir([25, 28, 30, 32, 35]);
  const v = r.vybir([5, 5, 6]);
  return {
    pytannia: `Паркувальні місця розмічено навскоси: кожне — паралелограм, що займає ${des(w10, 1)} м уздовж бордюру. Ширина смуги — ${v} м. Яка площа ${skilky(n, 'місця', 'місць', 'місць')} разом?`,
    vidpovid: des(n * w10 * v, 1),
    odynytsi: 'м²',
    pidkazka: 'Ширина смуги — це висота паралелограма, проведена до сторони вздовж бордюру.',
    rozviazok: `Одне місце: ${des(w10, 1)} · ${v} = ${des(w10 * v, 1)} м². Разом: ${des(w10 * v, 1)} · ${n} = ${des(n * w10 * v, 1)} м².`,
  };
}

function dvaZnachennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [b, a] = r.rizni(2, 5, 18).sort((x, y) => x - y);
    const h = r.chyslo(2, b - 1);
    const [h1, h2] = [(a * h) / b, (b * h) / a];
    if (!Number.isInteger(h1) || !Number.isInteger(h2)) continue;
    const bilshe = r.shans();
    return {
      pytannia: `Сторони паралелограма — ${b} см і ${a} см, а одна з висот — ${h} см. До якої сторони її проведено, невідомо, тож друга висота може мати два значення. Знайди ${bilshe ? 'більше' : 'менше'} з них.`,
      vidpovid: bilshe ? h1 : h2,
      odynytsi: 'см',
      pidkazka: 'Розглянь два випадки: висота проведена до меншої сторони або до більшої. Для кожного знайди площу.',
      rozviazok: `Якщо ${h} см — висота до сторони ${a} см, то S = ${a * h} см², а друга висота ${a * h} : ${b} = ${h1} см. Якщо до сторони ${b} см, то S = ${b * h} см², а друга висота ${b * h} : ${a} = ${h2} см. ${bilshe ? 'Більше' : 'Менше'} значення — ${bilshe ? h1 : h2} см.`,
    };
  }
}

/** Рамка з планок на малюнку: площа до й після. */
function ramkaMal(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(6, 10), r.chyslo(4, 7)];
    const h = r.chyslo(2, b - 1);
    if (a <= b || h / b < 0.45) continue;
    const S1 = a * b;
    const vids = ((b - h) * 100) / b;
    if (!Number.isInteger(vids)) continue;
    return {
      pytannia: `Рамку ${a} см на ${b} см нахилили. На скільки відсотків зменшилася площа?`,
      malunok: malSharnir(a, b, h, false),
      vidpovid: vids,
      odynytsi: '%',
      pidkazka: 'На скільки зменшилася площа у см²? Яку частину від початкової це становить?',
      rozviazok: `Зменшилася на ${S1} − ${a * h} = ${S1 - a * h} см². ${S1 - a * h} : ${S1} = ${dz((b - h) / b)}, тобто на ${vids} %.`,
    };
  }
}

export default {
  rivni: ['сторона і висота, клітинки, ромб', 'дві висоти, яка саме висота, рамка', 'кути, теорема Піфагора, рівняння'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([ploshcha, ploshcha, vysota, naSitsi, romb])(r);
    if (riven === 2) return r.vybir([druhaVysota, druhaVysota, menshaBilsha, ramka, yakyiVyraz, chyMozhe, zmina, tverdzhennia, tverdzhennia])(r);
    return r.vybir([kut30, kutZKorenem, pifahor, pifahor, diahonalPerp, perymetrIVysoty, rivniannia, dorizhka, parkovka, dvaZnachennia, ramkaMal])(r);
  },
} satisfies Henerator;
