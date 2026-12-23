// Степінь з раціональним показником (Істер, алгебра 10, § 5): a^(m/n) = (ⁿ√a)ᵐ, від'ємний і десятковий показник, дробова
// основа, запис кореня степенем і навпаки, дії зі степенями з однаковою основою, порівняння, рівняння x^(m/n) = b,
// «за 3 години — у 8 разів, а за 2 години?».
import { ch, des, nsd, nsk, raziv, skilky, skorotyty, tdes, tdrib, uv, vidpovidDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz } from '../alhebra.ts';
import { kor, OSNOVY, vynesty } from '../korin-n.ts';

/** Показник у TeX: «^{\tfrac{2}{3}}», «^{-\tfrac{1}{2}}», «^{2}», для 1 — порожньо. З \tfrac цифри дробу такі самі, як у цілому показнику. */
function pok(m: number, n = 1) {
  const [a, b] = skorotyty(m, n);
  if (b === 1) return a === 1 ? '' : `^{${a}}`;
  return `^{${tdrib(a, b).replace('\\frac', '\\tfrac')}}`;
}
/** Показник текстом: «2/3», «−1/2». */
const pokT = (m: number, n: number) => {
  const [a, b] = skorotyty(m, n);
  return b === 1 ? ch(a) : `${ch(a)}/${b}`;
};
const KORENEM: Record<number, string> = { 2: 'квадратний корінь', 3: 'кубічний корінь', 4: 'корінь четвертого степеня', 5: "корінь п'ятого степеня", 6: 'корінь шостого степеня' };

/** Основа a = bⁿ і нескоротний показник m/n. */
function osnovaIPokaznyk(r: Vypadok, maksChyselnyk: number, maks = 1300, maksOsnova = 1300) {
  for (;;) {
    const n = r.vybir([2, 2, 3, 3, 4, 5]);
    const m = r.chyslo(1, maksChyselnyk);
    if (nsd(m, n) !== 1) continue;
    const b = r.vybir(OSNOVY[n].filter((x) => x <= 11));
    if (b ** n > maksOsnova || b ** m > maks) continue;
    return { n, m, b, a: b ** n };
  }
}

// ——— Рівень 1 ———

function obchyslyty(r: Vypadok): TrenZavdannia {
  const { n, m, b, a } = osnovaIPokaznyk(r, r.shans(0.3) ? 1 : 5, 250, 700);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${a}${pok(m, n)} =$`,
    vidpovid: b ** m,
    pidkazka: `Знаменник показника — ${n}: спершу ${KORENEM[n]} з ${ch(a)}.${m > 1 ? ` Чисельник — ${m}: потім степінь.` : ''}`,
    rozviazok: `$${kor(n, a)} = ${b}$${m > 1 ? `, а $${b}^{${m}} = ${b ** m}$` : ''}. Отже, $${a}${pok(m, n)} = ${b ** m}$.`,
  };
}

function korinStepenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(2, 9);
    const m = r.chyslo(1, 9);
    if (nsd(m, n) !== 1) continue;
    const vyd = r.vybir(['pokaznyk', 'pokaznyk', 'korin', 'chyselnyk'] as const);
    const pid = m === 1 ? 'a' : `a^{${m}}`;
    if (vyd === 'pokaznyk')
      return {
        pytannia: `Запиши корінь степенем ($a > 0$). Який показник стоїть у віконці?`,
        vyraz: `$${kor(n, pid)} = a^{\\square}$`,
        vidpovid: [...vidpovidDrib(m, n), ...(n === 2 || n === 4 || n === 5 ? [des((m * 100) / n, 2)] : [])],
        pokaz: `$\\frac{${m}}{${n}}$`,
        nevidome: '',
        pidkazka: `Показник — дріб. Показник кореня йде в знаменник, показник степеня — в чисельник.${n === 2 ? ' У квадратного кореня показник 2 не пишуть.' : ''}`,
        rozviazok: `Показник кореня ${n} — знаменник, показник степеня ${m} — чисельник: виходить $\\frac{${m}}{${n}}$.`,
      };
    if (vyd === 'korin' && n > 2)
      return {
        pytannia: `Запиши степінь коренем ($a > 0$). Який показник кореня стоїть у віконці?`,
        vyraz: `$a${pok(m, n)} = \\sqrt[\\square]{${pid}}$`,
        vidpovid: n,
        nevidome: '',
        pidkazka: 'Показник кореня — це одне з двох чисел у дробовому показнику. Верхнє чи нижнє?',
        rozviazok: `Знаменник показника — це показник кореня: ${n}.`,
      };
    if (vyd === 'chyselnyk' && m > 1)
      return {
        pytannia: `Запиши степінь коренем ($a > 0$). Який показник степеня стоїть у віконці?`,
        vyraz: `$a${pok(m, n)} = ${kor(n, 'a^{\\square}')}$`,
        vidpovid: m,
        nevidome: '',
        pidkazka: 'Знаменник уже став показником кореня. Куди йде чисельник?',
        rozviazok: `Чисельник показника — це показник степеня під коренем: ${m}.`,
      };
  }
}

/** Скільки кроків із n: 8^(2/3) — два з трьох однакових кроків. */
function dobutokPolovyn(r: Vypadok): TrenZavdannia {
  const n = r.vybir([2, 2, 3, 3, 4]);
  const a = r.chyslo(2, 30);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${Array.from({ length: n }, () => `${a}${pok(1, n)}`).join(' \\cdot ')} =$`,
    vidpovid: a,
    pidkazka: `Основа однакова, тож показники додаються: скільки буде ${Array.from({ length: n }, () => `1/${n}`).join(' + ')}?`,
    rozviazok: `Показники додаємо: сума ${skilky(n, 'дробу', 'дробів', 'дробів')} $\\frac{1}{${n}}$ дорівнює $1$, тож виходить $${a}^{1}$, тобто ${a}.`,
  };
}

// ——— Рівень 2 ———

function vidiemnyiPokaznyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { n, m, b, a } = osnovaIPokaznyk(r, 3, 130);
    const zn = b ** m;
    return {
      pytannia: 'Обчисли. Відповідь запиши звичайним або десятковим дробом.',
      vyraz: `$${a}${pok(-m, n)} =$`,
      vidpovid: [`1/${zn}`, ...([2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50, 64, 80, 100, 125].includes(zn) ? [des(10 ** 6 / zn, 6)] : [])],
      pokaz: `$\\frac{1}{${zn}}$`,
      pidkazka: `Мінус у показнику означає «одиниця поділити на степінь». Скільки буде ${ch(a)} у степені ${pokT(m, n)}?`,
      rozviazok: `$${a}${pok(m, n)} = ${m === 1 ? b : `${b}^{${m}} = ${zn}`}$, тож $${a}${pok(-m, n)} = \\frac{1}{${zn}}$. Число додатне: мінус лише перевертає дріб.`,
    };
  }
}

function drobovaOsnova(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 3, 3, 4]);
    const m = r.vybir([1, 2, 3]);
    if (nsd(m, n) !== 1) continue;
    const [p, q] = [r.vybir([1, 2, 3, 4, 5]), r.vybir([2, 3, 4, 5, 6])];
    if (nsd(p, q) !== 1 || p ** n > 700 || q ** n > 700) continue;
    const minus = r.shans(0.45);
    const [c, z] = minus ? [q ** m, p ** m] : [p ** m, q ** m];
    if (Math.max(c, z) > 130) continue;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\left(\\frac{${p ** n}}{${q ** n}}\\right)${pok(minus ? -m : m, n)} =$`,
      vidpovid: z === 1 ? ch(c) : vidpovidDrib(c, z),
      pokaz: z === 1 ? undefined : `$${tdrib(c, z)}$`,
      pidkazka: `${minus ? "Від'ємний показник перевертає дріб. Потім " : 'До степеня підносимо і чисельник, і знаменник: '}${KORENEM[n]}${minus && p === 1 ? '' : ' з кожного з них'}${m > 1 ? `, а тоді степінь ${m}` : ''}.`,
      rozviazok:
        minus && p === 1
          ? `Перевертаємо дріб: виходить $${q ** n}${pok(m, n)}$. $${kor(n, q ** n)} = ${q}$${m > 1 ? `, а $${q}^{${m}} = ${c}$` : ''}. Відповідь: ${ch(c)}.`
          : `${minus ? `Перевертаємо дріб: $\\left(\\frac{${q ** n}}{${p ** n}}\\right)${pok(m, n)}$. ` : ''}$${kor(n, minus ? q ** n : p ** n)} = ${minus ? q : p}$, $${kor(n, minus ? p ** n : q ** n)} = ${minus ? p : q}$${
              m > 1 ? `. Підносимо до степеня ${m}: $${minus ? q : p}^{${m}} = ${c}$, $${minus ? p : q}^{${m}} = ${z}$` : ''
            }. Відповідь: $${z === 1 ? c : tdrib(c, z)}$.`,
    };
  }
}

function desiatkovyiPokaznyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, n, zapys] = r.vybir([
      [1, 2, '0{,}5'],
      [3, 2, '1{,}5'],
      [5, 2, '2{,}5'],
      [1, 4, '0{,}25'],
      [3, 4, '0{,}75'],
      [5, 4, '1{,}25'],
      [1, 5, '0{,}2'],
      [2, 5, '0{,}4'],
      [3, 5, '0{,}6'],
    ] as const);
    const b = r.vybir(OSNOVY[n].filter((x) => x <= 10));
    if (b ** n > 1300 || b ** m > 1100) continue;
    if (n === 2 && r.shans(0.3) && b < 10) {
      // Десяткова основа: 0,04^1,5 = 0,2³.
      return {
        pytannia: 'Обчисли.',
        vyraz: `$${tdes(b * b, 2)}^{${zapys}} =$`,
        vidpovid: des(b ** m, m),
        pidkazka: `${zapys.replace('{,}', ',')} = ${m}/2. Квадратний корінь з ${des(b * b, 2)} — ${des(b, 1)}.`,
        rozviazok: `$${zapys} = \\frac{${m}}{2}$, $\\sqrt{${tdes(b * b, 2)}} = ${tdes(b, 1)}$${m > 1 ? `, а $${tdes(b, 1)}^{${m}} = ${tdes(b ** m, m)}$` : ''}.`,
      };
    }
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${b ** n}^{${zapys}} =$`,
      vidpovid: b ** m,
      pidkazka: `Запиши показник звичайним дробом: ${zapys.replace('{,}', ',')} = ${m}/${n}.`,
      rozviazok: `$${zapys} = \\frac{${m}}{${n}}$, $${kor(n, b ** n)} = ${b}$${m > 1 ? `, а $${b}^{${m}} = ${b ** m}$` : ''}.`,
    };
  }
}

/** Добуток або частка степенів з однаковою основою; показник виходить цілим. */
function odnakovaOsnova(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 4, 5, 6, 7]);
    const a = r.vybir([2, 2, 3, 3, 5, 7, 10]);
    const cil = r.vybir([1, 2, 2, 3, 4]);
    if (a ** cil > 1000) continue;
    const m1 = r.krim(-4, 3 * n, [0]);
    const dilennia = r.shans(0.4);
    const m2 = dilennia ? m1 - cil * n : cil * n - m1;
    if (m1 % n === 0 || m2 % n === 0 || Math.abs(m2) > 3 * n) continue;
    const [s1, s2] = [pok(m1, n), pok(m2, n)];
    return {
      pytannia: 'Обчисли.',
      vyraz: dilennia ? `$${a}${s1} : ${a}${s2} =$` : `$${a}${s1} \\cdot ${a}${s2} =$`,
      vidpovid: a ** cil,
      pidkazka: `Основа однакова. Показники треба ${dilennia ? 'відняти' : 'додати'}, а не ${dilennia ? 'поділити' : 'перемножити'}.`,
      rozviazok: `Показники ${dilennia ? 'віднімаємо' : 'додаємо'}: $${tdrib(...skorotyty(m1, n))} ${dilennia ? '-' : '+'} ${m2 < 0 ? `(${tdrib(...skorotyty(m2, n))})` : tdrib(...skorotyty(m2, n))} = ${cil}$. Отже, виходить $${a}${pok(cil)}${cil === 1 ? '' : ` = ${a ** cil}`}$.`,
    };
  }
}

function stepinStepenia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 3, 4]);
    const b = r.vybir(OSNOVY[n].filter((x) => x <= 10));
    const m = r.vybir([1, 2, 3]);
    const k = r.vybir([3, 5, 7]);
    // (a^(m/k))^(k/n) = a^(m/n)
    if (k === n || nsd(m, k) !== 1 || nsd(k, n) !== 1 || nsd(m, n) !== 1 || b ** n > 1300 || b ** m > 400) continue;
    const a = b ** n;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\left(${a}${pok(m, k)}\\right)${pok(k, n)} =$`,
      vidpovid: b ** m,
      pidkazka: `Степінь степеня: показники множимо. Скільки буде ${m}/${k} · ${k}/${n}?`,
      rozviazok: `$\\frac{${m}}{${k}} \\cdot \\frac{${k}}{${n}} = \\frac{${m}}{${n}}$, тож маємо $${a}${pok(m, n)}$. $${kor(n, a)} = ${b}$${m > 1 ? `, $${b}^{${m}} = ${b ** m}$` : ''}.`,
    };
  }
}

// ——— Рівень 3 ———

function dribZiStepeniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.vybir([2, 2, 3, 3, 5, 7, 10]);
    const n = r.vybir([6, 6, 12, 4, 8, 10]);
    const cil = r.vybir([1, 2, 2, 3]);
    if (a ** cil > 350) continue;
    const dil = Array.from({ length: 2 * n - 1 }, (_, i) => i + 1).filter((x) => nsd(x, n) > 1 || n < 9);
    const [m1, m2] = [r.vybir(dil), r.vybir(dil)];
    const m3 = m1 + m2 - cil * n;
    if (m3 === 0 || Math.abs(m3) > 2 * n || [m1, m2, m3].some((x) => x % n === 0) || m1 === m2) continue;
    // Знаменники показників мають бути різні: у цьому й завдання.
    const zn = [m1, m2, m3].map((x) => skorotyty(x, n)[1]);
    if (new Set(zn).size < 2 || Math.max(...zn) > 12) continue;
    const t = (x: number) => tdrib(...skorotyty(x, n));
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\dfrac{${a}${pok(m1, n)} \\cdot ${a}${pok(m2, n)}}{${a}${pok(m3, n)}} =$`,
      vidpovid: a ** cil,
      pidkazka: 'Показники чисельника додай, показник знаменника відніми. Зведи дроби до спільного знаменника.',
      rozviazok: `$${t(m1)} + ${t(m2)} - ${m3 < 0 ? `(${t(m3)})` : t(m3)} = ${cil}$. Отже, виходить $${a}${pok(cil)}${cil === 1 ? '' : ` = ${a ** cil}`}$.`,
    };
  }
}

/** a · ∛a, √a · ∛a, √(a · √a): одним степенем. */
function odnymStepenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [n, k] = [r.chyslo(2, 5), r.chyslo(2, 6)];
    const vyd = r.vybir(['zChyslom', 'dvaKoreni', 'vkladenyi', 'dilennia'] as const);
    let zapys: string, c: number, z: number, chomu: string;
    if (vyd === 'zChyslom') {
      const m = r.chyslo(1, 3);
      [c, z] = [m * n + 1, n];
      zapys = `${m === 1 ? 'a' : `a^{${m}}`} \\cdot ${kor(n, 'a')}`;
      chomu = `$${m} + \\frac{1}{${n}} = \\frac{${c}}{${z}}$`;
    } else if (vyd === 'dvaKoreni') {
      if (n === k) continue;
      [c, z] = skorotyty(n + k, n * k);
      zapys = `${kor(n, 'a')} \\cdot ${kor(k, 'a')}`;
      chomu = `$\\frac{1}{${n}} + \\frac{1}{${k}} = \\frac{${c}}{${z}}$`;
    } else if (vyd === 'vkladenyi') {
      [c, z] = skorotyty(k + 1, n * k);
      zapys = kor(n, `a ${kor(k, 'a')}`);
      chomu = `під зовнішнім коренем $a^{\\tfrac{${k + 1}}{${k}}}$, а корінь ділить показник на ${n}: $\\frac{${k + 1}}{${k}} : ${n} = \\frac{${c}}{${z}}$`;
    } else {
      if (n >= k) continue;
      [c, z] = skorotyty(k - n, n * k);
      zapys = `${kor(n, 'a')} : ${kor(k, 'a')}`;
      chomu = `$\\frac{1}{${n}} - \\frac{1}{${k}} = \\frac{${c}}{${z}}$`;
    }
    if (z === 1) continue;
    return {
      pytannia: 'Запиши одним степенем ($a > 0$). Який показник стоїть у віконці?',
      vyraz: `$${zapys} = a^{\\square}$`,
      vidpovid: vidpovidDrib(c, z),
      pokaz: `$\\frac{${c}}{${z}}$`,
      nevidome: '',
      pidkazka: 'Заміни кожен корінь степенем з дробовим показником, а тоді працюй з показниками.',
      rozviazok: `Кожен корінь записуємо степенем: ${chomu}.`,
    };
  }
}

function riznytsiaKvadrativ(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(2, 40);
    const chysliv = r.shans();
    const b = chysliv ? r.chyslo(1, 6) : r.chyslo(2, 30);
    if (vynesty(a, 2)[0] > 1 || (!chysliv && (vynesty(b, 2)[0] > 1 || a === b))) continue;
    const v = chysliv ? a - b * b : a - b;
    const d = chysliv ? `${b}` : `${b}${pok(1, 2)}`;
    if (v === 0) continue;
    return {
      pytannia: 'Знайди значення виразу.',
      vyraz: `$(${a}${pok(1, 2)} - ${d})(${a}${pok(1, 2)} + ${d}) =$`,
      vidpovid: ch(v),
      pidkazka: 'Різниця, помножена на суму, — це різниця квадратів.',
      rozviazok: `Різниця квадратів: квадрат числа $${a}${pok(1, 2)}$ — це ${a}, ${chysliv ? `$${b}^{2} = ${b * b}$` : `а квадрат числа $${b}${pok(1, 2)}$ — ${b}`}. $${a} - ${chysliv ? b * b : b} = ${tz(v)}$.`,
    };
  }
}

function porivnianniaStepeniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [n, k] = r.vybir([
      [2, 3],
      [3, 2],
      [3, 4],
      [2, 5],
      [4, 2],
    ] as const);
    const s = nsk(n, k);
    const [a, b] = [r.chyslo(2, 9), r.chyslo(2, 20)];
    const [A, B] = [a ** (s / n), b ** (s / k)];
    if (a === b || A === B || vynesty(a, n)[0] > 1 || vynesty(b, k)[0] > 1 || Math.max(A, B) > 2.2 * Math.min(A, B) || Math.max(A, B) > 3000) continue;
    const z = A > B ? '>' : '<';
    return {
      pytannia: 'Порівняй числа.',
      vyraz: `$${a}${pok(1, n)}$ □ $${b}${pok(1, k)}$`,
      vidpovid: z,
      varianty: ['>', '<', '='],
      pidkazka: `Піднеси обидва числа до степеня ${s}: дробові показники зникнуть.`,
      rozviazok: `Підносимо обидва додатні числа до степеня ${s}: перше стає $${a}${pok(s / n)}${s / n === 1 ? '' : ` = ${A}`}$, друге — $${b}${pok(s / k)}${s / k === 1 ? '' : ` = ${B}`}$. $${A} ${z} ${B}$, тож ${z === '>' ? 'більше перше число' : 'більше друге число'}.`,
    };
  }
}

function rivnianniaZPokaznykom(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 3, 3, 4]);
    const m = r.vybir([1, 1, 2, 3]);
    if (nsd(n, m) !== 1) continue;
    const b = r.vybir([2, 3, 4, 5]);
    const x = b ** n;
    if (x > 700 || b ** m > 130) continue;
    const minus = r.shans(0.25);
    return {
      pytannia: `Розв'яжи рівняння ($x > 0$).`,
      vyraz: `$x${pok(minus ? -m : m, n)} = ${minus ? `\\frac{1}{${b ** m}}` : b ** m}$`,
      vidpovid: x,
      nevidome: '$x$',
      pidkazka: `${minus ? "Спершу позбудься мінуса: переверни обидві частини. " : ''}${m > 1 ? `${ch(b ** m)} — це ${b} у степені ${m}. ` : ''}Чому дорівнює ${KORENEM[n]} з x?`,
      rozviazok: `${minus ? `Перевертаємо обидві частини: $x${pok(m, n)} = ${b ** m}$. ` : ''}$x${pok(m, n)}$ — це ${KORENEM[n]} з $x$${m > 1 ? `, піднесений до степеня ${m}. $${b ** m} = ${b}^{${m}}$, тож корінь дорівнює ${b}` : `, і він дорівнює ${b}`}. Отже, $x = ${b}^{${n}}$, тобто $x = ${x}$.`,
    };
  }
}

/** «За 3 години — у 8 разів, рівномірно. У скільки разів за 2 години?» */
function rivnomirneZrostannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([2, 3, 3, 4, 5]);
    const b = r.vybir([2, 2, 3, 4, 5]);
    const m = r.krim(1, n + 2, [n]);
    if (b ** n > 700 || b ** m > 700 || (m === 1 && r.shans(0.6))) continue;
    const [khto, od, kozhnyi] = r.vybir([
      ['Кількість бактерій', ['годину', 'години', 'годин'], 'щогодини'],
      ['Кількість переглядів відео', ['день', 'дні', 'днів'], 'щодня'],
      ['Кількість водоростей у ставку', ['тиждень', 'тижні', 'тижнів'], 'щотижня'],
    ] as const);
    const chas = (x: number) => skilky(x, od[0], od[1], od[2]);
    return {
      pytannia: `${khto} за ${chas(n)} зростає ${uv(b ** n)} ${ch(b ** n)} ${raziv(b ** n)}, причому ${kozhnyi} — в однакову кількість разів. У скільки разів вона зросте за ${chas(m)}?`,
      vidpovid: b ** m,
      odynytsi: raziv(b ** m),
      pidkazka: `За ${chas(n)} відбулося ${skilky(n, 'однакове множення', 'однакові множення', 'однакових множень')}. На яке число множили щоразу? Це ${KORENEM[n]} з ${ch(b ** n)}.`,
      rozviazok: `За ${chas(1)} — у $${kor(n, b ** n)} = ${b}$ ${raziv(b)}.${m === 1 ? '' : ` За ${chas(m)} — у $${b ** n}${pok(m, n)} = ${b}^{${m}}$, тобто ${uv(b ** m)} ${ch(b ** m)} ${raziv(b ** m)}.`}`,
    };
  }
}

export default {
  rivni: ['корінь і степінь у дробовому показнику', "від'ємний і десятковий показник, дії зі степенями", 'вирази, порівняння, рівняння, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obchyslyty, obchyslyty, korinStepenem, dobutokPolovyn])(r);
    if (riven === 2) return r.vybir([vidiemnyiPokaznyk, drobovaOsnova, desiatkovyiPokaznyk, odnakovaOsnova, stepinStepenia])(r);
    return r.vybir([dribZiStepeniv, odnymStepenem, riznytsiaKvadrativ, porivnianniaStepeniv, rivnianniaZPokaznykom, rivnomirneZrostannia])(r);
  },
} satisfies Henerator;
