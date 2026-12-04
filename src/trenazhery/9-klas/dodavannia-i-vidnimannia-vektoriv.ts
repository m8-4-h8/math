// Додавання та віднімання векторів (Істер, геометрія 9, § 8): сума й різниця за координатами і за малюнком на сітці,
// правило трикутника (зокрема ланцюжок із трьох векторів і різниця векторів зі спільним початком), паралелограм
// (сума й різниця сторін — діагональ), невідомий доданок, модуль суми (пастка — «сума модулів»), найменший модуль.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { vektorySvg } from '../vektory.ts';

type Para = [number, number];
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const dz = (v: number) => (v < 0 ? `(${ch(v)})` : ch(v));
const v = (t: string) => `$\\overrightarrow{${t}}$`;
/** Вектор з координатами у формулі: $\vec{a}(3; -4)$. */
const vk = (t: string, [x, y]: Para) => `$\\vec{${t}}(${x}; ${y})$`;
const zapyshy = (vid: string) => `Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
const BUKVY = 'ABCDKLMNPST'.split('');
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [9, 12, 15], [12, 9, 15]];

function vektor(r: Vypadok, m = 9): Para {
  for (;;) {
    const p: Para = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (p[0] !== 0 || p[1] !== 0) return p;
  }
}
/** Два вектори, серед координат яких є від'ємна (інакше надто просто). */
function dvaVektory(r: Vypadok, m = 9): [Para, Para] {
  for (;;) {
    const a = vektor(r, m);
    const b = vektor(r, m);
    if ([...a, ...b].some((t) => t < 0) && (a[0] !== b[0] || a[1] !== b[1])) return [a, b];
  }
}

// ——— Рівень 1 ———

function suma(r: Vypadok): TrenZavdannia {
  const [a, b] = dvaVektory(r);
  const vid = para(a[0] + b[0], a[1] + b[1]);
  return {
    pytannia: `Знайди координати вектора $\\vec{a} + \\vec{b}$, якщо ${vk('a', a)}, ${vk('b', b)}. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Додай окремо перші координати і окремо другі.',
    rozviazok: `$\\vec{a} + \\vec{b}$ = (${ch(a[0])} + ${dz(b[0])}; ${ch(a[1])} + ${dz(b[1])}) = ${vid}.`,
  };
}

function riznytsia(r: Vypadok): TrenZavdannia {
  const [a, b] = dvaVektory(r);
  const vid = para(a[0] - b[0], a[1] - b[1]);
  return {
    pytannia: `Знайди координати вектора $\\vec{a} - \\vec{b}$, якщо ${vk('a', a)}, ${vk('b', b)}. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Від кожної координати вектора a віднімай відповідну координату вектора b.',
    rozviazok:
      `$\\vec{a} - \\vec{b}$ = (${ch(a[0])} − ${dz(b[0])}; ${ch(a[1])} − ${dz(b[1])}) = ${vid}. ` +
      `Перевірка: $\\vec{b}$ + ${vid} = (${ch(b[0])} + ${dz(a[0] - b[0])}; ${ch(b[1])} + ${dz(a[1] - b[1])}) = ${para(...a)} — це $\\vec{a}$ ✓`,
  };
}

/** Правило трикутника з буквами: PQ + QR = PR (доданки можуть стояти в іншому порядку). */
function trykutnyk(r: Vypadok): TrenZavdannia {
  const [p, q, t] = r.peremishaty(BUKVY).slice(0, 3);
  const dodanky = r.shans() ? [p + q, q + t] : [q + t, p + q];
  const vid = p + t;
  return {
    pytannia: `Яким вектором можна замінити суму ${v(dodanky[0])} + ${v(dodanky[1])}?`,
    vidpovid: vid,
    varianty: r.peremishaty([vid, t + p, q + p, t + q]),
    pidkazka: `Знайди вектор, кінець якого — початок іншого. Сума йде від початку першого до кінця другого.`,
    rozviazok:
      `Від ${p} до ${q}, а потім від ${q} до ${t} — те саме, що одразу від ${p} до ${t}: ${v(p + q)} + ${v(q + t)} = ${v(vid)}.` +
      (dodanky[0] !== p + q ? ' Доданки можна переставляти.' : ''),
  };
}

// ——— Рівень 2 ———

/** Сума чи різниця векторів за малюнком на сітці без осей: рахуємо клітинки. */
function zMalunka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = vektor(r, 4);
    const b = vektor(r, 4);
    const minus = r.shans();
    const s: Para = minus ? [a[0] - b[0], a[1] - b[1]] : [a[0] + b[0], a[1] + b[1]];
    if (Math.abs(a[0]) + Math.abs(a[1]) < 3 || Math.abs(b[0]) + Math.abs(b[1]) < 3 || (s[0] === 0 && s[1] === 0)) continue;
    if (a[0] * b[1] - a[1] * b[0] === 0) continue; // колінеарні — малюнок нецікавий
    // a — від (0; 0), b — праворуч від a, щоб стрілки не перетиналися.
    const xb = Math.max(0, a[0]) + 2 - Math.min(0, b[0]);
    const B0: Para = [xb, r.chyslo(-1, 1)];
    const vid = para(...s);
    const z = minus ? '−' : '+';
    return {
      malunok: vektorySvg(
        [{ nazva: 'a', A: [0, 0], B: a, kolir: 1 }, { nazva: 'b', A: B0, B: [B0[0] + b[0], B0[1] + b[1]], kolir: 2 }],
        'Клітчаста сітка, на ній вектори a і b.',
      ),
      pytannia: `Сторона клітинки — $1$. Знайди координати вектора $\\vec{a} ${minus ? '-' : '+'} \\vec{b}$: праворуч і вгору — плюс, ліворуч і вниз — мінус. ${zapyshy(vid)}`,
      vidpovid: vid,
      pidkazka: 'Спершу запиши координати кожного вектора: на скільки клітинок він зсуває по горизонталі й по вертикалі.',
      rozviazok: `$\\vec{a}$${para(...a)}, $\\vec{b}$${para(...b)}. $\\vec{a} ${minus ? '-' : '+'} \\vec{b}$ = (${ch(a[0])} ${z} ${dz(b[0])}; ${ch(a[1])} ${z} ${dz(b[1])}) = ${vid}.`,
    };
  }
}

/** Паралелограм: сума чи різниця двох сторін-векторів — діагональ. */
const P_KOORD: Para[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const NAZVY_P = [['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['M', 'N', 'P', 'K'], ['P', 'S', 'T', 'K']];

function paralelohramSvg(b: string[]) {
  const pts: Para[] = [[30, 140], [214, 140], [254, 40], [70, 40]];
  const [cx, cy] = [142, 90];
  let s = `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="var(--ill-1)" fill-opacity="0.08" stroke="var(--ill-ink)" stroke-width="2.2"/>`;
  pts.forEach(([x, y], i) => {
    const d = Math.hypot(x - cx, y - cy);
    s += `<text x="${(x + ((x - cx) / d) * 16).toFixed(1)}" y="${(y + ((y - cy) / d) * 16 + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ill-ink)">${b[i]}</text>`;
  });
  return `<svg viewBox="0 0 284 180" width="284" height="180" role="img" aria-label="Паралелограм ${b.join('')}.">${s}</svg>`;
}

function paralelohram(r: Vypadok): TrenZavdannia {
  const b = r.vybir(NAZVY_P);
  const vershyna = (p: Para) => P_KOORD.findIndex((k) => k[0] === p[0] && k[1] === p[1]);
  const vek = (i: number, j: number): Para => [P_KOORD[j][0] - P_KOORD[i][0], P_KOORD[j][1] - P_KOORD[i][1]];
  const storony: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [1, 0], [2, 1], [3, 2], [0, 3]];
  const n = (i: number, j: number) => b[i] + b[j];
  for (;;) {
    const X = r.vybir(storony);
    const Y = r.vybir(storony);
    const minus = r.shans();
    const [vx, vy] = [vek(...X), vek(...Y)];
    const res: Para = minus ? [vx[0] - vy[0], vx[1] - vy[1]] : [vx[0] + vy[0], vx[1] + vy[1]];
    if (Math.abs(res[0]) !== 1 || Math.abs(res[1]) !== 1) continue; // відповідь — діагональ, вона в паралелограмі одна
    // Доданок Z (Y або −Y), відкладений від кінця X: Z'.
    const z: Para = minus ? [-vy[0], -vy[1]] : vy;
    const kinetsX = X[1];
    const kinetsZ = vershyna([P_KOORD[kinetsX][0] + z[0], P_KOORD[kinetsX][1] + z[1]]);
    if (kinetsZ < 0) continue;
    const vid = n(X[0], kinetsZ);
    const diahonali = [n(0, 2), n(2, 0), n(1, 3), n(3, 1)];
    const Zn = minus ? n(Y[1], Y[0]) : n(Y[0], Y[1]);
    const Zp = n(kinetsX, kinetsZ);
    let roz = `${v(n(...X))} ${minus ? '−' : '+'} ${v(n(...Y))}`;
    if (minus) roz += ` = ${v(n(...X))} + ${v(Zn)}`;
    if (Zn !== Zp) roz += ` = ${v(n(...X))} + ${v(Zp)} (бо ${v(Zn)} = ${v(Zp)} — протилежні сторони)`;
    roz += ` = ${v(vid)} за правилом трикутника.`;
    return {
      malunok: paralelohramSvg(b),
      pytannia: `${b.join('')} — паралелограм. Який вектор дорівнює ${v(n(...X))} ${minus ? '−' : '+'} ${v(n(...Y))}?`,
      vidpovid: vid,
      varianty: r.peremishaty(diahonali),
      pidkazka: minus
        ? 'Відняти вектор — те саме, що додати протилежний. Потім заміни доданок рівним вектором, щоб він починався в кінці першого.'
        : 'Заміни другий вектор рівним йому (протилежна сторона паралелограма), щоб він починався в кінці першого, — і скористайся правилом трикутника.',
      rozviazok: roz,
    };
  }
}

/** a + b = c: знайти b (пастка — c + a замість c − a). */
function nevidomyiDodanok(r: Vypadok): TrenZavdannia {
  const [a, c] = dvaVektory(r);
  const b: Para = [c[0] - a[0], c[1] - a[1]];
  const vid = para(...b);
  return {
    pytannia: `Відомо, що $\\vec{a} + \\vec{b} = \\vec{c}$, ${vk('a', a)}, ${vk('c', c)}. Знайди координати вектора $\\vec{b}$. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: 'Невідомий доданок дорівнює сумі мінус відомий доданок: від c віднімай a.',
    rozviazok:
      `$\\vec{b} = \\vec{c} - \\vec{a}$ = (${ch(c[0])} − ${dz(a[0])}; ${ch(c[1])} − ${dz(a[1])}) = ${vid}. ` +
      `Перевірка: (${ch(a[0])} + ${dz(b[0])}; ${ch(a[1])} + ${dz(b[1])}) = ${para(...c)} ✓`,
  };
}

/** Модуль суми чи різниці (пастка — додати модулі). */
function modulSumy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q, m] = r.vybir(TRIIKY);
    const s: Para = [p * (r.shans() ? 1 : -1), q * (r.shans() ? 1 : -1)];
    const a = vektor(r, 8);
    const minus = r.shans();
    const b: Para = minus ? [a[0] - s[0], a[1] - s[1]] : [s[0] - a[0], s[1] - a[1]];
    if (Math.abs(b[0]) > 12 || Math.abs(b[1]) > 12 || (b[0] === 0 && b[1] === 0)) continue;
    const z = minus ? '−' : '+';
    const tt = `\\vec{a} ${minus ? '-' : '+'} \\vec{b}`;
    const t = `$${tt}$`;
    return {
      pytannia: `Дано ${vk('a', a)} і ${vk('b', b)}. Знайди модуль вектора ${t}.`,
      vyraz: `$|${tt}|$ =`,
      vidpovid: m,
      pidkazka: `Спершу знайди координати вектора ${t}, а потім його модуль. ${minus ? 'Модуль різниці не дорівнює різниці модулів.' : 'Модуль суми не дорівнює сумі модулів.'}`,
      rozviazok:
        `${t} = (${ch(a[0])} ${z} ${dz(b[0])}; ${ch(a[1])} ${z} ${dz(b[1])}) = ${para(...s)}; ` +
        `$|${tt}|$ = √(${dz(s[0])}² + ${dz(s[1])}²) = √(${p * p} + ${q * q}) = √${m * m} = ${m}.`,
    };
  }
}

// ——— Рівень 3 ———

/** Ланцюжок з трьох векторів у переставленому порядку або різниця векторів зі спільним початком. */
function lantsiuzhok(r: Vypadok): TrenZavdannia {
  const [p, q, s, t] = r.peremishaty(BUKVY).slice(0, 4);
  if (r.shans()) {
    const dodanky = r.peremishaty([p + q, q + s, s + t]);
    const vid = p + t;
    return {
      pytannia: `Яким вектором можна замінити суму ${dodanky.map(v).join(' + ')}?`,
      vidpovid: vid,
      varianty: r.peremishaty([vid, t + p, p + s, q + t]),
      pidkazka: 'Розстав доданки так, щоб кінець кожного вектора був початком наступного.',
      rozviazok: `${v(p + q)} + ${v(q + s)} + ${v(s + t)} = ${v(p + s)} + ${v(s + t)} = ${v(vid)}: шлях ${p} → ${q} → ${s} → ${t} веде з ${p} у ${t}.`,
    };
  }
  const vid = s + q;
  return {
    pytannia: `Яким вектором можна замінити різницю ${v(p + q)} − ${v(p + s)}?`,
    vidpovid: vid,
    varianty: r.peremishaty([vid, q + s, p + q, s + p]),
    pidkazka: 'У векторів спільний початок. Різниця йде від кінця другого вектора до кінця першого.',
    rozviazok: `Різниця векторів зі спільним початком ${p} іде від кінця від'ємника (${s}) до кінця зменшуваного (${q}): ${v(p + q)} − ${v(p + s)} = ${v(vid)}. Перевірка: ${v(p + s)} + ${v(vid)} = ${v(p + q)} ✓`,
  };
}

/** Координати суми AB + BC (= AC) або різниці AB − AC (= CB) за трьома точками. */
function tryTochky(r: Vypadok): TrenZavdannia {
  const A = vektor(r, 8);
  const B = vektor(r, 8);
  const C = vektor(r, 8);
  if ((A[0] === B[0] && A[1] === B[1]) || (A[0] === C[0] && A[1] === C[1]) || (B[0] === C[0] && B[1] === C[1])) return tryTochky(r);
  const [p, q, s] = r.vybir([['A', 'B', 'C'], ['M', 'N', 'K'], ['P', 'Q', 'R']]);
  const minus = r.shans();
  const [poch, kin, nazva] = minus ? [C, B, s + q] : [A, C, p + s];
  const vid = para(kin[0] - poch[0], kin[1] - poch[1]);
  const vyraz = minus ? `${v(p + q)} − ${v(p + s)}` : `${v(p + q)} + ${v(q + s)}`;
  return {
    pytannia: `Дано точки ${p}${para(...A)}, ${q}${para(...B)}, ${s}${para(...C)}. Знайди координати вектора ${vyraz}. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: minus
      ? `Різниця векторів зі спільним початком ${p} — це вектор ${s}${q}.`
      : `За правилом трикутника ${p}${q} + ${q}${s} = ${p}${s}.`,
    rozviazok: `${vyraz} = ${v(nazva)} = (${ch(kin[0])} − ${dz(poch[0])}; ${ch(kin[1])} − ${dz(poch[1])}) = ${vid}.`,
  };
}

/** За якого x (або y) модуль суми трьох векторів найменший (Істер, вправа 8.20). */
function naimenshyi(r: Vypadok): TrenZavdannia {
  const [a, b] = dvaVektory(r, 6);
  const c = r.chyslo(-6, 6);
  const poX = r.shans();
  const [i, j] = poX ? [0, 1] : [1, 0];
  const sI = a[i] + b[i];
  const sJ = a[j] + b[j] + c;
  if (sJ === 0) return naimenshyi(r);
  const bukva = poX ? 'x' : 'y';
  const cT = poX ? `$\\vec{c}(x; ${c})$` : `$\\vec{c}(${c}; y)$`;
  const vidpovid = -sI;
  const sumaI = `${ch(a[i])} + ${dz(b[i])} + ${bukva}`;
  const cooI = `${ch(sI)} + ${bukva}`;
  return {
    pytannia: `Дано ${vk('a', a)}, ${vk('b', b)}, ${cT}. За якого значення $${bukva}$ модуль вектора $\\vec{a} + \\vec{b} + \\vec{c}$ найменший?`,
    nevidome: `$${bukva}$`,
    vidpovid,
    pidkazka: `Запиши координати суми через $${bukva}$. Квадрат числа найменший, коли саме число дорівнює нулю.`,
    rozviazok:
      `Сума: ${poX ? `(${sumaI}; ${ch(a[j])} + ${dz(b[j])} + ${dz(c)})` : `(${ch(a[j])} + ${dz(b[j])} + ${dz(c)}; ${sumaI})`}, тобто ` +
      `${poX ? `(${cooI}; ${ch(sJ)})` : `(${ch(sJ)}; ${cooI})`}. Модуль — корінь із суми квадратів координат; другий доданок під коренем ` +
      `сталий, а перший, квадрат числа «${cooI}», найменший (нуль), коли ${bukva} = ${ch(vidpovid)}.`,
  };
}

export default {
  rivni: ['сума й різниця за координатами, правило трикутника', 'малюнок, паралелограм, невідомий доданок, модуль суми', 'ланцюжки векторів, три точки, найменший модуль'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([suma, riznytsia, trykutnyk])(r);
    if (riven === 2) return r.vybir([zMalunka, paralelohram, nevidomyiDodanok, modulSumy])(r);
    return r.vybir([lantsiuzhok, tryTochky, naimenshyi, paralelohram, modulSumy])(r);
  },
} satisfies Henerator;
