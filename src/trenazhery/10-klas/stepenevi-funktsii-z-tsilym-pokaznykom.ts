// Степеневі функції з цілим показником (Істер, алгебра 10, § 6): значення функції, показник за точкою графіка, чверті,
// область визначення й область значень, формула за графіком; порівняння степенів з однаковим показником, найбільше й
// найменше значення на відрізку, де зростає і спадає, хто вище, рівняння xⁿ = a; зсув графіка, спільні точки двох
// графіків, освітленість і масштаб.
import { ch, des, mnozh, raziv, skilky, tdes, uv, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, vd } from '../alhebra.ts';
import { hrafikKuskiv } from '../kusky.ts';
import { kuskyStepenia, pokaznyk, spilniTochky, vlastyvostiStepenia } from '../stepenevi.ts';

/** «x^{4}», «x^{-2}», «x» — степінь числа чи букви у формулі. */
const st = (osnova: string, n: number) => (n === 1 ? osnova : `${osnova}^{${n}}`);
const parnyi = (n: number) => n % 2 === 0;
const parnist = (n: number) => (parnyi(n) ? 'парний' : 'непарний');
const zvorotno = (n: number, zminna = 'x') => `$${st(zminna, n)} = \\frac{1}{${st(zminna, -n)}}$`;
const plius = (b: number) => (b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
/** «(x - 3)», «x». */
const duzhka = (a: number) => (a === 0 ? 'x' : `(x${plius(-a)})`);

/** 1/d (зі знаком): звичайним дробом і, якщо дріб скінченний, десятковим. */
function odynPodilyty(d: number): { vidpovid: string[]; tex: string } {
  const m = Math.abs(d);
  const znak = d < 0 ? '−' : '';
  if (m === 1) return { vidpovid: [`${znak}1`], tex: d < 0 ? '-1' : '1' };
  const z = [1, 2, 3, 4, 5, 6].find((k) => 10 ** k % m === 0);
  return { vidpovid: [`${znak}1/${m}`, ...(z ? [`${znak}${des(10 ** z / m, z)}`] : [])], tex: `${d < 0 ? '-' : ''}\\frac{1}{${m}}` };
}

// ——— Рівень 1: значення, точка, чверті, область визначення, вигляд графіка ———

function znachennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    if (r.shans(0.5)) {
      const n = r.vybir([3, 3, 4, 4, 5, 6]);
      const a = r.vybir([-5, -4, -3, -2, -1, 2, 3, 4, 5, 10, -10]);
      if (Math.abs(a) ** n > (Math.abs(a) === 10 ? 10 ** 5 : 700)) continue;
      return {
        pytannia: `$f(x) = ${st('x', n)}$. Знайди $f(${tz(a)})$.`,
        vidpovid: ch(a ** n),
        nevidome: `$f(${tz(a)})$`,
        pidkazka: a < 0 ? `Показник ${n} ${parnist(n)}. Мінус зникне чи залишиться? Далі піднеси до степеня число ${-a}.` : `Візьми число ${a} множником ${skilky(n, 'раз', 'рази', 'разів')}.`,
        rozviazok: `Підставляємо $x = ${tz(a)}$. ${a < 0 ? `Показник ${parnist(n)}, тож мінус ${parnyi(n) ? 'зникає' : 'залишається'}: ` : ''}$${st(vd(a), n)} = ${tz(a ** n)}$.`,
      };
    }
    const n = r.vybir([-1, -2, -2, -3, -3, -4]);
    if (r.shans(0.4)) {
      // Основа — частка одиниці: 0,5; 0,2; 0,1; 0,25. Значення ціле.
      const [k, zapys] = r.vybir([[2, '0{,}5'], [5, '0{,}2'], [10, '0{,}1'], [4, '0{,}25']] as const);
      const znak = r.shans(0.3) ? -1 : 1;
      const v = (znak * k) ** -n;
      if (Math.abs(v) > 1000) continue;
      const x = `${znak < 0 ? '-' : ''}${zapys}`;
      return {
        pytannia: `$f(x) = ${st('x', n)}$. Знайди $f(${x})$.`,
        vidpovid: ch(v),
        nevidome: `$f(${x})$`,
        pidkazka: `${zapys.replace('{,}', ',')} = 1/${k}, а мінус у показнику перевертає дріб.`,
        rozviazok: `$${zapys} = \\frac{1}{${k}}$. Мінус у показнику перевертає дріб: $${st(vd(znak * k), -n)} = ${tz(v)}$.`,
      };
    }
    const a = r.vybir([2, 3, 4, 5, 10, -2, -3, -5, -10]);
    const d = a ** -n;
    if (Math.abs(d) > (Math.abs(a) === 10 ? 1000 : 130)) continue;
    const v = odynPodilyty(d);
    return {
      pytannia: `$f(x) = ${st('x', n)}$. Знайди $f(${tz(a)})$. Відповідь запиши звичайним або десятковим дробом.`,
      vidpovid: v.vidpovid,
      pokaz: `$${v.tex}$`,
      nevidome: `$f(${tz(a)})$`,
      pidkazka: `Мінус у показнику — це «одиниця поділити на». ${n === -1 ? `На яке число тут ділимо?` : `Скільки буде ${a < 0 ? `(${ch(a)})` : a} у степені ${-n}?`}`,
      rozviazok: n === -1 ? `Показник $-1$ — це одиниця, поділена на число: $${st(vd(a), n)} = ${v.tex}$.` : `$${st(vd(a), -n)} = ${tz(d)}$, тож $${st(vd(a), n)} = ${v.tex}$.`,
    };
  }
}

function pokaznykZaTochkoiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.vybir([2, 2, 3, 3, 4, 5, 10, -2, -2, -3, -10]);
    const n = r.vybir([2, 3, 4, 5, 6, 7, -1, -2, -3, -4]);
    const m = Math.abs(a) ** Math.abs(n);
    if (m > (Math.abs(a) === 10 ? 10 ** 5 : 260)) continue;
    const b = n > 0 ? tz(a ** n) : odynPodilyty(a ** -n).tex;
    const tochka = n > 0 ? `(${tz(a)}; ${b})` : `\\left(${tz(a)}; ${b}\\right)`;
    return {
      pytannia: `Графік функції $y = x^n$ проходить через точку $${tochka}$. Знайди ціле число $n$.`,
      vidpovid: ch(n),
      nevidome: '$n$',
      pidkazka: `${n > 0 ? '' : 'Координата y — дріб з чисельником 1, тож показник від\'ємний. '}Який степінь числа ${Math.abs(a)} дорівнює ${ch(m)}?`,
      rozviazok: `$${st(`${Math.abs(a)}`, Math.abs(n))} = ${m}$${n < 0 ? ', а дріб означає мінус у показнику' : ''}, тож $n = ${tz(n)}$.${a < 0 || n < 0 ? ` Перевірка: $${st(vd(a), n)} = ${b}$ ✓` : ''}`,
    };
  }
}

const CHVERTI = ['I і II', 'I і III', 'лише I', 'III і IV'];
function chverti(r: Vypadok): TrenZavdannia {
  const n = r.vybir([2, 3, 4, 5, 6, 7, 8, 9, -1, -2, -3, -4, -5, -6, -7, -8]);
  return {
    pytannia: `У яких чвертях лежить графік функції $y = ${st('x', n)}$?`,
    vidpovid: parnyi(n) ? 'I і II' : 'I і III',
    varianty: CHVERTI,
    pidkazka: `При додатних x значення додатні. А який знак має значення при від'ємних x, якщо показник ${parnist(n)}?`,
    rozviazok: `При $x > 0$ значення додатні: це I чверть. Показник ${parnist(n)}, тож при $x < 0$ значення ${parnyi(n) ? "теж додатні: це II чверть" : "від'ємні: це III чверть"}.`,
  };
}

const MNOZHYNY = ['(−∞; +∞)', '[0; +∞)', '(0; +∞)', '(−∞; 0) ∪ (0; +∞)'];
function oblastChyZnachennia(r: Vypadok): TrenZavdannia {
  const n = r.vybir([2, 3, 4, 5, 6, 7, 8, -1, -2, -3, -4, -5, -6, -7]);
  const oblast = r.shans(0.4);
  const v = vlastyvostiStepenia(pokaznyk(n));
  const chomuE: Record<string, string> = {
    'парний': 'Парний степінь не буває від\'ємним, а нуль дає лише $x = 0$',
    'непарний': 'Непарний степінь набуває всіх значень: і додатних, і від\'ємних, і нуля',
    "від'ємний парний": `${zvorotno(n)}, знаменник додатний, тож дріб завжди додатний і нулем не буває`,
    "від'ємний непарний": `${zvorotno(n)} має той самий знак, що й $x$, але нулем дріб не буває`,
  };
  const vyd = `${n < 0 ? "від'ємний " : ''}${parnist(n)}`;
  return {
    pytannia: `Знайди область ${oblast ? 'визначення' : 'значень'} функції $y = ${st('x', n)}$.`,
    vidpovid: oblast ? v.oblast : v.znachen,
    varianty: MNOZHYNY,
    pidkazka: oblast ? 'Чи є в цій формулі ділення на x? Згадай, що означає мінус у показнику.' : `Яких значень може набувати y? Чи буває він від'ємним? А нулем?`,
    rozviazok: oblast
      ? n > 0
        ? 'Показник натуральний: піднести до степеня можна будь-яке число.'
        : `${zvorotno(n)}, а на нуль ділити не можна. Підходять усі числа, крім нуля.`
      : `${chomuE[vyd]}.`,
  };
}

function formulaZaHrafikom(r: Vypadok): TrenZavdannia {
  const simi = [r.vybir([2, 4]), r.vybir([3, 5]), r.vybir([-1, -3]), r.vybir([-2, -4])];
  const n = r.vybir(simi);
  const formula = (k: number) => `$y = ${st('x', k)}$`;
  return {
    malunok: hrafikKuskiv(
      { xMin: -5, xMax: 5, yMin: -5, yMax: 6 },
      { kusky: kuskyStepenia(pokaznyk(n)), odX: 0.5, odY: 0.5, opys: 'Графік степеневої функції з цілим показником' },
    ),
    pytannia: 'Графік якої функції на малюнку?',
    vidpovid: formula(n),
    varianty: r.peremishaty(simi).map(formula),
    pidkazka: 'Чи розривається графік у нулі? Чи опускається він нижче від осі x?',
    rozviazok: `Графік ${n < 0 ? "розривається в нулі, тож показник від'ємний" : 'не розривається, тож показник додатний'}. ${parnyi(n) ? 'Нижче від осі $x$ він не опускається, тож показник парний' : 'Ліворуч від нуля він лежить нижче від осі $x$, тож показник непарний'}. Це ${formula(n)}.`,
  };
}

// ——— Рівень 2: порівняння, відрізок, монотонність ———

/** Знак між (a/10)^n і (b/10)^n; основи — цілі числа десятих, тож похибок немає. */
function znakMizh(a: number, b: number, n: number) {
  const [A, B] = [a ** Math.abs(n), b ** Math.abs(n)];
  const d = n > 0 ? A - B : (B - A) * Math.sign(A) * Math.sign(B);
  return d > 0 ? '>' : d < 0 ? '<' : '=';
}
const osnovaDes = (t: number) => (t < 0 ? `(${tdes(t, 1)})` : tdes(t, 1));

function porivniannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]);
    const vyd = r.vybir(['dodatni', 'vidiemni', 'vidiemni', 'rizni', 'protylezhni'] as const);
    let a = r.chyslo(1, 39);
    let b = vyd === 'protylezhni' ? a : r.krim(Math.max(1, a - 9), a + 9, [a]);
    if (vyd === 'vidiemni') [a, b] = [-a, -b];
    if (vyd === 'rizni' || vyd === 'protylezhni') r.shans() ? (a = -a) : (b = -b);
    if (vyd === 'protylezhni' && r.shans(0.5)) continue;
    const z = znakMizh(a, b, n);
    const [ta, tb] = [st(osnovaDes(a), n), st(osnovaDes(b), n)];
    const [ma, mb] = [Math.abs(a), Math.abs(b)];
    const znakOsnov = (x: number, y: number) => `$${tdes(x, 1)} ${x > y ? '>' : '<'} ${tdes(y, 1)}$`;
    const roste = n > 0;
    let chomu: string;
    if (parnyi(n)) {
      const bezMinusiv = a < 0 || b < 0 ? `Показник парний, тож мінуси зникають${ma === mb ? '' : `: порівнюємо $${st(tdes(ma, 1), n)}$ і $${st(tdes(mb, 1), n)}$`}. ` : '';
      chomu =
        ma === mb
          ? `${bezMinusiv}Основи протилежні, тому степені рівні`
          : `${bezMinusiv}Для додатних основ функція $y = ${st('x', n)}$ ${roste ? 'зростає' : 'спадає'}, а ${znakOsnov(ma, mb)}`;
    } else if (a * b < 0) chomu = "Показник непарний: степінь від'ємного числа від'ємний, а додатного — додатний";
    else chomu = `Для ${a < 0 ? "від'ємних" : 'додатних'} основ функція $y = ${st('x', n)}$ ${roste ? 'зростає' : 'спадає'}, а ${znakOsnov(a, b)}`;
    return {
      pytannia: 'Порівняй, не обчислюючи.',
      vyraz: `$${ta}$ □ $${tb}$`,
      vidpovid: z,
      varianty: ['>', '<', '='],
      pidkazka:
        parnyi(n) && (a < 0 || b < 0)
          ? `Показник ${ch(n)} парний, тож мінуси в основах зникають. Запиши степені без них і порівняй.`
          : a * b < 0
            ? `Показник ${ch(n)} непарний. Якого знака кожен зі степенів?`
            : 'Показники однакові, тож це два значення однієї функції. На цих числах вона зростає чи спадає? Яка основа більша?',
      rozviazok: `${chomu}. Отже, $${ta} ${z} ${tb}$.`,
    };
  }
}

function naVidrizku(r: Vypadok): TrenZavdannia {
  for (;;) {
    const naibilshe = r.shans();
    const slovo = naibilshe ? 'найбільше' : 'найменше';
    if (r.shans(0.65)) {
      const n = r.vybir([4, 4, 4, 6, 2, 3, 5]);
      const p = r.chyslo(-5, 2);
      const q = p + r.chyslo(2, 7);
      if (q > 5 || q === 0 || p === 0 || Math.abs(p) === Math.abs(q)) continue;
      const [P, Q] = [p ** n, q ** n];
      if (Math.max(Math.abs(P), Math.abs(Q)) > 1100) continue;
      const nulVseredyni = p < 0 && q > 0;
      if (parnyi(n) && !nulVseredyni && r.shans(0.6)) continue;
      const x = parnyi(n) && nulVseredyni && !naibilshe ? 0 : naibilshe === P > Q ? p : q;
      const chomu = !parnyi(n)
        ? `Функція зростає всюди, тож ${slovo} значення — на ${x === p ? 'лівому' : 'правому'} кінці`
        : !nulVseredyni
          ? `На цьому відрізку функція ${p > 0 ? 'зростає' : 'спадає'}, тож ${slovo} значення — на ${x === p ? 'лівому' : 'правому'} кінці`
          : naibilshe
            ? 'Нуль лежить усередині відрізка: до нього функція спадає, після нього зростає. Найбільше значення — на тому кінці, який далі від нуля'
            : 'Нуль лежить усередині відрізка: до нього функція спадає, після нього зростає. Тому найменше значення — у самому нулі';
      return {
        pytannia: `Знайди ${slovo} значення функції $y = ${st('x', n)}$ на відрізку $[${tz(p)}; ${tz(q)}]$.`,
        vidpovid: ch(x ** n),
        nevidome: '$y$',
        pidkazka: parnyi(n) ? 'Де функція спадає, а де зростає? Чи є нуль усередині відрізка?' : 'Функція з непарним натуральним показником зростає всюди. На якому кінці шукане значення?',
        rozviazok: `${chomu}: при $x = ${tz(x)}$ маємо $${st(vd(x), n)} = ${tz(x ** n)}$.`,
      };
    }
    const n = r.vybir([-1, -2, -2, -3]);
    const [u, w] = r.rizni(2, 0, 5).sort((a, b) => a - b).map((i) => [1, 2, 3, 4, 5, 10][i]);
    const liva = r.shans(0.35);
    const [p, q] = liva ? [-w, -u] : [u, w];
    // На додатних x функція спадає; на від'ємних з парним показником зростає, з непарним — теж спадає.
    const roste = liva && parnyi(n);
    const x = naibilshe === roste ? q : p;
    const d = x ** -n;
    if (Math.abs(d) > 1000) continue;
    const v = odynPodilyty(d);
    return {
      pytannia: `Знайди ${slovo} значення функції $y = ${st('x', n)}$ на відрізку $[${tz(p)}; ${tz(q)}]$.`,
      vidpovid: v.vidpovid,
      pokaz: `$${v.tex}$`,
      nevidome: '$y$',
      pidkazka: `Нуля на відрізку немає, тож функція на ньому або тільки зростає, або тільки спадає. Порівняй значення на кінцях.`,
      rozviazok: `На цьому відрізку функція ${roste ? 'зростає' : 'спадає'}, тож ${slovo} значення — на ${x === p ? 'лівому' : 'правому'} кінці: при $x = ${tz(x)}$ маємо $${st(vd(x), n)} = ${v.tex}$.`,
    };
  }
}

const PROMIZHKY_VID = ['(−∞; 0)', '(0; +∞)', '(−∞; +∞)', 'такого немає'];
const PROMIZHKY_NAT = ['(−∞; 0]', '[0; +∞)', '(−∞; +∞)', 'такого немає'];
function promizhok(r: Vypadok): TrenZavdannia {
  const n = r.vybir([2, 4, 6, 8, 3, 5, 7, -2, -4, -6, -8, -1, -3, -5]);
  // У y = 1/x³ проміжків спадання два, тож питаємо лише про зростання.
  const zrostaie = n < 0 && !parnyi(n) ? true : r.shans();
  const v = vlastyvostiStepenia(pokaznyk(n));
  const vidpovid = (zrostaie ? v.zrostaie : v.spadaie) ?? 'такого немає';
  const chomu =
    n > 0
      ? parnyi(n)
        ? 'Показник парний і додатний: графік спершу спускається до нуля, потім піднімається'
        : 'Показник непарний і додатний: графік увесь час іде вгору'
      : parnyi(n)
        ? "Показник парний і від'ємний: ліва вітка піднімається до нуля, а права спускається"
        : "Показник непарний і від'ємний: обидві вітки спускаються";
  return {
    pytannia: `Вибери найбільший проміжок, на якому функція $y = ${st('x', n)}$ ${zrostaie ? 'зростає' : 'спадає'}.`,
    vidpovid,
    varianty: n > 0 ? PROMIZHKY_NAT : PROMIZHKY_VID,
    pidkazka: `Уяви графік і проведи по ньому пальцем зліва направо. Де він іде ${zrostaie ? 'вгору' : 'вниз'}?`,
    rozviazok: `${chomu}. ${vidpovid === 'такого немає' ? `Проміжку, на якому функція ${zrostaie ? 'зростає' : 'спадає'}, немає` : `Функція ${zrostaie ? 'зростає' : 'спадає'} на $${vidpovid.replace(/−/g, '-').replace(/∞/g, '\\infty')}$`}.`,
  };
}

function khtoVyshche(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vidiemni = r.shans(0.25);
    const [m, n] = vidiemni ? r.rizni(2, 1, 4).map((x) => -x) : r.rizni(2, 2, 7);
    const t = r.shans(0.7) ? r.chyslo(2, 25) : -r.chyslo(2, 25);
    if (Math.abs(t) === 10 && r.shans(0.7)) continue;
    const [a, b] = [(t / 10) ** m, (t / 10) ** n];
    const rivni = Math.abs(t) === 10 && (t > 0 || parnyi(m - n));
    const formula = (k: number) => `$y = ${st('x', k)}$`;
    const vidpovid = rivni ? 'на одній висоті' : a > b ? formula(m) : formula(n);
    const x = Math.abs(t);
    const zalezhnist = `${x > 10 ? 'більше від $1$, тож більший степінь дає більший показник' : 'менше від $1$, тож більший степінь дає менший показник'}`;
    const chomu = rivni
      ? t > 0
        ? 'Одиниця в будь-якому степені дорівнює $1$: графіки мають спільну точку'
        : `Показники ${parnyi(m) ? 'парні' : 'непарні'}, тож обидва значення дорівнюють $${parnyi(m) ? 1 : -1}$: графіки мають спільну точку`
      : t > 0
        ? `Число $${tdes(t, 1)}$ ${zalezhnist}`
        : !parnyi(m - n)
          ? "При від'ємному $x$ парний степінь додатний, а непарний від'ємний"
          : parnyi(m)
            ? `Показники парні, мінус зникає. Число $${tdes(x, 1)}$ ${zalezhnist}`
            : `Показники непарні, тож обидва значення від'ємні. Вище те, що ближче до нуля, а число $${tdes(x, 1)}$ ${x > 10 ? 'більше від $1$: ближче до нуля степінь з меншим показником' : 'менше від $1$: ближче до нуля степінь з більшим показником'}`;
    return {
      pytannia: `Графік якої функції при $x = ${tdes(t, 1)}$ лежить вище?`,
      vidpovid,
      varianty: [formula(m), formula(n), 'на одній висоті'],
      pidkazka: t > 0 ? `Який показник більший: ${ch(m)} чи ${ch(n)}? А множення на ${des(t, 1)} збільшує число чи зменшує?` : `Якого знака обидва значення? Потім порівняй степені числа ${des(x, 1)}.`,
      rozviazok: `${chomu}. ${rivni ? 'Відповідь: на одній висоті' : `Вище ${vidpovid}`}.`,
    };
  }
}

// ——— Рівень 2–3: рівняння ———

function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const n = r.vybir([4, 6, 8, 3, 5, 7, -2, -4, -6, -1, -3, -5]);
  const a = r.shans(0.12) ? 0 : r.vybir([1, -1]) * r.chyslo(1, 40);
  const k = a === 0 ? (n > 0 ? 1 : 0) : parnyi(n) ? (a > 0 ? 2 : 0) : 1;
  const chomu =
    a === 0
      ? n > 0
        ? 'Степінь дорівнює нулю лише тоді, коли основа — нуль: корінь один, $x = 0$'
        : `${zvorotno(n)}, а дріб із чисельником $1$ нулем не буває: коренів немає`
      : !parnyi(n)
        ? `Показник непарний: функція набуває значення $${tz(a)}$ рівно один раз`
        : a > 0
          ? `Показник парний: пряма $y = ${a}$ перетинає графік двічі, ліворуч і праворуч від осі $y$`
          : "Показник парний: від'ємних значень функція не набуває";
  return {
    pytannia: `Скільки коренів має рівняння $${st('x', n)} = ${tz(a)}$?`,
    vidpovid: k,
    pidkazka: `Уяви графік лівої частини й горизонтальну пряму на висоті ${ch(a)}. Скільки в них спільних точок?`,
    rozviazok: `${chomu}. Відповідь: ${k}.`,
  };
}

function rivnianniaVidiemnyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([-1, -2, -2, -3, -3]);
    const k = r.vybir([2, 3, 4, 5, 10]);
    const znak = !parnyi(n) && r.shans(0.4) ? -1 : 1;
    const d = k ** -n;
    if (d > 1000) continue;
    const drib = r.shans(0.6); // корінь 1/k, праворуч — ціле число; інакше навпаки
    const korin = odynPodilyty(znak * k);
    const prava = drib ? tz(znak * d) : odynPodilyty(znak * d).tex;
    const x = drib ? korin.tex : tz(znak * k);
    return {
      pytannia: parnyi(n) ? "Знайди додатний корінь рівняння." : "Розв'яжи рівняння.",
      vyraz: `$${st('x', n)} = ${prava}$`,
      vidpovid: drib ? korin.vidpovid : ch(znak * k),
      ...(drib ? { pokaz: `$${korin.tex}$` } : {}),
      nevidome: '$x$',
      pidkazka: `Перепиши без мінуса в показнику: ліворуч одиниця, поділена на ${n === -1 ? 'x' : `x у степені ${-n}`}. Потім переверни обидві частини.`,
      rozviazok: `${zvorotno(n)}. Перевертаємо обидві частини: ${n === -1 ? '' : `$${st('x', -n)} = ${drib ? odynPodilyty(znak * d).tex : tz(znak * d)}$, тож `}$x = ${x}$. Перевірка: $${st(drib ? `\\left(${korin.tex}\\right)` : vd(znak * k), n)} = ${prava}$ ✓`,
    };
  }
}

// ——— Рівень 3: зсув, спільні точки, задачі ———

function zsuvVershyna(r: Vypadok): TrenZavdannia {
  const n = r.vybir([4, 4, 6, 8]);
  const a = r.krim(-7, 7, [0]);
  const b = r.krim(-9, 9, [0, a]);
  const minus = r.shans(0.35);
  const slovo = minus ? 'найбільше' : 'найменше';
  const znach = r.shans(0.6);
  return {
    pytannia: znach ? `Знайди ${slovo} значення функції $y = ${minus ? '-' : ''}${st(duzhka(a), n)}${plius(b)}$.` : `При якому $x$ функція $y = ${minus ? '-' : ''}${st(duzhka(a), n)}${plius(b)}$ набуває ${slovo.replace('ше', 'шого')} значення?`,
    vidpovid: ch(znach ? b : a),
    nevidome: znach ? '$y$' : '$x$',
    pidkazka: `Парний степінь не буває від'ємним. Яке його найменше значення і при якому x він його набуває?`,
    rozviazok: `$${st(duzhka(a), n)} \\ge 0$, і нуль виходить при $x = ${tz(a)}$. ${minus ? 'Перед степенем мінус, тож це точка найбільшого значення' : 'Це точка найменшого значення'}: $y = ${tz(b)}$. Графік $y = ${minus ? '-' : ''}${st('x', n)}$ зсунули так, що точка $(0; 0)$ перейшла в $(${tz(a)}; ${tz(b)})$.`,
  };
}

function zsuvRozryv(r: Vypadok): TrenZavdannia {
  const n = r.vybir([-1, -1, -2, -3, -4]);
  const a = r.krim(-9, 9, [0]);
  const b = r.krim(-9, 9, [0, a]);
  const proX = parnyi(n) || r.shans();
  const formula = `$y = ${st(duzhka(a), n)}${plius(b)}$`;
  return {
    pytannia: proX ? `Яке число не належить області визначення функції ${formula}?` : `Якого значення не набуває функція ${formula}?`,
    vidpovid: ch(proX ? a : b),
    nevidome: proX ? '$x$' : '$y$',
    pidkazka: proX ? "Показник від'ємний, тож основа не може дорівнювати нулю. При якому x вона нуль?" : 'Степінь з від\'ємним показником — це дріб із чисельником 1. Якого числа він ніколи не дорівнює?',
    rozviazok: proX
      ? `Показник від'ємний, тож основа не може бути нулем: $x${plius(-a)} \\ne 0$, $x \\ne ${tz(a)}$.`
      : `$${st(duzhka(a), n)}$ — дріб із чисельником $1$, нулем він не буває. Тому $y$ не може дорівнювати $${tz(b)}$.`,
  };
}

function zsuvRivniannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 5, 4, 4, -1, -2]);
    const a = r.krim(-8, 8, [0]);
    const k = r.vybir([2, 2, 3, 4, 5]);
    const m = k ** Math.abs(n);
    if (m > 250) continue;
    const parna = parnyi(n);
    const bilshyi = parna ? r.shans() : r.shans(0.6);
    // u — значення дужки: для від'ємного показника це k, а праворуч 1/kⁿ.
    const u = bilshyi ? k : -k;
    const pravaCh = parna ? m : Math.sign(u) * m;
    const prava = n > 0 ? tz(pravaCh) : odynPodilyty(pravaCh).tex;
    const x = u + a;
    return {
      pytannia: parna ? `Знайди ${bilshyi ? 'більший' : 'менший'} корінь рівняння.` : "Розв'яжи рівняння.",
      vyraz: `$${st(duzhka(a), n)} = ${prava}$`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: parna ? 'Показник парний, тож дужка може дорівнювати двом протилежним числам. Яким?' : 'Показник непарний, тож дужка дорівнює лише одному числу. Якому?',
      rozviazok: `${n < 0 ? 'Перевертаємо обидві частини: ' : ''}${n < -1 ? `$${st(duzhka(a), -n)} = ${tz(pravaCh)}$. ` : ''}${
        n === -1 ? '' : parna ? `Дужка дорівнює $${k}$ або $${-k}$. ${bilshyi ? 'Більший' : 'Менший'} корінь дає $${tz(u)}$: ` : `Дужка дорівнює $${tz(u)}$: `
      }$x${plius(-a)} = ${tz(u)}$, $x = ${tz(x)}$. Перевірка: $${st(vd(u), n)} = ${prava}$ ✓`,
    };
  }
}

function skilkySpilnykh(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, n] = [r.vybir([1, 2, 3, 4, 5, 6, -1, -2, -3, -4]), r.vybir([1, 2, 3, 4, 5, 6, -1, -2, -3, -4])];
    if (m === n) continue;
    const xs = spilniTochky(m, n);
    const obydva = m > 0 && n > 0;
    const chastyny = [
      'При $x = 1$ обидва значення дорівнюють $1$: спільна точка є завжди',
      obydva ? 'При $x = 0$ обидва значення — нулі: ще одна спільна точка' : "Нуль не підходить, бо в нулі степінь з від'ємним показником не існує",
      parnyi(m - n)
        ? `При $x = -1$ обидва значення дорівнюють $${parnyi(m) ? 1 : -1}$, бо показники ${parnyi(m) ? 'парні' : 'непарні'}: теж спільна точка`
        : 'При $x = -1$ одне значення $1$, а друге $-1$: спільної точки немає',
    ];
    return {
      pytannia: `Скільки спільних точок мають графіки функцій $y = ${st('x', m)}$ і $y = ${st('x', n)}$?`,
      vidpovid: xs.length,
      pidkazka: 'Різні степені одного числа рівні лише для чисел 1, 0 і −1. Перевір кожне з них.',
      rozviazok: `${chastyny.join('. ')}. Відповідь: ${xs.length}.`,
    };
  }
}

function osvitlenist(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.vybir([2, 2, 3, 3, 4, 5]);
    const blyzko = r.vybir([1, 2, 2, 3, 4]);
    const daleko = blyzko * k;
    const mala = r.chyslo(2, 12) * 5;
    const velyka = mala * k * k;
    if (velyka > 900 || daleko > 12) continue;
    const viddaliaiemos = r.shans(0.6);
    const [d1, d2, e1, e2] = viddaliaiemos ? [blyzko, daleko, velyka, mala] : [daleko, blyzko, mala, velyka];
    return {
      pytannia: `На відстані ${d1} м від лампи освітленість дорівнює ${skilky(e1, 'люкс', 'люкси', 'люксів')}. Вона змінюється, як $x^{-2}$, де $x$ — відстань до лампи. Якою буде освітленість на відстані ${d2} м?`,
      vidpovid: e2,
      odynytsi: mnozh(e2, 'люкс', 'люкси', 'люксів'),
      pidkazka: `У скільки разів ${d2} м ${viddaliaiemos ? 'далі' : 'ближче'}, ніж ${d1} м? Піднеси це число до квадрата: у стільки разів ${viddaliaiemos ? 'зменшиться' : 'збільшиться'} освітленість.`,
      rozviazok: `$${Math.max(d1, d2)} : ${Math.min(d1, d2)} = ${k}$, тобто відстань ${viddaliaiemos ? 'більша' : 'менша'} ${uv(k)} ${k} ${raziv(k)}. Показник $-2$, тож освітленість ${viddaliaiemos ? 'менша' : 'більша'} у $${k}^{2} = ${k * k}$ ${raziv(k * k)}: $${e1} ${viddaliaiemos ? ':' : '\\cdot'} ${k * k} = ${e2}$.`,
    };
  }
}

function masshtab(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.vybir([2, 2, 3, 4, 5, 10]);
    const masa = r.shans(0.6);
    const n = masa ? 3 : 2;
    const v = k ** n;
    if (r.shans(0.35)) {
      const [pochatok, pytannia] = masa
        ? r.vybir([
            ['Дві воскові свічки мають однакову форму. Більша важить', 'ніж менша. У скільки разів вона вища за меншу?'],
            ['Два суцільні шоколадні зайці мають однакову форму. Більший важить', 'ніж менший. У скільки разів він вищий за меншого?'],
            ['Дві крижані скульптури мають однакову форму. Більша важить', 'ніж менша. У скільки разів вона вища за меншу?'],
          ] as const)
        : r.vybir([
            ['Дві моделі літака мають однакову форму. На більшу йде фарби', 'ніж на меншу. У скільки разів вона довша за меншу?'],
            ['Дві гіпсові статуетки мають однакову форму. На більшу йде фарби', 'ніж на меншу. У скільки разів вона вища за меншу?'],
          ] as const);
      return {
        pytannia: `${pochatok} ${uv(v)} ${ch(v)} ${raziv(v)} більше, ${pytannia}`,
        vidpovid: k,
        pidkazka: masa ? 'Маса змінюється як куб розміру. Куб якого числа тут даний?' : 'Площа поверхні змінюється як квадрат розміру. Квадрат якого числа тут даний?',
        rozviazok: `${masa ? 'Маса пропорційна об\'єму, тобто кубу' : 'Фарба йде на поверхню, а площа пропорційна квадрату'} розміру: $${k}^{${n}} = ${v}$. Отже, ${uv(k)} ${k} ${raziv(k)}.`,
      };
    }
    const m = masa ? r.vybir([5, 10, 20, 25, 30, 40, 50, 60]) : r.vybir([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
    if (m * v > 20000) continue;
    const [shcho, taka] = masa
      ? r.vybir([['Суцільний шоколадний заєць', 'такий самий заєць, усі розміри якого'], ['Воскова свічка', 'така сама свічка, усі розміри якої'], ['Глиняна фігурка', 'така сама фігурка, усі розміри якої']] as const)
      : r.vybir([['модель літака', 'таку саму модель, усі розміри якої'], ['гіпсову статуетку', 'таку саму статуетку, усі розміри якої'], ["дерев'яну іграшку", 'таку саму іграшку, усі розміри якої']] as const);
    return {
      pytannia: masa
        ? `${shcho} важить ${m} г. Скільки грамів важитиме ${taka} ${uv(k)} ${k} ${raziv(k)} більші?`
        : `На ${shcho} пішло ${m} г фарби. Скільки грамів фарби піде на ${taka} ${uv(k)} ${k} ${raziv(k)} більші?`,
      vidpovid: ch(m * v),
      odynytsi: 'г',
      pidkazka: masa ? "Маса залежить від об'єму, а об'єм — від куба розміру." : 'Фарба лягає на поверхню, а її площа залежить від квадрата розміру.',
      rozviazok: `${masa ? "Об'єм, а з ним і маса, зростає" : 'Площа поверхні зростає'} у $${k}^{${n}} = ${v}$ ${raziv(v)}: $${m} \\cdot ${v} = ${m * v}$ г.`,
    };
  }
}

function dviTochky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 3, 4, 5, -1, -2, -3]);
    const a = r.vybir([2, 2, 3, 4, 5, 10]);
    const m = a ** Math.abs(n);
    const maly = r.chyslo(2, 9);
    if (m * maly > 1000) continue;
    const [k, b] = n > 0 ? [maly, maly * m] : [maly * m, maly];
    return {
      pytannia: `Графік функції $y = kx^n$ проходить через точки $(1; ${k})$ і $(${a}; ${b})$. Знайди ціле число $n$.`,
      vidpovid: ch(n),
      nevidome: '$n$',
      pidkazka: `При x = 1 степінь дорівнює 1, тож k — це перша ордината. У скільки разів ${b > k ? 'більша' : 'менша'} друга?`,
      rozviazok: `При $x = 1$ маємо $k = ${k}$. Тоді $${a}^{n} = ${n > 0 ? `${b} : ${k} = ${m}` : `\\frac{${b}}{${k}} = \\frac{1}{${m}}`}$. $${a}^{${Math.abs(n)}} = ${m}$, тож $n = ${tz(n)}$.`,
    };
  }
}

export default {
  rivni: ['значення, чверті, вигляд графіка', 'порівняння, відрізок, зростання і спадання', 'зсув графіка, спільні точки, рівняння, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachennia, znachennia, pokaznykZaTochkoiu, chverti, oblastChyZnachennia, formulaZaHrafikom])(r);
    if (riven === 2) return r.vybir([porivniannia, porivniannia, naVidrizku, naVidrizku, promizhok, khtoVyshche, skilkyKoreniv])(r);
    return r.vybir([zsuvVershyna, zsuvRozryv, zsuvRivniannia, rivnianniaVidiemnyi, skilkySpilnykh, osvitlenist, masshtab, dviTochky])(r);
  },
} satisfies Henerator;
