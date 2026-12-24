// Синус, косинус, тангенс і котангенс будь-якого кута (Істер, алгебра 10, § 7): поворот точки A(1; 0) — напрям, повні оберти,
// чверть, кут від 0° до 360° з тією самою точкою, координати точки на клітинках; табличні значення після повних обертів і для
// від'ємних кутів, коли tg і ctg не існують, суми; колесо огляду, стрілки годинника, найменший кут із даним значенням, квадрати.
import { ch, des, mnozh, nsd, rivnyiDrib, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { kolZKlitynkamy, odynychneKolo } from '../odynychne.ts';
import { bezObertiv, chvert, FUNKTSII, knopkaZ, knopkyZ, kvadratZ, NA_OSI, naKoli, NEMA, racionalne, RYMSKI, TEXF, texFn, texRac, texZ, vidpovidZ, znach, type Fn, type Tochne } from '../tochni.ts';

const hr = (kut: number) => `${ch(kut)}°`;
const MEZHI = ['', 'від 0° до 90°', 'від 90° до 180°', 'від 180° до 270°', 'від 270° до 360°'];
const KOORD: Record<Fn, string> = { sin: 'y', cos: 'x', tg: 'y : x', ctg: 'x : y' };
/** «За годинниковою стрілкою» чи «проти» — за знаком кута. */
const kudy = (kut: number) => (kut < 0 ? 'за годинниковою стрілкою' : 'проти годинникової стрілки');
const poradaObertiv = (kut: number) =>
  kut < 0
    ? "Від'ємний кут — поворот за годинниковою стрілкою. Додавай 360°, доки кут не стане додатним: точка від цього не зміниться."
    : 'Повний оберт повертає точку на місце. Віднімай 360°, доки не залишиться кут, менший за 360°.';

// ——— Рівень 1: поворот точки ———

function yakaChvert(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kut = 10 * r.vybir([r.chyslo(1, 35), r.chyslo(-35, -1), r.chyslo(37, 107)]);
    const c = chvert(kut);
    if (!c) continue;
    const k = naKoli(kut);
    return {
      pytannia: `Точку A(1; 0) повернули навколо початку координат на ${hr(kut)}. У якій чверті опинилася точка?`,
      vidpovid: RYMSKI[c],
      varianty: RYMSKI.slice(1),
      pidkazka: k === kut ? 'I чверть — кути від 0° до 90°, а далі проти годинникової стрілки: кожна чверть — ще 90°.' : poradaObertiv(kut),
      rozviazok: `${k === kut ? '' : `${bezObertiv(kut)}. `}Кути ${MEZHI[c]} — це ${RYMSKI[c]} чверть, і ${k}° саме такий.`,
    };
  }
}

function tojSamyiKut(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kut = 10 * r.vybir([r.chyslo(37, 150), r.chyslo(-72, -1)]);
    const k = naKoli(kut);
    if (!k) continue;
    return {
      pytannia: `Який кут від 0° до 360° дає ту саму точку кола, що й кут ${hr(kut)}?`,
      vidpovid: k,
      odynytsi: '°',
      pidkazka: poradaObertiv(kut),
      rozviazok: `${bezObertiv(kut)}.`,
    };
  }
}

function tochkaNaOsi(r: Vypadok): TrenZavdannia {
  const kut = 90 * r.krim(-7, 11, [0]);
  const k = naKoli(kut);
  return {
    pytannia: `У яку точку перейде A(1; 0) після повороту навколо початку координат на ${hr(kut)}?`,
    vidpovid: NA_OSI[k],
    varianty: Object.values(NA_OSI),
    pidkazka: `${Math.abs(kut) === 90 ? '90° — це чверть оберту' : `Рахуй чвертями оберту: ${hr(Math.abs(kut))} — це ${Math.abs(kut) / 90} · 90°`}. Напрям — ${kudy(kut)}.`,
    rozviazok: `${k === kut ? '' : `${bezObertiv(kut)}. `}${k ? `Поворот на ${k}° проти годинникової стрілки переводить A(1; 0) у точку ${NA_OSI[k]}.` : 'Це повні оберти: точка повернулася на місце, у (1; 0).'}`,
  };
}

/** Кут за малюнком: дуга зі стрілкою показує напрям і скільки повернули. */
function kutZaMalyunkom(r: Vypadok): TrenZavdannia {
  const g = r.vybir([30, 60, 90, 120, 150, 210, 240, 270, 300, 330]);
  const kut = r.shans() ? g : -g;
  const inshyi = kut > 0 ? kut - 360 : kut + 360;
  return {
    malunok: odynychneKolo({ kut, opys: 'Одиничне коло. Дуга зі стрілкою показує, як точка A перейшла в точку B' }),
    pytannia: 'Точку A повернули так, як показує стрілка. На який кут?',
    vidpovid: hr(kut),
    varianty: r.peremishaty([kut, -kut, inshyi, -inshyi].map(hr)),
    pidkazka: "Спершу знак: проти годинникової стрілки — додатний кут, за нею — від'ємний. Потім величина: чверть кола — 90°, половина — 180°.",
    rozviazok: `Стрілка йде ${kudy(kut)}, тож кут ${kut > 0 ? 'додатний' : "від'ємний"}. Дуга ${g < 180 ? 'менша' : 'більша'} за половину кола (180°), отже, це ${hr(kut)}, а не ${hr(inshyi)}.`,
  };
}

const TOCHKY: [number, number][] = [3, 4].flatMap((a) => [1, -1].flatMap((sx) => [1, -1].map((sy) => [2 * sx * a, 2 * sy * (7 - a)] as [number, number])));

/** Синус і косинус за клітинками: координати точки B — десяті. */
function zKlitynok(r: Vypadok): TrenZavdannia {
  const [x, y] = r.vybir(TOCHKY);
  const f = r.vybir(['sin', 'cos'] as const);
  const v = f === 'sin' ? y : x;
  return {
    malunok: kolZKlitynkamy(x / 10, y / 10),
    pytannia: `Точка B одиничного кола відповідає куту α, сторона клітинки — 0,2. Знайди ${f} α.`,
    vidpovid: des(v, 1),
    nevidome: `$${TEXF[f]}\\alpha$`,
    pidkazka: `${f === 'sin' ? 'Синус — ордината: наскільки точка вище чи нижче за вісь x.' : 'Косинус — абсциса: наскільки точка правіше чи лівіше від осі y.'} Одна клітинка — 0,2. Не забудь про знак.`,
    rozviazok: `B(${des(x, 1)}; ${des(y, 1)}). ${f === 'sin' ? 'Синус — друга координата, y' : 'Косинус — перша координата, x'}: ${f} α = ${des(v, 1)}.`,
  };
}

function oberty(r: Vypadok): TrenZavdannia {
  const chv = r.krim(3, 22, [4, 8, 12, 16, 20]); // чверті оберту
  const z = r.shans() ? 1 : -1;
  const [shcho, dii] = r.vybir([
    ['Колесо', 'повернулося'],
    ['Карусель', 'повернулася'],
    ['Гвинт', 'повернувся'],
    ['Ручка млинка', 'повернулася'],
  ]);
  const n = des(chv * 25, 2);
  return {
    pytannia: `${shcho} ${dii} на ${n} оберту ${kudy(z)}. Який це кут повороту? Напрям покажи знаком.`,
    vidpovid: ch(z * chv * 90),
    odynytsi: '°',
    pidkazka: "Один оберт — 360°. Проти годинникової стрілки — додатний кут, за нею — від'ємний.",
    rozviazok: `$${n.replace(',', '{,}')} \\cdot 360° = ${chv * 90}°$, напрям — ${kudy(z)}, тож кут ${hr(z * chv * 90)}.`,
  };
}

// ——— Рівень 2: значення функцій ———

/** Табличний кут плюс-мінус повні оберти. Для ctg — лише кути I чверті й на осях. */
function kutTablytsi(r: Vypadok, f: Fn) {
  const osnova = r.vybir(f === 'ctg' ? [30, 45, 60, 0, 90, 180, 270] : [30, 45, 60, 30, 45, 60, 0, 90, 180, 270, 120, 135, 150]);
  return osnova + 360 * r.vybir([-2, -1, 1, 1, 2, 3]);
}
/** Чому значення саме таке: з таблиці, з точки на осі або через 180° − α. */
function chomu(f: Fn, kut: number): string {
  const k = naKoli(kut);
  const v = znach(f, kut);
  const t = v ? texZ(v) : '';
  if (k % 90 === 0) {
    if (!v) return `точка ${NA_OSI[k]}, ${f === 'tg' ? 'x' : 'y'} = 0, а на нуль ділити не можна: $${texFn(f, `${kut}°`)}$ не існує`;
    return `точка ${NA_OSI[k]}, ${f} α = ${KOORD[f]}, тож $${texFn(f, `${kut}°`)} = ${t}$`;
  }
  if (k < 90) return `$${texFn(f, `${kut}°`)} = ${texFn(f, `${k}°`)} = ${t}$`;
  const h = 180 - k;
  return `$${texFn(f, `${kut}°`)} = ${texFn(f, `${k}°`)} = ${f === 'sin' ? '' : '-'}${texFn(f, `${h}°`)} = ${t}$`;
}

function tablychne(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const kut = kutTablytsi(r, f);
  const v = znach(f, kut);
  const chyslom = v && racionalne(v);
  return {
    pytannia: 'Знайди значення.',
    vyraz: `$${texFn(f, `${kut}°`)} =$`,
    vidpovid: chyslom ? vidpovidZ(v) : knopkaZ(v),
    ...(chyslom ? {} : { varianty: knopkyZ(r, v) }),
    pidkazka: `${poradaObertiv(kut)}${naKoli(kut) % 90 ? '' : ` Далі подивись на точку кола: ${f} α — це ${KOORD[f]}.`}`,
    rozviazok: `${bezObertiv(kut)}. ${chomu(f, kut).replace(/^т/, 'Т')}.`,
  };
}

/** Одне з чотирьох значень не існує: тангенс на осі y або котангенс на осі x. */
function yakeNeIsnuie(r: Vypadok): TrenZavdannia {
  const oberty_ = () => 360 * r.chyslo(-1, 2);
  const naY = () => r.vybir([90, 270]) + oberty_();
  const naX = () => r.vybir([0, 180]) + oberty_();
  const zap = (f: Fn, k: number) => `$${texFn(f, `${k}°`)}$`;
  const nema: [Fn, number] = r.shans() ? ['tg', naY()] : ['ctg', naX()];
  const ye: [Fn, number][] = nema[0] === 'tg' ? [['ctg', nema[1]], ['tg', naX()], ['cos', naY()]] : [['tg', nema[1]], ['ctg', naY()], ['sin', naX()]];
  const varianty = r.peremishaty([nema, ...ye].map(([f, k]) => zap(f, k)));
  const k = naKoli(nema[1]);
  return {
    pytannia: 'Яке з цих значень не існує?',
    vidpovid: zap(...nema),
    varianty,
    pidkazka: 'tg α = y : x, ctg α = x : y. Знайди точку на осі, для якої доведеться ділити на нуль.',
    rozviazok: `Куту ${hr(nema[1])} відповідає точка ${NA_OSI[k]}: ${nema[0] === 'tg' ? 'tg α = y : x' : 'ctg α = x : y'}, а ${nema[0] === 'tg' ? 'x' : 'y'} = 0. Решта значень існує.`,
  };
}

/** Тангенс чи котангенс за координатами точки на клітинках. */
function vidnoshennia(r: Vypadok): TrenZavdannia {
  const [x, y] = r.vybir(TOCHKY);
  const f = r.vybir(['tg', 'ctg'] as const);
  const [n, d] = f === 'tg' ? [y, x] : [x, y];
  const vidpovid = vidpovidDrib(n, d).slice(0, 1);
  const perevirka = rivnyiDrib(n, d);
  const des1 = (v: number) => des(v, 1).replace('−', '-').replace(',', '{,}');
  return {
    malunok: kolZKlitynkamy(x / 10, y / 10),
    pytannia: `Точка B одиничного кола відповідає куту α, сторона клітинки — 0,2. Знайди ${f} α. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
    vidpovid,
    pokaz: `$${tvidpovidDrib(n, d, false)}$`,
    perevirka,
    pidkazka: `Прочитай координати точки B, а потім поділи: ${f} α = ${KOORD[f]}.`,
    rozviazok: `B(${des(x, 1)}; ${des(y, 1)}), тож $${TEXF[f]}\\alpha = \\frac{${des1(n)}}{${des1(d)}} = ${tvidpovidDrib(n, d, false)}$.`,
  };
}

interface Dodanok {
  k: number;
  f: Fn;
  kut: number;
  v: Tochne;
}
/** Два-три раціональні значення з коефіцієнтами: 2 sin 450° − 3 cos(−180°) + tg 405°. */
function suma(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d: Dodanok[] = [];
    while (d.length < 2) {
      const f = r.vybir(FUNKTSII);
      const kut = kutTablytsi(r, f);
      const v = znach(f, kut);
      if (v && racionalne(v) && !d.some((x) => x.f === f)) d.push({ k: r.chyslo(1, 5), f, kut, v });
    }
    if (d.every((x) => !x.v.z)) continue;
    const m = r.shans() ? -1 : 1;
    // Рахуємо в половинах, щоб числа лишалися цілими.
    const polovyn = (x: Dodanok) => (x.k * x.v.z * 2) / x.v.d;
    const rez = polovyn(d[0]) + m * polovyn(d[1]);
    const kf = (x: Dodanok) => (x.k === 1 ? '' : `${x.k}`);
    const duzhky = (x: Dodanok) => (x.v.z < 0 ? `(${texRac(x.v)})` : texRac(x.v));
    const pidst = d.map((x, i) => `${i ? (m < 0 ? ' - ' : ' + ') : ''}${x.k === 1 ? (i ? duzhky(x) : texRac(x.v)) : `${x.k} \\cdot ${duzhky(x)}`}`).join('');
    return {
      pytannia: `Обчисли $${kf(d[0])}${texFn(d[0].f, `${d[0].kut}°`)} ${m < 0 ? '-' : '+'} ${kf(d[1])}${texFn(d[1].f, `${d[1].kut}°`)}$.`,
      vidpovid: des(rez * 5, 1),
      pidkazka: 'Спершу в кожному куті прибери повні оберти (додай або відніми 360°), потім підстав табличні значення.',
      rozviazok: `${d.map((x) => `$${texFn(x.f, `${x.kut}°`)} = ${texFn(x.f, `${naKoli(x.kut)}°`)} = ${texRac(x.v)}$`).join(', ')}. Отже, $${pidst} = ${des(rez * 5, 1).replace('−', '-').replace(',', '{,}')}$.`,
    };
  }
}

// ——— Рівень 3: задачі ———

/** Висота кабінки: вісь на висоті H, кабінка починає з крайньої правої точки. */
function koleso(r: Vypadok): TrenZavdannia {
  const R = 2 * r.chyslo(5, 15);
  const H = R + r.chyslo(2, 5);
  const kut = r.vybir([30, 150, 90, 270, 180]) + 360 * r.vybir([-2, -1, -1, 1, 2]);
  const v = znach('sin', kut)!;
  const dod = (R * v.z) / v.d;
  const s = texRac(v);
  return {
    pytannia: `Радіус колеса огляду ${R} м, його вісь — на висоті ${H} м. Кабінка була в крайній правій точці й разом з колесом повернулася на ${Math.abs(kut)}° ${kudy(kut)}. На якій висоті вона тепер?`,
    vidpovid: H + dod,
    odynytsi: 'м',
    pidkazka: `Кабінка вища чи нижча за вісь на R · sin α. Тут α = ${hr(kut)} — прибери повні оберти.`,
    rozviazok: `${bezObertiv(kut)}, $${texFn('sin', `${naKoli(kut)}°`)} = ${s}$. Висота: $${H} + ${R} \\cdot ${v.z < 0 ? `(${s})` : s} = ${H + dod}$ м.`,
  };
}

function hodynnyk(r: Vypadok): TrenZavdannia {
  if (r.shans(0.35)) {
    const hod = r.chyslo(2, 11);
    return {
      pytannia: `На який кут повертається годинна стрілка за ${hod} ${mnozh(hod, 'годину', 'години', 'годин')}? Напрям покажи знаком.`,
      vidpovid: ch(-30 * hod),
      odynytsi: '°',
      pidkazka: 'Годинна стрілка робить повний оберт за 12 годин. Рухається вона за годинниковою стрілкою — який це знак?',
      rozviazok: `За годину — $360° : 12 = 30°$, за ${hod} год — $30° \\cdot ${hod} = ${30 * hod}°$. Рух за годинниковою стрілкою — кут від'ємний: ${hr(-30 * hod)}.`,
    };
  }
  const hod = r.shans(0.5) ? r.chyslo(1, 2) : 0;
  const hv = 5 * r.chyslo(1, 11);
  const usi = 60 * hod + hv;
  return {
    pytannia: `На який кут повертається хвилинна стрілка за ${hod ? `${hod} год ` : ''}${hv} хв? Напрям покажи знаком.`,
    vidpovid: ch(-6 * usi),
    odynytsi: '°',
    pidkazka: 'Хвилинна стрілка робить повний оберт (360°) за 60 хв. Рухається вона за годинниковою стрілкою — який це знак?',
    rozviazok: `За хвилину — $360° : 60 = 6°$, за ${usi} хв — $6° \\cdot ${usi} = ${6 * usi}°$. Рух за годинниковою стрілкою — кут від'ємний: ${hr(-6 * usi)}.`,
  };
}

/** Найменший кут, більший за межу, або найбільший від'ємний — для значень 1, −1, 0. */
function krainiiKut(r: Vypadok): TrenZavdannia {
  const [f, v, kuty] = r.vybir<[Fn, number, number[]]>([
    ['sin', 1, [90]],
    ['sin', -1, [270]],
    ['sin', 0, [0, 180]],
    ['cos', 1, [0]],
    ['cos', -1, [180]],
    ['cos', 0, [90, 270]],
    ['tg', 0, [0, 180]],
    ['ctg', 0, [90, 270]],
  ]);
  const vidiemnyi = r.shans(0.35);
  const mezha = vidiemnyi ? 0 : r.vybir([360, 450, 540, 720, 810, 1080]);
  let kut = vidiemnyi ? -1 : mezha + 1;
  while (!kuty.includes(naKoli(kut))) kut += vidiemnyi ? -1 : 1;
  const tochky = kuty.map((k) => NA_OSI[k]).join(' і ');
  return {
    pytannia: `Знайди ${vidiemnyi ? "найбільший від'ємний кут," : `найменший кут, більший за ${hr(mezha)},`} для якого ${f} α = ${ch(v)}.`,
    vidpovid: ch(kut),
    odynytsi: '°',
    nevidome: '$\\alpha$',
    pidkazka: `${f} α — це ${KOORD[f]}. Знайди на колі точку, де це дорівнює ${ch(v)}, а потім іди від ${hr(mezha)} ${vidiemnyi ? 'за годинниковою стрілкою' : 'проти годинникової стрілки'} до неї.`,
    rozviazok: `${f} α = ${KOORD[f]} = ${ch(v)} у ${kuty.length > 1 ? 'точках' : 'точці'} ${tochky}: це кути ${kuty.map((k) => `${k}°`).join(', ')} і ті, що відрізняються на повні оберти. ${vidiemnyi ? "Найбільший від'ємний" : `Перший після ${hr(mezha)}`} — ${hr(kut)}.`,
  };
}

/** Квадрати значень з коренями: 4cos² 390° − tg²(−300°). */
function kvadraty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const chleny = Array.from({ length: 2 }, () => {
      const f = r.vybir(['sin', 'cos', 'tg'] as const);
      const kut = r.vybir([30, 45, 60, 120, 135, 150]) + 360 * r.vybir([-2, -1, 1, 2]);
      const v = znach(f, kut)!;
      const [n, d] = kvadratZ(v);
      return { f, kut, v, n, d, k: d * r.chyslo(1, 3) };
    });
    const [a, b] = chleny;
    if (a.f === b.f || chleny.every((x) => racionalne(x.v))) continue;
    const m = r.shans() ? -1 : 1;
    const zn = (x: typeof a) => (x.k * x.n) / x.d;
    const rez = zn(a) + m * zn(b);
    const zap = (x: typeof a) => `${x.k === 1 ? '' : x.k}${TEXF[x.f]}^2 ${x.kut < 0 ? `(${x.kut}°)` : `${x.kut}°`}`;
    const kvd = (x: typeof a) => (x.d === 1 ? String(x.n) : `\\frac{${x.n}}{${x.d}}`);
    const dob = (x: typeof a) => (x.k === 1 ? kvd(x) : `${x.k} \\cdot ${kvd(x)}`);
    return {
      pytannia: `Обчисли $${zap(a)} ${m < 0 ? '-' : '+'} ${zap(b)}$.`,
      vidpovid: ch(rez),
      pidkazka: 'Прибери повні оберти, підстав табличні значення й піднеси їх до квадрата. Мінус перед коренем після квадрата зникає.',
      rozviazok: `${chleny.map((x) => `$${texFn(x.f, `${x.kut}°`)} = ${texFn(x.f, `${naKoli(x.kut)}°`)} = ${texZ(x.v)}$, квадрат — $${kvd(x)}$`).join('; ')}. Отже, $${dob(a)} ${m < 0 ? '-' : '+'} ${dob(b)} = ${rez}$.`,
    };
  }
}

export default {
  rivni: ['поворот точки', 'значення функцій', 'колесо, годинник, вирази'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakaChvert, tojSamyiKut, tochkaNaOsi, kutZaMalyunkom, zKlitynok, oberty])(r);
    if (riven === 2) return r.vybir([tablychne, tablychne, tablychne, yakeNeIsnuie, vidnoshennia, suma, suma])(r);
    return r.vybir([koleso, koleso, hodynnyk, krainiiKut, kvadraty])(r);
  },
} satisfies Henerator;
