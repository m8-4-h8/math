// Числові послідовності (Істер, алгебра 9, § 15): номер і член у переліку (з пасткою «номер = значення»), член
// за формулою n-го члена, номер за значенням, рекурентне задання, чи є число членом послідовності (номер має бути
// натуральним), скільки членів дорівнюють числу, найбільший і найменший член, фігури із сірників.
import { ch, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tekst, tvd, znachennia, type Mnohochlen } from '../alhebra.ts';
import { chl, perelik, pidstav } from '../poslidovnosti.ts';

const BUKVY = ['a', 'b', 'c', 'x', 'y'];
const NI = 'ні';

/** «$a_n = 5n - 1$» */
const formula = (b: string, p: Mnohochlen) => `$${b}_n = ${tex(p, 'n')}$`;

/** Лінійна формула kn + b з k ≠ 0, ±1. */
function liniina(r: Vypadok, kVid = 2, kDo = 9): Mnohochlen {
  const k = r.krim(-kDo, kDo, [-1, 0, 1].concat(kVid > 2 ? [-2, 2] : []));
  return [r.krim(-15, 15, [0]), k];
}

// ——— Перелік ———

function perelikNomer(r: Vypadok, pidstup: boolean): TrenZavdannia {
  for (;;) {
    const dovzhyna = r.chyslo(5, 7);
    const chleny = r.rizni(dovzhyna, pidstup ? 1 : -9, pidstup ? 12 : 30);
    if (!pidstup && r.shans(0.6)) chleny.sort((x, y) => x - y);
    const b = r.vybir(BUKVY);
    const vyd = pidstup ? r.vybir(['nomer', 'chlen'] as const) : r.vybir(['nomer', 'chlen', 'nastupnyi', 'poperednii'] as const);
    const tekstP = `Дано послідовність $(${b}_n)$: ${perelik(chleny.map(ch))}.`;
    if (vyd === 'nomer') {
      // Шукаємо номер члена, що дорівнює X. Пастка: X сам є допустимим номером, але стоїть не на своєму місці.
      const i = r.chyslo(0, dovzhyna - 1);
      const x = chleny[i];
      if (pidstup && (x < 1 || x > dovzhyna || x === i + 1)) continue;
      return {
        pytannia: `${tekstP} Який номер має член, що дорівнює ${ch(x)}?`,
        vidpovid: i + 1,
        pidkazka: 'Номер — це місце в рядку: перший, другий, третій… Порахуй, на якому місці стоїть це число.',
        rozviazok: `Число ${ch(x)} стоїть на ${i + 1}-му місці, тож його номер ${i + 1}: ${chl(b, i + 1)} = ${ch(x)}.`,
      };
    }
    if (vyd === 'chlen') {
      // Знайти член з номером k. Пастка: число k є в переліку, але на іншому місці.
      const k = r.chyslo(2, dovzhyna);
      if (pidstup && !chleny.some((v, j) => v === k && j !== k - 1)) continue;
      return {
        pytannia: `${tekstP} Знайди $${b}_{${k}}$.`,
        vidpovid: chleny[k - 1],
        pidkazka: `$${b}_{${k}}$ — це член, що стоїть на ${k}-му місці, а не число ${k}.`,
        rozviazok: `Рахуємо місця: ${chleny
          .slice(0, k)
          .map((v, j) => `${chl(b, j + 1)} = ${ch(v)}`)
          .join(', ')}. Отже, ${chl(b, k)} = ${ch(chleny[k - 1])}.`,
      };
    }
    const nastupnyi = vyd === 'nastupnyi';
    const i = nastupnyi ? r.chyslo(0, dovzhyna - 2) : r.chyslo(1, dovzhyna - 1);
    const j = nastupnyi ? i + 1 : i - 1;
    return {
      pytannia: `${tekstP} Який член ${nastupnyi ? 'наступний за членом' : 'попередній до члена'}, що дорівнює ${ch(chleny[i])}?`,
      vidpovid: chleny[j],
      pidkazka: nastupnyi ? 'Наступний стоїть одразу праворуч.' : 'Попередній стоїть одразу ліворуч.',
      rozviazok: `${ch(chleny[i])} = ${chl(b, i + 1)}, ${nastupnyi ? 'наступний' : 'попередній'} — ${chl(b, j + 1)} = ${ch(chleny[j])}.`,
    };
  }
}

// ——— Формула n-го члена ———

function zaFormuloiu(r: Vypadok, vyd: 'liniina' | 'kvadratna' | 'znak'): TrenZavdannia {
  const b = r.vybir(BUKVY);
  if (vyd === 'znak') {
    // yₙ = (−1)ⁿ · (kn + c): знак залежить від парності номера.
    const k = r.chyslo(1, 5);
    const c = r.krim(-4, 9, [0]);
    const m = r.chyslo(3, 15);
    const duzhka = k * m + c;
    const znach = (m % 2 ? -1 : 1) * duzhka;
    const vnutr = tex([c, k], 'n');
    return {
      pytannia: `Послідовність задано формулою $${b}_n = (-1)^n \\cdot (${vnutr})$. Знайди $${b}_{${m}}$.`,
      vidpovid: znach,
      pokaz: ch(znach),
      pidkazka: `$(-1)^n$ дорівнює $1$ для парного $n$ і $-1$ для непарного. Номер ${m} — ${m % 2 ? 'непарний' : 'парний'}.`,
      rozviazok: `Номер ${m} ${m % 2 ? 'непарний, тож' : 'парний, тож'} $(-1)^{${m}} = ${m % 2 ? '-1' : '1'}$; дужка: $${pidstav([c, k], m)}$. Отже, ${chl(b, m)} = ${ch(znach)}.`,
    };
  }
  const p: Mnohochlen =
    vyd === 'liniina' ? liniina(r) : [r.chyslo(-10, 10), r.krim(-8, 8, [0]), r.vybir([1, 1, 2, -1])];
  const m = vyd === 'liniina' ? r.chyslo(1, 30) : r.chyslo(1, 12);
  const znach = znachennia(p, m);
  return {
    pytannia: `Послідовність задано формулою ${formula(b, p)}. Знайди $${b}_{${m}}$.`,
    vidpovid: znach,
    pokaz: ch(znach),
    pidkazka: `Підстав номер ${m} замість $n$.`,
    rozviazok: `Підставляємо $n = ${m}$, маємо $${pidstav(p, m)}$. Отже, ${chl(b, m)} = ${ch(znach)}.`,
  };
}

/** Номер члена з відомим значенням (лінійна формула; номер завжди є). */
function nomerZaZnachenniam(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const p = liniina(r);
  const n = r.chyslo(3, 40);
  const x = znachennia(p, n);
  const [c, k] = p;
  return {
    pytannia: `Послідовність задано формулою ${formula(b, p)}. Знайди номер члена, що дорівнює ${ch(x)}.`,
    vidpovid: n,
    nevidome: '$n$',
    pidkazka: `Розв'яжи рівняння $${tex(p, 'n')} = ${x}$.`,
    rozviazok: `$${tex(p, 'n')} = ${x}$, $${k}n = ${x - c}$, $n = ${n}$. Перевірка: ${pidstavTekst(p, n)} ✓`,
  };
}

/** «5 · 7 − 1 = 34» звичайним текстом (для перевірки в кінці розв'язку). */
function pidstavTekst(p: Mnohochlen, n: number) {
  return `$${pidstav(p, n)}$`;
}

/** Чи є число членом послідовності kn + c; номер має бути натуральним. */
function chyNalezhyt(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const p = liniina(r);
  const [c, k] = p;
  const vyd = r.vybir(['tak', 'tak', 'neTsile', 'neNaturalne'] as const);
  let x: number;
  let n0 = r.chyslo(4, 40);
  if (vyd === 'tak') x = k * n0 + c;
  else if (vyd === 'neTsile') x = k * n0 + c + r.chyslo(1, Math.abs(k) - 1);
  else {
    n0 = r.chyslo(-6, 0);
    x = k * n0 + c;
  }
  const rivn = `$${tex(p, 'n')} = ${x}$`;
  const prava = x - c;
  let rozviazok = `Нехай ${ch(x)} = ${chl(b, 'n')}. Тоді ${rivn}, $${k}n = ${prava}$, `;
  if (vyd === 'tak') rozviazok += `$n = ${n0}$ — натуральне число, тож ${ch(x)} = ${chl(b, n0)}. Перевірка: $${pidstav(p, n0)}$ ✓`;
  else if (vyd === 'neTsile') rozviazok += `$n = ${tdrib(prava, k)}$ — не ціле число, тож ${ch(x)} не є членом послідовності.`;
  else rozviazok += `$n = ${n0}$ — не натуральне число (номерів ${n0 === 0 ? '0' : 'менших за 1'} не буває), тож ${ch(x)} не є членом послідовності.`;
  return {
    pytannia: `Послідовність задано формулою ${formula(b, p)}. Чи є число ${ch(x)} її членом? Якщо так, запиши його номер; якщо ні, напиши «ні».`,
    vidpovid: vyd === 'tak' ? n0 : [NI, 'не є', 'не'],
    pidkazka: `Розв'яжи рівняння ${rivn}. Номер має бути натуральним: $1, 2, 3, \\ldots$`,
    rozviazok,
  };
}

/** Звичайний дріб для формули, скорочений: 98/3 → «\frac{98}{3}», −10/4 → «-\frac{5}{2}». */
function tdrib(chys: number, znam: number) {
  const z = Math.sign(chys) * Math.sign(znam) < 0 ? '-' : '';
  let [a, b] = [Math.abs(chys), Math.abs(znam)];
  const d = nsdL(a, b);
  [a, b] = [a / d, b / d];
  return b === 1 ? `${z}${a}` : `${z}\\frac{${a}}{${b}}`;
}
const nsdL = (a: number, b: number): number => (b ? nsdL(b, a % b) : a);

// ——— Рекурентне задання ———

function rekurentno(r: Vypadok, dvaChleny: boolean): TrenZavdannia {
  const b = r.vybir(['c', 'y', 'x', 'b']);
  for (;;) {
    if (!dvaChleny) {
      const c1 = r.chyslo(-5, 9);
      const vyd = r.vybir(['dodaty', 'podvoity', 'minus'] as const);
      const d = r.krim(-9, 9, [0, 1, -1]);
      const t = r.krim(-6, 6, [0]);
      const nast = (v: number) => (vyd === 'dodaty' ? v + d : vyd === 'podvoity' ? 2 * v + t : t - 2 * v);
      const pravylo =
        vyd === 'dodaty' ? tex([d, 1], `${b}_n`) : vyd === 'podvoity' ? tex([t, 2], `${b}_n`) : `${t} - 2${b}_n`;
      const kroky = (v: number) =>
        vyd === 'dodaty'
          ? `${tvd(v)} ${d < 0 ? '−' : '+'} ${Math.abs(d)}`
          : vyd === 'podvoity'
            ? `2 · ${tvd(v)} ${t < 0 ? '−' : '+'} ${Math.abs(t)}`
            : `${ch(t)} − 2 · ${tvd(v)}`;
      const m = r.chyslo(4, 5);
      const chleny = [c1];
      while (chleny.length < m) chleny.push(nast(chleny[chleny.length - 1]));
      if (chleny.some((v) => Math.abs(v) > 300) || new Set(chleny).size < 3) continue;
      return {
        pytannia: `Послідовність задано рекурентно: $${b}_1 = ${c1}$, $${b}_{n+1} = ${pravylo}$. Знайди $${b}_{${m}}$.`,
        vidpovid: chleny[m - 1],
        pokaz: ch(chleny[m - 1]),
        pidkazka: `Знаходь члени по черзі: $${b}_2$ — з $${b}_1$, $${b}_3$ — з $${b}_2$…`,
        rozviazok: chleny
          .slice(1)
          .map((v, i) => `${chl(b, i + 2)} = ${kroky(chleny[i])} = ${ch(v)}`)
          .join('; ') + '.',
      };
    }
    // Два перші члени і правило через два попередні.
    const y1 = r.chyslo(-5, 6);
    const y2 = r.krim(-5, 6, [y1]);
    const vyd = r.vybir(['suma', 'riznytsia', 'podviina'] as const);
    const nast = (u: number, v: number) => (vyd === 'suma' ? u + v : vyd === 'riznytsia' ? v - u : 2 * v + u);
    const pravylo =
      vyd === 'suma' ? `${b}_{n+1} + ${b}_n` : vyd === 'riznytsia' ? `${b}_{n+1} - ${b}_n` : `2${b}_{n+1} + ${b}_n`;
    const kroky = (u: number, v: number) =>
      vyd === 'suma' ? `${tvd(v)} + ${tvd(u)}` : vyd === 'riznytsia' ? `${tvd(v)} − ${tvd(u)}` : `2 · ${tvd(v)} + ${tvd(u)}`;
    const chleny = [y1, y2];
    while (chleny.length < 5) chleny.push(nast(chleny[chleny.length - 2], chleny[chleny.length - 1]));
    if (chleny.some((v) => Math.abs(v) > 300)) continue;
    return {
      pytannia: `Послідовність задано рекурентно: $${b}_1 = ${y1}$, $${b}_2 = ${y2}$, $${b}_{n+2} = ${pravylo}$. Знайди $${b}_5$.`,
      vidpovid: chleny[4],
      pokaz: ch(chleny[4]),
      pidkazka: `Кожен член, починаючи з третього, рахуємо через два попередні: $${b}_3$ — з $${b}_2$ і $${b}_1$.`,
      rozviazok: [2, 3, 4].map((i) => `${chl(b, i + 1)} = ${kroky(chleny[i - 2], chleny[i - 1])} = ${ch(chleny[i])}`).join('; ') + '.',
    };
  }
}

// ——— Квадратні формули ———

/** Скільки членів послідовності n² + pn + q (або вдвічі) дорівнюють X: 0, 1 чи 2. */
function skilkyChleniv(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const vyd = r.vybir(['dva', 'dva', 'odyn', 'zhodnoho', 'drib'] as const);
    const x = r.chyslo(-30, 60);
    let p: Mnohochlen;
    let koreni: number[] = [];
    if (vyd === 'drib') {
      p = [r.chyslo(-20, 20), r.krim(-12, 4, [0]), 1];
      const [q, pp] = [p[0] - x, p[1]];
      const D = pp * pp - 4 * q;
      if (D < 0 || Number.isInteger(Math.sqrt(D))) continue;
    } else {
      const [n1, n2] =
        vyd === 'dva' ? r.rizni(2, 1, 12) : vyd === 'odyn' ? [r.chyslo(2, 12), r.chyslo(-6, 0)] : [r.chyslo(-6, 0), r.chyslo(-6, 0)];
      p = [n1 * n2 + x, -(n1 + n2), 1];
      koreni = [n1, n2].filter((n, i, s) => s.indexOf(n) === i).sort((u, v) => u - v);
    }
    if (p[1] === 0) continue;
    const pryrodni = koreni.filter((n) => n >= 1);
    const rivn: Mnohochlen = [p[0] - x, p[1], 1];
    let rozv = `$${tex(p, 'n')} = ${x}$, $${tex(rivn, 'n')} = 0$. `;
    if (vyd === 'drib') rozv += `Дискримінант $${rivn[1] * rivn[1] - 4 * rivn[0]}$ не є квадратом цілого числа, тож натуральних коренів немає.`;
    else
      rozv +=
        `Корені: $${koreni.map((n) => `n = ${n}`).join('$ або $')}$. ` +
        (pryrodni.length ? `Натуральні: ${pryrodni.map((n) => chl(b, n)).join(' і ')}.` : 'Натуральних серед них немає.');
    return {
      pytannia: `Послідовність задано формулою ${formula(b, p)}. Скільки членів цієї послідовності дорівнюють ${ch(x)}?`,
      vidpovid: pryrodni.length,
      pidkazka: `Розв'яжи квадратне рівняння $${tex(p, 'n')} = ${x}$ і залиш лише натуральні корені.`,
      rozviazok: rozv,
    };
  }
}

/** Найбільший член −an² + pn + q або найменший an² − pn + q. */
function naibilshyi(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const vhoru = r.shans();
    const a = r.vybir([1, 1, 2]);
    const pp = r.chyslo(3, 18);
    const p: Mnohochlen = vhoru ? [r.chyslo(-20, 20), -pp, a] : [r.chyslo(-20, 20), pp, -a];
    const vershyna = pp / (2 * a);
    if (vershyna < 1.5 || vershyna > 9) continue;
    const ns = Number.isInteger(vershyna) ? [vershyna] : [Math.floor(vershyna), Math.ceil(vershyna)];
    const znach = ns.map((n) => znachennia(p, n));
    const shukane = vhoru ? Math.min(...znach) : Math.max(...znach);
    const slovo = vhoru ? 'найменший' : 'найбільший';
    const vershynaT = Number.isInteger(vershyna) ? `${vershyna}` : `${String(vershyna).replace('.', '{,}')}`;
    const rozv =
      `Графік $y = ${tex(p, 'x')}$ — парабола з гілками ${vhoru ? 'вгору' : 'вниз'}, абсциса вершини $${pp} : ${2 * a} = ${vershynaT}$. ` +
      (ns.length === 1
        ? `Номер ${vershyna} натуральний: ${chl(b, vershyna)} = $${pidstav(p, vershyna)}$.`
        : `Найближчі номери ${ns[0]} і ${ns[1]}: ${ns.map((n, i) => `${chl(b, n)} = ${ch(znach[i])}`).join(', ')}; ${slovo} — ${ch(shukane)}.`);
    return {
      pytannia: `Знайди ${slovo} член послідовності, заданої формулою ${formula(b, p)}.`,
      vidpovid: shukane,
      pokaz: ch(shukane),
      pidkazka: `Це квадратична функція від $n$: ${slovo} член — біля вершини параболи, $n = \\frac{${pp}}{${2 * a}}$ (або найближчі натуральні номери).`,
      rozviazok: rozv,
    };
  }
}

// ——— Фігури із сірників ———

interface Fihura {
  nazva: string;
  /** «n квадратиків» */
  shtuk: string;
  /** «кожен новий квадратик» */
  novyi: string;
  /** Скільки сірників у фігурі з n клітинок: kn + c. */
  k: number;
  c: number;
  malunok: (n: number) => [number, number, number, number][];
}

const KV: Fihura = {
  nazva: 'квадратики в ряд',
  shtuk: 'квадратиків',
  novyi: 'кожен новий квадратик',
  k: 3,
  c: 1,
  malunok: (n) => {
    const v: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++) v.push([i, 0, i + 1, 0], [i, 1, i + 1, 1]);
    for (let i = 0; i <= n; i++) v.push([i, 0, i, 1]);
    return v;
  },
};
const TR: Fihura = {
  nazva: 'трикутники смужкою',
  shtuk: 'трикутників',
  novyi: 'кожен новий трикутник',
  k: 2,
  c: 1,
  malunok: (n) => {
    // Нижні точки (i; 1), верхні (i + 0,5; 0).
    const v: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const j = Math.floor(i / 2);
      if (i % 2 === 0) v.push([j, 1, j + 1, 1], [j, 1, j + 0.5, 0], [j + 1, 1, j + 0.5, 0]);
      else v.push([j + 0.5, 0, j + 1.5, 0], [j + 1, 1, j + 1.5, 0]);
    }
    return v;
  },
};
const DVA: Fihura = {
  nazva: 'квадратики у два ряди',
  shtuk: 'стовпчиків по два квадратики',
  novyi: 'кожен новий стовпчик',
  k: 5,
  c: 2,
  malunok: (n) => {
    const v: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++) v.push([i, 0, i + 1, 0], [i, 1, i + 1, 1], [i, 2, i + 1, 2]);
    for (let i = 0; i <= n; i++) v.push([i, 0, i, 1], [i, 1, i, 2]);
    return v;
  },
};

function malunokFihur(f: Fihura) {
  const S = 22;
  let x0 = 10;
  let s = '';
  const vysota = f === DVA ? 2 : 1;
  for (let n = 1; n <= 3; n++) {
    const sirnyky = f.malunok(n);
    const shyryna = Math.max(...sirnyky.flatMap(([a, , c]) => [a, c]));
    for (const [a, b, c, d] of sirnyky) {
      const [X1, Y1, X2, Y2] = [x0 + a * S, 12 + b * S, x0 + c * S, 12 + d * S];
      s += `<line x1="${X1}" y1="${Y1}" x2="${X2}" y2="${Y2}" stroke="var(--ill-2)" stroke-width="3" stroke-linecap="round"/>`;
      s += `<circle cx="${X2}" cy="${Y2}" r="2.6" fill="var(--ill-4)"/>`;
    }
    s += `<text x="${x0 + (shyryna * S) / 2}" y="${12 + vysota * S + 22}" text-anchor="middle" font-size="13" fill="var(--ill-muted)">№${n}</text>`;
    x0 += shyryna * S + 34;
  }
  const W = x0 - 24;
  const H = 12 + vysota * S + 30;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Перші три фігури із сірників: ${f.nazva}">${s}</svg>`;
}

function sirnyky(r: Vypadok): TrenZavdannia {
  const f = r.vybir([KV, TR, DVA]);
  const p: Mnohochlen = [f.c, f.k];
  const n = r.chyslo(8, 60);
  const x = f.k * n + f.c;
  const nomer = r.shans();
  const pochatok = `Із сірників складають ${f.nazva}: у фігурі №$n$ — $n$ ${f.shtuk}.`;
  const formulaT = `$a_n = ${tex(p, 'n')}$`;
  const yak = `У першій фігурі ${skilky(f.k + f.c, 'сірник', 'сірники', 'сірників')}, і ${f.novyi} додає ще ${f.k}: ${formulaT}.`;
  if (nomer)
    return {
      malunok: malunokFihur(f),
      pytannia: `${pochatok} Яка за номером фігура містить ${skilky(x, 'сірник', 'сірники', 'сірників')}?`,
      vidpovid: n,
      pidkazka: `Склади формулу: скільки сірників додає ${f.novyi} і скільки їх у першій фігурі?`,
      rozviazok: `${yak} $${tex(p, 'n')} = ${x}$, $${f.k}n = ${x - f.c}$, $n = ${n}$.`,
    };
  return {
    malunok: malunokFihur(f),
    pytannia: `${pochatok} Скільки сірників у фігурі №${n}?`,
    vidpovid: x,
    pidkazka: `Перелічи сірники в перших фігурах: на скільки їх більшає щоразу?`,
    rozviazok: `${yak} ${chl('a', n)} = $${pidstav(p, n)}$.`,
  };
}

export default {
  rivni: ['номер і член, формула n-го члена', 'чи є число членом, рекурентно', 'квадратні формули, сірники'],
  zavdannia(r, riven) {
    if (riven === 1)
      return r.vybir([
        (r: Vypadok) => perelikNomer(r, false),
        (r: Vypadok) => zaFormuloiu(r, 'liniina'),
        (r: Vypadok) => zaFormuloiu(r, 'kvadratna'),
        nomerZaZnachenniam,
        (r: Vypadok) => rekurentno(r, false),
      ])(r);
    if (riven === 2)
      return r.vybir([
        (r: Vypadok) => perelikNomer(r, true),
        chyNalezhyt,
        chyNalezhyt,
        (r: Vypadok) => zaFormuloiu(r, 'znak'),
        (r: Vypadok) => rekurentno(r, true),
      ])(r);
    return r.vybir([skilkyChleniv, naibilshyi, sirnyky, chyNalezhyt])(r);
  },
} satisfies Henerator;
