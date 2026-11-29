// Тотожність (√a)² = a і рівняння x² = a: обчислення (√a)², (k√a)², скільки коренів, більший/менший корінь
// (цілі й десяткові), корені ±√a для неповного квадрата; x² ± c = d; (x − p)² = q², (ax + b)² = c², (x − p)² = 0,
// (x + p)² < 0; задача про площу квадрата.
import { ch, des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, tvd } from '../alhebra.ts';

const KORENIV_NEMAIE = 'коренів немає';
const KVADRATY = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
const znak = (n: number) => (n < 0 ? '-' : '+');
const znakT = (n: number) => (n < 0 ? '−' : '+');
const lin = (a: number, b: number) => `${a === 1 ? '' : a}x ${znak(b)} ${Math.abs(b)}`;

// (√a)², (−√a)², (k√a)², √a · √a.
function kvadratKorenia(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['prosto', 'minus', 'koef', 'koef', 'dobutok', 'des']);
  const a = r.krim(2, 30, KVADRATY);
  if (vyd === 'koef') {
    const k = r.chyslo(2, 6);
    const a2 = r.krim(2, 11, [4, 9]);
    return {
      pytannia: 'Обчисли.',
      vyraz: `$(${k}\\sqrt{${a2}})^2 =$`,
      vidpovid: k * k * a2,
      pidkazka: 'Квадрат добутку — добуток квадратів: піднеси до квадрата окремо число перед коренем і корінь.',
      rozviazok: `$(${k}\\sqrt{${a2}})^2 = ${k}^2 \\cdot (\\sqrt{${a2}})^2$, тобто ${k * k} · ${a2} = ${k * k * a2}.`,
    };
  }
  if (vyd === 'des') {
    const c = r.krim(1, 9, []);
    const m = r.vybir([10, 100]);
    return {
      pytannia: 'Обчисли.',
      vyraz: `$(\\sqrt{0{,}${c}})^2 \\cdot ${m} =$`,
      vidpovid: (c * m) / 10,
      pidkazka: 'За тотожністю (√a)² = a для a ≥ 0.',
      rozviazok: `$(\\sqrt{0{,}${c}})^2 = 0{,}${c}$, а 0,${c} · ${m} = ${(c * m) / 10}.`,
    };
  }
  const zapys = vyd === 'minus' ? `(-\\sqrt{${a}})^2` : vyd === 'dobutok' ? `\\sqrt{${a}} \\cdot \\sqrt{${a}}` : `(\\sqrt{${a}})^2`;
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${zapys} =$`,
    vidpovid: a,
    pidkazka: `$\\sqrt{${a}}$ — число, квадрат якого дорівнює ${a}.`,
    rozviazok:
      vyd === 'minus'
        ? `Квадрат протилежного числа той самий: $(-\\sqrt{${a}})^2 = (\\sqrt{${a}})^2 = ${a}$.`
        : `За тотожністю $(\\sqrt{a})^2 = a$ маємо ${vyd === 'dobutok' ? `$\\sqrt{${a}} \\cdot \\sqrt{${a}} = (\\sqrt{${a}})^2 = ${a}$` : `$(\\sqrt{${a}})^2 = ${a}$`}.`,
  };
}

// x² = n² або x² = 0,0k: більший чи менший корінь.
function koreni(r: Vypadok): TrenZavdannia {
  const bilshyi = r.shans();
  const desiatkovi = r.shans(0.3);
  const n = desiatkovi ? r.krim(1, 15, [10]) : r.chyslo(1, 15);
  const a = desiatkovi ? tdes(n * n, 2) : `${n * n}`;
  const v = desiatkovi ? des(n, 1) : `${n}`;
  const vt = desiatkovi ? tdes(n, 1) : `${n}`;
  return {
    pytannia: `Розв’яжи рівняння $x^2 = ${a}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
    vidpovid: bilshyi ? v : `−${v}`,
    pidkazka: 'При a > 0 рівняння x² = a має два корені: √a і −√a.',
    rozviazok: `$x = \\sqrt{${a}} = ${vt}$ або $x = -\\sqrt{${a}} = -${vt}$. ${bilshyi ? 'Більший' : 'Менший'} — ${bilshyi ? v : `−${v}`}.`,
  };
}

// Скільки коренів має x² = a.
function skilky(r: Vypadok): TrenZavdannia {
  const a = r.vybir([r.vybir(KVADRATY), r.krim(2, 50, KVADRATY), 0, -r.chyslo(1, 30), -r.vybir(KVADRATY)]);
  const vidp = a > 0 ? 'два' : a === 0 ? 'один' : 'жодного';
  return {
    pytannia: `Скільки коренів має рівняння $x^2 = ${tz(a)}$?`,
    vidpovid: vidp,
    varianty: ['жодного', 'один', 'два'],
    pidkazka: 'Подивись на знак правої частини: додатна, нуль чи від’ємна?',
    rozviazok:
      a > 0
        ? `Два: $x = \\sqrt{${a}}$ і $x = -\\sqrt{${a}}$${KVADRATY.includes(a) ? `, тобто ${Math.sqrt(a)} і −${Math.sqrt(a)}` : ''}.`
        : a === 0
          ? 'Один: $x = 0$.'
          : `Жодного: квадрат не буває від’ємним, а праворуч ${ch(a)}.`,
  };
}

// x² = a, де a — не квадрат: корені ±√a (кнопки).
function nepovnyiKvadrat(r: Vypadok): TrenZavdannia {
  const a = r.krim(2, 40, KVADRATY);
  const minus = r.shans(0.25);
  const prava = minus ? -a : a;
  const variant = { odyn: `√${a}`, dva: `−√${a} і √${a}`, kvadrat: `−${a * a} і ${a * a}` };
  return {
    pytannia: `Розв’яжи рівняння $x^2 = ${tz(prava)}$.`,
    vidpovid: minus ? KORENIV_NEMAIE : variant.dva,
    varianty: [variant.odyn, variant.dva, variant.kvadrat, KORENIV_NEMAIE],
    pidkazka: 'Яке число в квадраті дає праву частину? Не забудь про від’ємне.',
    rozviazok: minus
      ? `Квадрат не буває від’ємним, а праворуч ${ch(-a)}: коренів немає.`
      : `$x = \\sqrt{${a}}$ або $x = -\\sqrt{${a}}$: обидва числа в квадраті дають ${a}. Корені ірраціональні, бо ${a} — не квадрат цілого числа.`,
  };
}

// (√a)² + (√b)², (k√a)² − (√b)².
function vyrazy(r: Vypadok): TrenZavdannia {
  const [a, b] = r.rizni(2, 2, 15).map((v) => (KVADRATY.includes(v) ? v + 1 : v));
  const k = r.chyslo(2, 4);
  const minus = r.shans();
  const z = (k * k * a) + (minus ? -b : b);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$(${k}\\sqrt{${a}})^2 ${minus ? '-' : '+'} (\\sqrt{${b}})^2 =$`,
    vidpovid: ch(z),
    pidkazka: 'Кожен квадрат кореня обчисли за тотожністю (√a)² = a, число перед коренем теж піднеси до квадрата.',
    rozviazok: `${k * k} · ${a} ${minus ? '−' : '+'} ${b} = ${ch(z)}`,
  };
}

// x² + c = d, x² − c = d, c − x² = d.
function zsuv(r: Vypadok): TrenZavdannia {
  const desiatkovi = r.shans(0.25);
  const nemaie = r.shans(0.15);
  const m = r.chyslo(1, desiatkovi ? 9 : 12);
  // Працюємо в сотих, щоб і десяткові, і цілі рахувати однаково.
  const kv = nemaie ? -(desiatkovi ? r.chyslo(1, 30) : 100 * r.chyslo(1, 20)) : desiatkovi ? m * m : 100 * m * m;
  const c = desiatkovi ? r.chyslo(1, 50) : 100 * r.chyslo(1, 30);
  const vyd = r.vybir(['plus', 'minus', 'zliva']);
  const t = (v: number) => tdes(v, 2);
  let rivn: string;
  let krok: string;
  if (vyd === 'plus') {
    const d = kv + c;
    rivn = `x^2 + ${t(c)} = ${t(d)}`;
    krok = `$x^2 = ${t(d)} - ${t(c)} = ${t(kv)}$`;
  } else if (vyd === 'minus') {
    const d = kv - c;
    rivn = `x^2 - ${t(c)} = ${t(d)}`;
    krok = `$x^2 = ${t(d)} + ${t(c)} = ${t(kv)}$`;
  } else {
    const d = r.chyslo(0, 20) * (desiatkovi ? 1 : 100);
    const cc = kv + d;
    rivn = `${t(cc)} - x^2 = ${t(d)}`;
    krok = `$x^2 = ${t(cc)} - ${t(d)} = ${t(kv)}$`;
  }
  const pidkazka = 'Спершу знайди x²: перенеси число в праву частину, змінивши знак.';
  if (kv < 0) {
    return {
      pytannia: `Розв’яжи рівняння $${rivn}$.`,
      vidpovid: KORENIV_NEMAIE,
      varianty: [`x = ${des(-kv, 2)}`, `x = −${des(-kv, 2)}`, KORENIV_NEMAIE],
      pidkazka,
      rozviazok: `${krok}. Квадрат не буває від’ємним — коренів немає.`,
    };
  }
  const v = desiatkovi ? des(m, 1) : `${m}`;
  return {
    pytannia: `Розв’яжи рівняння $${rivn}$. Запиши додатний корінь.`,
    vidpovid: v,
    pidkazka,
    rozviazok: `${krok}, тож $x = \\pm ${desiatkovi ? tdes(m, 1) : m}$. Додатний корінь — ${v}.`,
  };
}

// (x − p)² = q², (ax + b)² = c²: дужка дорівнює c або −c.
function duzhky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.vybir([1, 1, 2, 3]);
    const [x2, x1] = r.rizni(2, -9, 9).sort((p, q) => p - q);
    if ((a * (x1 - x2)) % 2 !== 0) continue;
    const c = (a * (x1 - x2)) / 2;
    const b = c - a * x1;
    if (b === 0 || Math.abs(b) > 20 || c > 15) continue;
    const bilshyi = r.shans();
    const l = lin(a, b);
    const kroky =
      a === 1
        ? `$x = ${tz(c - b)}$ або $x = ${tz(-c - b)}$`
        : `$${a}x = ${tz(c - b)}$ або $${a}x = ${tz(-c - b)}$, тож $x = ${tz(x1)}$ або $x = ${tz(x2)}$`;
    return {
      pytannia: `Розв’яжи рівняння $(${l})^2 = ${c * c}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
      vidpovid: ch(bilshyi ? x1 : x2),
      pidkazka: `Вираз у дужках у квадраті дає ${c * c}. Отже, сам вираз дорівнює одному з двох протилежних чисел.`,
      rozviazok: `$${l} = ${c}$ або $${l} = -${c}$; ${kroky}. Перевірка: ${a === 1 ? '' : `${a} · `}${tvd(x1)} ${znakT(b)} ${Math.abs(b)} = ${c} і ${a === 1 ? '' : `${a} · `}${tvd(x2)} ${znakT(b)} ${Math.abs(b)} = ${ch(-c)} ✓`,
    };
  }
}

// (x − p)² = 0 — один корінь; (x + p)² = −q — коренів немає.
function duzhkyOsoblyvi(r: Vypadok): TrenZavdannia {
  const p = r.krim(-9, 9, [0]);
  const l = `x ${znak(-p)} ${Math.abs(p)}`;
  if (r.shans()) {
    return {
      pytannia: `Розв’яжи рівняння $(${l})^2 = 0$.`,
      vidpovid: ch(p),
      nevidome: '$x$',
      pidkazka: 'Квадрат дорівнює нулю, лише коли саме число дорівнює нулю.',
      rozviazok: `$${l} = 0$, тож $x = ${tz(p)}$ — єдиний корінь.`,
    };
  }
  const q = r.chyslo(1, 25);
  return {
    pytannia: `Розв’яжи рівняння $(${l})^2 = -${q}$.`,
    vidpovid: KORENIV_NEMAIE,
    varianty: [`x = ${ch(p)}`, `x = ${ch(p + q)}`, KORENIV_NEMAIE],
    pidkazka: 'Чи може квадрат будь-якого виразу бути від’ємним?',
    rozviazok: `Квадрат не буває від’ємним, а праворуч ${ch(-q)}: коренів немає.`,
  };
}

// Площа одного квадрата більша за площу іншого на d: знайди сторону.
function ploshcha(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(2, 9);
  const b = r.chyslo(a + 1, 15);
  const d = b * b - a * a;
  return {
    pytannia: `Площа квадрата на ${d} см² більша за площу квадрата зі стороною ${a} см. Знайди сторону більшого квадрата.`,
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: 'Позначимо сторону x см. Площа x² = площа меншого квадрата + різниця. Сторона не буває від’ємною.',
    rozviazok: `$x^2 = ${a}^2 + ${d} = ${a * a} + ${d} = ${b * b}$, тож $x = ${b}$ (корінь $-${b}$ не підходить: сторона додатна). Перевірка: ${b} · ${b} − ${a} · ${a} = ${d} ✓`,
  };
}

export default {
  rivni: ['(√a)² = a і рівняння x² = a', 'корені ±√a, x² ± c = d', 'рівняння з дужками і задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([kvadratKorenia, kvadratKorenia, koreni, koreni, skilky])(r);
    if (riven === 2) return r.vybir([nepovnyiKvadrat, zsuv, zsuv, vyrazy, skilky])(r);
    return r.vybir([duzhky, duzhky, duzhkyOsoblyvi, ploshcha, zsuv])(r);
  },
} satisfies Henerator;
