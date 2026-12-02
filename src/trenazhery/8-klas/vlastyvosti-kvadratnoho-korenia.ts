// Властивості арифметичного квадратного кореня: √(ab) = √a · √b, √(a/b) = √a / √b, √a · √b = √(ab),
// √a : √b = √(a : b), √(a²) = |a|, √(a^(2n)) = |a^n|; обчислення зручним способом (√(65² − 63²), √(2 7/9)).
import { des, tdes, rivnyiDrib, tvidpovidDrib, vidpovidDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const NEKVADRATY = [2, 3, 5, 6, 7, 10, 11];

// √(a² · b²) і √(a² · b² · c²): корінь з добутку.
function koreniZDobutku(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['dva', 'dva', 'try', 'koma']);
  if (vyd === 'koma') {
    const p = r.chyslo(1, 9);
    const q = r.chyslo(2, 12);
    const rez = p * q;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\sqrt{${tdes(p * p, 2)} \\cdot ${q * q}} =$`,
      vidpovid: des(rez, 1),
      pidkazka: 'Корінь з добутку дорівнює добутку коренів: добудь корінь з кожного множника.',
      rozviazok: `$\\sqrt{${tdes(p * p, 2)}} \\cdot \\sqrt{${q * q}} = ${tdes(p, 1)} \\cdot ${q}$, а ${des(p, 1)} · ${q} = ${des(rez, 1)}.`,
    };
  }
  const n = vyd === 'try' ? 3 : 2;
  const chysla = r.rizni(n, 2, n === 3 ? 7 : 13);
  const rez = chysla.reduce((a, b) => a * b, 1);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$\\sqrt{${chysla.map((c) => c * c).join(' \\cdot ')}} =$`,
    vidpovid: rez,
    pidkazka: 'Корінь з добутку дорівнює добутку коренів: добудь корінь з кожного множника.',
    rozviazok: `$\\sqrt{${chysla.map((c) => c * c).join(' \\cdot ')}} = ${chysla.map((c) => `\\sqrt{${c * c}}`).join(' \\cdot ')}$, тобто ${chysla.join(' · ')} = ${rez}.`,
  };
}

// √(a²/b²), √ з мішаного числа: корінь з дробу (відповідь — дріб).
function korinZDrobu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.rizni(2, 1, 12);
    if (p === q) continue;
    const mishane = p > q && r.shans(0.6);
    const a = p * p;
    const b = q * q;
    const zapys = mishane ? `${Math.floor(a / b)}\\frac{${a % b}}{${b}}` : `\\frac{${a}}{${b}}`;
    if (mishane && a % b === 0) continue;
    return {
      pytannia: 'Обчисли. Відповідь запиши дробом через риску (або мішаним числом).',
      vyraz: `$\\sqrt{${zapys}} =$`,
      vidpovid: vidpovidDrib(p, q),
      perevirka: rivnyiDrib(p, q),
      pokaz: `$${tvidpovidDrib(p, q)}$`,
      pidkazka: mishane ? 'Спершу запиши мішане число неправильним дробом, потім добудь корінь з чисельника і знаменника.' : 'Корінь з дробу: корінь з чисельника поділи на корінь зі знаменника.',
      rozviazok: `${mishane ? `$${zapys} = \\frac{${a}}{${b}}$, ` : ''}$\\sqrt{\\frac{${a}}{${b}}} = \\frac{\\sqrt{${a}}}{\\sqrt{${b}}} = \\frac{${p}}{${q}}${tvidpovidDrib(p, q, false) === `\\frac{${p}}{${q}}` ? '' : ` = ${tvidpovidDrib(p, q, false)}`}$.${mishane ? ` Це ${vidpovidDrib(p, q).at(-1)}.` : ''}`,
    };
  }
}

// √a · √b, де ab — квадрат: √2 · √8 = 4.
function dobutokKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.vybir(NEKVADRATY);
    const [p, q] = [r.chyslo(1, 5), r.chyslo(1, 6)];
    const a = m * p * p;
    const b = m * q * q;
    if (a === b || a * b > 3000) continue;
    const rez = m * p * q;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\sqrt{${a}} \\cdot \\sqrt{${b}} =$`,
      vidpovid: rez,
      pidkazka: 'Кожен корінь окремо не добувається. Перемнож числа під одним коренем.',
      rozviazok: `$\\sqrt{${a}} \\cdot \\sqrt{${b}} = \\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}} = ${rez}$. Перевірка: ${rez} · ${rez} = ${a * b} ✓`,
    };
  }
}

// √a : √b, де a : b — квадрат: √50 : √2 = 5.
function chastkaKoreniv(r: Vypadok): TrenZavdannia {
  let [a, b, p] = [0, 0, 0];
  do {
    const m = r.vybir(NEKVADRATY);
    const q = r.chyslo(1, 3);
    p = r.chyslo(2, 7);
    b = m * q * q;
    a = b * p * p;
  } while (a > 400);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$\\frac{\\sqrt{${a}}}{\\sqrt{${b}}} =$`,
    vidpovid: p,
    pidkazka: 'Частка коренів дорівнює кореню з частки: поділи числа під одним коренем.',
    rozviazok: `$\\frac{\\sqrt{${a}}}{\\sqrt{${b}}} = \\sqrt{\\frac{${a}}{${b}}} = \\sqrt{${p * p}} = ${p}$. Перевірка: ${a} : ${b} = ${p * p} ✓`,
  };
}

// √(a²) = |a| з числами: √((−7)²), √(x²) при x = −7.
function korinKvadrata(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(2, 30);
  if (r.shans()) {
    return {
      pytannia: `Знайди значення виразу $\\sqrt{x^2}$, якщо $x = -${n}$.`,
      vidpovid: n,
      pidkazka: 'Корінь із квадрата дорівнює модулю числа, а модуль не буває від’ємним.',
      rozviazok: `$\\sqrt{x^2} = |x| = |-${n}| = ${n}$. Перевірка: $(-${n})^2 = ${n * n}$, а $\\sqrt{${n * n}} = ${n}$ ✓`,
    };
  }
  const k = r.chyslo(2, 5);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${k}\\sqrt{(-${n})^2} =$`,
    vidpovid: k * n,
    pidkazka: 'Корінь із квадрата дорівнює модулю числа.',
    rozviazok: `$\\sqrt{(-${n})^2} = |-${n}| = ${n}$, тож ${k} · ${n} = ${k * n}.`,
  };
}

// Спростити √(a²), √(a⁴), √(a⁶) за знаком a (кнопки).
function sprostyty(r: Vypadok): TrenZavdannia {
  const n = r.vybir([1, 2, 3]);
  const znak = r.vybir(['vid', 'nevid']);
  const STEPIN: Record<number, string> = { 1: '', 2: '²', 3: '³', 4: '⁴', 6: '⁶' };
  const st = (k: number) => `a${STEPIN[k]}`;
  const vidp = n % 2 === 0 || znak === 'nevid' ? st(n) : `−${st(n)}`;
  const varianty = [st(n), `−${st(n)}`, st(2 * n)];
  const umova = znak === 'vid' ? 'a < 0' : 'a \\ge 0';
  const pokaznyk = 2 * n;
  return {
    pytannia: `Спрости вираз $\\sqrt{a^{${pokaznyk}}}$, якщо $${umova}$.`,
    vidpovid: vidp,
    varianty,
    pidkazka: `$\\sqrt{a^{${pokaznyk}}} = |${n === 1 ? 'a' : `a^{${n}}`}|$. Який знак має ${n === 1 ? 'a' : `$a^{${n}}$`} за цієї умови?`,
    rozviazok:
      n % 2 === 0
        ? `$\\sqrt{a^{${pokaznyk}}} = |a^{${n}}| = a^{${n}}$ для будь-якого $a$: парний степінь не буває від’ємним.`
        : n === 1
          ? znak === 'vid'
            ? '$\\sqrt{a^2} = |a|$, а модуль від’ємного числа — протилежне число: $|a| = -a$.'
            : '$\\sqrt{a^2} = |a| = a$, бо $a \\ge 0$.'
          : znak === 'vid'
            ? `$\\sqrt{a^{${pokaznyk}}} = |a^{${n}}|$. Якщо $a < 0$, то й $a^{${n}} < 0$, тому модуль дорівнює $-a^{${n}}$.`
            : `$\\sqrt{a^{${pokaznyk}}} = |a^{${n}}|$. Якщо $a \\ge 0$, то й $a^{${n}} \\ge 0$, тож модуль дорівнює самому $a^{${n}}$.`,
  };
}

// √(p^(2i) · q^(2j)): корінь зі степенів.
function korinStepeniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.rizni(2, 2, 7);
    const i = r.chyslo(1, 3);
    const j = r.chyslo(1, 3);
    const rez = p ** i * q ** j;
    if (rez > 1000 || (i === 1 && j === 1)) continue;
    const st = (o: number, k: number) => `${o}^{${2 * k}}`;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\sqrt{${st(p, i)} \\cdot ${st(q, j)}} =$`,
      vidpovid: rez,
      pidkazka: 'Корінь зі степеня з парним показником: показник ділимо на 2.',
      rozviazok: `$\\sqrt{${st(p, i)}} = ${i === 1 ? p : `${p}^{${i}}`}$, $\\sqrt{${st(q, j)}} = ${j === 1 ? q : `${q}^{${j}}`}$, тож ${p ** i} · ${q ** j} = ${rez}.`,
    };
  }
}

// √(a² − b²) через різницю квадратів: √(65² − 63²) = √(2 · 128) = 16.
function riznytsiaKvadrativ(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(6, 40);
    const d = r.chyslo(1, n - 1);
    if ((n * n) % d !== 0) continue;
    const s = (n * n) / d;
    if ((s - d) % 2 !== 0 || s <= d) continue;
    const a = (s + d) / 2;
    const b = (s - d) / 2;
    if (a > 200 || b < 2 || a - b > 12) continue;
    return {
      pytannia: 'Обчисли зручним способом.',
      vyraz: `$\\sqrt{${a}^2 - ${b}^2} =$`,
      vidpovid: n,
      pidkazka: 'Розклади різницю квадратів на множники: a² − b² = (a − b)(a + b).',
      rozviazok: `$\\sqrt{(${a} - ${b})(${a} + ${b})} = \\sqrt{${d} \\cdot ${s}} = \\sqrt{${n * n}} = ${n}$. Перевірка: ${d} · ${s} = ${n * n} ✓`,
    };
  }
}

// √(a · b), де a і b — не квадрати, а добуток — квадрат: √(10 · 40), √(2,5 · 10).
function dobutokPid(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.vybir(NEKVADRATY);
    const p = r.chyslo(1, 4);
    const q = r.chyslo(2, 6);
    const a = m * p * p;
    const b = m * q * q;
    if (a === b) continue;
    if (a * b > 2500) continue;
    const koma = r.shans(0.3) && b % 10 === 0;
    const rez = m * p * q;
    if (koma) {
      return {
        pytannia: 'Обчисли зручним способом.',
        vyraz: `$\\sqrt{${a} \\cdot ${tdes(b, 1)}} =$`,
        vidpovid: des(rez * 10, 2),
        pidkazka: 'Спершу перемнож числа під коренем — добуток буде квадратом.',
        rozviazok: `${a} · ${des(b, 1)} = ${des(a * b * 10, 2)}, а $\\sqrt{${tdes(a * b * 10, 2)}} = ${tdes(rez * 10, 2)}$.`,
      };
    }
    return {
      pytannia: 'Обчисли зручним способом.',
      vyraz: `$\\sqrt{${a} \\cdot ${b}} =$`,
      vidpovid: rez,
      pidkazka: 'Кожен множник окремо — не квадрат. Перемнож їх: добуток буде квадратом.',
      rozviazok: `${a} · ${b} = ${a * b}, а $\\sqrt{${a * b}} = ${rez}$, бо ${rez} · ${rez} = ${a * b}.`,
    };
  }
}

export default {
  rivni: ['корінь з добутку і з дробу', 'добуток і частка коренів, корінь із квадрата', 'обчислення зручним способом'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([koreniZDobutku, koreniZDobutku, korinZDrobu, korinKvadrata])(r);
    if (riven === 2) return r.vybir([dobutokKoreniv, chastkaKoreniv, korinKvadrata, sprostyty, korinStepeniv])(r);
    return r.vybir([riznytsiaKvadrativ, dobutokPid, dobutokKoreniv, korinZDrobu, sprostyty])(r);
  },
} satisfies Henerator;
