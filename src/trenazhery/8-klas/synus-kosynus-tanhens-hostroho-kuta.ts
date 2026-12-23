// Синус, косинус і тангенс гострого кута: який катет протилежний, а який прилеглий, відношення за трьома сторонами; за двома
// сторонами (третя — за теоремою Піфагора), який кут мали на увазі, синус одного гострого кута — косинус другого, чи може
// синус бути більшим за 1; сторона за відомим синусом, косинусом чи тангенсом, побудова кута, ухил дороги й гірка.
import { des, type Henerator, nsd, rivnyiDrib, skilky, tvidpovidDrib, vidpovidDrib, type Vypadok, type TrenZavdannia, zrazok, ZRAZKY } from '../dopomoha.ts';
import { hostryiKut, hostryiKutZruchnyi, type HostryiKutOpts } from '../hostryi-kut.ts';
import type { Funktsiia } from '../tryhonometriia.ts';

type Bukvy = [string, string, string];
/** Остання буква — вершина прямого кута. */
const LITERY: Bukvy[] = [['A', 'B', 'C'], ['K', 'M', 'P'], ['D', 'E', 'F'], ['M', 'N', 'K'], ['P', 'R', 'T'], ['B', 'C', 'A']];
const TRIIKY = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
const FN: Funktsiia[] = ['sin', 'cos', 'tg'];
const TEXF: Record<Funktsiia, string> = { sin: '\\sin', cos: '\\cos', tg: '\\tg' };
const SHCHO: Record<Funktsiia, string> = {
  sin: 'протилежного катета до гіпотенузи',
  cos: 'прилеглого катета до гіпотенузи',
  tg: 'протилежного катета до прилеглого',
};
const sm = (n: number) => `${n} см`;
const korin = (n: number) => `$\\sqrt{${n * n}} = ${n}$`;

/** Прямокутний трикутник зі сторонами a = BC, b = AC, c = AB; катети можуть помінятися. */
function storony(r: Vypadok, max = 41, mnozhnyky = 1) {
  const t = r.vybir(TRIIKY.filter((x) => x[2] <= max));
  const k = r.chyslo(1, Math.max(1, Math.min(mnozhnyky, Math.floor(max / t[2]))));
  const [a, b] = r.shans() ? [t[0], t[1]] : [t[1], t[0]];
  return { a: a * k, b: b * k, c: t[2] * k };
}
type Try = { a: number; b: number; c: number };
/** Відношення для кута при вершині A (`v` = 0) чи B (`v` = 1): [чисельник, знаменник]. */
function vidnosh(fn: Funktsiia, { a, b, c }: Try, v: 0 | 1): [number, number] {
  const [pr, su] = v === 0 ? [a, b] : [b, a];
  return fn === 'sin' ? [pr, c] : fn === 'cos' ? [su, c] : [pr, su];
}
/** Назва відрізка й трикутника — букви за абеткою. */
const st = (x: string, y: string) => (x < y ? x + y : y + x);
const tr = (l: Bukvy) => [...l].sort().join('');
/** Назви сторін відносно кута: протилежний, прилеглий, гіпотенуза. */
function bik([A, B, C]: Bukvy, v: 0 | 1) {
  const [ga, gb, gc] = [st(B, C), st(A, C), st(A, B)];
  return v === 0 ? { pr: ga, su: gb, hip: gc, v: A } : { pr: gb, su: ga, hip: gc, v: B };
}
const vidnoshBukvamy = (fn: Funktsiia, x: ReturnType<typeof bik>) => (fn === 'sin' ? [x.pr, x.hip] : fn === 'cos' ? [x.su, x.hip] : [x.pr, x.su]);
/** Малюнок у випадковому положенні, на якому всі підписи вміщаються. */
function malunok(r: Vypadok, s: Try, o: Omit<HostryiKutOpts, 'kut'>) {
  const kut = (Math.atan2(s.a, s.b) * 180) / Math.PI;
  for (let i = 0; i < 12; i++) {
    const spr: HostryiKutOpts = { kut, povorot: r.vybir([0, 0, 90, 180, 270, 30, 130, 215, 320]), dzerkalo: r.shans(), ...o };
    if (hostryiKutZruchnyi(spr)) return hostryiKut(spr);
  }
  return hostryiKut({ kut, ...o });
}
/** Дуга біля потрібного кута без підпису. */
const dugaBilia = (v: 0 | 1) => (v === 0 ? { A: '' } : { B: '' });
const vypadkovyi = (r: Vypadok): 0 | 1 => (r.shans() ? 0 : 1);
/** Відповідь-дріб: підходить будь-який рівний запис, зокрема десятковий. */
function drib([n, d]: [number, number]) {
  const vidpovid = vidpovidDrib(n, d).slice(0, 1);
  const perevirka = rivnyiDrib(n, d);
  return { vidpovid, perevirka, pokaz: `$${tvidpovidDrib(n, d, false)}$` };
}
const texDrib = ([n, d]: [number, number]) => {
  const k = nsd(n, d);
  return k === 1 ? `\\frac{${n}}{${d}}` : `\\frac{${n}}{${d}} = ${d / k === 1 ? n / k : `\\frac{${n / k}}{${d / k}}`}`;
};
const NAHADAI = 'Синус — протилежний катет до гіпотенузи, косинус — прилеглий до гіпотенузи, тангенс — протилежний до прилеглого.';

// ——— Рівень 1 ———

function yakyiKatet(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const prot = r.shans();
  const s = storony(r, 29);
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий. Який катет ${prot ? 'протилежний куту' : 'прилеглий до кута'} ${x.v}?`,
    malunok: malunok(r, s, { litery: l, kuty: dugaBilia(v) }),
    vidpovid: prot ? x.pr : x.su,
    varianty: r.peremishaty([x.pr, x.su, x.hip]),
    pidkazka: `${x.hip} — гіпотенуза, вона лежить проти прямого кута. З двох катетів прилеглий — той, що є стороною кута ${x.v}.`,
    rozviazok: prot
      ? `Катет ${x.pr} не має точки ${x.v}: він лежить навпроти кута ${x.v}, тож це протилежний катет.`
      : `Катет ${x.su} — сторона кута ${x.v}, тож це прилеглий катет. ${x.hip} — теж сторона кута, але це гіпотенуза.`,
  };
}

/** Яке відношення сторін — sin, cos чи tg кута? */
function vidnoshenniaBukvamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const fn = r.vybir(FN);
  const usi = r.peremishaty(FN);
  const zap = (g: Funktsiia) => {
    const [n, d] = vidnoshBukvamy(g, x);
    return `$\\frac{${n}}{${d}}$`;
  };
  const vidp = ['А', 'Б', 'В'][usi.indexOf(fn)];
  const [n, d] = vidnoshBukvamy(fn, x);
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий. Чому дорівнює ${fn} ${x.v}?\nА) ${zap(usi[0])}   Б) ${zap(usi[1])}   В) ${zap(usi[2])}`,
    malunok: malunok(r, storony(r, 29), { litery: l, kuty: dugaBilia(v) }),
    vidpovid: vidp,
    varianty: ['А', 'Б', 'В'],
    pidkazka: `Для кута ${x.v}: протилежний катет ${x.pr}, прилеглий ${x.su}, гіпотенуза ${x.hip}. ${NAHADAI}`,
    rozviazok: `${fn} ${x.v} — відношення ${SHCHO[fn]}, тобто ${n} до ${d}. Правильно ${vidp}.`,
  };
}

/** Три сторони дано: знайти відношення. */
function zaTrymaStoronamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const fn = r.vybir(FN);
  const s = storony(r, 30, 3);
  const w = vidnosh(fn, s, v);
  const { vidpovid, perevirka, pokaz } = drib(w);
  const [n, d] = vidnoshBukvamy(fn, x);
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${st(l[1], l[2])} = ${s.a}, ${st(l[0], l[2])} = ${s.b}, ${st(l[0], l[1])} = ${s.c}. Знайди ${fn} ${x.v}. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
    malunok: malunok(r, s, { litery: l, kuty: dugaBilia(v), pidpysy: { a: String(s.a), b: String(s.b), c: String(s.c) } }),
    vidpovid,
    perevirka,
    pokaz,
    pidkazka: `${fn} ${x.v} — відношення ${SHCHO[fn]}. Який катет протилежний куту ${x.v}?`,
    rozviazok: `Для кута ${x.v} протилежний катет — ${x.pr}, прилеглий — ${x.su}, гіпотенуза — ${x.hip}. $${TEXF[fn]} ${x.v} = \\frac{${n}}{${d}} = ${texDrib(w)}$.`,
  };
}

// ——— Рівень 2 ———

/** Дві сторони дано, третю — за теоремою Піфагора. */
function zaDvomaStoronamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const s = storony(r, 41, 3);
  const [pr, su] = v === 0 ? [s.a, s.b] : [s.b, s.a];
  // Шукане відношення обов'язково містить невідому сторону.
  const nevid = r.vybir(['pr', 'su', 'c'] as const);
  const fn = r.vybir((nevid === 'pr' ? ['sin', 'tg'] : nevid === 'su' ? ['cos', 'tg'] : ['sin', 'cos']) as Funktsiia[]);
  const w = vidnosh(fn, s, v);
  const { vidpovid, perevirka, pokaz } = drib(w);
  const dano = [nevid !== 'pr' && `${x.pr} = ${sm(pr)}`, nevid !== 'su' && `${x.su} = ${sm(su)}`, nevid !== 'c' && `${x.hip} = ${sm(s.c)}`].filter(Boolean).join(', ');
  const [nv, zn, dii] =
    nevid === 'c'
      ? [x.hip, s.c, `${pr}² + ${su}² = ${pr * pr} + ${su * su} = ${s.c * s.c}`]
      : nevid === 'pr'
        ? [x.pr, pr, `${s.c}² − ${su}² = ${s.c * s.c} − ${su * su} = ${pr * pr}`]
        : [x.su, su, `${s.c}² − ${pr}² = ${s.c * s.c} − ${pr * pr} = ${su * su}`];
  const p = { a: v === 0 ? (nevid === 'pr' ? undefined : sm(pr)) : nevid === 'su' ? undefined : sm(su), b: v === 0 ? (nevid === 'su' ? undefined : sm(su)) : nevid === 'pr' ? undefined : sm(pr), c: nevid === 'c' ? undefined : sm(s.c) };
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${dano}. Знайди ${fn} ${x.v}. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
    malunok: malunok(r, s, { litery: l, kuty: dugaBilia(v), pidpysy: p }),
    vidpovid,
    perevirka,
    pokaz,
    pidkazka: `${fn} ${x.v} — відношення ${SHCHO[fn]}. Однієї з цих сторін не дано: знайди її за теоремою Піфагора.`,
    rozviazok: `Спершу ${nv}: ${dii}, ${korin(zn)}. Для кута ${x.v}: $${TEXF[fn]} ${x.v} = \\frac{${vidnoshBukvamy(fn, x)[0]}}{${vidnoshBukvamy(fn, x)[1]}} = ${texDrib(w)}$.`,
  };
}

/** Відношення дано числами: синус, косинус чи тангенс якого кута? */
function yakaFunktsiia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(r, 37);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const fn = r.vybir(FN);
  const [n, d] = vidnosh(fn, s, v);
  const vidp = `${fn} ${x.v}`;
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${st(l[1], l[2])} = ${s.a}, ${st(l[0], l[2])} = ${s.b}, ${st(l[0], l[1])} = ${s.c}. Що дорівнює ${tDrib(n, d)}?`,
    malunok: malunok(r, s, { litery: l, kuty: dugaBilia(v), pidpysy: { a: String(s.a), b: String(s.b), c: String(s.c) } }),
    vidpovid: vidp,
    varianty: FN.map((g) => `${g} ${x.v}`),
    pidkazka: `Подивись від кута ${x.v}: ${n} — це довжина ${n === s.c ? 'гіпотенузи' : fn === 'cos' ? 'прилеглого катета' : 'протилежного катета'}. А ${d}?`,
    rozviazok: `Для кута ${x.v}: ${n} — ${fn === 'cos' ? 'прилеглий' : 'протилежний'} катет, ${d} — ${fn === 'tg' ? 'прилеглий катет' : 'гіпотенуза'}. Відношення ${SHCHO[fn]} — це ${vidp}.`,
  };
}
const tDrib = (n: number, d: number) => `$\\frac{${n}}{${d}}$`;

/** Синус одного гострого кута — косинус другого; тангенси взаємно обернені. */
function druhyiKut(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(r, 41);
  const v = vypadkovyi(r);
  const [x, y] = [bik(l, v), bik(l, v === 0 ? 1 : 0)];
  const fn = r.vybir(FN);
  const g: Funktsiia = fn === 'sin' ? 'cos' : fn === 'cos' ? 'sin' : 'tg';
  const w = vidnosh(fn, s, v);
  const u = vidnosh(g, s, v === 0 ? 1 : 0);
  const { vidpovid, perevirka, pokaz } = drib(u);
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${fn} ${x.v} = ${tDrib(...w)}. Знайди ${g} ${y.v}. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
    vidpovid,
    perevirka,
    pokaz,
    pidkazka: `Катет, протилежний куту ${x.v}, для кута ${y.v} — прилеглий. Гіпотенуза спільна.`,
    rozviazok:
      fn === 'tg'
        ? `Для кута ${x.v} протилежний катет — ${x.pr}, для кута ${y.v} він прилеглий. Відношення катетів перевертається: $\\tg ${y.v} = ${tdr(u)}$.`
        : `${fn === 'sin' ? `Протилежний куту ${x.v} катет ${x.pr}` : `Прилеглий до кута ${x.v} катет ${x.su}`} для кута ${y.v} — ${fn === 'sin' ? 'прилеглий' : 'протилежний'}. Тож ${g} ${y.v} — те саме відношення: $${TEXF[g]} ${y.v} = ${tdr(u)}$.`,
  };
}
const tdr = ([n, d]: [number, number]) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);

/** Чи може синус (косинус, тангенс) гострого кута мати таке значення? */
function chyMozhe(r: Vypadok): TrenZavdannia {
  const fn = r.vybir(['sin', 'cos', 'tg'] as const);
  const velyke = r.shans(0.6);
  const zn = velyke ? r.chyslo(11, 39) : r.chyslo(1, 9);
  const tak = fn === 'tg' || !velyke;
  const z = des(zn, 1);
  const NAZVA: Record<Funktsiia, string> = { sin: 'синус', cos: 'косинус', tg: 'тангенс' };
  return {
    pytannia: `Чи може ${NAZVA[fn]} гострого кута прямокутного трикутника дорівнювати ${z}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: fn === 'tg' ? 'Тангенс — відношення двох катетів. Чи може один катет бути довшим за другий?' : 'Порівняй катет і гіпотенузу: що довше?',
    rozviazok:
      fn === 'tg'
        ? `Так: тангенс — відношення катетів, а протилежний катет може бути й довшим, і коротшим за прилеглий.`
        : tak
          ? `Так: катет коротший за гіпотенузу, тому ${NAZVA[fn]} — будь-яке число між 0 і 1.`
          : `Ні: катет коротший за гіпотенузу, тому ${NAZVA[fn]} менший за 1, а ${z} > 1.`,
  };
}

/** Трикутник збільшили — кут і відношення ті самі. */
function zbilshyly(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const k = r.chyslo(2, 6);
  const bilshe = r.shans();
  const fn = r.vybir(FN);
  const v = l[r.chyslo(0, 1)];
  const raziv = k < 5 ? 'рази' : 'разів';
  return {
    pytannia: `Усі сторони прямокутного трикутника ${tr(l)} ${bilshe ? 'збільшили' : 'зменшили'} в ${k} ${raziv}. Кут ${l[2]} прямий. Що сталося з ${fn} ${v}?`,
    vidpovid: 'не змінився',
    varianty: [`збільшився в ${k} ${raziv}`, `зменшився в ${k} ${raziv}`, 'не змінився'],
    pidkazka: 'Новий трикутник подібний початковому. Що відбувається з кутами? А з відношенням двох сторін?',
    rozviazok: `Чисельник і знаменник відношення змінилися в ${k} ${raziv} кожен, тож саме відношення таке саме. Кут теж не змінився: ${fn} ${v} не змінився.`,
  };
}

// ——— Рівень 3 ———

/** Відношення й одна сторона → друга сторона. */
function storonaZaVidnoshenniam(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const fn = r.vybir(FN);
  const s = storony(r, 29);
  const k = r.chyslo(2, 6);
  const [n, d] = vidnosh(fn, s, v);
  const [bn, bd] = vidnoshBukvamy(fn, x);
  const naChyselnyk = r.shans(0.55); // дано знаменник → шукаємо чисельник
  const [dano, zn, shuk, vidp, q] = naChyselnyk ? [bd, d * k, bn, n * k, d] : [bn, n * k, bd, d * k, n];
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${fn} ${x.v} = ${tDrib(n, d)}, ${dano} = ${sm(zn)}. Знайди ${shuk}.`,
    vidpovid: vidp,
    odynytsi: 'см',
    pidkazka: `${fn} ${x.v} — це відношення ${bn} до ${bd}, тобто ${n} до ${d}. Скільки сантиметрів в одній частині?`,
    rozviazok: `$${TEXF[fn]} ${x.v} = \\frac{${bn}}{${bd}} = \\frac{${n}}{${d}}$. ${dano} — це ${skilky(q, 'рівна частина', 'рівні частини', 'рівних частин')}, одна частина: ${zn} : ${q} = ${k} см. ${shuk}: ${naChyselnyk ? n : d} · ${k} = ${vidp} см.`,
  };
}

/** Синус (косинус) і гіпотенуза → катет, якого у відношенні немає. */
function inshyiKatet(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vypadkovyi(r);
  const x = bik(l, v);
  const fn = r.vybir(['sin', 'cos'] as const);
  const s = storony(r, 25);
  const k = r.chyslo(2, 5);
  const [n, d] = vidnosh(fn, s, v);
  const druhyi = Math.sqrt(d * d - n * n);
  const [vid, shuk] = fn === 'sin' ? [x.pr, x.su] : [x.su, x.pr];
  const [c, a, b] = [d * k, n * k, druhyi * k];
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${fn} ${x.v} = ${tDrib(n, d)}, гіпотенуза ${x.hip} = ${sm(c)}. Знайди катет ${shuk}.`,
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: `У відношенні ${fn} ${x.v} є катет ${vid}, а не ${shuk}. Спершу знайди ${vid}, потім — теорема Піфагора.`,
    rozviazok: `$\\frac{${vid}}{${x.hip}} = \\frac{${n}}{${d}}$, одна частина: ${c} : ${d} = ${k} см, ${vid}: ${n} · ${k} = ${a} см. ${shuk}: ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, ${korin(b)}, тож ${shuk} = ${b} см.`,
  };
}

/** Який трикутник побудувати, щоб дістати кут із таким синусом (косинусом, тангенсом)? */
function pobudova(r: Vypadok): TrenZavdannia {
  const fn = r.vybir(FN);
  // Нескоротний дріб: 4/8 дитина справедливо захоче скоротити.
  const [n, d] = r.vybir([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7], [4, 7], [5, 7], [3, 8], [5, 8], [7, 8], [4, 9], [5, 9], [7, 9]]);
  const ZAPYS: Record<Funktsiia, string> = {
    sin: `катет ${n} і гіпотенуза ${d}, кут — проти цього катета`,
    cos: `катет ${n} і гіпотенуза ${d}, кут — прилеглий до цього катета`,
    tg: `катети ${n} і ${d}, кут — проти катета ${n}`,
  };
  const usi = r.peremishaty(FN);
  const vidp = ['А', 'Б', 'В'][usi.indexOf(fn)];
  const NAZVA: Record<Funktsiia, string> = { sin: 'синус', cos: 'косинус', tg: 'тангенс' };
  return {
    pytannia: `Треба побудувати кут, ${NAZVA[fn]} якого дорівнює ${tDrib(n, d)}. Який прямокутний трикутник для цього побудувати?\nА) ${ZAPYS[usi[0]]}\nБ) ${ZAPYS[usi[1]]}\nВ) ${ZAPYS[usi[2]]}`,
    vidpovid: vidp,
    varianty: ['А', 'Б', 'В'],
    pidkazka: `${NAZVA[fn][0].toUpperCase() + NAZVA[fn].slice(1)} — відношення ${SHCHO[fn]}. ${n} — чисельник, ${d} — знаменник.`,
    rozviazok: `${NAZVA[fn][0].toUpperCase() + NAZVA[fn].slice(1)} — відношення ${SHCHO[fn]}. Тож потрібні ${ZAPYS[fn]}. Правильно ${vidp}.`,
  };
}

/** Гірка, драбина: синус і косинус десятковим дробом. */
function hirka(r: Vypadok): TrenZavdannia {
  const [n, d] = r.vybir([[3, 5], [4, 5], [7, 25], [24, 25]]);
  const k = d === 25 ? r.vybir([0.2, 0.4]) : r.vybir([0.5, 1, 1.5, 2]);
  const kr = (y: number) => des(Math.round(y * 10), 1);
  const [a, c] = [n * k, d * k];
  const drabyna = n / d > 0.7;
  return {
    pytannia: drabyna
      ? `Драбина завдовжки ${kr(c)} м спирається на стіну на висоті ${kr(a)} м. Знайди синус кута, який вона утворює із землею. Запиши десятковим дробом.`
      : `Гірка на майданчику завдовжки ${kr(c)} м має висоту ${kr(a)} м. Знайди синус кута її нахилу до землі. Запиши десятковим дробом.`,
    vidpovid: des((n * 100) / d, 2),
    perevirka: rivnyiDrib(n, d),
    pidkazka: `${drabyna ? 'Драбина, стіна й земля' : 'Гірка, її висота й земля'} утворюють прямокутний трикутник. ${drabyna ? 'Драбина' : 'Схил'} — гіпотенуза, висота — катет, протилежний куту.`,
    rozviazok: `Синус — відношення висоти до довжини: ${kr(a)} : ${kr(c)} = ${des((n * 100) / d, 2)}.`,
  };
}

/** Ухил дороги у відсотках — тангенс кута підйому. */
function ukhyl(r: Vypadok): TrenZavdannia {
  const p = r.chyslo(4, 14);
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: `На дорожньому знаку «Крутий підйом» написано ${p} %. Це означає, що на кожні 100 м по горизонталі дорога піднімається на ${p} м. Знайди тангенс кута підйому. Запиши десятковим дробом.`,
      vidpovid: des(p, 2),
      perevirka: rivnyiDrib(p, 100),
      pidkazka: 'Підйом — катет, протилежний куту, відстань по горизонталі — прилеглий катет.',
      rozviazok: `Тангенс — відношення протилежного катета до прилеглого: ${p} : 100 = ${des(p, 2)}.`,
    };
  const s = 50 * r.chyslo(3, 16);
  const vysota = (p * s) / 100;
  if (typ === 1)
    return {
      pytannia: `Тангенс кута підйому дороги дорівнює ${des(p, 2)}. На скільки метрів підніметься дорога, якщо по горизонталі проїхати ${s} м?`,
      vidpovid: des(vysota * 10, 1),
      odynytsi: 'м',
      pidkazka: `Тангенс — це підйом, поділений на відстань по горизонталі. На кожен метр уперед дорога піднімається на ${des(p, 2)} м.`,
      rozviazok: `Підйом: ${s} · ${des(p, 2)} = ${des(vysota * 10, 1)} м.`,
    };
  return {
    pytannia: `Дорога піднімається на ${des(vysota * 10, 1)} м, коли по горизонталі проїхати ${s} м. Який це ухил у відсотках? (Ухил — тангенс кута підйому, записаний у відсотках.)`,
    vidpovid: p,
    odynytsi: '%',
    pidkazka: 'Поділи підйом на відстань по горизонталі й запиши результат у відсотках.',
    rozviazok: `${des(vysota * 10, 1)} : ${s} = ${des(p, 2)}, це ${p} %.`,
  };
}

export default {
  rivni: ['катети відносно кута, три відношення', 'спершу третя сторона, другий кут, можливі значення', 'сторона за синусом, побудова кута, гірка й дорога'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakyiKatet, vidnoshenniaBukvamy, zaTrymaStoronamy, zaTrymaStoronamy])(r);
    if (riven === 2) return r.vybir([zaDvomaStoronamy, zaDvomaStoronamy, yakaFunktsiia, druhyiKut, druhyiKut, chyMozhe, zbilshyly])(r);
    return r.vybir([storonaZaVidnoshenniam, storonaZaVidnoshenniam, inshyiKatet, pobudova, hirka, ukhyl])(r);
  },
} satisfies Henerator;
