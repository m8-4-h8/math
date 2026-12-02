// Функція y = √x: значення функції й аргументу, чи належить точка графіку, порівняння коренів (функція зростає),
// найбільше й найменше значення на проміжку, кількість цілих x, графічне розв'язування √x = b − x і √x = x − c.
import { ch, des, mnozh, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { hrafikKorenia } from '../hrafik-korenia.ts';

const BEZ_KVADRATIV = [2, 3, 5, 6, 7, 10, 11];

// Значення функції: x — квадрат цілого числа або десятковий дріб (0,49; 2,25 …).
function znachennia(r: Vypadok): TrenZavdannia {
  if (r.shans(0.35)) {
    const n = r.krim(1, 19, [10]); // y = n/10, x = n²/100
    return {
      pytannia: `Знайди значення функції $y = \\sqrt{x}$ при $x = ${tdes(n * n, 2)}$.`,
      vidpovid: des(n, 1),
      pidkazka: `Яке невід'ємне число в квадраті дає ${des(n * n, 2)}?`,
      rozviazok: `$y = \\sqrt{${tdes(n * n, 2)}} = ${tdes(n, 1)}$, бо ${des(n, 1)} · ${des(n, 1)} = ${des(n * n, 2)}.`,
    };
  }
  const n = r.chyslo(2, 20);
  return {
    pytannia: `Знайди значення функції $y = \\sqrt{x}$ при $x = ${n * n}$.`,
    vidpovid: n,
    pidkazka: `Яке невід'ємне число в квадраті дає ${n * n}?`,
    rozviazok: `$y = \\sqrt{${n * n}} = ${n}$, бо ${n} · ${n} = ${n * n}.`,
  };
}

// Аргумент за значенням: √x = y, тож x = y².
function argument(r: Vypadok): TrenZavdannia {
  const desiatkove = r.shans(0.35);
  const n = desiatkove ? r.krim(2, 19, [10]) : r.chyslo(2, 15);
  const y = desiatkove ? des(n, 1) : String(n);
  const x = desiatkove ? des(n * n, 2) : String(n * n);
  return {
    pytannia: `При якому значенні $x$ значення функції $y = \\sqrt{x}$ дорівнює $${desiatkove ? tdes(n, 1) : n}$?`,
    vidpovid: x,
    nevidome: '$x$',
    pidkazka: `Число під коренем — це квадрат значення кореня: $x = ${desiatkove ? tdes(n, 1) : n}^2$.`,
    rozviazok: `$\\sqrt{x} = ${desiatkove ? tdes(n, 1) : n}$, тож x = ${y} · ${y} = ${x}. Перевірка: $\\sqrt{${desiatkove ? tdes(n * n, 2) : n * n}} = ${desiatkove ? tdes(n, 1) : n}$ ✓`,
  };
}

// Чи проходить графік через точку: правильна точка і пастки (переставлені координати, від'ємні, 0,4 і 0,2).
function nalezhyt(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 9);
  const vyd = r.vybir(['tak', 'tak', 'pereplutani', 'vidjemnyiX', 'vidjemnyiY', 'desiatkovyi']);
  const m = r.chyslo(2, 3);
  const [x, y, tak, poiasnennia] = ((): [string, string, boolean, string] => {
    if (vyd === 'tak') return [`${n * n}`, `${n}`, true, `$\\sqrt{${n * n}} = ${n}$ — координати підходять, точка належить графіку.`];
    if (vyd === 'pereplutani') return [`${n}`, `${n * n}`, false, `$\\sqrt{${n}}$ не дорівнює ${n * n}: тут переплутано x і y. Графіку належить точка (${n * n}; ${n}).`];
    if (vyd === 'vidjemnyiX') return [`-${n * n}`, `${n}`, false, `При x < 0 вираз $\\sqrt{x}$ не має змісту: графік лежить праворуч від осі y.`];
    if (vyd === 'vidjemnyiY') return [`${n * n}`, `-${n}`, false, `Корінь не буває від'ємним: $\\sqrt{${n * n}} = ${n}$, а не ${ch(-n)}. Графік лежить не нижче осі x.`];
    return [tdes(m * m, 1), tdes(m, 1), false, `$${tdes(m, 1)}^2 = ${tdes(m * m, 2)}$, а не ${des(m * m, 1)}, тож $\\sqrt{${tdes(m * m, 1)}}$ не дорівнює ${des(m, 1)}.`];
  })();
  return {
    pytannia: `Чи проходить графік функції $y = \\sqrt{x}$ через точку $A(${x}; ${y})$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав абсцису точки замість x і порівняй корінь з ординатою.',
    rozviazok: poiasnennia,
  };
}

// Порівняння: √a і √b; n і √m; a√m і b√n (функція зростає — більшому x відповідає більший корінь).
function porivniaty(r: Vypadok, skladne = false): TrenZavdannia {
  for (;;) {
    if (skladne) {
      const [m, n] = [r.vybir(BEZ_KVADRATIV), r.vybir(BEZ_KVADRATIV)];
      const [a, b] = r.rizni(2, 2, 6);
      const A = a * a * m;
      const B = b * b * n;
      if (m === n || A === B || Math.abs(A - B) > 25) continue;
      const znak = A < B ? '<' : '>';
      return {
        pytannia: `Порівняй: $${a}\\sqrt{${m}}$ □ $${b}\\sqrt{${n}}$.`,
        vidpovid: znak,
        varianty: ['<', '=', '>'],
        pidkazka: 'Внеси множники під знак кореня: функція y = √x зростає, тож більшому числу під коренем відповідає більший корінь.',
        rozviazok: `$${a}\\sqrt{${m}} = \\sqrt{${A}}$, $${b}\\sqrt{${n}} = \\sqrt{${B}}$. Оскільки ${A} ${znak} ${B}, то $${a}\\sqrt{${m}} ${znak} ${b}\\sqrt{${n}}$.`,
      };
    }
    if (r.shans()) {
      const [a, b] = r.rizni(2, 2, 99);
      const znak = a < b ? '<' : '>';
      return {
        pytannia: `Порівняй: $\\sqrt{${a}}$ □ $\\sqrt{${b}}$.`,
        vidpovid: znak,
        varianty: ['<', '=', '>'],
        pidkazka: 'Функція y = √x зростає: чим більше x, тим більше √x.',
        rozviazok: `Функція $y = \\sqrt{x}$ зростає, а ${a} ${znak} ${b}, тож $\\sqrt{${a}} ${znak} \\sqrt{${b}}$.`,
      };
    }
    const n = r.chyslo(2, 9);
    const m = n * n + r.krim(-5, 5, [0]);
    if (m < 2 || Number.isInteger(Math.sqrt(m))) continue;
    const znak = n * n < m ? '<' : '>';
    const nalivo = r.shans();
    const [l, p] = nalivo ? [`${n}`, `\\sqrt{${m}}`] : [`\\sqrt{${m}}`, `${n}`];
    const z = nalivo ? znak : znak === '<' ? '>' : '<';
    return {
      pytannia: `Порівняй: $${l}$ □ $${p}$.`,
      vidpovid: z,
      varianty: ['<', '=', '>'],
      pidkazka: `Запиши ${n} як корінь: $${n} = \\sqrt{${n}^2}$.`,
      rozviazok: `$${n} = \\sqrt{${n * n}}$, а ${n * n} ${znak} ${m}, тож $${n} ${znak} \\sqrt{${m}}$${nalivo ? '' : `, тобто $${l} ${z} ${p}$`}.`,
    };
  }
}

// Найбільше або найменше значення y = √x на проміжку a² ≤ x ≤ b².
function promizhok(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(0, 6);
  const b = r.chyslo(a + 1, 12);
  const naibilshe = r.shans();
  return {
    pytannia: `Знайди ${naibilshe ? 'найбільше' : 'найменше'} значення функції $y = \\sqrt{x}$, якщо $${a * a} \\le x \\le ${b * b}$.`,
    vidpovid: naibilshe ? b : a,
    pidkazka: `Функція зростає: найменше значення — на лівому кінці проміжку, найбільше — на правому.`,
    rozviazok: `Функція зростає, тож значення лежать від $\\sqrt{${a * a}} = ${a}$ до $\\sqrt{${b * b}} = ${b}$. ${naibilshe ? 'Найбільше' : 'Найменше'} — ${naibilshe ? b : a}.`,
  };
}

// Скільки цілих x задовольняють √x < n (або √x ≤ n): 0 ≤ x < n².
function tsili(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 6);
  const strohe = r.shans();
  const k = strohe ? n * n : n * n + 1;
  const ostannie = strohe ? n * n - 1 : n * n;
  return {
    pytannia: `Скільки цілих чисел $x$ задовольняють нерівність $\\sqrt{x} ${strohe ? '<' : '\\le'} ${n}$?`,
    vidpovid: k,
    pidkazka: `Корінь має зміст лише при x ≥ 0, а $\\sqrt{x} ${strohe ? '<' : '\\le'} ${n}$ означає $x ${strohe ? '<' : '\\le'} ${n * n}$. Не забудь про нуль.`,
    rozviazok: `Підходять x від 0 до ${ostannie}${strohe ? ` (сам ${n * n} не підходить, бо $\\sqrt{${n * n}} = ${n}$)` : ''}. Це ${k} ${mnozh(k, 'число', 'числа', 'чисел')}.`,
  };
}

// Невідома координата точки графіка: A(a; y) або B(x; b).
function koordynata(r: Vypadok): TrenZavdannia {
  const desiatkove = r.shans(0.6);
  const n = desiatkove ? r.krim(2, 19, [10]) : r.chyslo(2, 15);
  const y = desiatkove ? tdes(n, 1) : `${n}`;
  const x = desiatkove ? tdes(n * n, 2) : `${n * n}`;
  if (r.shans()) {
    return {
      pytannia: `Графік функції $y = \\sqrt{x}$ проходить через точку $A(a; ${y})$. Знайди $a$.`,
      vidpovid: desiatkove ? des(n * n, 2) : n * n,
      nevidome: '$a$',
      pidkazka: 'Підстав координати точки у формулу: корінь з a дорівнює ординаті.',
      rozviazok: `$\\sqrt{a} = ${y}$, тож $a = ${y}^2 = ${x}$.`,
    };
  }
  return {
    pytannia: `Графік функції $y = \\sqrt{x}$ проходить через точку $B(${x}; b)$. Знайди $b$.`,
    vidpovid: desiatkove ? des(n, 1) : n,
    nevidome: '$b$',
    pidkazka: 'Підстав абсцису точки у формулу.',
    rozviazok: `$b = \\sqrt{${x}} = ${y}$.`,
  };
}

// Графічне розв'язування √x = b − x або √x = x − c: єдиний корінь x = n².
function hrafichno(r: Vypadok): TrenZavdannia {
  const spadna = r.shans();
  const n = spadna ? r.chyslo(1, 3) : r.chyslo(2, 3);
  const kv = n * n;
  const c = spadna ? n + kv : kv - n; // √x = c − x  або  √x = x − c
  const prava = spadna ? `${c} - x` : `x - ${c}`;
  const pravaT = prava.replace('-', '−');
  return {
    pytannia: `Розв'яжи графічно рівняння $\\sqrt{x} = ${prava}$.`,
    malunok: hrafikKorenia({ xMax: kv + 2, yMax: n + 2, formula: 'y = √x', priama: { k: spadna ? -1 : 1, b: spadna ? c : -c, pidpys: `y = ${pravaT}` } }),
    vidpovid: kv,
    nevidome: '$x$',
    pidkazka: 'Корінь — абсциса (x) точки перетину графіка y = √x і прямої.',
    rozviazok: `Графіки перетинаються в точці з абсцисою ${kv}. Перевірка: $\\sqrt{${kv}} = ${n}$ і ${spadna ? `${c} − ${kv}` : `${kv} − ${c}`} = ${n} ✓`,
  };
}

export default {
  rivni: ['значення функції і точки графіка', 'порівняння коренів, найбільше і найменше значення', 'графічне розв’язування і складніші задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachennia, znachennia, argument, nalezhyt])(r);
    if (riven === 2) return r.vybir([(v: Vypadok) => porivniaty(v), (v: Vypadok) => porivniaty(v), promizhok, nalezhyt, argument])(r);
    return r.vybir([hrafichno, hrafichno, tsili, koordynata, (v: Vypadok) => porivniaty(v, true)])(r);
  },
} satisfies Henerator;
