// Сума в добуток і добуток у суму (Істер, алгебра 10, § 15): півсума й піврізниця у віконці — з числами і з буквами, котрий добуток
// правильний, сума синусів проти синуса суми; точні значення сум і добутків, сума однією функцією, дроби; різнойменні функції, три
// доданки, добуток за косинусами суми й різниці, биття струн, найбільше значення добутку, множення додаванням, як у Тихо Браге.
import { ch, des, skilky, tdes, VIKNO, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { chysloZ, texFn, texPi, texRac, texZ, vidpovidT, znach, type Fn, type Tochne } from '../tochni.ts';

type SC = 'sin' | 'cos';
/** Сума чи різниця двох однойменних функцій. */
type Vyd = 'sin+' | 'sin-' | 'cos+' | 'cos-';
const VYDY: readonly Vyd[] = ['sin+', 'sin-', 'cos+', 'cos-'];
const RAD = Math.PI / 180;
const f = (n: Fn, g: number) => ({ sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (x: number) => 1 / Math.tan(x) })[n](g * RAD);
const gr = (n: number) => `${n}°`;
const kx = (k: number) => (k === 1 ? 'x' : `${k}x`);

const LIVA = (v: Vyd, a: string, b: string) => `${texFn(v.slice(0, 3) as SC, a)} ${v[3]} ${texFn(v.slice(0, 3) as SC, b)}`;
const PRAVA: Record<Vyd, (m: string, d: string) => string> = {
  'sin+': (m, d) => `2${texFn('sin', m)}${texFn('cos', d)}`,
  'sin-': (m, d) => `2${texFn('sin', d)}${texFn('cos', m)}`,
  'cos+': (m, d) => `2${texFn('cos', m)}${texFn('cos', d)}`,
  'cos-': (m, d) => `-2${texFn('sin', m)}${texFn('sin', d)}`,
};
const SLOVAMY: Record<Vyd, string> = {
  'sin+': 'Сума синусів — подвоєний добуток синуса півсуми й косинуса піврізниці',
  'sin-': 'Різниця синусів — подвоєний добуток синуса піврізниці й косинуса півсуми',
  'cos+': 'Сума косинусів — подвоєний добуток косинусів півсуми й піврізниці',
  'cos-': 'Різниця косинусів — подвоєний добуток синусів півсуми й піврізниці з мінусом',
};
/** «Півсума (80° + 20°) : 2 = 50°, піврізниця (80° − 20°) : 2 = 30°». */
const seredyna = (a: number, b: number) => `Півсума $(${a}° + ${b}°) : 2 = ${(a + b) / 2}°$, піврізниця $(${a}° - ${b}°) : 2 = ${(a - b) / 2}°$`;
/** Кут у віконці під синусом: 180° мінус цей кут дає те саме число. */
const kutU = (fn: SC, x: number) => (fn === 'sin' && x !== 90 ? [x, 180 - x] : [x]);

// ——— Рівень 1 ———

/** sin 80° + sin 20° = 2 sin □° cos 30°. */
function vikno(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const m = r.krim(20, 110, [90]);
  const d = r.chyslo(2, Math.min(60, m - 3));
  const [a, b] = [m + d, m - d];
  const shukaiemoM = r.shans();
  const [M, D] = shukaiemoM ? ['\\square°', gr(d)] : [gr(m), '\\square°'];
  const fnM: SC = v === 'sin+' || v === 'cos-' ? 'sin' : 'cos';
  const fnD: SC = v === 'sin-' || v === 'cos-' ? 'sin' : 'cos';
  return {
    pytannia: 'Яке число у віконці?',
    vyraz: `$${LIVA(v, gr(a), gr(b))} = ${PRAVA[v](M, D)}$`,
    vidpovid: shukaiemoM ? kutU(fnM, m) : kutU(fnD, d),
    odynytsi: '°',
    pidkazka: 'Праворуч мають стояти півсума і піврізниця кутів. Котра з них уже є?',
    rozviazok: `${seredyna(a, b)}. $${LIVA(v, gr(a), gr(b))} = ${PRAVA[v](gr(m), gr(d))}$.`,
  };
}

/** Добуток двох функцій: 2 sin a cos b, 2 cos a cos b, 2 sin a sin b — і сума, якій він дорівнює. */
type Dob = 'sc' | 'cc' | 'ss';
const DOBUTOK: Record<Dob, (a: string, b: string) => string> = {
  sc: (a, b) => `${texFn('sin', a)}${texFn('cos', b)}`,
  cc: (a, b) => `${texFn('cos', a)}${texFn('cos', b)}`,
  ss: (a, b) => `${texFn('sin', a)}${texFn('sin', b)}`,
};
/** Сума для подвоєного добутку: s — сума кутів, n — різниця. */
const SUMA: Record<Dob, (s: string, n: string) => string> = {
  sc: (s, n) => `${texFn('sin', s)} + ${texFn('sin', n)}`,
  cc: (s, n) => `${texFn('cos', n)} + ${texFn('cos', s)}`,
  ss: (s, n) => `${texFn('cos', n)} - ${texFn('cos', s)}`,
};
const PRO_DOBUTOK: Record<Dob, string> = {
  sc: 'Подвоєний добуток синуса й косинуса — синус суми плюс синус різниці кутів',
  cc: 'Подвоєний добуток косинусів — косинус різниці плюс косинус суми кутів',
  ss: 'Подвоєний добуток синусів — косинус різниці мінус косинус суми кутів',
};
/** 2 sin 50° cos 20° = sin 70° + sin □°. */
function viknoSumy(r: Vypadok): TrenZavdannia {
  const t = r.vybir(['sc', 'cc', 'ss'] as const);
  const a = r.krim(12, 85, [45]);
  const b = r.krim(3, a - 4, [45]);
  const shukaiemoSumu = r.shans();
  const [s, n] = shukaiemoSumu ? ['\\square°', gr(a - b)] : [gr(a + b), '\\square°'];
  return {
    pytannia: 'Яке число у віконці?',
    vyraz: `$2${DOBUTOK[t](gr(a), gr(b))} = ${SUMA[t](s, n)}$`,
    vidpovid: kutU(t === 'sc' ? 'sin' : 'cos', shukaiemoSumu ? a + b : a - b),
    odynytsi: '°',
    pidkazka: 'Праворуч стоять функції суми й різниці тих самих кутів. Котрої бракує?',
    rozviazok: `$${a}° + ${b}° = ${a + b}°$, $${a}° - ${b}° = ${a - b}°$. ${PRO_DOBUTOK[t]}: $2${DOBUTOK[t](gr(a), gr(b))} = ${SUMA[t](gr(a + b), gr(a - b))}$.`,
  };
}

/** sin 7x + sin 3x = 2 sin 5x cos □x; або навпаки 2 sin 5x cos 2x = sin 7x + sin □x. */
function viknoBukvy(r: Vypadok): TrenZavdannia {
  const z = r.vybir(['x', 'x', '\\alpha', 't']);
  const kz = (k: number | string) => (typeof k === 'number' ? `${k}${z}` : `${k} ${z}`);
  const m = r.chyslo(4, 12);
  const d = r.chyslo(2, m - 2);
  const pershe = r.shans(); // яке з двох чисел у віконці
  if (r.shans(0.35)) {
    const t = r.vybir(['sc', 'cc', 'ss'] as const);
    const vyr = `2${DOBUTOK[t](kz(m), kz(d))}`;
    return {
      pytannia: 'Яке число у віконці?',
      vyraz: `$${vyr} = ${SUMA[t](kz(pershe ? '\\square' : m + d), kz(pershe ? m - d : '\\square'))}$`,
      vidpovid: pershe ? m + d : m - d,
      nevidome: VIKNO,
      pidkazka: 'Праворуч стоять функції суми й різниці тих самих кутів. Котрої бракує?',
      rozviazok: `Сума кутів $${kz(m + d)}$, різниця $${kz(m - d)}$. $${vyr} = ${SUMA[t](kz(m + d), kz(m - d))}$.`,
    };
  }
  const v = r.vybir(VYDY);
  const vyr = LIVA(v, kz(m + d), kz(m - d));
  return {
    pytannia: 'Яке число у віконці?',
    vyraz: `$${vyr} = ${PRAVA[v](kz(pershe ? '\\square' : m), kz(pershe ? d : '\\square'))}$`,
    vidpovid: pershe ? m : d,
    nevidome: VIKNO,
    pidkazka: 'Праворуч мають стояти півсума і піврізниця кутів. Котра з них уже є?',
    rozviazok: `Півсума $${kz(m)}$, піврізниця $${kz(d)}$. $${vyr} = ${PRAVA[v](kz(m), kz(d))}$.`,
  };
}

/** Котрий добуток дорівнює cos 70° − cos 10°: пастки — без ділення на 2, чужа формула, загублений мінус. */
function kotryiDobutok(r: Vypadok): TrenZavdannia {
  const v = r.vybir([...VYDY, 'cos-'] as const);
  const bukvy = r.shans(0.4);
  for (;;) {
    const m = bukvy ? r.chyslo(3, 8) : r.krim(20, 80, [45]);
    const d = bukvy ? r.chyslo(1, m - 2) : r.krim(5, m - 5, [m, 45]);
    const z = (n: number) => (bukvy ? kx(n) : gr(n));
    const [M, D, S, N] = [m, d, 2 * m, 2 * d].map(z);
    const khybni: Record<Vyd, string[]> = {
      'sin+': [PRAVA['sin-'](M, D), PRAVA['sin+'](S, N), PRAVA['cos+'](M, D)],
      'sin-': [PRAVA['sin+'](M, D), PRAVA['sin-'](S, N), PRAVA['cos-'](M, D)],
      'cos+': [PRAVA['sin+'](M, D), PRAVA['cos+'](S, N), PRAVA['cos-'](M, D)],
      'cos-': [PRAVA['cos-'](M, D).slice(1), PRAVA['cos+'](M, D), PRAVA['cos-'](S, N)],
    };
    // Усі чотири записи мають бути різними числами.
    const [mm, dd] = bukvy ? [m * 7, d * 7] : [m, d];
    const chysla = [
      2 * f('sin', mm) * f('cos', dd),
      2 * f('sin', dd) * f('cos', mm),
      2 * f('cos', mm) * f('cos', dd),
      2 * f('sin', mm) * f('sin', dd),
      -2 * f('sin', mm) * f('sin', dd),
      2 * f('sin', 2 * mm) * f('cos', 2 * dd),
      2 * f('sin', 2 * dd) * f('cos', 2 * mm),
      2 * f('cos', 2 * mm) * f('cos', 2 * dd),
      -2 * f('sin', 2 * mm) * f('sin', 2 * dd),
    ];
    if (chysla.some((x, i) => chysla.slice(i + 1).some((y) => Math.abs(x - y) < 1e-3))) continue;
    const vyr = LIVA(v, z(m + d), z(m - d));
    return {
      pytannia: `Котрий добуток дорівнює $${vyr}$?`,
      vidpovid: `$${PRAVA[v](M, D)}$`,
      varianty: r.peremishaty([PRAVA[v](M, D), ...khybni[v]].map((x) => `$${x}$`)),
      pidkazka: 'Спершу знайди півсуму й піврізницю кутів. Потім згадай, які функції стоять у добутку і чи є мінус.',
      rozviazok: `Півсума $${M}$, піврізниця $${D}$. ${SLOVAMY[v]}: $${vyr} = ${PRAVA[v](M, D)}$.`,
    };
  }
}

/** sin 40° + sin 30° і sin 70°: сума функцій — не функція суми. */
function neSynusSumy(r: Vypadok): TrenZavdannia {
  const v = r.vybir(['sin+', 'sin+', 'cos+', 'sin-', 'cos-'] as const);
  const b = r.chyslo(5, 60);
  const a = r.chyslo(b + 4, Math.min(88, 170 - b));
  const parni = (a + b) % 2 === 0 && (a + b) / 2 !== 45;
  const rivne = parni && r.shans(0.45); // праворуч — справжня формула
  const fn = v.slice(0, 3) as SC;
  const kutS = v[3] === '+' ? a + b : a - b;
  const l = LIVA(v, gr(a), gr(b));
  const p = rivne ? PRAVA[v](gr((a + b) / 2), gr((a - b) / 2)) : texFn(fn, gr(kutS));
  // Сума гострих кутів: синус суми й косинус суми менші; різниця: навпаки.
  const bilshe = v[3] === '+';
  const navpaky = r.shans(0.4);
  const znak = rivne ? '=' : bilshe === navpaky ? '<' : '>';
  const [zliva, sprava] = navpaky ? [p, l] : [l, p];
  const priklad: Record<Vyd, string> = {
    'sin+': `$${texFn('sin', gr(a + b))}$ — це $${DOBUTOK.sc(gr(a), gr(b))} + ${DOBUTOK.sc(gr(b), gr(a))}$: кожен синус помножено на число, менше за 1`,
    'cos+': `$${texFn('cos', gr(a + b))}$ — це $${DOBUTOK.cc(gr(a), gr(b))} - ${DOBUTOK.ss(gr(a), gr(b))}$: уже перший добуток менший за $${texFn('cos', gr(a))}$`,
    'sin-': `Різниця синусів дорівнює $2${DOBUTOK.sc('d', 'm')}$, а $\\sin 2d = 2${DOBUTOK.sc('d', 'd')}$, де $m$ — півсума, $d$ — піврізниця. Півсума більша, тож її косинус менший`,
    'cos-': `Більший гострий кут має менший косинус, тож $${l} < 0$, а $${texFn('cos', gr(a - b))} > 0$`,
  };
  return {
    pytannia: 'Який знак поставити?',
    vyraz: `$${zliva}$ □ $${sprava}$`,
    vidpovid: znak,
    varianty: ['<', '>', '='],
    pidkazka: rivne
      ? 'Чи не схожий добуток на формулу? Перевір півсуму і піврізницю.'
      : v === 'cos-'
        ? 'Котрий із двох косинусів більший? Який знак у різниці?'
        : 'Функцію не можна «винести за дужки». Прикинь обидва боки на кутах 30° і 60°.',
    rozviazok: rivne ? `Це формула: ${SLOVAMY[v].charAt(0).toLowerCase()}${SLOVAMY[v].slice(1)}. $${zliva} = ${sprava}$.` : `${priklad[v]}. Тож $${zliva} ${znak} ${sprava}$.`,
  };
}

// ——— Рівень 2 ———

/** Півсума й піврізниця — табличні кути, а самі кути ні: 75° і 15°, 105° і 15°, 165° і 75°… */
const PARY: readonly [number, number][] = [[45, 30], [60, 45], [120, 45], [135, 30], [135, 60], [150, 45]];
const KORENI: readonly Tochne[] = [{ z: 1, n: 2, d: 2 }, { z: -1, n: 2, d: 2 }];
/** 2·v₁·v₂ для табличних значень, одне з яких ±√2/2: виходить ±√2/2 або ±√6/2. */
const texPodv = (x: number) => {
  const k = Math.abs(Math.abs(x) - chysloZ(KORENI[0])) < 1e-9 ? '\\sqrt{2}' : '\\sqrt{6}';
  return `${x < 0 ? '-' : ''}\\frac{${k}}{2}`;
};
const vDuzhkakh = (v: Tochne) => (v.z < 0 ? `\\left(${texZ(v)}\\right)` : texZ(v));
/** sin 75° + sin 15° = √6/2. */
function tochnaSuma(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, d] = r.vybir(PARY);
  const pi = r.shans(0.3);
  const k = (g: number) => (pi ? texPi(g) : gr(g));
  const vyr = LIVA(v, k(m + d), k(m - d));
  const [f1, f2] = (v === 'sin+' ? ['sin', 'cos'] : v === 'sin-' ? ['cos', 'sin'] : v === 'cos+' ? ['cos', 'cos'] : ['sin', 'sin']) as [SC, SC];
  const [v1, v2] = [znach(f1, m)!, znach(f2, d)!]; // значення для півсуми і для піврізниці
  const [p, q] = v === 'sin-' ? [v2, v1] : [v1, v2];
  const x = (v === 'cos-' ? -2 : 2) * chysloZ(v1) * chysloZ(v2);
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `$${vyr} =$`,
    vidpovid: `$${texPodv(x)}$`,
    varianty: r.peremishaty([1, -1].flatMap((z) => [Math.SQRT1_2, Math.sqrt(1.5)].map((c) => `$${texPodv(z * c)}$`))),
    pidkazka: 'Самих кутів у таблиці немає. А півсума і піврізниця?',
    rozviazok: `Півсума $${k(m)}$, піврізниця $${k(d)}$. $${vyr} = ${PRAVA[v](k(m), k(d))} = ${v === 'cos-' ? '-' : ''}2 \\cdot ${vDuzhkakh(p)} \\cdot ${vDuzhkakh(q)} = ${texPodv(x)}$.`,
  };
}

/** Значення добутку, коли обидва доданки суми раціональні: cos 75° cos 15° = 1/4, sin 165° cos 15° = 1/4. */
const DOBUTKY = (['sc', 'cc', 'ss'] as const).flatMap((t) => {
  const res: { t: Dob; a: number; b: number; x: Tochne; y: Tochne }[] = [];
  for (let a = 15; a < 200; a += 15)
    for (let b = 15; b < 200; b += 15) {
      if (a > 100 && b > 100) continue; // на екрані 320 px такий вираз не вміщається
      if (a % 30 === 0 || a % 45 === 0 || b % 30 === 0 || b % 45 === 0 || (t !== 'sc' && a < b)) continue;
      const g: SC = t === 'sc' ? 'sin' : 'cos';
      const [x, y] = t === 'sc' ? [znach(g, a + b)!, znach(g, a - b)!] : [znach(g, a - b)!, znach(g, a + b)!];
      const v = chysloZ(x) + (t === 'ss' ? -1 : 1) * chysloZ(y);
      if (x.n === 1 && y.n === 1 && v && a !== b) res.push({ t, a, b, x, y });
    }
  return res;
});
/** 12 cos 75° cos 15° = 3. */
function dobutokTochno(r: Vypadok): TrenZavdannia {
  const { t, a, b, x, y } = r.vybir(DOBUTKY);
  const k = r.vybir([2, 4, 4, 6, 8, 10, 12, 16, 20, 24]);
  const v4 = Math.round(4 * (chysloZ(x) + (t === 'ss' ? -1 : 1) * chysloZ(y))); // удвічі більший за шукане число, у чвертях
  const rez = k * v4; // k · добуток = rez / 8
  const vyr = `${k}${DOBUTOK[t](gr(a), gr(b))}`;
  const suma = SUMA[t](gr(a + b), gr(a - b));
  const [p, q] = t === 'sc' ? [x, y] : [x, y];
  const druhe = chysloZ(q) < 0 ? `(${texRac(q)})` : texRac(q);
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `$${vyr} =$`,
    vidpovid: des((rez * 100) / 8, 2),
    pidkazka: `Відокрем двійку: подвоєний добуток — це ${t === 'ss' ? 'різниця' : 'сума'} двох функцій. Їхні кути вже табличні.`,
    rozviazok: `${PRO_DOBUTOK[t]}: $2${DOBUTOK[t](gr(a), gr(b))} = ${suma} = ${texRac(p)} ${t === 'ss' ? '-' : '+'} ${druhe} = ${tdes(v4 * 25, 2)}$. $${
      k === 2 ? vyr : `${vyr} = ${k / 2} \\cdot ${v4 < 0 ? `(${tdes(v4 * 25, 2)})` : tdes(v4 * 25, 2)}`
    } = ${tdes((rez * 100) / 8, 2)}$.`,
  };
}

/** Сума двох функцій, яка дорівнює одній: подвоєний синус 30° чи косинус 60° — це 1. */
interface Odna {
  v: Vyd;
  m: number;
  d: number;
  /** Перший множник, що разом із двійкою дає 1, — від півсуми чи від піврізниці. */
  odynytsia: 'm' | 'd';
  /** Менший кут першим: cos 22° − cos 38°. */
  navpaky: boolean;
}
function odna(r: Vypadok, lyshe?: SC): Odna & { fn: SC; kut: number } {
  const v = r.vybir(VYDY.filter((x) => !lyshe || x.startsWith(lyshe)));
  const odynytsia = r.vybir(['m', 'd'] as const);
  // Котра функція стоїть при півсумі (піврізниці): синусу потрібно 30°, косинусу — 60°.
  const fnM: SC = v === 'sin+' || v === 'cos-' ? 'sin' : 'cos';
  const fnD: SC = v === 'sin-' || v === 'cos-' ? 'sin' : 'cos';
  if (odynytsia === 'm') {
    const m = fnM === 'sin' ? r.vybir([30, 30, 150]) : 60;
    const d = r.krim(3, m === 60 ? 55 : 27, [30, 45]);
    return { v, m, d, odynytsia, navpaky: v === 'cos-', fn: fnD, kut: d };
  }
  const d = fnD === 'sin' ? 30 : 60;
  const m = r.krim(d + 3, 87, [45, 60]);
  return { v, m, d, odynytsia, navpaky: v === 'cos-', fn: fnM, kut: m };
}
/** Запис суми з Odna: для різниці косинусів перший — менший кут, щоб вийшло без мінуса. */
const zapysOdnoi = ({ v, m, d, navpaky }: Odna) => (navpaky ? LIVA(v, gr(m - d), gr(m + d)) : LIVA(v, gr(m + d), gr(m - d)));
/** «= 2 sin 30° cos 20° = cos 20°, бо 2 sin 30° = 1». */
function krokOdnoi(o: Odna & { fn: SC; kut: number }) {
  const dob = o.navpaky ? PRAVA['cos-'](gr(o.m), gr(o.d)).slice(1) : PRAVA[o.v](gr(o.m), gr(o.d));
  const pr = o.odynytsia === 'm' ? o.m : o.d;
  const fnOd: SC = pr === 60 ? 'cos' : 'sin';
  return { dob, chomu: `$2${texFn(fnOd, gr(pr))} = 1$` };
}
/** sin 50° + sin 10° = cos □°. */
function vOdnu(r: Vypadok): TrenZavdannia {
  const o = odna(r);
  const vyr = zapysOdnoi(o);
  const { dob, chomu } = krokOdnoi(o);
  return {
    pytannia: 'Запиши однією функцією. Яке число у віконці?',
    vyraz: `$${vyr} = ${texFn(o.fn, '\\square°')}$`,
    vidpovid: kutU(o.fn, o.kut),
    odynytsi: '°',
    pidkazka: 'Перетвори на добуток. Один із множників табличний і разом із двійкою дає 1.',
    rozviazok: `${seredyna(o.m + o.d, o.m - o.d)}. $${vyr} = ${dob} = ${texFn(o.fn, gr(o.kut))}$, бо ${chomu}.`,
  };
}

/** Дроби: (sin a + sin b)/(cos a + cos b) = tg m і ще три такі, а також перевернуті. */
type Drib = { ch: Vyd | 'cosN'; zn: Vyd; fn: 'm' | 'd' };
const DROBY: readonly Drib[] = [
  { ch: 'sin+', zn: 'cos+', fn: 'm' },
  { ch: 'sin-', zn: 'cos+', fn: 'd' },
  { ch: 'cosN', zn: 'sin+', fn: 'd' },
  { ch: 'cosN', zn: 'sin-', fn: 'm' },
];
/** cosN — різниця косинусів, у якій перший кут менший. */
const chastyna = (v: Vyd | 'cosN', a: string, b: string) => (v === 'cosN' ? LIVA('cos-', b, a) : LIVA(v, a, b));
const dobutokCh = (v: Vyd | 'cosN', m: string, d: string) => (v === 'cosN' ? PRAVA['cos-'](m, d).slice(1) : PRAVA[v](m, d));
function drobom(r: Vypadok): TrenZavdannia {
  const d = r.vybir(DROBY);
  const perevernuto = r.shans(0.3);
  const fn: Fn = perevernuto ? 'ctg' : 'tg';
  const fr = (a: string, b: string) => (perevernuto ? `\\frac{${b}}{${a}}` : `\\frac{${a}}{${b}}`);
  const skoro = (m: string, dd: string) => (d.fn === 'm' ? (d.ch === 'cosN' ? `2${texFn('sin', dd)}` : `2${texFn('cos', dd)}`) : d.ch === 'cosN' ? `2${texFn('sin', m)}` : `2${texFn('cos', m)}`);
  if (r.shans(0.5)) {
    // Числа: одна з половин — 30°, 45° або 60°.
    const tab = r.vybir([30, 45, 60]);
    const insha = d.fn === 'm' ? r.krim(4, tab - 4, [30, 45, 15]) : r.krim(tab + 4, 86, [45, 60, 75]);
    const [m, p] = d.fn === 'm' ? [tab, insha] : [insha, tab];
    const [a, b] = [gr(m + p), gr(m - p)];
    const v = znach(fn, tab)!;
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `$${fr(chastyna(d.ch, a, b), chastyna(d.zn, a, b))} =$`,
      ...vidpovidT(r, fn, tab),
      pidkazka: 'Чисельник і знаменник перетвори на добутки. Що скоротиться?',
      rozviazok: `Півсума $${m}°$, піврізниця $${p}°$. $${fr(dobutokCh(d.ch, gr(m), gr(p)), dobutokCh(d.zn, gr(m), gr(p)))}$. Скорочуємо $${skoro(gr(m), gr(p))}$, лишається $${texFn(fn, gr(tab))} = ${texZ(v)}$.`,
    };
  }
  const m = r.chyslo(3, 9);
  const p = r.krim(1, m - 1, [m / 2]);
  const [a, b] = [kx(m + p), kx(m - p)];
  const [mx, px] = [kx(m), kx(p)];
  const [vid, insha] = d.fn === 'm' ? [mx, px] : [px, mx];
  const druha: Fn = fn === 'tg' ? 'ctg' : 'tg';
  const varianty = [texFn(fn, vid), texFn(druha, vid), texFn(fn, insha), texFn(fn, kx(2 * (d.fn === 'm' ? m : p)))];
  if (new Set(varianty).size < 4) return drobom(r);
  return {
    pytannia: `Спрости вираз $${fr(chastyna(d.ch, a, b), chastyna(d.zn, a, b)).replace('\\frac', '\\dfrac')}$.`,
    vidpovid: `$${varianty[0]}$`,
    varianty: r.peremishaty(varianty.map((x) => `$${x}$`)),
    pidkazka: 'Чисельник і знаменник перетвори на добутки. Що скоротиться?',
    rozviazok: `Півсума $${mx}$, піврізниця $${px}$. $${fr(dobutokCh(d.ch, mx, px), dobutokCh(d.zn, mx, px))}$. Скорочуємо $${skoro(mx, px)}$, лишається $${varianty[0]}$.`,
  };
}

// ——— Рівень 3 ———

/** sin 10° + cos 40° = cos □°: спершу однакові назви. */
function riznomenni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const fn = r.vybir(['sin', 'cos'] as const);
    const o = odna(r, fn);
    const insha: SC = fn === 'sin' ? 'cos' : 'sin';
    const kuty = o.navpaky ? [o.m - o.d, o.m + o.d] : [o.m + o.d, o.m - o.d];
    const zmin = r.chyslo(0, 1); // котру з двох функцій заховано під іншою назвою
    const q = kuty[zmin];
    if (q >= 87 || q < 3) continue;
    const zapys = kuty.map((k, i) => texFn(i === zmin ? insha : fn, gr(i === zmin ? 90 - k : k)));
    const { dob, chomu } = krokOdnoi(o);
    const znak = o.v[3];
    return {
      pytannia: 'Запиши однією функцією. Яке число у віконці?',
      vyraz: `$${zapys[0]} ${znak} ${zapys[1]} = ${texFn(o.fn, '\\square°')}$`,
      vidpovid: kutU(o.fn, o.kut),
      odynytsi: '°',
      pidkazka: 'Функції різні. Спершу зведи одну з них до назви другої: кути мають разом давати 90°.',
      rozviazok: `$${zapys[zmin]} = ${texFn(fn, gr(q))}$. $${zapysOdnoi(o)} = ${dob} = ${texFn(o.fn, gr(o.kut))}$, бо ${chomu}.`,
    };
  }
}

/** (sin x + sin 3x + sin 5x)/(cos x + cos 3x + cos 5x) = tg 3x. */
function tryDodanky(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(3, 9);
  const d = r.chyslo(1, m - 1);
  const [a, b, c] = [m - d, m, m + d].map(kx);
  const tryF = (fn: SC) => `${texFn(fn, a)} + ${texFn(fn, b)} + ${texFn(fn, c)}`;
  const duzhka = `(2${texFn('cos', kx(d))} + 1)`;
  return {
    pytannia: `Спрости: $\\dfrac{${tryF('sin')}}{${tryF('cos')}} = \\tg\\square x$. Яке число у віконці?`,
    vidpovid: m,
    nevidome: VIKNO,
    pidkazka: 'Склади крайні доданки: і в чисельнику, і в знаменнику. Тоді винеси спільний множник за дужки.',
    rozviazok: `$${texFn('sin', c)} + ${texFn('sin', a)} = 2${texFn('sin', b)}${texFn('cos', kx(d))}$, тож чисельник дорівнює $${texFn('sin', b)} \\cdot ${duzhka}$. Так само знаменник дорівнює $${texFn('cos', b)} \\cdot ${duzhka}$. Дужки скорочуються, лишається $${texFn('tg', b)}$.`,
  };
}

/** cos(α − β) = 0,7, cos(α + β) = −0,1 → cos α cos β = 0,3. */
function zaSumoiu(r: Vypadok): TrenZavdannia {
  const t = r.vybir(['sc', 'cc', 'ss'] as const);
  const [p, q] = r.rizni(2, -9, 9); // функції суми і різниці, у десятих
  if (!p || !q) return zaSumoiu(r);
  const fn: SC = t === 'sc' ? 'sin' : 'cos';
  const rez = t === 'ss' ? q - p : p + q; // подвоєний добуток, у десятих
  if (!rez) return zaSumoiu(r);
  const dob = DOBUTOK[t]('\\alpha', '\\beta');
  const duzhky = (n: number) => (n < 0 ? `(${tdes(n, 1)})` : tdes(n, 1));
  const [x, y] = t === 'sc' ? [p, q] : [q, p];
  return {
    pytannia: `$${texFn(fn, '(\\alpha + \\beta)')} = ${tdes(p, 1)}$, $${texFn(fn, '(\\alpha - \\beta)')} = ${tdes(q, 1)}$. Знайди $${dob}$.`,
    vidpovid: des(rez * 5, 2),
    nevidome: '',
    pidkazka: 'Перетвори добуток на суму: там якраз функції суми й різниці кутів.',
    rozviazok: `$${dob} = \\frac{${SUMA[t]('(\\alpha + \\beta)', '(\\alpha - \\beta)')}}{2}$, тобто $(${tdes(x, 1)} ${t === 'ss' ? '-' : '+'} ${duzhky(y)}) : 2 = ${tdes(rez * 5, 2)}$.`,
  };
}

/** Биття двох струн: скільки разів за секунду гучнішає звук, котра частота в струни, яку ноту чути. */
function byttia(r: Vypadok): TrenZavdannia {
  const nota = r.vybir([196, 220, 247, 262, 294, 330, 349, 392, 440]);
  const kol = (n: number) => skilky(n, 'коливання', 'коливання', 'коливань');
  const vyd = r.vybir(['skilky', 'chastota', 'chastota', 'nota', 'formula'] as const);
  if (vyd === 'formula') {
    const n = r.chyslo(1, 6);
    const [a, b] = [2 * (nota + n), 2 * nota];
    return {
      pytannia: `Дві струни роблять ${ch(nota)} і ${kol(nota + n)} за секунду. Склади їхні звуки. Яке число у віконці?`,
      vyraz: `$\\sin ${a}\\pi t + \\sin ${b}\\pi t = 2\\sin ${nota * 2 + n}\\pi t\\cos\\square\\pi t$`,
      vidpovid: n,
      nevidome: VIKNO,
      pidkazka: 'Під синусом стоїть півсума. А що має стояти під косинусом?',
      rozviazok: `Піврізниця: $(${a} - ${b}) : 2 = ${n}$. Модуль $\\cos ${n === 1 ? '' : n}\\pi t$ доходить до 1 ${skilky(n, 'раз', 'рази', 'разів')} за секунду, стільки ж разів гучнішає звук.`,
    };
  }
  if (vyd === 'nota') {
    const n = 2 * r.chyslo(1, 4);
    return {
      pytannia: `Струни роблять ${ch(nota)} і ${kol(nota + n)} за секунду. Разом вони звучать як одна нота, що то гучнішає, то стихає. Скільки коливань за секунду в цієї ноти?`,
      vidpovid: nota + n / 2,
      pidkazka: 'Сума синусів — це синус півсуми, помножений на повільний косинус.',
      rozviazok: `Нота — це множник із півсумою: $(${nota} + ${nota + n}) : 2 = ${nota + n / 2}$. Косинус піврізниці міняє лише гучність.`,
    };
  }
  const n = r.chyslo(2, 7);
  if (vyd === 'skilky') {
    return {
      pytannia: `Дві струни роблять ${ch(nota)} і ${kol(nota + n)} за секунду. Скільки разів за секунду їхній спільний звук гучнішає і стихає?`,
      vidpovid: n,
      pidkazka: 'Гучність задає косинус піврізниці. За свій період його модуль доходить до 1 двічі.',
      rozviazok: `Биттів за секунду стільки, на скільки різняться частоти: $${nota + n} - ${nota} = ${n}$.`,
    };
  }
  const nyzhche = r.shans();
  const vid = nyzhche ? nota - n : nota + n;
  return {
    pytannia: `Камертон робить ${kol(nota)} за секунду. Струна звучить трохи ${nyzhche ? 'нижче, тобто коливається повільніше' : 'вище, тобто коливається швидше'}. Коли вони звучать разом, за секунду чути ${skilky(n, 'биття', 'биття', 'биттів')}. Скільки коливань за секунду робить струна?`,
    vidpovid: vid,
    pidkazka: 'Биттів за секунду стільки, на скільки різняться частоти.',
    rozviazok: `Частоти різняться на ${n}, у струни вона ${nyzhche ? 'менша' : 'більша'}: $${nota} ${nyzhche ? '-' : '+'} ${n} = ${vid}$.`,
  };
}

/** Найбільше (найменше) значення y = 8 cos x cos(x + π/3): добуток у суму, а косинус не більший за 1. */
function naibilshe(r: Vypadok): TrenZavdannia {
  const t = r.vybir(['cc', 'ss', 'sc'] as const);
  // Для sin x cos(x + φ) стала — мінус синус φ, для решти — косинус φ: беремо кути, де вона раціональна.
  const fi = t === 'sc' ? r.vybir([30, 150]) : r.vybir([60, 60, 120]);
  const k = r.vybir([4, 8, 12, 16, 20]);
  const naib = r.shans(0.6);
  const zsuv = `\\left(x + ${texPi(fi)}\\right)`;
  const vyr = `${k}${DOBUTOK[t]('x', zsuv)}`;
  const stala: Tochne = t === 'sc' ? { z: -1, n: 1, d: 2 } : znach('cos', fi)!;
  const zminna = `\\left(2x + ${texPi(fi)}\\right)`;
  const pol = k / 2;
  const s2 = (pol * stala.z) / 2; // стала, помножена на k/2
  const rez = s2 + (naib ? pol : -pol);
  // Перетворений вираз: cc — cos φ + cos(2x + φ), ss — cos φ − cos(2x + φ), sc — sin(2x + φ) − sin φ.
  const suma = t === 'sc' ? `${pol}\\left(\\sin${zminna} - ${texFn('sin', texPi(fi))}\\right)` : `${pol}\\left(${texFn('cos', texPi(fi))} ${t === 'cc' ? '+' : '-'} \\cos${zminna}\\right)`;
  const fnz = t === 'sc' ? '\\sin' : '\\cos';
  const krai = (t === 'ss') === naib ? '-1' : '1';
  return {
    pytannia: `Знайди ${naib ? 'найбільше' : 'найменше'} значення функції $y = ${vyr}$.`,
    vidpovid: rez,
    nevidome: '',
    pidkazka: 'Перетвори добуток на суму. Одна з функцій стане числом, друга міняється від −1 до 1.',
    rozviazok: `$y = ${suma}$. ${naib ? 'Найбільше' : 'Найменше'} значення буде, коли $${fnz}${zminna} = ${krai}$: $y = ${
      t === 'sc' ? `${pol} \\cdot (${krai} - 0{,}5)` : `${pol} \\cdot (${stala.z < 0 ? '-' : ''}0{,}5 ${(t === 'ss') !== (krai === '-1') ? '-' : '+'} 1)`
    } = ${rez}$.`,
  };
}

/** Множення додаванням, як до логарифмів: 0,309 · 0,788 через косинуси 110° і 34°. */
function yakBrahe(r: Vypadok): TrenZavdannia {
  const tys = (g: number) => Math.round(1000 * f('cos', g));
  for (;;) {
    const a = r.chyslo(40, 84);
    const b = r.chyslo(12, a - 6);
    if ((a + b) % 10 === 0 || a + b === 90) continue;
    const [x, y, s, n] = [a, b, a + b, a - b].map(tys);
    const rez = (s + n) * 5; // у десятитисячних
    if (rez % 10 === 0) continue; // щоб відповідь мала рівно чотири знаки
    const blyzko = (vvid: string) => {
      const m = vvid.replace(/\s/g, '').match(/^0[.,](\d{3,5})$/);
      return !!m && Math.abs(Number(`0.${m[1]}`) * 10000 - rez) <= 5.01;
    };
    return {
      pytannia: `До логарифмів астрономи множили додаванням. З таблиці: $${tdes(x, 3)} \\approx \\cos ${a}°$, $${tdes(y, 3)} \\approx \\cos ${b}°$, $\\cos ${a - b}° \\approx ${tdes(n, 3)}$, $\\cos ${a + b}° \\approx ${tdes(s, 3)}$. Знайди $${tdes(x, 3)} \\cdot ${tdes(y, 3)}$ без множення.`,
      vidpovid: des(rez, 4),
      perevirka: blyzko,
      nevidome: '',
      pidkazka: 'Добуток косинусів — півсума двох інших косинусів із таблиці.',
      rozviazok: `$\\cos ${a}°\\cos ${b}° = \\frac{\\cos ${a - b}° + \\cos ${a + b}°}{2}$, тобто $(${tdes(n, 3)} ${s < 0 ? '-' : '+'} ${tdes(Math.abs(s), 3)}) : 2 = ${tdes(rez, 4)}$.`,
    };
  }
}

export default {
  rivni: ['півсума і піврізниця у формулах', 'точні значення, одна функція, дроби', 'різні функції, биття струн, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([vikno, vikno, viknoSumy, viknoBukvy, viknoBukvy, kotryiDobutok, kotryiDobutok, neSynusSumy])(r);
    if (riven === 2) return r.vybir([tochnaSuma, tochnaSuma, dobutokTochno, dobutokTochno, vOdnu, vOdnu, drobom, drobom])(r);
    return r.vybir([riznomenni, riznomenni, tryDodanky, zaSumoiu, byttia, byttia, naibilshe, yakBrahe])(r);
  },
} satisfies Henerator;
