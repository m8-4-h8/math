// Числова функція, способи задання (Істер, алгебра 10, § 1): значення кусково-заданої функції (зокрема на межі шматків),
// значення з таблиці й графіка, чи є лінія графіком функції, скільки коренів має рівняння f(x) = a, область визначення
// з кількома умовами, тарифи («перші 3 км — 80 грн, далі 20 грн за кілометр»).
import { ch, skilky, uv, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import { chysloP, tekstPromizku } from '../promizhky.ts';
import { hrafikKuskiv, znachenniaNad, type Kusok } from '../kusky.ts';
import { tablychka } from '../malunky.ts';
import { hrafikSvg } from '../sitka.ts';

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

const plius = (b: number) => (b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
const perelik = (s: string[]) => (s.length > 1 ? `${s.slice(0, -1).join(', ')} і ${s[s.length - 1]}` : s[0]);

// ——— Кусково-задана функція ———

interface Shmatok {
  tex: string;
  f: (x: number) => number;
  /** Обчислення f(x) для формули: «(-3)^{2} - 5». */
  krok: (x: number) => string;
}

function shmatok(r: Vypadok, vyd: 'liniina' | 'kvadrat' | 'stala'): Shmatok {
  if (vyd === 'stala') {
    const c = r.krim(-9, 9, [0]);
    return { tex: tz(c), f: () => c, krok: () => tz(c) };
  }
  if (vyd === 'kvadrat') {
    const c = r.chyslo(-9, 9);
    return { tex: tex([c, 0, 1]), f: (x) => x * x + c, krok: (x) => `${vd(x)}^{2}${plius(c)}` };
  }
  const a = r.krim(-5, 5, [0]);
  const b = r.krim(-9, 9, [0]);
  return {
    tex: tex([b, a]),
    f: (x) => a * x + b,
    krok: (x) => `${a === 1 ? vd(x) : a === -1 ? `-${vd(x)}` : `${a} \\cdot ${vd(x)}`}${plius(b)}`,
  };
}

interface Kuskova {
  L: Shmatok;
  P: Shmatok;
  m: number;
  /** Межа належить лівому шматку (x ≤ m) чи правому (x ≥ m). */
  mezhaLiva: boolean;
  zapys: string;
}

function kuskova(r: Vypadok): Kuskova {
  for (;;) {
    const [v1, v2] = r.vybir([
      ['liniina', 'kvadrat'],
      ['kvadrat', 'liniina'],
      ['liniina', 'liniina'],
      ['stala', 'liniina'],
      ['kvadrat', 'stala'],
    ] as const);
    const [L, P] = [shmatok(r, v1), shmatok(r, v2)];
    const m = r.chyslo(-4, 4);
    if (L.tex === P.tex || L.f(m) === P.f(m)) continue;
    const mezhaLiva = r.shans();
    return { L, P, m, mezhaLiva, zapys: `f(x) = \\begin{cases} ${L.tex}, & x ${mezhaLiva ? '\\le' : '<'} ${tz(m)} \\\\ ${P.tex}, & x ${mezhaLiva ? '>' : '\\ge'} ${tz(m)} \\end{cases}` };
  }
}

function znachenniaKuskovoi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = kuskova(r);
    const x = r.krim(k.m - 6, k.m + 6, [k.m]);
    const livyi = x < k.m;
    const s = livyi ? k.L : k.P;
    const inshyi = livyi ? k.P : k.L;
    const v = s.f(x);
    if (Math.abs(x) > 8 || v === inshyi.f(x)) continue;
    const stala = s.krok(x) === tz(v);
    return {
      pytannia: `Функцію задано двома формулами. Знайди $f(${tz(x)})$.`,
      vyraz: `$${k.zapys}$`,
      vidpovid: ch(v),
      nevidome: `$f(${tz(x)})$`,
      pidkazka: `Спершу подивись, яку умову задовольняє число ${ch(x)}: воно менше чи більше за ${ch(k.m)}?`,
      rozviazok: `$${tz(x)} ${livyi ? '<' : '>'} ${tz(k.m)}$, тож беремо ${livyi ? 'перший' : 'другий'} рядок${stala ? `: там стале значення $${tz(v)}$` : ` і підставляємо $${tz(x)}$. Маємо $${s.krok(x)} = ${tz(v)}$`}.`,
    };
  }
}

function znachenniaNaMezhi(r: Vypadok): TrenZavdannia {
  const k = kuskova(r);
  const s = k.mezhaLiva ? k.L : k.P;
  const v = s.f(k.m);
  const stala = s.krok(k.m) === tz(v);
  return {
    pytannia: `Функцію задано двома формулами. Знайди $f(${tz(k.m)})$.`,
    vyraz: `$${k.zapys}$`,
    vidpovid: ch(v),
    nevidome: `$f(${tz(k.m)})$`,
    pidkazka: `Число ${ch(k.m)} стоїть на межі. У якій з двох умов знак нестрогий (≤ або ≥)?`,
    rozviazok: `Нестрогий знак — у ${k.mezhaLiva ? 'першому' : 'другому'} рядку: $x ${k.mezhaLiva ? '\\le' : '\\ge'} ${tz(k.m)}$. Число $${tz(k.m)}$ належить саме йому${
      stala ? `, а там стале значення $${tz(v)}$` : `. Маємо $${s.krok(k.m)} = ${tz(v)}$`
    }.`,
  };
}

/** f(x) = m: корінь кожного рядка перевіряємо на його умову. */
function rivnianniaKuskove(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.chyslo(-3, 3);
    // Лівий рядок: x² (корінь від'ємний або обидва), правий: лінійна.
    const c = r.chyslo(-6, 6);
    const n = r.chyslo(1, 6);
    const y = n * n + c;
    const a = r.krim(-4, 4, [0]);
    const xP = r.chyslo(-6, 9);
    const b = y - a * xP;
    if (b === 0 || Math.abs(b) > 20 || Math.abs(y) > 40) continue;
    const mezhaLiva = r.shans();
    const uLivomu = (x: number) => (mezhaLiva ? x <= m : x < m);
    const koreni = [...new Set([...[-n, n].filter(uLivomu), ...(uLivomu(xP) ? [] : [xP])])].sort((p, q) => p - q);
    // Цікаво, коли хоч один «корінь» доводиться відкинути.
    const vidkynuto = [...[-n, n].filter((x) => !uLivomu(x)), ...(uLivomu(xP) ? [xP] : [])];
    if (!koreni.length || !vidkynuto.length || koreni.some((x) => x === m) || vidkynuto.includes(m)) continue;
    const zapys = `f(x) = \\begin{cases} ${tex([c, 0, 1])}, & x ${mezhaLiva ? '\\le' : '<'} ${tz(m)} \\\\ ${tex([b, a])}, & x ${mezhaLiva ? '>' : '\\ge'} ${tz(m)} \\end{cases}`;
    const suma = koreni.reduce((s, x) => s + x, 0);
    const odyn = koreni.length === 1;
    const umL = `x ${mezhaLiva ? '\\le' : '<'} ${tz(m)}`;
    const umP = `x ${mezhaLiva ? '>' : '\\ge'} ${tz(m)}`;
    const pidkhodyt = [-n, n].filter(uLivomu);
    const persha =
      pidkhodyt.length === 2
        ? `обидва числа задовольняють умову $${umL}$`
        : pidkhodyt.length === 1
          ? `умову $${umL}$ задовольняє лише $${tz(pidkhodyt[0])}$`
          : `жодне не задовольняє умову $${umL}$`;
    return {
      pytannia: odyn ? `За якого значення $x$ значення функції дорівнює $${tz(y)}$?` : `Знайди суму всіх $x$, для яких $f(x) = ${tz(y)}$.`,
      vyraz: `$${zapys}$`,
      vidpovid: ch(suma),
      nevidome: odyn ? '$x$' : '',
      pidkazka: `Розв'яжи два рівняння: окремо для кожного рядка. Чи задовольняє кожен корінь умову свого рядка?`,
      rozviazok: `Перший рядок: $${tex([c, 0, 1])} = ${tz(y)}$, коли $x = ${n}$ або $x = -${n}$; ${persha}. Другий рядок: $${tex([b, a])} = ${tz(y)}$, коли $x = ${tz(xP)}$, і умова $${umP}$ ${uLivomu(xP) ? 'не виконується' : 'виконується'}. ${
        odyn ? `Підходить лише $x = ${tz(koreni[0])}$.` : `Підходять ${perelik(koreni.map((x) => `$${tz(x)}$`))}, їхня сума $${koreni.map((x, i) => (i ? vd(x) : tz(x))).join(' + ')} = ${tz(suma)}$.`
      }`,
    };
  }
}

// ——— Таблиця ———

function zTablytsi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x0 = r.chyslo(-3, 3);
    const krok = r.vybir([1, 1, 2]);
    const xs = [0, 1, 2, 3, 4].map((i) => x0 + i * krok);
    const ys = xs.map(() => r.chyslo(-6, 9));
    const i = r.chyslo(0, 4);
    const malunok = tablychka(xs, ys);
    if (r.shans(0.55)) {
      if (ys[i] === xs[i]) continue;
      return {
        malunok,
        pytannia: `Функцію задано таблицею. Знайди $f(${tz(xs[i])})$.`,
        vidpovid: ch(ys[i]),
        nevidome: `$f(${tz(xs[i])})$`,
        pidkazka: `У верхньому рядку знайди x = ${ch(xs[i])}. Значення функції стоїть під ним.`,
        rozviazok: `У верхньому рядку знаходимо $x = ${tz(xs[i])}$, під ним стоїть $${tz(ys[i])}$. Отже, $f(${tz(xs[i])}) = ${tz(ys[i])}$.`,
      };
    }
    if (ys.filter((y) => y === ys[i]).length !== 1 || ys[i] === xs[i]) continue;
    return {
      malunok,
      pytannia: `Функцію задано таблицею. За якого $x$ виконується $f(x) = ${tz(ys[i])}$?`,
      vidpovid: ch(xs[i]),
      nevidome: '$x$',
      pidkazka: 'Тепер відоме значення функції — нижній рядок. Що стоїть над ним?',
      rozviazok: `Шукаємо $${tz(ys[i])}$ у нижньому рядку, над ним стоїть $x = ${tz(xs[i])}$.`,
    };
  }
}

// ——— Графіки ———

type Vuzly = [number, number][];

const viknoDlia = (tochky: [number, number][]) => ({
  xMin: Math.min(-1, Math.min(...tochky.map((p) => p[0])) - 1),
  xMax: Math.max(1, Math.max(...tochky.map((p) => p[0])) + 1),
  yMin: Math.min(-1, Math.min(...tochky.map((p) => p[1])) - 1),
  yMax: Math.max(1, Math.max(...tochky.map((p) => p[1])) + 1),
});

/** Ламана з вузлами в кожному цілому x; сусідні значення різні. */
function lamana(r: Vypadok): Vuzly {
  for (;;) {
    const a = r.chyslo(-5, -2);
    const b = r.chyslo(2, 5);
    const vuzly: Vuzly = [[a, r.chyslo(-3, 4)]];
    for (let x = a + 1; x <= b; x++) {
      const y = vuzly[vuzly.length - 1][1] + r.vybir([-2, -1, 1, 2]);
      if (y < -3 || y > 5) break;
      vuzly.push([x, y]);
    }
    if (vuzly[vuzly.length - 1][0] === b) return vuzly;
  }
}

function zHrafika(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vuzly = lamana(r);
    const [x, y] = r.vybir(vuzly.slice(1, -1));
    if (x === 0 || x === y) continue;
    return {
      malunok: hrafikSvg(viknoDlia(vuzly), [{ vuzly, kintsi: true }], 'Графік функції y = f(x) на відрізку'),
      pytannia: `На малюнку — графік функції $y = f(x)$. Знайди $f(${tz(x)})$.`,
      vidpovid: ch(y),
      nevidome: `$f(${tz(x)})$`,
      pidkazka: `Знайди ${ch(x)} на осі x, від неї вертикально — до графіка, а звідти горизонтально — до осі y.`,
      rozviazok: `Над точкою $x = ${tz(x)}$ (або під нею) графік проходить через $(${tz(x)}; ${tz(y)})$, тож $f(${tz(x)}) = ${tz(y)}$.`,
    };
  }
}

function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vuzly = lamana(r);
    const a = r.chyslo(-2, 4);
    const xs: string[] = [];
    vuzly.forEach(([x, y], i) => {
      if (y === a) xs.push(`$x = ${tz(x)}$`);
      else if (i > 0 && (vuzly[i - 1][1] - a) * (y - a) < 0) xs.push(`між $${tz(vuzly[i - 1][0])}$ і $${tz(x)}$`);
    });
    if (xs.length > 5 || (xs.length === 0 && r.shans(0.7))) continue;
    const zPriamoiu = r.shans(0.4);
    const f: Kusok[] = vuzly.slice(1).map(([x, y], i) => {
      const [x0, y0] = vuzly[i];
      return { f: (t: number) => y0 + ((y - y0) * (t - x0)) / (x - x0), vid: x0, do_: x };
    });
    return {
      malunok: hrafikKuskiv(viknoDlia(vuzly), { kusky: f, horyzontali: zPriamoiu ? [a] : [], opys: `Графік функції y = f(x) на відрізку${zPriamoiu ? ` і пряма y = ${ch(a)}` : ''}` }),
      pytannia: `На малюнку — графік функції $y = f(x)$${zPriamoiu ? ` і пряма $y = ${tz(a)}$` : ''}. Скільки коренів має рівняння $f(x) = ${tz(a)}$?`,
      vidpovid: xs.length,
      pidkazka: zPriamoiu ? 'Порахуй спільні точки графіка і прямої.' : `Подумки проведи горизонтальну пряму y = ${ch(a)}. Скільки спільних точок вона має з графіком?`,
      rozviazok: xs.length
        ? `Пряма $y = ${tz(a)}$ і графік мають спільні точки: ${xs.join('; ')}. Коренів: ${xs.length}.`
        : `Пряма $y = ${tz(a)}$ не має з графіком спільних точок. Коренів: 0.`,
    };
  }
}

/** Графік з розривом у точці m: там один кружечок зафарбований, другий порожній. */
function rozryv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const m = r.chyslo(-2, 3);
    const [dl, dp] = [r.chyslo(2, 3), r.chyslo(2, 3)];
    const [y1, y2, y3, y4] = [r.chyslo(-3, 4), r.chyslo(-3, 4), r.chyslo(-3, 4), r.chyslo(-3, 4)];
    if (Math.abs(y2 - y3) < 2 || y1 === y2 || y3 === y4) continue;
    const liva = r.shans();
    const kusky: Kusok[] = [
      { f: (x) => y2 + ((y1 - y2) * (m - x)) / dl, vid: m - dl, do_: m, doVkl: liva },
      { f: (x) => y3 + ((y4 - y3) * (x - m)) / dp, vid: m, do_: m + dp, vidVkl: !liva, kolir: 1 },
    ];
    const v = liva ? y2 : y3;
    const inshe = liva ? y3 : y2;
    if (v === m) continue;
    return {
      malunok: hrafikKuskiv(viknoDlia([[m - dl, y1], [m, y2], [m, y3], [m + dp, y4]]), { kusky, opys: `Графік функції y = f(x), який має розрив у точці x = ${ch(m)}: один кружечок зафарбований, другий порожній` }),
      pytannia: `На малюнку — графік функції $y = f(x)$. Знайди $f(${tz(m)})$.`,
      vidpovid: ch(v),
      nevidome: `$f(${tz(m)})$`,
      pidkazka: 'Зафарбований кружечок належить графіку, порожній — ні.',
      rozviazok: `При $x = ${tz(m)}$ є два кружечки. Порожній, на висоті $${tz(inshe)}$, графіку не належить, а зафарбований — належить, тож $f(${tz(m)}) = ${tz(v)}$.`,
    };
  }
}

/** Чи є лінія графіком функції: вертикальна пряма має перетинати її не більше одного разу. */
function chyFunktsiia(r: Vypadok, zPidstupom = false): TrenZavdannia {
  const cx = r.chyslo(-2, 2);
  const cy = r.chyslo(0, 2);
  const kryva = (p: (t: number) => [number, number], t1: number, t2: number): [number, number][] => Array.from({ length: 121 }, (_, i) => p(t1 + ((t2 - t1) * i) / 120));
  let kusky: Kusok[] = [];
  let kryvi: [number, number][][] = [];
  const vyd = zPidstupom
    ? r.vybir(['skhidtsi', 'skhidtsiPomylka', 'pivkolo', 'pivkoloBik', 'kubichna', 'zmiika'] as const)
    : r.vybir(['parabola', 'kolo', 'parabolaBik', 'lamana', 'horyzontal', 'vertykal'] as const);
  if (vyd === 'parabola') {
    const z = r.shans() ? 1 : -1;
    kusky = [{ f: (x) => z * (x - cx) ** 2 + cy, vid: null, do_: null }];
  } else if (vyd === 'kolo') {
    const R = r.chyslo(2, 3);
    kryvi = [kryva((t) => [cx + R * Math.cos(t), cy + R * Math.sin(t)], 0, 2 * Math.PI)];
  } else if (vyd === 'parabolaBik') {
    const z = r.shans() ? 1 : -1;
    kryvi = [kryva((t) => [cx + (z * t * t) / 2, cy + t], -3, 3)];
  } else if (vyd === 'lamana') {
    const v = lamana(r);
    kryvi = [v];
  } else if (vyd === 'horyzontal') {
    const c = r.krim(-2, 4, [0]);
    kusky = [{ f: () => c, vid: null, do_: null }];
  } else if (vyd === 'vertykal') {
    const c = r.krim(-4, 4, [0]);
    kryvi = [[[c, -2.5], [c, 5.5]]];
  } else if (vyd === 'skhidtsi' || vyd === 'skhidtsiPomylka') {
    const [a, b] = [r.chyslo(-4, -3), r.chyslo(3, 4)];
    const m = r.chyslo(-1, 1);
    const [h1, h2] = r.rizni(2, -1, 4);
    const liva = r.shans();
    const pomylka = vyd === 'skhidtsiPomylka';
    kusky = [
      { f: () => h1, vid: a, do_: m, doVkl: pomylka || liva },
      { f: () => h2, vid: m, do_: b, vidVkl: pomylka || !liva },
    ];
  } else if (vyd === 'pivkolo') {
    const R = r.chyslo(2, 4);
    const z = r.shans() ? 1 : -1;
    kryvi = [kryva((t) => [cx + R * Math.cos(t), cy + z * R * Math.sin(t)], 0, Math.PI)];
  } else if (vyd === 'pivkoloBik') {
    const R = r.chyslo(2, 3);
    const z = r.shans() ? 1 : -1;
    kryvi = [kryva((t) => [cx + z * R * Math.cos(t), cy + R * Math.sin(t)], -Math.PI / 2, Math.PI / 2)];
  } else if (vyd === 'kubichna') {
    const z = r.shans() ? 1 : -1;
    kusky = [{ f: (x) => (z * ((x - cx) ** 3 - 4 * (x - cx))) / 3 + cy, vid: null, do_: null }];
  } else {
    // Та сама крива, повернута «на бік»: змійка.
    kryvi = [kryva((t) => [cx + (t ** 3 - 4 * t) / 2, cy + t], -2.5, 2.5)];
  }
  // Незалежно від виду: шукаємо цілий x, над яким щонайменше дві точки лінії.
  const poshuk = vyd === 'vertykal' ? undefined : [0, 1, -1, 2, -2, 3, -3, 4, -4].find((x) => znachenniaNad(x, kusky, kryvi).length > 1);
  const tak = vyd !== 'vertykal' && poshuk === undefined;
  const xV = vyd === 'vertykal' ? kryvi[0][0][0] : poshuk;
  const skilkyT = xV !== undefined && vyd !== 'vertykal' ? znachenniaNad(xV, kusky, kryvi).length : 0;
  return {
    malunok: hrafikKuskiv({ xMin: -5, xMax: 5, yMin: -3, yMax: 6 }, { kusky, kryvi, opys: 'Лінія на координатній площині' }),
    pytannia: 'Чи може ця лінія бути графіком функції $y = f(x)$?',
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Подумки веди вертикальну пряму зліва направо. Чи буває, що вона має з лінією більше ніж одну спільну точку?',
    rozviazok: tak
      ? vyd === 'skhidtsi'
        ? 'Кожна вертикальна пряма має з лінією не більше однієї спільної точки. Там, де сходинки «зустрічаються», лише один кружечок зафарбований. Отже, це графік функції.'
        : 'Кожна вертикальна пряма має з лінією не більше однієї спільної точки, тож кожному $x$ відповідає не більше одного $y$. Це графік функції.'
      : vyd === 'vertykal'
        ? `Одному $x = ${tz(xV!)}$ відповідає безліч значень $y$, тож це не графік функції.`
        : `Пряма $x = ${tz(xV!)}$ має з лінією ${skilky(skilkyT, 'спільну точку', 'спільні точки', 'спільних точок')}: одному $x$ відповідають кілька значень $y$. Це не графік функції.`,
  };
}

// ——— Область визначення з кількома умовами ———

const minusNesk = (b: number, vkl: boolean) => tekstPromizku({ vid: null, do_: b, vidVkl: false, doVkl: vkl });
const pliusNesk = (a: number, vkl: boolean) => tekstPromizku({ vid: a, do_: null, vidVkl: vkl, doVkl: false });
const mizh = (a: number, b: number, av: boolean, bv: boolean) => tekstPromizku({ vid: a, do_: b, vidVkl: av, doVkl: bv });
const naTex = (s: string) => s.replace(/−/g, '-').replace(/∞/g, '\\infty').replace(/∪/g, '\\cup');

function korinIZnamennyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(-7, 6);
    const b = r.krim(-6, 9, [0, a]);
    if (Math.abs(b - a) < 2 || a === 0) continue;
    const uOblasti = b > a;
    // Якщо «заборонене» число і так не проходить під корінь, виключати його вдруге не треба — це окрема пастка.
    if (!uOblasti && r.shans(0.6)) continue;
    const zapys = r.shans()
      ? `\\frac{\\sqrt{${tex([-a, 1])}}}{${tex([-b, 1])}}`
      : `\\sqrt{${tex([-a, 1])}} + \\frac{${r.chyslo(1, 9)}}{${tex([-b, 1])}}`;
    const dva = (p: number, q: number, vkl: boolean) => `${mizh(p, q, vkl, false)} ∪ ${pliusNesk(q, false)}`;
    const pravylna = uOblasti ? dva(a, b, true) : pliusNesk(a, true);
    const khybni = [
      ...(uOblasti ? [pliusNesk(a, true), dva(a, b, false)] : [pliusNesk(a, false), `${minusNesk(b, false)} ∪ ${pliusNesk(b, false)}`]),
      pliusNesk(b, false),
      `(−∞; ${chysloP(b)}) ∪ (${chysloP(b)}; +∞)`,
      ...(uOblasti ? [] : [`(−∞; ${chysloP(b)}) ∪ ${pliusNesk(a, true)}`]),
    ];
    return {
      pytannia: `Знайди область визначення функції $y = ${zapys}$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, khybni),
      pidkazka: 'Умов дві, і вони мають виконуватися разом: під коренем — невід\'ємне число, знаменник — не нуль.',
      rozviazok: `Під коренем: $${tex([-a, 1])} \\ge 0$, тож $x \\ge ${tz(a)}$. Знаменник: $${tex([-b, 1])} \\ne 0$, тож $x \\ne ${tz(b)}$. ${
        uOblasti ? `Обидві умови разом: $${naTex(pravylna)}$.` : `Число $${tz(b)}$ і так не задовольняє першу умову, тож $D = ${naTex(pravylna)}$.`
      }`,
    };
  }
}

function dvaKoreni(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(-7, 3);
  const b = a + r.chyslo(2, 9);
  const n = b - a + 1;
  const krai = (z: number) => (z === 0 ? 'x' : tex([-z, 1]));
  const druhyi = b === 0 ? '-x' : `${tz(b)} - x`;
  return {
    pytannia: `Скільки цілих чисел належить області визначення функції $y = \\sqrt{${krai(a)}} + \\sqrt{${druhyi}}$?`,
    vidpovid: n,
    pidkazka: 'Обидва вирази під коренями мають бути невід\'ємними. Знайди найменше й найбільше x.',
    rozviazok: `$${krai(a)} \\ge 0$, тож $x \\ge ${tz(a)}$. $${druhyi} \\ge 0$, тож $x \\le ${tz(b)}$. Разом: $[${tz(a)}; ${tz(b)}]$. Кінці входять, тож цілих чисел ${n}.`,
  };
}

function korinZTrychlena(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.chyslo(-7, 6);
    const q = p + r.chyslo(1, 8);
    const [b, c] = [-(p + q), p * q];
    if (Math.abs(c) > 30 || (b === 0 && c === 0)) continue;
    const vnyz = r.shans(0.4);
    const strohyi = r.shans(0.3);
    const tr = vnyz ? tex([-c, -b, -1]) : tex([c, b, 1]);
    const zovni = (vkl: boolean) => `${minusNesk(p, vkl)} ∪ ${pliusNesk(q, vkl)}`;
    const pravylna = vnyz ? mizh(p, q, !strohyi, !strohyi) : zovni(!strohyi);
    const khybni = [zovni(true), zovni(false), mizh(p, q, true, true), mizh(p, q, false, false), pliusNesk(q, !strohyi)];
    return {
      pytannia: `Знайди область визначення функції $y = ${strohyi ? `\\frac{${r.chyslo(1, 9)}}{\\sqrt{${tr}}}` : `\\sqrt{${tr}}`}$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, khybni),
      pidkazka: `Склади квадратну нерівність: вираз під коренем ${strohyi ? 'більший за нуль, бо корінь стоїть у знаменнику' : 'не менший від нуля'}. Куди напрямлені вітки параболи?`,
      rozviazok: `Потрібно $${tr} ${strohyi ? '>' : '\\ge'} 0$. Нулі тричлена: $${tz(p)}$ і $${tz(q)}$, вітки параболи напрямлені ${vnyz ? 'вниз, тож потрібні значення між нулями' : 'вгору, тож потрібні значення зовні нулів'}. $D = ${naTex(pravylna)}$${
        strohyi ? ' — кінці не входять, бо на нуль ділити не можна' : ''
      }.`,
    };
  }
}

// ——— Тарифи ———

interface Taryf {
  umova: (n: number, p: number, q: number) => string;
  /** «поїздка на 8 км», «прокат на 5 годин». */
  za: (x: number) => string;
  /** Питання про аргумент за відомою ціною. */
  skilky: (y: number) => string;
  od: string;
  n: [number, number];
  p: number[];
  q: number[];
}

const TARYFY: Taryf[] = [
  {
    umova: (n, p, q) => `Таксі: перші ${skilky(n, 'кілометр', 'кілометри', 'кілометрів')} коштують ${p} грн, а кожен наступний кілометр — ${q} грн.`,
    za: (x) => `поїздка на ${x} км`,
    skilky: (y) => `Поїздка коштувала ${y} грн. Скільки кілометрів проїхали?`,
    od: 'км',
    n: [2, 5],
    p: [80, 90, 100, 110, 120],
    q: [12, 15, 18, 20, 25],
  },
  {
    umova: (n, p, q) => `Прокат велосипеда: перші ${skilky(n, 'година', 'години', 'годин')} коштують ${p} грн, а кожна наступна година — ${q} грн.`,
    za: (x) => `прокат на ${skilky(x, 'годину', 'години', 'годин')}`,
    skilky: (y) => `За прокат заплатили ${y} грн. На скільки годин брали велосипед?`,
    od: 'год',
    n: [2, 4],
    p: [100, 120, 150, 160, 180],
    q: [30, 35, 40, 45, 50],
  },
  {
    umova: (n, p, q) => `Мобільний тариф: перші ${n} ГБ інтернету коштують ${p} грн на місяць, а кожен наступний гігабайт — ${q} грн.`,
    za: (x) => `місяць, у якому використали ${x} ГБ`,
    skilky: (y) => `За місяць заплатили ${y} грн. Скільки гігабайтів використали?`,
    od: 'ГБ',
    n: [5, 12],
    p: [120, 150, 180, 200, 250],
    q: [8, 10, 12, 15],
  },
];

function taryf(r: Vypadok): TrenZavdannia {
  const t = r.vybir(TARYFY);
  const [n, p, q] = [r.chyslo(...t.n), r.vybir(t.p), r.vybir(t.q)];
  const x = n + r.chyslo(2, 8);
  const y = p + q * (x - n);
  const vyd = r.vybir(['tsina', 'tsina', 'skilky', 'mensha'] as const);
  if (vyd === 'skilky')
    return {
      pytannia: `${t.umova(n, p, q)} ${t.skilky(y)}`,
      vidpovid: x,
      odynytsi: t.od,
      pidkazka: `Перші ${n} ${t.od} уже враховано ${uv(p)} ${p} грн. На що пішла решта грошей?`,
      rozviazok: `1) ${y} − ${p} = ${y - p} (грн) — понад перші ${n} ${t.od}; 2) ${y - p} : ${q} = ${x - n} (${t.od}); 3) ${n} + ${x - n} = ${x} (${t.od}).`,
    };
  if (vyd === 'mensha') {
    // Аргумент у межах першого шматка: ціна стала.
    const x1 = r.chyslo(1, n);
    return {
      pytannia: `${t.umova(n, p, q)} Скільки гривень коштує ${t.za(x1)}?`,
      vidpovid: p,
      odynytsi: 'грн',
      pidkazka: `${x1} ${t.od} — це більше чи не більше за ${n}?`,
      rozviazok: `${x1} не більше за ${n}, тож працює перша частина тарифу: стала ціна ${p} грн.`,
    };
  }
  return {
    pytannia: `${t.umova(n, p, q)} Скільки гривень коштує ${t.za(x)}?`,
    vidpovid: y,
    odynytsi: 'грн',
    pidkazka: `Скільки ${t.od} понад перші ${n}? За них платять окремо.`,
    rozviazok: `1) ${x} − ${n} = ${x - n} (${t.od}) — понад перші ${n}; 2) ${q} · ${x - n} = ${q * (x - n)} (грн); 3) ${p} + ${q * (x - n)} = ${y} (грн).`,
  };
}

export default {
  rivni: ['значення за формулою, таблицею і графіком', 'межа шматків, кілька умов', 'тарифи, рівняння f(x) = a, корінь із тричлена'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachenniaKuskovoi, znachenniaKuskovoi, zTablytsi, zHrafika, chyFunktsiia])(r);
    if (riven === 2) return r.vybir([znachenniaNaMezhi, rozryv, skilkyKoreniv, korinIZnamennyk, dvaKoreni, (v: Vypadok) => chyFunktsiia(v, true)])(r);
    return r.vybir([taryf, taryf, rivnianniaKuskove, korinZTrychlena])(r);
  },
} satisfies Henerator;
