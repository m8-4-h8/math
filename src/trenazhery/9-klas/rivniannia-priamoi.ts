// Рівняння прямої (Істер, геометрія 9, § 5): точки перетину прямої ax + by + c = 0 з осями, чи лежить точка на прямій,
// окремі випадки (a = 0, b = 0, c = 0), кутовий коефіцієнт k = tg α і кут нахилу, k за двома точками (пастка — Δx : Δy),
// рівняння y = kx + l через дві точки, паралельність (рівні k), точка перетину прямих, пряма через точку паралельно
// даній або під кутом 45° чи 135°, три точки на одній прямій.
import { ch, nsd, skorotyty, vidpovidDrib, rivnyiDrib, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const dz = (v: number) => (v < 0 ? `(${ch(v)})` : ch(v));
const znak = (r: Vypadok) => (r.shans() ? 1 : -1);
const zapyshy = (v: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, v)}.`;

/** ax + by + c = 0 у TeX (tex = true) або текстом з «−». */
function zah(a: number, b: number, c: number, tex = true) {
  const m = tex ? '-' : '−';
  let s = '';
  for (const [k, z] of [[a, 'x'], [b, 'y'], [c, '']] as [number, string][]) {
    if (k === 0) continue;
    const modul = Math.abs(k) === 1 && z ? '' : String(Math.abs(k));
    s += s ? ` ${k > 0 ? '+' : m} ${modul}${z}` : `${k < 0 ? m : ''}${modul}${z}`;
  }
  return `${s} = 0`;
}
/** y = kx + l для цілого k (у TeX або текстом). */
function kl(k: number, l: number, tex = true) {
  const m = tex ? '-' : '−';
  const x = k === 0 ? '' : k === 1 ? 'x' : k === -1 ? `${m}x` : `${k < 0 ? m : ''}${Math.abs(k)}x`;
  if (!x) return `y = ${l < 0 ? m : ''}${Math.abs(l)}`;
  return `y = ${x}${l === 0 ? '' : ` ${l > 0 ? '+' : m} ${Math.abs(l)}`}`;
}
/** Підстановка в ліву частину ax + by + c: «2 · 3 − 3 · (−1) + 7». */
function pidstavyty(a: number, b: number, c: number, x: number, y: number) {
  const chlen = (k: number, v: number) => (Math.abs(k) === 1 ? dz(v) : `${Math.abs(k)} · ${dz(v)}`);
  let s = '';
  for (const [k, v] of [[a, x], [b, y]] as [number, number][]) {
    if (k === 0) continue;
    s += s ? ` ${k > 0 ? '+' : '−'} ${chlen(k, v)}` : `${k < 0 ? '−' : ''}${chlen(k, v)}`;
  }
  return c === 0 ? s : `${s} ${c > 0 ? '+' : '−'} ${Math.abs(c)}`;
}
/** Дріб текстом: «−5/3», «2». */
const dribT = (n: number, d: number) => {
  const [a, b] = skorotyty(n, d);
  return b === 1 ? ch(a) : `${a < 0 ? '−' : ''}${Math.abs(a)}/${b}`;
};

/** Пряма через точку (x0; y0): цілі a, b, НСД(a, b, c) = 1, a > 0 (або a = 0 і b > 0). */
function priamaCherez(r: Vypadok, x0: number, y0: number, maks = 5) {
  for (;;) {
    let a = r.chyslo(-maks, maks);
    let b = r.chyslo(-maks, maks);
    if (a === 0 || b === 0) continue;
    if (a < 0) [a, b] = [-a, -b];
    const c = -(a * x0 + b * y0);
    if (nsd(nsd(a, b), c) !== 1) continue;
    return [a, b, c];
  }
}

// ——— Рівень 1 ———

/** Точка перетину ax + by + c = 0 з віссю абсцис чи ординат (пастка — яку координату прирівнювати до нуля). */
function zOsiamy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.krim(-9, 9, [0]);
    const q = r.krim(-9, 9, [0]);
    if (Math.abs(p) === Math.abs(q)) continue;
    // x/p + y/q = 1 → qx + py − pq = 0
    let [a, b, c] = [q, p, -p * q];
    const g = nsd(nsd(a, b), c) * (a < 0 ? -1 : 1);
    [a, b, c] = [a / g, b / g, c / g];
    const naX = r.shans();
    const v = naX ? para(p, 0) : para(0, q);
    return {
      pytannia: `Знайди координати точки перетину прямої $${zah(a, b, c)}$ з віссю ${naX ? 'абсцис' : 'ординат'}. ${zapyshy(v)}`,
      vidpovid: v,
      pidkazka: naX ? 'Точка на осі абсцис має ординату 0: підстав $y = 0$.' : 'Точка на осі ординат має абсцису 0: підстав $x = 0$.',
      rozviazok: naX
        ? `На осі абсцис y = 0: ${zah(a, 0, c, false)}, x = ${ch(p)}. Точка ${v}.`
        : `На осі ординат x = 0: ${zah(0, b, c, false)}, y = ${ch(q)}. Точка ${v}.`,
    };
  }
}

/** Чи лежить точка на прямій (пастка — переставлені координати). */
function nalezhyt(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x0 = r.chyslo(-6, 6);
    const y0 = r.chyslo(-6, 6);
    const [a, b, c] = priamaCherez(r, x0, y0);
    const vyd = r.vybir(['na', 'na', 'perestavka', 'zsuv']);
    let [x, y] = [x0, y0];
    if (vyd === 'perestavka') [x, y] = [y0, x0];
    if (vyd === 'zsuv') y += r.krim(-2, 2, [0]);
    const znach = a * x + b * y + c;
    if (vyd !== 'na' && znach === 0) continue;
    const tak = znach === 0;
    return {
      pytannia: `Чи лежить точка M${para(x, y)} на прямій $${zah(a, b, c)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Підстав $x$ і $y$ точки в ліву частину рівняння: на прямій лежать ті точки, для яких вийде 0.',
      rozviazok: `Підставляємо x = ${ch(x)}, y = ${ch(y)}. Ліва частина — ${pidstavyty(a, b, c, x, y)} = ${ch(znach)}${tak ? ' — так, лежить' : ' ≠ 0 — ні, не лежить'}.`,
    };
  }
}

const VYPADKY = ['паралельна осі x', 'паралельна осі y', 'проходить через початок координат'];
/** Окремі випадки ax + by + c = 0: a = 0, b = 0, c = 0. */
function vypadky(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir([0, 1, 2]);
  const m = r.krim(-6, 6, [0]);
  const k = r.chyslo(2, 5);
  if (vyd === 0) {
    const [b, c] = [k, -k * m];
    return {
      pytannia: `Як розташована пряма $${zah(0, b, c)}$?`,
      vidpovid: VYPADKY[0],
      varianty: VYPADKY,
      pidkazka: 'У рівнянні немає $x$. Яка координата однакова в усіх точок цієї прямої?',
      rozviazok: `${zah(0, b, c, false)}, тож y = ${ch(m)} за будь-якого x. Усі точки мають ординату ${ch(m)} — пряма паралельна осі x.`,
    };
  }
  if (vyd === 1) {
    const [a, c] = [k, -k * m];
    return {
      pytannia: `Як розташована пряма $${zah(a, 0, c)}$?`,
      vidpovid: VYPADKY[1],
      varianty: VYPADKY,
      pidkazka: 'У рівнянні немає $y$. Яка координата однакова в усіх точок цієї прямої?',
      rozviazok: `${zah(a, 0, c, false)}, тож x = ${ch(m)} за будь-якого y. Усі точки мають абсцису ${ch(m)} — пряма паралельна осі y.`,
    };
  }
  const a = r.chyslo(1, 6);
  const b = r.krim(-6, 6, [0]);
  return {
    pytannia: `Як розташована пряма $${zah(a, b, 0)}$?`,
    vidpovid: VYPADKY[2],
    varianty: VYPADKY,
    pidkazka: 'Тут $c = 0$. Перевір, чи лежить на прямій точка $O(0; 0)$.',
    rozviazok: `Вільного члена немає: для O(0; 0) ліва частина — ${pidstavyty(a, b, 0, 0, 0)} = 0. Пряма проходить через початок координат.`,
  };
}

/** Кут нахилу ↔ кутовий коефіцієнт: k = tg α. */
const KUTY: { kut: number; k: string; kT: string }[] = [
  { kut: 45, k: '1', kT: '' },
  { kut: 135, k: '−1', kT: '-' },
  { kut: 60, k: '√3', kT: '\\sqrt{3}' },
  { kut: 120, k: '−√3', kT: '-\\sqrt{3}' },
  { kut: 30, k: '√3/3', kT: '\\frac{\\sqrt{3}}{3}' },
  { kut: 150, k: '−√3/3', kT: '-\\frac{\\sqrt{3}}{3}' },
];
function kut(r: Vypadok): TrenZavdannia {
  if (r.shans(0.4)) {
    const kut = r.vybir([45, 135]);
    const k = kut === 45 ? 1 : -1;
    return {
      pytannia: `Пряма утворює з додатним напрямком осі $x$ кут ${kut}°. Знайди її кутовий коефіцієнт.`,
      vidpovid: ch(k),
      nevidome: '$k$',
      pidkazka: 'Кутовий коефіцієнт дорівнює тангенсу кута між прямою і додатним напрямком осі $x$.',
      rozviazok: kut === 45 ? 'k = tg 45° = 1.' : 'k = tg 135° = −tg 45° = −1.',
    };
  }
  const v = r.vybir(KUTY);
  const l = r.krim(-6, 6, [0]);
  return {
    pytannia: `Який кут утворює пряма $y = ${v.kT}x ${l > 0 ? '+' : '-'} ${Math.abs(l)}$ з додатним напрямком осі $x$?`,
    vidpovid: v.kut,
    odynytsi: '°',
    pidkazka: 'Кутовий коефіцієнт $k = \\operatorname{tg} \\alpha$. Від\'ємний $k$ — кут тупий.',
    rozviazok: `k = ${v.k}, тобто tg α = ${v.k}. Це тангенс кута ${v.kut}°${v.kut > 90 ? ` (tg ${v.kut}° = −tg ${180 - v.kut}°)` : ''}, тож α = ${v.kut}°.`,
  };
}

// ——— Рівень 2 ———

/** k за двома точками (пастка — Δx : Δy і знак). Відповідь — дріб. */
function kZTochok(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x1 = r.chyslo(-7, 7);
    const y1 = r.chyslo(-7, 7);
    const x2 = r.chyslo(-7, 7);
    const y2 = r.chyslo(-7, 7);
    const [dx, dy] = [x2 - x1, y2 - y1];
    if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) continue;
    const [n, d] = skorotyty(dy, dx);
    if (d > 6) continue;
    const [p, q] = r.vybir([['A', 'B'], ['M', 'N'], ['C', 'D']]);
    return {
      pytannia: `Знайди кутовий коефіцієнт прямої ${p}${q}, якщо ${p}${para(x1, y1)}, ${q}${para(x2, y2)}. Якщо вийде дріб, запиши його через риску.`,
      vidpovid: vidpovidDrib(n, d),
      perevirka: rivnyiDrib(n, d),
      nevidome: '$k$',
      pidkazka: 'k = (y₂ − y₁) : (x₂ − x₁): зміна ординати ділиться на зміну абсциси, а не навпаки.',
      rozviazok: `k = (y₂ − y₁) : (x₂ − x₁). Тут k = (${ch(y2)} − ${dz(y1)}) : (${ch(x2)} − ${dz(x1)}) = ${ch(dy)} : ${dz(dx)} = ${dribT(n, d)}.`,
    };
  }
}

/** k з загального рівняння: by = −ax − c, k = −a : b. */
function kZRivniannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(1, 7);
    const b = r.krim(-7, 7, [-1, 0, 1]);
    const c = r.krim(-12, 12, [0]);
    if (nsd(nsd(a, b), c) !== 1) continue;
    const [n, d] = skorotyty(-a, b);
    return {
      pytannia: `Запиши рівняння $${zah(a, b, c)}$ у вигляді $y = kx + l$ і знайди кутовий коефіцієнт $k$. Якщо вийде дріб, запиши його через риску.`,
      vidpovid: vidpovidDrib(n, d),
      perevirka: rivnyiDrib(n, d),
      nevidome: '$k$',
      pidkazka: 'Залиш доданок з $y$ ліворуч, решту перенеси праворуч зі зміною знака і поділи на коефіцієнт при $y$.',
      rozviazok: `${ch(b)}y = ${zah(-a, 0, -c, false).replace(' = 0', '')}, тож k = ${ch(-a)} : ${dz(b)} = ${dribT(n, d)}.`,
    };
  }
}

/** y = kx + l через дві точки, ціле k; шукаємо l. */
function lZTochok(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.krim(-4, 4, [0]);
    const l = r.chyslo(-8, 8);
    const x1 = r.chyslo(-5, 5);
    const x2 = r.chyslo(-5, 5);
    if (x1 === x2) continue;
    const [y1, y2] = [k * x1 + l, k * x2 + l];
    if (Math.abs(y1) > 15 || Math.abs(y2) > 15) continue;
    return {
      pytannia: `Пряма $y = kx + l$ проходить через точки A${para(x1, y1)} і B${para(x2, y2)}. Знайди $l$.`,
      vidpovid: ch(l),
      nevidome: '$l$',
      pidkazka: 'Спершу знайди $k = (y_2 - y_1) : (x_2 - x_1)$, потім підстав координати точки A в $y = kx + l$.',
      rozviazok: `Тут k = (${ch(y2)} − ${dz(y1)}) : (${ch(x2)} − ${dz(x1)}) = ${ch(k)}. Тоді l = y₁ − k · x₁, тобто l = ${ch(y1)} − ${dz(k)} · ${dz(x1)} = ${ch(l)}. Рівняння: ${kl(k, l, false)}.`,
    };
  }
}

/** Чи паралельні прямі (пастка — однакові числа з різними знаками або однаковий вільний член). */
function paralelni(r: Vypadok, lysheZah = false): TrenZavdannia {
  for (;;) {
    const vyd = lysheZah ? 'zah' : r.vybir(['tak', 'tak', 'znak', 'l', 'zah']);
    const k1 = r.krim(-5, 5, [0]);
    const l1 = r.chyslo(-9, 9);
    let l2 = r.krim(-9, 9, [l1]);
    let k2 = k1;
    if (vyd === 'znak') k2 = -k1;
    if (vyd === 'l') [k2, l2] = [r.krim(-5, 5, [0, k1]), l1];
    if (vyd === 'zah') {
      // Загальний вигляд: −k₁x + y − l = 0, помножене на m.
      const m = r.chyslo(2, 3);
      const t = r.shans() ? 1 : -1; // t = −1 — пастка: k протилежний
      const kk = k1 * t;
      const c2 = r.krim(-9, 9, [0, -m * l1]);
      const [a, b] = [-kk * m, m];
      const [aa, bb, cc] = a < 0 ? [-a, -b, -c2] : [a, b, c2];
      const [n, d] = skorotyty(-aa, bb);
      const tak = t === 1;
      return {
        pytannia: `Чи паралельні прямі $${kl(k1, l1)}$ і $${zah(aa, bb, cc)}$?`,
        vidpovid: tak ? 'так' : 'ні',
        varianty: ['так', 'ні'],
        pidkazka: 'Знайди кутовий коефіцієнт другої прямої: вирази з рівняння $y$. Паралельні прямі мають однакові $k$.',
        rozviazok: `k₁ = ${ch(k1)}. З другого рівняння ${ch(bb)}y = ${zah(-aa, 0, -cc, false).replace(' = 0', '')}, k₂ = ${ch(-aa)} : ${dz(bb)} = ${dribT(n, d)}. ${tak ? 'k₁ = k₂, а прямі не збігаються — паралельні.' : 'k₁ ≠ k₂ — прямі перетинаються.'}`,
      };
    }
    const tak = k1 === k2;
    return {
      pytannia: `Чи паралельні прямі $${kl(k1, l1)}$ і $${kl(k2, l2)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Паралельні прямі утворюють з віссю $x$ однакові кути, тож у них однакові кутові коефіцієнти $k$.',
      rozviazok: tak
        ? `k₁ = k₂ = ${ch(k1)}, а l₁ ≠ l₂ — прямі паралельні.`
        : `k₁ = ${ch(k1)}, k₂ = ${ch(k2)}: кутові коефіцієнти різні — прямі перетинаються.`,
    };
  }
}

// ——— Рівень 3 ———

/** Точка перетину двох прямих загального вигляду. */
function peretyn(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x0 = r.chyslo(-6, 6);
    const y0 = r.chyslo(-6, 6);
    const [a1, b1, c1] = priamaCherez(r, x0, y0);
    const [a2, b2, c2] = priamaCherez(r, x0, y0);
    if (a1 * b2 - a2 * b1 === 0) continue;
    // Хоча б в одному рівнянні коефіцієнт ±1 — щоб систему легко було розв'язати підстановкою.
    if (![a1, b1, a2, b2].some((t) => Math.abs(t) === 1)) continue;
    const v = para(x0, y0);
    return {
      pytannia: `Знайди координати точки перетину прямих $${zah(a1, b1, c1)}$ і $${zah(a2, b2, c2)}$. ${zapyshy(v)}`,
      vidpovid: v,
      pidkazka: 'Точка перетину лежить на обох прямих, тож її координати — розв\'язок системи з цих двох рівнянь.',
      rozviazok: `Розв'язок системи: x = ${ch(x0)}, y = ${ch(y0)}. Перевірка: перше рівняння — ${pidstavyty(a1, b1, c1, x0, y0)} = 0 ✓, друге — ${pidstavyty(a2, b2, c2, x0, y0)} = 0 ✓.`,
    };
  }
}

/** Пряма через точку M паралельно даній: k той самий, l = y₀ − k · x₀. */
function paralelnaCherez(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.krim(-4, 4, [0]);
    const b = r.vybir([-3, -2, -1, 1, 2, 3]);
    const a = -k * b;
    const c = r.krim(-9, 9, [0]);
    const [aa, bb, cc] = a < 0 ? [-a, -b, -c] : [a, b, c];
    const x0 = r.chyslo(-6, 6);
    const y0 = r.chyslo(-6, 6);
    const l = y0 - k * x0;
    if (l === -cc / bb || Math.abs(l) > 20) continue; // та сама пряма
    return {
      pytannia: `Пряма $y = kx + l$ проходить через точку M${para(x0, y0)} паралельно прямій $${zah(aa, bb, cc)}$. Знайди $l$.`,
      vidpovid: ch(l),
      nevidome: '$l$',
      pidkazka: 'У паралельних прямих однакові $k$. Знайди $k$ даної прямої, а потім $l$ з умови, що M лежить на шуканій прямій.',
      rozviazok: `Дана пряма: k = ${ch(-aa)} : ${dz(bb)} = ${ch(k)}. Тоді l = y₀ − k · x₀, тобто l = ${ch(y0)} − ${dz(k)} · ${dz(x0)} = ${ch(l)}. Рівняння: ${kl(k, l, false)}.`,
    };
  }
}

/** Пряма через точку під кутом 45° чи 135° (приклад 4 підручника). */
function pidKutom(r: Vypadok): TrenZavdannia {
  const kut = r.vybir([45, 135]);
  const k = kut === 45 ? 1 : -1;
  const x0 = r.krim(-7, 7, [0]);
  const y0 = r.chyslo(-7, 7);
  const l = y0 - k * x0;
  return {
    pytannia: `Пряма $y = kx + l$ проходить через точку A${para(x0, y0)} і утворює з додатним напрямком осі $x$ кут ${kut}°. Знайди $l$.`,
    vidpovid: ch(l),
    nevidome: '$l$',
    pidkazka: `Спершу $k = \\operatorname{tg} ${kut}°$. Потім підстав координати A в $y = kx + l$.`,
    rozviazok: `k = tg ${kut}° = ${ch(k)}. Тоді l = y₀ − k · x₀, тобто l = ${ch(y0)} − ${dz(k)} · ${dz(x0)} = ${ch(l)}. Рівняння: ${kl(k, l, false)}.`,
  };
}

/** Три точки на одній прямій: знайти абсцису третьої (вправа 5.32). */
function tryTochky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const ux = r.krim(-3, 3, [0]);
    const uy = r.krim(-3, 3, [0]);
    if (nsd(ux, uy) !== 1) continue;
    const [s, t] = [r.krim(-3, 3, [0]), r.krim(-3, 3, [0])];
    if (s === t) continue;
    const A: [number, number] = [r.chyslo(-5, 5), r.chyslo(-5, 5)];
    const B: [number, number] = [A[0] + s * ux, A[1] + s * uy];
    const C: [number, number] = [A[0] + t * ux, A[1] + t * uy];
    if ([...B, ...C].some((v) => Math.abs(v) > 12)) continue;
    const [n, d] = skorotyty(B[1] - A[1], B[0] - A[0]);
    const kz = n < 0 ? `(${dribT(n, d)})` : dribT(n, d);
    return {
      pytannia: `За якого значення $a$ точки A${para(...A)}, B${para(...B)} і C(a; ${ch(C[1])}) лежать на одній прямій?`,
      vidpovid: ch(C[0]),
      nevidome: '$a$',
      pidkazka: 'Точки лежать на одній прямій, якщо кутовий коефіцієнт AB дорівнює кутовому коефіцієнту AC.',
      rozviazok: `Тут k = (${ch(B[1])} − ${dz(A[1])}) : (${ch(B[0])} − ${dz(A[0])}) = ${dribT(n, d)}. Для AC: (${ch(C[1])} − ${dz(A[1])}) : (a − ${dz(A[0])}) = ${dribT(n, d)}, тож a − ${dz(A[0])} = ${ch(C[1] - A[1])} : ${kz} = ${ch(C[0] - A[0])}, a = ${ch(C[0])}.`,
    };
  }
}

export default {
  rivni: ['перетин з осями, точка на прямій, кут нахилу', 'кутовий коефіцієнт, паралельні прямі', 'перетин прямих, паралельна через точку'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zOsiamy, nalezhyt, vypadky, kut])(r);
    if (riven === 2) return r.vybir([kZTochok, kZRivniannia, lZTochok, paralelni])(r);
    return r.vybir([peretyn, paralelnaCherez, pidKutom, tryTochky, (r: Vypadok) => paralelni(r, true)])(r);
  },
} satisfies Henerator;
