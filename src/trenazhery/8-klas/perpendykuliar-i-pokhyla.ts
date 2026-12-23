// Перпендикуляр і похила: похила, перпендикуляр чи проєкція за двома іншими, порівняння похилих за проєкціями; дві похилі
// з однієї точки (основи по різні боки або по один бік від перпендикуляра), рівні похилі, кут 30°; рівняння за різницею
// чи відношенням проєкцій або похилих, щогла з двома тросами.
import { type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { type PokhyliOpts, pokhyli, pokhyliZruchni } from '../pokhyli.ts';

type Chotyry = [string, string, string, string];
/** Точка, основа перпендикуляра, основи похилих. */
const LITERY: Chotyry[] = [
  ['A', 'H', 'B', 'C'],
  ['M', 'O', 'K', 'P'],
  ['S', 'O', 'A', 'B'],
  ['D', 'E', 'K', 'L'],
];
const sm = (n: number) => `${n} см`;
const kv = (n: number) => n * n;
const korin = (n: number) => `$\\sqrt{${kv(n)}} = ${n}$`;

/** Один перпендикуляр і кілька похилих до нього: [перпендикуляр, [проєкція, похила]…]. */
const SPILNI: [number, [number, number][]][] = [
  [8, [[6, 10], [15, 17]]],
  [12, [[5, 13], [9, 15], [16, 20], [35, 37]]],
  [15, [[8, 17], [20, 25], [36, 39]]],
  [16, [[12, 20], [30, 34]]],
  [20, [[15, 25], [21, 29], [48, 52]]],
  [24, [[7, 25], [10, 26], [18, 30], [32, 40], [45, 51]]],
  [21, [[20, 29], [28, 35]]],
  [30, [[16, 34], [40, 50]]],
  [36, [[15, 39], [27, 45], [48, 60]]],
  [40, [[9, 41], [30, 50], [42, 58]]],
  [28, [[21, 35], [45, 53]]],
  [9, [[12, 15], [40, 41]]],
  [6, [[8, 10]]],
  [4, [[3, 5]]],
  [10, [[24, 26]]],
];
/** Одна похила: перпендикуляр h, проєкція p, похила c. */
function odna(r: Vypadok) {
  const [h, sp] = r.vybir(SPILNI);
  const [p, c] = r.vybir(sp);
  return { h, p, c };
}
/**
 * Дві різні похилі з однієї точки. Перша проєкція — p1, друга — p2; менша не конче перша.
 * `malunok` — що підписати на малюнку: беремо лише числа, для яких усі підписи вміщаються.
 */
type Dvi = { h: number; p1: number; c1: number; p2: number; c2: number };
function dvi(r: Vypadok, max = 60, malunok?: (v: Dvi) => PokhyliOpts): Dvi {
  for (;;) {
    const [h, sp] = r.vybir(SPILNI);
    if (sp.length < 2) continue;
    const [x, y] = r.peremishaty(sp).slice(0, 2);
    // Дуже різні проєкції не вміщаються на малюнку.
    if (Math.max(x[0], y[0]) > 4 * Math.min(x[0], y[0]) || x[0] + y[0] > max) continue;
    const v = { h, p1: x[0], c1: x[1], p2: y[0], c2: y[1] };
    if (!malunok || pokhyliZruchni(malunok(v))) return v;
  }
}
const umova = ([A, H, B]: Chotyry) => `З точки ${A} до прямої проведено перпендикуляр ${A}${H} і похилу ${A}${B}.`;
const umova2 = ([A, H, B, C]: Chotyry, odynBik: boolean) =>
  `З точки ${A} до прямої проведено перпендикуляр ${A}${H} і похилі ${A}${B} та ${A}${C}. Точки ${B} і ${C} лежать по ${odynBik ? 'один бік' : 'різні боки'} від точки ${H}.`;

// ——— Рівень 1 ———

function odnaPokhyla(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B] = l;
  const { h, p, c } = odna(r);
  const typ = r.chyslo(0, 2);
  const [nh, np, nc] = [A + H, H + B, A + B];
  const pid = [
    { AH: sm(h), HB: sm(p), AB: '?' },
    { AH: sm(h), HB: '?', AB: sm(c) },
    { AH: '?', HB: sm(p), AB: sm(c) },
  ][typ];
  const dano = [`${nh} = ${sm(h)}, ${np} = ${sm(p)}`, `${nc} = ${sm(c)}, ${nh} = ${sm(h)}`, `${nc} = ${sm(c)}, ${np} = ${sm(p)}`][typ];
  const sh = [nc, np, nh][typ];
  return {
    pytannia: `${umova(l)} ${dano}. Знайди ${typ === 0 ? `похилу ${nc}` : typ === 1 ? `проєкцію похилої ${np}` : `перпендикуляр ${nh}`}.`,
    malunok: pokhyli({ h, hb: p, odynBik: r.shans(), litery: l, pidpysy: pid }),
    vidpovid: [c, p, h][typ],
    odynytsi: 'см',
    pidkazka: `Трикутник ${A}${H}${B} прямокутний, похила ${nc} — гіпотенуза, а ${nh} і ${np} — катети. ${typ ? 'Шукаємо катет.' : 'Шукаємо гіпотенузу.'}`,
    rozviazok:
      typ === 0
        ? `${sh}² дорівнює ${h}² + ${p}² = ${kv(h)} + ${kv(p)} = ${kv(c)}. ${korin(c)}, тож ${sh} = ${c} см.`
        : typ === 1
          ? `${sh}² дорівнює ${c}² − ${h}² = ${kv(c)} − ${kv(h)} = ${kv(p)}. ${korin(p)}, тож ${sh} = ${p} см.`
          : `${sh}² дорівнює ${c}² − ${p}² = ${kv(c)} − ${kv(p)} = ${kv(h)}. ${korin(h)}, тож ${sh} = ${h} см.`,
  };
}

/** Яка похила (або проєкція) довша? */
function yakaDovsha(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B, C] = l;
  const zaProektsiiamy = r.shans();
  const rivni = r.shans(0.2);
  const [x, y] = rivni ? Array(2).fill(r.chyslo(4, 15)) : r.rizni(2, 4, 16);
  // Коли дано похилі, їхні довжини мають бути більші за перпендикуляр; малюнка немає — форму не вгадати.
  const [dano1, dano2, z1, z2] = zaProektsiiamy ? [H + B, H + C, A + B, A + C] : [A + B, A + C, H + B, H + C];
  const vidp = x === y ? 'однакові' : x > y ? z1 : z2;
  return {
    pytannia: `З точки ${A} до прямої проведено перпендикуляр ${A}${H} і похилі ${A}${B} та ${A}${C}. ${dano1} = ${sm(x)}, ${dano2} = ${sm(y)}. ${zaProektsiiamy ? 'Яка похила довша' : 'Яка проєкція довша'}: ${z1} чи ${z2}?`,
    vidpovid: vidp,
    varianty: [z1, z2, 'однакові'],
    pidkazka: zaProektsiiamy ? 'Що довша проєкція, то довша похила: перпендикуляр у них спільний.' : 'Довша похила має довшу проєкцію, рівні похилі — рівні проєкції.',
    rozviazok:
      x === y
        ? `${dano1} і ${dano2} рівні, тож і ${z1} дорівнює ${z2}.`
        : `${Math.max(x, y)} > ${Math.min(x, y)}. Довшій ${zaProektsiiamy ? 'проєкції відповідає довша похила' : 'похилій відповідає довша проєкція'}. Це ${vidp}.`,
  };
}

function yakyiProektsiia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B, C] = l;
  const { h, p1, p2 } = dvi(r);
  const persha = r.shans();
  const odynBik = r.shans(0.4);
  return {
    pytannia: `З точки ${A} до прямої проведено перпендикуляр ${A}${H} і похилі ${A}${B} та ${A}${C}. Який відрізок — проєкція похилої ${A}${persha ? B : C}?`,
    malunok: pokhyli({ h, hb: p1, hc: p2, odynBik, litery: l }),
    vidpovid: H + (persha ? B : C),
    varianty: r.peremishaty([H + B, H + C, B + C]),
    pidkazka: 'Проєкція лежить на прямій: від основи перпендикуляра до основи похилої.',
    rozviazok: `Основа перпендикуляра — ${H}, основа похилої ${A}${persha ? B : C} — точка ${persha ? B : C}. Проєкція — відрізок ${H}${persha ? B : C}.`,
  };
}

// ——— Рівень 2 ———

/** Перпендикуляр і дві похилі → відстань між їхніми основами. */
function vidstanMizhOsnovamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B, C] = l;
  const odynBik = r.shans();
  const mal = (v: Dvi): PokhyliOpts => ({ h: v.h, hb: v.p1, hc: v.p2, odynBik, litery: l, pidpysy: { AH: sm(v.h), AB: sm(v.c1), AC: sm(v.c2), BC: '?' } });
  const v = dvi(r, 60, mal);
  const { h, p1, c1, p2, c2 } = v;
  const [bil, men] = [Math.max(p1, p2), Math.min(p1, p2)];
  return {
    pytannia: `${umova2(l, odynBik)} ${A}${H} = ${sm(h)}, ${A}${B} = ${sm(c1)}, ${A}${C} = ${sm(c2)}. Знайди відстань ${B}${C} між основами похилих.`,
    malunok: pokhyli(mal(v)),
    vidpovid: odynBik ? bil - men : p1 + p2,
    odynytsi: 'см',
    pidkazka: `Знайди обидві проєкції ${H}${B} і ${H}${C}. Точки ${B} і ${C} — по ${odynBik ? 'один бік, тож проєкції накладаються: відніми' : 'різні боки, тож проєкції додай'}.`,
    rozviazok: `${H}${B}: ${c1}² − ${h}² = ${kv(c1)} − ${kv(h)} = ${kv(p1)}, ${korin(p1)}. ${H}${C}: ${c2}² − ${h}² = ${kv(c2)} − ${kv(h)} = ${kv(p2)}, ${korin(p2)}. ${odynBik ? `Основи по один бік: ${bil} − ${men} = ${bil - men}` : `Основи по різні боки: ${p1} + ${p2} = ${p1 + p2}`} см.`,
  };
}

/** Похила й обидві проєкції → друга похила. */
function druhaPokhyla(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B, C] = l;
  const odynBik = r.shans(0.35);
  const mal = (v: Dvi): PokhyliOpts => ({ h: v.h, hb: v.p1, hc: v.p2, odynBik, litery: l, pidpysy: { AB: sm(v.c1), AC: '?', HB: sm(v.p1), HC: sm(v.p2) } });
  const v = dvi(r, 60, mal);
  const { h, p1, c1, p2, c2 } = v;
  return {
    pytannia: `З точки ${A} до прямої проведено перпендикуляр ${A}${H} і похилі ${A}${B} та ${A}${C}. ${A}${B} = ${sm(c1)}, ${H}${B} = ${sm(p1)}, ${H}${C} = ${sm(p2)}. Знайди ${A}${C}.`,
    malunok: pokhyli(mal(v)),
    vidpovid: c2,
    odynytsi: 'см',
    pidkazka: `Обидві похилі мають спільний перпендикуляр ${A}${H}. Спершу знайди його з трикутника ${A}${H}${B}.`,
    rozviazok: `${A}${H}: ${c1}² − ${p1}² = ${kv(c1)} − ${kv(p1)} = ${kv(h)}, ${korin(h)}. ${A}${C}: ${h}² + ${p2}² = ${kv(h)} + ${kv(p2)} = ${kv(c2)}, ${korin(c2)}. Отже, ${A}${C} = ${c2} см.`,
  };
}

function rivniPokhyli(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B, C] = l;
  const naVysotu = r.shans();
  const mal = (v: { h: number; p: number; c: number }): PokhyliOpts => ({
    h: v.h, hb: v.p, hc: v.p, rivni: true, litery: l,
    pidpysy: { AB: sm(v.c), AC: sm(v.c), ...(naVysotu ? { AH: '?', BC: sm(2 * v.p) } : { AH: sm(v.h), BC: '?' }) },
  });
  let v = odna(r);
  while (!pokhyliZruchni(mal(v))) v = odna(r);
  const { h, p, c } = v;
  if (naVysotu)
    return {
      pytannia: `З точки ${A} до прямої проведено рівні похилі ${A}${B} і ${A}${C} по ${sm(c)}. Відстань між їхніми основами ${B}${C} = ${sm(2 * p)}. Знайди відстань від точки ${A} до прямої.`,
      malunok: pokhyli(mal(v)),
      vidpovid: h,
      odynytsi: 'см',
      pidkazka: `Рівні похилі мають рівні проєкції, тож ${H} — середина ${B}${C}.`,
      rozviazok: `${H}${B} дорівнює ${2 * p} : 2 = ${p} см. ${c}² − ${p}² = ${kv(c)} − ${kv(p)} = ${kv(h)}. ${korin(h)}, тож відстань ${h} см.`,
    };
  return {
    pytannia: `З точки ${A} до прямої проведено рівні похилі ${A}${B} і ${A}${C} по ${sm(c)}. Відстань від точки ${A} до прямої — ${sm(h)}. Знайди відстань ${B}${C} між основами похилих.`,
    malunok: pokhyli(mal(v)),
    vidpovid: 2 * p,
    odynytsi: 'см',
    pidkazka: 'Рівні похилі мають рівні проєкції. Знайди одну проєкцію й подвій її.',
    rozviazok: `${H}${B}: ${c}² − ${h}² = ${kv(c)} − ${kv(h)} = ${kv(p)}, ${korin(p)}. ${H}${C} така сама. ${B}${C} дорівнює 2 · ${p} = ${2 * p} см.`,
  };
}

/** Кут 30° між похилою і прямою: перпендикуляр — половина похилої; 60° — проєкція — половина похилої. */
function kut30(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, H, B] = l;
  const x = r.chyslo(3, 20);
  const g = r.vybir([30, 60, 45]);
  if (g === 45)
    return {
      pytannia: `${umova(l)} Похила утворює з прямою кут 45°, ${A}${H} = ${sm(x)}. Знайди проєкцію ${H}${B}.`,
      vidpovid: x,
      odynytsi: 'см',
      pidkazka: `Знайди другий гострий кут трикутника ${A}${H}${B}. Який це трикутник?`,
      rozviazok: `Другий гострий кут: 90° − 45° = 45°. Кути рівні, тож трикутник ${A}${H}${B} рівнобедрений: ${H}${B} = ${A}${H} = ${x} см.`,
    };
  const [nk, nazva] = g === 30 ? [A + H, 'перпендикуляр'] : [H + B, 'проєкцію'];
  const pryamo = r.shans();
  return {
    pytannia: `${umova(l)} Похила утворює з прямою кут ${g}°. ${pryamo ? `${A}${B} = ${sm(2 * x)}. Знайди ${nazva} ${nk}.` : `${nk} = ${sm(x)}. Знайди похилу ${A}${B}.`}`,
    vidpovid: pryamo ? x : 2 * x,
    odynytsi: 'см',
    pidkazka: `${g === 30 ? `Кут ${B} дорівнює 30°, проти нього лежить ${A}${H}.` : `Кут ${A} дорівнює 90° − 60° = 30°, проти нього лежить ${H}${B}.`} Катет проти кута 30° — половина гіпотенузи.`,
    rozviazok: `${nk} — катет проти кута 30°, він удвічі менший за гіпотенузу ${A}${B}: ${pryamo ? `${2 * x} : 2 = ${x}` : `${x} · 2 = ${2 * x}`} см.`,
  };
}

// ——— Рівень 3 ———

/** Дві похилі й різниця проєкцій. */
function riznytsiaProektsii(r: Vypadok): TrenZavdannia {
  const { h, p1, c1, p2, c2 } = dvi(r, 80);
  const [m, n] = p1 < p2 ? [{ p: p1, c: c1 }, { p: p2, c: c2 }] : [{ p: p2, c: c2 }, { p: p1, c: c1 }];
  const d = n.p - m.p;
  const lis = kv(n.c) - kv(m.c); // c₂² − c₁² = 2dx + d²
  const perpendykuliar = r.shans();
  return {
    pytannia: `З точки до прямої проведено дві похилі — ${sm(m.c)} і ${sm(n.c)}. Проєкція однієї з них на ${sm(d)} довша за проєкцію другої. Знайди ${perpendykuliar ? 'відстань від точки до прямої' : 'меншу проєкцію'}.`,
    vidpovid: perpendykuliar ? h : m.p,
    odynytsi: 'см',
    pidkazka: `Познач меншу проєкцію x, тоді більша x + ${d}. Квадрат перпендикуляра запиши двічі — з кожного трикутника — і прирівняй.`,
    rozviazok: `${m.c}² − x² = ${n.c}² − (x + ${d})². ${kv(m.c)} − x² = ${kv(n.c)} − x² − ${2 * d}x − ${kv(d)}, звідси ${2 * d}x = ${kv(n.c)} − ${kv(m.c)} − ${kv(d)} = ${lis - kv(d)}, x дорівнює ${lis - kv(d)} : ${2 * d} = ${m.p}.${perpendykuliar ? ` Перпендикуляр: ${m.c}² − ${m.p}² = ${kv(h)}, ${korin(h)}, тобто ${h} см.` : ''}`,
  };
}

/** Проєкції відносяться як u : v. */
const VIDNOSHENNIA: [number, number, number, number, number][] = [
  // менша проєкція, похила, більша проєкція, похила, перпендикуляр
  [6, 10, 15, 17, 8], [5, 13, 9, 15, 12], [5, 13, 16, 20, 12], [9, 15, 16, 20, 12], [8, 17, 20, 25, 15], [12, 20, 30, 34, 16],
  [15, 25, 21, 29, 20], [7, 25, 18, 30, 24], [10, 26, 18, 30, 24], [18, 30, 32, 40, 24], [7, 25, 10, 26, 24], [20, 29, 28, 35, 21], [16, 34, 40, 50, 30],
];
const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : a);
function vidnoshenniaProektsii(r: Vypadok): TrenZavdannia {
  const [p1, c1, p2, c2, h] = r.vybir(VIDNOSHENNIA);
  const x = nsd(p1, p2);
  const [u, v] = [p1 / x, p2 / x];
  const riznytsia = kv(c2) - kv(c1);
  return {
    pytannia: `З точки до прямої проведено похилі ${sm(c1)} і ${sm(c2)}. Їхні проєкції відносяться як ${u} : ${v}. Знайди відстань від точки до прямої.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: `Познач проєкції ${u}x і ${v}x. Квадрат перпендикуляра однаковий для обох трикутників.`,
    rozviazok: `${kv(c1)} − ${kv(u)}x² = ${kv(c2)} − ${kv(v)}x², звідси ${kv(v) - kv(u)}x² = ${riznytsia}, x² дорівнює ${riznytsia} : ${kv(v) - kv(u)} = ${kv(x)}, x = ${x}. Менша проєкція ${u} · ${x} = ${p1} см. ${c1}² − ${p1}² = ${kv(c1)} − ${kv(p1)} = ${kv(h)}. ${korin(h)}, тож відстань ${h} см.`,
  };
}

/** Проєкції відомі, одна похила на d довша за другу. */
function riznytsiaPokhylykh(r: Vypadok): TrenZavdannia {
  const { p1, c1, p2, c2 } = dvi(r, 80);
  const [m, n] = p1 < p2 ? [{ p: p1, c: c1 }, { p: p2, c: c2 }] : [{ p: p2, c: c2 }, { p: p1, c: c1 }];
  const d = n.c - m.c;
  const prava = kv(n.p) - kv(m.p) - kv(d);
  return {
    pytannia: `З точки до прямої проведено дві похилі, одна на ${sm(d)} довша за другу. Їхні проєкції — ${sm(m.p)} і ${sm(n.p)}. Знайди довжину меншої похилої.`,
    vidpovid: m.c,
    odynytsi: 'см',
    pidkazka: `Познач меншу похилу x, тоді більша x + ${d}. Менша похила має меншу проєкцію. Квадрат перпендикуляра запиши двічі.`,
    rozviazok: `x² − ${m.p}² = (x + ${d})² − ${n.p}². x² − ${kv(m.p)} = x² + ${2 * d}x + ${kv(d)} − ${kv(n.p)}, звідси ${2 * d}x = ${kv(n.p)} − ${kv(m.p)} − ${kv(d)} = ${prava}, x дорівнює ${prava} : ${2 * d} = ${m.c}.`,
  };
}

/** Щогла з двома тросами: відстань між кріпленнями на землі. */
function shchohla(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { h, p1, c1, p2, c2 } = dvi(r);
    if (h > 40 || c1 > 52 || c2 > 52) continue;
    const odynBik = r.shans(0.35);
    const vidp = odynBik ? Math.abs(p1 - p2) : p1 + p2;
    return {
      pytannia: `Верхівку щогли заввишки ${h} м тримають два троси завдовжки ${c1} м і ${c2} м. Їх закріпили на землі на одній прямій з основою щогли, по ${odynBik ? 'один бік' : 'різні боки'} від неї. Яка відстань між кріпленнями?`,
      vidpovid: vidp,
      odynytsi: 'м',
      pidkazka: 'Щогла — перпендикуляр, троси — похилі. Намалюй їх і знайди проєкції обох тросів.',
      rozviazok: `Проєкції тросів: ${c1}² − ${h}² = ${kv(p1)}, ${korin(p1)} і ${c2}² − ${h}² = ${kv(p2)}, ${korin(p2)}. ${odynBik ? `Кріплення по один бік: ${Math.max(p1, p2)} − ${Math.min(p1, p2)} = ${vidp}` : `Кріплення по різні боки: ${p1} + ${p2} = ${vidp}`} м.`,
    };
  }
}

export default {
  rivni: ['похила, проєкція, перпендикуляр', 'дві похилі з однієї точки, кут 30°', 'рівняння за двома похилими'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([odnaPokhyla, odnaPokhyla, odnaPokhyla, yakaDovsha, yakyiProektsiia])(r);
    if (riven === 2) return r.vybir([vidstanMizhOsnovamy, vidstanMizhOsnovamy, druhaPokhyla, rivniPokhyli, kut30])(r);
    return r.vybir([riznytsiaProektsii, riznytsiaProektsii, vidnoshenniaProektsii, riznytsiaPokhylykh, shchohla])(r);
  },
} satisfies Henerator;
