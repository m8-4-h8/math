// Радіани й тригонометричні функції числа (Істер, алгебра 10, § 8): градуси ↔ радіани, кут як відношення дуги до радіуса,
// порівняння радіанів із градусами, число без позначки — це радіани, чверть за числом, значення від kπ/n, повні оберти 2π;
// довжина дуги l = αR, площа сектора S = αR²/2 і обернені задачі, колесо, частота обертання, кути трикутника в радіанах.
import { ch, des, mnozh, nsd, rivnyiDrib, skorotyty, tdes, tvidpovidDrib, vidpovidDrib, VIKNO, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { nytkaNaKoli } from '../odynychne.ts';
import { bezObertivPi, chastkaPi, FUNKTSII, knopkaZ, knopkyZ, naKoli, NA_OSI, racionalne, RYMSKI, tekstPi, texFn, texPi, texPiDrib, texRac, texZ, vidpovidZ, znach, type Fn, type Tochne } from '../tochni.ts';

const HRAD = 180 / Math.PI;
/** Радіани в градусах, до цілого: 2 → 115. */
const uHr = (x: number) => Math.round(x * HRAD);
const KOORD: Record<Fn, string> = { sin: 'y', cos: 'x', tg: 'y : x', ctg: 'x : y' };

/** Відповідь — число перед π, будь-який рівний запис: «5/6», «10/12». */
function peredPi(livo: string, n: number, d: number, od = ''): Pick<TrenZavdannia, 'vyraz' | 'nevidome' | 'vidpovid' | 'pokaz' | 'perevirka'> {
  return {
    vyraz: `$${livo} = \\square\\pi$${od && ` ${od}`}`,
    nevidome: VIKNO,
    vidpovid: vidpovidDrib(n, d).slice(0, 1),
    pokaz: `$${tvidpovidDrib(n, d, false)}$`,
    perevirka: rivnyiDrib(n, d),
  };
}
const iakDrib = (z: ReturnType<typeof peredPi>) => (/\//.test(String((z.vidpovid as string[])[0])) ? ` Дріб записуй через риску, наприклад ${zrazok(ZRAZKY.drib, z.vidpovid, z.perevirka)}.` : '');

// ——— Рівень 1: градуси й радіани ———

const KUTY = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360, 10, 12, 15, 18, 20, 36, 40, 72, 75, 100, 105, 108, 144];

function uRadiany(r: Vypadok): TrenZavdannia {
  const kut = r.vybir(KUTY);
  const z = peredPi(`${kut}°`, ...chastkaPi(kut));
  return {
    pytannia: `Вирази в радіанах.${iakDrib(z)}`,
    ...z,
    pidkazka: 'Радіани = градуси · π : 180. Скороти дріб.',
    rozviazok: `$${kut}° = \\frac{${kut}\\pi}{180} = ${texPi(kut)}$.`,
  };
}

function uHradusy(r: Vypadok): TrenZavdannia {
  const kut = r.krim(1, 24, [12, 24]) * r.vybir([15, 30, 45, 18, 20]);
  if (kut > 720) return uHradusy(r);
  const [n, d] = chastkaPi(kut);
  return {
    pytannia: 'Вирази в градусах.',
    vyraz: `$${texPi(kut)} = \\square°$`,
    vidpovid: kut,
    nevidome: VIKNO,
    pidkazka: 'π рад = 180°. Підстав 180° замість π.',
    rozviazok: `$${texPi(kut)} = ${d === 1 ? `${n} \\cdot 180°` : `\\frac{${n === 1 ? '' : `${n} \\cdot `}180°}{${d}}`} = ${kut}°$.`,
  };
}

function porivniaty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(1, 12); // половини радіана
    const hr = (x / 2) * HRAD;
    const hradusiv = 5 * Math.round((hr + r.chyslo(-45, 45)) / 5);
    if (Math.abs(hradusiv - hr) < 8 || hradusiv < 10) continue;
    const znak = hr > hradusiv ? '>' : '<';
    const n = des(x * 5, 1);
    return {
      pytannia: 'Порівняй кути.',
      vyraz: `${n} рад □ ${hradusiv}°`,
      vidpovid: znak,
      varianty: ['<', '>'],
      pidkazka: '1 рад ≈ 57°. Вирази радіани в градусах приблизно.',
      rozviazok: `${n} рад ≈ ${n} · 57,3° ≈ ${uHr(x / 2)}°, тож ${n} рад ${znak} ${hradusiv}°.`,
    };
  }
}

/** Означення: кут у радіанах — скільки радіусів уміщується в дузі. */
function duhaDoRadiusa(r: Vypadok): TrenZavdannia {
  const R = r.krim(2, 20, [7, 9, 11, 13, 17, 19]);
  const kut = r.chyslo(1, 12); // половини радіана
  const l = (R * kut) / 2;
  if (!Number.isInteger(l)) return duhaDoRadiusa(r);
  return {
    pytannia: `Радіус кола ${R} см, довжина дуги ${l} см. Знайди центральний кут, який спирається на цю дугу, у радіанах.`,
    vidpovid: des(kut * 5, 1),
    odynytsi: 'рад',
    pidkazka: 'Кут у радіанах показує, скільки радіусів уміщується в дузі.',
    rozviazok: `$${l} : ${R} = ${tdes(kut * 5, 1)}$ рад.`,
  };
}

/** Шматки нитки на ободі, кожен завдовжки з радіус. */
function zaNytkoiu(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(1, 6);
  const usi = r.peremishaty([1, 2, 3, 4, 5, 6].filter((v) => v !== x)).slice(0, 3);
  return {
    malunok: nytkaNaKoli(x, true),
    pytannia: 'На обід колеса намотали нитку. Кожен кольоровий шматок завдовжки з радіус R. Скільки приблизно градусів має зафарбований кут?',
    vidpovid: `${uHr(x)}°`,
    varianty: [x, ...usi].sort((a, b) => a - b).map((v) => `${uHr(v)}°`),
    pidkazka: 'Полічи шматки: кожен — це кут 1 рад, приблизно 57°.',
    rozviazok: `Шматків ${x}, тож кут ${x} рад ≈ ${x} · 57,3° ≈ ${uHr(x)}°.`,
  };
}

// ——— Рівень 2: функції числа ———

function kutTablytsi(r: Vypadok, f: Fn) {
  const osnova = r.vybir(f === 'ctg' ? [30, 45, 60, 90, 180, 270] : [30, 45, 60, 30, 45, 60, 90, 180, 270, 120, 135, 150]);
  return osnova + 360 * r.vybir([-1, 0, 0, 0, 1, 1, 2]);
}
function chomu(f: Fn, kut: number): string {
  const k = naKoli(kut);
  const v = znach(f, kut);
  const livo = texFn(f, texPi(kut));
  if (k % 90 === 0) {
    const zvidky = `${k}° — точка ${NA_OSI[k]}`;
    return v ? `${zvidky}, ${f} α = ${KOORD[f]}, тож $${livo} = ${texZ(v)}$` : `${zvidky}, ${f === 'tg' ? 'x' : 'y'} = 0, на нуль ділити не можна: $${livo}$ не існує`;
  }
  if (k < 90) return `$${livo} = ${texFn(f, `${k}°`)} = ${texZ(v!)}$`;
  return `$${livo} = ${texFn(f, `${k}°`)} = ${f === 'sin' ? '' : '-'}${texFn(f, `${180 - k}°`)} = ${texZ(v!)}$`;
}

function znachennia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const kut = kutTablytsi(r, f);
  const v = znach(f, kut);
  const chyslom = v && racionalne(v);
  const k = naKoli(kut);
  return {
    pytannia: 'Знайди значення.',
    vyraz: `$${texFn(f, texPi(kut))} =$`,
    vidpovid: chyslom ? vidpovidZ(v) : knopkaZ(v),
    ...(chyslom ? {} : { varianty: knopkyZ(r, v) }),
    pidkazka: k === kut ? 'Переведи кут у градуси: замість π підстав 180°.' : 'Повний оберт — 2π. Прибери повні оберти, а потім переведи кут у градуси.',
    rozviazok: `${k === kut ? '' : `${bezObertivPi(kut)}. `}$${texPi(k)}$ рад — це ${k}°. ${chomu(f, kut)}.`,
  };
}

/** Чверть для числа без π: порівнюємо з 1,57; 3,14; 4,71; 6,28. */
function chvertChysla(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.vybir([5 * r.chyslo(1, 12), r.chyslo(3, 62), -r.chyslo(3, 30), 10 * r.chyslo(7, 12)]); // десяті
    const k = (((x / 10) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const c = Math.floor(k / (Math.PI / 2)) + 1;
    const doMezhi = Math.abs(k / (Math.PI / 2) - Math.round(k / (Math.PI / 2))) * (Math.PI / 2);
    if (doMezhi < 0.13) continue;
    const mezhi = [0, 1.57, 3.14, 4.71, 6.28];
    const m = (v: number) => String(v).replace('.', ',');
    const zsuv = x / 10 - k; // скільки повних обертів відкинули
    const kT = m(Math.round(k * 100) / 100);
    const bezOb = Math.abs(zsuv) < 0.01 ? '' : x > 0 ? `${des(x, 1)} − 6,28 ≈ ${kT}. ` : `${des(x, 1)} + 6,28 ≈ ${kT}. `;
    if (Math.abs(zsuv) > 6.3) continue;
    return {
      pytannia: `У якій чверті одиничного кола лежить точка, що відповідає числу ${des(x, 1)}?`,
      vidpovid: RYMSKI[c],
      varianty: RYMSKI.slice(1),
      pidkazka: 'Числа без позначки — це радіани. Чверті закінчуються на π/2 ≈ 1,57; π ≈ 3,14; 3π/2 ≈ 4,71; 2π ≈ 6,28.',
      rozviazok: `${bezOb}${m(mezhi[c - 1])} < ${bezOb ? kT : des(x, 1)} < ${m(mezhi[c])}, тож це ${RYMSKI[c]} чверть.`,
    };
  }
}

/** Скільки градусів у куті, записаному просто числом. */
function bezPoznachky(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(3, 24); // половини радіана
  const n = des(x * 5, 1);
  const varianty = [`${n}°`, `≈ ${uHr(x / 2)}°`, `${ch(x * 90)}°`];
  return {
    pytannia: `Кут α = ${n}, позначки біля числа немає. Скільки це градусів?`,
    vidpovid: varianty[1],
    varianty: r.peremishaty(varianty),
    pidkazka: 'Число без позначки «°» — це радіани. 1 рад ≈ 57°.',
    rozviazok: `Без позначки — радіани: ${n} рад ≈ ${n} · 57,3° ≈ ${uHr(x / 2)}°. Множити на 180 не можна: 180° — це π рад, а не 1 рад.`,
  };
}

/** sin 4 і sin 4° — різні числа. */
function chysloChyHradus(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x = r.chyslo(2, 12); // половини радіана
    const f = r.vybir(['sin', 'cos'] as const);
    const a = f === 'sin' ? Math.sin(x / 2) : Math.cos(x / 2);
    const b = f === 'sin' ? Math.sin(x / 2 / HRAD) : Math.cos(x / 2 / HRAD);
    if (Math.abs(a - b) < 0.05) continue;
    const n = des(x * 5, 1);
    const znak = a > b ? '>' : '<';
    const do2 = (v: number) => `≈ ${des(Math.round(v * 100), 2)}`;
    const de = f === 'sin' ? (a > 0 ? 'точка над віссю x, досить високо' : 'точка нижче від осі x, синус від\'ємний') : a > 0 ? 'точка вже відійшла від (1; 0)' : 'точка ліворуч від осі y, косинус від\'ємний';
    return {
      pytannia: 'Порівняй значення.',
      vyraz: `${f} ${n} □ ${f} ${n}°`,
      vidpovid: znak,
      varianty: ['<', '>'],
      pidkazka: `${n}° — дуже малий кут, точка майже в (1; 0). А ${n} без позначки — це ${n} рад ≈ ${uHr(x / 2)}°.`,
      rozviazok: `${n} рад ≈ ${uHr(x / 2)}°: ${de}, ${f} ${n} ${do2(a)}. А ${f} ${n}° ${do2(b)}. Отже, ${f} ${n} ${znak} ${f} ${n}°.`,
    };
  }
}

/** Кут від 0 до 2π з тією самою точкою. */
function bezObertivTren(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kut = r.vybir([30, 45, 60]) * r.chyslo(-11, 30);
    const k = naKoli(kut);
    if (!k || k === kut || Math.abs(kut) > 1100) continue;
    const z = peredPi('\\beta', ...chastkaPi(k));
    return {
      pytannia: `Кут β від 0 до 2π дає ту саму точку кола, що й кут $${texPi(kut)}$. Знайди β.${iakDrib(z)}`,
      ...z,
      pidkazka: `Повний оберт — 2π. ${kut < 0 ? 'Додавай' : 'Віднімай'} по 2π, доки не дістанеш кут від 0 до 2π.`,
      rozviazok: `${bezObertivPi(kut)}.`,
    };
  }
}

interface Dodanok {
  k: number;
  f: Fn;
  kut: number;
  v: Tochne;
}
function suma(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d: Dodanok[] = [];
    while (d.length < 2) {
      const f = r.vybir(FUNKTSII);
      const kut = kutTablytsi(r, f);
      const v = znach(f, kut);
      if (v && racionalne(v) && !d.some((x) => x.f === f)) d.push({ k: r.chyslo(1, 6), f, kut, v });
    }
    if (d.some((x) => !x.v.z) && d.every((x) => x.kut % 90 === 0)) continue;
    const m = r.shans() ? -1 : 1;
    const rez = d.reduce((s, x, i) => s + (i ? m : 1) * ((x.k * x.v.z * 2) / x.v.d), 0); // у половинах
    const kf = (x: Dodanok) => (x.k === 1 ? '' : `${x.k}`);
    const duzhky = (x: Dodanok) => (x.v.z < 0 ? `(${texRac(x.v)})` : texRac(x.v));
    const pidst = d.map((x, i) => `${i ? (m < 0 ? ' - ' : ' + ') : ''}${x.k === 1 ? (i ? duzhky(x) : texRac(x.v)) : `${x.k} \\cdot ${duzhky(x)}`}`).join('');
    return {
      pytannia: `Обчисли $${kf(d[0])}${texFn(d[0].f, texPi(d[0].kut))} ${m < 0 ? '-' : '+'} ${kf(d[1])}${texFn(d[1].f, texPi(d[1].kut))}$.`,
      vidpovid: des(rez * 5, 1),
      pidkazka: 'Переведи кожен кут у градуси (π = 180°), прибери повні оберти й підстав табличні значення.',
      rozviazok: `${d.map((x) => `$${texFn(x.f, texPi(x.kut))} = ${texFn(x.f, `${naKoli(x.kut)}°`)} = ${texRac(x.v)}$`).join(', ')}. Отже, $${pidst} = ${tdes(rez * 5, 1)}$.`,
    };
  }
}

// ——— Рівень 3: дуги, сектори, обертання ———

const KUTY_DUH = [30, 45, 60, 90, 120, 135, 150, 210, 240, 270, 300];

/** l = αR: кут через π — відповідь □π, кут десятковий — число. */
function dovzhynaDuhy(r: Vypadok): TrenZavdannia {
  const R = r.chyslo(2, 24);
  if (r.shans(0.4)) {
    const a = r.krim(4, 45, [10, 20, 30, 40]); // десяті радіана
    return {
      pytannia: `Радіус кола ${R} см. Знайди довжину дуги, на яку спирається центральний кут ${des(a, 1)} рад.`,
      vidpovid: des(a * R, 1),
      odynytsi: 'см',
      pidkazka: 'Дуга для кута 1 рад — один радіус, для кута α рад — α радіусів: l = αR.',
      rozviazok: `$l = \\alpha R = ${tdes(a, 1)} \\cdot ${R} = ${tdes(a * R, 1)}$ см.`,
    };
  }
  const kut = r.vybir(KUTY_DUH);
  const [n, d] = chastkaPi(kut);
  if ((R * n) % d) return dovzhynaDuhy(r);
  return {
    pytannia: `Радіус кола ${R} см. Знайди довжину дуги, на яку спирається центральний кут $${texPi(kut)}$ рад.`,
    vyraz: '$l = \\square\\pi$ см',
    nevidome: VIKNO,
    vidpovid: (R * n) / d,
    pidkazka: 'Якщо кут у радіанах, то довжина дуги l = αR.',
    rozviazok: `$l = \\alpha R = ${texPi(kut)} \\cdot ${R} = ${texPiDrib((R * n) / d, 1)}$ см.`,
  };
}

function ploshchaSektora(r: Vypadok): TrenZavdannia {
  for (;;) {
    const R = r.chyslo(2, 14);
    if (r.shans(0.4)) {
      const a = r.krim(2, 30, [10, 20, 30]); // десяті радіана
      if ((a * R * R) % 2) continue;
      return {
        pytannia: `Знайди площу сектора радіуса ${R} см з центральним кутом ${des(a, 1)} рад.`,
        vidpovid: des((a * R * R) / 2, 1),
        odynytsi: 'см²',
        pidkazka: 'Кут у радіанах: S = ½ · α · R².',
        rozviazok: `$S = \\frac{1}{2}\\alpha R^2 = \\frac{1}{2} \\cdot ${tdes(a, 1)} \\cdot ${R * R} = ${tdes((a * R * R) / 2, 1)}$ см².`,
      };
    }
    const kut = r.vybir(KUTY_DUH);
    const [n, d] = chastkaPi(kut);
    if ((R * R * n) % (2 * d)) continue;
    return {
      pytannia: `Знайди площу сектора радіуса ${R} см з центральним кутом $${texPi(kut)}$ рад.`,
      vyraz: '$S = \\square\\pi$ см²',
      nevidome: VIKNO,
      vidpovid: (R * R * n) / (2 * d),
      pidkazka: 'Кут у радіанах: S = ½ · α · R².',
      rozviazok: `$S = \\frac{1}{2}\\alpha R^2 = \\frac{1}{2} \\cdot ${texPi(kut)} \\cdot ${R * R} = ${texPiDrib((R * R * n) / (2 * d), 1)}$ см².`,
    };
  }
}

/** Кут або радіус за дугою чи площею сектора. */
function obernena(r: Vypadok): TrenZavdannia {
  const R = r.chyslo(2, 12) * 2;
  const a = r.vybir([5, 15, 20, 25, 30, 35, 40, 50]); // десяті радіана
  const vyd = r.chyslo(1, 3);
  if (vyd === 1) {
    const l = (a * R) / 10;
    return {
      pytannia: `Дуга завдовжки ${des(a * R, 1)} см спирається на центральний кут ${des(a, 1)} рад. Знайди радіус кола.`,
      vidpovid: R,
      odynytsi: 'см',
      pidkazka: 'l = αR, тож R = l : α.',
      rozviazok: `$R = ${tdes(Math.round(l * 10), 1)} : ${tdes(a, 1)} = ${R}$ см.`,
    };
  }
  if (vyd === 2) {
    return {
      pytannia: `Довжина дуги сектора ${des(a * R, 1)} см, його радіус ${R} см. Знайди центральний кут у радіанах.`,
      vidpovid: des(a, 1),
      odynytsi: 'рад',
      pidkazka: 'Кут у радіанах — це дуга, поділена на радіус.',
      rozviazok: `$\\alpha = ${tdes(a * R, 1)} : ${R} = ${tdes(a, 1)}$ рад.`,
    };
  }
  const s = (a * R * R) / 2; // десяті
  return {
    pytannia: `Площа сектора ${des(s, 1)} см², його радіус ${R} см. Знайди центральний кут у радіанах.`,
    vidpovid: des(a, 1),
    odynytsi: 'рад',
    pidkazka: 'З формули S = ½ · α · R² маємо α = 2S : R².',
    rozviazok: `$\\alpha = 2 \\cdot ${tdes(s, 1)} : ${R * R} = ${tdes(a, 1)}$ рад.`,
  };
}

/** Колесо котиться без ковзання: шлях = кут у радіанах · радіус. */
function kolesoKotytsia(r: Vypadok): TrenZavdannia {
  const [shcho, chyi, R] = r.vybir<[string, string, number]>([
    ['Велосипед', 'його колеса', 35],
    ['Самокат', 'його колеса', 10],
    ['Автомобіль', 'його колеса', 30],
    ['Трактор', 'його заднього колеса', 80],
    ['Візок', 'його колеса', 15],
  ]);
  const kut = 10 * r.chyslo(2, 30);
  const shliakh = R * kut; // см
  if (shliakh % 100 && shliakh % 50) return kolesoKotytsia(r);
  if (r.shans()) {
    return {
      pytannia: `${shcho} проїхав ${des(shliakh, 2)} м. Радіус ${chyi} ${R} см. На який кут (у радіанах) повернулося колесо?`,
      vidpovid: kut,
      odynytsi: 'рад',
      pidkazka: 'Скільки радіусів уміщується в шляху, стільки й радіанів. Шлях переведи в сантиметри.',
      rozviazok: `${des(shliakh, 2)} м = ${ch(shliakh)} см. $${tdes(shliakh, 0)} : ${R} = ${kut}$ рад.`,
    };
  }
  return {
    pytannia: `Колесо радіуса ${R} см повернулося на ${kut} рад. Скільки метрів проїхав ${shcho.toLowerCase()}?`,
    vidpovid: des(shliakh, 2),
    odynytsi: 'м',
    pidkazka: 'За кожен радіан колесо проїжджає один свій радіус: l = αR.',
    rozviazok: `$${kut} \\cdot ${R} = ${tdes(shliakh, 0)}$ см = ${des(shliakh, 2)} м.`,
  };
}

function chastota(r: Vypadok): TrenZavdannia {
  const [shcho, vono, obertiv] = r.vybir<[string, string, number]>([
    ['Платівка на програвачі', 'вона', 45],
    ['Барабан пральної машини під час прання', 'він', 60],
    ['Барабан пральної машини під час віджимання', 'він', r.vybir([600, 900, 1200])],
    ['Гвинт вентилятора', 'він', r.vybir([300, 750, 1050, 1350])],
    ['Карусель', 'вона', r.vybir([6, 9, 12])],
  ]);
  const t = obertiv < 40 ? r.vybir([5, 10, 15, 20]) : r.vybir([1, 2, 4, 6, 10]);
  const k = (obertiv * t) / 30; // скільки π
  if (!Number.isInteger(k * 10) || k > 400) return chastota(r);
  const oberty = Math.round(k * 50); // соті оберту
  const slovo = oberty % 100 ? 'оберту' : mnozh(oberty / 100, 'оберт', 'оберти', 'обертів');
  return {
    pytannia: `${shcho} робить ${ch(obertiv)} обертів за хвилину. На який кут (у радіанах) ${vono} повертається за ${t} с?`,
    vyraz: '$\\alpha = \\square\\pi$ рад',
    nevidome: VIKNO,
    vidpovid: des(Math.round(k * 10), 1),
    pidkazka: `Скільки обертів припадає на ${t} с? Один оберт — 2π рад.`,
    rozviazok: `За ${t} с — $${tdes(obertiv, 0)} : 60 \\cdot ${t} = ${tdes(oberty, 2)}$ ${slovo}. $${tdes(oberty, 2)} \\cdot 2\\pi = ${k === 1 ? '' : tdes(Math.round(k * 10), 1)}\\pi$ рад.`,
  };
}

/** Кути трикутника у відношенні a : b : c, сума — π. */
function kutyTrykutnyka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = [r.chyslo(1, 6), r.chyslo(1, 6), r.chyslo(1, 7)].sort((a, b) => a - b);
    const s = t[0] + t[1] + t[2];
    if (nsd(nsd(t[0], t[1]), t[2]) > 1 || t[1] === t[2] || s > 12) continue;
    const [n, d] = skorotyty(t[2], s);
    const z = peredPi('\\gamma', n, d);
    return {
      pytannia: `Кути трикутника відносяться як ${t.join(' : ')}. Знайди найбільший кут γ у радіанах.${iakDrib(z)}`,
      ...z,
      pidkazka: 'Сума кутів трикутника — 180°, тобто π рад. Скільки в ній однакових частин?',
      rozviazok: `Частин $${t.join(' + ')} = ${s}$, усі разом — π. Найбільший кут: $\\frac{${t[2]}\\pi}{${s}}${t[2] === n ? '' : ` = ${texPiDrib(n, d)}`}$.`,
    };
  }
}

export default {
  rivni: ['градуси й радіани', 'синус і косинус числа', 'дуги, сектори, обертання'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([uRadiany, uRadiany, uHradusy, uHradusy, porivniaty, duhaDoRadiusa, zaNytkoiu])(r);
    if (riven === 2) return r.vybir([znachennia, znachennia, znachennia, chvertChysla, bezPoznachky, chysloChyHradus, bezObertivTren, suma])(r);
    return r.vybir([dovzhynaDuhy, ploshchaSektora, obernena, kolesoKotytsia, chastota, kutyTrykutnyka])(r);
  },
} satisfies Henerator;
