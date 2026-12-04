// Скалярний добуток векторів (Істер, геометрія 9, § 10): a·b за координатами, скалярний квадрат, a·b = |a|·|b|·cos φ,
// перпендикулярність (a·b = 0; пастки — колінеарні вектори і координати, переставлені без зміни знака), невідома
// координата, вид кута за знаком добутку, кут між векторами за координатами (45°, 90°, 135°), кут трикутника
// (вектори з вершини), |a ± b| і (a ± b)² через скалярний квадрат, невідома координата за даним добутком.
import { ch, nsd, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

type Para = [number, number];
const dz = (v: number) => (v < 0 ? `(${ch(v)})` : ch(v));
/** Число у формулі TeX: від'ємне — у дужках. */
const tz = (v: number) => (v < 0 ? `(${v})` : `${v}`);
const vk = (t: string, [x, y]: Para) => `$\\vec{${t}}(${x}; ${y})$`;
const dobutok = (a: Para, b: Para) => a[0] * b[0] + a[1] * b[1];
const kvadrat = (a: Para) => a[0] ** 2 + a[1] ** 2;
const VYDY = ['гострий', 'прямий', 'тупий'];
const TAK_NI = ['так', 'ні'];

function vektor(r: Vypadok, m = 9, bezNulia = false): Para {
  for (;;) {
    const p: Para = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (bezNulia ? p[0] !== 0 && p[1] !== 0 : p[0] !== 0 || p[1] !== 0) return p;
  }
}

/** «(−2) · 4 + 7 · 1 = −8 + 7 = −1» — скалярний добуток за координатами (текстом, перевіряється тестом). */
function lantsiuh(a: Para, b: Para) {
  const [p, q] = [a[0] * b[0], a[1] * b[1]];
  return `${dz(a[0])} · ${dz(b[0])} + ${dz(a[1])} · ${dz(b[1])} = ${ch(p)} + ${dz(q)} = ${ch(p + q)}`;
}

/** Коефіцієнт при невідомій у TeX: 1 → «x», −1 → «-x», −3 → «-3x». */
const koef = (k: number, b: string) => (k === 1 ? b : k === -1 ? `-${b}` : `${k}${b}`);

/** Пара векторів з кутом 45°, 90° або 135° між ними: поворот на 45° з множником √2 — (p − q; p + q). */
function paraZKutom(r: Vypadok, kut: 45 | 90 | 135, m = 4): [Para, Para] {
  for (;;) {
    const u: Para = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (u[0] === 0 && u[1] === 0) continue;
    const [p, q] = u;
    const znak = r.shans() ? 1 : -1; // у який бік повертаємо
    let v: Para;
    if (kut === 90) v = [-q * znak, p * znak];
    else {
      const p45: Para = znak > 0 ? [p - q, p + q] : [p + q, q - p];
      v = kut === 45 ? p45 : [-p45[1] * znak, p45[0] * znak]; // ще на 90° у той самий бік — 135°
    }
    const g = nsd(v[0], v[1]);
    v = [v[0] / g, v[1] / g];
    const k = r.vybir([1, 1, 2]);
    v = [v[0] * k, v[1] * k];
    if (Math.max(...v.map(Math.abs)) > 9) continue;
    // Перевірка кута: cos² = 1/2 для 45° і 135°, добуток 0 для 90°.
    const d = dobutok(u, v);
    const dobre = kut === 90 ? d === 0 : 2 * d * d === kvadrat(u) * kvadrat(v) && (kut === 45 ? d > 0 : d < 0);
    if (dobre) return r.shans() ? [u, v] : [v, u];
  }
}

/** Довжина вектора за квадратом довжини: 16 → «4», 10 → «\sqrt{10}». */
const modulT = (n: number) => (Number.isInteger(Math.sqrt(n)) ? `${Math.sqrt(n)}` : `\\sqrt{${n}}`);

/** Розв'язок «кут між векторами»: добуток, модулі, косинус, кут. */
function rozviazokKuta(a: Para, b: Para, na: string, nb: string, kutT: string) {
  const d = dobutok(a, b);
  const [A, B] = [kvadrat(a), kvadrat(b)];
  const kut = d === 0 ? 90 : d > 0 ? 45 : 135;
  const cos = d === 0 ? '0' : `${d < 0 ? '-' : ''}\\frac{\\sqrt{2}}{2}`;
  const obydvaKoreni = !Number.isInteger(Math.sqrt(A)) && !Number.isInteger(Math.sqrt(B));
  const drib =
    d === 0
      ? ''
      : ` = \\frac{${d}}{${modulT(A)} \\cdot ${modulT(B)}}` +
        (obydvaKoreni ? ` = \\frac{${d}}{\\sqrt{${A * B}}}` : '') +
        ` = \\frac{${d}}{${Math.abs(d) === 1 ? '' : Math.abs(d)}\\sqrt{2}}`;
  return (
    `Добуток — ${lantsiuh(a, b)}. ` +
    (d === 0
      ? `Він дорівнює нулю, тож ${na} ⊥ ${nb}, ${kutT} = 90°.`
      : `$\\cos ${kutT.replace(/\$/g, '')}${drib} = ${cos}$, тож ${kutT} = ${kut}°.`)
  );
}

// ——— Рівень 1 ———

function zaKoordynatamy(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 9);
  const b = vektor(r, 9);
  return {
    pytannia: `Знайди скалярний добуток векторів ${vk('a', a)} і ${vk('b', b)}.`,
    vidpovid: dobutok(a, b),
    pidkazka: 'Помнож перші координати, потім другі, і додай ці два добутки.',
    rozviazok: `Множимо відповідні координати й додаємо, ${lantsiuh(a, b)}. Відповідь — число, а не вектор.`,
  };
}

function skaliarnyiKvadrat(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 9, r.shans());
  const s = kvadrat(a);
  return {
    pytannia: `Знайди скалярний квадрат $\\vec{a}^{\\,2}$ вектора ${vk('a', a)}.`,
    vidpovid: s,
    pidkazka: 'Скалярний квадрат — це $\\vec{a} \\cdot \\vec{a}$: кожну координату множимо саму на себе.',
    rozviazok: `Множимо вектор сам на себе, $${tz(a[0])}^2 + ${tz(a[1])}^2 = ${a[0] ** 2} + ${a[1] ** 2} = ${s}$. Це квадрат довжини: $|\\vec{a}|^2 = ${s}$.`,
  };
}

/** a·b = |a|·|b|·cos φ: кути з «гарними» косинусами, модулі — щоб добуток був цілим. */
function zaKutom(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['tsili', 'tsili', 'korin2', 'korin3'] as const);
  let kut: number, ma: string, cosT: string, chyslo: number, krok: string;
  const n = r.chyslo(2, 9);
  if (vyd === 'tsili') {
    kut = r.vybir([0, 60, 90, 120, 180, 60, 120]);
    let m = r.chyslo(2, 9);
    if ((kut === 60 || kut === 120) && (m * n) % 2) m += 1;
    const cos = { 0: 1, 60: 0.5, 90: 0, 120: -0.5, 180: -1 }[kut]!;
    cosT = { 0: '1', 60: '\\frac{1}{2}', 90: '0', 120: '-\\frac{1}{2}', 180: '-1' }[kut]!;
    ma = `${m}`;
    chyslo = m * n * cos;
    krok = `${m} \\cdot ${n} \\cdot ${cosT.startsWith('-') ? `(${cosT})` : cosT} = ${chyslo}`;
  } else if (vyd === 'korin2') {
    kut = r.vybir([45, 135]);
    const m = r.chyslo(1, 6);
    ma = `${m === 1 ? '' : m}\\sqrt{2}`;
    cosT = `${kut > 90 ? '-' : ''}\\frac{\\sqrt{2}}{2}`;
    chyslo = (kut > 90 ? -1 : 1) * m * n;
    krok = `${ma} \\cdot ${n} \\cdot ${kut > 90 ? `(${cosT})` : cosT} = ${chyslo}`;
  } else {
    kut = r.vybir([30, 150]);
    let m = r.chyslo(1, 6);
    if ((m * n) % 2) m += 1;
    ma = `${m === 1 ? '' : m}\\sqrt{3}`;
    cosT = `${kut > 90 ? '-' : ''}\\frac{\\sqrt{3}}{2}`;
    chyslo = ((kut > 90 ? -1 : 1) * 3 * m * n) / 2;
    krok = `${ma} \\cdot ${n} \\cdot ${kut > 90 ? `(${cosT})` : cosT} = ${chyslo}`;
  }
  return {
    pytannia: `Дано: $|\\vec{a}| = ${ma}$, $|\\vec{b}| = ${n}$, кут між векторами $\\vec{a}$ і $\\vec{b}$ дорівнює $${kut}°$. Знайди $\\vec{a} \\cdot \\vec{b}$.`,
    vidpovid: chyslo,
    pidkazka: `$\\vec{a} \\cdot \\vec{b} = |\\vec{a}| \\cdot |\\vec{b}| \\cdot \\cos\\varphi$. Згадай, чому дорівнює $\\cos ${kut}°$.`,
    rozviazok: `$\\cos ${kut}° = ${cosT}$, тому $\\vec{a} \\cdot \\vec{b} = ${krok}$.`,
  };
}

// ——— Рівень 2 ———

function perpendykuliarni(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 6, true);
  const [p, q] = a;
  const vyd = r.vybir(['tak', 'tak', 'kolinearni', 'perestavleni', 'maizhe'] as const);
  let b: Para;
  if (vyd === 'tak') {
    const k = r.krim(-2, 2, [0]);
    b = [-q * k, p * k];
  } else if (vyd === 'kolinearni') {
    const k = r.krim(-2, 3, [0, 1]);
    b = [p * k, q * k];
  } else if (vyd === 'perestavleni') b = [q, p]; // поміняли координати місцями, а знак не змінили
  else b = [-q + r.vybir([-1, 1]), p]; // «майже» перпендикулярні
  const d = dobutok(a, b);
  const vid = d === 0 ? 'так' : 'ні';
  return {
    pytannia: `Чи перпендикулярні вектори ${vk('a', a)} і ${vk('b', b)}?`,
    vidpovid: vid,
    varianty: TAK_NI,
    pidkazka: 'Вектори перпендикулярні, коли їхній скалярний добуток дорівнює нулю.',
    rozviazok: `Скалярний добуток — ${lantsiuh(a, b)}. ${d === 0 ? 'Нуль — вектори перпендикулярні.' : 'Не нуль — вектори не перпендикулярні.'}${vyd === 'kolinearni' ? ' Пропорційні координати означають колінеарність, а не перпендикулярність.' : ''}`,
  };
}

function nevidomaPerpendykuliarnosti(r: Vypadok): TrenZavdannia {
  for (;;) {
    const b = vektor(r, 8, true);
    const [u, v] = b;
    const g = nsd(u, v);
    const t = r.krim(-3, 3, [0]);
    const a: Para = [(-t * v) / g, (t * u) / g];
    if (Math.max(Math.abs(a[0]), Math.abs(a[1])) > 12) continue;
    const i = r.chyslo(0, 1); // яка координата a невідома
    const bukva = i === 0 ? 'x' : 'y';
    const vidoma = a[1 - i];
    const zapys = i === 0 ? `(x; ${vidoma})` : `(${vidoma}; y)`;
    const [kN, kV] = i === 0 ? [u, v] : [v, u]; // коефіцієнт при невідомій і множник для відомої координати
    const chastka = vidoma * kV;
    return {
      pytannia: `За якого значення $${bukva}$ вектори $\\vec{a}${zapys}$ і ${vk('b', b)} перпендикулярні?`,
      vidpovid: a[i],
      nevidome: `$${bukva}$`,
      pidkazka: 'Перпендикулярні — отже, скалярний добуток дорівнює нулю. Склади рівняння.',
      rozviazok: `Скалярний добуток дорівнює нулю: $${koef(kN, bukva)} ${chastka < 0 ? '-' : '+'} ${Math.abs(chastka)} = 0$, $${koef(kN, bukva)} = ${-chastka}$, $${bukva} = ${a[i]}$. Перевірка — ${lantsiuh(a, b)} ✓`,
    };
  }
}

function vydKuta(r: Vypadok): TrenZavdannia {
  const tsil = r.vybir(VYDY);
  if (r.shans(0.3)) {
    // Лише значення добутку: знак підказує вид кута.
    const d = tsil === 'прямий' ? 0 : (tsil === 'тупий' ? -1 : 1) * r.chyslo(1, 40);
    return {
      pytannia: `Скалярний добуток ненульових векторів $\\vec{m}$ і $\\vec{n}$ дорівнює $${d}$. Який кут між ними?`,
      vidpovid: tsil,
      varianty: VYDY,
      pidkazka: 'Модулі додатні, тож знак добутку $|\\vec{m}| \\cdot |\\vec{n}| \\cdot \\cos\\varphi$ — це знак косинуса.',
      rozviazok: `${d === 0 ? 'Добуток 0 — $\\cos\\varphi = 0$' : d > 0 ? 'Добуток додатний — $\\cos\\varphi > 0$' : 'Добуток від\'ємний — $\\cos\\varphi < 0$'}, кут ${tsil}.`,
    };
  }
  for (;;) {
    const a = vektor(r, 7);
    let b: Para;
    if (tsil === 'прямий') {
      const k = r.krim(-2, 2, [0]);
      b = [-a[1] * k, a[0] * k];
    } else b = vektor(r, 7);
    const d = dobutok(a, b);
    const kolinearni = a[0] * b[1] - a[1] * b[0] === 0;
    if (kolinearni || Math.max(...b.map(Math.abs)) > 9) continue;
    if ((tsil === 'гострий' && d <= 0) || (tsil === 'тупий' && d >= 0)) continue;
    return {
      pytannia: `Який кут між векторами ${vk('a', a)} і ${vk('b', b)} — гострий, прямий чи тупий?`,
      vidpovid: tsil,
      varianty: VYDY,
      pidkazka: 'Знайди скалярний добуток: його знак — це знак косинуса кута між векторами.',
      rozviazok: `Скалярний добуток — ${lantsiuh(a, b)}. ${d === 0 ? 'Нуль — кут прямий' : d > 0 ? 'Додатний — $\\cos\\varphi > 0$, кут гострий' : 'Від\'ємний — $\\cos\\varphi < 0$, кут тупий'}.`,
    };
  }
}

function kutMizhVektoramy(r: Vypadok): TrenZavdannia {
  const kut = r.vybir([45, 45, 90, 135, 135] as const);
  const [a, b] = paraZKutom(r, kut);
  return {
    pytannia: `Знайди кут між векторами ${vk('a', a)} і ${vk('b', b)}.`,
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: '$\\cos\\varphi = \\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}| \\cdot |\\vec{b}|}$. Знайди добуток і модулі, а тоді кут за значенням косинуса.',
    rozviazok: `$|\\vec{a}| = ${modulT(kvadrat(a))}$, $|\\vec{b}| = ${modulT(kvadrat(b))}$. ${rozviazokKuta(a, b, '$\\vec{a}$', '$\\vec{b}$', '$\\varphi$')}`,
  };
}

// ——— Рівень 3 ———

const TRYKUTNYKY = [['A', 'B', 'C'], ['K', 'L', 'M'], ['M', 'N', 'P'], ['D', 'E', 'F']];

function kutTrykutnyka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kut = r.vybir([45, 45, 90, 135, 135] as const);
    const [u, v] = paraZKutom(r, kut, 4);
    const V: Para = [r.chyslo(-5, 5), r.chyslo(-5, 5)];
    const P: Para = [V[0] + u[0], V[1] + u[1]];
    const Q: Para = [V[0] + v[0], V[1] + v[1]];
    if ([...P, ...Q].some((c) => Math.abs(c) > 9)) continue;
    const [l1, l2, l3] = r.vybir(TRYKUTNYKY);
    // Вершина з шуканим кутом — випадкова буква.
    const poriadok = r.peremishaty([0, 1, 2]);
    const tochky: Para[] = [];
    tochky[poriadok[0]] = V;
    tochky[poriadok[1]] = P;
    tochky[poriadok[2]] = Q;
    const L = [l1, l2, l3];
    const [nV, nP, nQ] = [L[poriadok[0]], L[poriadok[1]], L[poriadok[2]]];
    const zapys = L.map((l, i) => `$${l}(${tochky[i][0]}; ${tochky[i][1]})$`).join(', ');
    return {
      pytannia: `Знайди кут $${nV}$ трикутника $${L.join('')}$, якщо ${zapys}.`,
      vidpovid: kut,
      odynytsi: '°',
      pidkazka: `Кут $${nV}$ — це кут між векторами $\\overrightarrow{${nV}${nP}}$ і $\\overrightarrow{${nV}${nQ}}$: обидва виходять з вершини $${nV}$.`,
      rozviazok:
        `Вектори з вершини: $\\overrightarrow{${nV}${nP}}(${u[0]}; ${u[1]})$, $\\overrightarrow{${nV}${nQ}}(${v[0]}; ${v[1]})$; ` +
        `їхні довжини $${modulT(kvadrat(u))}$ і $${modulT(kvadrat(v))}$. ${rozviazokKuta(u, v, `$${nV}${nP}$`, `$${nV}${nQ}$`, `$\\angle ${nV}$`)}`,
    };
  }
}

/** |a ± b| або (a ± b)² за модулями й кутом: розкриваємо скалярний квадрат. */
const SUMY: { m: number; n: number; kut: 60 | 90 | 120; plius: boolean; s: number }[] = [];
for (let m = 1; m <= 10; m++)
  for (let n = 1; n <= 10; n++)
    for (const kut of [60, 90, 120] as const)
      for (const plius of [true, false]) {
        if (m === n) continue;
        const dodanok = kut === 90 ? 0 : (kut === 60) === plius ? m * n : -m * n; // ±2mn·cos φ
        SUMY.push({ m, n, kut, plius, s: m * m + n * n + dodanok });
      }

function kvadratSumy(r: Vypadok): TrenZavdannia {
  const tsili = SUMY.filter((v) => Math.sqrt(v.s) % 1 === 0);
  const v = r.shans(0.6) ? r.vybir(tsili) : r.vybir(SUMY);
  const { m, n, kut, plius, s } = v;
  const z = plius ? '+' : '-';
  const korin = Math.sqrt(s) % 1 === 0;
  const cosT = { 60: '\\frac{1}{2}', 90: '0', 120: '(-\\frac{1}{2})' }[kut];
  const dodanok = s - m * m - n * n;
  const chysla = `$${m}^2 ${z} 2 \\cdot ${m} \\cdot ${n} \\cdot ${cosT} + ${n}^2 = ${m * m} ${dodanok < 0 ? '-' : '+'} ${Math.abs(dodanok)} + ${n * n} = ${s}$`;
  return {
    pytannia: `Дано: $|\\vec{a}| = ${m}$, $|\\vec{b}| = ${n}$, кут між векторами — $${kut}°$. Знайди ${korin ? `$|\\vec{a} ${z} \\vec{b}|$` : `$(\\vec{a} ${z} \\vec{b})^2$`}.`,
    vidpovid: korin ? Math.sqrt(s) : s,
    pidkazka: `Розкрий дужки, як у $(x ${z} y)^2$: $(\\vec{a} ${z} \\vec{b})^2 = \\vec{a}^{\\,2} ${z} 2\\vec{a} \\cdot \\vec{b} + \\vec{b}^{\\,2}$, а $\\vec{a}^{\\,2} = |\\vec{a}|^2$.${korin ? ' Довжина — корінь із цього числа.' : ''}`,
    rozviazok:
      `$(\\vec{a} ${z} \\vec{b})^2 = |\\vec{a}|^2 ${z} 2|\\vec{a}| \\cdot |\\vec{b}| \\cdot \\cos ${kut}° + |\\vec{b}|^2$, тобто ${chysla}.` +
      (korin ? ` Тоді $|\\vec{a} ${z} \\vec{b}| = \\sqrt{${s}} = ${Math.sqrt(s)}$.` : ''),
  };
}

/** (p; q)·(x; s) = k — невідома координата за даним скалярним добутком. */
function nevidomaDlyaDobutku(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 6, true);
  const x = r.krim(-8, 8, [0]);
  const s = r.krim(-8, 8, [0]);
  const i = r.chyslo(0, 1);
  const b: Para = i === 0 ? [x, s] : [s, x];
  const k = dobutok(a, b);
  const bukva = i === 0 ? 'x' : 'y';
  const zapys = i === 0 ? `(x; ${s})` : `(${s}; y)`;
  const [kN, kV] = i === 0 ? [a[0], a[1]] : [a[1], a[0]];
  const chastka = kV * s;
  return {
    pytannia: `Дано ${vk('a', a)} і $\\vec{b}${zapys}$, $\\vec{a} \\cdot \\vec{b} = ${k}$. Знайди $${bukva}$.`,
    vidpovid: x,
    nevidome: `$${bukva}$`,
    pidkazka: 'Запиши скалярний добуток через координати з невідомою і прирівняй до даного числа.',
    rozviazok: `Через координати: $${koef(kN, bukva)} ${chastka < 0 ? '-' : '+'} ${Math.abs(chastka)} = ${k}$, $${koef(kN, bukva)} = ${k - chastka}$, $${bukva} = ${x}$. Перевірка — ${lantsiuh(a, b)} ✓`,
  };
}

export default {
  rivni: ['за координатами і за кутом', 'перпендикулярність і кут', 'трикутник і довжина суми'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zaKoordynatamy, skaliarnyiKvadrat, zaKutom])(r);
    if (riven === 2) return r.vybir([perpendykuliarni, nevidomaPerpendykuliarnosti, vydKuta, kutMizhVektoramy])(r);
    return r.vybir([kutTrykutnyka, kvadratSumy, nevidomaDlyaDobutku, kutMizhVektoramy])(r);
  },
} satisfies Henerator;
