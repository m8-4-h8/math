// Квадратний тричлен ax² + bx + c: корені, чи є число коренем, розкладання a(x − x₁)(x − x₂) (знаки і множник a),
// чи можна розкласти (знак D), скорочення дробу і значення дробу після скорочення, виділення квадрата двочлена
// a(x − m)² + n, найменше / найбільше значення тричлена.
import { ch, rivnyiDrib, vidpovidDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tz, vd } from '../alhebra.ts';
import { dTeX, koreniTeX, liva, rivn } from '../kvadratni.ts';

const tr = (a: number, b: number, c: number) => liva([[a, 2], [b, 1], [c, 0]]);
/** Множник x − r зі знаком: «(x - 3)», «(x + 3)». */
const muzh = (r: number) => (r > 0 ? `(x - ${r})` : `(x + ${-r})`);
/** Квадрат двочлена (x − m)². */
const kv = (m: number) => `${muzh(m)}^2`;
/** Число a перед дужками: 1 — нічого, −1 — мінус. */
const pered = (a: number) => (a === 1 ? '' : a === -1 ? '-' : tz(a));
const ABV = ['А', 'Б', 'В'] as const;

// Два різні ненульові цілі корені.
function dvaKoreni(r: Vypadok, mezha = 8) {
  for (;;) {
    const [r1, r2] = r.rizni(2, -mezha, mezha);
    if (r1 !== 0 && r2 !== 0 && r1 + r2 !== 0) return [r1, r2] as const;
  }
}

// Корені тричлена a(x − r1)(x − r2): питаємо більший чи менший.
function koreni(r: Vypadok, zA = false): TrenZavdannia {
  const [r1, r2] = dvaKoreni(r);
  const a = zA ? r.vybir([-1, 2, -2, 3]) : 1;
  const [b, c] = [-a * (r1 + r2), a * r1 * r2];
  const bilshyi = r.shans();
  const v = bilshyi ? Math.max(r1, r2) : Math.min(r1, r2);
  return {
    pytannia: `Знайди корені квадратного тричлена $${tr(a, b, c)}$. Запиши ${bilshyi ? 'більший' : 'менший'} корінь.`,
    vidpovid: ch(v),
    nevidome: '$x$',
    pidkazka: 'Корені тричлена — це корені рівняння, де тричлен дорівнює нулю.',
    rozviazok: `Розв'яжемо рівняння $${rivn(a, b, c)}$: $${dTeX(a, b, c)}$, ${koreniTeX(a, b, b * b - 4 * a * c)}. ${bilshyi ? 'Більший' : 'Менший'} — ${ch(v)}.`,
  };
}

// Чи є число k коренем тричлена: підставляємо.
function chyKorin(r: Vypadok): TrenZavdannia {
  const [r1, r2] = dvaKoreni(r, 6);
  const a = r.vybir([1, 1, 2]);
  const [b, c] = [-a * (r1 + r2), a * r1 * r2];
  const tak = r.shans();
  const k = tak ? r1 : r.vybir([-r1, r1 + 1, r1 - 1].filter((v) => v !== r1 && v !== r2));
  const znach = a * k * k + b * k + c;
  const pidst = `${a === 1 ? '' : `${a} \\cdot `}${vd(k)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} \\cdot `}${vd(k)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${tz(znach)}`;
  return {
    pytannia: `Чи є число $${tz(k)}$ коренем квадратного тричлена $${tr(a, b, c)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав число замість x. Корінь — якщо тричлен дорівнює нулю.',
    rozviazok: `$${pidst}$. ${tak ? 'Нуль — отже, так, це корінь.' : 'Не нуль — отже, ні.'}`,
  };
}

// Який розклад правильний: знаки в дужках (рівень 1) або забутий множник a (рівень 2).
function rozkladVybir(r: Vypadok, zA = false): TrenZavdannia {
  const [r1, r2] = dvaKoreni(r);
  const a = zA ? r.vybir([2, 3, -1, -2]) : 1;
  const [b, c] = [-a * (r1 + r2), a * r1 * r2];
  const p = pered(a);
  const pravylnyi = `${p}${muzh(r1)}${muzh(r2)}`;
  const khybni = zA ? [`${muzh(r1)}${muzh(r2)}`, `${p}${muzh(-r1)}${muzh(-r2)}`] : [`${muzh(-r1)}${muzh(-r2)}`, `${muzh(r1)}${muzh(-r2)}`];
  const poriadok = r.vybir([
    [0, 1, 2],
    [1, 0, 2],
    [1, 2, 0],
  ] as const);
  const usi = [pravylnyi, ...khybni];
  const riadky = poriadok.map((i, n) => `${ABV[n]}) $${usi[i]}$`).join('; ');
  const bukva = ABV[poriadok.indexOf(0)];
  return {
    pytannia: `Який розклад тричлена $${tr(a, b, c)}$ на множники правильний? ${riadky}.`,
    vidpovid: bukva,
    varianty: [...ABV],
    pidkazka: zA ? 'Знайди корені і не забудь перший коефіцієнт: ax² + bx + c = a(x − x₁)(x − x₂).' : 'Знайди корені x₁ і x₂. У дужках стоїть x мінус корінь: (x − x₁)(x − x₂).',
    rozviazok: `Корені тричлена: ${ch(Math.min(r1, r2))} і ${ch(Math.max(r1, r2))} (перевір: сума ${ch(r1 + r2)}, добуток ${ch(r1 * r2)}). ${a === 1 ? '' : `Перший коефіцієнт ${ch(a)}. `}Тож $${tr(a, b, c)} = ${pravylnyi}$ — варіант ${bukva}.`,
  };
}

// Чи можна розкласти на лінійні множники: так, якщо D ≥ 0.
function chyMozhna(r: Vypadok): TrenZavdannia {
  const treba = r.shans(); // порівну «так» і «ні»
  let [a, b, c, D] = [1, 1, 1, 0];
  do {
    [a, b, c] = [r.krim(-4, 4, [0]), r.krim(-9, 9, [0]), r.krim(-10, 10, [0])];
    D = b * b - 4 * a * c;
  } while (D >= 0 !== treba);
  return {
    pytannia: `Чи можна розкласти квадратний тричлен $${tr(a, b, c)}$ на лінійні множники?`,
    vidpovid: D >= 0 ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Розкласти можна, якщо в тричлена є корені. Подивись на знак дискримінанта.',
    rozviazok: `$${dTeX(a, b, c)}$. ${D > 0 ? 'D > 0 — два корені, тож можна.' : D === 0 ? 'D = 0 — корінь один, тричлен дорівнює a(x − x₁)², тож можна.' : 'D < 0 — коренів немає, тож не можна.'}`,
  };
}

// Віконце для множника a: «□(x − 2)(x + 5)» або «(x − r1)(□x − m)».
function koefA(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const [r1, r2] = dvaKoreni(r, 6);
    const a = r.vybir([2, 3, 4, 5, -1, -2, -3]);
    const [b, c] = [-a * (r1 + r2), a * r1 * r2];
    return {
      pytannia: 'Заповни віконце.',
      vyraz: `$${tr(a, b, c)} = \\square${muzh(r1)}${muzh(r2)}$`,
      vidpovid: ch(a),
      pidkazka: 'ax² + bx + c = a(x − x₁)(x − x₂): перед дужками стоїть перший коефіцієнт.',
      rozviazok: `Корені тричлена ${ch(r1)} і ${ch(r2)}, перший коефіцієнт ${ch(a)}, тож $${tr(a, b, c)} = ${pered(a)}${muzh(r1)}${muzh(r2)}$.`,
    };
  }
  for (;;) {
    const k = r.chyslo(2, 5);
    const r1 = r.krim(-6, 6, [0]);
    const m = r.krim(-9, 9, [0]);
    if (m % k === 0) continue;
    const [a, b, c] = [k, -(m + k * r1), r1 * m];
    if (b === 0) continue;
    const druhyi = liva([[1, 1], [-m, 0]]).replace('x', '\\square x');
    return {
      pytannia: 'Заповни віконце.',
      vyraz: `$${tr(a, b, c)} = ${muzh(r1)}(${druhyi})$`,
      vidpovid: k,
      pidkazka: 'Розкрий дужки подумки: x² у добутку дає тільки x · □x.',
      rozviazok: `Корені: ${ch(r1)} і ${vidpovidDrib(m, k)[0]}. $${tr(a, b, c)} = ${k}${muzh(r1)}(x ${m < 0 ? '+' : '-'} \\frac{${Math.abs(m)}}{${k}}) = ${muzh(r1)}(${liva([[k, 1], [-m, 0]])})$, тож у віконці ${k}.`,
    };
  }
}

// Скоротити дріб і обчислити: (ax² + bx + c) / (kx − m) при «незручному» x.
function znachennia(r: Vypadok, zA = false): TrenZavdannia {
  for (;;) {
    const k = zA ? r.chyslo(2, 4) : 1;
    const r1 = r.krim(-7, 7, [0]);
    const m = r.krim(-9, 9, [0]);
    if (zA && m % k === 0) continue;
    if (!zA && m === r1) continue;
    const [a, b, c] = [k, -(m + k * r1), r1 * m];
    if (b === 0) continue;
    const v = r.chyslo(2, 12) * 10;
    const x0 = v + r1;
    const znam = liva([[k, 1], [-m, 0]]);
    return {
      pytannia: `Обчисли значення дробу $\\frac{${tr(a, b, c)}}{${znam}}$ при $x = ${x0}$.`,
      vidpovid: v,
      pidkazka: 'Не підставляй одразу. Розклади чисельник на множники і скороти дріб.',
      rozviazok: `$${tr(a, b, c)} = ${muzh(r1)}(${znam})$, тож дріб дорівнює ${r1 > 0 ? `x − ${r1}` : `x + ${-r1}`}. При x = ${x0}: ${x0} ${r1 > 0 ? '−' : '+'} ${Math.abs(r1)} = ${v}.`,
    };
  }
}

// Виділення квадрата двочлена: ax² + bx + c = a(x − m)² + n. Питаємо n або m.
function vydilyty(r: Vypadok, zA = false): TrenZavdannia {
  const a = zA ? r.vybir([2, 3, -1, -2]) : 1;
  const m = zA ? r.krim(-4, 4, [0]) : r.krim(-6, 6, [0]);
  const n = r.krim(-12, 12, [0]);
  const [b, c] = [-2 * a * m, a * m * m + n];
  if (c === 0) return vydilyty(r, zA);
  const shukatyN = zA || r.shans(0.65);
  const forma = `${pered(a)}(x - m)^2 + n`;
  const kroky =
    a === 1
      ? `$${tr(a, b, c)} = x^2 ${m > 0 ? '-' : '+'} 2 \\cdot x \\cdot ${Math.abs(m)} + ${m * m} - ${m * m} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${kv(m)} ${n < 0 ? '-' : '+'} ${Math.abs(n)}$`
      : `$${tr(a, b, c)} = ${pered(a)}(${liva([[1, 2], [-2 * m, 1]])}) ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${pered(a)}(${kv(m)} - ${m * m}) ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${pered(a)}${kv(m)} ${n < 0 ? '-' : '+'} ${Math.abs(n)}$`;
  return {
    pytannia: `Подай тричлен $${tr(a, b, c)}$ у вигляді $${forma}$. Знайди $${shukatyN ? 'n' : 'm'}$.`,
    vidpovid: ch(shukatyN ? n : m),
    nevidome: `$${shukatyN ? 'n' : 'm'}$`,
    pidkazka: a === 1 ? 'Другий коефіцієнт — це подвоєний добуток 2 · x · m. Додай і відніми m².' : 'Спершу винеси перший коефіцієнт за дужки з двох перших членів.',
    rozviazok: `${kroky}, тож m = ${ch(m)}, n = ${ch(n)}.`,
  };
}

// Найменше (a > 0) або найбільше (a < 0) значення тричлена a(x − m)² + n; або при якому x.
function ekstremum(r: Vypadok): TrenZavdannia {
  const a = r.vybir([1, 1, 2, -1, -1, -2]);
  const m = r.krim(-5, 5, [0]);
  const n = r.krim(-10, 10, [0]);
  const [b, c] = [-2 * a * m, a * m * m + n];
  if (c === 0) return ekstremum(r);
  const slovo = a > 0 ? 'найменшого' : 'найбільшого';
  const pryX = r.shans(0.35);
  return {
    pytannia: pryX
      ? `При якому значенні $x$ тричлен $${tr(a, b, c)}$ набуває ${slovo} значення?`
      : `Знайди ${a > 0 ? 'найменше' : 'найбільше'} значення тричлена $${tr(a, b, c)}$.`,
    vidpovid: ch(pryX ? m : n),
    ...(pryX ? { nevidome: '$x$' } : {}),
    pidkazka: 'Виділи квадрат двочлена: a(x − m)² + n. Квадрат не буває від\'ємним.',
    rozviazok: `$${tr(a, b, c)} = ${pered(a)}${kv(m)} ${n < 0 ? '-' : '+'} ${Math.abs(n)}$. ${a > 0 ? `Доданок $${pered(a)}${kv(m)} \\ge 0$` : `Доданок $${pered(a)}${kv(m)} \\le 0$`} і дорівнює 0 лише при x = ${ch(m)}. Тож ${slovo} значення ${ch(n)} тричлен набуває при x = ${ch(m)}.`,
  };
}

// D = 0: тричлен — це a(x − k)²; заповнити віконце в квадраті.
function povnyiKvadrat(r: Vypadok): TrenZavdannia {
  const a = r.vybir([1, 1, 2, 3]);
  const k = r.krim(-7, 7, [0]);
  const [b, c] = [-2 * a * k, a * k * k];
  return {
    pytannia: `Тричлен $${tr(a, b, c)}$ має один корінь. Знайди його і розклади тричлен на множники. Запиши корінь.`,
    vidpovid: ch(k),
    nevidome: '$x$',
    pidkazka: 'D = 0, тож корінь x = −b / 2a, а тричлен дорівнює a(x − x₁)².',
    rozviazok: `$${dTeX(a, b, c)}$, $x = \\frac{${tz(-b)}}{${2 * a}} = ${tz(k)}$, тож $${tr(a, b, c)} = ${pered(a)}${kv(k)}$.`,
  };
}

// Дробовий корінь тричлена (x − r1)(kx − m).
function drobovyiKorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.chyslo(2, 5);
    const r1 = r.krim(-6, 6, [0]);
    const m = r.krim(-11, 11, [0]);
    if (m % k === 0) continue;
    const [a, b, c] = [k, -(m + k * r1), r1 * m];
    if (b === 0) continue;
    return {
      pytannia: `Знайди дробовий корінь квадратного тричлена $${tr(a, b, c)}$ (дробом або десятковим дробом).`,
      vidpovid: vidpovidDrib(m, k),
      perevirka: rivnyiDrib(m, k),
      nevidome: '$x$',
      pidkazka: 'Розв\'яжи рівняння, де тричлен дорівнює нулю.',
      rozviazok: `$${dTeX(a, b, c)}$, ${koreniTeX(a, b, b * b - 4 * a * c)}. Дробовий — ${vidpovidDrib(m, k)[0]}.`,
    };
  }
}

export default {
  rivni: ['корені і розклад', 'множник a, скорочення дробу', 'виділення квадрата, найбільше і найменше'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(v: Vypadok) => koreni(v), chyKorin, (v: Vypadok) => rozkladVybir(v), chyMozhna])(r);
    if (riven === 2)
      return r.vybir([koefA, koefA, (v: Vypadok) => rozkladVybir(v, true), (v: Vypadok) => znachennia(v), (v: Vypadok) => koreni(v, true), drobovyiKorin, povnyiKvadrat])(r);
    return r.vybir([(v: Vypadok) => vydilyty(v), (v: Vypadok) => vydilyty(v, true), ekstremum, ekstremum, (v: Vypadok) => znachennia(v, true)])(r);
  },
} satisfies Henerator;
