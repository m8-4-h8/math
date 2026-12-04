// Множення вектора на число (Істер, геометрія 9, § 9): координати вектора k·a (зокрема k = 1/2 і від'ємне), напрямок
// k·a (пастка — від'ємне k), модуль |k·a| = |k|·|a| (пастка — від'ємний модуль), лінійні комбінації αa + βb, умова
// колінеарності (пропорційні координати), невідома координата колінеарного вектора, вектор заданої довжини, колінеарний
// даному, параметр t для співнапрямлених чи протилежно напрямлених векторів, три точки на одній прямій, середня лінія.
import { ch, rivnyiDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

type Para = [number, number];
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const dz = (v: number) => (v < 0 ? `(${ch(v)})` : ch(v));
const vk = (t: string, [x, y]: Para) => `$\\vec{${t}}(${x}; ${y})$`;
const zapyshy = (vid: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
const TRIIKY: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];
const NAPRIAMKY = ['співнапрямлені', 'протилежно напрямлені'];

function vektor(r: Vypadok, m = 9, bezNulia = false): Para {
  for (;;) {
    const p: Para = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (bezNulia ? p[0] !== 0 && p[1] !== 0 : p[0] !== 0 || p[1] !== 0) return p;
  }
}
/** k·a у формулі: 3\vec{a}, -\vec{a}, \frac{1}{2}\vec{a}. */
function kT(k: number, t = 'a') {
  if (k === 1) return `\\vec{${t}}`;
  if (k === -1) return `-\\vec{${t}}`;
  if (Math.abs(k) === 0.5) return `${k < 0 ? '-' : ''}\\frac{1}{2}\\vec{${t}}`;
  return `${k}\\vec{${t}}`;
}

// ——— Рівень 1 ———

function dobutok(r: Vypadok): TrenZavdannia {
  if (r.shans(0.2)) {
    // k = ±1/2: множимо на половину — ділимо на 2.
    const k = r.shans() ? 0.5 : -0.5;
    const a: Para = [2 * r.krim(-6, 6, [0]), 2 * r.chyslo(-6, 6)];
    const b: Para = [a[0] * k, a[1] * k];
    const vid = para(...b);
    return {
      pytannia: `Дано ${vk('a', a)}. Знайди координати вектора $${kT(k)}$. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: `Помножити на $\\frac{1}{2}$ — те саме, що поділити на 2.${k < 0 ? ' Мінус змінює знак кожної координати.' : ''}`,
      rozviazok: `(${ch(a[0])} : ${k < 0 ? '(−2)' : '2'}; ${ch(a[1])} : ${k < 0 ? '(−2)' : '2'}) = ${vid}.`,
    };
  }
  const k = r.krim(-4, 5, [0, 1]);
  const a = vektor(r, 8);
  const b: Para = [k * a[0], k * a[1]];
  const vid = para(...b);
  return {
    pytannia: `Дано ${vk('a', a)}. Знайди координати вектора $${kT(k)}$. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: `Помнож на ${ch(k)} кожну координату.${k < 0 ? ' Від\'ємне число змінює знаки координат.' : ''}`,
    rozviazok: `$${kT(k)}$ = (${ch(k)} · ${dz(a[0])}; ${ch(k)} · ${dz(a[1])}) = ${vid}.`,
  };
}

function napriamok(r: Vypadok): TrenZavdannia {
  const k = r.vybir([-5, -4, -3, -2, -1, -0.5, 0.5, 2, 3, 4, 5]);
  const vid = k > 0 ? NAPRIAMKY[0] : NAPRIAMKY[1];
  const [p, q] = r.shans() ? ['a', 'b'] : ['m', 'n'];
  return {
    pytannia: `Відомо, що $\\vec{${q}} = ${kT(k, p)}$. Як напрямлені вектори $\\vec{${p}}$ і $\\vec{${q}}$?`,
    vidpovid: vid,
    varianty: NAPRIAMKY,
    pidkazka: 'Додатне число зберігає напрямок вектора, від\'ємне — змінює на протилежний.',
    rozviazok: `Число ${ch(k).replace('.', ',')} ${k < 0 ? 'від\'ємне' : 'додатне'}, тому $\\vec{${q}}$ і $\\vec{${p}}$ ${vid}. ${dovzhyna(k)}`,
  };
}

function dovzhyna(k: number) {
  const m = Math.abs(k);
  if (m === 1) return 'Довжина та сама.';
  if (m === 0.5) return 'Довжина зменшується вдвічі.';
  return `Довжина збільшується в ${m} ${m < 5 ? 'рази' : 'разів'}.`;
}

/** |k·a| = |k|·|a| — модуль завжди невід'ємний. */
function modulK(r: Vypadok): TrenZavdannia {
  const k = r.krim(-6, 6, [0, 1, -1]);
  const m = r.chyslo(2, 9);
  const vid = Math.abs(k) * m;
  return {
    pytannia: `Модуль вектора $\\vec{a}$ дорівнює ${m}. Знайди модуль вектора $${kT(k)}$.`,
    vyraz: `$|${kT(k)}|$ =`,
    vidpovid: vid,
    pidkazka: 'Модуль добутку: модуль числа помножити на модуль вектора. Довжина не буває від\'ємною.',
    rozviazok: `Модуль числа ${ch(k)} дорівнює ${Math.abs(k)}, тому $|${kT(k)}|$ = ${Math.abs(k)} · ${m} = ${vid}.${k < 0 ? ' Мінус змінює лише напрямок, а не довжину.' : ''}`,
  };
}

// ——— Рівень 2 ———

/** αa + βb за координатами (Істер, приклад 1). */
function kombinatsiia(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 6);
  const b = vektor(r, 6);
  const al = r.krim(-3, 3, [0]);
  const be = r.krim(-3, 3, [0]);
  if (Math.abs(al) === 1 && Math.abs(be) === 1) return kombinatsiia(r);
  const A: Para = [al * a[0], al * a[1]];
  const B: Para = [be * b[0], be * b[1]];
  const vid = para(A[0] + B[0], A[1] + B[1]);
  const vyraz = `${kT(al)} ${be < 0 ? '-' : '+'} ${kT(Math.abs(be), 'b')}`;
  return {
    pytannia: `Дано ${vk('a', a)} і ${vk('b', b)}. Знайди координати вектора $${vyraz}$. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Спершу помнож кожен вектор на його число, а потім додай відповідні координати.',
    rozviazok:
      `$${kT(al)}$ = ${para(...A)}, $${kT(be, 'b')}$ = ${para(...B)}; ` +
      `$${vyraz}$ = (${ch(A[0])} + ${dz(B[0])}; ${ch(A[1])} + ${dz(B[1])}) = ${vid}.`,
  };
}

/** Чи колінеарні вектори: координати пропорційні? Пастка — пропорційна лише одна координата або «майже» пропорційні. */
function kolinearni(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 5, true);
  const k = r.krim(-4, 4, [0, 1]);
  let b: Para = [k * a[0], k * a[1]];
  const tak = r.shans();
  if (!tak) b = r.shans() ? [b[0], -b[1]] : [b[0], b[1] + (r.shans() ? 1 : -1) * Math.abs(a[1])];
  if (b[1] === 0 || a[0] * b[1] === a[1] * b[0] !== tak) return kolinearni(r);
  const [kx, ky] = [b[0] / a[0], b[1] / a[1]];
  return {
    pytannia: `Чи колінеарні вектори ${vk('a', a)} і ${vk('b', b)}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Колінеарні вектори мають пропорційні координати: другий вектор дорівнює першому, помноженому на одне й те саме число. Порівняй відношення координат зі знаками.',
    rozviazok: tak
      ? `${ch(b[0])} : ${dz(a[0])} = ${ch(kx)} і ${ch(b[1])} : ${dz(a[1])} = ${ch(ky)} — відношення рівні, $\\vec{b} = ${kT(k)}$, вектори колінеарні.`
      : `${ch(b[0])} : ${dz(a[0])} = ${ch(kx)}, а ${ch(b[1])} : ${dz(a[1])} ≠ ${ch(kx)}. Координати не пропорційні, вектори не колінеарні.`,
  };
}

/** Невідома координата колінеарного вектора (Істер, приклад 2). */
function nevidomaKoordynata(r: Vypadok): TrenZavdannia {
  const a = vektor(r, 7, true);
  const k = r.krim(-4, 4, [0, 1]);
  const b: Para = [k * a[0], k * a[1]];
  const shukanaX = r.shans();
  const [vidoma, i] = shukanaX ? [b[1], 1] : [b[0], 0];
  const bT = shukanaX ? `$\\vec{b}(x; ${b[1]})$` : `$\\vec{b}(${b[0]}; y)$`;
  const bukva = shukanaX ? 'x' : 'y';
  const vidpovid = shukanaX ? b[0] : b[1];
  return {
    pytannia: `За якого значення $${bukva}$ вектори ${vk('a', a)} і ${bT} колінеарні?`,
    nevidome: `$${bukva}$`,
    vidpovid,
    pidkazka: `Знайди число k, на яке множимо $\\vec{a}$: поділи відому координату $\\vec{b}$ на відповідну координату $\\vec{a}$.`,
    rozviazok:
      `k = ${ch(vidoma)} : ${dz(a[i])} = ${ch(k)}, тоді ${bukva} = ${ch(k)} · ${dz(a[1 - i])} = ${ch(vidpovid)}. ` +
      `Вектори ${k > 0 ? 'співнапрямлені' : 'протилежно напрямлені'}, бо k ${k > 0 ? '> 0' : '< 0'}.`,
  };
}

/** Модуль комбінації 2a − b тощо: результат — піфагорова трійка. */
function modulKombinatsii(r: Vypadok): TrenZavdannia {
  const [p, q, m] = r.vybir(TRIIKY);
  const s: Para = [p * (r.shans() ? 1 : -1), q * (r.shans() ? 1 : -1)];
  const al = r.vybir([2, 3, -2]);
  const a = vektor(r, 5);
  const b: Para = [al * a[0] - s[0], al * a[1] - s[1]]; // al·a − b = s
  if (Math.abs(b[0]) > 15 || Math.abs(b[1]) > 15 || (b[0] === 0 && b[1] === 0)) return modulKombinatsii(r);
  const vyraz = `${kT(al)} - \\vec{b}`;
  const A: Para = [al * a[0], al * a[1]];
  return {
    pytannia: `Дано ${vk('a', a)} і ${vk('b', b)}. Знайди модуль вектора $${vyraz}$.`,
    vyraz: `$|${vyraz}|$ =`,
    vidpovid: m,
    pidkazka: 'Спершу знайди координати вектора, а потім — його модуль.',
    rozviazok:
      `$${kT(al)}$ = ${para(...A)}; $${vyraz}$ = (${ch(A[0])} − ${dz(b[0])}; ${ch(A[1])} − ${dz(b[1])}) = ${para(...s)}; ` +
      `модуль √(${dz(s[0])}² + ${dz(s[1])}²) = √(${p * p} + ${q * q}) = √${m * m} = ${m}.`,
  };
}

// ——— Рівень 3 ———

/** Вектор заданої довжини, колінеарний даному (Істер, вправи 9.28–9.29). */
function zadanoiDovzhyny(r: Vypadok): TrenZavdannia {
  const [p, q, m] = r.vybir(TRIIKY);
  const a: Para = [p * (r.shans() ? 1 : -1), q * (r.shans() ? 1 : -1)];
  const n = r.chyslo(2, 4);
  const spiv = r.shans();
  const k = spiv ? n : -n;
  const b: Para = [k * a[0], k * a[1]];
  const vid = para(...b);
  return {
    pytannia: `Вектор $\\vec{b}$ ${spiv ? 'співнапрямлений' : 'протилежно напрямлений'} з вектором ${vk('a', a)}, а $|\\vec{b}| = ${n * m}$. Знайди координати $\\vec{b}$. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: `Спершу знайди $|\\vec{a}|$. У скільки разів $\\vec{b}$ довший — на таке число й множимо${spiv ? '' : ', а знак мінус — бо напрямок протилежний'}.`,
    rozviazok:
      `$|\\vec{a}|$ = √(${dz(a[0])}² + ${dz(a[1])}²) = √(${p * p} + ${q * q}) = √${m * m} = ${m}. ${n * m} : ${m} = ${n}, тож $\\vec{b} = ${kT(k)}$ = ` +
      `(${ch(k)} · ${dz(a[0])}; ${ch(k)} · ${dz(a[1])}) = ${vid}.`,
  };
}

/** Параметр t: вектори (t; c) і (1; t) співнапрямлені чи протилежно напрямлені (Істер, вправи 9.24–9.25). */
function parametr(r: Vypadok): TrenZavdannia {
  const t0 = r.chyslo(2, 6);
  const c = t0 * t0;
  const spiv = r.shans();
  const vidpovid = spiv ? t0 : -t0;
  const bukva = r.vybir(['t', 'p']);
  return {
    pytannia: `За якого значення $${bukva}$ вектори $\\vec{a}(${bukva}; ${c})$ і $\\vec{b}(1; ${bukva})$ ${spiv ? 'співнапрямлені' : 'протилежно напрямлені'}?`,
    nevidome: `$${bukva}$`,
    vidpovid,
    pidkazka: `Колінеарні: $\\vec{a} = k\\vec{b}$. З перших координат k = ${bukva}. Підстав у другі координати. Знак k вирішує, який із двох коренів підходить.`,
    rozviazok:
      `$\\vec{a} = k\\vec{b}$: ${bukva} = k · 1, ${c} = k · ${bukva}, тож ${bukva}² = ${c}, ${bukva} = ${t0} або ${bukva} = −${t0}. ` +
      `Тут k = ${bukva}, а для ${spiv ? 'співнапрямлених векторів k > 0' : 'протилежно напрямлених векторів k < 0'}, отже, ${bukva} = ${ch(vidpovid)}.`,
  };
}

/** Чи лежать три точки на одній прямій: AB і AC колінеарні? (Істер, вправа 9.31) */
function tryTochky(r: Vypadok): TrenZavdannia {
  const A = vektor(r, 6);
  const d = vektor(r, 3, true);
  const k = r.krim(-3, 4, [0, 1]);
  const B: Para = [A[0] + d[0], A[1] + d[1]];
  let C: Para = [A[0] + k * d[0], A[1] + k * d[1]];
  const tak = r.shans();
  if (!tak) C = [C[0], C[1] + (r.shans() ? 1 : -1)];
  const ab: Para = [B[0] - A[0], B[1] - A[1]];
  const ac: Para = [C[0] - A[0], C[1] - A[1]];
  if (ac[0] === 0 || ac[1] === 0 || (ab[0] * ac[1] === ab[1] * ac[0]) !== tak) return tryTochky(r);
  const [p, q, s] = r.vybir([['A', 'B', 'C'], ['K', 'L', 'M'], ['P', 'Q', 'R']]);
  return {
    pytannia: `Чи лежать точки ${p}${para(...A)}, ${q}${para(...B)} і ${s}${para(...C)} на одній прямій?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Знайди координати векторів ${p}${q} і ${p}${s}. Якщо вони колінеарні (координати пропорційні), точки лежать на одній прямій.`,
    rozviazok:
      `$\\overrightarrow{${p}${q}}$${para(...ab)}, $\\overrightarrow{${p}${s}}$${para(...ac)}. ` +
      (tak
        ? `$\\overrightarrow{${p}${s}} = ${k}\\overrightarrow{${p}${q}}$: вектори колінеарні і мають спільну точку ${p}, тож точки на одній прямій.`
        : `Координати не пропорційні: ${ch(ac[0])} : ${dz(ab[0])} = ${ch(ac[0] / ab[0])}, а другі координати дають інше відношення. Вектори не колінеарні — точки не на одній прямій.`),
  };
}

/** Середня лінія трикутника: AC = 2·KL, KL = ½·AC, зі знаком для протилежного напрямку (Істер, вправа 9.7). */
function serednia(r: Vypadok): TrenZavdannia {
  const varianty: [string, string, number, number, string][] = [
    ['AC', 'KL', 2, 1, 'AC вдвічі довша за KL і напрямлена так само'],
    ['CA', 'KL', -2, 1, 'CA вдвічі довша за KL, але напрямлена протилежно'],
    ['KL', 'AC', 1, 2, 'KL удвічі коротша за AC і напрямлена так само'],
    ['LK', 'AC', -1, 2, 'LK удвічі коротша за AC і напрямлена протилежно'],
  ];
  const [liva, prava, n, d, poiasnennia] = r.vybir(varianty);
  return {
    pytannia: `$KL$ — середня лінія трикутника $ABC$ ($K$ — середина $AB$, $L$ — середина $BC$). Знайди число $k$, для якого $\\overrightarrow{${liva}} = k\\overrightarrow{${prava}}$.`,
    nevidome: '$k$',
    vidpovid: vidpovidDrib(n, d),
    perevirka: rivnyiDrib(n, d),
    pidkazka: 'Середня лінія паралельна третій стороні і дорівнює її половині. Подивися, чи збігаються напрямки (від K до L — так само, як від A до C).',
    rozviazok: `Вектори $\\overrightarrow{KL}$ і $\\overrightarrow{AC}$ співнапрямлені, $KL = AC : 2$. Тому ${poiasnennia}: k = ${d === 1 ? ch(n) : `${n < 0 ? '−' : ''}1/2`}.`,
  };
}

export default {
  rivni: ['координати k·a, напрямок, модуль', 'комбінації векторів, колінеарність', 'вектор заданої довжини, параметр, три точки'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([dobutok, napriamok, modulK])(r);
    if (riven === 2) return r.vybir([kombinatsiia, kolinearni, nevidomaKoordynata, modulKombinatsii])(r);
    return r.vybir([zadanoiDovzhyny, parametr, tryTochky, serednia, kolinearni])(r);
  },
} satisfies Henerator;
