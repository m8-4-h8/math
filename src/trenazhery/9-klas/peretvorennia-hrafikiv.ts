// Найпростіші перетворення графіків функцій (Істер, алгебра 9, § 10): зсуви y = f(x) + n і y = f(x − m),
// відображення y = −f(x), розтяг і стиск y = k·f(x) — для y = x², y = √x і y = |x|. Формула після зсуву, напрям
// зсуву, вершина, куди переходить точка, графік на малюнку, найменше значення і нулі після зсувів.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, vd } from '../alhebra.ts';
import { hrafikSvg } from '../sitka.ts';

interface Baza {
  /** Формула з аргументом u: «(x - 3)^{2}», «\sqrt{x - 3}», «|x - 3|»; `duzhky` — чи u складене. */
  tex: (u: string, duzhky: boolean) => string;
  tekst: (u: string, duzhky: boolean) => string;
  f: (x: number) => number;
  /** Як назвати особливу точку графіка (0; 0) у питанні «Знайди координати …». */
  tochka: string;
}
const BAZY: Record<'kv' | 'korin' | 'modul', Baza> = {
  kv: { tex: (u, d) => (d ? `(${u})^{2}` : `${u}^{2}`), tekst: (u, d) => (d ? `(${u})²` : `${u}²`), f: (x) => x * x, tochka: 'вершини параболи' },
  korin: { tex: (u) => `\\sqrt{${u}}`, tekst: (u, d) => (d ? `√(${u})` : `√${u}`), f: Math.sqrt, tochka: 'точки, з якої починається графік' },
  modul: { tex: (u) => `|${u}|`, tekst: (u) => `|${u}|`, f: Math.abs, tochka: 'вершини «кута» — графіка' },
};
type Vyd = keyof typeof BAZY;
const VYDY: Vyd[] = ['kv', 'korin', 'modul'];

/** Аргумент після зсуву на m вправо: «x - 3», «x + 2», «x». */
const arg = (m: number, tekstom = false) => (m === 0 ? 'x' : `x ${m > 0 ? (tekstom ? '−' : '-') : '+'} ${Math.abs(m)}`);
const dodaty = (n: number, tekstom = false) => (n === 0 ? '' : ` ${n > 0 ? '+' : tekstom ? '−' : '-'} ${Math.abs(n)}`);
/** y = f(x − m) + n для формули і для тексту кнопки. */
const formula = (v: Vyd, m: number, n: number) => `${BAZY[v].tex(arg(m), m !== 0)}${dodaty(n)}`;
const formulaT = (v: Vyd, m: number, n: number) => `y = ${BAZY[v].tekst(arg(m, true), m !== 0)}${dodaty(n, true)}`;
const vpravo = (m: number) => `на ${Math.abs(m)} ${m > 0 ? 'вправо' : 'вліво'}`;
const vhoru = (n: number) => `на ${Math.abs(n)} ${n > 0 ? 'вгору' : 'вниз'}`;
const zsuvy = (m: number, n: number) => [m !== 0 ? vpravo(m) : '', n !== 0 ? vhoru(n) : ''].filter(Boolean).join(' і ');

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

/** Зсув на одну вісь: [m, n], один із них нуль. */
function odynZsuv(r: Vypadok): [number, number] {
  const d = r.chyslo(1, 6) * (r.shans() ? 1 : -1);
  return r.shans() ? [d, 0] : [0, d];
}
const dvaZsuvy = (r: Vypadok, mezha = 6): [number, number] => [r.krim(-mezha, mezha, [0]), r.krim(-mezha, mezha, [0])];

/** Пояснення одного зсуву: що змінюється у формулі. */
function choho(m: number, n: number) {
  const kroky: string[] = [];
  if (m !== 0) kroky.push(`$${arg(m)} = 0$ при $x = ${tz(m)}$, тож графік зсунуто ${vpravo(m)} (знак «навпаки»)`);
  if (n !== 0) kroky.push(`${n > 0 ? 'до значення функції додаємо' : 'від значення функції віднімаємо'} $${Math.abs(n)}$, тож графік зсунуто ${vhoru(n)}`);
  return kroky.join('; ');
}

// ——— Рівень 1: зсуви ———

function formulaZsuvu(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = odynZsuv(r);
  const d = Math.abs(m || n);
  const pravylna = formulaT(v, m, n);
  return {
    pytannia: `Графік функції $y = ${formula(v, 0, 0)}$ зсунули ${zsuvy(m, n)}. Яка формула нового графіка?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [formulaT(v, d, 0), formulaT(v, -d, 0), formulaT(v, 0, d), formulaT(v, 0, -d)]),
    pidkazka: m !== 0 ? 'Зсув уліво-вправо змінює x у дужці, і знак там «навпаки».' : 'Зсув угору-вниз — це число, яке додаємо до значення функції.',
    rozviazok:
      m !== 0
        ? `Зсув ${vpravo(m)} — замість $x$ пишемо $${arg(m)}$: тоді $${arg(m)} = 0$ при $x = ${tz(m)}$. Отже, ${pravylna}.`
        : `Зсув ${vhoru(n)} — ${n > 0 ? 'додаємо' : 'віднімаємо'} $${d}$: ${pravylna}.`,
  };
}

function yakZsunuly(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = odynZsuv(r);
  const d = Math.abs(m || n);
  const pravylna = zsuvy(m, n);
  return {
    pytannia: `Як отримати графік функції $y = ${formula(v, m, n)}$ з графіка функції $y = ${formula(v, 0, 0)}$?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [vpravo(d), vpravo(-d), vhoru(d), vhoru(-d)]),
    pidkazka: m !== 0 ? 'Знайди x, за якого вираз у дужці (під знаком) дорівнює нулю.' : 'Число стоїть поза дужкою — графік рухається вздовж осі y.',
    rozviazok: `${choho(m, n).replace(/^./, (c) => c.toUpperCase())}.`,
  };
}

function vershyna(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = dvaZsuvy(r, 7);
  return {
    pytannia: `Знайди координати ${BAZY[v].tochka} $y = ${formula(v, m, n)}$. Запиши у вигляді $(x; y)$.`,
    vidpovid: `(${ch(m)}; ${ch(n)})`,
    pidkazka: `У графіка y = ${BAZY[v].tekst('x', false)} це точка (0; 0). Куди її зсунули?`,
    rozviazok: `Графік $y = ${formula(v, 0, 0)}$ зсунуто ${zsuvy(m, n)}, тож точка $(0; 0)$ переходить у $(${tz(m)}; ${tz(n)})$. Перевірка: при $x = ${tz(m)}$ вираз ${v === 'korin' ? 'під коренем' : v === 'modul' ? 'під модулем' : 'у дужці'} дорівнює нулю, і $y = ${tz(n)}$ ✓`,
  };
}

function formulaZMalunka(r: Vypadok, dva: boolean): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = dva ? dvaZsuvy(r, 3) : odynZsuv(r).map((d) => Math.max(-3, Math.min(3, d))) as [number, number];
  const bazaT = formulaT(v, 0, 0);
  const vikno = { xMin: -6, xMax: 6, yMin: -5, yMax: 6 };
  const malunok = hrafikSvg(
    vikno,
    [{ f: BAZY[v].f, punktyr: true }, { f: (x) => BAZY[v].f(x - m) + n }],
    `Пунктиром графік ${bazaT}, суцільною лінією — графік, отриманий з нього зсувом`,
  );
  const pravylna = formulaT(v, m, n);
  const khybni = dva
    ? [formulaT(v, -m, n), formulaT(v, m, -n), formulaT(v, -m, -n), formulaT(v, n, m)]
    : [formulaT(v, -m, -n), formulaT(v, n, m), formulaT(v, -n, -m)];
  return {
    malunok,
    pytannia: `На малюнку пунктиром — графік $y = ${formula(v, 0, 0)}$, суцільною лінією — графік, отриманий з нього ${dva ? 'двома зсувами' : 'зсувом'}. Яка формула цього графіка?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: 'Простеж, куди перейшла точка (0; 0): на скільки клітинок і в який бік.',
    rozviazok: `Точка $(0; 0)$ перейшла в $(${tz(m)}; ${tz(n)})$ — графік зсунуто ${zsuvy(m, n)}. Отже, ${pravylna}.`,
  };
}

// ——— Рівень 2: відображення, розтяг і стиск, куди переходить точка ———

const RAZY = (k: number) => `у ${k} ${k === 1 ? 'раз' : 'рази'}`;

function yakePeretvorennia(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const vyd = r.vybir(['minus', 'roztiah', 'styskannia'] as const);
  const k = r.chyslo(2, 4);
  const mnozhnyk = vyd === 'minus' ? '-' : vyd === 'roztiah' ? `${k}` : `\\frac{1}{${k}}`;
  const VIDOBRAZ = 'відобразити відносно осі x';
  const roztiah = (kk: number) => `розтягнути від осі x ${RAZY(kk)}`;
  const stysk = (kk: number) => `стиснути до осі x ${RAZY(kk)}`;
  const pravylna = vyd === 'minus' ? VIDOBRAZ : vyd === 'roztiah' ? roztiah(k) : stysk(k);
  const khybni =
    vyd === 'minus'
      ? ['зсунути на 1 вниз', 'зсунути на 1 вліво', roztiah(2), stysk(2)]
      : [vyd === 'roztiah' ? stysk(k) : roztiah(k), `зсунути на ${k} вгору`, `зсунути на ${k} вниз`, VIDOBRAZ];
  const rozviazok =
    vyd === 'minus'
      ? 'Кожне значення функції змінює знак: точка $(x; y)$ переходить у $(x; -y)$. Це відображення відносно осі $x$.'
      : `Кожне значення функції ${vyd === 'roztiah' ? `множимо на $${k}$` : `ділимо на $${k}$`}: точка $(1; ${tz(BAZY[v].f(1))})$ переходить у $(1; ${vyd === 'roztiah' ? k : `\\frac{1}{${k}}`})$. Графік ${vyd === 'roztiah' ? `розтягується від осі $x$ ${RAZY(k)}` : `стискається до осі $x$ ${RAZY(k)}`}.`;
  return {
    pytannia: `Як отримати графік функції $y = ${mnozhnyk}${formula(v, 0, 0)}$ з графіка функції $y = ${formula(v, 0, 0)}$?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: 'Що відбувається з кожним значенням функції? Візьми, наприклад, x = 1.',
    rozviazok,
  };
}

function ordynataPislia(r: Vypadok): TrenZavdannia {
  const a = r.krim(-6, 6, [0]);
  const b = r.krim(-6, 6, [0]);
  const k = r.vybir([-1, -1, -2, -3, 2, 3, 4]);
  const n = k > 0 ? r.krim(-6, 6, [0]) : r.chyslo(-6, 6);
  const nova = `${k === -1 ? '-' : k}f(x)${dodaty(n)}`;
  const vidp = k * b + n;
  return {
    pytannia: `Точка $(${tz(a)}; ${tz(b)})$ лежить на графіку функції $y = f(x)$. Яку ординату має точка з абсцисою $${tz(a)}$ на графіку функції $y = ${nova}$?`,
    vidpovid: ch(vidp),
    pidkazka: `f(${ch(a)}) = ${ch(b)}. Підстав це значення у формулу нової функції.`,
    rozviazok: `Значення функції в точці $${tz(a)}$ дорівнює $${tz(b)}$, тож $y = ${vd(k)} \\cdot ${vd(b)}${dodaty(n)} = ${tz(vidp)}$.`,
  };
}

function obrazTochky(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const a = v === 'korin' ? r.vybir([1, 4, 9, 16]) : r.krim(-4, 4, [0]);
  const b = BAZY[v].f(a);
  const [m, n] = dvaZsuvy(r, 5);
  const [x, y] = [a + m, b + n];
  return {
    pytannia: `Точка $A(${tz(a)}; ${tz(b)})$ лежить на графіку функції $y = ${formula(v, 0, 0)}$. У яку точку вона перейде на графіку функції $y = ${formula(v, m, n)}$? Запиши у вигляді $(x; y)$.`,
    vidpovid: `(${ch(x)}; ${ch(y)})`,
    pidkazka: 'Визнач зсуви: число в дужці (під знаком) змінює абсцису, число поза ними — ординату.',
    rozviazok: `Графік зсунуто ${zsuvy(m, n)}. Абсциса: $${vd(a)} ${m > 0 ? '+' : '-'} ${Math.abs(m)} = ${tz(x)}$, ордината: $${vd(b)} ${n > 0 ? '+' : '-'} ${Math.abs(n)} = ${tz(y)}$. Точка $(${tz(x)}; ${tz(y)})$.`,
  };
}

function znachenniaPislia(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = dvaZsuvy(r, 5);
  const s = v === 'korin' ? r.chyslo(0, 4) : r.chyslo(-4, 4);
  const u = v === 'korin' ? s * s : s;
  const c = u + m;
  const vidp = BAZY[v].f(u) + n;
  const pidst = v === 'kv' ? `(${tz(c)} ${m > 0 ? '-' : '+'} ${Math.abs(m)})^{2}` : v === 'korin' ? `\\sqrt{${tz(c)} ${m > 0 ? '-' : '+'} ${Math.abs(m)}}` : `|${tz(c)} ${m > 0 ? '-' : '+'} ${Math.abs(m)}|`;
  const znach = v === 'kv' ? `${vd(u)}^{2}` : v === 'korin' ? `\\sqrt{${u}}` : `|${tz(u)}|`;
  return {
    pytannia: `Графік функції $y = ${formula(v, 0, 0)}$ зсунули ${zsuvy(m, n)}. Яку ординату має точка нового графіка з абсцисою $${tz(c)}$?`,
    vidpovid: ch(vidp),
    pidkazka: 'Спершу запиши формулу нового графіка.',
    rozviazok: `Новий графік — $y = ${formula(v, m, n)}$. Підставляємо $${tz(c)}$ замість $x$: $${pidst}${dodaty(n)}$, а це $${znach}${dodaty(n)} = ${tz(vidp)}$.`,
  };
}

// ——— Рівень 3: кілька перетворень ———

function yakDvaZsuvy(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = dvaZsuvy(r, 7);
  const pravylna = zsuvy(m, n);
  return {
    pytannia: `Як отримати графік функції $y = ${formula(v, m, n)}$ з графіка функції $y = ${formula(v, 0, 0)}$?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [zsuvy(-m, n), zsuvy(m, -n), zsuvy(-m, -n)]),
    pidkazka: 'Число в дужці (під знаком) зсуває графік уліво-вправо, і знак там «навпаки». Число поза ними — угору-вниз.',
    rozviazok: `${choho(m, n).replace(/^./, (c) => c.toUpperCase())}.`,
  };
}

function formulaDvohZsuviv(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = dvaZsuvy(r, 7);
  const pravylna = formulaT(v, m, n);
  const khybni = [formulaT(v, -m, n), formulaT(v, m, -n), formulaT(v, -m, -n)];
  if (Math.abs(m) !== Math.abs(n)) khybni.push(formulaT(v, n, m));
  return {
    pytannia: `Графік функції $y = ${formula(v, 0, 0)}$ зсунули ${zsuvy(m, n)}. Яка формула нового графіка?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: 'Уліво-вправо — змінюємо x (знак у дужці «навпаки»), угору-вниз — додаємо число до всієї функції.',
    rozviazok: `Зсув ${vpravo(m)}: замість $x$ пишемо $${arg(m)}$. Зсув ${vhoru(n)}: ${n > 0 ? 'додаємо' : 'віднімаємо'} $${Math.abs(n)}$. Отже, ${pravylna}.`,
  };
}

function naimenshe(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VYDY);
  const [m, n] = dvaZsuvy(r, 9);
  const minus = v !== 'korin' && r.shans(0.35);
  const f = `${minus ? '-' : ''}${formula(v, m, 0)}${dodaty(n)}`;
  const slovo = minus ? 'найбільше' : 'найменше';
  const vyraz = minus ? `-${formula(v, m, 0)}` : formula(v, m, 0);
  return {
    pytannia: `Знайди ${slovo} значення функції $y = ${f}$.`,
    vidpovid: ch(n),
    pidkazka: `${v === 'kv' ? 'Квадрат' : v === 'korin' ? 'Корінь' : 'Модуль'} не буває від'ємним.${minus ? ' А з мінусом попереду?' : ''}`,
    rozviazok: `$${vyraz} ${minus ? '\\le' : '\\ge'} 0$, тож $y ${minus ? '\\le' : '\\ge'} ${tz(n)}$, а при $x = ${tz(m)}$ маємо $y = ${tz(n)}$. ${slovo.replace(/^./, (c) => c.toUpperCase())} значення $${tz(n)}$: на графіку це ${minus ? 'найвища' : 'найнижча'} точка $(${tz(m)}; ${tz(n)})$.`,
  };
}

function bilshyiNul(r: Vypadok): TrenZavdannia {
  const korin = r.shans(0.4);
  const m = r.krim(-6, 6, [0]);
  const d = korin ? r.chyslo(1, 4) : r.chyslo(1, 7);
  const f = korin ? `${formula('korin', m, 0)} - ${d}` : `${formula('modul', m, 0)} - ${d}`;
  const vidp = korin ? m + d * d : m + d;
  return {
    pytannia: korin ? `Знайди нуль функції $y = ${f}$.` : `Знайди більший нуль функції $y = ${f}$.`,
    vidpovid: ch(vidp),
    nevidome: '$x$',
    pidkazka: korin ? `Розв'яжи рівняння √(${arg(m, true)}) = ${d}.` : `|${arg(m, true)}| = ${d}: вираз під модулем дорівнює ${d} або −${d}.`,
    rozviazok: korin
      ? `$\\sqrt{${arg(m)}} = ${d}$, тож $${arg(m)} = ${d * d}$ і $x = ${tz(vidp)}$. Перевірка: при $x = ${tz(vidp)}$ маємо $\\sqrt{${d * d}} - ${d} = 0$ ✓`
      : `$|${arg(m)}| = ${d}$, тож $${arg(m)} = ${d}$ або $${arg(m)} = ${-d}$: $x = ${tz(m + d)}$ або $x = ${tz(m - d)}$. Більший нуль — $${tz(vidp)}$. Графік $y = |x|$ зсунуто ${vpravo(m)} і на ${d} вниз — він перетинає вісь $x$ у двох точках.`,
  };
}

export default {
  rivni: ['зсуви вгору-вниз і вліво-вправо', 'відображення, розтяг, точки', 'кілька перетворень'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([formulaZsuvu, yakZsunuly, vershyna, (rr: Vypadok) => formulaZMalunka(rr, false)])(r);
    if (riven === 2) return r.vybir([yakePeretvorennia, ordynataPislia, obrazTochky, znachenniaPislia])(r);
    return r.vybir([yakDvaZsuvy, formulaDvohZsuviv, naimenshe, bilshyiNul, (rr: Vypadok) => formulaZMalunka(rr, true)])(r);
  },
} satisfies Henerator;
