// Арифметичний квадратний корінь: √a для повних квадратів (цілих і десяткових), чи має вираз зміст, чи правильна
// рівність; вирази з коренями, √(c² − a²), √((−a)²) і (√a)²; рівняння √x = m, √(ax + b) = m, √x ± c = p,
// найменше x, при якому корінь має зміст, сторона квадрата за площею.
import { ch, des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, tvd, vd } from '../alhebra.ts';

const TAK_NI = ['так', 'ні'];
const KORENIV_NEMAIE = 'коренів немає';
const znak = (n: number) => (n < 0 ? '-' : '+');
const znakT = (n: number) => (n < 0 ? '−' : '+');
/** Коефіцієнт перед x: 1 не пишемо. */
const kx = (k: number, x = 'x') => (k === 1 ? x : `${k}${x}`);

// √(n²) = n для невеликих n і круглих десятків.
function cile(r: Vypadok, velyki = false): TrenZavdannia {
  const n = velyki ? r.chyslo(13, 30) : r.shans(0.8) ? r.chyslo(0, 12) : 10 * r.chyslo(2, 9);
  const a = n * n;
  return {
    pytannia: velyki ? 'Обчисли (можна скористатися таблицею квадратів).' : 'Обчисли.',
    vyraz: `$\\sqrt{${a}} =$`,
    vidpovid: n,
    pidkazka: `Яке невід’ємне число, помножене саме на себе, дає ${ch(a)}?`,
    rozviazok: `$\\sqrt{${a}} = ${n}$, бо ${n} ≥ 0 і ${n} · ${n} = ${ch(a)}.`,
  };
}

// √ з десяткового дробу: √1,44 = 1,2; √0,0009 = 0,03.
function desiatkovyi(r: Vypadok): TrenZavdannia {
  const sotyi = r.shans(0.3);
  const n = sotyi ? r.chyslo(1, 9) : r.krim(1, 19, [10]);
  const z = sotyi ? 2 : 1;
  const a = des(n * n, 2 * z);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$\\sqrt{${tdes(n * n, 2 * z)}} =$`,
    vidpovid: des(n, z),
    pidkazka: 'Корінь із десяткового дробу має вдвічі менше знаків після коми, ніж число під коренем.',
    rozviazok: `$\\sqrt{${tdes(n * n, 2 * z)}} = ${tdes(n, z)}$, бо ${des(n, z)} · ${des(n, z)} = ${a}.`,
  };
}

// Чи має зміст вираз: √(−a) ні, −√a так, √((−a)²) так, √(a − b) при a < b ні, √0 так.
function chyMaeZmist(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 12);
  const vyd = r.vybir(['vidiemne', 'minusPered', 'kvadrat', 'riznytsia', 'nul']);
  const pytannia = (z: string) => `Чи має зміст вираз $${z}$?`;
  const spilne = { varianty: TAK_NI, pidkazka: 'Корінь має зміст, лише коли число під коренем невід’ємне. Спершу обчисли, що стоїть під знаком кореня.' };
  if (vyd === 'vidiemne') {
    return {
      ...spilne,
      pytannia: pytannia(`\\sqrt{-${n * n}}`),
      vidpovid: 'ні',
      rozviazok: `Під коренем від’ємне число ${ch(-n * n)}, а квадрат жодного числа від’ємним не буває. Вираз не має змісту.`,
    };
  }
  if (vyd === 'minusPered') {
    return {
      ...spilne,
      pytannia: pytannia(`-\\sqrt{${n * n}}`),
      vidpovid: 'так',
      rozviazok: `Під коренем ${n * n} ≥ 0, а мінус стоїть перед коренем: $-\\sqrt{${n * n}} = -${n}$. Вираз має зміст.`,
    };
  }
  if (vyd === 'kvadrat') {
    return {
      ...spilne,
      pytannia: pytannia(`\\sqrt{(-${n})^2}`),
      vidpovid: 'так',
      rozviazok: `Спершу $(-${n})^2 = ${n * n}$ — під коренем додатне число. Вираз має зміст: $\\sqrt{(-${n})^2} = ${n}$.`,
    };
  }
  if (vyd === 'riznytsia') {
    const a = r.chyslo(1, 9);
    const b = a + r.chyslo(1, 9);
    return {
      ...spilne,
      pytannia: pytannia(`\\sqrt{${a} - ${b}}`),
      vidpovid: 'ні',
      rozviazok: `$${a} - ${b} = ${tz(a - b)}$ — під коренем від’ємне число. Вираз не має змісту.`,
    };
  }
  return {
    ...spilne,
    pytannia: pytannia('\\sqrt{0}'),
    vidpovid: 'так',
    rozviazok: '$\\sqrt{0} = 0$, бо $0 \\ge 0$ і 0 · 0 = 0. Вираз має зміст.',
  };
}

// Чи правильна рівність: √(n²) = n так, √(n²) = −n ні, √0,4 = 0,2 ні, √0,04 = 0,2 так, √16 = 8 ні.
function chyPravylna(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['tak', 'minus', 'kryvaKoma', 'koma', 'polovyna']);
  const n = vyd === 'polovyna' ? 2 * r.chyslo(2, 9) : r.chyslo(2, 9);
  const a = n * n;
  const spilne = { varianty: TAK_NI, pidkazka: 'Перевір дві умови: число праворуч невід’ємне і його квадрат дорівнює числу під коренем.' };
  const pytannia = (lv: string, pr: string) => `Чи правильна рівність $${lv} = ${pr}$?`;
  if (vyd === 'tak') {
    return { ...spilne, pytannia: pytannia(`\\sqrt{${a}}`, `${n}`), vidpovid: 'так', rozviazok: `Так: ${n} ≥ 0 і ${n} · ${n} = ${a}.` };
  }
  if (vyd === 'minus') {
    return {
      ...spilne,
      pytannia: pytannia(`\\sqrt{${a}}`, `-${n}`),
      vidpovid: 'ні',
      rozviazok: `Ні. Хоч ${tvd(-n)} · ${tvd(-n)} = ${a}, арифметичний корінь — невід’ємне число: $\\sqrt{${a}} = ${n}$.`,
    };
  }
  if (vyd === 'kryvaKoma') {
    return {
      ...spilne,
      pytannia: pytannia(`\\sqrt{${tdes(a, 1)}}`, tdes(n, 1)),
      vidpovid: 'ні',
      rozviazok: `Ні: ${des(n, 1)} · ${des(n, 1)} = ${des(a, 2)}, а під коренем ${des(a, 1)}.`,
    };
  }
  if (vyd === 'koma') {
    return {
      ...spilne,
      pytannia: pytannia(`\\sqrt{${tdes(a, 2)}}`, tdes(n, 1)),
      vidpovid: 'так',
      rozviazok: `Так: ${des(n, 1)} ≥ 0 і ${des(n, 1)} · ${des(n, 1)} = ${des(a, 2)}.`,
    };
  }
  const p = a / 2;
  return {
    ...spilne,
    pytannia: pytannia(`\\sqrt{${a}}`, `${p}`),
    vidpovid: 'ні',
    rozviazok: `Ні: ${p} · ${p} = ${p * p}, а не ${a}. Корінь — не половина числа: $\\sqrt{${a}} = ${n}$.`,
  };
}

// Вирази: 3√16 − √49, √0,36 + √0,64, ⅓√81 + 5.
function vyrazy(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['koefitsiienty', 'koefitsiienty', 'koma', 'drib']);
  const minus = r.shans();
  const zn = minus ? '-' : '+';
  const znT = minus ? '−' : '+';
  const pidkazka = 'Спершу добудь кожен корінь, потім виконай множення, а вже тоді — додавання чи віднімання.';
  if (vyd === 'koma') {
    const [p, q] = r.rizni(2, 1, 9);
    const rez = minus ? p - q : p + q;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\sqrt{${tdes(p * p, 2)}} ${zn} \\sqrt{${tdes(q * q, 2)}} =$`,
      vidpovid: des(rez, 1),
      pidkazka: 'Спершу добудь кожен корінь (знаків після коми вдвічі менше), а потім виконай дію.',
      rozviazok: `${des(p, 1)} ${znT} ${des(q, 1)} = ${des(rez, 1)}`,
    };
  }
  if (vyd === 'drib') {
    const d = r.chyslo(2, 5);
    const t = r.chyslo(2, 6);
    const c = r.chyslo(1, 9);
    const rez = minus ? t - c : t + c;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\frac{1}{${d}}\\sqrt{${(d * t) ** 2}} ${zn} ${c} =$`,
      vidpovid: ch(rez),
      pidkazka: `Спершу добудь корінь, потім знайди його ${d === 2 ? 'половину' : d === 3 ? 'третину' : d === 4 ? 'чверть' : 'п’яту частину'}, а вже тоді ${minus ? 'відніми' : 'додай'} ${c}.`,
      rozviazok: `$\\sqrt{${(d * t) ** 2}} = ${d * t}$, далі ${d * t} : ${d} ${znT} ${c} = ${ch(rez)}`,
    };
  }
  const k1 = r.chyslo(1, 5);
  const k2 = r.chyslo(1, 5);
  const [m1, m2] = r.rizni(2, 2, 12);
  if (k1 === 1 && k2 === 1) return vyrazy(r);
  const rez = minus ? k1 * m1 - k2 * m2 : k1 * m1 + k2 * m2;
  const chlen = (k: number, m: number) => `${k === 1 ? '' : k}\\sqrt{${m * m}}`;
  const krok = (k: number, m: number) => (k === 1 ? `${m}` : `${k} · ${m}`);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${chlen(k1, m1)} ${zn} ${chlen(k2, m2)} =$`,
    vidpovid: ch(rez),
    pidkazka,
    rozviazok: `${krok(k1, m1)} ${znT} ${krok(k2, m2)} = ${ch(rez)}`,
  };
}

// √(c² − a²) з піфагоровими трійками: спершу різниця, потім корінь (а не c − a).
const TRIIKY: [number, number, number][] = [
  [3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37],
  [9, 40, 41], [9, 12, 15], [12, 16, 20], [15, 20, 25], [10, 24, 26], [15, 36, 39], [16, 30, 34],
];
function pidKorenem(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir(TRIIKY);
  const [a, b] = r.shans() ? [p, q] : [q, p];
  const suma = r.shans(0.3);
  if (suma) {
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\sqrt{${a}^2 + ${b}^2} =$`,
      vidpovid: c,
      pidkazka: 'Спершу обчисли вираз під коренем, а потім добудь корінь.',
      rozviazok: `$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$, $\\sqrt{${c * c}} = ${c}$. А не ${a} + ${b} = ${a + b}: корінь із суми не дорівнює сумі коренів.`,
    };
  }
  return {
    pytannia: 'Обчисли.',
    vyraz: `$\\sqrt{${c}^2 - ${a}^2} =$`,
    vidpovid: b,
    pidkazka: 'Спершу обчисли вираз під коренем, а потім добудь корінь.',
    rozviazok: `$${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$, $\\sqrt{${b * b}} = ${b}$. А не ${c} − ${a} = ${c - a}: корінь із різниці не дорівнює різниці коренів.`,
  };
}

// √((−n)²) = n, (√a)² = a, (−√a)² = a.
function kvadratIKorin(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['korinKvadrata', 'korinKvadrata', 'kvadratKorenia', 'minusKorin']);
  if (vyd === 'korinKvadrata') {
    const n = r.chyslo(2, 15);
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\sqrt{(-${n})^2} =$`,
      vidpovid: n,
      pidkazka: 'Спершу піднеси до квадрата, потім добудь корінь. Арифметичний корінь не буває від’ємним.',
      rozviazok: `$(-${n})^2 = ${n * n}$, а $\\sqrt{${n * n}} = ${n}$. Корінь невід’ємний, тож мінус «зник».`,
    };
  }
  const a = r.krim(2, 99, [4, 9, 16, 25, 36, 49, 64, 81]);
  const k = r.shans(0.4) ? r.chyslo(2, 5) : 1;
  const kv = vyd === 'minusKorin' ? `(-\\sqrt{${a}})^2` : `(\\sqrt{${a}})^2`;
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${k === 1 ? '' : `${k} \\cdot `}${kv} =$`,
    vidpovid: k * a,
    pidkazka: `$\\sqrt{${a}}$ — це число, квадрат якого дорівнює ${a}.`,
    rozviazok: `${vyd === 'minusKorin' ? 'Квадрат протилежного числа той самий, а ' : 'За означенням '}$(\\sqrt{${a}})^2 = ${a}$${k === 1 ? '.' : `, тож ${k} · ${a} = ${k * a}.`}`,
  };
}

// Значення виразу √(pa + q) при заданому a.
function znachennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.chyslo(1, 10);
    const p = r.chyslo(1, 5);
    const a = r.krim(-9, 15, [0]);
    const q = m * m - p * a;
    if (q === 0 || Math.abs(q) > 60) continue;
    const pidstanovka = `${p === 1 ? '' : `${p} \\cdot `}${vd(a)} ${znak(q)} ${Math.abs(q)}`;
    return {
      pytannia: `Знайди значення виразу $\\sqrt{${kx(p, 'a')} ${znak(q)} ${Math.abs(q)}}$, якщо $a = ${tz(a)}$.`,
      vidpovid: m,
      pidkazka: 'Підстав значення a під корінь (від’ємне — у дужках), обчисли підкореневий вираз і добудь корінь.',
      rozviazok: `$${pidstanovka} = ${m * m}$, $\\sqrt{${m * m}} = ${m}$.`,
    };
  }
}

// Рівняння √x = m: m ≥ 0 — x = m², m < 0 — коренів немає.
function rivnSqrtX(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['cile', 'cile', 'koma', 'vidiemne']);
  if (vyd === 'vidiemne') {
    const m = r.chyslo(1, 12);
    return {
      pytannia: `Розв’яжи рівняння $\\sqrt{x} = -${m}$.`,
      vidpovid: KORENIV_NEMAIE,
      varianty: [`x = ${m * m}`, `x = ${ch(-m * m)}`, KORENIV_NEMAIE],
      pidkazka: 'Яким може бути значення арифметичного квадратного кореня — від’ємним чи ні?',
      rozviazok: `Арифметичний корінь не буває від’ємним, а праворуч ${ch(-m)}. Коренів немає. (x = ${m * m} не підходить: $\\sqrt{${m * m}} = ${m}$, а не ${ch(-m)}.)`,
    };
  }
  if (vyd === 'koma') {
    const n = r.krim(1, 19, [10]);
    return {
      pytannia: `Розв’яжи рівняння $\\sqrt{x} = ${tdes(n, 1)}$.`,
      vidpovid: des(n * n, 2),
      nevidome: '$x$',
      pidkazka: 'За означенням кореня x — квадрат числа, що стоїть праворуч.',
      rozviazok: `$x = ${tdes(n, 1)}^2 = ${tdes(n * n, 2)}$. Перевірка: $\\sqrt{${tdes(n * n, 2)}} = ${tdes(n, 1)}$ ✓`,
    };
  }
  const m = r.chyslo(0, 15);
  return {
    pytannia: `Розв’яжи рівняння $\\sqrt{x} = ${m}$.`,
    vidpovid: m * m,
    nevidome: '$x$',
    pidkazka: 'За означенням кореня x — квадрат числа, що стоїть праворуч.',
    rozviazok: `$x = ${m}^2 = ${m * m}$. Перевірка: $\\sqrt{${m * m}} = ${m}$ ✓`,
  };
}

// Рівняння √(ax + b) = m.
function rivnLiniine(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(2, 6);
    const x = r.krim(-8, 15, [0]);
    const m = r.chyslo(1, 9);
    const b = m * m - a * x;
    if (b === 0 || Math.abs(b) > 50) continue;
    const liva = `${a}x ${znak(b)} ${Math.abs(b)}`;
    return {
      pytannia: `Розв’яжи рівняння $\\sqrt{${liva}} = ${m}$.`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: 'Підкореневий вираз дорівнює квадрату правої частини. Запиши це рівняння і розв’яжи його.',
      rozviazok: `$${liva} = ${m}^2$, тобто $${liva} = ${m * m}$, $${a}x = ${tz(m * m - b)}$, $x = ${tz(x)}$. Перевірка: ${a} · ${tvd(x)} ${znakT(b)} ${Math.abs(b)} = ${m * m}, $\\sqrt{${m * m}} = ${m}$ ✓`,
    };
  }
}

// Рівняння √x + c = p або √x − c = p: спершу знаходимо √x.
function rivnZsuv(r: Vypadok): TrenZavdannia {
  const c = r.chyslo(1, 15);
  const plus = r.shans();
  const m = r.shans(0.3) ? -r.chyslo(1, 6) : r.chyslo(0, 12);
  const p = plus ? m + c : m - c;
  const rivn = `\\sqrt{x} ${plus ? '+' : '-'} ${c} = ${tz(p)}`;
  const krok = `$\\sqrt{x} = ${tz(p)} ${plus ? '-' : '+'} ${c}$, тобто $\\sqrt{x} = ${tz(m)}$`;
  const pidkazka = `Спершу знайди, чому дорівнює $\\sqrt{x}$: перенеси ${c} у праву частину, змінивши знак.`;
  if (m < 0) {
    return {
      pytannia: `Розв’яжи рівняння $${rivn}$.`,
      vidpovid: KORENIV_NEMAIE,
      varianty: [`x = ${m * m}`, `x = ${ch(-m * m)}`, KORENIV_NEMAIE],
      pidkazka,
      rozviazok: `${krok}. Арифметичний корінь не буває від’ємним, тож коренів немає.`,
    };
  }
  return {
    pytannia: `Розв’яжи рівняння $${rivn}$.`,
    vidpovid: m * m,
    nevidome: '$x$',
    pidkazka,
    rozviazok: `${krok}, тож $x = ${m}^2 = ${m * m}$. Перевірка: $\\sqrt{${m * m}} ${plus ? '+' : '-'} ${c} = ${tz(p)}$ ✓`,
  };
}

// Найменше (найбільше) x, при якому корінь має зміст.
function zmist(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['minus', 'plus', 'naibilshe', 'koef']);
  const a = r.chyslo(1, 30);
  const pidkazka = 'Під знаком кореня має бути невід’ємне число: запиши нерівність «підкореневий вираз ≥ 0».';
  if (vyd === 'naibilshe') {
    return {
      pytannia: `При якому найбільшому значенні $x$ має зміст вираз $\\sqrt{${a} - x}$?`,
      vidpovid: a,
      nevidome: '$x$',
      pidkazka,
      rozviazok: `$${a} - x \\ge 0$, звідки $x \\le ${a}$. Найбільше значення — $${a}$: тоді під коренем $0$.`,
    };
  }
  if (vyd === 'koef') {
    const k = r.chyslo(2, 5);
    const t = r.chyslo(1, 12);
    return {
      pytannia: `При якому найменшому значенні $x$ має зміст вираз $\\sqrt{${k}x - ${k * t}}$?`,
      vidpovid: t,
      nevidome: '$x$',
      pidkazka,
      rozviazok: `$${k}x - ${k * t} \\ge 0$, $${k}x \\ge ${k * t}$, $x \\ge ${t}$. Найменше значення — $${t}$.`,
    };
  }
  const plus = vyd === 'plus';
  return {
    pytannia: `При якому найменшому значенні $x$ має зміст вираз $\\sqrt{x ${plus ? '+' : '-'} ${a}}$?`,
    vidpovid: ch(plus ? -a : a),
    nevidome: '$x$',
    pidkazka,
    rozviazok: `$x ${plus ? '+' : '-'} ${a} \\ge 0$, звідки $x \\ge ${tz(plus ? -a : a)}$. Найменше значення — $${tz(plus ? -a : a)}$: тоді під коренем $0$.`,
  };
}

// Сторона квадрата за площею.
function storona(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['dilianka', 'plytka', 'kylymok']);
  const pidkazka = 'Площа квадрата — це сторона, помножена сама на себе. Яке додатне число в квадраті дає цю площу?';
  if (vyd === 'kylymok') {
    const n = r.krim(5, 25, [10, 20]);
    return {
      pytannia: `Площа квадратного килимка ${des(n * n, 2)} м². Знайди довжину його сторони.`,
      vidpovid: des(n, 1),
      odynytsi: 'м',
      pidkazka,
      rozviazok: `Сторона $a = \\sqrt{${tdes(n * n, 2)}} = ${tdes(n, 1)}$ м. Перевірка: ${des(n, 1)} · ${des(n, 1)} = ${des(n * n, 2)} ✓`,
    };
  }
  const [n, nazva, od] = vyd === 'dilianka' ? [r.chyslo(11, 40), 'квадратної ділянки', 'м'] : [r.chyslo(10, 50), 'квадратної плитки', 'см'];
  return {
    pytannia: `Площа ${nazva} ${ch(n * n)} ${od}². Знайди довжину її сторони.`,
    vidpovid: n,
    odynytsi: od,
    pidkazka,
    rozviazok: `Сторона $a = \\sqrt{${n * n}} = ${n}$ ${od}. Перевірка: ${n} · ${n} = ${ch(n * n)} ✓`,
  };
}

export default {
  rivni: ['значення кореня і чи має він зміст', 'вирази з коренями', 'рівняння і задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(v: Vypadok) => cile(v), (v: Vypadok) => cile(v), desiatkovyi, chyMaeZmist, chyPravylna])(r);
    if (riven === 2) return r.vybir([vyrazy, vyrazy, pidKorenem, kvadratIKorin, znachennia, (v: Vypadok) => cile(v, true)])(r);
    return r.vybir([rivnSqrtX, rivnLiniine, rivnZsuv, zmist, storona])(r);
  },
} satisfies Henerator;
