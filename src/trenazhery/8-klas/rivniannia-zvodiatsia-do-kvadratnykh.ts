// Рівняння, які зводяться до квадратних: біквадратні ax⁴ + bx² + c = 0 (заміна x² = t, від'ємне t не дає коренів),
// розкладання на множники x(x² + bx + c) = 0 і групуванням, дробові рівняння зі стороннім коренем,
// заміна змінної t = x² + px.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chlen, tz } from '../alhebra.ts';
import { dTeX, koreniTeX, liva, rivn } from '../kvadratni.ts';

const KILKIST = ['0', '1', '2', '3', '4'];
/** Розв'язок зведеного рівняння зі змінною v (x, t) з цілими різними коренями. */
const kroky = (p: number, q: number, v = 'x') => `$${rivn(1, p, q)}$, $${dTeX(1, p, q)}$, ${koreniTeX(1, p, p * p - 4 * q)}`.replace(/x/g, v);
/** «x^4 - 13x^2 + 36». */
const bikv = (a: number, b: number, c: number) => liva([[a, 2], [b, 1], [c, 0]]).replace(/x\^2/, 'x^4').replace(/(\d|^|\s)x(?!\^)/, '$1x^2');
const korenyIz = (t: number) => (t > 0 ? `x² = ${t}, x = ±${Math.sqrt(t)}` : t === 0 ? 'x² = 0, x = 0' : `x² = ${ch(t)} — коренів немає`);

// Біквадратне рівняння (t − t1)(t − t2) = 0 з t = x². Питаємо кількість коренів або більший корінь.
function bikvadratne(r: Vypadok, pastka = false): TrenZavdannia {
  const vyd = pastka ? r.vybir(['vidjemne', 'vidjemne', 'obydva', 'nul']) : r.vybir(['chotyry', 'chotyry', 'vidjemne']);
  let t1: number;
  let t2: number;
  for (;;) {
    const [p, q] = r.rizni(2, 1, 7);
    if (vyd === 'chotyry') [t1, t2] = [p * p, q * q];
    else if (vyd === 'vidjemne') [t1, t2] = [p * p, -r.chyslo(1, 12)];
    else if (vyd === 'obydva') [t1, t2] = [-p, -q];
    else [t1, t2] = [0, q * q];
    if (t1 + t2 !== 0) break;
  }
  const [b, c] = [-(t1 + t2), t1 * t2];
  const kilkist = [t1, t2].reduce((s, t) => s + (t > 0 ? 2 : t === 0 ? 1 : 0), 0);
  const pytatyKilkist = pastka || r.shans(0.4);
  const zaminaTeX = c === 0 ? `$t^2 ${b < 0 ? '-' : '+'} ${chlen(Math.abs(b), 't', 1)} = 0$, $t(t ${b < 0 ? '-' : '+'} ${Math.abs(b)}) = 0$, тож t₁ = 0, t₂ = ${ch(-b)}` : `${kroky(b, c, 't')}`;
  const nazad = `${korenyIz(Math.max(t1, t2))}; ${korenyIz(Math.min(t1, t2))}`;
  const naib = Math.sqrt(Math.max(t1, t2));
  return {
    pytannia: pytatyKilkist ? `Скільки коренів має рівняння $${bikv(1, b, c)} = 0$?` : `Розв'яжи рівняння $${bikv(1, b, c)} = 0$. Запиши найбільший корінь.`,
    vidpovid: pytatyKilkist ? String(kilkist) : ch(naib),
    ...(pytatyKilkist ? { varianty: KILKIST } : { nevidome: '$x$' }),
    pidkazka: 'Заміна x² = t дає квадратне рівняння. Потім повернись до x: від\'ємне t коренів не дає.',
    rozviazok: `Заміна x² = t: ${zaminaTeX}. Повертаємось до x: ${nazad}. ${pytatyKilkist ? `Усього коренів: ${kilkist}.` : `Найбільший — ${naib}.`}`,
  };
}

// x³ + bx² + cx = 0 → x(x² + bx + c) = 0: корінь 0 і ще два.
function vynesty(r: Vypadok, pytatyKilkist = false): TrenZavdannia {
  for (;;) {
    const [r1, r2] = r.rizni(2, -7, 7);
    if (r1 === 0 || r2 === 0 || r1 + r2 === 0) continue;
    const [b, c] = [-(r1 + r2), r1 * r2];
    const rivniannia = `${liva([[1, 2], [b, 1], [c, 0]]).replace(/x\^2/, 'x^3').replace(/(\d|^|\s)x(?!\^)/, '$1x^2').replace(/(\d)$/, '$1x')} = 0`;
    const koreni = [0, r1, r2].sort((u, v) => u - v);
    const shcho = pytatyKilkist ? 'kilkist' : r.vybir(['naimenshyi', 'naibilshyi', 'suma']);
    const vidp = { kilkist: '3', naimenshyi: ch(koreni[0]), naibilshyi: ch(koreni[2]), suma: ch(r1 + r2) }[shcho]!;
    const pyt = {
      kilkist: 'Скільки коренів має рівняння',
      naimenshyi: 'Знайди найменший корінь рівняння',
      naibilshyi: 'Знайди найбільший корінь рівняння',
      suma: 'Знайди суму всіх коренів рівняння',
    }[shcho];
    return {
      pytannia: `${pyt} $${rivniannia}$?`.replace(/\?$/, shcho === 'kilkist' ? '?' : '.'),
      vidpovid: vidp,
      ...(shcho === 'kilkist' ? { varianty: KILKIST } : {}),
      pidkazka: 'Винеси x за дужки. Не діли на x — загубиш корінь 0.',
      rozviazok: `$x(${rivn(1, b, c).replace(' = 0', '')}) = 0$: x = 0 або ${kroky(b, c)}. Корені: ${koreni.map(ch).join('; ')}.${shcho === 'suma' ? ` Сума: ${ch(r1 + r2)}.` : ''}`,
    };
  }
}

// Групування: x³ − kx² − m²x + km² = 0 → (x − k)(x² − m²) = 0.
function hrupuvannia(r: Vypadok): TrenZavdannia {
  const k = r.krim(-6, 6, [0]);
  const m = r.krim(1, 6, [Math.abs(k)]);
  const rivniannia = `x^3 ${k > 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x^2 - ${m * m === 1 ? '' : m * m}x ${k > 0 ? '+' : '-'} ${Math.abs(k * m * m)} = 0`;
  const koreni = [k, m, -m].sort((u, v) => u - v);
  const naib = r.shans();
  return {
    pytannia: `Розв'яжи рівняння $${rivniannia}$. Запиши ${naib ? 'найбільший' : 'найменший'} корінь.`,
    vidpovid: ch(naib ? koreni[2] : koreni[0]),
    nevidome: '$x$',
    pidkazka: 'Згрупуй два перші і два останні члени та винеси спільні множники.',
    rozviazok: `$x^2(x ${k > 0 ? '-' : '+'} ${Math.abs(k)}) - ${m === 1 ? '1 \\cdot ' : m * m}(x ${k > 0 ? '-' : '+'} ${Math.abs(k)}) = 0$, $(x ${k > 0 ? '-' : '+'} ${Math.abs(k)})(x^2 - ${m * m}) = 0$, тож x = ${ch(k)} або x = ±${m}. Корені: ${koreni.map(ch).join('; ')}.`,
  };
}

// Дробове рівняння x² / (x − r1) = (bx + c) / (x − r1): корінь r1 сторонній.
function drobove(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [r1, r2] = r.rizni(2, -8, 8);
    if (r1 === 0 || r2 === 0 || r1 + r2 === 0) continue;
    const [b, c] = [-(r1 + r2), r1 * r2];
    const znam = liva([[1, 1], [-r1, 0]]);
    const prava = liva([[-b, 1], [-c, 0]]);
    return {
      pytannia: `Розв'яжи рівняння $\\frac{x^2}{${znam}} = \\frac{${prava}}{${znam}}$.`,
      vidpovid: ch(r2),
      nevidome: '$x$',
      pidkazka: `Знаменники однакові — прирівняй чисельники. Але пам'ятай: x ≠ ${ch(r1)}.`,
      rozviazok: `x ≠ ${ch(r1)}. $x^2 = ${prava}$, ${kroky(b, c)}. Корінь ${ch(r1)} перетворює знаменник на нуль — він сторонній. Відповідь: ${ch(r2)}.`,
    };
  }
}

// Дріб дорівнює нулю: (x² + bx + c) / (x − r1) = 0, де r1 — корінь чисельника.
function drobNul(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [r1, r2] = r.rizni(2, -8, 8);
    if (r1 === 0 || r2 === 0 || r1 + r2 === 0) continue;
    const [b, c] = [-(r1 + r2), r1 * r2];
    return {
      pytannia: `Розв'яжи рівняння $\\frac{${liva([[1, 2], [b, 1], [c, 0]])}}{${liva([[1, 1], [-r1, 0]])}} = 0$.`,
      vidpovid: ch(r2),
      nevidome: '$x$',
      pidkazka: 'Дріб дорівнює нулю, коли чисельник дорівнює нулю, а знаменник — ні.',
      rozviazok: `Чисельник: ${kroky(b, c)}. Знаменник $${liva([[1, 1], [-r1, 0]])} \\ne 0$, тож x ≠ ${ch(r1)}. Залишається ${ch(r2)}.`,
    };
  }
}

// Спільний знаменник: s/x − s/(x + d) = 1 → x² + dx − sd = 0 (обидва корені допустимі). Питаємо додатний корінь.
function spilnyiZnam(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(2, 12);
    const d = r.chyslo(1, 6);
    if ((n * (n + d)) % d) continue;
    const s = (n * (n + d)) / d;
    if (s > 60) continue;
    return {
      pytannia: `Розв'яжи рівняння $\\frac{${s}}{x} - \\frac{${s}}{x + ${d}} = 1$. Запиши додатний корінь.`,
      vidpovid: n,
      nevidome: '$x$',
      pidkazka: `Помнож обидві частини на спільний знаменник x(x + ${d}), пам'ятаючи, що x ≠ 0 і x ≠ ${ch(-d)}.`,
      rozviazok: `x ≠ 0, x ≠ ${ch(-d)}. $${s}(x + ${d}) - ${s}x = x(x + ${d})$, $${s * d} = x^2 + ${chlen(d, 'x', 1)}$, ${kroky(d, -s * d)}. Обидва корені допустимі, додатний — ${n}.`,
    };
  }
}

// Заміна t = x² + px: (x² + px)² − S(x² + px) + P = 0.
function zamina(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.krim(-6, 6, [0]);
    const u1 = r.krim(-6, 6, [0]);
    const t1 = u1 * (u1 + p); // x² + px = t1 має корені u1 і −p − u1
    const t2 = r.shans(0.5) ? r.krim(-8, 8, [0]) * r.chyslo(1, 3) : (() => { const u2 = r.krim(-6, 6, [0]); return u2 * (u2 + p); })();
    if (t1 === t2 || t1 === 0 || t2 === 0) continue;
    const D1 = p * p + 4 * t1;
    const D2 = p * p + 4 * t2;
    if (D1 <= 0) continue;
    const kv2 = Math.round(Math.sqrt(Math.max(D2, 0)));
    if (D2 > 0 && kv2 * kv2 !== D2) continue; // ірраціональні корені не беремо
    const [S, P] = [t1 + t2, t1 * t2];
    if (S === 0) continue;
    const vyraz = liva([[1, 2], [p, 1]]);
    const koreni = new Set<number>([u1, -p - u1]);
    if (D2 >= 0) [(-p - kv2) / 2, (-p + kv2) / 2].forEach((v) => koreni.add(v));
    const usi = [...koreni].sort((a, b) => a - b);
    const kilkist = usi.length;
    const pytatyKilkist = r.shans(0.5);
    const pro = (t: number, D: number) => (D < 0 ? `$${vyraz} = ${tz(t)}$: D = ${ch(D)} < 0, коренів немає` : `$${vyraz} = ${tz(t)}$: ${D === 0 ? `x = ${ch(-p / 2)}` : `$${rivn(1, p, -t)}$, x = ${[(-p - Math.round(Math.sqrt(D))) / 2, (-p + Math.round(Math.sqrt(D))) / 2].map(ch).join(' або x = ')}`}`);
    return {
      pytannia: `${pytatyKilkist ? 'Скільки коренів має рівняння' : 'Розв\'яжи рівняння'} $(${vyraz})^2 ${S < 0 ? '+' : '-'} ${Math.abs(S) === 1 ? '' : Math.abs(S)}(${vyraz}) ${P < 0 ? '-' : '+'} ${Math.abs(P)} = 0$${pytatyKilkist ? '?' : '. Запиши найбільший корінь.'}`,
      vidpovid: pytatyKilkist ? String(kilkist) : ch(usi[usi.length - 1]),
      ...(pytatyKilkist ? { varianty: KILKIST } : { nevidome: '$x$' }),
      pidkazka: `Познач ${vyraz} = t. Розв'яжи рівняння відносно t, потім повернись до x.`,
      rozviazok: `Заміна $${vyraz} = t$: ${kroky(-S, P, 't')}. ${pro(t1, D1)}; ${pro(t2, D2)}. Корені: ${usi.map(ch).join('; ')}.`,
    };
  }
}

export default {
  rivni: ['біквадратні, винесення x', 'сторонні корені, від\'ємне t', 'заміна змінної, групування'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(v: Vypadok) => bikvadratne(v), (v: Vypadok) => bikvadratne(v), (v: Vypadok) => vynesty(v), drobNul])(r);
    if (riven === 2) return r.vybir([(v: Vypadok) => bikvadratne(v, true), (v: Vypadok) => vynesty(v, true), drobove, drobove, drobNul])(r);
    return r.vybir([zamina, zamina, hrupuvannia, spilnyiZnam, (v: Vypadok) => bikvadratne(v, true)])(r);
  },
} satisfies Henerator;
