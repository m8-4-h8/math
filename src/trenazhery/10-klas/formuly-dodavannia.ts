// Формули додавання (Істер, алгебра 10, § 13): знак у віконці, котрий розклад правильний, згортання виразів із числами й буквами, кут із
// кутів таблиці; точні значення для кутів, кратних 15°, тангенс 15° і 75°, функція суми за двома функціями, тангенс суми, згорнутий дріб;
// те саме з чвертями, спрощення, «чужа» функція замість своєї, сума кутів за тангенсами, другий тангенс, вежа, кут трикутника, найбільше значення.
import { ch, des, skilky, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { chomuZnak, chvertVypadkova, deKut, drib, naprykl, skor, td, tdd, znakCos, znakSin, type Dr, type SC } from '../kutChverti.ts';
import { texK, znachK, type Kor62 } from '../sumaKutiv.ts';
import { TEXF, texFn, texPi, texZ, vidpovidT, znach, type Fn } from '../tochni.ts';

type Znak = 1 | -1;
const ZNAKY = [1, -1] as const;
const FUNKTSII_SC = ['sin', 'cos'] as const;
const RAD = Math.PI / 180;
const zn = (z: number) => (z > 0 ? '+' : '-');
/** Віконце на місці знака дії: відступи й перенос рядка — як біля знака. */
const SQ = '\\mathbin{\\square}';
const vartist = (f: SC, kut: number) => (f === 'sin' ? Math.sin(kut * RAD) : Math.cos(kut * RAD));

/** Права частина формули для f(x ± y). */
const rozklad = (f: SC, z: Znak, x: string, y: string) =>
  f === 'sin' ? `${texFn('sin', x)}${texFn('cos', y)} ${zn(z)} ${texFn('cos', x)}${texFn('sin', y)}` : `${texFn('cos', x)}${texFn('cos', y)} ${zn(-z)} ${texFn('sin', x)}${texFn('sin', y)}`;
/** Ліва частина: «\sin(20° + 10°)». */
const duzhka = (f: Fn, z: Znak, x: string, y: string) => (/frac/.test(x + y) ? `${TEXF[f]}\\left(${x} ${zn(z)} ${y}\\right)` : `${TEXF[f]}(${x} ${zn(z)} ${y})`);

const PIDKAZKA = 'Спершу подивись на добутки: функції в них різні чи однакові? Потім на знак: у синуса він той самий, що в дужках, у косинуса протилежний.';
/** Як упізнати формулу. */
const yak = (f: SC, z: Znak) =>
  f === 'sin'
    ? `У добутках різні функції, тож це синус. Знак у нього той самий: ${z > 0 ? 'плюс, тому кути додаємо' : 'мінус, тому кути віднімаємо'}`
    : `У добутках однакові функції, тож це косинус. Знак у нього протилежний: між добутками ${z > 0 ? 'мінус, тому кути додаємо' : 'плюс, тому кути віднімаємо'}`;

/** Два кути не з таблиці, що разом (чи в різниці) дають табличний кут t. */
function dvaKuty(r: Vypadok, t: number, z: Znak): [number, number] {
  for (;;) {
    const b = z > 0 ? r.chyslo(4, t - 4) : r.chyslo(4, 70);
    const a = t - z * b;
    if (a % 15 && b % 15 && a !== b) return [a, b];
  }
}

// ——— Рівень 1 ———

function znakUVikni(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos', 'cos', 'tg'] as const);
  const z = r.vybir(ZNAKY);
  const [a, b] = [r.krim(31, 80, [45, 60]), r.krim(5, 29, [15])];
  const [x, y] = r.shans(0.25) ? ['\\alpha', '\\beta'] : [`${a}°`, `${b}°`];
  if (f === 'tg') {
    const zhory = r.shans(0.4);
    const v = zhory ? z : -z;
    const [t, s] = [texFn('tg', x), texFn('tg', y)];
    return {
      pytannia: `Який знак у віконці: $${duzhka('tg', z, x, y)} = \\frac{${t} ${zhory ? SQ : zn(z)} ${s}}{1 ${zhory ? zn(-z) : SQ} ${t}${s}}$?`,
      vidpovid: v > 0 ? '+' : '−',
      varianty: ['+', '−'],
      pidkazka: 'У тангенса згори знак той самий, що в дужках, а знизу протилежний.',
      rozviazok: `У дужках ${z > 0 ? 'плюс' : 'мінус'}. ${zhory ? 'У чисельнику знак той самий' : 'У знаменнику знак протилежний'}: ${v > 0 ? 'плюс' : 'мінус'}.`,
    };
  }
  const v = f === 'sin' ? z : -z;
  return {
    pytannia: `Який знак у віконці: $${duzhka(f, z, x, y)} = ${rozklad(f, z, x, y).replace(/ [+-] /, ` ${SQ} `)}$?`,
    vidpovid: v > 0 ? '+' : '−',
    varianty: ['+', '−'],
    pidkazka: 'У синуса знак той самий, що в дужках, у косинуса протилежний.',
    rozviazok: `У дужках ${z > 0 ? 'плюс' : 'мінус'}. ${f === 'sin' ? 'У синуса знак той самий' : 'У косинуса знак протилежний'}: ${v > 0 ? 'плюс' : 'мінус'}.`,
  };
}

function kotryiRozklad(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII_SC);
  const z = r.vybir(ZNAKY);
  const [x, y] = r.shans(0.3) ? ['\\alpha', '\\beta'] : [r.vybir(['\\alpha', '\\beta', '\\varphi']), `${r.krim(11, 79, [30, 45, 60])}°`];
  const insha = f === 'sin' ? 'cos' : 'sin';
  const prav = `$${rozklad(f, z, x, y)}$`;
  return {
    pytannia: `Чому дорівнює $${duzhka(f, z, x, y)}$?`,
    vidpovid: prav,
    varianty: r.peremishaty([prav, `$${texFn(f, x)} ${zn(z)} ${texFn(f, y)}$`, `$${rozklad(f, -z as Znak, x, y)}$`, `$${rozklad(insha, z, x, y)}$`]),
    pidkazka: `${f === 'sin' ? 'Синус' : 'Косинус'}: у кожному добутку ${f === 'sin' ? 'різні' : 'однакові'} функції. А знак між добутками той самий чи протилежний?`,
    rozviazok: `${f === 'sin' ? 'У синуса в добутках різні функції, знак той самий' : 'У косинуса в добутках однакові функції, знак протилежний'}: $${duzhka(f, z, x, y)} = ${rozklad(f, z, x, y)}$.`,
  };
}

/** sin 20° cos 10° + cos 20° sin 10° = sin 30°. */
function zhornutyChysla(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII_SC);
  const z = r.vybir(ZNAKY);
  const t = z > 0 ? r.vybir([30, 45, 60, 90, 90, 120, 135, 150, 180]) : r.vybir([30, 45, 60, 90, 120]);
  const [a, b] = dvaKuty(r, t, z);
  return {
    pytannia: `Обчисли без калькулятора: $${rozklad(f, z, `${a}°`, `${b}°`)}$.`,
    ...vidpovidT(r, f, t),
    pidkazka: PIDKAZKA,
    rozviazok: `${yak(f, z)}: $${duzhka(f, z, `${a}°`, `${b}°`)} = ${texFn(f, `${t}°`)} = ${texZ(znach(f, t)!)}$.`,
  };
}

/** Те саме, але кут не табличний: вибираємо функцію і дію. */
function kotraFunktsiia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
    const [a, b] = [r.chyslo(25, 85), r.chyslo(6, 60)];
    if (a <= b + 4) continue;
    const kut = a + z * b;
    const vsi = FUNKTSII_SC.flatMap((g) => ZNAKY.map((w) => ({ g, k: a + w * b })));
    // sin 70° і cos 20° — те саме число: таку пару на кнопки не ставимо.
    if (vsi.some((x) => (x.g !== f || x.k !== kut) && Math.abs(vartist(x.g, x.k) - vartist(f, kut)) < 0.01)) continue;
    return {
      pytannia: `Згорни вираз: $${rozklad(f, z, `${a}°`, `${b}°`)}$.`,
      vidpovid: `$${texFn(f, `${kut}°`)}$`,
      varianty: r.peremishaty(vsi.map((x) => `$${texFn(x.g, `${x.k}°`)}$`)),
      pidkazka: PIDKAZKA,
      rozviazok: `${yak(f, z)}: $${duzhka(f, z, `${a}°`, `${b}°`)} = ${texFn(f, `${kut}°`)}$.`,
    };
  }
}

/** cos 5x cos 3x + sin 5x sin 3x = cos 2x. */
function zhornutyBukvy(r: Vypadok): TrenZavdannia {
  const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
  const m = r.chyslo(2, 9);
  const n = r.chyslo(1, m - 1);
  const b = r.vybir(['x', 'x', '\\alpha']);
  const k = (c: number) => (c === 1 ? b : `${c}${b}`);
  return {
    pytannia: `Згорни вираз: $${rozklad(f, z, k(m), k(n))}$.`,
    vidpovid: `$${texFn(f, k(m + z * n))}$`,
    varianty: r.peremishaty(FUNKTSII_SC.flatMap((g) => ZNAKY.map((w) => `$${texFn(g, k(m + w * n))}$`))),
    pidkazka: PIDKAZKA,
    rozviazok: `${yak(f, z)}: $${duzhka(f, z, k(m), k(n))} = ${texFn(f, k(m + z * n))}$.`,
  };
}

const TABLYCHNI = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240];
function kutZTablytsi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kut = r.vybir([15, 75, 75, 105, 105, 165, 195, 255]);
    const a = r.vybir(TABLYCHNI);
    const b = Math.abs(kut - a);
    if (![30, 45, 60].includes(b)) continue;
    const z = kut > a ? 1 : -1;
    return {
      pytannia: `Щоб знайти $${texFn(r.vybir(FUNKTSII_SC), `${kut}°`)}$, запиши кут через кути таблиці.`,
      vyraz: `$${kut}° = ${a}° ${zn(z)} \\square°$`,
      vidpovid: b,
      odynytsi: '°',
      pidkazka: z > 0 ? `Скільки бракує від ${a}° до ${kut}°?` : `На скільки ${a}° більше за ${kut}°?`,
      rozviazok: `$${z > 0 ? `${kut}° - ${a}°` : `${a}° - ${kut}°`} = ${b}°$. Обидва кути є в таблиці, тож формула спрацює.`,
    };
  }
}

// ——— Рівень 2 ———

const ROZKLAD_15: Record<number, [number, Znak, number]> = {
  15: [45, -1, 30], 75: [45, 1, 30], 105: [60, 1, 45], 165: [120, 1, 45], 195: [150, 1, 45], 255: [210, 1, 45], 285: [240, 1, 45], 345: [300, 1, 45],
};
const KNOPKY_K: Kor62[] = [{ p: 1, q: 1 }, { p: 1, q: -1 }, { p: -1, q: 1 }, { p: -1, q: -1 }];
/** Множник посеред добутку: від'ємний — у дужках. */
const uDuzhkakh = (t: string) => (t.startsWith('-') ? `\\left(${t}\\right)` : t);

function tochne15(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII_SC);
  const kut = r.vybir([15, 15, 75, 75, 105, 105, 165, 195, 255, 285, 345]);
  const pi = r.shans(0.35);
  const arh = (g: number) => (pi ? texPi(g) : `${g}°`);
  const [a, z, b] = ROZKLAD_15[kut];
  const v = znachK(f, kut);
  const zna = (g: SC, k: number) => texZ(znach(g, k)!);
  const [d1, d2, znak] =
    f === 'sin'
      ? [`${zna('sin', a)} \\cdot ${zna('cos', b)}`, `${uDuzhkakh(zna('cos', a))} \\cdot ${zna('sin', b)}`, zn(z)]
      : [`${zna('cos', a)} \\cdot ${zna('cos', b)}`, `${uDuzhkakh(zna('sin', a))} \\cdot ${zna('sin', b)}`, zn(-z)];
  return {
    pytannia: 'Знайди точне значення.',
    vyraz: `$${texFn(f, arh(kut))} =$`,
    vidpovid: `$${texK(v)}$`,
    varianty: r.peremishaty(KNOPKY_K.map((k) => `$${texK(k)}$`)),
    pidkazka: `Запиши кут через кути таблиці: $${arh(kut)} = ${arh(a)} ${zn(z)} ${arh(b)}$. Далі формула для ${f === 'sin' ? 'синуса' : 'косинуса'}.`,
    rozviazok: `$${texFn(f, arh(kut))} = ${duzhka(f, z, arh(a), arh(b))} = ${rozklad(f, z, arh(a), arh(b))}$. Підставляємо: $${d1} ${znak} ${d2} = ${texK(v)}$.`,
  };
}

const TG15: Record<number, string> = { 15: '2 - \\sqrt{3}', 75: '2 + \\sqrt{3}', 105: '-2 - \\sqrt{3}', 165: '\\sqrt{3} - 2' };
const TG15_KHID: Record<number, string> = {
  15: '\\tg(45° - 30°) = \\frac{1 - \\frac{\\sqrt{3}}{3}}{1 + \\frac{\\sqrt{3}}{3}} = \\frac{3 - \\sqrt{3}}{3 + \\sqrt{3}} = \\frac{(3 - \\sqrt{3})^2}{6} = 2 - \\sqrt{3}',
  75: '\\tg(45° + 30°) = \\frac{1 + \\frac{\\sqrt{3}}{3}}{1 - \\frac{\\sqrt{3}}{3}} = \\frac{3 + \\sqrt{3}}{3 - \\sqrt{3}} = \\frac{(3 + \\sqrt{3})^2}{6} = 2 + \\sqrt{3}',
  105: '\\tg(60° + 45°) = \\frac{\\sqrt{3} + 1}{1 - \\sqrt{3}} = \\frac{(\\sqrt{3} + 1)^2}{-2} = -2 - \\sqrt{3}',
  165: '\\tg(120° + 45°) = \\frac{-\\sqrt{3} + 1}{1 + \\sqrt{3}} = \\frac{(1 - \\sqrt{3})^2}{-2} = \\sqrt{3} - 2',
};
function tanhens15(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['tg', 'tg', 'ctg'] as const);
  const kut = r.vybir([15, 75, 105, 165]);
  const pi = r.shans(0.3);
  // ctg α = tg(90° − α): 15° ↔ 75°, 105° ↔ −15°, 165° ↔ −75°.
  const t = f === 'tg' ? kut : ({ 15: 75, 75: 15, 105: 165, 165: 105 }[kut] as number);
  const arh = pi ? texPi(kut) : `${kut}°`;
  return {
    pytannia: 'Знайди точне значення.',
    vyraz: `$${texFn(f, arh)} =$`,
    vidpovid: `$${TG15[t]}$`,
    varianty: r.peremishaty(Object.values(TG15).map((x) => `$${x}$`)),
    pidkazka: f === 'tg' ? 'Склади кут із двох кутів таблиці, підстав у формулу тангенса, а потім позбудься кореня в знаменнику.' : 'Котангенс — це одиниця, поділена на тангенс. Тож спершу знайди тангенс цього кута.',
    rozviazok:
      f === 'tg'
        ? `${pi ? `$${arh} = ${kut}°$. ` : ''}$\\tg ${kut}° = ${TG15_KHID[kut]}$.`
        : `${pi ? `$${arh} = ${kut}°$. ` : ''}$\\tg ${kut}° = ${TG15[kut]}$, тож $\\ctg ${kut}° = \\frac{1}{${TG15[kut]}} = ${TG15[t]}$, бо $(2 + \\sqrt{3})(2 - \\sqrt{3}) = 1$.`,
  };
}

const PARY_TRIIOK = [
  [[3, 4, 5], [5, 12, 13]],
  [[3, 4, 5], [5, 12, 13]],
  [[3, 4, 5], [8, 15, 17]],
  [[3, 4, 5], [7, 24, 25]],
];
/** Синус чи косинус кожного кута → функція суми або різниці. Чверті — [1, 1] для гострих. */
function zaDvoma(r: Vypadok, chverti: () => [number, number]): TrenZavdannia {
  for (;;) {
    const [t1, t2] = r.peremishaty(r.vybir(PARY_TRIIOK));
    const [q1, q2] = chverti();
    const hostri = q1 === 1 && q2 === 1;
    const zKut = (t: number[], q: number) => {
      const [a, b] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
      return { q, h: t[2], sin: znakSin(q) * a, cos: znakCos(q) * b };
    };
    const [A, B] = [zKut(t1, q1), zKut(t2, q2)];
    const [da, db] = [r.vybir(FUNKTSII_SC), r.vybir(FUNKTSII_SC)]; // що дано
    const druha = (f: SC): SC => (f === 'sin' ? 'cos' : 'sin');
    const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
    const [p, q] = f === 'sin' ? [A.sin * B.cos, z * A.cos * B.sin] : [A.cos * B.cos, -z * A.sin * B.sin];
    const h = A.h * B.h;
    if (!(p + q)) continue;
    const v = drib([p + q, h]);
    const da_ = `$${TEXF[da]}\\alpha = ${td([A[da], A.h])}$`;
    const db_ = `$${TEXF[db]}\\beta = ${td([B[db], B.h])}$`;
    const [m1, m2, m3, m4]: Dr[] = f === 'sin' ? [[A.sin, A.h], [B.cos, B.h], [A.cos, A.h], [B.sin, B.h]] : [[A.cos, A.h], [B.cos, B.h], [A.sin, A.h], [B.sin, B.h]];
    const znak = f === 'sin' ? zn(z) : zn(-z);
    const [n, d] = skor([p + q, h]);
    return {
      pytannia: `${hostri ? `Кути α і β гострі, ${da_}, ${db_}.` : `${da_}, ${deKut(r, q1)}; ${db_}, ${deKut(r, q2, 'β')}.`} Знайди $${duzhka(f, z, '\\alpha', '\\beta')}$. ${naprykl(v)}`,
      ...v,
      nevidome: '',
      pidkazka: `Для формули треба ще $${TEXF[druha(da)]}\\alpha$ і $${TEXF[druha(db)]}\\beta$. Знайди їх через $\\sin^2 + \\cos^2 = 1$${hostri ? '' : ', а знаки візьми з чвертей'}.`,
      rozviazok: `${hostri ? 'Кути гострі, тож усе додатне: ' : `${chomuZnak(druha(da), q1)}; ${chomuZnak(druha(db), q2, '\\beta')}. `}$${TEXF[druha(da)]}\\alpha = ${td([A[druha(da)], A.h])}$, $${TEXF[druha(db)]}\\beta = ${td([B[druha(db)], B.h])}$. $${duzhka(f, z, '\\alpha', '\\beta')} = ${rozklad(f, z, '\\alpha', '\\beta')}$. Підставляємо: $${td(m1)} \\cdot ${tdd(m2)} ${znak} ${tdd(m3)} \\cdot ${tdd(m4)} = \\frac{${p} ${zn(q)} ${Math.abs(q)}}{${h}} = ${td([p + q, h])}${d === h ? '' : ` = ${td([n, d])}`}$.`,
    };
  }
}
const hostriKuty = (r: Vypadok) => zaDvoma(r, () => [1, 1]);

const TANHENSY: Dr[] = [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 2]];
/** (p ± q)/(1 ∓ pq) як дріб; null, якщо знаменник 0. */
function tgSumy([a, b]: Dr, [c, d]: Dr, z: Znak): Dr | null {
  const zna = b * d - z * a * c;
  return zna ? skor([a * d + z * c * b, zna]) : null;
}
function tanhensSumy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.peremishaty(TANHENSY).slice(0, 2);
    const z = r.vybir(ZNAKY);
    const v = tgSumy(p, q, z);
    if (!v || !v[0] || v[1] > 40) continue;
    const vd = drib(v);
    const tsili = p[1] === 1 && q[1] === 1;
    const chys = skor([p[0] * q[1] + z * q[0] * p[1], p[1] * q[1]]);
    const znam = skor([p[1] * q[1] - z * p[0] * q[0], p[1] * q[1]]);
    return {
      pytannia: `$\\tg\\alpha = ${td(p)}$, $\\tg\\beta = ${td(q)}$. Знайди $${duzhka('tg', z, '\\alpha', '\\beta')}$. ${v[1] === 1 ? '' : naprykl(vd)}`.trimEnd(),
      ...vd,
      nevidome: '',
      pidkazka: `У чисельнику ${z > 0 ? 'сума' : 'різниця'} тангенсів, у знаменнику 1 ${z > 0 ? 'мінус' : 'плюс'} їхній добуток.`,
      rozviazok: tsili
        ? `$${duzhka('tg', z, '\\alpha', '\\beta')} = \\frac{${p[0]} ${zn(z)} ${q[0]}}{1 ${zn(-z)} ${p[0]} \\cdot ${q[0]}} = ${td(chys)}${znam[0] === 1 ? '' : ` : ${tdd(znam)} = ${td(v)}`}$.`
        : `Чисельник: $${td(p)} ${zn(z)} ${td(q)} = ${td(chys)}$. Знаменник: $1 ${zn(-z)} ${td(p)} \\cdot ${td(q)} = ${td(znam)}$. Частка: $${td(chys)} : ${tdd(znam)} = ${td(v)}$.`,
    };
  }
}

/** (tg 20° + tg 25°)/(1 − tg 20° tg 25°) = tg 45°. */
function zhornutyDrib(r: Vypadok): TrenZavdannia {
  const z = r.vybir([1, 1, -1] as const);
  const t = z > 0 ? r.vybir([30, 45, 60, 120, 135, 150, 180]) : r.vybir([30, 45, 60, 135]);
  const [a, b] = dvaKuty(r, t, z);
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `$\\frac{\\tg ${a}° ${zn(z)} \\tg ${b}°}{1 ${zn(-z)} \\tg ${a}°\\tg ${b}°} =$`,
    ...vidpovidT(r, 'tg', t),
    pidkazka: 'Такий дріб — права частина формули тангенса суми або різниці. Згорни його.',
    rozviazok: `Згори ${z > 0 ? 'плюс, знизу мінус: це тангенс суми' : 'мінус, знизу плюс: це тангенс різниці'}. $\\tg(${a}° ${zn(z)} ${b}°) = \\tg ${t}° = ${texZ(znach('tg', t)!)}$.`,
  };
}

// ——— Рівень 3 ———

const zChvertiamy = (r: Vypadok) =>
  zaDvoma(r, () => {
    for (;;) {
      const [q1, q2] = [chvertVypadkova(r), chvertVypadkova(r)];
      if (q1 > 1 || q2 > 1) return [q1, q2];
    }
  });

/** Після розкладу один добуток зникає, або два однакові складаються. */
function sprostyty(r: Vypadok): TrenZavdannia {
  const [x, y] = r.vybir([['\\alpha', '\\beta'], ['x', 'y'], ['\\beta', '\\varphi']]);
  const D = { ss: `${texFn('sin', x)}${texFn('sin', y)}`, sc: `${texFn('sin', x)}${texFn('cos', y)}`, cs: `${texFn('cos', x)}${texFn('sin', y)}`, cc: `${texFn('cos', x)}${texFn('cos', y)}` };
  type Klas = keyof typeof D;
  const vsi = Object.keys(D) as Klas[];
  const typ = r.chyslo(0, 2);
  if (typ === 0) {
    // Від функції суми віднімаємо один із двох добутків.
    const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
    const [d1, d2]: [Klas, Klas] = f === 'sin' ? ['sc', 'cs'] : ['cc', 'ss'];
    const z2 = f === 'sin' ? z : -z; // знак другого добутку в розкладі
    const lyshytsia: [number, Klas] = r.shans(0.65) ? [1, d1] : [z2, d2];
    const [zv, dv] = lyshytsia;
    const znyk = dv === d1 ? `${zn(-z2)} ${D[d2]}` : `- ${D[d1]}`;
    const t = (s: number, k: Klas) => `$${s < 0 ? '-' : ''}${D[k]}$`;
    const insha = r.vybir(vsi.filter((k) => k !== dv && k !== (dv === d1 ? d2 : d1)));
    return {
      pytannia: `Спрости вираз $${duzhka(f, z, x, y)} ${znyk}$.`,
      vidpovid: t(zv, dv),
      varianty: r.peremishaty([t(zv, dv), t(-zv, dv), t(zv, dv === d1 ? d2 : d1), t(zv, insha)]),
      pidkazka: `Розпиши $${duzhka(f, z, x, y)}$ за формулою. Один із добутків зникне.`,
      rozviazok: `$${duzhka(f, z, x, y)} = ${rozklad(f, z, x, y)}$. Після ${znyk.startsWith('+') ? 'додавання' : 'віднімання'} $${D[dv === d1 ? d2 : d1]}$ лишається ${t(zv, dv)}.`,
    };
  }
  if (typ === 1) {
    // Сума й різниця двох розкладів.
    const [f, w] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
    // sin(x+y) ± sin(x−y); cos(x−y) ± cos(x+y)
    const [persha, druha]: [Znak, Znak] = f === 'sin' ? [1, -1] : [-1, 1];
    const dv: Klas = f === 'sin' ? (w > 0 ? 'sc' : 'cs') : w > 0 ? 'cc' : 'ss';
    return {
      pytannia: `Спрости вираз $${duzhka(f, persha, x, y)} ${zn(w)} ${duzhka(f, druha, x, y)}$.`,
      vidpovid: `$2${D[dv]}$`,
      varianty: r.peremishaty(vsi.map((k) => `$2${D[k]}$`)),
      pidkazka: 'Розпиши обидві функції за формулами. Одні добутки знищаться, інші подвояться.',
      rozviazok: `$${duzhka(f, persha, x, y)} = ${rozklad(f, persha, x, y)}$, $${duzhka(f, druha, x, y)} = ${rozklad(f, druha, x, y)}$. ${w > 0 ? 'Додаємо' : 'Віднімаємо'}: лишається $2${D[dv]}$.`,
    };
  }
  // Згортання з дужкою: sin(x + y)cos y − cos(x + y)sin y = sin x.
  const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
  const S = `(${x} ${zn(z)} ${y})`;
  const par = (g: Fn) => `${TEXF[g]}${S}`;
  const vyraz = f === 'sin' ? `${par('sin')}${texFn('cos', y)} ${zn(-z)} ${par('cos')}${texFn('sin', y)}` : `${par('cos')}${texFn('cos', y)} ${zn(z)} ${par('sin')}${texFn('sin', y)}`;
  const dovhyi = (g: Fn) => `$${TEXF[g]}(${x} ${zn(z)} 2${y})$`;
  return {
    pytannia: `Спрости вираз $${vyraz}$.`,
    vidpovid: `$${texFn(f, x)}$`,
    varianty: r.peremishaty([`$${texFn('sin', x)}$`, `$${texFn('cos', x)}$`, dovhyi('sin'), dovhyi('cos')]),
    pidkazka: `Вважай $${x} ${zn(z)} ${y}$ одним кутом. Чия це формула?`,
    rozviazok: `${yak(f, -z as Znak)}: $(${x} ${zn(z)} ${y}) ${zn(-z)} ${y} = ${x}$. Виходить $${texFn(f, x)}$.`,
  };
}

/** 2 sin(α + 30°) − √3 sin α = cos α: табличний кут у дужках. */
function zTablychnym(r: Vypadok): TrenZavdannia {
  const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
  const t = r.vybir([30, 45, 60]);
  const b = r.vybir(['\\alpha', '\\alpha', 'x']);
  const k = t === 45 ? '\\sqrt{2}' : '2';
  const [cT, sT] = { 30: ['\\sqrt{3}', ''], 45: ['', ''], 60: ['', '\\sqrt{3}'] }[t] as [string, string]; // k·cos t і k·sin t
  // k·f(b ± t) = cT·f(b) + z2·sT·g(b)
  const g: SC = f === 'sin' ? 'cos' : 'sin';
  const z2 = f === 'sin' ? z : -z;
  const [persha, druha] = [`${cT}${texFn(f, b)}`, `${sT}${texFn(g, b)}`];
  const lyshyty = r.shans(0.6); // лишаємо другий доданок
  const vyraz = lyshyty ? `${k}${duzhka(f, z, b, `${t}°`)} - ${persha}` : `${k}${duzhka(f, z, b, `${t}°`)} ${zn(-z2)} ${druha}`;
  const prav = lyshyty ? `$${z2 > 0 ? '' : '-'}${druha}$` : `$${persha}$`;
  const kor = lyshyty ? sT : cT;
  const znachennia =
    t === 45
      ? '$\\cos 45° = \\sin 45° = \\frac{\\sqrt{2}}{2}$, а $\\sqrt{2} \\cdot \\frac{\\sqrt{2}}{2} = 1$.'
      : `$\\cos ${t}° = ${texZ(znach('cos', t)!)}$, $\\sin ${t}° = ${texZ(znach('sin', t)!)}$.`;
  return {
    pytannia: `Спрости вираз $${vyraz}$.`,
    vidpovid: prav,
    varianty: r.peremishaty(FUNKTSII_SC.flatMap((h) => [`$${kor}${texFn(h, b)}$`, `$-${kor}${texFn(h, b)}$`])),
    pidkazka: `Розпиши $${duzhka(f, z, b, `${t}°`)}$ за формулою й підстав значення для ${t}°.`,
    rozviazok: `${znachennia} $${k}${duzhka(f, z, b, `${t}°`)} = ${k}${texFn(f, b)}\\cos ${t}° ${zn(z2)} ${k}${texFn(g, b)}\\sin ${t}° = ${persha} ${zn(z2)} ${druha}$. Лишається ${prav}.`,
  };
}

/** sin 17° cos 43° + sin 73° sin 43°: одну функцію замінено співфункцією. */
function chuzhaFunktsiia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
    const t = r.vybir([30, 45, 60, 120]);
    const [a, b] = dvaKuty(r, t, z);
    if (a > 86 || b > 86) continue;
    const g: SC = f === 'sin' ? 'cos' : 'sin'; // функція кута a в другому добутку
    const chuzha: SC = g === 'sin' ? 'cos' : 'sin';
    const [p, znak] = f === 'sin' ? [`\\sin ${a}°\\cos ${b}°`, zn(z)] : [`\\cos ${a}°\\cos ${b}°`, zn(-z)];
    const d = `${TEXF[chuzha]} ${90 - a}°\\sin ${b}°`;
    return {
      pytannia: `Обчисли без калькулятора: $${p} ${znak} ${d}$.`,
      ...vidpovidT(r, f, t),
      pidkazka: `Кути $${90 - a}°$ і $${a}°$ разом дають $90°$. Заміни $${TEXF[chuzha]} ${90 - a}°$ функцією кута $${a}°$.`,
      rozviazok: `$${TEXF[chuzha]} ${90 - a}° = ${TEXF[g]} ${a}°$, тож маємо $${rozklad(f, z, `${a}°`, `${b}°`)} = ${duzhka(f, z, `${a}°`, `${b}°`)} = ${texFn(f, `${t}°`)} = ${texZ(znach(f, t)!)}$.`,
    };
  }
}

/** Пари тангенсів (k — множник √3 або 1), сума чи різниця яких — табличний кут. */
const KUTY_TG: { t: number; z: Znak; kor: boolean; p: Dr; q: Dr }[] = [
  ...([[[1, 2], [1, 3]], [[1, 4], [3, 5]], [[2, 3], [1, 5]], [[3, 4], [1, 7]], [[2, 5], [3, 7]], [[1, 6], [5, 7]]] as [Dr, Dr][]).map(([p, q]) => ({ t: 45, z: 1 as Znak, kor: false, p, q })),
  ...([[[2, 1], [3, 1]], [[3, 2], [5, 1]], [[4, 1], [5, 3]], [[7, 1], [4, 3]]] as [Dr, Dr][]).map(([p, q]) => ({ t: 135, z: 1 as Znak, kor: false, p, q })),
  ...([[[3, 1], [1, 2]], [[2, 1], [1, 3]], [[5, 1], [2, 3]], [[3, 2], [1, 5]], [[4, 1], [3, 5]], [[7, 1], [3, 4]]] as [Dr, Dr][]).map(([p, q]) => ({ t: 45, z: -1 as Znak, kor: false, p, q })),
  ...([[[1, 2], [1, 5]], [[2, 3], [1, 9]], [[1, 4], [3, 7]], [[3, 5], [1, 7]]] as [Dr, Dr][]).map(([p, q]) => ({ t: 60, z: 1 as Znak, kor: true, p, q })),
  ...([[[2, 1], [3, 5]], [[5, 3], [2, 3]], [[3, 1], [1, 2]]] as [Dr, Dr][]).map(([p, q]) => ({ t: 120, z: 1 as Znak, kor: true, p, q })),
];
function kutZaTanhensamy(r: Vypadok): TrenZavdannia {
  const { t, z, kor, p: p0, q: q0 } = r.vybir(KUTY_TG);
  const [p, q] = z > 0 && r.shans() ? [q0, p0] : [p0, q0];
  const tk = ([n, d]: Dr) => (!kor ? td([n, d]) : d === 1 ? `${n === 1 ? '' : n}\\sqrt{3}` : `\\frac{${n === 1 ? '' : n}\\sqrt{3}}{${d}}`);
  const chys = skor([p[0] * q[1] + z * q[0] * p[1], p[1] * q[1]]);
  const dob = skor([p[0] * q[0] * (kor ? 3 : 1), p[1] * q[1]]);
  const znam = skor([dob[1] - z * dob[0], dob[1]]);
  const de = z > 0 ? 'Сума двох гострих кутів лежить між $0°$ і $180°$' : 'Різниця двох гострих кутів лежить між $-90°$ і $90°$';
  return {
    pytannia: `Кути α і β гострі, $\\tg\\alpha = ${tk(p)}$, $\\tg\\beta = ${tk(q)}$. Скільки градусів у куті $\\alpha ${zn(z)} \\beta$?`,
    vidpovid: t,
    odynytsi: '°',
    nevidome: `$\\alpha ${zn(z)} \\beta$`,
    pidkazka: `Спершу знайди $${duzhka('tg', z, '\\alpha', '\\beta')}$. Потім подумай, між якими числами може лежати цей кут.`,
    rozviazok: `Чисельник: $${tk(p)} ${zn(z)} ${tk(q)} = ${tk(chys)}$. Знаменник: $1 ${zn(-z)} ${tk(p)} \\cdot ${tk(q)} = ${td(znam)}$. Отже, $${duzhka('tg', z, '\\alpha', '\\beta')} = ${texZ(znach('tg', t)!)}$. ${de}, тож це $${t}°$.`,
  };
}

function druhyiTanhens(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, a] = r.peremishaty(TANHENSY).slice(0, 2);
    const z = r.vybir([1, 1, -1] as const);
    // tg(α ± β) = p, tg α = a. Для суми β = (α + β) − α, для різниці β = α − (α − β).
    const b = z > 0 ? tgSumy(p, a, -1) : tgSumy(a, p, -1);
    if (!b || b[0] <= 0 || b[1] > 25) continue;
    const vd = drib(b);
    const [m, s] = z > 0 ? [p, a] : [a, p];
    const chys = skor([m[0] * s[1] - s[0] * m[1], m[1] * s[1]]);
    const znam = skor([m[1] * s[1] + m[0] * s[0], m[1] * s[1]]);
    return {
      pytannia: `$${duzhka('tg', z, '\\alpha', '\\beta')} = ${td(p)}$, $\\tg\\alpha = ${td(a)}$. Знайди $\\tg\\beta$. ${b[1] === 1 ? '' : naprykl(vd)}`.trimEnd(),
      ...vd,
      nevidome: '$\\tg\\beta$',
      pidkazka: z > 0 ? 'Запиши β як різницю: $\\beta = (\\alpha + \\beta) - \\alpha$. Тангенси обох кутів відомі.' : 'Запиши β як різницю: $\\beta = \\alpha - (\\alpha - \\beta)$. Тангенси обох кутів відомі.',
      rozviazok: `$\\beta = ${z > 0 ? '(\\alpha + \\beta) - \\alpha' : '\\alpha - (\\alpha - \\beta)'}$, тож це тангенс різниці. Чисельник: $${td(m)} - ${td(s)} = ${td(chys)}$. Знаменник: $1 + ${td(m)} \\cdot ${td(s)} = ${td(znam)}$. $\\tg\\beta = ${td(chys)} : ${td(znam)} = ${td(b)}$.`,
    };
  }
}

const VYSOKE: [string, string][] = [['вежі', 'верхівку'], ['маяка', 'верхівку'], ['хмарочоса', 'дах'], ['скелі', 'вершину'], ['телевежі', 'верхівку']];
function vezha(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kut = r.vybir([75, 75, 15]);
    const d = kut === 75 ? r.chyslo(6, 60) : 10 * r.chyslo(4, 40);
    const [vid, shcho] = r.vybir(VYSOKE);
    const tg = kut === 75 ? 2 + Math.sqrt(3) : 2 - Math.sqrt(3);
    const v = d * tg;
    // Однаково округлюється і з √3 ≈ 1,73, і з √3 ≈ 1,732, і точно.
    const nabl = (k: number) => Math.round(d * (kut === 75 ? 2 + k : 2 - k));
    const drobova = v - Math.floor(v);
    if (Math.abs(drobova - 0.5) < 0.12 || nabl(1.73) !== Math.round(v) || nabl(1.732) !== Math.round(v)) continue;
    const znak = kut === 75 ? '+' : '-';
    return {
      pytannia: `За ${skilky(d, 'метр', 'метри', 'метрів')} від ${vid} ${shcho} видно під кутом $${kut}°$ до горизонту. На скільки метрів ${shcho === 'дах' ? 'дах вищий' : shcho === 'вершину' ? 'вершина вища' : 'верхівка вища'} за рівень очей? Візьми $\\sqrt{3} \\approx 1{,}73$ і округли до цілих.`,
      vidpovid: Math.round(v),
      odynytsi: 'м',
      pidkazka: `Відстань і висота — катети, тож висота дорівнює $${d}\\tg ${kut}°$. Склади $${kut}°$ із кутів таблиці: $45° ${znak} 30°$.`,
      rozviazok: `$\\tg ${kut}° = ${TG15_KHID[kut]} \\approx ${kut === 75 ? '3{,}73' : '0{,}27'}$. Висота: $${d} \\cdot ${kut === 75 ? '3{,}73' : '0{,}27'} = ${des(d * (kut === 75 ? 373 : 27), 2).replace(',', '{,}')}$, тобто приблизно ${ch(Math.round(v))} м.`,
    };
  }
}

/** Косинуси двох кутів трикутника → функція третього. */
function kutTrykutnyka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [t1, t2] = r.peremishaty(r.vybir(PARY_TRIIOK));
    const zKut = (t: number[]) => {
      const [a, b] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
      return { h: t[2], sin: a, cos: b };
    };
    const [A, B] = [zKut(t1), zKut(t2)];
    const tup = r.shans(0.3);
    if (tup) A.cos = -A.cos;
    const h = A.h * B.h;
    // Сума двох кутів трикутника менша за 180°.
    if (Math.acos(A.cos / A.h) + Math.acos(B.cos / B.h) > Math.PI - 0.05) continue;
    const c = r.vybir(['A', 'B', 'C']);
    const [a, b] = ['A', 'B', 'C'].filter((x) => x !== c);
    const f = r.vybir(FUNKTSII_SC);
    const [p, q] = f === 'sin' ? [A.sin * B.cos, A.cos * B.sin] : [A.sin * B.sin, -A.cos * B.cos];
    if (!(p + q)) continue;
    const v = drib([p + q, h]);
    const [n, d] = skor([p + q, h]);
    return {
      pytannia: `У трикутнику ABC $\\cos ${a} = ${td([A.cos, A.h])}$, $\\cos ${b} = ${td([B.cos, B.h])}$. Знайди $${TEXF[f]} ${c}$. ${naprykl(v)}`,
      ...v,
      nevidome: `$${TEXF[f]} ${c}$`,
      pidkazka: `$${c} = 180° - (${a} + ${b})$, тож $${TEXF[f]} ${c} = ${f === 'sin' ? '' : '-'}${TEXF[f]}(${a} + ${b})$. Синуси кутів трикутника додатні.`,
      rozviazok: `$\\sin ${a} = ${td([A.sin, A.h])}$, $\\sin ${b} = ${td([B.sin, B.h])}$. $${TEXF[f]} ${c} = ${f === 'sin' ? `\\sin(${a} + ${b}) = \\sin ${a}\\cos ${b} + \\cos ${a}\\sin ${b}` : `-\\cos(${a} + ${b}) = \\sin ${a}\\sin ${b} - \\cos ${a}\\cos ${b}`}$. Підставляємо: $\\frac{${p} ${zn(q)} ${Math.abs(q)}}{${h}} = ${td([p + q, h])}${d === h ? '' : ` = ${td([n, d])}`}$.`,
    };
  }
}

/** k(sin x cos 20° + cos x sin 20°) + c: згорнути, а тоді межі синуса. */
function naibilshe(r: Vypadok): TrenZavdannia {
  const [f, z] = [r.vybir(FUNKTSII_SC), r.vybir(ZNAKY)];
  const k = r.chyslo(2, 9);
  const c = r.krim(-6, 6, [0]);
  const a = r.krim(8, 82, [15, 30, 45, 60, 75]);
  const max = r.shans(0.6);
  const v = (max ? k : -k) + c;
  return {
    pytannia: `Яке ${max ? 'найбільше' : 'найменше'} значення має вираз $${k}(${rozklad(f, z, 'x', `${a}°`)}) ${zn(c)} ${Math.abs(c)}$?`,
    vidpovid: ch(v),
    pidkazka: 'Спершу згорни дужку в одну функцію. Між якими числами лежать її значення?',
    rozviazok: `Дужка — це $${duzhka(f, z, 'x', `${a}°`)}$, її значення від $-1$ до $1$. ${max ? 'Найбільше' : 'Найменше'} значення виразу: $${k} \\cdot ${max ? '1' : '(-1)'} ${zn(c)} ${Math.abs(c)} = ${v}$.`,
  };
}

export default {
  rivni: ['знаки, згортання', 'точні значення, дві функції', 'чверті, спрощення, кути'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znakUVikni, kotryiRozklad, zhornutyChysla, zhornutyChysla, kotraFunktsiia, zhornutyBukvy, kutZTablytsi])(r);
    if (riven === 2) return r.vybir([tochne15, tochne15, tanhens15, hostriKuty, hostriKuty, tanhensSumy, zhornutyDrib])(r);
    return r.vybir([zChvertiamy, zChvertiamy, sprostyty, sprostyty, zTablychnym, chuzhaFunktsiia, kutZaTanhensamy, druhyiTanhens, vezha, kutTrykutnyka, naibilshe])(r);
  },
} satisfies Henerator;
