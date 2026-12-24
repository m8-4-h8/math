// Степеневі функції з дробовим показником (Істер, алгебра 10, § 6): значення, область визначення, показник за точкою,
// де ріст прискорюється, графік серед трьох кривих; порівняння степенів, найбільше й найменше значення на відрізку,
// область визначення (ax + b)^p, хто вище, «корінь чи степінь»; закон Кеплера, маса і поверхня, рівняння, y = kx^p.
import { ch, des, mnozh, nsd, raziv, skilky, skorotyty, tdes, tdrib, uv, vidpovidDrib, zVelykoi, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz } from '../alhebra.ts';
import { kor, KORENEM, OSNOVY, pok, pokT } from '../korin-n.ts';
import { hrafikKuskiv } from '../kusky.ts';
import { kuskyStepenia, vlastyvostiStepenia, znachStepenia, type Pokaznyk } from '../stepenevi.ts';

/** Показник для завдання: звичайним чи десятковим дробом. `s` — запис у формулі разом із «^{}», `t` — текстом, `v` — число. */
interface Zapys {
  p: Pokaznyk;
  s: string;
  t: string;
  v: number;
}
const drib = (m: number, n = 1): Zapys => ({ p: skorotyty(m, n), s: pok(m, n), t: pokT(m, n), v: m / n });
const desiat = (d: number): Zapys => ({ p: skorotyty(d, 10), s: `^{${tdes(d, 1)}}`, t: des(d, 1), v: d / 10 });
const formula = (z: Zapys) => `$y = x${z.s}$`;
const slovo = (z: Zapys) => (z.v > 0 ? 'додатний' : "від'ємний");

const POVILNI = [drib(1, 2), drib(1, 3), drib(2, 3), drib(1, 4), drib(3, 4), drib(2, 5)];
const SHVYDKI = [drib(3, 2), drib(5, 2), drib(4, 3), drib(5, 3), drib(5, 4)];
const VIDIEMNI = [drib(-1, 2), drib(-3, 2), drib(-1, 3), drib(-2, 3), drib(-3, 4)];
/** Випадковий показник: дріб або десятковий; третина — від'ємні. */
const pokaznyk = (r: Vypadok): Zapys =>
  r.shans(0.55) ? r.vybir(r.shans(0.35) ? VIDIEMNI : [...POVILNI, ...SHVYDKI]) : desiat(r.vybir([2, 3, 4, 6, 7, 8, 9, 12, 13, 15, 25, -2, -3, -5, -7, -12, -15]));

/** 1/v: звичайним дробом і, якщо він скінченний, десятковим. */
const obernene = (v: number) => {
  const z = [1, 2, 3, 4, 5, 6].find((k) => 10 ** k % v === 0);
  return v === 1 ? ['1'] : [`1/${v}`, ...(z ? [des(10 ** z / v, z)] : [])];
};
/** Основа bⁿ і нескоротний показник m/n зі знаком; b^|m| не більше за `maks`. */
function osnovaIPokaznyk(r: Vypadok, chyselnyky: number[], maks: number) {
  for (;;) {
    const n = r.vybir([2, 2, 3, 3, 4, 5]);
    const m = r.vybir(chyselnyky);
    const b = r.vybir(OSNOVY[n].filter((x) => x <= 10));
    if (nsd(m, n) !== 1 || b ** Math.abs(m) > maks || b ** n > 1000) continue;
    return { n, m, b, a: b ** n, v: b ** Math.abs(m) };
  }
}

// ——— Рівень 1 ———

function znachennia(r: Vypadok): TrenZavdannia {
  if (r.shans(0.12)) {
    const p = r.vybir([...POVILNI, ...SHVYDKI, ...VIDIEMNI]);
    const x = p.v > 0 && r.shans() ? 0 : 1;
    return {
      pytannia: `$f(x) = x${p.s}$. Знайди $f(${x})$.`,
      vidpovid: x,
      nevidome: `$f(${x})$`,
      pidkazka: 'Знаменник показника — корінь, чисельник — степінь. Що станеться з цим числом?',
      rozviazok: x === 0 ? 'Корінь з нуля — нуль, і степінь нуля — теж нуль.' : 'Одиниця в будь-якому степені дорівнює $1$, тому точка $(1; 1)$ є на всіх цих графіках.',
    };
  }
  const { n, m, b, a, v } = osnovaIPokaznyk(r, [1, 2, 3, 3, 4, 5, -1, -1, -2, -3], 250);
  const p = Math.abs(m);
  const kroky = `$${kor(n, a)} = ${b}$${p > 1 ? `, $${b}^{${p}} = ${v}$` : ''}`;
  return {
    pytannia: `$f(x) = x${pok(m, n)}$. Знайди $f(${a})$.${m < 0 ? ' Відповідь запиши звичайним або десятковим дробом.' : ''}`,
    vidpovid: m > 0 ? ch(v) : obernene(v),
    ...(m < 0 ? { pokaz: `$\\frac{1}{${v}}$` } : {}),
    nevidome: `$f(${a})$`,
    pidkazka: `${m < 0 ? 'Мінус у показнику — це «одиниця поділити на». ' : ''}Знаменник показника — ${n}: спершу ${KORENEM[n]} з ${ch(a)}.${p > 1 ? ` Чисельник — ${p}: потім степінь.` : ''}`,
    rozviazok: `${kroky}. ${m > 0 ? `Отже, $${a}${pok(m, n)} = ${v}$` : `Тож $${a}${pok(m, n)} = \\frac{1}{${v}}$`}.`,
  };
}

const MNOZHYNY = ['(−∞; +∞)', '[0; +∞)', '(0; +∞)', '(−∞; 0) ∪ (0; +∞)'];
function oblast(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['drib', 'drib', 'drib', 'korin', 'tsilyi'] as const);
  let y: string, vidpovid: string, chomu: string;
  if (vyd === 'drib') {
    const p = pokaznyk(r);
    [y, vidpovid] = [`x${p.s}`, vlastyvostiStepenia(p.p).oblast];
    chomu = `Показник дробовий: від'ємні $x$ не підходять. ${p.v > 0 ? 'Він додатний, тож нуль підходить' : "Він від'ємний, тож нуль теж не підходить: вийшло б ділення на нуль"}.`;
  } else if (vyd === 'korin') {
    const n = r.vybir([3, 5, 7, 3, 4, 6]);
    [y, vidpovid] = [kor(n, 'x'), n % 2 ? MNOZHYNY[0] : MNOZHYNY[1]];
    chomu = n % 2 ? "Це знак кореня непарного степеня, а не дробовий показник: такий корінь добувається з будь-якого числа, навіть від'ємного." : "Корінь парного степеня добувається лише з невід'ємних чисел.";
  } else {
    const m = r.vybir([-1, -2, -3, -4, 3, 5]);
    [y, vidpovid] = [`x^{${m}}`, m > 0 ? MNOZHYNY[0] : MNOZHYNY[3]];
    chomu = m > 0 ? 'Показник цілий і додатний: до такого степеня можна піднести будь-яке число.' : "Показник цілий: від'ємні $x$ підходять. Він від'ємний, тож не підходить лише нуль.";
  }
  return {
    pytannia: `Знайди область визначення функції $y = ${y}$.`,
    vidpovid,
    varianty: MNOZHYNY,
    pidkazka: "Дай відповідь на два запитання. Чи можна підставити від'ємне число? А нуль?",
    rozviazok: chomu,
  };
}

function pokaznykZaTochkoiu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { n, m, b, a, v } = osnovaIPokaznyk(r, [1, 2, 3, 4, 5, -1, -2, -3], 250);
    if (b > 5 && Math.abs(m) > 2) continue;
    const y = m > 0 ? `${v}` : `\\frac{1}{${v}}`;
    const p = Math.abs(m);
    const [zn, c] = [[2, 4, 5].includes(n), (m * 100) / n];
    return {
      pytannia: `Графік функції $y = x^p$ проходить через точку $${m > 0 ? `(${a}; ${v})` : `\\left(${a}; ${y}\\right)`}$. Знайди $p$. Відповідь запиши звичайним або десятковим дробом.`,
      vidpovid: [...vidpovidDrib(m, n), ...(zn ? [des(c, 2)] : [])],
      pokaz: `$${tdrib(m, n)}$`,
      nevidome: '$p$',
      pidkazka: `Запиши ${ch(a)} і ${ch(v)} як степені числа ${b}.${m < 0 ? " Дріб з чисельником 1 означає, що показник від'ємний." : ''}`,
      rozviazok: `$${a} = ${b}^{${n}}$${p > 1 ? `, $${v} = ${b}^{${p}}$` : ''}. ${zVelykoi(KORENEM[n])} з ${ch(a)} — це ${b}${p > 1 ? `, а далі степінь ${p}` : ''}${m < 0 ? ', і ще мінус, бо вийшов дріб' : ''}: $p = ${tdrib(m, n)}$. Перевірка: $${a}${pok(m, n)} = ${y}$ ✓`,
    };
  }
}

const ZMINA = ['зростає, і ріст сповільнюється', 'зростає, і ріст прискорюється', 'спадає'];
function yakZminiuietsia(r: Vypadok): TrenZavdannia {
  const p = pokaznyk(r);
  return {
    pytannia: `Як поводиться функція ${formula(p)} при $x > 0$?`,
    vidpovid: p.v < 0 ? ZMINA[2] : ZMINA[p.v < 1 ? 0 : 1],
    varianty: ZMINA,
    pidkazka: 'Спершу подивися на знак показника, а тоді порівняй показник з одиницею.',
    rozviazok:
      p.v < 0
        ? "Показник від'ємний: що більший $x$, то більший знаменник і менший дріб. Функція спадає."
        : `Показник додатний, тож функція зростає. Він ${p.v < 1 ? 'менший' : 'більший'} від $1$, тому ріст ${p.v < 1 ? 'сповільнюється, як у $y = \\sqrt{x}$' : 'прискорюється, як у $y = x^{2}$'}.`,
  };
}

/** Три криві на одній сітці з буквами: одна спадає, а дві зростають або ще одна пара з різними показниками. */
function yakaKryva(r: Vypadok): TrenZavdannia {
  const tryi = r.peremishaty(r.vybir([
    [drib(1, 2), drib(3, 2), drib(-1, 2)],
    [drib(1, 3), drib(2, 3), drib(3, 2)],
    [drib(1, 3), drib(5, 2), drib(-1, 2)],
    [drib(1, 2), drib(5, 2), drib(4, 3)],
    [drib(1, 4), drib(3, 4), drib(5, 3)],
    [drib(2, 3), drib(3, 2), drib(-3, 2)],
  ]));
  const LITERY = ['А', 'Б', 'В'];
  const i = r.chyslo(0, 2);
  const p = tryi[i];
  const vyshche = (x: number) => [...tryi].sort((a, b) => znachStepenia(x, b.p) - znachStepenia(x, a.p)).indexOf(p);
  const MISTSE = ['найвище', 'посередині', 'найнижче'];
  return {
    malunok: hrafikKuskiv(
      { xMin: 0, xMax: 9, yMin: 0, yMax: 9 },
      {
        kusky: tryi.flatMap((q, k) => kuskyStepenia(q.p, (k + 1) as 1 | 2 | 3).map((kusok) => ({ ...kusok, bezKintsiv: true }))),
        // Буква стоїть на своїй кривій праворуч: там криві далеко одна від одної.
        tochky: tryi.map((q, k) => {
          const x = q.v > 1 ? 4 ** (1 / q.v) : 4;
          return { x, y: znachStepenia(x, q.p), pidpys: LITERY[k], livoruch: q.v > 0, kolir: (k + 1) as 1 | 2 | 3 };
        }),
        odX: 0.5,
        odY: 0.5,
        opys: 'Три криві А, Б і В у першій чверті, які проходять через точку (1; 1)',
      },
    ),
    pytannia: `На малюнку — графіки функцій ${[...tryi].sort((a, b) => a.v - b.v).map(formula).join(', ')}. Яка крива — графік функції ${formula(p)}?`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka: p.v < 0 ? 'Знак показника підкаже, зростає крива чи спадає.' : 'Правіше від точки (1; 1) вище та крива, у якої показник більший.',
    rozviazok: p.v < 0 ? `Показник від'ємний, тож крива спадає. Така на малюнку одна: ${LITERY[i]}.` : `Правіше від $x = 1$ вище та крива, у якої показник більший. У цієї функції показник ${['найбільший', 'середній', 'найменший'][vyshche(4)]}, тож її крива там ${MISTSE[vyshche(4)]}: це ${LITERY[i]}.`,
  };
}

// ——— Рівень 2 ———

const PARY_POKAZNYKIV: [Zapys, Zapys][] = [
  [drib(1, 2), drib(2, 3)],
  [drib(1, 3), drib(1, 2)],
  [drib(2, 3), drib(3, 4)],
  [drib(1, 4), drib(1, 3)],
  [drib(4, 3), drib(3, 2)],
  [drib(2, 5), drib(1, 2)],
  [desiat(6), desiat(7)],
  [desiat(3), desiat(5)],
  [desiat(12), desiat(15)],
  [desiat(-5), desiat(-3)],
  [desiat(-4), desiat(2)],
  [drib(-2, 3), drib(-1, 2)],
];
/** Дріб чи десятковий без «^{}» — щоб порівняти самі показники. */
const pokaznykTeX = (z: Zapys) => z.s.replace(/^\^\{(.*)\}$/, '$1').replace('\\tfrac', '\\frac');

function porivniannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['pokaznyk', 'pokaznyk', 'pokaznyk', 'osnova', 'osnova', 'odynytsia', 'rivni'] as const);
    if (vyd === 'rivni') {
      if (r.shans(0.4)) continue;
      const b = r.vybir([2, 3, 4, 5]);
      const [n, k] = r.vybir([[2, 3], [3, 2], [2, 4], [3, 4], [4, 2]] as const);
      const c = r.shans(0.5) ? b : b + r.vybir([-1, 1]);
      if (c < 2 || b ** n > 700 || c ** k > 700) continue;
      const z = b > c ? '>' : b < c ? '<' : '=';
      const [ta, tb] = [`${b ** n}${pok(1, n)}`, `${c ** k}${pok(1, k)}`];
      return {
        pytannia: 'Порівняй.',
        vyraz: `$${ta}$ □ $${tb}$`,
        vidpovid: z,
        varianty: ['>', '<', '='],
        pidkazka: 'Тут різні й основи, і показники. Зате обидва степені легко обчислити: це корені.',
        rozviazok: `$${kor(n, b ** n)} = ${b}$, $${kor(k, c ** k)} = ${c}$. Отже, $${ta} ${z} ${tb}$.`,
      };
    }
    if (vyd === 'osnova') {
      const t = r.krim(2, 60, [10]);
      const [p, q] = r.peremishaty(r.vybir(PARY_POKAZNYKIV));
      const osn = tdes(t, 1);
      const z = p.v > q.v === t > 10 ? '>' : '<';
      return {
        pytannia: 'Порівняй, не обчислюючи.',
        vyraz: `$${osn}${p.s}$ □ $${osn}${q.s}$`,
        vidpovid: z,
        varianty: ['>', '<', '='],
        pidkazka: 'Основа однакова. Вона більша від 1 чи менша? Що тоді робить більший показник?',
        rozviazok: `Основа однакова і ${t > 10 ? 'більша від $1$: більший показник дає більше число' : 'менша від $1$: більший показник дає менше число'}. $${pokaznykTeX(p)} ${p.v > q.v ? '>' : '<'} ${pokaznykTeX(q)}$, тож $${osn}${p.s} ${z} ${osn}${q.s}$.`,
      };
    }
    const p = pokaznyk(r);
    const a = r.krim(1, 45, [10]);
    const b = vyd === 'odynytsia' ? 10 : r.krim(Math.max(1, a - 9), a + 9, [a, 10]);
    const pershe = vyd !== 'odynytsia' || r.shans(0.7);
    const [u, w] = pershe ? [a, b] : [b, a];
    const st = (x: number) => (x === 10 ? '1' : `${tdes(x, 1)}${p.s}`);
    const z = u > w === p.v > 0 ? '>' : '<';
    return {
      pytannia: 'Порівняй, не обчислюючи.',
      vyraz: `$${st(u)}$ □ $${st(w)}$`,
      vidpovid: z,
      varianty: ['>', '<', '='],
      pidkazka: vyd === 'odynytsia' ? 'Одиниця — це 1 у такому самому степені. Тож порівнюємо два значення однієї функції.' : 'Показники однакові, тож це два значення однієї функції. Вона зростає чи спадає?',
      rozviazok: `${vyd === 'odynytsia' ? `$1 = 1${p.s}$, тож показники однакові. ` : ''}Показник ${slovo(p)}, тому функція ${formula(p)} ${p.v > 0 ? 'зростає' : 'спадає'}. $${tdes(u, 1)} ${u > w ? '>' : '<'} ${tdes(w, 1)}$, отже, $${st(u)} ${z} ${st(w)}$.`,
    };
  }
}

function naVidrizku(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 2, 3, 3, 4]);
    const m = r.vybir([1, 1, 2, 3, -1, -1, -2, -3]);
    if (nsd(m, n) !== 1) continue;
    const [u, w] = r.rizni(2, m > 0 ? 0 : 1, 10).sort((a, b) => a - b);
    const naibilshe = r.shans();
    const nazva = naibilshe ? 'найбільше' : 'найменше';
    const b = naibilshe === m > 0 ? w : u;
    const [p, v] = [Math.abs(m), b ** Math.abs(m)];
    if (w ** n > 1000 || v > (m > 0 ? 1000 : 130)) continue;
    const znach = m > 0 ? `${v}` : v === 1 ? '1' : `\\frac{1}{${v}}`;
    const korin = `$${b ** n}${pok(m, n)} = ${znach}$`;
    return {
      pytannia: `Знайди ${nazva} значення функції $y = x${pok(m, n)}$ на відрізку $[${u ** n}; ${w ** n}]$.`,
      vidpovid: m > 0 ? ch(v) : obernene(v),
      pokaz: `$${znach}$`,
      nevidome: '$y$',
      pidkazka: 'Знак показника підкаже, зростає функція чи спадає. На якому кінці шукане значення?',
      rozviazok: `Показник ${m > 0 ? 'додатний, тож функція зростає' : "від'ємний, тож функція спадає"}. Шукане значення — на ${b === u ? 'лівому' : 'правому'} кінці, при $x = ${b ** n}$. ${b > 1 ? `$${kor(n, b ** n)} = ${b}$${p > 1 ? `, $${b}^{${p}} = ${v}$` : ''}, тож ` : ''}${korin}.`,
    };
  }
}

function oblastDvochlena(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.vybir([1, 1, 2, 2, 3, 4, -1, -1, -2, -3]);
    const b = a > 0 ? r.krim(-20, 20, [0]) : r.chyslo(2, 24);
    const x0 = -b / a;
    if (Math.abs(x0) > 11 || nsd(a, b) === Math.abs(a) ? Math.abs(x0) > 11 : r.shans(0.4)) continue;
    const minus = r.shans(0.55);
    const p = r.vybir(minus ? VIDIEMNI : [...POVILNI, ...SHVYDKI]);
    const tsila = Number.isInteger(x0);
    const vidpovid = a > 0 ? (tsila ? x0 + (minus ? 1 : 0) : Math.ceil(x0)) : tsila ? x0 - (minus ? 1 : 0) : Math.floor(x0);
    const osn = a > 0 ? `${a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : `${b} - ${a === -1 ? '' : -a}x`;
    const znak = minus ? '>' : '\\ge';
    const mezha = tsila ? tz(x0) : tdrib(...skorotyty(-b, a));
    const nazva = a > 0 ? 'найменше' : 'найбільше';
    return {
      pytannia: `Знайди ${nazva} ціле число з області визначення функції $y = (${osn})${p.s}$.`,
      vidpovid: ch(vidpovid),
      nevidome: '$x$',
      pidkazka: `Показник дробовий, тож основа не може бути від'ємною. ${minus ? "А чи може вона бути нулем, якщо показник від'ємний?" : 'А нулем вона може бути?'}`,
      rozviazok: `Показник ${minus ? "від'ємний, тож основа має бути додатною" : "додатний, тож основа має бути невід'ємною"}: $${osn} ${znak} 0$, $x ${a > 0 ? znak : minus ? '<' : '\\le'} ${mezha}$. ${zVelykoi(nazva)} ціле число — ${ch(vidpovid)}${tsila && minus ? `, бо саме число ${ch(x0)} не підходить` : ''}.`,
    };
  }
}

function khtoVyshche(r: Vypadok): TrenZavdannia {
  for (;;) {
    const spysok = [drib(1, 3), drib(1, 2), drib(2, 3), drib(1), drib(3, 2), drib(2), drib(5, 2), drib(-1, 2), drib(-3, 2)];
    const [p, q] = r.peremishaty(spysok).slice(0, 2);
    // Хоч один показник має бути дробовим: цілі — у попередній темі.
    if (p.p[1] === 1 && q.p[1] === 1) continue;
    const t = r.shans(0.12) ? 10 : r.krim(2, 60, [10]);
    const vidpovid = t === 10 ? 'на одній висоті' : formula(p.v > q.v === t > 10 ? p : q);
    return {
      pytannia: `Графік якої функції при $x = ${tdes(t, 1)}$ лежить вище?`,
      vidpovid,
      varianty: [formula(p), formula(q), 'на одній висоті'],
      pidkazka: `Число ${des(t, 1)} порівняй з одиницею. Що там робить більший показник: піднімає графік чи опускає?`,
      rozviazok:
        t === 10
          ? 'Одиниця в будь-якому степені дорівнює $1$: графіки мають спільну точку $(1; 1)$. Відповідь: на одній висоті.'
          : `Число $${tdes(t, 1)}$ ${t > 10 ? 'більше від $1$, тож вище графік з більшим показником' : 'менше від $1$, тож вище графік з меншим показником'}: ${vidpovid}.`,
    };
  }
}

/** Скільки виразів мають зміст при від'ємному x: корінь непарного степеня — так, дробовий показник — ні. */
function koriniChyStepin(r: Vypadok): TrenZavdannia {
  const [x, n] = r.vybir([[-8, 3], [-27, 3], [-64, 3], [-32, 5], [-1, 3], [-1, 5], [-125, 3]] as const);
  const inshi: [string, boolean, string][] = [
    ['x^{2}', true, 'цілий показник'],
    ['x^{-2}', true, 'цілий показник'],
    ['x^{-1}', true, 'цілий показник'],
    [kor(4, 'x'), false, 'корінь парного степеня'],
    [kor(2, 'x'), false, 'корінь парного степеня'],
    [`x${pok(2, n)}`, false, 'дробовий показник'],
    [`x${pok(-1, 2)}`, false, 'дробовий показник'],
    [kor(7, 'x'), true, 'корінь непарного степеня'],
  ];
  const vyrazy = r.peremishaty([[kor(n, 'x'), true, 'корінь непарного степеня'], [`x${pok(1, n)}`, false, 'дробовий показник'], ...r.peremishaty(inshi).slice(0, 2)] as [string, boolean, string][]);
  const [maiut, ni] = [vyrazy.filter((v) => v[1]), vyrazy.filter((v) => !v[1])];
  const perelik = (s: typeof vyrazy) => s.map(([v, , c]) => `$${v}$ (${c})`).join(', ');
  return {
    pytannia: `Скільки з цих чотирьох виразів мають зміст при $x = ${x}$: ${vyrazy.map(([v]) => `$${v}$`).join(', ')}?`,
    vidpovid: maiut.length,
    pidkazka: `Число ${ch(x)} від'ємне. Його приймають корені непарного степеня і цілі показники. А дробовий показник?`,
    rozviazok: `${maiut.length > 1 ? 'Мають' : 'Має'} зміст: ${perelik(maiut)}. Не ${ni.length > 1 ? 'мають' : 'має'}: ${perelik(ni)}. Відповідь: ${maiut.length}.`,
  };
}

// ——— Рівень 3 ———

function kepler(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 10);
  const [x, t] = [k * k, k ** 3];
  const [Tilo, tila] = k > 5 && r.shans() ? ['Карликова планета', 'карликовій планеті'] : ['Комета', 'кометі'];
  const zakon = 'За законом Кеплера небесне тіло, яке в $x$ разів далі від Сонця, ніж Земля, облітає його за $x^{\\tfrac{3}{2}}$ земних років.';
  if (r.shans())
    return {
      pytannia: `${Tilo} в середньому ${uv(x)} ${x} ${raziv(x)} далі від Сонця, ніж Земля. ${zakon} Скільки земних років триває рік на цій ${tila}?`,
      vidpovid: ch(t),
      odynytsi: mnozh(t, 'рік', 'роки', 'років'),
      pidkazka: `Обчисли ${x} у степені 3/2: спершу квадратний корінь, потім куб.`,
      rozviazok: `$\\sqrt{${x}} = ${k}$, $${k}^{3} = ${t}$. Отже, $${x}${pok(3, 2)} = ${t}$.`,
    };
  return {
    pytannia: `${Tilo} облітає Сонце за ${skilky(t, 'земний рік', 'земні роки', 'земних років')}. ${zakon} У скільки разів вона далі від Сонця, ніж Земля?`,
    vidpovid: x,
    odynytsi: raziv(x),
    pidkazka: `Треба знайти x, для якого x у степені 3/2 дорівнює ${ch(t)}. Піднеси обидві частини до степеня 2/3.`,
    rozviazok: `$x${pok(3, 2)} = ${t}$, тож $x = ${t}${pok(2, 3)}$. $\\sqrt[3]{${t}} = ${k}$, $${k}^{2} = ${x}$. Перевірка: $${x}${pok(3, 2)} = ${t}$ ✓`,
  };
}

function kub(r: Vypadok): TrenZavdannia {
  const k = r.krim(2, 10, [6]);
  const [s, v] = [6 * k * k, k ** 3];
  const zakon = "Об'єм куба виражається через площу його поверхні $S$ так: $V = \\left(\\frac{S}{6}\\right)^{\\tfrac{3}{2}}$.";
  if (r.shans(0.6))
    return {
      pytannia: `${zakon} Площа поверхні куба дорівнює ${s} см². Знайди його об'єм.`,
      vidpovid: ch(v),
      odynytsi: 'см³',
      pidkazka: `Спершу поділи ${s} на 6: це площа однієї грані. Далі — квадратний корінь і куб.`,
      rozviazok: `$${s} : 6 = ${k * k}$, $\\sqrt{${k * k}} = ${k}$, $${k}^{3} = ${v}$. Отже, об'єм — ${ch(v)} см³.`,
    };
  return {
    pytannia: `${zakon} Об'єм куба дорівнює ${ch(v)} см³. Знайди площу його поверхні.`,
    vidpovid: s,
    odynytsi: 'см²',
    pidkazka: "Піднеси обидві частини до степеня 2/3: ліворуч буде площа однієї грані. А граней шість.",
    rozviazok: `$${v}${pok(2, 3)} = ${k * k}$ — це площа однієї грані, бо $\\sqrt[3]{${v}} = ${k}$ і $${k}^{2} = ${k * k}$. Площа поверхні: $6 \\cdot ${k * k} = ${s}$ см².`,
  };
}

function masaIPoverkhnia(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 10);
  const [s, m] = [k * k, k ** 3];
  const [shcho, persha, poverkhnia] = r.vybir([
    ['Дві суцільні кулі зроблено з одного металу', 'Перша', 'фарби піде на її поверхню'],
    ['Дві риби одного виду мають однакову форму', 'Перша', 'площа її луски'],
    ['Дві воскові фігури мають однакову форму', 'Перша', 'фарби піде на її поверхню'],
  ] as const);
  const luska = poverkhnia.startsWith('площа');
  if (r.shans(0.6))
    return {
      pytannia: `${shcho}. ${persha} ${uv(m)} ${ch(m)} ${raziv(m)} важча. Площа поверхні змінюється, як $x^{\\tfrac{2}{3}}$, де $x$ — маса. У скільки разів більш${luska ? 'а' : 'е'} ${poverkhnia}?`,
      vidpovid: s,
      odynytsi: raziv(s),
      pidkazka: `Обчисли ${ch(m)} у степені 2/3: спершу кубічний корінь, потім квадрат.`,
      rozviazok: `$\\sqrt[3]{${m}} = ${k}$, $${k}^{2} = ${s}$. Отже, $${m}${pok(2, 3)} = ${s}$: ${uv(s)} ${s} ${raziv(s)}.`,
    };
  return {
    pytannia: `${shcho}. Площа поверхні першої ${uv(s)} ${s} ${raziv(s)} більша. Маса змінюється, як $x^{\\tfrac{3}{2}}$, де $x$ — площа поверхні. У скільки разів перша важча?`,
    vidpovid: ch(m),
    odynytsi: raziv(m),
    pidkazka: `Обчисли ${s} у степені 3/2: спершу квадратний корінь, потім куб.`,
    rozviazok: `$\\sqrt{${s}} = ${k}$, $${k}^{3} = ${m}$. Отже, $${s}${pok(3, 2)} = ${m}$: ${uv(m)} ${ch(m)} ${raziv(m)}.`,
  };
}

function rivnianniaZsuv(r: Vypadok): TrenZavdannia {
  const { n, m, b, a, v } = osnovaIPokaznyk(r, [1, 2, 3, 3, -1, -2], 130);
  const c = r.krim(-20, 20, [0]);
  const duzhka = `x ${c > 0 ? '-' : '+'} ${Math.abs(c)}`;
  const p = Math.abs(m);
  const prava = m > 0 ? `${v}` : `\\frac{1}{${v}}`;
  return {
    pytannia: "Розв'яжи рівняння.",
    vyraz: `$(${duzhka})${pok(m, n)} = ${prava}$`,
    vidpovid: ch(a + c),
    nevidome: '$x$',
    pidkazka: `${m < 0 ? "Переверни обидві частини, щоб позбутися мінуса. " : ''}Щоб зник показник ${pokT(p, n)}, піднеси обидві частини до степеня ${pokT(n, p)}.`,
    rozviazok: `${m < 0 ? `Перевертаємо обидві частини: $(${duzhka})${pok(p, n)} = ${v}$. ` : ''}Підносимо до степеня $${pok(n, p).replace(/^\^\{(.*)\}$/, '$1').replace('\\tfrac', '\\frac')}$: $${duzhka} = ${a}$, тож $x = ${tz(a + c)}$. Перевірка: $${a}${pok(m, n)} = ${prava}$ ✓`,
  };
}

function tsiliVOblasti(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(-8, 6);
  const b = a + r.chyslo(3, 12);
  const [p, q] = [r.shans(0.5), r.shans(0.5)].map((minus) => r.vybir(minus ? VIDIEMNI : [...POVILNI, ...SHVYDKI]));
  const [vidkr1, vidkr2] = [p.v < 0, q.v < 0];
  const osn1 = a === 0 ? `x${p.s}` : `(x ${a > 0 ? '-' : '+'} ${Math.abs(a)})${p.s}`;
  const osn2 = b === 0 ? `(-x)${q.s}` : b > 0 ? `(${b} - x)${q.s}` : `(${b} - x)${q.s}`;
  const k = b - a + 1 - (vidkr1 ? 1 : 0) - (vidkr2 ? 1 : 0);
  const [vid, do_] = [a + (vidkr1 ? 1 : 0), b - (vidkr2 ? 1 : 0)];
  return {
    pytannia: `Скільки цілих чисел належить області визначення функції $y = ${osn1} + ${osn2}$?`,
    vidpovid: k,
    pidkazka: "Обидві основи мають бути невід'ємними. А якщо показник від'ємний, то ще й не нулем.",
    rozviazok: `Перший доданок: $x ${vidkr1 ? '>' : '\\ge'} ${tz(a)}$. Другий: $x ${vidkr2 ? '<' : '\\le'} ${tz(b)}$. Цілі числа — від ${ch(vid)} до ${ch(do_)}, їх ${k}.`,
  };
}

function yakeNaibilshe(r: Vypadok): TrenZavdannia {
  const naibilshe = r.shans();
  const vyd = r.vybir(['pokaznyk', 'osnova', 'zmishano'] as const);
  let chysla: { zapys: string; v: number }[];
  let chomu: string;
  const uZapys = (t: number, p: Zapys) => ({ zapys: `$${tdes(t, 1)}${p.s}$`, v: (t / 10) ** p.v });
  if (vyd === 'pokaznyk') {
    const p = pokaznyk(r);
    const osn = r.rizni(5, 2, 40).filter((x) => x !== 10).slice(0, 4);
    chysla = osn.map((t) => uZapys(t, p));
    const t = p.v > 0 === naibilshe ? Math.max(...osn) : Math.min(...osn);
    chomu = `Показник однаковий і ${slovo(p)}, тож функція ${p.v > 0 ? 'зростає' : 'спадає'}: шукане число має ${p.v > 0 === naibilshe ? 'найбільшу' : 'найменшу'} основу, $${tdes(t, 1)}$`;
  } else if (vyd === 'osnova') {
    const t = r.krim(2, 60, [10]);
    const ps = r.peremishaty([desiat(-5), desiat(-2), desiat(3), desiat(5), desiat(7), desiat(9), desiat(12), desiat(15), desiat(20)]).slice(0, 4);
    chysla = ps.map((p) => uZapys(t, p));
    const veliki = t > 10 === naibilshe;
    chomu = `Основа однакова і ${t > 10 ? 'більша' : 'менша'} від $1$, тож більший показник дає ${t > 10 ? 'більше' : 'менше'} число. Шукане число має ${veliki ? 'найбільший' : 'найменший'} показник`;
  } else {
    const [s, t] = [r.chyslo(2, 9), r.chyslo(12, 60)];
    const [p, q] = r.vybir(PARY_POKAZNYKIV.filter(([x]) => x.v > 0));
    chysla = [uZapys(s, p), uZapys(s, q), uZapys(t, p), uZapys(t, q)];
    chomu = `Показники додатні, тож степені числа $${tdes(s, 1)}$ менші від $1$, а степені числа $${tdes(t, 1)}$ більші від $1$. Серед ${naibilshe ? 'більших' : 'менших'} шукаємо ${naibilshe ? 'найбільше' : 'найменше'}: основа ${naibilshe ? 'більша' : 'менша'} від $1$, тож беремо більший показник`;
  }
  const mezha = naibilshe ? Math.max(...chysla.map((c) => c.v)) : Math.min(...chysla.map((c) => c.v));
  const vidpovid = chysla.find((c) => c.v === mezha)!.zapys;
  return {
    pytannia: `Яке з цих чисел ${naibilshe ? 'найбільше' : 'найменше'}?`,
    vidpovid,
    varianty: r.peremishaty(chysla).map((c) => c.zapys),
    pidkazka: vyd === 'pokaznyk' ? 'Показники однакові: порівнюй основи. Функція зростає чи спадає?' : vyd === 'osnova' ? 'Основи однакові: порівнюй показники. Основа більша від 1 чи менша?' : 'Спершу порівняй кожне число з одиницею.',
    rozviazok: `${chomu}. Це ${vidpovid}.`,
  };
}

/** y = kx^p за двома точками: k видно з x = 1, показник — із другої точки. */
function dviTochky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { n, m, a, v } = osnovaIPokaznyk(r, [1, 2, 3, 3, 5, -1, -2], 130);
    const maly = r.chyslo(2, 9);
    if (a > 130 || v * maly > 900) continue;
    const [k, y] = m > 0 ? [maly, maly * v] : [maly * v, maly];
    return {
      pytannia: `Графік функції $y = kx^p$ проходить через точки $(1; ${k})$ і $(${a}; ${y})$. Знайди $p$. Відповідь запиши звичайним або десятковим дробом.`,
      vidpovid: [...vidpovidDrib(m, n), ...([2, 4, 5].includes(n) ? [des((m * 100) / n, 2)] : [])],
      pokaz: `$${tdrib(m, n)}$`,
      nevidome: '$p$',
      pidkazka: `При x = 1 степінь дорівнює 1, тож k — це ${k}. ${y > k ? `У скільки разів ${y} більше, ніж ${k}? Який степінь числа ${a} стільки дає?` : `Яку частину ${k} становить ${y}? Який степінь числа ${a} стільки дає?`}`,
      rozviazok: `При $x = 1$ маємо $k = ${k}$. Тоді $${a}^p = ${m > 0 ? `${y} : ${k} = ${v}` : `\\frac{${y}}{${k}} = \\frac{1}{${v}}`}$. Перевіряємо: $${a}${pok(m, n)} = ${m > 0 ? v : `\\frac{1}{${v}}`}$ ✓ Отже, $p = ${tdrib(m, n)}$.`,
    };
  }
}

export default {
  rivni: ['значення, область визначення, вигляд графіка', 'порівняння степенів, відрізок, корінь чи степінь', 'закон Кеплера, маса і поверхня, рівняння'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachennia, znachennia, oblast, oblast, pokaznykZaTochkoiu, yakZminiuietsia, yakaKryva])(r);
    if (riven === 2) return r.vybir([porivniannia, porivniannia, naVidrizku, oblastDvochlena, khtoVyshche, koriniChyStepin])(r);
    return r.vybir([kepler, kub, masaIPoverkhnia, rivnianniaZsuv, tsiliVOblasti, yakeNaibilshe, dviTochky])(r);
  },
} satisfies Henerator;
