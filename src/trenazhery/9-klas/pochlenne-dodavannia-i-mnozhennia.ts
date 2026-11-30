// Почленне додавання і множення нерівностей (Істер, алгебра 9, § 3): оцінка суми, різниці (навхрест), добутку і
// частки двох чисел, почленне додавання числових нерівностей, «чи правильна нерівність після почленного множення»,
// «x > 3, y > 4 — чи правильно, що xy > 13», оцінка 3a − 2b і p², задачі (периметр, кут трикутника).
import { des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, vd } from '../alhebra.ts';

// Усі межі — у десятих: 25 означає 2,5.
const tD = (x10: number) => tdes(x10, 1);
const vD = (x10: number) => (x10 < 0 ? `(${tD(x10)})` : tD(x10));
const BUKVY: [string, string][] = [['a', 'b'], ['x', 'y'], ['m', 'n'], ['p', 'q'], ['c', 'd']];

/** Два різні числа у порядку зростання (у десятих). */
function promizhok(r: Vypadok, vid: number, do_: number, desiatkovi = false): [number, number] {
  const [p, q] = r.rizni(2, desiatkovi ? vid * 10 : vid, desiatkovi ? do_ * 10 : do_).sort((u, w) => u - w);
  return desiatkovi ? [p, q] : [p * 10, q * 10];
}

/** Завдання «запиши меншу / більшу межу» з віконцем. */
function mezha(r: Vypadok, umova: string, vyraz: string, lo: number, hi: number, pidkazka: string, rozv: string, odynytsi?: string): TrenZavdannia {
  const liva = r.shans();
  const v = liva ? lo : hi;
  return {
    pytannia: `${umova} Запиши ${liva ? 'меншу (ліву)' : 'більшу (праву)'} межу.`,
    vyraz: liva ? `$\\square < ${vyraz} < \\ldots$` : `$\\ldots < ${vyraz} < \\square$`,
    nevidome: '$\\square$',
    vidpovid: des(v, 1),
    odynytsi,
    pidkazka,
    rozviazok: `${rozv} ${liva ? 'Менша' : 'Більша'} межа $${tD(v)}$.`,
  };
}

// ——— Рівень 1 ———

function suma(r: Vypadok): TrenZavdannia {
  const [A, B] = r.vybir(BUKVY);
  const desiatkovi = r.shans(0.3);
  const a = promizhok(r, -8, 12, desiatkovi);
  const b = promizhok(r, -8, 12, desiatkovi);
  const [lo, hi] = [a[0] + b[0], a[1] + b[1]];
  return mezha(
    r,
    `Відомо, що $${tD(a[0])} < ${A} < ${tD(a[1])}$ і $${tD(b[0])} < ${B} < ${tD(b[1])}$. Оціни значення виразу $${A} + ${B}$.`,
    `${A} + ${B}`,
    lo,
    hi,
    'Додай окремо ліві межі й окремо праві.',
    `Додаємо почленно: $${tD(a[0])} + ${vD(b[0])} = ${tD(lo)}$, $${tD(a[1])} + ${vD(b[1])} = ${tD(hi)}$, тож $${tD(lo)} < ${A} + ${B} < ${tD(hi)}$.`,
  );
}

function dobutok(r: Vypadok): TrenZavdannia {
  const [A, B] = r.vybir(BUKVY);
  const [a1, a2] = r.rizni(2, 1, 10).sort((u, w) => u - w);
  const [b1, b2] = r.rizni(2, 1, 12).sort((u, w) => u - w);
  const [lo, hi] = [a1 * b1, a2 * b2];
  return mezha(
    r,
    `Відомо, що $${a1} < ${A} < ${a2}$ і $${b1} < ${B} < ${b2}$. Оціни значення виразу $${A}${B}$.`,
    `${A}${B}`,
    lo * 10,
    hi * 10,
    'Усі межі додатні, тож нерівності можна множити почленно.',
    `Усі частини додатні, множимо почленно: $${a1} \\cdot ${b1} = ${lo}$, $${a2} \\cdot ${b2} = ${hi}$, тож $${lo} < ${A}${B} < ${hi}$.`,
  );
}

// Почленне додавання двох числових нерівностей; на рівні 2 друга записана з протилежним знаком.
function dodatyChyslovi(r: Vypadok, perevernuta: boolean): TrenZavdannia {
  const z = r.vybir(['<', '>']);
  const para = () => {
    const [u, w] = r.rizni(2, -9, 15).sort((x, y) => x - y);
    return z === '<' ? [u, w] : [w, u];
  };
  const [p, q] = para();
  const [s, t] = para();
  const druha = perevernuta ? `${tz(t)} ${z === '<' ? '>' : '<'} ${tz(s)}` : `${tz(s)} ${z} ${tz(t)}`;
  return {
    pytannia: `Додай почленно нерівності $${tz(p)} ${z} ${tz(q)}$ і $${druha}$. Запиши праву частину отриманої нерівності.`,
    vyraz: `$${tz(p + s)} ${z} \\square$`,
    nevidome: '$\\square$',
    vidpovid: tz(q + t).replace('-', '−'),
    pidkazka: perevernuta ? 'Спершу запиши обидві нерівності з однаковим знаком: прочитай другу справа наліво.' : 'Додай ліві частини між собою і праві між собою.',
    rozviazok: `${perevernuta ? `Друга нерівність — це $${tz(s)} ${z} ${tz(t)}$. ` : ''}Ліві частини: $${tz(p)} + ${vd(s)} = ${tz(p + s)}$, праві: $${tz(q)} + ${vd(t)} = ${tz(q + t)}$. Отже, $${tz(p + s)} ${z} ${tz(q + t)}$.`,
  };
}

// ——— Рівень 2 ———

// Різниця — навхрест: найменше a мінус найбільше b.
function riznytsia(r: Vypadok, desiatkovi = false): TrenZavdannia {
  const [A, B] = r.vybir(BUKVY);
  const a = promizhok(r, -6, 15, desiatkovi);
  const b = promizhok(r, -5, 10, desiatkovi);
  const [lo, hi] = [a[0] - b[1], a[1] - b[0]];
  return mezha(
    r,
    `Відомо, що $${tD(a[0])} < ${A} < ${tD(a[1])}$ і $${tD(b[0])} < ${B} < ${tD(b[1])}$. Оціни значення виразу $${A} - ${B}$.`,
    `${A} - ${B}`,
    lo,
    hi,
    `Різниця — це сума $${A} + (-${B})$. Спершу оціни $-${B}$.`,
    `$${tD(-b[1])} < -${B} < ${tD(-b[0])}$. Додаємо почленно: $${tD(a[0])} + ${vD(-b[1])} = ${tD(lo)}$, $${tD(a[1])} + ${vD(-b[0])} = ${tD(hi)}$, тож $${tD(lo)} < ${A} - ${B} < ${tD(hi)}$.`,
  );
}

// Частка додатних чисел — теж навхрест: найменше a ділимо на найбільше b.
function chastka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [A, B] = r.vybir(BUKVY);
    const [b1, b2] = r.rizni(2, 2, 8).sort((u, w) => u - w);
    const lo = r.chyslo(1, 5);
    const a1 = lo * b2;
    const hi = r.chyslo(Math.floor(a1 / b1) + 1, Math.floor(a1 / b1) + 4);
    const a2 = hi * b1;
    if (a2 > 60) continue;
    return mezha(
      r,
      `Відомо, що $${a1} < ${A} < ${a2}$ і $${b1} < ${B} < ${b2}$. Оціни значення виразу $\\frac{${A}}{${B}}$.`,
      `\\frac{${A}}{${B}}`,
      lo * 10,
      hi * 10,
      `Частка — це добуток $${A} \\cdot \\frac{1}{${B}}$. Чим більший знаменник, тим менший дріб.`,
      `$\\frac{1}{${b2}} < \\frac{1}{${B}} < \\frac{1}{${b1}}$. Множимо почленно (усе додатне): найменше $${a1} : ${b2} = ${lo}$, найбільше $${a2} : ${b1} = ${hi}$, тож $${lo} < \\frac{${A}}{${B}} < ${hi}$.`,
    );
  }
}

// Чи отримаємо правильну нерівність, перемноживши почленно? Так — завжди лише для додатних частин.
function chyMnozhyty(r: Vypadok): TrenZavdannia {
  const z = r.vybir(['<', '>']);
  const dodatni = r.shans(0.45);
  const para = (): [number, number] => {
    const [u, w] = r.rizni(2, dodatni ? 1 : -9, dodatni ? 12 : 9).sort((x, y) => x - y);
    return z === '<' ? [u, w] : [w, u];
  };
  let [p, q] = para();
  let [s, t] = para();
  // Без від'ємних чисел у «від'ємному» випадку завдання було б про додатні — перегенеруємо.
  while (!dodatni && Math.min(p, q, s, t) >= 0) [[p, q], [s, t]] = [para(), para()];
  const [L, P] = [p * s, q * t];
  const pravylna = z === '<' ? L < P : L > P;
  return {
    pytannia: `Чи отримаємо правильну нерівність, якщо перемножимо почленно $${tz(p)} ${z} ${tz(q)}$ і $${tz(s)} ${z} ${tz(t)}$?`,
    vidpovid: pravylna ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Перемнож ліві частини, потім праві, і порівняй результати.',
    rozviazok: `$${tz(p)} \\cdot ${vd(s)} = ${tz(L)}$, $${tz(q)} \\cdot ${vd(t)} = ${tz(P)}$. Нерівність $${tz(L)} ${z} ${tz(P)}$ ${pravylna ? 'правильна' : 'неправильна'}.${
      dodatni ? ' Усі частини додатні, тож почленне множення завжди дає правильну нерівність.' : pravylna ? ' Тут пощастило: з від\'ємними числами так буває не завжди.' : ' Почленно множимо лише нерівності з додатними частинами.'
    }`,
  };
}

// x > 3, y > 4: чи правильно, що x + y > k, xy > k? І пастка: x < 3, y < 4 ще не дає xy < 12.
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [A, B] = r.vybir(BUKVY);
  const m = r.chyslo(1, 5);
  const n = r.chyslo(1, Math.min(5, 9 - m));
  const vyd = r.vybir(['suma', 'dobutok', 'suma', 'dobutok', 'menshe'] as const);
  if (vyd === 'menshe') {
    return {
      pytannia: `Відомо, що $${A} < ${m}$ і $${B} < ${n}$. Чи можна стверджувати, що $${A}${B} < ${m * n}$?`,
      vidpovid: 'ні',
      varianty: ['так', 'ні'],
      pidkazka: "Спробуй від'ємні числа.",
      rozviazok: `Ні. Наприклад, $${A} = -10$, $${B} = -10$: обидві умови виконуються, а $${A}${B} = 100$. Почленно множимо лише нерівності з додатними частинами.`,
    };
  }
  const S = vyd === 'suma' ? m + n : m * n;
  const k = S + r.vybir([-2, -1, 0, 1, 2]);
  const tak = k <= S;
  const vyraz = vyd === 'suma' ? `${A} + ${B}` : `${A}${B}`;
  const dia = vyd === 'suma' ? `$${m} + ${n} = ${S}$` : `$${m} \\cdot ${n} = ${S}$`;
  const [x, y] = [10 * m + 1, 10 * n + 1];
  const kontr = vyd === 'suma' ? `$${tD(x)} + ${tD(y)} = ${tD(x + y)}$` : `$${tD(x)} \\cdot ${tD(y)} = ${tdes(x * y, 2)}$`;
  return {
    pytannia: `Відомо, що $${A} > ${m}$ і $${B} > ${n}$. Чи правильне твердження $${vyraz} > ${k}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Що дає почленне ${vyd === 'suma' ? 'додавання' : 'множення'} нерівностей? Порівняй це число з ${k}.`,
    rozviazok: tak
      ? `Так. ${vyd === 'suma' ? 'Додаємо' : 'Множимо (усе додатне)'} почленно: ${dia}, тож $${vyraz} > ${S}$${k < S ? `, а $${S} > ${k}$` : ''}.`
      : `Ні. Почленно отримуємо лише $${vyraz} > ${S}$. Наприклад, $${A} = ${tD(x)}$, $${B} = ${tD(y)}$ дають ${kontr}, і це не більше за $${k}$.`,
  };
}

// ——— Рівень 3 ———

// Оцінка ma + nb: кожен доданок окремо (з від'ємним множником межі міняються місцями), потім додаємо.
function liniina(r: Vypadok): TrenZavdannia {
  const [A, B] = r.vybir(BUKVY);
  const m = r.chyslo(1, 4);
  const n = r.krim(-4, 4, [0]);
  const a = promizhok(r, -4, 10);
  const b = promizhok(r, -3, 8);
  const ozinka = (k: number, p: [number, number]): [number, number] => (k > 0 ? [k * p[0], k * p[1]] : [k * p[1], k * p[0]]);
  const [ma, nb] = [ozinka(m, a), ozinka(n, b)];
  const [lo, hi] = [ma[0] + nb[0], ma[1] + nb[1]];
  const chlen = (k: number, v: string) => (k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`);
  const vyraz = `${chlen(m, A)} ${n < 0 ? '-' : '+'} ${chlen(Math.abs(n), B)}`;
  return mezha(
    r,
    `Відомо, що $${tD(a[0])} < ${A} < ${tD(a[1])}$ і $${tD(b[0])} < ${B} < ${tD(b[1])}$. Оціни значення виразу $${vyraz}$.`,
    vyraz,
    lo,
    hi,
    `Оціни окремо $${chlen(m, A)}$ і $${chlen(n, B)}$, потім додай почленно.${n < 0 ? " Множник від'ємний — межі поміняються місцями." : ''}`,
    `$${tD(ma[0])} < ${chlen(m, A)} < ${tD(ma[1])}$, $${tD(nb[0])} < ${chlen(n, B)} < ${tD(nb[1])}$. Додаємо почленно: $${tD(ma[0])} + ${vD(nb[0])} = ${tD(lo)}$, $${tD(ma[1])} + ${vD(nb[1])} = ${tD(hi)}$.`,
  );
}

// p² чи p³ для додатних меж.
function stepin(r: Vypadok): TrenZavdannia {
  const v = r.vybir(['p', 'a', 'x', 'm']);
  const n = r.shans(0.75) ? 2 : 3;
  const [p1, p2] = r.rizni(2, 1, n === 2 ? 12 : 6).sort((u, w) => u - w);
  const [lo, hi] = [p1 ** n, p2 ** n];
  return mezha(
    r,
    `Відомо, що $${p1} < ${v} < ${p2}$. Оціни значення виразу $${v}^${n}$.`,
    `${v}^${n}`,
    lo * 10,
    hi * 10,
    `Межі додатні, тож нерівність можна почленно помножити саму на себе ${n === 2 ? 'один раз' : 'двічі'}.`,
    `Усі частини додатні: $${p1}^${n} = ${lo}$, $${p2}^${n} = ${hi}$, тож $${lo} < ${v}^${n} < ${hi}$.`,
  );
}

// Задачі: периметр прямокутника, тасьма для рівнобедреного трикутника, третій кут трикутника.
function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['priamokutnyk', 'trykutnyk', 'kut'] as const);
  if (vyd === 'priamokutnyk') {
    const a = promizhok(r, 1.5, 4, true); // 1,5–4 км
    const b = promizhok(r, 1.5, 4, true);
    const [lo, hi] = [2 * (a[0] + b[0]), 2 * (a[1] + b[1])];
    return mezha(
      r,
      `Поле має форму прямокутника зі сторонами $a$ км і $b$ км, причому $${tD(a[0])} < a < ${tD(a[1])}$, $${tD(b[0])} < b < ${tD(b[1])}$. Оціни периметр $P$ поля.`,
      'P',
      lo,
      hi,
      'P = 2(a + b): спершу оціни a + b.',
      `$${tD(a[0])} + ${tD(b[0])} = ${tD(a[0] + b[0])}$, $${tD(a[1])} + ${tD(b[1])} = ${tD(a[1] + b[1])}$; множимо на $2$: $${tD(lo)} < P < ${tD(hi)}$.`,
      'км',
    );
  }
  if (vyd === 'trykutnyk') {
    const x = promizhok(r, 6, 16);
    const y = promizhok(r, 6, 14);
    const [lo, hi] = [x[0] + 2 * y[0], x[1] + 2 * y[1]];
    return mezha(
      r,
      `Елемент вишивки має форму рівнобедреного трикутника з основою $x$ см і бічною стороною $y$ см, причому $${tD(x[0])} < x < ${tD(x[1])}$, $${tD(y[0])} < y < ${tD(y[1])}$. Оціни, скільки сантиметрів тасьми $P$ треба, щоб обшити його по краю.`,
      'P',
      lo,
      hi,
      'P = x + 2y: спершу оціни 2y.',
      `$${tD(2 * y[0])} < 2y < ${tD(2 * y[1])}$. Додаємо: $${tD(x[0])} + ${tD(2 * y[0])} = ${tD(lo)}$, $${tD(x[1])} + ${tD(2 * y[1])} = ${tD(hi)}$.`,
      'см',
    );
  }
  const B = promizhok(r, 30, 70);
  const C = promizhok(r, 30, 70);
  const [lo, hi] = [1800 - B[1] - C[1], 1800 - B[0] - C[0]];
  return mezha(
    r,
    `У трикутнику $ABC$ відомо, що $${tD(B[0])}° < \\angle B < ${tD(B[1])}°$ і $${tD(C[0])}° < \\angle C < ${tD(C[1])}°$. Оціни кут $A$.`,
    '\\angle A',
    lo,
    hi,
    '∠A = 180° − (∠B + ∠C). Спершу оціни суму ∠B + ∠C.',
    `$${tD(B[0])} + ${tD(C[0])} = ${tD(B[0] + C[0])}$, $${tD(B[1])} + ${tD(C[1])} = ${tD(B[1] + C[1])}$. Віднімаємо від $180$ навхрест: $180 - ${tD(B[1] + C[1])} = ${tD(lo)}$, $180 - ${tD(B[0] + C[0])} = ${tD(hi)}$.`,
    '°',
  );
}

export default {
  rivni: ['сума і добуток', 'різниця, частка, пастки', 'вирази і задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([suma, dobutok, (x: Vypadok) => dodatyChyslovi(x, false)])(r);
    if (riven === 2)
      return r.vybir([(x: Vypadok) => riznytsia(x), chastka, chyMnozhyty, tverdzhennia, (x: Vypadok) => dodatyChyslovi(x, true)])(r);
    return r.vybir([liniina, stepin, zadacha, (x: Vypadok) => riznytsia(x, true)])(r);
  },
} satisfies Henerator;
