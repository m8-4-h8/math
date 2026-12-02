// Теорема Вієта: сума і добуток коренів зведеного рівняння x² + px + q = 0 (x₁ + x₂ = −p, x₁x₂ = q) і незведеного
// (−b/a, c/a); підбір коренів за оберненою теоремою; другий корінь і коефіцієнт за відомим коренем; складання
// рівняння за коренями; x₁² + x₂², 1/x₁ + 1/x₂; знаки коренів; пастка: при D < 0 коренів немає.
import { ch, rivnyiDrib, vidpovidDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tvd, tz } from '../alhebra.ts';
import { rivn } from '../kvadratni.ts';

// Формули з коренями пишемо текстом з x₁, x₂: у формулі «x_2 = …» перевірка прочитала б індекс як число.
const sumaT = (p: number) => (p < 0 ? `x₁ + x₂ = −(${ch(p)}) = ${ch(-p)}` : `x₁ + x₂ = ${ch(-p)}`);

// Зведене рівняння з цілими різними ненульовими коренями.
function zKoreniv(r: Vypadok, mezha = 9) {
  for (;;) {
    const [r1, r2] = r.rizni(2, -mezha, mezha);
    if (r1 === 0 || r2 === 0 || r1 + r2 === 0) continue;
    return { r1, r2, p: -(r1 + r2), q: r1 * r2 };
  }
}

// Сума або добуток коренів зведеного рівняння.
function sumaDobutok(r: Vypadok): TrenZavdannia {
  const { p, q } = zKoreniv(r);
  const suma = r.shans();
  const D = p * p - 4 * q;
  return {
    pytannia: `Не розв'язуючи рівняння $${rivn(1, p, q)}$, знайди ${suma ? 'суму' : 'добуток'} його коренів.`,
    vidpovid: ch(suma ? -p : q),
    pidkazka: suma ? 'Сума коренів — другий коефіцієнт з протилежним знаком.' : 'Добуток коренів — вільний член.',
    rozviazok: `Корені є, бо $D = ${D} > 0$. За теоремою Вієта ${suma ? sumaT(p) : `x₁ · x₂ = ${ch(q)}`}.`,
  };
}

// Підбір коренів за оберненою теоремою: два числа із сумою −p і добутком q.
function pidbir(r: Vypadok): TrenZavdannia {
  const { r1, r2, p, q } = zKoreniv(r, 8);
  const bilshyi = r.shans();
  const vidp = bilshyi ? Math.max(r1, r2) : Math.min(r1, r2);
  return {
    pytannia: `Підбери корені рівняння $${rivn(1, p, q)}$ за теоремою, оберненою до теореми Вієта. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
    vidpovid: ch(vidp),
    nevidome: '$x$',
    pidkazka: `Шукай два числа, сума яких ${ch(-p)}, а добуток ${ch(q)}. Почни з добутку: які пари множників його дають?`,
    rozviazok: `Числа ${ch(Math.min(r1, r2))} і ${ch(Math.max(r1, r2))}: ${tvd(Math.min(r1, r2))} + ${tvd(Math.max(r1, r2))} = ${ch(-p)} і ${tvd(Math.min(r1, r2))} · ${tvd(Math.max(r1, r2))} = ${ch(q)}. ${bilshyi ? 'Більший' : 'Менший'} — ${ch(vidp)}.`,
  };
}

// Відомий один корінь: знайти другий корінь (через добуток) або коефіцієнт p.
function druhyiKorin(r: Vypadok, shukatyP = false): TrenZavdannia {
  const { r1, r2, p, q } = zKoreniv(r);
  if (shukatyP) {
    return {
      pytannia: `Один з коренів рівняння $x^2 + px ${q < 0 ? '-' : '+'} ${Math.abs(q)} = 0$ дорівнює $${tz(r1)}$. Знайди $p$.`,
      vidpovid: ch(p),
      nevidome: '$p$',
      pidkazka: 'Спершу знайди другий корінь з добутку коренів, потім p з їх суми.',
      rozviazok: `x₁ · x₂ = ${ch(q)}, тож x₂ = ${ch(q)} : ${tvd(r1)} = ${ch(r2)}. Тоді p = −(x₁ + x₂) = −(${ch(r1)} + ${tvd(r2)}) = ${ch(p)}.`,
    };
  }
  return {
    pytannia: `Один з коренів рівняння $${rivn(1, p, q)}$ дорівнює $${tz(r1)}$. Знайди другий корінь.`,
    vidpovid: ch(r2),
    nevidome: '$x_2$',
    pidkazka: 'Добуток коренів дорівнює вільному члену: поділи його на відомий корінь.',
    rozviazok: `x₁ · x₂ = ${ch(q)}, тож x₂ = ${ch(q)} : ${tvd(r1)} = ${ch(r2)}. Перевірка сумою: ${ch(r1)} + ${tvd(r2)} = ${ch(-p)} ✓`,
  };
}

// Незведене рівняння ax² + bx + c = 0: сума −b/a, добуток c/a.
function nezvedene(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(2, 5);
    const b = r.krim(-12, 12, [0]);
    const c = r.krim(-12, 12, [0]);
    if (b * b - 4 * a * c <= 0) continue;
    const suma = r.shans();
    const [n, d] = suma ? [-b, a] : [c, a];
    return {
      pytannia: `Не розв'язуючи рівняння $${rivn(a, b, c)}$, знайди ${suma ? 'суму' : 'добуток'} його коренів.`,
      vidpovid: vidpovidDrib(n, d),
      perevirka: rivnyiDrib(n, d),
      pidkazka: suma ? 'Для незведеного рівняння сума коренів дорівнює −b/a.' : 'Для незведеного рівняння добуток коренів дорівнює c/a.',
      rozviazok: `Корені є, бо $D = ${b * b - 4 * a * c} > 0$. ${suma ? `Сума: $-\\frac{b}{a} = -\\frac{${tz(b)}}{${a}}$` : `Добуток: $\\frac{c}{a} = \\frac{${tz(c)}}{${a}}$`} = ${vidpovidDrib(n, d)[0]}.`,
    };
  }
}

// Скласти зведене рівняння x² + px + q = 0 за коренями.
function sklasty(r: Vypadok): TrenZavdannia {
  const { r1, r2, p, q } = zKoreniv(r);
  const shukatyP = r.shans();
  return {
    pytannia: `Корені зведеного рівняння $x^2 + px + q = 0$ дорівнюють $${tz(r1)}$ і $${tz(r2)}$. Знайди $${shukatyP ? 'p' : 'q'}$.`,
    vidpovid: ch(shukatyP ? p : q),
    nevidome: `$${shukatyP ? 'p' : 'q'}$`,
    pidkazka: shukatyP ? 'p — сума коренів з протилежним знаком.' : 'q — добуток коренів.',
    rozviazok: shukatyP ? `p = −(x₁ + x₂) = −(${ch(r1)} + ${tvd(r2)}) = ${ch(p)}. Рівняння: $${rivn(1, p, q)}$.` : `q = x₁ · x₂ = ${ch(r1)} · ${tvd(r2)} = ${ch(q)}. Рівняння: $${rivn(1, p, q)}$.`,
  };
}

// Вирази від коренів: x₁² + x₂² = S² − 2P, 1/x₁ + 1/x₂ = S/P, x₁²x₂ + x₁x₂² = PS.
function vyraz(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.krim(-9, 9, [0]);
    const q = r.krim(-12, 12, [0]);
    if (p * p - 4 * q <= 0) continue;
    const S = -p;
    const P = q;
    const vyd = r.vybir(['kvadraty', 'kvadraty', 'obernena', 'dobutok']);
    const pochatok = `Корені є, бо $D = ${p * p - 4 * q} > 0$. За теоремою Вієта x₁ + x₂ = ${ch(S)}, x₁ · x₂ = ${ch(P)}.`;
    if (vyd === 'kvadraty') {
      const v = S * S - 2 * P;
      return {
        pytannia: `$x_1$ і $x_2$ — корені рівняння $${rivn(1, p, q)}$. Не розв'язуючи рівняння, знайди $x_1^2 + x_2^2$.`,
        vidpovid: ch(v),
        pidkazka: 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂.',
        rozviazok: `${pochatok} Оскільки x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂, маємо $${S < 0 ? `(${S})` : S}^2 - 2 \\cdot ${P < 0 ? `(${P})` : P} = ${tz(v)}$.`,
      };
    }
    if (vyd === 'obernena') {
      return {
        pytannia: `$x_1$ і $x_2$ — корені рівняння $${rivn(1, p, q)}$. Не розв'язуючи рівняння, знайди $\\frac{1}{x_1} + \\frac{1}{x_2}$.`,
        vidpovid: vidpovidDrib(S, P),
        perevirka: rivnyiDrib(S, P),
        pidkazka: 'Зведи дроби до спільного знаменника: вийде (x₁ + x₂) / (x₁x₂).',
        rozviazok: `${pochatok} Спільний знаменник: 1/x₁ + 1/x₂ = (x₁ + x₂) : (x₁ · x₂), тобто ${ch(S)} : ${tvd(P)} = ${vidpovidDrib(S, P)[0]}.`,
      };
    }
    return {
      pytannia: `$x_1$ і $x_2$ — корені рівняння $${rivn(1, p, q)}$. Не розв'язуючи рівняння, знайди $x_1^2 x_2 + x_1 x_2^2$.`,
      vidpovid: ch(S * P),
      pidkazka: 'Винеси x₁x₂ за дужки.',
      rozviazok: `${pochatok} Винесемо x₁x₂ за дужки: x₁x₂ · (x₁ + x₂), тобто ${ch(P)} · ${tvd(S)} = ${ch(S * P)}.`,
    };
  }
}

const ZNAKY = ['обидва додатні', 'обидва від’ємні', 'різних знаків'];

// Знаки коренів без розв'язування: q < 0 — різних знаків; q > 0 — однакових, знак суми −p.
function znaky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.krim(-12, 12, [0]);
    const q = r.krim(-20, 20, [0]);
    if (p * p - 4 * q <= 0) continue;
    const vidp = q < 0 ? ZNAKY[2] : -p > 0 ? ZNAKY[0] : ZNAKY[1];
    return {
      pytannia: `Не розв'язуючи рівняння $${rivn(1, p, q)}$, визнач знаки його коренів.`,
      vidpovid: vidp,
      varianty: ZNAKY,
      pidkazka: 'Добуток коренів показує, чи однакові знаки, а сума — які саме.',
      rozviazok: `Корені є, бо $D = ${p * p - 4 * q} > 0$. Добуток x₁ · x₂ = ${ch(q)} ${q < 0 ? "від'ємний — корені різних знаків." : `додатний — знаки однакові; сума x₁ + x₂ = ${ch(-p)} ${-p > 0 ? 'додатна — обидва додатні.' : "від'ємна — обидва від'ємні."}`}`,
    };
  }
}

// Пастка: теорема Вієта працює лише тоді, коли корені є (D ≥ 0).
function pastkaD(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.krim(-8, 8, [0]);
    const q = r.krim(-15, 15, [0]);
    const D = p * p - 4 * q;
    const nemaie = r.shans(0.55);
    if (nemaie ? D >= 0 : D <= 0) continue;
    return {
      pytannia: `Чому дорівнює сума коренів рівняння $${rivn(1, p, q)}$?`,
      vidpovid: nemaie ? 'коренів немає' : ch(-p),
      varianty: [ch(-p), ch(p), 'коренів немає'],
      pidkazka: 'Спершу перевір дискримінант: чи є в рівняння корені?',
      rozviazok: nemaie
        ? `$D = ${tz(D)} < 0$ — коренів немає, тож і суми коренів немає. Теорему Вієта застосовують, лише коли корені є.`
        : `$D = ${D} > 0$ — корені є. За теоремою Вієта ${sumaT(p)}.`,
    };
  }
}

export default {
  rivni: ['сума і добуток коренів, підбір', 'відомий корінь, незведене рівняння, складання рівняння', 'вирази від коренів, знаки коренів'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([sumaDobutok, sumaDobutok, pidbir, pidbir])(r);
    if (riven === 2) return r.vybir([(v: Vypadok) => druhyiKorin(v), nezvedene, sklasty, pastkaD])(r);
    return r.vybir([vyraz, vyraz, znaky, (v: Vypadok) => druhyiKorin(v, true), pastkaD])(r);
  },
} satisfies Henerator;
