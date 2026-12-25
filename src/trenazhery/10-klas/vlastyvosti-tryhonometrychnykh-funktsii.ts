// Властивості тригонометричних функцій (Істер, алгебра 10, § 9): знаки по чвертях (градуси й числа), чверть за знаками, межі
// −1 ≤ sin α, cos α ≤ 1, парність косинуса й непарність решти, повторення через 360° і через 180° для tg і ctg, значення для
// від'ємних кутів, найбільше й найменше значення виразу, порівняння за знаками, коли tg і ctg не існують.
import { ch, des, mnozh, tdes, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { chvert, FUNKTSII, knopkaZ, knopkyZ, naKoli, racionalne, RYMSKI, TEXF, texFn, texPi, texZ, vidpovidZ, znach, type Fn } from '../tochni.ts';

const PLIUS = 'плюс';
const MINUS = 'мінус';
const RAD = Math.PI / 180;
const chyslo = (f: Fn, rad: number) => (f === 'sin' ? Math.sin(rad) : f === 'cos' ? Math.cos(rad) : f === 'tg' ? Math.tan(rad) : 1 / Math.tan(rad));
/** Знак функції у чверті c: sin — знак y, cos — знак x, tg і ctg — знак їх частки. */
function znakU(f: Fn, c: number): 1 | -1 {
  const y = c <= 2 ? 1 : -1;
  const x = c === 1 || c === 4 ? 1 : -1;
  return f === 'sin' ? y : f === 'cos' ? x : ((x * y) as 1 | -1);
}
const DE_PLIUS: Record<Fn, string> = { sin: 'у I і II чвертях (точка вище осі x)', cos: 'у I і IV чвертях (точка праворуч від осі y)', tg: 'у I і III чвертях (координати одного знака)', ctg: 'у I і III чвертях (координати одного знака)' };
const slovo = (z: number) => (z > 0 ? PLIUS : MINUS);
/** Випадковий кут, що не лежить на осі й не ближче 3° до неї. */
function kutNeNaOsi(r: Vypadok, vid: number, do_: number) {
  for (;;) {
    const k = r.chyslo(vid, do_);
    const vidOsi = naKoli(k) % 90;
    if (vidOsi >= 3 && vidOsi <= 87) return k;
  }
}
/** «−100° + 360° = 260° — III чверть» */
function deTochka(kut: number) {
  const k = naKoli(kut);
  const n = (k - kut) / 360;
  const zv = !n ? '' : `${ch(kut)}° ${n > 0 ? '+' : '−'} ${Math.abs(n) === 1 ? '' : `${Math.abs(n)} · `}360° = `;
  return `${zv}${k}° — ${RYMSKI[chvert(kut)]} чверть`;
}

// ——— Рівень 1 ———

function znakFunktsii(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const kut = r.shans(0.6) ? kutNeNaOsi(r, 91, 359) : r.shans() ? kutNeNaOsi(r, -359, -1) : kutNeNaOsi(r, 361, 719);
  const z = znakU(f, chvert(kut));
  return {
    pytannia: 'Який знак має це значення?',
    vyraz: `$${texFn(f, `${kut}°`)}$`,
    vidpovid: slovo(z),
    varianty: [PLIUS, MINUS],
    pidkazka: `Знайди чверть. ${f} додатний ${DE_PLIUS[f]}.`,
    rozviazok: `${deTochka(kut)}, там ${f} ${z > 0 ? 'додатний' : "від'ємний"}: він додатний ${DE_PLIUS[f]}.`,
  };
}

function chvertZaZnakamy(r: Vypadok): TrenZavdannia {
  const [a, b] = r.vybir<[Fn, Fn]>([['sin', 'cos'], ['sin', 'tg'], ['cos', 'tg'], ['sin', 'ctg'], ['cos', 'ctg']]);
  const c = r.chyslo(1, 4);
  const um = (f: Fn) => `$${TEXF[f]}\\alpha ${znakU(f, c) > 0 ? '>' : '<'} 0$`;
  const de = (f: Fn) => [1, 2, 3, 4].filter((x) => znakU(f, x) === znakU(f, c)).map((x) => RYMSKI[x]).join(' або ');
  return {
    pytannia: `Відомо, що ${um(a)} і ${um(b)}. У якій чверті лежить точка кута α?`,
    vidpovid: RYMSKI[c],
    varianty: RYMSKI.slice(1),
    pidkazka: 'Для кожної умови запиши дві чверті, а потім знайди спільну.',
    rozviazok: `${um(a)} — це ${de(a)} чверть, ${um(b)} — ${de(b)}. Спільна — ${RYMSKI[c]}.`,
  };
}

function chyMozhe(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos', 'sin', 'cos', 'tg', 'ctg'] as const);
  const v = r.vybir([r.chyslo(-9, 9), r.chyslo(11, 45), -r.chyslo(11, 45)]); // десяті
  const mezhi = f === 'sin' || f === 'cos';
  const tak = !mezhi || Math.abs(v) <= 10;
  return {
    pytannia: `Чи може ${f} α дорівнювати ${des(v, 1)}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Точка не сходить з кола радіуса 1, тож її координати — від −1 до 1. А частка координат може бути якою завгодно.',
    rozviazok: mezhi
      ? `${f} α — координата точки одиничного кола, тож −1 ≤ ${f} α ≤ 1. Число ${des(v, 1)} ${tak ? 'у цих межах — може' : 'за цими межами — не може'}.`
      : `${f} α — частка координат ${f === 'tg' ? 'y : x' : 'x : y'}, вона буває якою завгодно, зокрема й ${des(v, 1)}. Обмежені лише синус і косинус.`,
  };
}

/** Косинус «з'їдає» мінус, решта виносить його наперед. */
function parnist(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['cos', 'cos', 'sin', 'tg', 'ctg'] as const);
  const kut = r.krim(5, 85, [30, 45, 60]);
  const a = r.shans() ? `${kut}°` : `\\frac{\\pi}{${r.krim(5, 16, [6])}}`;
  const plus = `$${texFn(f, a)}$`;
  const min = `$-${texFn(f, a)}$`;
  return {
    pytannia: 'Чому дорівнює це значення?',
    vyraz: `$${texFn(f, `-${a}`)}$`,
    vidpovid: f === 'cos' ? plus : min,
    varianty: [plus, min],
    pidkazka: 'Точки для кутів α і −α симетричні відносно осі x: абсциса та сама, ордината — протилежна.',
    rozviazok: f === 'cos' ? `Косинус — абсциса, вона в обох точок однакова: $${texFn(f, `-${a}`)} = ${texFn(f, a)}$. Косинус парний.` : `${f === 'sin' ? 'Синус — ордината' : 'У частці змінює знак ордината'}, тож мінус виходить наперед: $${texFn(f, `-${a}`)} = -${texFn(f, a)}$. ${f === 'sin' ? 'Синус' : f === 'tg' ? 'Тангенс' : 'Котангенс'} непарний.`,
  };
}

// ——— Рівень 2 ———

/** Значення для від'ємного кута: спершу парність, потім таблиця. */
function vidiemnyiKut(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const kut = r.vybir(f === 'ctg' ? [30, 45, 60, 90, 270] : [30, 45, 60, 90, 120, 135, 150, 180]);
  const v = znach(f, -kut);
  const vRadianakh = r.shans();
  const arh = (k: number) => (vRadianakh ? texPi(k) : `${k}°`);
  const chyslom = v && racionalne(v);
  const parna = f === 'cos';
  const bez = znach(f, kut);
  const krok = `$${texFn(f, arh(-kut))} = ${parna ? '' : '-'}${texFn(f, arh(kut))}`;
  const seredyna = bez && kut > 90 && kut < 180 ? ` = ${f === 'sin' ? (parna ? '' : '-') : parna ? '-' : ''}${texFn(f, arh(180 - kut))}` : '';
  return {
    pytannia: 'Знайди значення.',
    vyraz: `$${texFn(f, arh(-kut))} =$`,
    vidpovid: chyslom ? vidpovidZ(v) : knopkaZ(v),
    ...(chyslom ? {} : { varianty: knopkyZ(r, v) }),
    pidkazka: `${parna ? 'Косинус парний: cos(−α) = cos α.' : `${f === 'sin' ? 'Синус' : f === 'tg' ? 'Тангенс' : 'Котангенс'} непарний: ${f}(−α) = −${f} α.`} Далі — таблиця значень.`,
    rozviazok: v ? `${krok}${seredyna} = ${texZ(v)}$.` : `$${texFn(f, arh(kut))}$ не існує (${f === 'tg' ? 'x' : 'y'} = 0), тож і $${texFn(f, arh(-kut))}$ не існує.`,
  };
}

function znakDobutku(r: Vypadok): TrenZavdannia {
  const n = r.vybir([2, 3, 3]);
  const fs = r.peremishaty(FUNKTSII).slice(0, n);
  const m = fs.map((f) => ({ f, kut: r.shans(0.8) ? kutNeNaOsi(r, 91, 359) : kutNeNaOsi(r, -179, -1) }));
  const z = m.reduce((s, x) => s * znakU(x.f, chvert(x.kut)), 1);
  const minusiv = m.filter((x) => znakU(x.f, chvert(x.kut)) < 0).length;
  return {
    pytannia: `Який знак має добуток $${m.map((x) => texFn(x.f, `${x.kut}°`)).join(' \\cdot ')}$?`,
    vidpovid: slovo(z),
    varianty: [PLIUS, MINUS],
    pidkazka: 'Визнач знак кожного множника за чвертю. Парна кількість мінусів дає плюс, непарна — мінус.',
    rozviazok: `${m.map((x) => `${deTochka(x.kut)}, ${x.f} ${znakU(x.f, chvert(x.kut)) > 0 ? 'додатний' : "від'ємний"}`).join('; ')}. ${minusiv ? `Мінусів ${minusiv}` : 'Мінусів немає'} — добуток ${z > 0 ? 'додатний' : "від'ємний"}.`,
  };
}

/** sin 3, cos 4, tg 2: число — це радіани, а не градуси. */
function znakChysla(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = r.vybir(FUNKTSII);
    const x = r.vybir([10 * r.chyslo(1, 6), 5 * r.chyslo(1, 12), -5 * r.chyslo(1, 6)]); // десяті
    const k = ((x / 10) % (2 * Math.PI)) + (x < 0 ? 2 * Math.PI : 0);
    const chv = k / (Math.PI / 2);
    if (Math.abs(chv - Math.round(chv)) < 0.05) continue;
    const c = Math.floor(chv) + 1;
    const z = znakU(f, c);
    const m = (v: number) => des(Math.round(v * 100), 2);
    const MEZHI = [0, 1.57, 3.14, 4.71, 6.28];
    const n = des(x, 1);
    return {
      pytannia: 'Який знак має це значення? Число без позначки — це радіани.',
      vyraz: `$${texFn(f, tdes(x, 1))}$`,
      vidpovid: slovo(z),
      varianty: [PLIUS, MINUS],
      pidkazka: `Чверті закінчуються на 1,57; 3,14; 4,71; 6,28. ${f} додатний ${DE_PLIUS[f]}.`,
      rozviazok: `${x < 0 ? `${n} + 6,28 = ${m(x / 10 + 6.28)}. ` : ''}${m(MEZHI[c - 1])} < ${x < 0 ? m(x / 10 + 6.28) : n} < ${m(MEZHI[c])} — ${RYMSKI[c]} чверть, там ${f} ${z > 0 ? 'додатний' : "від'ємний"}.`,
    };
  }
}

/** Тангенс і котангенс повторюються вже через пів оберту. */
function pivObertu(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const osnova = r.vybir([30, 45, 60, 30, 45, 60, 0, 90]);
  const n = r.vybir([-3, -2, -1, 1, 1, 2, 3]);
  const kut = osnova + 180 * n;
  const v = znach(f, kut);
  const chyslom = v && racionalne(v);
  const m = Math.abs(n) === 1 ? '' : `${Math.abs(n)} \\cdot `;
  return {
    pytannia: 'Знайди значення.',
    vyraz: `$${texFn(f, `${kut}°`)} =$`,
    vidpovid: chyslom ? vidpovidZ(v) : knopkaZ(v),
    ...(chyslom ? {} : { varianty: knopkyZ(r, v) }),
    pidkazka: `Через пів оберту обидві координати змінюють знак, а їхня частка — ні. Тож ${f} повторюється через 180°: додавай або віднімай 180°.`,
    rozviazok: `$${kut}° ${n > 0 ? '-' : '+'} ${m}180° = ${osnova}°$, тож $${texFn(f, `${kut}°`)} = ${texFn(f, `${osnova}°`)}$ ${v ? `$= ${texZ(v)}$` : `— ${f === 'tg' ? 'x' : 'y'} = 0, значення не існує`}.`,
  };
}

/** За відомим значенням: −α, α ± 360°, α ± 180° для тангенса. */
function zaDanym(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const tangens = f === 'tg' || f === 'ctg';
  const v = (tangens ? r.krim(2, 45, [10, 20, 30, 40]) : r.chyslo(1, 9)) * (r.shans() ? 1 : -1);
  const vyd = r.vybir(tangens ? ['-', '180', '-180', '-'] : ['-', '360', '-360', '720', '-']);
  const arh = vyd === '-' ? '−α' : vyd.startsWith('-') ? `α − ${vyd.slice(1)}°` : `α + ${vyd}°`;
  const zmina = vyd === '-' && f !== 'cos';
  const rez = zmina ? -v : v;
  return {
    pytannia: `${f} α = ${des(v, 1)}. Знайди ${f}(${arh}).`,
    vidpovid: des(rez, 1),
    pidkazka: vyd === '-' ? 'Точки для α і −α симетричні відносно осі x. Яка координата змінює знак?' : `Скільки обертів додали або відняли? Чи змінилося від цього значення ${f}?`,
    rozviazok:
      vyd === '-'
        ? `${f === 'cos' ? 'Косинус парний' : `${f === 'sin' ? 'Синус' : f === 'tg' ? 'Тангенс' : 'Котангенс'} непарний`}: ${f}(−α) = ${f === 'cos' ? '' : '−'}${f} α = ${des(rez, 1)}.`
        : `${tangens ? `${f === 'tg' ? 'Тангенс' : 'Котангенс'} повторюється через 180°` : `${vyd.replace('-', '')}° — ${vyd.endsWith('720') ? 'два повні оберти' : 'повний оберт'}, точка та сама`}: ${f}(${arh}) = ${f} α = ${des(rez, 1)}.`,
  };
}

// ——— Рівень 3 ———

/** Найбільше чи найменше значення a ± b·sin α, a ± b·cos²α. */
function mezhiVyrazu(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const kv = r.shans(0.3);
  const a = r.krim(-9, 9, [0]);
  const b = r.krim(-7, 7, [0]);
  const naib = r.shans();
  const [vid, do_] = kv ? [0, 1] : [-1, 1];
  const kintsi = [a + b * vid, a + b * do_];
  const rez = naib ? Math.max(...kintsi) : Math.min(...kintsi);
  const pry = a + b * vid === rez ? vid : do_;
  const fT = `${TEXF[f]}${kv ? '^2' : ''}\\alpha`;
  const bT = `${Math.abs(b) === 1 ? '' : Math.abs(b)}${fT}`;
  const du = (n: number) => (n < 0 ? `(${n})` : `${n}`);
  return {
    pytannia: `Знайди ${naib ? 'найбільше' : 'найменше'} значення виразу $${a} ${b < 0 ? '-' : '+'} ${bT}$.`,
    vidpovid: ch(rez),
    pidkazka: kv ? `Квадрат не буває від'ємним: ${f}²α — від 0 до 1. Підстав обидва кінці.` : `${f} α — від −1 до 1. Підстав обидва кінці й порівняй.`,
    rozviazok: `$${kv ? `0 \\le ${fT} \\le 1` : `-1 \\le ${fT} \\le 1`}$. ${naib ? 'Найбільше' : 'Найменше'} значення буде при $${fT} = ${pry}$, тоді вираз дорівнює $${a} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} \\cdot `}${du(pry)} = ${rez}$.`,
  };
}

/** Скільки цілих значень набуває a + b·sin α: від a − b до a + b. */
function skilkyTsilykh(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const a = r.krim(-6, 6, [0]);
  const b = r.chyslo(2, 7);
  return {
    pytannia: `Скільки різних цілих значень може набувати вираз $${b}${TEXF[f]}\\alpha ${a < 0 ? '-' : '+'} ${Math.abs(a)}$?`,
    vidpovid: 2 * b + 1,
    pidkazka: `Знайди найменше й найбільше значення виразу, коли ${f} α змінюється від −1 до 1, і полічи цілі числа між ними разом з кінцями.`,
    rozviazok: `Вираз змінюється від $${-b} ${a < 0 ? '-' : '+'} ${Math.abs(a)} = ${a - b}$ до $${b} ${a < 0 ? '-' : '+'} ${Math.abs(a)} = ${a + b}$ і набуває всіх проміжних значень. Цілих чисел від ${ch(a - b)} до ${ch(a + b)} — ${2 * b + 1}.`,
  };
}

/** Порівняння без калькулятора: знаки різні. */
function porivnianniaZnakiv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f, g] = [r.vybir(FUNKTSII), r.vybir(FUNKTSII)];
    const chysla = r.shans(0.4);
    const odyn = (fn: Fn) => {
      if (!chysla) {
        const k = kutNeNaOsi(r, 20, 350);
        return { t: `${k}°`, c: chvert(k), v: chyslo(fn, k * RAD), de: `${k}° — ${RYMSKI[chvert(k)]} чверть` };
      }
      const x = r.vybir([10, 20, 30, 40, 50, 60, 25, 35, 45, 55]);
      const c = Math.floor(x / 10 / (Math.PI / 2)) + 1;
      return { t: tdes(x, 1), c, v: chyslo(fn, x / 10), de: `число ${des(x, 1)} — ${RYMSKI[c]} чверть` };
    };
    const [a, b] = [odyn(f), odyn(g)];
    const [za, zb] = [znakU(f, a.c), znakU(g, b.c)];
    if (za === zb || (a.t === b.t && f === g)) continue;
    const znak = za > zb ? '>' : '<';
    const zn = (z: number) => (z > 0 ? 'додатний' : "від'ємний");
    return {
      pytannia: `Порівняй, не обчислюючи.${chysla ? ' Числа без позначки — це радіани.' : ''}`,
      vyraz: `$${texFn(f, a.t)}$ □ $${texFn(g, b.t)}$`,
      vidpovid: znak,
      varianty: ['<', '>'],
      pidkazka: 'Визнач знак кожного значення за чвертю.',
      rozviazok: `${a.de.replace(/^ч/, 'Ч')}, ${f} ${zn(za)}; ${b.de}, ${g} ${zn(zb)}. Отже, $${texFn(f, a.t)} ${znak} ${texFn(g, b.t)}$.`,
    };
  }
}

/** Вираз спрощується парністю й повними обертами: 5 sin α + 3 sin(−α) при sin α = 0,4. */
function sproshchennia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const tangens = f === 'tg' || f === 'ctg';
  const v = (tangens ? r.krim(2, 30, [10, 20]) : r.chyslo(1, 9)) * (r.shans(0.7) ? 1 : -1); // десяті
  const [m, n] = [r.chyslo(2, 9), r.chyslo(2, 9)];
  const minusAlfa = r.shans(0.6);
  const oberty = tangens ? 180 : 360;
  const druhyi = minusAlfa ? `${TEXF[f]}(-\\alpha)` : `${TEXF[f]}(\\alpha ${r.shans() ? '+' : '-'} ${oberty}°)`;
  const znak2 = minusAlfa && f !== 'cos' ? -1 : 1;
  const k = m + znak2 * n;
  if (!k) return sproshchennia(r);
  const rez = k * v;
  const fa = `${TEXF[f]}\\alpha`;
  return {
    pytannia: `Знайди значення виразу $${m}${fa} + ${n}${druhyi}$, якщо $${fa} = ${tdes(v, 1)}$.`,
    vidpovid: des(rez, 1),
    pidkazka: minusAlfa ? 'Скористайся парністю: косинус не змінює знака, решта — змінює.' : `Через ${oberty}° значення повторюється. Заміни другий доданок і зведи подібні.`,
    rozviazok: `$${druhyi} = ${znak2 < 0 ? '-' : ''}${fa}$, тож вираз дорівнює $${m}${fa} ${znak2 < 0 ? '-' : '+'} ${n}${fa} = ${k === 1 ? '' : k === -1 ? '-' : k}${fa}$. ${Math.abs(k) === 1 ? `Це $${tdes(rez, 1)}$` : `$${k} \\cdot ${v < 0 ? `(${tdes(v, 1)})` : tdes(v, 1)} = ${tdes(rez, 1)}$`}.`,
  };
}

/** Найменше додатне x, при якому tg чи ctg не існує. */
function neIsnuie(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'ctg'] as const);
  const osnova = f === 'tg' ? 90 : 180;
  if (r.shans()) {
    const k = r.vybir(f === 'tg' ? [2, 3, 5, 6, 9, 10] : [2, 3, 4, 5, 6, 9, 10]);
    return {
      pytannia: `Знайди найменше додатне x (у градусах), при якому не існує $${TEXF[f]} ${k}x$.`,
      vidpovid: osnova / k,
      nevidome: '$x$',
      odynytsi: '°',
      pidkazka: `${f} не існує, коли ${f === 'tg' ? 'абсциса точки 0: кути 90°, 270°, …' : 'ордината точки 0: кути 0°, 180°, 360°, …'} Прирівняй ${k}x до першого додатного з них.`,
      rozviazok: `${f} α не існує для α = ${f === 'tg' ? '90°' : '180°'} (найменший додатний). $${k}x = ${osnova}°$, $x = ${osnova}° : ${k} = ${osnova / k}°$.`,
    };
  }
  const zsuv = 5 * r.krim(2, 17, []);
  const plus = r.shans();
  const x = plus ? osnova - zsuv : f === 'tg' ? 90 + zsuv : zsuv;
  const dorivniuie = plus ? osnova : f === 'tg' ? 90 : 0;
  return {
    pytannia: `Знайди найменше додатне x (у градусах), при якому не існує $${TEXF[f]}(x ${plus ? '+' : '-'} ${zsuv}°)$.`,
    vidpovid: x,
    nevidome: '$x$',
    odynytsi: '°',
    pidkazka: `${f} не існує для кутів ${f === 'tg' ? '90°, 270°, …, а також −90°, …' : '0°, 180°, 360°, …'} Прирівняй до них вираз у дужках.`,
    rozviazok: `$x ${plus ? '+' : '-'} ${zsuv}° = ${dorivniuie}°$, тож $x = ${dorivniuie}° ${plus ? '-' : '+'} ${zsuv}° = ${x}°$. Меншого додатного x немає: попередній кут — ${dorivniuie - 180 < 0 ? '−' : ''}${Math.abs(dorivniuie - 180)}°, а для нього $x = ${dorivniuie - 180}° ${plus ? '-' : '+'} ${zsuv}° = ${dorivniuie - 180 + (plus ? -zsuv : zsuv)}°$.`,
  };
}

/** Найбільше чи найменше ціле a, для якого існує кут із sin α = (a − c)/d. */
function parametr(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const c = r.krim(-6, 6, [0]);
  const d = r.chyslo(2, 7);
  const naib = r.shans();
  const rez = c + (naib ? d : -d);
  const ch1 = `a ${c > 0 ? '-' : '+'} ${Math.abs(c)}`;
  return {
    pytannia: `Знайди ${naib ? 'найбільше' : 'найменше'} число a, для якого існує кут α з $${TEXF[f]}\\alpha = \\frac{${ch1}}{${d}}$.`,
    vidpovid: ch(rez),
    nevidome: '$a$',
    pidkazka: `${f} α не буває ${naib ? 'більшим за 1' : 'меншим від −1'}. Прирівняй дріб до ${naib ? '1' : '−1'}.`,
    rozviazok: `$-1 \\le \\frac{${ch1}}{${d}} \\le 1$, тож ${naib ? 'найбільше' : 'найменше'} a — коли дріб дорівнює ${naib ? '1' : '−1'}: $${ch1} = ${naib ? d : -d}$, $a = ${rez}$.`,
  };
}

export default {
  rivni: ['знаки, межі, парність', "від'ємні кути, добутки, повторення", 'найбільше значення, порівняння'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znakFunktsii, znakFunktsii, chvertZaZnakamy, chyMozhe, parnist])(r);
    if (riven === 2) return r.vybir([vidiemnyiKut, vidiemnyiKut, znakDobutku, znakChysla, pivObertu, zaDanym])(r);
    return r.vybir([mezhiVyrazu, mezhiVyrazu, skilkyTsilykh, porivnianniaZnakiv, sproshchennia, neIsnuie, parametr])(r);
  },
} satisfies Henerator;
