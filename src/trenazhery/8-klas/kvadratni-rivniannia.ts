// Квадратне рівняння ax² + bx + c = 0: коефіцієнти a, b, c; неповні рівняння ax² + c = 0 (x = ±k або коренів немає),
// ax² + bx = 0 (x = 0 або x = −b/a), ax² = 0; скільки коренів; чи є число коренем; пастка «поділити на x»;
// рівняння, що зводяться до неповних; параметр; задачі про площу і квадрат числа.
import { ch, des, mnozh, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tvd, tz } from '../alhebra.ts';

type Chlen = [number, 0 | 1 | 2];

/** Ліва частина для формули: [[5, 2], [-2, 1], [-7, 0]] → «5x^2 - 2x - 7»; нульові члени пропускаємо. */
function liva(chleny: Chlen[]) {
  let s = '';
  for (const [k, st] of chleny) {
    if (k === 0) continue;
    const m = Math.abs(k);
    const zn = k < 0 ? (s === '' ? '-' : ' - ') : s === '' ? '' : ' + ';
    s += zn + (st === 0 ? `${m}` : `${m === 1 ? '' : m}${st === 2 ? 'x^2' : 'x'}`);
  }
  return s;
}
const rivn = (a: number, b: number, c: number) => `${liva([[a, 2], [b, 1], [c, 0]])} = 0`;

/** Підстановка числа в текст: «2 · 3 · 3 − 5 · 3 + 1». */
function pidstanovka(a: number, b: number, c: number, t: number) {
  const chleny = [`${ch(a)} · ${tvd(t)} · ${tvd(t)}`];
  if (b !== 0) chleny.push(`${b < 0 ? '−' : '+'} ${Math.abs(b)} · ${tvd(t)}`);
  if (c !== 0) chleny.push(`${c < 0 ? '−' : '+'} ${Math.abs(c)}`);
  return chleny.join(' ');
}

// Коефіцієнти a, b, c; іноді члени переставлені (a — при x², а не перше число).
function koefitsiienty(r: Vypadok, perestavyty = false): TrenZavdannia {
  const a = r.krim(-7, 7, [0]);
  const b = r.shans(0.15) ? 0 : r.krim(-12, 12, [0]);
  const c = b !== 0 && r.shans(0.15) ? 0 : r.krim(-20, 20, [0]);
  const chleny: Chlen[] = [[a, 2], [b, 1], [c, 0]];
  const zapys = perestavyty ? `${liva(r.peremishaty(chleny))} = 0` : rivn(a, b, c);
  const yakyi = r.vybir(['a', 'b', 'c'] as const);
  const znach = { a, b, c }[yakyi];
  return {
    pytannia: `Знайди коефіцієнт $${yakyi}$ квадратного рівняння $${zapys}$.`,
    vidpovid: ch(znach),
    nevidome: `$${yakyi}$`,
    pidkazka: 'a — множник при x², b — при x, c — вільний член (число без x). Знак береться разом з числом.',
    rozviazok: `У вигляді $ax^2 + bx + c = 0$: $${rivn(a, b, c)}$. Тож коефіцієнт ${yakyi} = ${ch(znach)}${znach === 0 ? (yakyi === 'b' ? ' (члена з x немає)' : ' (вільного члена немає)') : ''}.`,
  };
}

// ax² + c = 0 з коренями ±k: більший або менший корінь.
function bezB(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(1, 9);
  const a = r.krim(-4, 4, [0]);
  const c = -a * k * k;
  const bilshyi = r.shans();
  return {
    pytannia: `Розв'яжи рівняння $${rivn(a, 0, c)}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
    vidpovid: ch(bilshyi ? k : -k),
    nevidome: '$x$',
    pidkazka: 'Перенеси вільний член у праву частину, змінивши знак, і поділи обидві частини на коефіцієнт при x².',
    rozviazok: `$${liva([[a, 2]])} = ${tz(-c)}$, $x^2 = ${k * k}$, тож $x = ${k}$ або $x = ${tz(-k)}$. ${bilshyi ? 'Більший' : 'Менший'} — ${ch(bilshyi ? k : -k)}. Перевірка: ${pidstanovka(a, 0, c, k)} = 0 ✓`,
  };
}

// ax² + bx = 0: x = 0 або x = −b/a (ціле або десятковий дріб).
function bezC(r: Vypadok, desiatkove = false): TrenZavdannia {
  let a: number;
  let b: number;
  let p: string;
  let pT: string;
  if (desiatkove) {
    a = r.vybir([2, -2, 4, -4, 5, -5]);
    b = r.krim(-19, 19, [0]);
    if (b % a === 0) b += 1;
    const sotykh = (-b * 100) / a;
    p = des(sotykh, 2);
    pT = p.replace('−', '-').replace(',', '{,}');
  } else {
    a = r.krim(-5, 5, [0]);
    const q = r.krim(-9, 9, [0]);
    b = -a * q;
    p = ch(q);
    pT = tz(q);
  }
  return {
    pytannia: `Розв'яжи рівняння $${rivn(a, b, 0)}$. Один корінь — нуль. Запиши другий корінь.`,
    vidpovid: p,
    nevidome: '$x$',
    pidkazka: 'Винеси x за дужки: добуток дорівнює нулю, коли один із множників — нуль.',
    rozviazok: `$x(${liva([[a, 1], [b, 0]])}) = 0$, тож $x = 0$ або $${liva([[a, 1], [b, 0]])} = 0$, звідки $x = ${pT}$.`,
  };
}

// Скільки коренів: ax² + c = 0 (два або жодного), ax² = 0 (один), ax² + bx = 0 (два).
function skilky(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['bezB', 'bezB', 'tilkyA', 'bezC']);
  const a = r.krim(-6, 6, [0]);
  let b = 0;
  let c = 0;
  if (vyd === 'bezB') c = r.krim(-30, 30, [0]);
  if (vyd === 'bezC') b = r.krim(-12, 12, [0]);
  const kilkist = vyd === 'tilkyA' ? 'один' : vyd === 'bezC' ? 'два' : -c / a > 0 ? 'два' : 'жодного';
  const poiasnennia =
    vyd === 'tilkyA'
      ? `$x^2 = 0$ лише при $x = 0$: один корінь.`
      : vyd === 'bezC'
        ? `$x(${liva([[a, 1], [b, 0]])}) = 0$: x = 0 або другий множник дорівнює нулю — два корені.`
        : `$${liva([[a, 2]])} = ${tz(-c)}$, тож $x^2$ дорівнює ${-c / a > 0 ? 'додатному числу — два корені, протилежні числа' : "від'ємному числу — коренів немає, бо квадрат не буває від'ємним"}.`;
  return {
    pytannia: `Скільки коренів має рівняння $${vyd === 'tilkyA' ? `${liva([[a, 2]])} = 0` : rivn(a, b, c)}$?`,
    vidpovid: kilkist,
    varianty: ['жодного', 'один', 'два'],
    pidkazka: 'Визнач вид неповного рівняння: якого коефіцієнта немає — b чи c?',
    rozviazok: poiasnennia,
  };
}

// Чи є число коренем: підставляємо.
function chyKorin(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['bezB', 'bezC']);
  const a = r.vybir([1, 1, 2, 3, -1, -2]);
  const k = r.chyslo(1, 6);
  const b = vyd === 'bezC' ? -a * r.krim(-6, 6, [0]) : 0;
  const c = vyd === 'bezB' ? (r.shans(0.25) ? a * k * k : -a * k * k) : 0;
  const t = r.vybir([k, -k, r.krim(-6, 6, [0])]);
  const znach = a * t * t + b * t + c;
  return {
    pytannia: `Чи є число $${tz(t)}$ коренем рівняння $${rivn(a, b, c)}$?`,
    vidpovid: znach === 0 ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав число замість x і подивись, чи вийде нуль.',
    rozviazok: `${pidstanovka(a, b, c, t)} = ${ch(znach)}${znach === 0 ? ' — вийшов нуль, тож це корінь.' : ' — не нуль, тож це не корінь.'}`,
  };
}

// Пастка: ax² = bx. Ділити на x не можна — загубиться корінь 0.
function dilennia(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(1, 6);
  const q = r.krim(-9, 9, [0]);
  const b = a * q;
  const bilshyi = r.shans();
  const vidp = bilshyi ? Math.max(0, q) : Math.min(0, q);
  return {
    pytannia: `Розв'яжи рівняння $${liva([[a, 2]])} = ${liva([[b, 1]])}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
    vidpovid: ch(vidp),
    nevidome: '$x$',
    pidkazka: 'Не діли на x — загубиш корінь. Перенеси все вліво і винеси x за дужки.',
    rozviazok: `$${rivn(a, -b, 0).replace(' = 0', '')} = 0$, $x(${liva([[a, 1], [-b, 0]])}) = 0$, тож $x = 0$ або $x = ${tz(q)}$. ${bilshyi ? 'Більший' : 'Менший'} — ${ch(vidp)}.`,
  };
}

// Рівняння, що зводиться до неповного: (x + p)² = 2px + q або (x + p)² = p².
function zvesty(r: Vypadok): TrenZavdannia {
  const p = r.krim(-6, 6, [0]);
  if (r.shans(0.55)) {
    const k = r.chyslo(1, 8);
    const q = p * p + k * k;
    const bilshyi = r.shans();
    return {
      pytannia: `Розв'яжи рівняння $(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^2 = ${liva([[2 * p, 1], [q, 0]])}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
      vidpovid: ch(bilshyi ? k : -k),
      nevidome: '$x$',
      pidkazka: 'Розкрий квадрат суми (різниці) і зведи подібні: члени з x скоротяться.',
      rozviazok: `$${liva([[1, 2], [2 * p, 1], [p * p, 0]])} = ${liva([[2 * p, 1], [q, 0]])}$, $x^2 = ${k * k}$, $x = \\pm ${k}$. ${bilshyi ? 'Більший' : 'Менший'} — ${ch(bilshyi ? k : -k)}.`,
    };
  }
  return {
    pytannia: `Розв'яжи рівняння $(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^2 = ${p * p}$. Один корінь — нуль. Запиши другий корінь.`,
    vidpovid: ch(-2 * p),
    nevidome: '$x$',
    pidkazka: 'Розкрий дужки: вільні члени скоротяться, і вийде рівняння ax² + bx = 0.',
    rozviazok: `$${liva([[1, 2], [2 * p, 1], [p * p, 0]])} = ${p * p}$, $${liva([[1, 2], [2 * p, 1]])} = 0$, $x(${liva([[1, 1], [2 * p, 0]])}) = 0$, тож $x = 0$ або $x = ${tz(-2 * p)}$.`,
  };
}

// Параметр: за якого a число t є коренем ax² + bx + c = 0.
function parametr(r: Vypadok): TrenZavdannia {
  const a = r.krim(-4, 4, [0]);
  const t = r.krim(-4, 4, [0, 1, -1]);
  const b = r.krim(-9, 9, [0]);
  const c = -(a * t * t + b * t);
  const vilnyi = b * t + c;
  return {
    pytannia: `За якого значення $a$ число $${tz(t)}$ є коренем рівняння $${liva([[1, 2], [b, 1], [c, 0]]).replace('x^2', 'ax^2')} = 0$?`,
    vidpovid: ch(a),
    nevidome: '$a$',
    pidkazka: `Підстав x = ${ch(t)} у рівняння: вийде лінійне рівняння з невідомим a.`,
    rozviazok: `$a \\cdot ${vd2(t)}^2 ${b * t < 0 ? '-' : '+'} ${Math.abs(b * t)}${c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}`} = 0$, тобто $${t * t}a ${vilnyi < 0 ? '-' : '+'} ${Math.abs(vilnyi)} = 0$, $${t * t}a = ${tz(-vilnyi)}$, $a = ${tz(a)}$.`,
  };
}
const vd2 = (n: number) => (n < 0 ? `(${tz(n)})` : `${n}`);

// Текстові: площа прямокутника kx² = S; квадрат числа в k разів більший за число.
function zadacha(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const k = r.chyslo(2, 4);
    const w = r.chyslo(2, 9);
    const S = k * w * w;
    return {
      pytannia: `Довжина прямокутника в ${k} рази більша за ширину, а його площа ${S} см². Знайди ширину.`,
      vidpovid: w,
      odynytsi: 'см',
      pidkazka: `Познач ширину x см, тоді довжина ${k}x см, а площа ${k}x · x.`,
      rozviazok: `$${k}x \\cdot x = ${S}$, $x^2 = ${w * w}$, $x = \\pm ${w}$. Ширина не буває від'ємною, тож ${w} см. Перевірка: ${w} · ${k * w} = ${S} ✓`,
    };
  }
  const k = r.chyslo(2, 9);
  return {
    pytannia: `Квадрат числа в ${k} ${mnozh(k, 'раз', 'рази', 'разів')} більший за саме число. Знайди це число, якщо воно не дорівнює нулю.`,
    vidpovid: k,
    pidkazka: 'Склади рівняння x² = kx і винеси x за дужки. Ділити на x не можна.',
    rozviazok: `$x^2 = ${k}x$, $x(x - ${k}) = 0$, тож $x = 0$ або $x = ${k}$. Нуль не підходить за умовою. Перевірка: ${k} · ${k} = ${k * k}, а ${k * k} : ${k} = ${k} ✓`,
  };
}

export default {
  rivni: ['коефіцієнти і неповні рівняння', 'скільки коренів, перевірка кореня, пастка з діленням на x', 'зведення до неповного, параметр, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(v: Vypadok) => koefitsiienty(v), bezB, bezB, (v: Vypadok) => bezC(v)])(r);
    if (riven === 2) return r.vybir([skilky, chyKorin, dilennia, (v: Vypadok) => bezC(v, true), (v: Vypadok) => koefitsiienty(v, true)])(r);
    return r.vybir([zvesty, zvesty, parametr, zadacha, dilennia])(r);
  },
} satisfies Henerator;
