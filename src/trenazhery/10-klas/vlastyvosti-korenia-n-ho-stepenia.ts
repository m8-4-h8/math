// Властивості кореня n-го степеня (Істер, алгебра 10, § 4): корінь з добутку й частки, добуток і частка коренів, корінь з
// кореня, корінь зі степеня (модуль), винесення й внесення множника, скорочення показника, порівняння, спільний показник,
// подібні корені, (∛a − ∛b)(∛a² + ∛ab + ∛b²), у скільки разів змінилося ребро куба.
import { ch, nsk, raziv, uv, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, vd } from '../alhebra.ts';
import { harnyiStepin, kor, korTekst, OSNOVY, vynesty } from '../korin-n.ts';

/** Дільники числа a, крім 1 і a. */
const dilnyky = (a: number) => Array.from({ length: a }, (_, i) => i + 1).filter((d) => d > 1 && d < a && a % d === 0);
/** Число без множників, що є точним n-м степенем: 2, 3, 5, 6, 7, 10… */
const prostyi = (r: Vypadok, n: number, maks: number) => {
  for (;;) {
    const m = r.chyslo(2, maks);
    if (vynesty(m, n)[0] === 1) return m;
  }
};
const SHYFR: Record<number, string> = { 2: 'квадрат', 3: 'куб', 4: 'четвертий степінь', 5: "п'ятий степінь", 6: 'шостий степінь' };

// ——— Рівень 1 ———

function korinZDobutku(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 4, 4, 5]);
    const [b, c] = r.rizni(2, 0, Math.min(6, OSNOVY[n].length - 1)).map((i) => OSNOVY[n][i]);
    if (b * c > 60 || b ** n > 1300 || c ** n > 1300) continue;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${kor(n, `${b ** n} \\cdot ${c ** n}`)} =$`,
      vidpovid: b * c,
      pidkazka: `Не перемножуй: добудь корінь окремо з ${ch(b ** n)} і окремо з ${ch(c ** n)}.`,
      rozviazok: `Корінь з добутку — це добуток коренів: $${kor(n, b ** n)} \\cdot ${kor(n, c ** n)} = ${b} \\cdot ${c} = ${b * c}$.`,
    };
  }
}

function dobutokKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { n, b, a } = harnyiStepin(r, [3, 3, 4, 5], 1000);
    const d = r.vybir(dilnyky(a));
    if (OSNOVY[n].some((x) => x ** n === d || x ** n === a / d) || d === a / d) continue;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${kor(n, d)} \\cdot ${kor(n, a / d)} =$`,
      vidpovid: b,
      pidkazka: `Окремо корені не добуваються, а показники однакові. Перемнож підкореневі числа.`,
      rozviazok: `Показники однакові, тож множимо під одним коренем: $${kor(n, `${d} \\cdot ${a / d}`)} = ${kor(n, a)} = ${b}$.`,
    };
  }
}

function chastkaKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { n, b, a } = harnyiStepin(r, [3, 3, 4, 5], 700);
    const m = prostyi(r, n, 9);
    if (a * m > 2000) continue;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$\\frac{${kor(n, a * m)}}{${kor(n, m)}} =$`,
      vidpovid: b,
      pidkazka: `Показники однакові. Поділи підкореневі числа: ${ch(a * m)} : ${m}.`,
      rozviazok: `Частка коренів — це корінь із частки: $${a * m} : ${m} = ${a}$, а $${kor(n, a)} = ${b}$.`,
    };
  }
}

function korinZKorenia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [n, k] = r.vybir([
      [2, 3],
      [3, 2],
      [2, 2],
      [2, 4],
      [3, 3],
      [2, 5],
      [4, 2],
    ] as const);
    const b = r.vybir([2, 2, 3, 5, 10]);
    const a = b ** (n * k);
    if (a > 9999) continue;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${kor(n, kor(k, a))} =$`,
      vidpovid: b,
      pidkazka: `Корінь з кореня: показники ${n} і ${k} множимо. Або добувай корені по черзі, починаючи з внутрішнього.`,
      rozviazok: `$${n} \\cdot ${k} = ${n * k}$, тож це $${kor(n * k, a)} = ${b}$, бо $${b}^{${n * k}} = ${a}$.`,
    };
  }
}

function korinZiStepenia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 4, 5, 6, 7]);
    const k = r.vybir([1, 2, 2, 3, 4]);
    const b = r.vybir([2, 3, 5, 7, 10]);
    const v = b ** k;
    if (v > 1000 || (k === 1 && r.shans(0.6))) continue;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${kor(n, `${b}^{${n * k}}`)} =$`,
      vidpovid: v,
      pidkazka: k === 1 ? `Показник кореня і показник степеня однакові — ${n}. Що таке корінь за означенням?` : `${n * k} : ${n} = ${k}. Тобто ${b} у степені ${n * k} — це ${SHYFR[n] ?? `степінь ${n}`} числа ${b} у степені ${k}.`,
      rozviazok: k === 1 ? `Корінь і степінь з однаковим показником скасовують один одного: корінь ${n}-го степеня з $${b}^{${n}}$ — це саме число ${b}.` : `$${b}^{${n * k}} = (${b}^{${k}})^{${n}}$, тож корінь дорівнює $${b}^{${k}} = ${v}$.`,
    };
  }
}

// ——— Рівень 2 ———

function vynesennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 3, 4, 5]);
    const k = r.vybir(n === 3 ? [2, 3, 4, 5, 10] : n === 4 ? [2, 3, 5] : [2, 3]);
    const m = prostyi(r, n, 11);
    const a = k ** n * m;
    if (a > 5000 || vynesty(a, n)[0] !== k) continue;
    return {
      pytannia: 'Винеси множник з-під знака кореня. Яке число стоїть у віконці?',
      vyraz: `$${kor(n, a)} = \\square${kor(n, m)}$`,
      vidpovid: k,
      nevidome: '',
      pidkazka: `Поділи ${ch(a)} на ${m}. Корінь якого степеня треба добути з результату?`,
      rozviazok: `$${a} = ${k ** n} \\cdot ${m}$, а $${kor(n, k ** n)} = ${k}$. Отже, з-під кореня виходить множник ${k}.`,
    };
  }
}

function vnesennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 4, 5]);
    const k = r.vybir(n === 3 ? [2, 3, 4, 5] : n === 4 ? [2, 3] : [2]);
    const m = prostyi(r, n, 11);
    if (k ** n * m > 1500) continue;
    return {
      pytannia: 'Внеси множник під знак кореня. Яке число стоїть у віконці?',
      vyraz: `$${k}${kor(n, m)} = ${kor(n, '\\square')}$`,
      vidpovid: k ** n * m,
      nevidome: '',
      pidkazka: `Під корінь ${n}-го степеня множник ${k} заходить у степені ${n}.`,
      rozviazok: `$${k} = ${kor(n, `${k}^{${n}}`)}$, тож під коренем буде $${k}^{${n}} \\cdot ${m} = ${k ** n} \\cdot ${m} = ${k ** n * m}$.`,
    };
  }
}

function modulChyNi(r: Vypadok): TrenZavdannia {
  const n = r.vybir([3, 4, 4, 5, 6, 6]);
  const a = r.vybir([-1, -1, -1, 1]) * r.chyslo(2, 15);
  const v = n % 2 ? a : Math.abs(a);
  const zovni = r.shans(0.3);
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${zovni ? '-' : ''}${kor(n, `${vd(a)}^{${n}}`)} =$`,
    vidpovid: ch(zovni ? -v : v),
    pidkazka: n % 2 ? `Показник ${n} непарний: корінь і степінь просто скасовують один одного, знак зберігається.` : `Показник ${n} парний: під коренем додатне число, і корінь теж невід'ємний.`,
    rozviazok: `${n % 2 ? `Показник непарний, тож $${kor(n, `${vd(a)}^{${n}}`)} = ${tz(a)}$.` : `Показник парний, тож корінь дорівнює модулю: $${kor(n, `${vd(a)}^{${n}}`)} = |${tz(a)}| = ${v}$.`}${zovni ? ` Мінус перед коренем лишається: ${n % 2 && a < 0 ? `$-(${tz(a)}) = ${-a}$` : `$-${v}$`}.` : ''}`,
  };
}

function skorochenniaPokaznyka(r: Vypadok): TrenZavdannia {
  const [n, k] = r.vybir([
    [3, 2],
    [2, 2],
    [2, 3],
    [5, 2],
    [3, 3],
    [4, 2],
  ] as const);
  if (r.shans(0.55)) {
    const b = r.vybir(k === 2 ? [3, 5, 6, 7, 10, 11, 12, 13] : [3, 5, 6, 7, 10]);
    return {
      pytannia: 'Скороти показник кореня. Яке число стоїть у віконці?',
      vyraz: `$${kor(n * k, b ** k)} = ${kor(n, '\\square')}$`,
      vidpovid: b,
      nevidome: '',
      pidkazka: `Показник поділили на ${k}. Запиши ${ch(b ** k)} як ${SHYFR[k]} якогось числа.`,
      rozviazok: `$${b ** k} = ${b}^{${k}}$, а $${n * k} = ${n} \\cdot ${k}$. Ділимо обидва показники на ${k}: під коренем лишається ${b}.`,
    };
  }
  const m = r.vybir([1, 2, 3, 4, 5].filter((x) => x !== n && (x === 1 || n % x !== 0)));
  return {
    pytannia: `Скороти показники ($a > 0$). Яке число стоїть у віконці?`,
    vyraz: `$${kor(n * k, `a^{${m * k}}`)} = ${kor(n, 'a^{\\square}')}$`,
    vidpovid: m,
    nevidome: '',
    pidkazka: `На яке число поділили показник кореня: ${n * k} : ${n}? На те саме ділять і показник степеня.`,
    rozviazok: `$${n * k} : ${n} = ${k}$, тож показник степеня теж ділимо на ${k}: $${m * k} : ${k} = ${m}$.`,
  };
}

function pokaznykKoreniaZKorenia(r: Vypadok): TrenZavdannia {
  const [n, k] = [r.chyslo(2, 6), r.chyslo(2, 6)];
  const try_ = r.shans(0.25);
  const m = r.chyslo(2, 3);
  const v = n * k * (try_ ? m : 1);
  return {
    pytannia: 'Запиши одним коренем ($a > 0$). Яке число стоїть у віконці?',
    vyraz: `$${kor(n, kor(k, try_ ? kor(m, 'a') : 'a'))} = \\sqrt[\\square]{a}$`,
    vidpovid: v,
    nevidome: '',
    pidkazka: 'У кореня з кореня показники множаться, а не додаються. Якщо показник не написано, він дорівнює 2.',
    rozviazok: `Показники множимо: $${n} \\cdot ${k}${try_ ? ` \\cdot ${m}` : ''} = ${v}$.`,
  };
}

// ——— Рівень 3 ———

/** Порівняння k·ⁿ√a і m·ᵏ√b: підносимо до спільного степеня. */
function porivnianniaKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    if (r.shans(0.5)) {
      // Однаковий показник: вносимо множники.
      const n = r.vybir([3, 3, 4]);
      const [k, m] = [r.chyslo(2, n === 3 ? 4 : 3), r.vybir([1, 1, 2, 3])];
      const [a, b] = [prostyi(r, n, 9), prostyi(r, n, 60)];
      const [A, B] = [k ** n * a, m ** n * b];
      if (k === m || a === b || Math.abs(A - B) > 0.35 * A || (A === B && r.shans(0.7))) continue;
      const z = A > B ? '>' : A < B ? '<' : '=';
      const mk = (c: number, x: number) => `${c === 1 ? '' : c}${kor(n, x)}`;
      return {
        pytannia: 'Порівняй числа.',
        vyraz: `$${mk(k, a)}$ □ $${mk(m, b)}$`,
        vidpovid: z,
        varianty: ['>', '<', '='],
        pidkazka: `Внеси множник${m === 1 ? ` ${k}` : 'и'} під знак кореня: він заходить туди в степені ${n}.`,
        rozviazok: `$${mk(k, a)} = ${kor(n, `${k ** n} \\cdot ${a}`)} = ${kor(n, A)}$${m === 1 ? '' : `, $${mk(m, b)} = ${kor(n, `${m ** n} \\cdot ${b}`)} = ${kor(n, B)}$`}. ${
          z === '=' ? 'Числа рівні.' : `$${A} ${z} ${B}$, тож ${z === '>' ? 'більше перше число' : 'більше друге число'}.`
        }`,
      };
    }
    const [n, k] = r.vybir([
      [2, 3],
      [3, 4],
      [2, 4],
      [2, 5],
      [3, 2],
      [4, 2],
      [3, 6],
    ] as const);
    const s = nsk(n, k);
    const [a, b] = [prostyi(r, n, 9), prostyi(r, k, 15)];
    const [A, B] = [a ** (s / n), b ** (s / k)];
    if (a === b || A > 3000 || B > 3000 || Math.max(A, B) > 2.2 * Math.min(A, B)) continue;
    const z = A > B ? '>' : A < B ? '<' : '=';
    if (z === '=' && r.shans(0.6)) continue;
    const pid = (x: number, m: number, st: number) => (st === 1 ? '' : `$${kor(m, x)} = ${kor(s, `${x}^{${st}}`)} = ${kor(s, x ** st)}$`);
    const riadky = [pid(a, n, s / n), pid(b, k, s / k)].filter(Boolean);
    return {
      pytannia: 'Порівняй числа.',
      vyraz: `$${kor(n, a)}$ □ $${kor(k, b)}$`,
      vidpovid: z,
      varianty: ['>', '<', '='],
      pidkazka: `Зведи обидва корені до показника ${s}.`,
      rozviazok: `Спільний показник ${s}. ${riadky.join(', ')}. ${z === '=' ? 'Числа рівні.' : `$${A} ${z} ${B}$, тож ${z === '>' ? 'більше перше число' : 'більше друге число'}.`}`,
    };
  }
}

function spilnyiPokaznyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [n, k] = r.vybir([
      [2, 3],
      [3, 4],
      [2, 4],
      [2, 5],
      [3, 6],
    ] as const);
    const s = nsk(n, k);
    const [a, b] = [r.vybir([2, 3, 5]), r.vybir([2, 3, 5, 7])];
    const [A, B] = [a ** (s / n), b ** (s / k)];
    if (A * B > 1000) continue;
    const st = (x: number, p: number) => (p === 1 ? `${x}` : `${x}^{${p}}`);
    return {
      pytannia: 'Запиши добуток одним коренем. Яке число стоїть у віконці?',
      vyraz: `$${kor(n, a)} \\cdot ${kor(k, b)} = ${kor(s, '\\square')}$`,
      vidpovid: A * B,
      nevidome: '',
      pidkazka: `Показники різні, тож спершу зведи корені до спільного показника ${s}: підкореневі числа підносяться до степенів ${s / n} і ${s / k}.`,
      rozviazok: `Під коренем степеня ${s} перше число стає $${st(a, s / n)} = ${A}$, друге — $${st(b, s / k)} = ${B}$. Добуток: $${A} \\cdot ${B} = ${A * B}$.`.replace(/\$(\d+) = \1\$/g, '$$$1$$'),
    };
  }
}

function podibniKoreni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 4]);
    const m = prostyi(r, n, 7);
    const os = n === 3 ? [1, 2, 3, 4, 5] : [1, 2, 3];
    const [k1, k2] = [r.vybir(os), r.vybir(os)];
    if (k1 === k2 || k1 ** n * m > 2000 || k2 ** n * m > 2000) continue;
    const [c1, c2] = [r.vybir([1, 1, 2]), r.vybir([1, 1, 2, 3])];
    const z = r.shans(0.6) ? 1 : -1;
    const v = c1 * k1 + z * c2 * k2;
    if (v === 0 || v === 1) continue;
    const mk = (c: number, x: number) => `${c === 1 ? '' : c}${kor(n, x)}`;
    const rozklad = (c: number, k: number) => (k === 1 ? '' : `$${mk(c, k ** n * m)} = ${c === 1 ? '' : `${c} \\cdot `}${k}${kor(n, m)}$`);
    return {
      pytannia: 'Спрости. Яке число стоїть у віконці?',
      vyraz: `$${mk(c1, k1 ** n * m)} ${z > 0 ? '+' : '-'} ${mk(c2, k2 ** n * m)} = \\square${kor(n, m)}$`,
      vidpovid: ch(v),
      nevidome: '',
      pidkazka: `Винеси множники з-під коренів так, щоб усюди лишилося ${korTekst(n, m)}.`,
      rozviazok: `${[rozklad(c1, k1), rozklad(c2, k2)].filter(Boolean).join(', ')}. Далі — як подібні доданки: $${c1 * k1} ${z > 0 ? '+' : '-'} ${c2 * k2} = ${tz(v)}$.`,
    };
  }
}

function formulySkorochenoho(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(3, 15), r.chyslo(2, 11)];
    if (a === b) continue;
    if (r.shans(0.55)) {
      const z = r.shans() ? 1 : -1;
      const v = a + z * b;
      if (vynesty(a, 3)[0] > 1 || vynesty(b, 3)[0] > 1) continue;
      return {
        pytannia: 'Знайди значення виразу.',
        vyraz: `$(${kor(3, a)} ${z > 0 ? '+' : '-'} ${kor(3, b)})(${kor(3, a * a)} ${z > 0 ? '-' : '+'} ${kor(3, a * b)} + ${kor(3, b * b)}) =$`,
        vidpovid: ch(v),
        pidkazka: `Це формула ${z > 0 ? 'суми' : 'різниці'} кубів. Куб першого кореня — ${a}, куб другого — ${b}.`,
        rozviazok: `За формулою ${z > 0 ? 'суми' : 'різниці'} кубів вираз дорівнює $(${kor(3, a)})^{3} ${z > 0 ? '+' : '-'} (${kor(3, b)})^{3} = ${a} ${z > 0 ? '+' : '-'} ${b} = ${tz(v)}$.`,
      };
    }
    if ([a, b].some((x) => vynesty(x, 2)[0] > 1)) continue;
    return {
      pytannia: 'Знайди значення виразу.',
      vyraz: `$(${kor(4, a)} - ${kor(4, b)})(${kor(4, a)} + ${kor(4, b)})(\\sqrt{${a}} + \\sqrt{${b}}) =$`,
      vidpovid: ch(a - b),
      pidkazka: 'Двічі застосуй формулу різниці квадратів: спершу до перших двох дужок.',
      rozviazok: `Перші дві дужки: різниця квадратів коренів четвертого степеня, тобто $\\sqrt{${a}} - \\sqrt{${b}}$. Помножимо на третю дужку: $(\\sqrt{${a}})^{2} - (\\sqrt{${b}})^{2} = ${a} - ${b} = ${tz(a - b)}$.`,
    };
  }
}

function rebroKubaVRaziv(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 3, 4, 5, 10]);
  const vyd = r.vybir(['rebro', 'rebro', 'poverkhnia', 'akvarium'] as const);
  if (vyd === 'akvarium') {
    const [l, a0] = r.vybir([
      [1, 10],
      [8, 20],
      [27, 30],
    ]);
    const kk = r.vybir([2, 3]);
    return {
      pytannia: `Кубічна коробка об'ємом ${l} дм³ має ребро ${a0} см. Яке ребро в кубічної коробки, об'єм якої ${uv(kk ** 3)} ${kk ** 3} разів більший?`,
      vidpovid: a0 * kk,
      odynytsi: 'см',
      pidkazka: `Об'єм помножили на ${kk ** 3}, тож ребро множиться на кубічний корінь із ${kk ** 3}.`,
      rozviazok: `$${kor(3, kk ** 3)} = ${kk}$, тож ребро більше в ${kk} ${raziv(kk)}: ${a0} · ${kk} = ${a0 * kk} (см).`,
    };
  }
  return {
    pytannia: `Об'єм куба збільшили ${uv(k ** 3)} ${ch(k ** 3)} ${raziv(k ** 3)}. У скільки разів збільшилася ${vyd === 'rebro' ? 'довжина ребра' : 'площа поверхні'} куба?`,
    vidpovid: vyd === 'rebro' ? k : k * k,
    odynytsi: raziv(vyd === 'rebro' ? k : k * k),
    pidkazka: `Ребро — кубічний корінь з об'єму.${vyd === 'rebro' ? '' : ' А площа поверхні залежить від квадрата ребра.'}`,
    rozviazok: `Ребро збільшилося в $${kor(3, k ** 3)} = ${k}$ ${raziv(k)}, бо корінь з добутку дорівнює добутку коренів.${vyd === 'rebro' ? '' : ` Площа поверхні — у ${k}² = ${k * k} ${raziv(k * k)}.`}`,
  };
}

export default {
  rivni: ['корінь з добутку, частки, кореня і степеня', 'винести, внести, скоротити показник; модуль', 'порівняння, спільний показник, подібні корені'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([korinZDobutku, dobutokKoreniv, chastkaKoreniv, korinZKorenia, korinZiStepenia])(r);
    if (riven === 2) return r.vybir([vynesennia, vnesennia, modulChyNi, skorochenniaPokaznyka, pokaznykKoreniaZKorenia])(r);
    return r.vybir([porivnianniaKoreniv, spilnyiPokaznyk, podibniKoreni, formulySkorochenoho, rebroKubaVRaziv])(r);
  },
} satisfies Henerator;
