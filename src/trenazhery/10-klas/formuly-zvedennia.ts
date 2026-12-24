// Формули зведення (Істер, алгебра 10, § 11): чверть кута 90° · k ± α, знак і назва функції, готова формула, гострий «двійник»;
// точні значення тупих і більших кутів, радіани, рівності з мінусом, повні оберти й від'ємні кути, значення за відомим sin α;
// спрощення дробів і сум, квадрати й добутки без калькулятора, кут за чвертю, кути трикутника, котра рівність правильна.
import { ch, des, rivnyiDrib, tdes, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { bezObertiv, chvert, FUNKTSII, knopkaZ, knopkyZ, KUTY_ZVEDENNIA, racionalne, RYMSKI, TEXF, texFn, texPi, texZ, vidpovidZ, znach, zvesty, type Fn, type KutZvedennia } from '../tochni.ts';

type SC = 'sin' | 'cos';
const NAZVY: Record<Fn, string> = { sin: 'синус', cos: 'косинус', tg: 'тангенс', ctg: 'котангенс' };
const PI_KUT: Record<number, string> = { 90: '\\frac{\\pi}{2}', 180: '\\pi', 270: '\\frac{3\\pi}{2}', 360: '2\\pi' };
const zn = (z: number) => (z > 0 ? '' : '-');
/** Аргумент для формули: «90° + \alpha» або «\frac{\pi}{2} + \alpha». */
const texKut = (k: KutZvedennia, pi = false, a = '\\alpha') => `${pi ? PI_KUT[k.vid] : `${k.vid}°`} ${k.znak > 0 ? '+' : '-'} ${a}`;
/** Функція від дужки: «\sin(90° + \alpha)», «\cos\left(\frac{\pi}{2} - \alpha\right)». */
const texF = (f: Fn, k: KutZvedennia, pi = false) => (pi && k.vid % 180 ? `${TEXF[f]}\\left(${texKut(k, true)}\\right)` : `${TEXF[f]}(${texKut(k, pi)})`);
const fa = (f: Fn) => `${TEXF[f]}\\alpha`;
const zavzhdy = (k: KutZvedennia) => k.vid % 180 === 0;
/** «від 90° назва змінюється: синус на косинус» */
const proNazvu = (f: Fn, k: KutZvedennia, pi = false) => {
  const vid = pi ? `$${PI_KUT[k.vid]}$` : `${k.vid}°`;
  return zavzhdy(k) ? `від ${vid} назва та сама` : `від ${vid} назва змінюється: ${NAZVY[f]} на ${NAZVY[zvesty(f, k).f]}`;
};
const proZnak = (f: Fn, k: KutZvedennia) => {
  const z = zvesty(f, k);
  return `${RYMSKI[z.chvert]} чверть, ${NAZVY[f]} там ${z.znak > 0 ? 'додатний' : "від'ємний"}`;
};
/** Кнопки: функція і «співфункція» з обома знаками. */
const knopkyF = (f: Fn): string[] => {
  const [a, b] = f === 'sin' || f === 'cos' ? (['sin', 'cos'] as const) : (['tg', 'ctg'] as const);
  return [a, b].flatMap((x) => [`$${fa(x)}$`, `$-${fa(x)}$`]);
};
const vypadkovyi = (r: Vypadok) => r.vybir(KUTY_ZVEDENNIA);

// ——— Рівень 1 ———

function chvertKuta(r: Vypadok): TrenZavdannia {
  const k = r.shans(0.85) ? vypadkovyi(r) : { vid: 360, znak: 1 as const };
  const pi = r.shans(0.35);
  const a = r.vybir(['\\alpha', '\\alpha', '\\beta', '\\varphi']);
  const litera = { '\\alpha': 'α', '\\beta': 'β', '\\varphi': 'φ' }[a];
  const q = chvert(k.vid + k.znak * 45);
  const de: Record<number, string> = { 90: 'угорі', 180: 'ліворуч', 270: 'внизу', 360: 'праворуч' };
  return {
    pytannia: `${litera} — гострий кут. У якій чверті стоїть точка кута $${texKut(k, pi, a)}$?`,
    vidpovid: RYMSKI[q],
    varianty: RYMSKI.slice(1),
    pidkazka: `Точка кута ${pi ? `$${PI_KUT[k.vid]}$` : `${k.vid}°`} — ${de[k.vid]} на осі. ${k.znak > 0 ? 'Поверни від неї вперед, проти годинникової стрілки.' : 'Поверни від неї назад, за годинниковою стрілкою.'}`,
    rozviazok: `Від ${pi ? `$${PI_KUT[k.vid]}$` : `${k.vid}°`} (${de[k.vid]} на осі) ідемо ${k.znak > 0 ? 'вперед' : 'назад'} на гострий кут і потрапляємо в ${RYMSKI[q]} чверть.`,
  };
}

function znakPochatkovoi(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const k = vypadkovyi(r);
  const z = zvesty(f, k);
  return {
    pytannia: 'α — гострий кут. Який знак має це значення?',
    vyraz: `$${texF(f, k, r.shans(0.3) && zavzhdy(k))}$`,
    vidpovid: z.znak > 0 ? 'плюс' : 'мінус',
    varianty: ['плюс', 'мінус'],
    pidkazka: `Знайди чверть. ${f === 'sin' ? 'Синус — це висота точки: угорі чи внизу?' : f === 'cos' ? 'Косинус — зміщення вбік: праворуч чи ліворуч?' : 'Тангенс і котангенс додатні, коли координати одного знака.'}`,
    rozviazok: `${proZnak(f, k)}.`,
  };
}

function chyZminytsia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const k = vypadkovyi(r);
  const pi = r.shans(0.35);
  const ko = { sin: 'cos', cos: 'sin', tg: 'ctg', ctg: 'tg' }[f] as Fn;
  const lyshytsia = `лишиться ${NAZVY[f]}`;
  const zminytsia = `зміниться на ${NAZVY[ko]}`;
  return {
    pytannia: `Зводимо $${texF(f, k, pi)}$ до функції кута α. Що буде з назвою?`,
    vidpovid: zavzhdy(k) ? lyshytsia : zminytsia,
    varianty: r.peremishaty([lyshytsia, zminytsia]),
    pidkazka: 'Від якої осі відкладено α? Уздовж вертикальної кінь киває «так, міняємо», уздовж горизонтальної хитає головою «ні».',
    rozviazok: zavzhdy(k)
      ? `$${pi ? PI_KUT[k.vid] : `${k.vid}°`}$ — на горизонтальній осі, трикутник лише перевертається. Назва та сама: ${NAZVY[f]}.`
      : `$${pi ? PI_KUT[k.vid] : `${k.vid}°`}$ — на вертикальній осі, трикутник стає сторч, катети міняються. Замість «${NAZVY[f]}» буде «${NAZVY[ko]}».`,
  };
}

/** Уся формула: чверть, знак, назва. */
function formula(r: Vypadok, pi = false): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const k = vypadkovyi(r);
  const z = zvesty(f, k);
  return {
    pytannia: 'Зведи до функції кута α.',
    vyraz: `$${texF(f, k, pi)}$`,
    vidpovid: `$${zn(z.znak)}${fa(z.f)}$`,
    varianty: r.peremishaty(knopkyF(f)),
    pidkazka: `Уяви, що α — гострий. Яка це чверть? Який знак має в ній ${NAZVY[f]}? Чи змінюється назва від ${pi ? `$${PI_KUT[k.vid]}$` : `${k.vid}°`}?`,
    rozviazok: `${proZnak(f, k)}; ${proNazvu(f, k, pi)}. Отже, $${texF(f, k, pi)} = ${zn(z.znak)}${fa(z.f)}$.`,
  };
}
const formulaPi = (r: Vypadok) => formula(r, true);

/** sin 160° = sin □° — гострий двійник без мінуса. */
function dviinyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = r.vybir(FUNKTSII);
    const k = vypadkovyi(r);
    const z = zvesty(f, k);
    if (z.znak < 0 || (k.vid === 90 && k.znak < 0 && r.shans())) continue;
    const a = r.krim(4, 86, [45]);
    const kut = k.vid + k.znak * a;
    return {
      pytannia: 'Який гострий кут у віконці?',
      vyraz: `$${texFn(f, `${kut}°`)} = ${TEXF[z.f]}\\square°$`,
      vidpovid: a,
      odynytsi: '°',
      pidkazka: zavzhdy(k) ? `Назва та сама, тож відкладай від горизонтальної осі: ${k.vid}° ${k.znak > 0 ? '+' : '−'} □°.` : `Назва змінилася, тож відкладай від вертикальної осі: ${k.vid}° ${k.znak > 0 ? '+' : '−'} □°.`,
      rozviazok: `$${kut}° = ${k.vid}° ${k.znak > 0 ? '+' : '-'} ${a}°$. ${proZnak(f, k)}; ${proNazvu(f, k)}. $${texFn(f, `${kut}°`)} = ${texFn(z.f, `${a}°`)}$.`,
    };
  }
}

// ——— Рівень 2 ———

/** Кут від 90° до 360° → запис від горизонтальної осі (там таблиця впізнається одразу). */
function rozklasty(kut: number): { k: KutZvedennia; a: number } {
  const vid = kut < 270 ? 180 : 360;
  return { k: { vid, znak: kut < vid ? -1 : 1 }, a: Math.abs(kut - vid) };
}
const VELYKI = [120, 135, 150, 210, 225, 240, 300, 315, 330];

/** Хід розв'язання для точного значення: «210° = 180° + 30°. III чверть, …: cos 210° = −cos 30° = −√3/2». */
function khid(f: Fn, kut: number, arh: (g: number) => string) {
  const { k, a } = rozklasty(kut);
  const z = zvesty(f, k);
  const v = znach(f, kut)!;
  return `$${arh(kut)} = ${arh(k.vid)} ${k.znak > 0 ? '+' : '-'} ${arh(a)}$. ${proZnak(f, k)}; від $${arh(k.vid)}$ назва та сама. $${texFn(f, arh(kut))} = ${zn(z.znak)}${texFn(f, arh(a))} = ${texZ(v)}$.`;
}

function tochne(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const kut = r.vybir(VELYKI);
  const pi = r.shans(0.45);
  const arh = (g: number) => (pi ? texPi(g) : `${g}°`);
  const v = znach(f, kut)!;
  const chyslom = racionalne(v);
  return {
    pytannia: 'Знайди значення.',
    vyraz: `$${texFn(f, arh(kut))} =$`,
    vidpovid: chyslom ? vidpovidZ(v) : knopkaZ(v),
    ...(chyslom ? {} : { varianty: knopkyZ(r, v) }),
    pidkazka: `Запиши кут через $${arh(rozklasty(kut).k.vid)}$ і гострий кут, далі — чверть, знак, назва.`,
    rozviazok: khid(f, kut, arh),
  };
}

/** Повні оберти й мінус: спершу парність, потім 360°, потім формула. */
function velykyiKut(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const osnova = r.vybir(VELYKI);
  const n = r.vybir([-2, -1, 1, 1, 2, 3]);
  const kut = osnova + 360 * n;
  const v = znach(f, kut)!;
  const chyslom = racionalne(v);
  return {
    pytannia: 'Знайди значення.',
    vyraz: `$${texFn(f, `${kut}°`)} =$`,
    vidpovid: chyslom ? vidpovidZ(v) : knopkaZ(v),
    ...(chyslom ? {} : { varianty: knopkyZ(r, v) }),
    pidkazka: `${n > 0 ? 'Відкинь повні оберти' : 'Додай повні оберти'} по 360°, щоб кут став від 0° до 360°. Далі — чверть, знак, назва.`,
    rozviazok: `${bezObertiv(kut)}. ${khid(f, osnova, (g) => `${g}°`)}`,
  };
}

/** sin 200° = −cos □°: знак уже стоїть, шукаємо кут. */
function dviinykZMinusom(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = r.vybir(FUNKTSII);
    const k = vypadkovyi(r);
    const z = zvesty(f, k);
    if (z.znak > 0) continue;
    const a = r.krim(4, 86, [45]);
    const kut = k.vid + k.znak * a;
    return {
      pytannia: 'Який гострий кут у віконці?',
      vyraz: `$${texFn(f, `${kut}°`)} = -${TEXF[z.f]}\\square°$`,
      vidpovid: a,
      odynytsi: '°',
      pidkazka: zavzhdy(k) ? 'Назва та сама — кут відкладено від горизонтальної осі, тобто від 180° або 360°.' : 'Назва змінилася — кут відкладено від вертикальної осі, тобто від 90° або 270°.',
      rozviazok: `$${kut}° = ${k.vid}° ${k.znak > 0 ? '+' : '-'} ${a}°$. ${proZnak(f, k)}; ${proNazvu(f, k)}. $${texFn(f, `${kut}°`)} = -${texFn(z.f, `${a}°`)}$.`,
    };
  }
}

/** sin α = 0,3 → cos(90° + α): чверть кута α не потрібна. */
function zaVidomym(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FUNKTSII);
  const k = vypadkovyi(r);
  const z = zvesty(f, k);
  const tangens = f === 'tg' || f === 'ctg';
  const v = (tangens ? r.krim(2, 45, [10, 20, 30, 40]) : r.chyslo(1, 9)) * (r.shans(0.7) ? 1 : -1); // десяті
  const pi = r.shans(0.4);
  const rez = z.znak * v;
  return {
    pytannia: `$${fa(z.f)} = ${tdes(v, 1)}$. Знайди $${texF(f, k, pi)}$.`,
    vidpovid: des(rez, 1),
    pidkazka: 'Спершу зведи вираз до функції кута α, а потім підстав відоме число.',
    rozviazok: `${proZnak(f, k)} (для гострого α); ${proNazvu(f, k, pi)}. $${texF(f, k, pi)} = ${zn(z.znak)}${fa(z.f)}$, тож це $${tdes(rez, 1)}$.`,
  };
}

// ——— Рівень 3 ———

/** Дріб із двох зведених функцій: лишається 1 або −1. */
function odynytsiaChyMinus(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f, g] = [r.vybir(FUNKTSII), r.vybir(FUNKTSII)];
    const [k, m] = [vypadkovyi(r), vypadkovyi(r)];
    const [a, b] = [zvesty(f, k), zvesty(g, m)];
    if (a.f !== b.f || (f === g && k === m)) continue;
    const pi = r.shans(0.5);
    const n = r.chyslo(1, 6);
    const rez = n * a.znak * b.znak;
    const nT = n === 1 ? '' : String(n);
    return {
      pytannia: 'Спрости вираз.',
      vyraz: `$\\frac{${nT}${texF(f, k, pi)}}{${texF(g, m, pi)}} =$`,
      vidpovid: ch(rez),
      pidkazka: 'Зведи чисельник і знаменник окремо: чверть, знак, назва. Потім скороти.',
      rozviazok: `$${texF(f, k, pi)} = ${zn(a.znak)}${fa(a.f)}$, $${texF(g, m, pi)} = ${zn(b.znak)}${fa(b.f)}$. Після скорочення лишається $${rez}$.`,
    };
  }
}

/** m·f(…) + n·g(…) → коефіцієнт при одній функції. */
function suma(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f, g] = [r.vybir(FUNKTSII), r.vybir(FUNKTSII)];
    const [k, m] = [vypadkovyi(r), vypadkovyi(r)];
    const [a, b] = [zvesty(f, k), zvesty(g, m)];
    if (a.f !== b.f || (f === g && k === m)) continue;
    const [p, q] = [r.chyslo(1, 7), r.chyslo(1, 7)];
    const c = p * a.znak + q * b.znak;
    const kf = (n: number) => (n === 1 ? '' : String(n));
    const kz = (n: number) => (n === 1 ? '' : n === -1 ? '-' : String(n));
    return {
      pytannia: `Спрости вираз $${kf(p)}${texF(f, k)} + ${kf(q)}${texF(g, m)}$ і запиши його як $\\square ${fa(a.f)}$. Яке число у віконці?`,
      vidpovid: ch(c),
      pidkazka: `Зведи кожен доданок до $${fa(a.f)}$, а потім додай коефіцієнти, зважаючи на знаки.`,
      rozviazok: `$${texF(f, k)} = ${zn(a.znak)}${fa(a.f)}$, $${texF(g, m)} = ${zn(b.znak)}${fa(b.f)}$. Коефіцієнти: $${p * a.znak} ${b.znak > 0 ? '+' : '-'} ${q} = ${c}$. ${c ? `Вираз дорівнює $${kz(c)}${fa(a.f)}$.` : 'Доданки взаємно знищилися.'}`,
    };
  }
}

/** Квадрати двох різних кутів складаються в одиницю; добуток тангенсів — ±1. */
function bezKalkuliatora(r: Vypadok): TrenZavdannia {
  const a = r.krim(5, 40, [30]);
  if (r.shans(0.55)) {
    const f = r.vybir(['sin', 'cos'] as const);
    const k = r.vybir(KUTY_ZVEDENNIA.filter((x) => x.vid % 180 !== 0));
    const kut = k.vid + k.znak * a;
    const n = r.chyslo(2, 9);
    const z = zvesty(f, k);
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `$${n}\\,(${TEXF[f]}^2 ${a}° + ${TEXF[f]}^2 ${kut}°) =$`,
      vidpovid: n,
      pidkazka: `Запиши ${kut}° як ${k.vid}° ${k.znak > 0 ? '+' : '−'} ${a}° і зведи до кута ${a}°. Мінус у квадраті зникне.`,
      rozviazok: `$${texFn(f, `${kut}°`)} = ${zn(z.znak)}${texFn(z.f, `${a}°`)}$, тож у дужках $${TEXF[f]}^2 ${a}° + ${TEXF[z.f]}^2 ${a}° = 1$. Відповідь: ${n} · 1 = ${n}.`,
    };
  }
  const f = r.vybir(['tg', 'ctg'] as const);
  const k = r.vybir(KUTY_ZVEDENNIA.filter((x) => x.vid % 180 !== 0));
  const kut = k.vid + k.znak * a;
  const z = zvesty(f, k);
  const n = r.chyslo(2, 9);
  return {
    pytannia: 'Обчисли без калькулятора.',
    vyraz: `$${n}${texFn(f, `${a}°`)} \\cdot ${texFn(f, `${kut}°`)} =$`,
    vidpovid: ch(z.znak * n),
    pidkazka: `Зведи ${f} ${kut}° до кута ${a}°. Чому дорівнює добуток тангенса й котангенса одного кута?`,
    rozviazok: `$${texFn(f, `${kut}°`)} = ${zn(z.znak)}${texFn(z.f, `${a}°`)}$, а $${texFn(f, `${a}°`)} \\cdot ${texFn(z.f, `${a}°`)} = 1$. Відповідь: ${n} · ${z.znak < 0 ? '(−1)' : '1'} = ${ch(z.znak * n)}.`,
  };
}

const TRIIKY = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
/** Синус і чверть → зведена функція: ще й співвідношення з § 10. */
function zaChvertiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = r.vybir(TRIIKY);
    const [s, c] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
    const q = r.vybir([2, 3, 4]);
    const zna = { sin: (q <= 2 ? 1 : -1) * s, cos: (q === 4 ? 1 : -1) * c };
    const [vid, sh] = r.vybir<[SC, SC]>([['sin', 'cos'], ['cos', 'sin']]);
    const f = r.vybir(['sin', 'cos'] as const);
    const k = vypadkovyi(r);
    const z = zvesty(f, k);
    if (z.f !== sh) continue; // відповідь — саме та функція, якої не дано
    const n = z.znak * zna[sh];
    const d = (x: number) => `${x < 0 ? '-' : ''}\\frac{${Math.abs(x)}}{${t[2]}}`;
    const vidpovid = vidpovidDrib(n, t[2]).slice(0, 1);
    const perevirka = rivnyiDrib(n, t[2]);
    return {
      pytannia: `$${fa(vid)} = ${d(zna[vid])}$, α — кут ${RYMSKI[q]} чверті. Знайди $${texF(f, k)}$. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
      vidpovid,
      perevirka,
      pokaz: `$${tvidpovidDrib(n, t[2], false)}$`,
      pidkazka: `Спершу зведи вираз до функції кута α. Потім знайди її через $\\sin^2\\alpha + \\cos^2\\alpha = 1$ і вибери знак за чвертю.`,
      rozviazok: `$${texF(f, k)} = ${zn(z.znak)}${fa(sh)}$. $${TEXF[sh]}^2\\alpha = 1 - \\frac{${zna[vid] ** 2}}{${t[2] ** 2}} = \\frac{${zna[sh] ** 2}}{${t[2] ** 2}}$, у ${RYMSKI[q]} чверті $${fa(sh)} = ${d(zna[sh])}$. ${z.znak > 0 ? 'Це і є відповідь.' : `Зі знаком «мінус» перед функцією дістаємо $${d(n)}$.`}`,
    };
  }
}

/** Кути трикутника й чотирикутника: сума 180°, половина — 90°. */
function kutyFihury(r: Vypadok): TrenZavdannia {
  const typ = r.chyslo(0, 2);
  if (typ === 0) {
    const f = r.vybir(FUNKTSII);
    const tangens = f === 'tg' || f === 'ctg';
    // Кут трикутника: синус додатний завжди, решта — будь-якого знака.
    const v = (tangens ? r.krim(2, 35, [10, 20, 30]) : r.chyslo(1, 9)) * (f !== 'sin' && r.shans(0.35) ? -1 : 1);
    const rez = f === 'sin' ? v : -v;
    const [a, b, c] = r.peremishaty(['A', 'B', 'C']);
    return {
      pytannia: `A, B, C — кути трикутника, $${TEXF[f]} ${c} = ${tdes(v, 1)}$. Знайди $${TEXF[f]}(${[a, b].sort().join(' + ')})$.`,
      vidpovid: des(rez, 1),
      pidkazka: 'Сума кутів трикутника — 180°. Вирази з неї суму двох кутів.',
      rozviazok: `$${[a, b].sort().join(' + ')} = 180° - ${c}$, тож $${TEXF[f]}(180° - ${c}) = ${f === 'sin' ? '' : '-'}${TEXF[f]} ${c}$, і це $${tdes(rez, 1)}$.`,
    };
  }
  if (typ === 1) {
    const [f, g] = r.vybir<[Fn, Fn]>([['sin', 'cos'], ['cos', 'sin'], ['tg', 'ctg'], ['ctg', 'tg']]);
    const v = f === 'tg' || f === 'ctg' ? r.krim(2, 35, [10, 20, 30]) : r.chyslo(1, 9);
    const [a, b, c] = r.peremishaty(['A', 'B', 'C']);
    const s = [a, b].sort().join(' + ');
    return {
      pytannia: `A, B, C — кути трикутника, $${TEXF[g]}\\frac{${c}}{2} = ${tdes(v, 1)}$. Знайди $${TEXF[f]}\\frac{${s}}{2}$.`,
      vidpovid: des(v, 1),
      pidkazka: 'Половина суми всіх кутів трикутника — 90°.',
      rozviazok: `$\\frac{${s}}{2} = 90° - \\frac{${c}}{2}$, від 90° назва змінюється, знак — плюс: $${TEXF[f]}\\frac{${s}}{2} = ${TEXF[g]}\\frac{${c}}{2}$, і це $${tdes(v, 1)}$.`,
    };
  }
  const f = r.vybir(['cos', 'tg', 'ctg', 'sin'] as const);
  const tangens = f === 'tg' || f === 'ctg';
  const v = (tangens ? r.krim(2, 35, [10, 20, 30]) : r.chyslo(1, 9)) * (f !== 'sin' && r.shans(0.35) ? -1 : 1);
  const rez = f === 'sin' ? v : -v;
  const [x, y] = r.vybir([['A', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'B']]);
  return {
    pytannia: `Чотирикутник ABCD вписано в коло, $${TEXF[f]} ${x} = ${tdes(v, 1)}$. Знайди $${TEXF[f]} ${y}$.`,
    vidpovid: des(rez, 1),
    pidkazka: 'Сума протилежних кутів вписаного чотирикутника — 180°.',
    rozviazok: `$${y} = 180° - ${x}$, тож $${TEXF[f]} ${y} = ${TEXF[f]}(180° - ${x}) = ${f === 'sin' ? '' : '-'}${TEXF[f]} ${x}$, і це $${tdes(rez, 1)}$.`,
  };
}

/** Одна правильна рівність серед типових помилок: знак нової функції, назва не там, «мінус винесли». */
function kotraRivnist(r: Vypadok): TrenZavdannia {
  const pi = r.shans(0.4);
  const zapys = (f: Fn, k: KutZvedennia, z: number, g: Fn) => `$${texF(f, k, pi)} = ${zn(z)}${fa(g)}$`;
  const ko = (f: Fn): Fn => ({ sin: 'cos', cos: 'sin', tg: 'ctg', ctg: 'tg' })[f] as Fn;
  const kuty = r.peremishaty([...KUTY_ZVEDENNIA]).slice(0, 4);
  const spysok = kuty.map((k, i) => {
    const f = r.vybir(FUNKTSII);
    const z = zvesty(f, k);
    if (!i) return { t: zapys(f, k, z.znak, z.f), f, k };
    return { t: r.shans(0.6) ? zapys(f, k, -z.znak, z.f) : zapys(f, k, z.znak, ko(z.f)), f, k };
  });
  const [prav] = spysok;
  return {
    pytannia: 'Котра рівність правильна для всіх допустимих α?',
    vidpovid: prav.t,
    varianty: r.peremishaty(spysok.map((x) => x.t)),
    pidkazka: 'У кожній перевір спершу знак початкової функції в її чверті, а потім назву.',
    rozviazok: `Правильна ${prav.t}: ${proZnak(prav.f, prav.k)}; ${proNazvu(prav.f, prav.k, pi)}.`,
  };
}

export default {
  rivni: ['чверть, знак, назва', 'точні значення, радіани', 'спрощення, трикутники'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([chvertKuta, znakPochatkovoi, chyZminytsia, formula, formula, dviinyk])(r);
    if (riven === 2) return r.vybir([tochne, tochne, velykyiKut, dviinykZMinusom, zaVidomym, formulaPi])(r);
    return r.vybir([odynytsiaChyMinus, suma, bezKalkuliatora, zaChvertiu, kutyFihury, kotraRivnist])(r);
  },
} satisfies Henerator;
