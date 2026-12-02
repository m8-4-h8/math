// Перетворення виразів з квадратними коренями: винесення множника з-під кореня (√50 = □√2), внесення під корінь
// (3√2 = √□), порівняння 3√5 і 2√11; подібні радикали; множення (a√m)(b√m), (√a − √b)(√a + √b), (√a + b)²;
// звільнення від ірраціональності в знаменнику (6/√3 = □√3, c/(√a − b) = √a + □), скорочення дробу.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const NEKVADRATY = [2, 3, 5, 6, 7, 10, 11, 13];
const VIKNO = '$\\square$';
const kor = (k: number, m: number) => `${k === 1 ? '' : k}\\sqrt{${m}}`;

// √(k²m) = □√m.
function vynesty(r: Vypadok): TrenZavdannia {
  const m = r.vybir(NEKVADRATY.slice(0, 6));
  const k = r.chyslo(2, m <= 3 ? 10 : 6);
  const n = k * k * m;
  return {
    pytannia: `Винеси множник з-під знака кореня: $\\sqrt{${n}} = \\square\\sqrt{${m}}$. Яке число у віконці?`,
    vidpovid: k,
    nevidome: VIKNO,
    pidkazka: `Подай ${n} як добуток ${m} і квадрата цілого числа.`,
    rozviazok: `${n} = ${k * k} · ${m}, тож $\\sqrt{${n}} = \\sqrt{${k * k}} \\cdot \\sqrt{${m}} = ${k}\\sqrt{${m}}$.`,
  };
}

// k√m = √□.
function vnesty(r: Vypadok): TrenZavdannia {
  const m = r.vybir(NEKVADRATY);
  const k = r.chyslo(2, 9);
  return {
    pytannia: `Внеси множник під знак кореня: $${k}\\sqrt{${m}} = \\sqrt{\\square}$. Яке число у віконці?`,
    vidpovid: k * k * m,
    nevidome: VIKNO,
    pidkazka: `Запиши число ${k} теж як корінь: $${k} = \\sqrt{${k}^2}$.`,
    rozviazok: `$${k} = \\sqrt{${k * k}}$, тож $${k}\\sqrt{${m}} = \\sqrt{${k * k} \\cdot ${m}} = \\sqrt{${k * k * m}}$, бо ${k * k} · ${m} = ${k * k * m}.`,
  };
}

// Порівняння a√m і b√n через внесення під корінь.
function porivniaty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, n] = r.rizni(2, 2, 13).map((v) => ([4, 9].includes(v) ? v + 1 : v));
    const [a, b] = [r.chyslo(2, 7), r.chyslo(2, 7)];
    const A = a * a * m;
    const B = b * b * n;
    if (A === B || Math.abs(A - B) > 30 || m === n) continue;
    const znak = A < B ? '<' : '>';
    return {
      pytannia: `Порівняй: $${a}\\sqrt{${m}}$ □ $${b}\\sqrt{${n}}$.`,
      vidpovid: znak,
      varianty: ['<', '=', '>'],
      pidkazka: 'Внеси множники під знак кореня і порівняй числа під коренями.',
      rozviazok: `$${a}\\sqrt{${m}} = \\sqrt{${A}}$, $${b}\\sqrt{${n}} = \\sqrt{${B}}$. Більшому числу під коренем відповідає більший корінь: ${A} ${znak} ${B}, тож $${a}\\sqrt{${m}} ${znak} ${b}\\sqrt{${n}}$.`,
    };
  }
}

// Подібні радикали: 3√2 + √8 − √50 = □√2.
function podibni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.vybir([2, 3, 5]);
    const n = r.chyslo(2, 3);
    const chleny = Array.from({ length: n }, (_, i) => ({ c: r.chyslo(1, 5), k: r.chyslo(1, 5), z: i === 0 ? 1 : r.vybir([1, -1]) }));
    if (chleny.every((t) => t.k === 1)) continue;
    if (chleny.some((t) => t.c > 1 && t.k > 1)) {
      // у записі або коефіцієнт, або корінь з більшого числа — не обидва
      chleny.forEach((t) => {
        if (t.c > 1 && t.k > 1) t.c = 1;
      });
    }
    const rez = chleny.reduce((s, t) => s + t.z * t.c * t.k, 0);
    // нуль у відповіді й однакові доданки — нецікаві випадки
    if (rez === 0 || new Set(chleny.map((t) => `${t.c}_${t.k}`)).size < n) continue;
    const zapys = chleny.map((t, i) => `${i === 0 ? '' : t.z > 0 ? ' + ' : ' - '}${kor(t.c, t.k * t.k * m)}`).join('');
    const kroky = chleny.map((t, i) => `${i === 0 ? '' : t.z > 0 ? ' + ' : ' - '}${kor(t.c * t.k, m)}`).join('');
    const koef = chleny.map((t, i) => `${i === 0 ? '' : t.z > 0 ? ' + ' : ' − '}${t.c * t.k}`).join('');
    return {
      pytannia: `Спрости: $${zapys} = \\square\\sqrt{${m}}$. Яке число у віконці?`,
      vidpovid: ch(rez),
      nevidome: VIKNO,
      pidkazka: `Винеси множник з-під кореня в кожному доданку, щоб скрізь лишився $\\sqrt{${m}}$.`,
      rozviazok: `$${zapys} = ${kroky}$. Зводимо подібні: ${koef} = ${ch(rez)}.`,
    };
  }
}

// Множення: (a√m)(b√m), (√a − √b)(√a + √b), (√a − b)(√a + b), √m(√(k²m) − c√m).
function mnozhennia(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['odnakovi', 'riznytsiaKv', 'riznytsiaKv', 'duzhka']);
  if (vyd === 'odnakovi') {
    const m = r.vybir(NEKVADRATY);
    const [a, b] = [r.chyslo(2, 6), r.chyslo(2, 6)];
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${a}\\sqrt{${m}} \\cdot ${b}\\sqrt{${m}} =$`,
      vidpovid: a * b * m,
      pidkazka: 'Перемнож окремо числа перед коренями і корені: √m · √m = m.',
      rozviazok: `${a} · ${b} · ${m} = ${a * b * m}, бо $\\sqrt{${m}} \\cdot \\sqrt{${m}} = ${m}$.`,
    };
  }
  if (vyd === 'riznytsiaKv') {
    const [a, b] = r.rizni(2, 2, 15).map((v) => ([4, 9].includes(v) ? v + 1 : v));
    const zCislom = r.shans(0.4);
    if (zCislom) {
      const c = r.chyslo(1, 5);
      return {
        pytannia: 'Обчисли.',
        vyraz: `$(\\sqrt{${a}} - ${c})(\\sqrt{${a}} + ${c}) =$`,
        vidpovid: ch(a - c * c),
        pidkazka: 'Це різниця квадратів: (x − y)(x + y) = x² − y².',
        rozviazok: `$(\\sqrt{${a}})^2 - ${c}^2$, тобто ${a} − ${c * c} = ${ch(a - c * c)}.`,
      };
    }
    return {
      pytannia: 'Обчисли.',
      vyraz: `$(\\sqrt{${a}} - \\sqrt{${b}})(\\sqrt{${a}} + \\sqrt{${b}}) =$`,
      vidpovid: ch(a - b),
      pidkazka: 'Це різниця квадратів: (x − y)(x + y) = x² − y².',
      rozviazok: `$(\\sqrt{${a}})^2 - (\\sqrt{${b}})^2$, тобто ${a} − ${b} = ${ch(a - b)}.`,
    };
  }
  const m = r.vybir([2, 3, 5]);
  const [p, q] = r.rizni(2, 2, 6);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$(\\sqrt{${p * p * m}} - \\sqrt{${q * q * m}}) \\cdot \\sqrt{${m}} =$`,
    vidpovid: ch((p - q) * m),
    pidkazka: `Розкрий дужки: помнож кожен корінь на $\\sqrt{${m}}$.`,
    rozviazok: `$\\sqrt{${p * p * m} \\cdot ${m}} - \\sqrt{${q * q * m} \\cdot ${m}} = \\sqrt{${p * p * m * m}} - \\sqrt{${q * q * m * m}}$ = ${p * m} − ${q * m} = ${ch((p - q) * m)}.`,
  };
}

// (√a + b)² = (a + b²) + 2b√a: одне з чисел у віконці.
function kvadratSumy(r: Vypadok): TrenZavdannia {
  const a = r.vybir(NEKVADRATY);
  const b = r.chyslo(1, 5);
  const minus = r.shans(0.4);
  const vilne = a + b * b;
  const koef = 2 * b;
  const pytatyVilne = r.shans();
  const prava = pytatyVilne ? `\\square ${minus ? '-' : '+'} ${koef}\\sqrt{${a}}` : `${vilne} ${minus ? '-' : '+'} \\square\\sqrt{${a}}`;
  return {
    pytannia: `Піднеси до квадрата: $(\\sqrt{${a}} ${minus ? '-' : '+'} ${b})^2 = ${prava}$. Яке число у віконці?`,
    vidpovid: pytatyVilne ? vilne : koef,
    nevidome: VIKNO,
    pidkazka: `Квадрат ${minus ? 'різниці' : 'суми'}: перший у квадраті ${minus ? '−' : '+'} подвоєний добуток + другий у квадраті.`,
    rozviazok: `$(\\sqrt{${a}})^2 ${minus ? '-' : '+'} 2 \\cdot ${b} \\cdot \\sqrt{${a}} + ${b}^2 = ${a} ${minus ? '-' : '+'} ${koef}\\sqrt{${a}} + ${b * b} = ${vilne} ${minus ? '-' : '+'} ${koef}\\sqrt{${a}}$.`,
  };
}

// n/√m = □√m.
function zvilnyty(r: Vypadok): TrenZavdannia {
  const m = r.vybir(NEKVADRATY);
  const k = r.chyslo(2, 6);
  const n = k * m;
  return {
    pytannia: `Звільнися від ірраціональності в знаменнику: $\\frac{${n}}{\\sqrt{${m}}} = \\square\\sqrt{${m}}$. Яке число у віконці?`,
    vidpovid: k,
    nevidome: VIKNO,
    pidkazka: `Помнож чисельник і знаменник на $\\sqrt{${m}}$.`,
    rozviazok: `$\\frac{${n} \\cdot \\sqrt{${m}}}{\\sqrt{${m}} \\cdot \\sqrt{${m}}} = \\frac{${n}\\sqrt{${m}}}{${m}} = ${kor(k, m)}$, бо ${n} : ${m} = ${k}.`,
  };
}

// c/(√a − b) = √a + □, де c = a − b².
function spriazhenyi(r: Vypadok): TrenZavdannia {
  {
    const b = r.chyslo(1, 5);
    const a = r.krim(b * b + 1, b * b + 12, [4, 9, 16, 25, 36]);
    const c = a - b * b;
    const minus = r.shans(0.4); // c/(√a + b) = √a − b
    const druhyi = `\\sqrt{${a}} ${minus ? '-' : '+'} ${b}`;
    const chysel = c === 1 ? druhyi : `${c}(${druhyi})`;
    return {
      pytannia: `Звільнися від ірраціональності в знаменнику: $\\frac{${c}}{\\sqrt{${a}} ${minus ? '+' : '-'} ${b}} = \\sqrt{${a}} ${minus ? '-' : '+'} \\square$. Яке число у віконці?`,
      vidpovid: b,
      nevidome: VIKNO,
      pidkazka: `Помнож чисельник і знаменник на $\\sqrt{${a}} ${minus ? '-' : '+'} ${b}$: у знаменнику вийде різниця квадратів.`,
      rozviazok: `Знаменник: $(\\sqrt{${a}} ${minus ? '+' : '-'} ${b})(\\sqrt{${a}} ${minus ? '-' : '+'} ${b}) = ${a} - ${b * b} = ${c}$. Тоді $\\frac{${chysel}}{${c}} = ${druhyi}$.`,
    };
  }
}

// Скорочення: (m + c√m)/√m = √m + □.
function skorotyty(r: Vypadok): TrenZavdannia {
  const m = r.vybir(NEKVADRATY);
  const c = r.chyslo(1, 9);
  const minus = r.shans(0.4);
  return {
    pytannia: `Скороти дріб: $\\frac{${m} ${minus ? '-' : '+'} ${kor(c, m)}}{\\sqrt{${m}}} = \\sqrt{${m}} ${minus ? '-' : '+'} \\square$. Яке число у віконці?`,
    vidpovid: c,
    nevidome: VIKNO,
    pidkazka: `Запиши ${m} як $\\sqrt{${m}} \\cdot \\sqrt{${m}}$ і винеси $\\sqrt{${m}}$ за дужки в чисельнику.`,
    rozviazok: `$\\frac{\\sqrt{${m}}(\\sqrt{${m}} ${minus ? '-' : '+'} ${c})}{\\sqrt{${m}}} = \\sqrt{${m}} ${minus ? '-' : '+'} ${c}$.`,
  };
}

export default {
  rivni: ['винесення і внесення множника', 'подібні радикали і множення', 'звільнення від ірраціональності'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([vynesty, vynesty, vnesty, porivniaty])(r);
    if (riven === 2) return r.vybir([podibni, podibni, mnozhennia, mnozhennia, kvadratSumy])(r);
    return r.vybir([zvilnyty, spriazhenyi, skorotyty, podibni, kvadratSumy])(r);
  },
} satisfies Henerator;
