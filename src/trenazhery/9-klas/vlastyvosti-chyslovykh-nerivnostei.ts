// Властивості числових нерівностей (Істер, алгебра 9, § 2): що стається зі знаком, коли до обох частин додаємо число
// або множимо їх на додатне чи від'ємне число (числами і буквами), транзитивність, обернені числа, порівняння з нулем,
// оцінювання значення виразу kx + c, 1/x і задачі на оцінку (периметр, маса одного мішка).
import { ch, des, nsk, tdes, vidpovidDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, vd } from '../alhebra.ts';

const ZNAKY = ['<', '=', '>'];
const protylezhnyi = (z: string) => (z === '<' ? '>' : '<');
const BUKVY: [string, string][] = [['m', 'n'], ['a', 'b'], ['x', 'y'], ['p', 'q'], ['c', 'd']];

// ——— Рівень 1 і 2 ———

// Числова нерівність: до обох частин додали число / помножили на число. Відповідь — знак між результатами.
function chyslova(r: Vypadok, lyshVidiemni = false): TrenZavdannia {
  const dia = lyshVidiemni ? r.vybir(['·', ':'] as const) : r.vybir(['+', '−', '·', '·', ':'] as const);
  let p: number;
  if (dia === '+') p = r.krim(-9, 9, [0]);
  else if (dia === '−') p = r.chyslo(1, 9);
  else p = lyshVidiemni ? -r.chyslo(1, 5) : r.krim(-5, 5, [0, 1]);
  const m = dia === ':' ? Math.abs(p) : 1;
  const [a, b] = r.rizni(2, -12, 12).map((x) => x * m);
  const z = a < b ? '<' : '>';
  const zrobyty = (x: number) => (dia === '+' ? x + p : dia === '−' ? x - p : dia === '·' ? x * p : x / p);
  const [ra, rb] = [zrobyty(a), zrobyty(b)];
  const z2 = ra < rb ? '<' : '>';
  const tekstDii =
    dia === '+'
      ? `До обох частин нерівності $${tz(a)} ${z} ${tz(b)}$ додали $${tz(p)}$.`
      : dia === '−'
        ? `Від обох частин нерівності $${tz(a)} ${z} ${tz(b)}$ відняли $${p}$.`
        : `Обидві частини нерівності $${tz(a)} ${z} ${tz(b)}$ ${dia === '·' ? 'помножили' : 'поділили'} на $${tz(p)}$.`;
  const op = dia === '·' ? '\\cdot' : dia === ':' ? ':' : dia === '+' ? '+' : '-';
  const zminyvsia = (dia === '·' || dia === ':') && p < 0;
  return {
    pytannia: `${tekstDii} Який знак буде між отриманими числами?`,
    vyraz: `$${tz(ra)}$ \\square $${tz(rb)}$`,
    vidpovid: z2,
    varianty: ZNAKY,
    pidkazka: dia === '+' || dia === '−' ? 'Додавання і віднімання не змінюють знак нерівності.' : `Число $${tz(p)}$ додатне чи від'ємне?`,
    rozviazok: `$${tz(a)} ${op} ${vd(p)} = ${tz(ra)}$, $${tz(b)} ${op} ${vd(p)} = ${tz(rb)}$. ${
      zminyvsia ? `${dia === '·' ? 'Множили' : 'Ділили'} на від'ємне число, тож знак змінився` : 'Знак не змінився'
    }: $${tz(ra)} ${z2} ${tz(rb)}$.`,
  };
}

// Нерівність з буквами: m > n. Порівняй m − 5 і n − 5, −10m і −10n, m/8 і n/8.
interface Dia {
  zapys: (v: string) => string;
  minus: boolean; // множник від'ємний — знак змінюється
  opys: string; // що зробили з обома частинами
}
function diiaZBukvamy(r: Vypadok, vidiemna: boolean): Dia {
  const vyd = vidiemna ? r.vybir(['mn', 'mn', 'dil', 'minus'] as const) : r.vybir(['dod', 'dod', 'mn', 'dil', 'minus'] as const);
  if (vyd === 'dod') {
    const p = r.krim(-9, 9, [0]);
    return {
      zapys: (v) => `${v} ${p < 0 ? '-' : '+'} ${Math.abs(p)}`,
      minus: false,
      opys: p < 0 ? `Віднімаємо $${-p}$ від обох частин` : `Додаємо $${p}$ до обох частин`,
    };
  }
  if (vyd === 'minus') return { zapys: (v) => `-${v}`, minus: true, opys: "Множимо обидві частини на $-1$, а це від'ємне число" };
  if (vyd === 'dil') {
    const k = r.chyslo(2, 9);
    return vidiemna
      ? { zapys: (v) => `-\\frac{${v}}{${k}}`, minus: true, opys: `Ділимо обидві частини на $-${k}$, а це від'ємне число` }
      : { zapys: (v) => `\\frac{${v}}{${k}}`, minus: false, opys: `Ділимо обидві частини на $${k}$, а це додатне число` };
  }
  // Множник: ціле або десятковий дріб.
  const desiatkovyi = r.shans(0.4);
  const kt = desiatkovyi ? r.krim(2, 39, [10, 20, 30]) : 10 * r.chyslo(2, 12);
  const k = (vidiemna ? -1 : 1) * kt;
  const t = tdes(k, 1);
  return {
    zapys: (v) => `${t}${v}`,
    minus: vidiemna,
    opys: `Множимо обидві частини на $${t}$, а це ${vidiemna ? "від'ємне" : 'додатне'} число`,
  };
}
function literna(r: Vypadok, riven: 1 | 2): TrenZavdannia {
  const [u, w] = r.vybir(BUKVY);
  const z = r.vybir(['<', '>']);
  const d = diiaZBukvamy(r, riven === 2 ? r.shans(0.75) : r.shans(0.4));
  const z2 = d.minus ? protylezhnyi(z) : z;
  const naopaky = riven === 2 && r.shans(0.5);
  const [L, P] = naopaky ? [d.zapys(w), d.zapys(u)] : [d.zapys(u), d.zapys(w)];
  const vidp = naopaky ? protylezhnyi(z2) : z2;
  return {
    pytannia: `Відомо, що $${u} ${z} ${w}$. Порівняй вирази.`,
    vyraz: `$${L}$ \\square $${P}$`,
    vidpovid: vidp,
    varianty: ZNAKY,
    pidkazka: naopaky ? `Спершу запиши нерівність для $${d.zapys(u)}$ і $${d.zapys(w)}$, а потім прочитай її справа наліво.` : "Що зробили з обома частинами? Чи було число від'ємним?",
    rozviazok: `${d.opys}${d.minus ? ', тож знак змінюється' : ', тож знак той самий'}: $${d.zapys(u)} ${z2} ${d.zapys(w)}$.${
      naopaky ? ` Читаємо справа наліво: $${L} ${vidp} ${P}$.` : ''
    }`,
  };
}

// x < 5 і 5 < y; ланцюжок m > n, p < n, t > m.
function tranzytyvnist(r: Vypadok, lantsiuh: boolean): TrenZavdannia {
  if (!lantsiuh) {
    const [u, w] = r.vybir(BUKVY);
    const k = r.krim(-9, 9, [0]);
    const menshe = r.shans();
    const [z, opysZ] = menshe ? ['<', 'менше'] : ['>', 'більше'];
    const umovy = r.shans() ? `$${u} ${z} ${tz(k)}$, $${tz(k)} ${z} ${w}$` : `$${u} ${z} ${tz(k)}$, $${w} ${protylezhnyi(z)} ${tz(k)}$`;
    return {
      pytannia: `Відомо, що ${umovy}. Порівняй $${u}$ і $${w}$.`,
      vyraz: `$${u}$ \\square $${w}$`,
      vidpovid: z,
      varianty: ZNAKY,
      pidkazka: `Число $${tz(k)}$ стоїть між $${u}$ і $${w}$.`,
      rozviazok: `$${u} ${z} ${tz(k)}$ і $${tz(k)} ${z} ${w}$, тож $${u} ${z} ${w}$: ${u} ${opysZ} за ${tz(k).replace('-', '−')}, а ${tz(k).replace('-', '−')} ${opysZ} за ${w}.`,
    };
  }
  const bukvy = r.peremishaty(r.vybir([['m', 'n', 'p', 't'], ['a', 'b', 'c', 'd'], ['x', 'y', 'z', 'u']]));
  // bukvy[0] < bukvy[1] < bukvy[2] < bukvy[3]
  const zv = (i: number, j: number) => (r.shans() ? `${bukvy[i]} < ${bukvy[j]}` : `${bukvy[j]} > ${bukvy[i]}`);
  const umovy = r.peremishaty([zv(0, 1), zv(1, 2), zv(2, 3)]).map((s) => `$${s}$`);
  const [i, j] = r.vybir([[0, 3], [0, 2], [1, 3]] as const);
  const [l, p] = r.shans() ? [i, j] : [j, i];
  const z = l < p ? '<' : '>';
  return {
    pytannia: `Відомо, що ${umovy.join(', ')}. Порівняй $${bukvy[l]}$ і $${bukvy[p]}$.`,
    vyraz: `$${bukvy[l]}$ \\square $${bukvy[p]}$`,
    vidpovid: z,
    varianty: ZNAKY,
    pidkazka: 'Розташуй усі чотири букви в ряд від меншої до більшої.',
    rozviazok: `Від меншого до більшого: $${bukvy.join(' < ')}$. Тож $${bukvy[l]} ${z} ${bukvy[p]}$.`,
  };
}

// ——— Рівень 2 ———

// Обернені числа: a > b > 0 — 1/a < 1/b; обидва від'ємні — так само; різних знаків — знак не змінюється.
function oberneni(r: Vypadok): TrenZavdannia {
  const [u, w] = r.vybir(BUKVY);
  const z = r.vybir(['<', '>']);
  const vyd = r.vybir(['dodatni', 'vidiemni', 'rizni'] as const);
  // Для «різних знаків» більше число додатне, менше — від'ємне.
  const [bilshe, menshe] = z === '>' ? [u, w] : [w, u];
  const umova =
    vyd === 'dodatni'
      ? `$${u}$ і $${w}$ — додатні числа`
      : vyd === 'vidiemni'
        ? `$${u}$ і $${w}$ — від'ємні числа`
        : `$${bilshe} > 0$, а $${menshe} < 0$`;
  const z2 = vyd === 'rizni' ? z : protylezhnyi(z);
  return {
    pytannia: `Відомо, що $${u} ${z} ${w}$, причому ${umova}. Порівняй обернені числа.`,
    vyraz: `$\\frac{1}{${u}}$ \\square $\\frac{1}{${w}}$`,
    vidpovid: z2,
    varianty: ZNAKY,
    pidkazka: 'Обернені числа міняються місцями лише тоді, коли обидва числа одного знака.',
    rozviazok:
      vyd === 'rizni'
        ? `Числа різних знаків: $\\frac{1}{${bilshe}} > 0$, а $\\frac{1}{${menshe}} < 0$, тож $\\frac{1}{${u}} ${z2} \\frac{1}{${w}}$. Знак не змінився.`
        : `Числа одного знака, тож ділимо обидві частини на додатне число $${u}${w}$: $\\frac{${u}}{${u}${w}} ${z} \\frac{${w}}{${u}${w}}$, тобто $\\frac{1}{${w}} ${z} \\frac{1}{${u}}$, або $\\frac{1}{${u}} ${z2} \\frac{1}{${w}}$.`,
  };
}

// Порівняй a з нулем, якщо a > b і b > 3 (або не можна визначити).
function zNulem(r: Vypadok, skladne: boolean): TrenZavdannia {
  const [u, w] = r.vybir(BUKVY);
  const z = r.vybir(['<', '>']);
  // Чи є висновок: a > b > k ≥ 0 — додатне; a < b < k ≤ 0 — від'ємне; інакше не можна визначити.
  const vyznacheno = r.shans(0.6);
  let k: number;
  if (z === '>') k = vyznacheno ? r.chyslo(0, 9) : -r.chyslo(1, 9);
  else k = vyznacheno ? -r.chyslo(0, 9) : r.chyslo(1, 9);
  const nestroha = k !== 0 && r.shans(0.25);
  const zk = nestroha ? (z === '>' ? '\\ge' : '\\le') : z;
  const varianty = [`${u} > 0`, `${u} < 0`, 'не можна визначити'];
  const vidp = !vyznacheno ? varianty[2] : z === '>' ? varianty[0] : varianty[1];
  // Перша умова — прямо «a > b» або після дії: «7a > 7b», «−9a < −9b», «a + 2 > b + 2».
  let persha = `${u} ${z} ${w}`;
  let poiasnennia = '';
  if (skladne) {
    const vyd = r.vybir(['dod', 'mn', 'mnMinus'] as const);
    if (vyd === 'dod') {
      const p = r.krim(-9, 9, [0]);
      const s = (v: string) => `${v} ${p < 0 ? '-' : '+'} ${Math.abs(p)}`;
      persha = `${s(u)} ${z} ${s(w)}`;
      poiasnennia = `З $${persha}$ ${p < 0 ? `додаємо $${-p}$` : `віднімаємо $${p}$`}: $${u} ${z} ${w}$. `;
    } else {
      const m = vyd === 'mn' ? r.chyslo(2, 9) : -r.chyslo(2, 9);
      const zz = m < 0 ? protylezhnyi(z) : z;
      persha = `${tz(m)}${u} ${zz} ${tz(m)}${w}`;
      poiasnennia = `Ділимо $${persha}$ на $${tz(m)}$${m < 0 ? " — від'ємне число, знак змінюється" : ''}: $${u} ${z} ${w}$. `;
    }
  }
  const kt = tz(k);
  // Приклади для «не можна визначити» (у десятих): w біля межі k, u — по один бік від нуля і по другий.
  const w10 = z === '>' ? 10 * k + 2 : 10 * k - 2;
  const [uMinus, uPlus] = z === '>' ? [10 * k + 4, 10 * Math.abs(k) + 30] : [-10 * Math.abs(k) - 30, 10 * k - 4];
  const vysnovok = !vyznacheno
    ? `$${u} ${z} ${w}$ і $${w} ${zk} ${kt}$, але межа $${kt}$ ${k < 0 ? "від'ємна" : 'додатна'}, тож $${u}$ може бути і додатним, і від'ємним. Наприклад, при $${w} = ${tD(w10)}$ підходять і $${u} = ${tD(uMinus)}$, і $${u} = ${tD(uPlus)}$.`
    : `$${u} ${z} ${w}$ і $${w} ${zk} ${kt}$, тож $${u} ${z} ${kt}$${k === 0 ? '' : `, а $${kt} ${z === '>' ? '>' : '<'} 0$`}. Отже, $${vidp}$.`;
  return {
    pytannia: `Відомо, що $${persha}$ і $${w} ${zk} ${kt}$. Порівняй число $${u}$ з нулем.`,
    vidpovid: vidp,
    varianty,
    pidkazka: `Число $${u}$ ${z === '>' ? 'більше' : 'менше'} за $${w}$. А що відомо про $${w}$: воно точно ${z === '>' ? 'додатне' : "від'ємне"}?`,
    rozviazok: poiasnennia + vysnovok,
  };
}

// ——— Оцінювання ———

/** Число в десятих для формули і для відповіді. */
const tD = (x10: number) => tdes(x10, 1);
const D = (x10: number) => des(x10, 1);

// Оцінка kx + c, якщо a < x < b. Межі й c — у десятих (1,2 < x < 1,5) або цілі.
function otsinka(r: Vypadok, lyshVidiemne = false): TrenZavdannia {
  const v = r.vybir(['x', 'a', 'p', 'm']);
  const desiatkovi = r.shans(0.35);
  const [a, b] = desiatkovi
    ? r.rizni(2, 5, 40).sort((p, q) => p - q)
    : r.rizni(2, -6, 10).sort((p, q) => p - q).map((x) => x * 10);
  const k = lyshVidiemne ? -r.chyslo(1, 9) : r.krim(-9, 9, [0, 1]);
  const c = r.shans(0.25) ? 0 : desiatkovi ? r.krim(-30, 30, [0]) : 10 * r.krim(-9, 9, [0]);
  const kx = k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`;
  const vyraz =
    c === 0 ? kx : k < 0 && c > 0 && r.shans() ? `${tD(c)} - ${Math.abs(k) === 1 ? v : `${-k}${v}`}` : `${kx} ${c < 0 ? '-' : '+'} ${tD(Math.abs(c))}`;
  const [ka, kb] = [k * a, k * b];
  const [lo, hi] = [Math.min(ka, kb) + c, Math.max(ka, kb) + c];
  const liva = r.shans();
  const vidp = liva ? lo : hi;
  const vD = (x10: number) => (x10 < 0 ? `(${tD(x10)})` : tD(x10));
  const krok0 = `$${k} \\cdot ${vD(a)} = ${tD(ka)}$, $${k} \\cdot ${vD(b)} = ${tD(kb)}$.`;
  const krok1 =
    k < 0
      ? ` Множимо всі частини на $${k}$ і змінюємо знаки: $${tD(ka)} > ${kx} > ${tD(kb)}$, тобто $${tD(kb)} < ${kx} < ${tD(ka)}$.`
      : ` Множимо всі частини на $${k}$: $${tD(ka)} < ${kx} < ${tD(kb)}$.`;
  const krok2 = c === 0 ? '' : ` ${c > 0 ? 'Додаємо' : 'Віднімаємо'} $${tD(Math.abs(c))}$: $${tD(lo)} < ${vyraz} < ${tD(hi)}$.`;
  return {
    pytannia: `Відомо, що $${tD(a)} < ${v} < ${tD(b)}$. Оціни значення виразу $${vyraz}$. Запиши ${liva ? 'меншу (ліву)' : 'більшу (праву)'} межу.`,
    vyraz: liva ? `$\\square < ${vyraz} < \\ldots$` : `$\\ldots < ${vyraz} < \\square$`,
    nevidome: '$\\square$',
    vidpovid: D(vidp),
    pidkazka: k < 0 ? `Множник $${k}$ від'ємний: знаки зміняться, а межі поміняються місцями.` : `Спершу оціни $${kx}$: помнож усі частини на $${k}$.`,
    rozviazok: `${krok0}${krok1}${krok2} ${liva ? 'Менша' : 'Більша'} межа $${tD(vidp)}$.`,
  };
}

// Задачі на оцінку: периметр квадрата, сторона рівностороннього трикутника, маса одного мішка, ціна одного зошита.
function zadachaOtsinka(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['perymetr', 'trykutnyk', 'mishky', 'tsina'] as const);
  const liva = r.shans();
  let pytannia: string;
  let lo: number;
  let hi: number;
  let rozv: string;
  let odynytsi: string;
  if (vyd === 'perymetr') {
    const [a, b] = r.rizni(2, 21, 99).sort((p, q) => p - q); // десяті см
    [lo, hi] = [4 * a, 4 * b];
    pytannia = `Сторона квадрата $a$ см, і $${tD(a)} < a < ${tD(b)}$. Оціни периметр $P$ квадрата.`;
    rozv = `$P = 4a$. Множимо всі частини на $4$, тобто $4 \\cdot ${tD(a)} = ${tD(lo)}$, $4 \\cdot ${tD(b)} = ${tD(hi)}$, тож $${tD(lo)} < P < ${tD(hi)}$.`;
    odynytsi = 'см';
  } else {
    const [n, vel, mn, od, pozn] =
      vyd === 'trykutnyk'
        ? [3, 'Периметр рівностороннього трикутника $P$ м', 'сторону $a$ трикутника', 'м', 'a']
        : vyd === 'mishky'
          ? [r.vybir([4, 5, 6]), '', 'масу $p$ одного мішка', 'кг', 'p']
          : [r.vybir([5, 6, 8, 10]), '', 'ціну $c$ одного зошита', 'грн', 'c'];
    const [a, b] = r.rizni(2, vyd === 'tsina' ? 12 : 20, vyd === 'tsina' ? 45 : 70).sort((p, q) => p - q);
    [lo, hi] = [a * 10, b * 10];
    const [A, B] = [n * a, n * b];
    const umova =
      vyd === 'trykutnyk'
        ? `${vel}, і $${A} < P < ${B}$.`
        : vyd === 'mishky'
          ? `Маса ${n} однакових мішків з борошном $m$ кг, і $${A} < m < ${B}$.`
          : `${n} однакових зошитів коштують $s$ грн, і $${A} < s < ${B}$.`;
    pytannia = `${umova} Оціни ${mn}.`;
    const bukva = vyd === 'trykutnyk' ? 'P' : vyd === 'mishky' ? 'm' : 's';
    rozv = `$${pozn} = ${bukva} : ${n}$. Ділимо всі частини на $${n}$, тобто $${A} : ${n} = ${a}$, $${B} : ${n} = ${b}$, тож $${a} < ${pozn} < ${b}$.`;
    odynytsi = od;
  }
  const vidp = liva ? lo : hi;
  return {
    pytannia: `${pytannia} Запиши ${liva ? 'меншу' : 'більшу'} межу.`,
    vidpovid: D(vidp),
    odynytsi,
    pidkazka: 'Вирази шукану величину через дану і зроби ту саму дію з усіма частинами нерівності.',
    rozviazok: `${rozv} ${liva ? 'Менша' : 'Більша'} межа — $${tD(vidp)}$.`,
  };
}

// Оцінка N/x, якщо a < x < b (усі додатні): межі міняються місцями.
function obernenaOtsinka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = r.vybir(['x', 'a', 'm']);
    const [a, b] = r.rizni(2, 2, 10).sort((p, q) => p - q);
    const cile = r.shans(0.6);
    const N = cile ? nsk(a, b) * r.chyslo(1, 3) : 1;
    if (N > 120) continue;
    const liva = r.shans();
    const [lo, hi] = [[N, b], [N, a]] as const; // N/b < N/x < N/a
    const [n, d] = liva ? lo : hi;
    const tf = (p: number, q: number) => (p % q === 0 ? `${p / q}` : `\\frac{${p}}{${q}}`);
    return {
      pytannia: `Відомо, що $${a} < ${v} < ${b}$. Оціни значення виразу $\\frac{${N}}{${v}}$. Запиши ${liva ? 'меншу (ліву)' : 'більшу (праву)'} межу.`,
      vyraz: liva ? `$\\square < \\frac{${N}}{${v}} < \\ldots$` : `$\\ldots < \\frac{${N}}{${v}} < \\square$`,
      nevidome: '$\\square$',
      vidpovid: vidpovidDrib(n, d),
      pidkazka: 'Чим більший знаменник, тим менший дріб: межі поміняються місцями.',
      rozviazok: `Усі частини додатні, тож обернені числа йдуть у зворотному порядку: $\\frac{1}{${a}} > \\frac{1}{${v}} > \\frac{1}{${b}}$. ${
        N === 1 ? 'Тож ' : `Множимо на $${N}$ (тут $${N} : ${b} = ${N / b}$, $${N} : ${a} = ${N / a}$): `
      }$${tf(N, b)} < \\frac{${N}}{${v}} < ${tf(N, a)}$. ${liva ? 'Менша' : 'Більша'} межа $${tf(n, d)}$.`,
    };
  }
}

export default {
  rivni: ['знак після дії', 'з підступом', 'оцінювання'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(x: Vypadok) => chyslova(x), (x: Vypadok) => literna(x, 1), (x: Vypadok) => tranzytyvnist(x, false)])(r);
    if (riven === 2)
      return r.vybir([
        (x: Vypadok) => chyslova(x, true),
        (x: Vypadok) => literna(x, 2),
        (x: Vypadok) => tranzytyvnist(x, true),
        oberneni,
        (x: Vypadok) => zNulem(x, false),
        (x: Vypadok) => otsinka(x, true),
      ])(r);
    return r.vybir([(x: Vypadok) => otsinka(x), zadachaOtsinka, obernenaOtsinka, (x: Vypadok) => zNulem(x, true)])(r);
  },
} satisfies Henerator;
