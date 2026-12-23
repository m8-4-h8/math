// Синус, косинус і тангенс кутів 30°, 45°, 60°: табличні значення (раціональні — числом, з коренями — буквою варіанта), кут за
// значенням, вирази; катет і гіпотенуза трикутника з кутом 30°, 45° чи 60° (відповіді з коренями — число перед коренем), висота
// рівностороннього трикутника, діагональ квадрата, порівняння значень за величиною кута.
import { des, type Henerator, nsd, rivnyiDrib, tvidpovidDrib, VIKNO, vidpovidDrib, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { hostryiKut, hostryiKutZruchnyi, type HostryiKutOpts, osoblyvyi } from '../hostryi-kut.ts';
import type { Funktsiia } from '../tryhonometriia.ts';

type Kod = 'h' | 'r2' | 'r3' | '1' | 't' | 's3'; // ½, √2/2, √3/2, 1, √3/3, √3
type Kut = 30 | 45 | 60;
const FN: Funktsiia[] = ['sin', 'cos', 'tg'];
const KUTY: Kut[] = [30, 45, 60];
const TEXF: Record<Funktsiia, string> = { sin: '\\sin', cos: '\\cos', tg: '\\tg' };
const TEX: Record<Kod, string> = { h: '\\frac{1}{2}', r2: '\\frac{\\sqrt{2}}{2}', r3: '\\frac{\\sqrt{3}}{2}', '1': '1', t: '\\frac{\\sqrt{3}}{3}', s3: '\\sqrt{3}' };
const TABL: Record<Kut, Record<Funktsiia, Kod>> = {
  30: { sin: 'h', cos: 'r3', tg: 't' },
  45: { sin: 'r2', cos: 'r2', tg: '1' },
  60: { sin: 'r3', cos: 'h', tg: 's3' },
};
/** Квадрати значень — звичайні дроби. */
const KV: Record<Kod, [number, number]> = { h: [1, 4], r2: [1, 2], r3: [3, 4], '1': [1, 1], t: [1, 3], s3: [3, 1] };
const LITERY = ['А', 'Б', 'В', 'Г'];
type Bukvy = [string, string, string];
const VERSHYNY: Bukvy[] = [['A', 'B', 'C'], ['K', 'M', 'P'], ['D', 'E', 'F'], ['P', 'R', 'T']];
const sm = (n: number) => `${n} см`;
const st = (x: string, y: string) => (x < y ? x + y : y + x);
const zvidky: Record<Kut, string> = {
  30: 'Половина рівностороннього трикутника зі стороною 2: катет проти кута 30° дорівнює 1, проти 60° — √3.',
  45: 'Половина квадрата зі стороною 1: катети по 1, гіпотенуза √2.',
  60: 'Половина рівностороннього трикутника зі стороною 2: катет проти кута 60° дорівнює √3, проти 30° — 1.',
};

function malunok(r: Vypadok, kut: number, o: Omit<HostryiKutOpts, 'kut'>) {
  for (let i = 0; i < 12; i++) {
    const spr: HostryiKutOpts = { kut, povorot: r.vybir([0, 0, 90, 180, 270, 25, 140, 205, 320]), dzerkalo: r.shans(), ...o };
    if (hostryiKutZruchnyi(spr)) return hostryiKut(spr);
  }
  return hostryiKut({ kut, ...o });
}

// ——— Рівень 1 ———

/** Значення за таблицею: раціональне — числом, з коренем — вибрати варіант. */
function znachennia(r: Vypadok): TrenZavdannia {
  const [fn, k] = [r.vybir(FN), r.vybir(KUTY)];
  const kod = TABL[k][fn];
  if (kod === 'h' || kod === '1')
    return {
      pytannia: 'Обчисли.',
      vyraz: `${fn} ${k}° =`,
      vidpovid: kod === '1' ? '1' : ['0,5', '1/2'],
      pidkazka: zvidky[k],
      rozviazok: kod === '1' ? 'У рівнобедреному прямокутному трикутнику катети рівні, тож їх відношення tg 45° дорівнює 1.' : `Катет проти кута 30° — половина гіпотенузи. ${fn === 'sin' ? 'Це sin 30°' : 'Для кута 60° цей катет прилеглий, тож це cos 60°'}: 1 : 2 = 0,5.`,
    };
  const inshi: Record<string, Kod[]> = { r2: ['h', 'r3', 's3'], r3: ['h', 'r2', 't'], t: ['s3', 'r3', 'h'], s3: ['t', 'r3', '1'] };
  const usi = r.peremishaty([kod, ...inshi[kod]]);
  const vidp = LITERY[usi.indexOf(kod)];
  return {
    pytannia: `Чому дорівнює ${fn} ${k}°?\n${usi.map((x, i) => `${LITERY[i]}) $${TEX[x]}$`).join('   ')}`,
    malunok: osoblyvyi({ vyd: k === 45 ? 'kvadrat' : 'trykutnyk' }),
    vidpovid: vidp,
    varianty: LITERY,
    pidkazka: `${zvidky[k]} ${fn === 'sin' ? 'Синус — протилежний катет до гіпотенузи.' : fn === 'cos' ? 'Косинус — прилеглий катет до гіпотенузи.' : 'Тангенс — протилежний катет до прилеглого.'}`,
    rozviazok: `Для кута ${k}° ${STORONY[k]}. $${TEXF[fn]} ${k}° = ${POIASN[k][fn]}$. Правильно ${vidp}.`,
  };
}
const STORONY: Record<Kut, string> = {
  30: 'протилежний катет 1, прилеглий √3, гіпотенуза 2',
  45: 'обидва катети по 1, гіпотенуза √2',
  60: 'протилежний катет √3, прилеглий 1, гіпотенуза 2',
};
const POIASN: Record<Kut, Record<Funktsiia, string>> = {
  30: { sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tg: '\\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3}' },
  45: { sin: '\\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}', cos: '\\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}', tg: '\\frac{1}{1} = 1' },
  60: { sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tg: '\\frac{\\sqrt{3}}{1} = \\sqrt{3}' },
};

/** Кут за значенням. */
function kutZaZnachenniam(r: Vypadok): TrenZavdannia {
  const [fn, k] = [r.vybir(FN), r.vybir(KUTY)];
  return {
    pytannia: `Знайди гострий кут $\\alpha$, якщо $${TEXF[fn]} \\alpha = ${TEX[TABL[k][fn]]}$.`,
    vidpovid: k,
    odynytsi: '°',
    nevidome: '$\\alpha$',
    pidkazka: 'Згадай два трикутники: половину квадрата (1, 1, √2) і половину рівностороннього трикутника (1, √3, 2).',
    rozviazok: `${zvidky[k]} $${TEXF[fn]} ${k}° = ${TEX[TABL[k][fn]]}$, тож $\\alpha = ${k}°$.`,
  };
}

/** Кут за двома сторонами: гіпотенуза вдвічі довша за катет, катети рівні. */
function kutZaStoronamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(VERSHYNY);
  const x = r.chyslo(3, 15);
  const typ = r.chyslo(0, 2);
  const T = [...l].sort().join('');
  const [bc, ac, ab] = [st(l[1], l[2]), st(l[0], l[2]), st(l[0], l[1])];
  // Малюнка немає: за справжньою формою трикутника кут 30°, 45° чи 60° видно на око.
  const [k, dano, roz] = [
    [30, `${bc} = ${sm(x)}, ${ab} = ${sm(2 * x)}`, `${bc} — протилежний катет, ${ab} — гіпотенуза. sin ${l[0]}: ${x} : ${2 * x} = 0,5. Такий синус має кут 30°.`],
    [60, `${ac} = ${sm(x)}, ${ab} = ${sm(2 * x)}`, `${ac} — прилеглий катет, ${ab} — гіпотенуза. cos ${l[0]}: ${x} : ${2 * x} = 0,5. Такий косинус має кут 60°.`],
    [45, `${bc} = ${sm(x)}, ${ac} = ${sm(x)}`, `${bc} і ${ac} — катети. tg ${l[0]}: ${x} : ${x} = 1. Такий тангенс має кут 45°.`],
  ][typ] as [Kut, string, string];
  return {
    pytannia: `У трикутнику ${T} кут ${l[2]} прямий, ${dano}. Знайди кут ${l[0]}.`,
    vidpovid: k,
    odynytsi: '°',
    pidkazka: `Намалюй трикутник і підпиши сторони. Яке відношення вони дають для кута ${l[0]} — синус, косинус чи тангенс? У якого кута воно таке?`,
    rozviazok: roz,
  };
}

// ——— Рівень 2 ———

const suma = (a: [number, number], b: [number, number]): [number, number] => {
  const [n, d] = [a[0] * b[1] + b[0] * a[1], a[1] * b[1]];
  const k = nsd(n, d) || 1;
  return [n / k, d / k];
};
function vidpDrib([n, d]: [number, number]) {
  return { vidpovid: vidpovidDrib(n, d).slice(0, 1), perevirka: rivnyiDrib(n, d), pokaz: `$${tvidpovidDrib(n, d, false)}$` };
}

/** 2 sin 30° + 3 tg 45° — лише раціональні значення. */
function vyrazProstyi(r: Vypadok): TrenZavdannia {
  const RAC: [string, number][] = [['sin 30°', 5], ['cos 60°', 5], ['tg 45°', 10]]; // у десятих
  for (;;) {
    const [a, b] = r.peremishaty(RAC).slice(0, 2);
    const [m, n] = [r.chyslo(1, 8), r.chyslo(1, 8)];
    const minus = r.shans();
    const rez = m * a[1] + (minus ? -1 : 1) * n * b[1];
    if (rez <= 0) continue;
    const kf = (k: number) => (k === 1 ? '' : `${k} `);
    const mn = (k: number, x: number) => `${k === 1 ? '' : `${k} · `}${x === 10 ? '1' : '0,5'}`;
    return {
      pytannia: 'Обчисли без калькулятора.',
      vyraz: `${kf(m)}${a[0]} ${minus ? '−' : '+'} ${kf(n)}${b[0]} =`,
      vidpovid: des(rez, 1),
      pidkazka: 'sin 30° = cos 60° = 0,5; tg 45° = 1. Спершу підстав значення, потім множ і додавай.',
      rozviazok: `${mn(m, a[1])} ${minus ? '−' : '+'} ${mn(n, b[1])} = ${des(m * a[1], 1)} ${minus ? '−' : '+'} ${des(n * b[1], 1)} = ${des(rez, 1)}.`,
    };
  }
}

/** Квадрати табличних значень: корені зникають. */
function vyrazKvadraty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f1, f2] = [r.vybir(FN), r.vybir(FN)];
    const [k1, k2] = [r.vybir(KUTY), r.vybir(KUTY)];
    if ((f1 === f2 && k1 === k2) || (TABL[k1][f1] === 'h' && TABL[k2][f2] === 'h')) continue;
    const [q1, q2] = [KV[TABL[k1][f1]], KV[TABL[k2][f2]]];
    const minus = r.shans(0.4);
    const rez = suma(q1, [minus ? -q2[0] : q2[0], q2[1]]);
    if (rez[0] <= 0) continue;
    const t = (q: [number, number]) => (q[1] === 1 ? String(q[0]) : `\\frac{${q[0]}}{${q[1]}}`);
    const kvadrat = (kod: Kod) => (kod === 's3' ? '\\left(\\sqrt{3}\\right)^2 = 3' : kod === '1' ? '1^2 = 1' : `\\left(${TEX[kod]}\\right)^2 = ${t(KV[kod])}`);
    return {
      pytannia: `Обчисли $${TEXF[f1]}^2 ${k1}° ${minus ? '-' : '+'} ${TEXF[f2]}^2 ${k2}°$. Дробову відповідь запиши через риску або десятковим дробом.`,
      ...vidpDrib(rez),
      pidkazka: 'Запис $\\sin^2 \\alpha$ означає $(\\sin \\alpha)^2$. Піднеси табличне значення до квадрата: корінь зникне.',
      rozviazok: `$${TEXF[f1]}^2 ${k1}°$: $${kvadrat(TABL[k1][f1])}$. $${TEXF[f2]}^2 ${k2}°$: $${kvadrat(TABL[k2][f2])}$. Разом: $${t(q1)} ${minus ? '-' : '+'} ${t(q2)} = ${t(rez)}$.`,
    };
  }
}

/** Що більше: синуси зростають із кутом, косинуси спадають. */
function shchoBilshe(r: Vypadok): TrenZavdannia {
  const fn = r.vybir(FN);
  const riznyi = r.shans(0.3);
  const [a, b] = r.rizni(2, 2, 17).map((x) => 5 * x);
  if (riznyi) {
    // sin проти cos: порівнюємо кути, замінивши косинус на синус.
    const [x, y] = r.rizni(2, 1, 8).map((v) => 10 * v);
    if (x + y !== 90) {
      const vidp = x > 90 - y ? `sin ${x}°` : `cos ${y}°`;
      return {
        pytannia: `Що більше: sin ${x}° чи cos ${y}°?`,
        vidpovid: vidp,
        varianty: [`sin ${x}°`, `cos ${y}°`, 'однакові'],
        pidkazka: `Заміни косинус на синус: cos ${y}° = sin (90° − ${y}°).`,
        rozviazok: `cos ${y}° = sin (90° − ${y}°) = sin ${90 - y}°. Що більший гострий кут, то більший синус: ${Math.max(x, 90 - y)}° > ${Math.min(x, 90 - y)}°, тож більше ${vidp}.`,
      };
    }
    return {
      pytannia: `Що більше: sin ${x}° чи cos ${y}°?`,
      vidpovid: 'однакові',
      varianty: [`sin ${x}°`, `cos ${y}°`, 'однакові'],
      pidkazka: `Заміни косинус на синус: cos ${y}° = sin (90° − ${y}°).`,
      rozviazok: `cos ${y}° = sin (90° − ${y}°) = sin ${x}° — однакові.`,
    };
  }
  const [bil, men] = [Math.max(a, b), Math.min(a, b)];
  const vidp = `${fn} ${fn === 'cos' ? men : bil}°`;
  return {
    pytannia: `Що більше: ${fn} ${a}° чи ${fn} ${b}°?`,
    vidpovid: vidp,
    varianty: [`${fn} ${a}°`, `${fn} ${b}°`, 'однакові'],
    pidkazka: 'Порівняй табличні значення для 30° і 60°: як змінюється число, коли кут збільшується?',
    rozviazok: fn === 'cos' ? `Що більший гострий кут, то менший прилеглий катет, а гіпотенуза та сама: косинус спадає. ${men}° < ${bil}°, тож більше ${vidp}.` : `Що більший гострий кут, то більший ${fn === 'sin' ? 'синус' : 'тангенс'}. ${bil}° > ${men}°, тож більше ${vidp}.`,
  };
}

/** Кут 30°, 45°, 60° і сторона → друга сторона: відповідь ціла. */
function storonaTsila(r: Vypadok): TrenZavdannia {
  const l = r.vybir(VERSHYNY);
  const T = [...l].sort().join('');
  const [bc, ac, ab] = [st(l[1], l[2]), st(l[0], l[2]), st(l[0], l[1])];
  const x = r.chyslo(3, 15);
  const typ = r.chyslo(0, 4);
  const v = [
    { k: 30, d: [ab, 2 * x], s: [bc, x], p: { c: sm(2 * x), a: '?' }, roz: `${bc} — катет проти кута 30°: ${ab} · sin 30°, тобто ${2 * x} · 0,5 = ${x} см.` },
    { k: 60, d: [ab, 2 * x], s: [ac, x], p: { c: sm(2 * x), b: '?' }, roz: `${ac} — прилеглий катет: ${ab} · cos 60°, тобто ${2 * x} · 0,5 = ${x} см.` },
    { k: 45, d: [ac, x], s: [bc, x], p: { b: sm(x), a: '?' }, roz: `tg 45° = 1, тож катети рівні: ${bc} теж ${x} см.` },
    { k: 30, d: [bc, x], s: [ab, 2 * x], p: { a: sm(x), c: '?' }, roz: `sin 30° = 0,5 — це відношення ${bc} до ${ab}. ${ab}: ${x} : 0,5 = ${2 * x} см.` },
    { k: 60, d: [ac, x], s: [ab, 2 * x], p: { b: sm(x), c: '?' }, roz: `cos 60° = 0,5 — це відношення ${ac} до ${ab}. ${ab}: ${x} : 0,5 = ${2 * x} см.` },
  ][typ];
  return {
    pytannia: `У трикутнику ${T} кут ${l[2]} прямий, кут ${l[0]} дорівнює ${v.k}°, ${v.d[0]} = ${sm(v.d[1] as number)}. Знайди ${v.s[0]}.`,
    malunok: malunok(r, v.k, { litery: l, kuty: { A: `${v.k}°` }, pidpysy: v.p }),
    vidpovid: v.s[1],
    odynytsi: 'см',
    pidkazka: `Які сторони відомі й шукані для кута ${l[0]}: протилежний катет, прилеглий чи гіпотенуза? Вибери функцію, що їх пов'язує.`,
    rozviazok: v.roz,
  };
}

// ——— Рівень 3 ———

/** Відповідь виду k√3 чи k√2. */
function storonaZKorenem(r: Vypadok): TrenZavdannia {
  const l = r.vybir(VERSHYNY);
  const T = [...l].sort().join('');
  const [bc, ac, ab] = [st(l[1], l[2]), st(l[0], l[2]), st(l[0], l[1])];
  const x = r.chyslo(2, 12);
  const y = 3 * r.chyslo(1, 6);
  const typ = r.chyslo(0, 5);
  const v = [
    { k: 60, d: [ab, 2 * x], s: bc, m: x, q: 3, p: { c: sm(2 * x), a: '?' }, roz: `$${bc} = ${2 * x} \\cdot \\sin 60° = ${2 * x} \\cdot \\frac{\\sqrt{3}}{2} = ${x}\\sqrt{3}$ см` },
    { k: 30, d: [ab, 2 * x], s: ac, m: x, q: 3, p: { c: sm(2 * x), b: '?' }, roz: `$${ac} = ${2 * x} \\cdot \\cos 30° = ${2 * x} \\cdot \\frac{\\sqrt{3}}{2} = ${x}\\sqrt{3}$ см` },
    { k: 60, d: [ac, x], s: bc, m: x, q: 3, p: { b: sm(x), a: '?' }, roz: `$${bc} = ${x} \\cdot \\tg 60° = ${x}\\sqrt{3}$ см` },
    { k: 30, d: [ac, y], s: bc, m: y / 3, q: 3, p: { b: sm(y), a: '?' }, roz: `$${bc} = ${y} \\cdot \\tg 30° = ${y} \\cdot \\frac{\\sqrt{3}}{3} = ${y / 3 === 1 ? '' : y / 3}\\sqrt{3}$ см` },
    { k: 45, d: [ab, 2 * x], s: bc, m: x, q: 2, p: { c: sm(2 * x), a: '?' }, roz: `$${bc} = ${2 * x} \\cdot \\sin 45° = ${2 * x} \\cdot \\frac{\\sqrt{2}}{2} = ${x}\\sqrt{2}$ см` },
    { k: 45, d: [ac, x], s: ab, m: x, q: 2, p: { b: sm(x), c: '?' }, roz: `$${ab} = ${x} : \\cos 45° = ${x} : \\frac{\\sqrt{2}}{2} = \\frac{${2 * x}}{\\sqrt{2}} = ${x}\\sqrt{2}$ см` },
  ][typ];
  return {
    pytannia: `У трикутнику ${T} кут ${l[2]} прямий, кут ${l[0]} дорівнює ${v.k}°, ${v.d[0]} = ${sm(v.d[1] as number)}. Знайди ${v.s}. Яке число стоїть перед коренем?`,
    malunok: malunok(r, v.k, { litery: l, kuty: { A: `${v.k}°` }, pidpysy: v.p }),
    vyraz: `$${v.s} = \\square\\sqrt{${v.q}}$ см`,
    vidpovid: v.m,
    nevidome: VIKNO,
    pidkazka: `Вибери функцію, що пов'язує відому й шукану сторони, і підстав табличне значення для ${v.k}°.`,
    rozviazok: `${v.roz}. Перед коренем — ${v.m}.`,
  };
}

/** Рівносторонній трикутник і квадрат. */
function fihury(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 12);
  const typ = r.chyslo(0, 3);
  if (typ === 0)
    return {
      pytannia: `Сторона рівностороннього трикутника — ${sm(2 * x)}. Знайди його висоту. Яке число стоїть перед коренем?`,
      malunok: osoblyvyi({ vyd: 'trykutnyk', pidpysy: { a: '?', c: String(2 * x) } }),
      vyraz: '$h = \\square\\sqrt{3}$ см',
      vidpovid: x,
      nevidome: VIKNO,
      pidkazka: 'Висота — катет проти кута 60°, сторона — гіпотенуза.',
      rozviazok: `$h = ${2 * x} \\cdot \\sin 60° = ${2 * x} \\cdot \\frac{\\sqrt{3}}{2} = ${x}\\sqrt{3}$ см. Перед коренем — ${x}.`,
    };
  if (typ === 1)
    return {
      pytannia: `Сторона квадрата — ${sm(x)}. Знайди його діагональ. Яке число стоїть перед коренем?`,
      malunok: osoblyvyi({ vyd: 'kvadrat', pidpysy: { a: String(x), b: String(x), c: '?' } }),
      vyraz: '$d = \\square\\sqrt{2}$ см',
      vidpovid: x,
      nevidome: VIKNO,
      pidkazka: 'Діагональ — гіпотенуза трикутника з двома катетами по стороні квадрата й кутами 45°.',
      rozviazok: `$d = ${x} : \\cos 45° = ${x} : \\frac{\\sqrt{2}}{2} = ${x}\\sqrt{2}$ см. Перед коренем — ${x}.`,
    };
  if (typ === 2)
    return {
      pytannia: `Діагональ прямокутника дорівнює ${sm(2 * x)} і утворює з більшою стороною кут 30°. Знайди більшу сторону. Яке число стоїть перед коренем?`,
      vyraz: '$a = \\square\\sqrt{3}$ см',
      vidpovid: x,
      nevidome: VIKNO,
      pidkazka: 'Діагональ — гіпотенуза, більша сторона — катет, прилеглий до кута 30°.',
      rozviazok: `$a = ${2 * x} \\cdot \\cos 30° = ${2 * x} \\cdot \\frac{\\sqrt{3}}{2} = ${x}\\sqrt{3}$ см. Перед коренем — ${x}.`,
    };
  return {
    pytannia: `Сторона ромба — ${sm(2 * x)}, гострий кут — 60°. Знайди висоту ромба. Яке число стоїть перед коренем?`,
    vyraz: '$h = \\square\\sqrt{3}$ см',
    vidpovid: x,
    nevidome: VIKNO,
    pidkazka: 'Проведи висоту з вершини тупого кута: сторона ромба — гіпотенуза, висота — катет проти кута 60°.',
    rozviazok: `$h = ${2 * x} \\cdot \\sin 60° = ${2 * x} \\cdot \\frac{\\sqrt{3}}{2} = ${x}\\sqrt{3}$ см. Перед коренем — ${x}.`,
  };
}

/** Рівнобедрений трикутник і трапеція з кутом 30° чи 60°. */
function skladeni(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(3, 14);
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: `Бічна сторона рівнобедреного трикутника — ${sm(2 * x)}, кут при основі — 60°. Знайди периметр трикутника.`,
      vidpovid: 6 * x,
      odynytsi: 'см',
      pidkazka: 'Проведи висоту до основи: половина основи — катет, прилеглий до кута 60°.',
      rozviazok: `Половина основи: ${2 * x} · 0,5 = ${x} см, основа: 2 · ${x} = ${2 * x} см. Трикутник рівносторонній. Периметр: 3 · ${2 * x} = ${6 * x} см.`,
    };
  if (typ === 1) {
    const a = r.chyslo(4, 12);
    return {
      pytannia: `Бічна сторона рівнобічної трапеції — ${sm(2 * x)}, менша основа — ${sm(a)}, гострий кут — 60°. Знайди більшу основу.`,
      vidpovid: a + 2 * x,
      odynytsi: 'см',
      pidkazka: 'Проведи дві висоти. Вони відтинають два рівні прямокутні трикутники з кутом 60°.',
      rozviazok: `Катет, прилеглий до кута 60°: ${2 * x} · 0,5 = ${x} см. Таких відрізків два: ${a} + 2 · ${x} = ${a + 2 * x} см.`,
    };
  }
  return {
    pytannia: `Стежка навпростець піднімається на пагорб під кутом 30° до горизонту. Довжина стежки — ${20 * x} м. Яка висота пагорба?`,
    vidpovid: 10 * x,
    odynytsi: 'м',
    pidkazka: 'Стежка — гіпотенуза, висота пагорба — катет проти кута 30°.',
    rozviazok: `Висота: ${20 * x} · sin 30°, тобто ${20 * x} · 0,5 = ${10 * x} м.`,
  };
}

export default {
  rivni: ['табличні значення', 'вирази, порівняння, сторона трикутника', 'відповіді з коренями, квадрат, ромб, трапеція'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachennia, znachennia, kutZaZnachenniam, kutZaStoronamy])(r);
    if (riven === 2) return r.vybir([vyrazProstyi, vyrazKvadraty, vyrazKvadraty, shchoBilshe, storonaTsila, storonaTsila])(r);
    return r.vybir([storonaZKorenem, storonaZKorenem, storonaZKorenem, fihury, fihury, skladeni])(r);
  },
} satisfies Henerator;
