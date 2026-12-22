// Вписані та описані чотирикутники: протилежні кути вписаного (разом 180°) і протилежні сторони описаного (рівні суми)
// за малюнком; чи можна описати чи вписати коло, які фігури підходять завжди, периметр, вписана трапеція; відношення
// кутів і сторін, трапеція з вписаним колом, відрізки дотичних, кути між діагоналлю і сторонами.
import { type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { kolo, opysanyiABCD, vpysanyiABCD } from '../kolo.ts';

const TN = ['Так', 'Ні'];
type Chotyry = [string, string, string, string];
const LITERY: Chotyry[] = [
  ['A', 'B', 'C', 'D'],
  ['K', 'L', 'M', 'N'],
  ['M', 'N', 'P', 'K'],
  ['E', 'F', 'K', 'L'],
];
/** Букви точок дотику, яких немає серед вершин. */
const DOTYKU: Chotyry = ['R', 'S', 'T', 'Q'];

/** Вписаний чотирикутник з кутами A і B; підписи кутів — за номером вершини. */
function malunokVpysanyi(l: Chotyry, kutA: number, kutB: number, pidpysy: (string | undefined)[], povorot = 0) {
  const g = Object.values(vpysanyiABCD(kutA, kutB, povorot));
  return kolo({
    tsentr: '',
    tochkaTsentru: false,
    kolirKola: 3,
    naKoli: Object.fromEntries(l.map((b, i) => [b, g[i]])),
    mnohokutnyk: l,
    kuty: pidpysy.flatMap((p, i) => (p ? [{ v: l[i], a: l[(i + 3) % 4], b: l[(i + 1) % 4], pidpys: p }] : [])),
  });
}

/** Описаний чотирикутник за відрізками дотичних; підписи сторін AB, BC, CD, DA. */
function malunokOpysanyi(l: Chotyry, t: number[], pidpysy: (string | undefined)[]) {
  const o = opysanyiABCD(t, DOTYKU);
  return kolo({
    tsentr: '',
    tochkaTsentru: false,
    kolirKola: 3,
    opysanyi: { ...o, vershyny: [l[3], l[2], l[1], l[0]] },
    bezLiter: DOTYKU,
    vidrizky: pidpysy.map((p, i) => ({ a: l[i], b: l[(i + 1) % 4], k: 1, pidpys: p })),
    H: 230,
  });
}

const kut = (l: Chotyry, i: number) => `∠${l[i]}`;
const storona = (l: Chotyry, i: number) => `${l[i]}${l[(i + 1) % 4]}`;

/** Кути вписаного чотирикутника A і B: малюнок не надто витягнутий, жоден не прямий. */
function kutyAB(r: Vypadok): [number, number] {
  for (;;) {
    const [a, b] = [r.krim(58, 122, [90]), r.krim(58, 122, [90])];
    if (a + b >= 130 && a + b <= 230 && a !== b && a + b !== 180) return [a, b];
  }
}
/** Відрізки дотичних з вершин A, B, C, D. */
const dotychni = (r: Vypadok) => [r.chyslo(2, 7), r.chyslo(2, 7), r.chyslo(2, 7), r.chyslo(2, 7)];
const storony = (t: number[]) => t.map((x, i) => x + t[(i + 1) % 4]);

// ——— Рівень 1 ———

/** Відомий кут — знайти протилежний; інколи дано ще й сусідній, зайвий кут. */
function protylezhnyiKut(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [a, b] = kutyAB(r);
  const kuty = [a, b, 180 - a, 180 - b];
  const i = r.chyslo(0, 3);
  const j = (i + 2) % 4;
  const zaivyi = r.shans(0.4) ? (i + 1) % 4 : -1;
  return {
    pytannia: `Чотирикутник ${l.join('')} вписано в коло, ${kut(l, i)} = ${kuty[i]}°${zaivyi >= 0 ? `, ${kut(l, zaivyi)} = ${kuty[zaivyi]}°` : ''}. Знайди ${kut(l, j)}.`,
    malunok: malunokVpysanyi(l, a, b, [0, 1, 2, 3].map((x) => (x === i || x === zaivyi ? `${kuty[x]}°` : x === j ? '?' : undefined)), r.chyslo(-30, 30)),
    vidpovid: kuty[j],
    odynytsi: '°',
    pidkazka: `Який кут лежить навпроти кута ${l[j]}? Протилежні кути вписаного чотирикутника разом дають 180°.`,
    rozviazok: `Кути ${l[i]} і ${l[j]} — протилежні. ${kut(l, j)} дорівнює 180° − ${kuty[i]}° = ${kuty[j]}°.`,
  };
}

/** Три сторони описаного чотирикутника — знайти четверту. */
function chetvertaStorona(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const t = dotychni(r);
  const s = storony(t);
  const i = r.chyslo(0, 3);
  const [n, p, d] = [(i + 1) % 4, (i + 2) % 4, (i + 3) % 4]; // p — навпроти шуканої, n і d — друга пара
  const dano = [0, 1, 2, 3].filter((x) => x !== i).map((x) => `${storona(l, x)} = ${s[x]} см`);
  return {
    pytannia: `Чотирикутник ${l.join('')} описано навколо кола. ${dano.join(', ')}. Знайди ${storona(l, i)}.`,
    malunok: malunokOpysanyi(l, t, s.map((x, j) => (j === i ? '?' : `${x} см`))),
    vidpovid: s[i],
    odynytsi: 'см',
    pidkazka: `Яка сторона лежить навпроти ${storona(l, i)}? Суми протилежних сторін описаного чотирикутника рівні.`,
    rozviazok: `Пари протилежних сторін: ${storona(l, i)} і ${storona(l, p)}, ${storona(l, n)} і ${storona(l, d)}. Сума другої пари: ${s[n]} + ${s[d]} = ${s[n] + s[d]} см, перша пара дає стільки само. ${storona(l, i)} дорівнює ${s[n] + s[d]} − ${s[p]} = ${s[i]} см.`,
  };
}

/** Два сусідні кути вписаного — знайти один з двох інших (лише текст). */
function dvaKuty(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [a, b] = kutyAB(r);
  const kuty = [a, b, 180 - a, 180 - b];
  const i = r.chyslo(0, 3);
  const n = (i + 1) % 4;
  const j = r.shans() ? (i + 2) % 4 : (i + 3) % 4;
  const para = (j + 2) % 4;
  return {
    pytannia: `Вершини чотирикутника ${l.join('')} лежать на колі. ${kut(l, i)} = ${kuty[i]}°, ${kut(l, n)} = ${kuty[n]}°. Знайди ${kut(l, j)}.`,
    vidpovid: kuty[j],
    odynytsi: '°',
    pidkazka: `Назва ${l.join('')} — це обхід по колу. Через одну букву від ${l[j]} стоїть ${l[para]}: це протилежна вершина.`,
    rozviazok: `Протилежний до кута ${l[j]} — кут ${l[para]}. ${kut(l, j)} дорівнює 180° − ${kuty[para]}° = ${kuty[j]}°.`,
  };
}

// ——— Рівень 2 ———

/** Чотири кути по порядку: чи можна описати коло? Пастка — 180° дають сусідні кути. */
function chyVpysanyi(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [a, b] = kutyAB(r);
  const typ = r.vybir(['tak', 'tak', 'susidni', 'inshi'] as const);
  let k: number[];
  if (typ === 'tak') k = [a, b, 180 - a, 180 - b];
  else if (typ === 'susidni') k = [a, 180 - a, b, 180 - b]; // як у трапеції: 180° дають сусідні
  else {
    const z = 5 * r.chyslo(1, 4) * (r.shans() ? 1 : -1);
    k = [a, b, 180 - a + z, 180 - b - z];
  }
  const s1 = k[0] + k[2];
  const tak = s1 === 180;
  return {
    pytannia: `Кути чотирикутника ${l.join('')}: ${l.map((_, i) => `${kut(l, i)} = ${k[i]}°`).join(', ')}. Чи можна описати навколо нього коло?`,
    vidpovid: tak ? 'Так' : 'Ні',
    varianty: TN,
    pidkazka: `Додай протилежні кути: ${l[0]} і ${l[2]}.`,
    rozviazok: tak
      ? `Протилежні кути ${l[0]} і ${l[2]}: ${k[0]}° + ${k[2]}° = 180°. Тоді й ${k[1]}° + ${k[3]}° = 180°. Коло описати можна.`
      : `Протилежні кути ${l[0]} і ${l[2]}: ${k[0]}° + ${k[2]}° = ${s1}°, а не 180°. Коло описати не можна.${typ === 'susidni' ? ` 180° дають сусідні кути ${l[0]} і ${l[1]}, але це не та пара.` : ''}`,
  };
}

/** Чотири сторони по порядку: чи можна вписати коло? Пастка — рівні суми сусідніх сторін. */
function chyOpysanyi(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const typ = r.vybir(['tak', 'tak', 'susidni', 'inshi'] as const);
  for (;;) {
    const s = storony(dotychni(r));
    if (typ === 'susidni') [s[1], s[2]] = [s[2], s[1]]; // тепер AB + BC = CD + DA
    if (typ === 'inshi') s[r.chyslo(0, 3)] += r.vybir([1, 2, 3]);
    const [s1, s2] = [s[0] + s[2], s[1] + s[3]];
    if ((typ === 'tak') !== (s1 === s2)) continue;
    if (Math.max(...s) >= s1 + s2 - Math.max(...s)) continue; // такий чотирикутник має існувати
    const tak = s1 === s2;
    return {
      pytannia: `Сторони чотирикутника ${l.join('')}: ${l.map((_, i) => `${storona(l, i)} = ${s[i]} см`).join(', ')}. Чи можна вписати в нього коло?`,
      vidpovid: tak ? 'Так' : 'Ні',
      varianty: TN,
      pidkazka: `Порівняй суми протилежних сторін: ${storona(l, 0)} + ${storona(l, 2)} і ${storona(l, 1)} + ${storona(l, 3)}.`,
      rozviazok:
        `Протилежні сторони: ${s[0]} + ${s[2]} = ${s1} см і ${s[1]} + ${s[3]} = ${s2} см. ` +
        (tak ? 'Суми рівні — коло вписати можна.' : 'Суми різні — коло вписати не можна.') +
        (typ === 'susidni' ? ` Рівні суми мають сусідні сторони, а це не та пара.` : ''),
    };
  }
}

// Підказки до тверджень: ознака, яку треба перевірити.
const OPYSATY = 'Описати коло навколо чотирикутника можна, коли його протилежні кути разом дають 180°.';
const VPYSATY = 'Вписати коло в чотирикутник можна, коли суми його протилежних сторін рівні.';
const YAKI = 'Згадай правило: яка саме пара в ньому — сусідня чи протилежна — і що про неї сказано?';
/** Твердження про фігури й правила: так чи ні. */
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const vypadky: [string, boolean, string, string][] = [
    ['Навколо будь-якого прямокутника можна описати коло.', true, OPYSATY, 'Протилежні кути по 90°, разом 180°.'],
    ['Навколо будь-якого паралелограма можна описати коло.', false, OPYSATY, 'Протилежні кути паралелограма рівні, тож 180° вони дають, лише якщо обидва по 90°, — тоді це прямокутник.'],
    ['Навколо ромба з кутом 60° можна описати коло.', false, OPYSATY, 'Протилежні кути ромба рівні: 60° + 60° = 120°, а не 180°.'],
    ['Навколо будь-якої рівнобічної трапеції можна описати коло.', true, OPYSATY, 'Кути при основі рівні, а при бічній стороні разом 180°, тож і протилежні разом дають 180°.'],
    ['Навколо прямокутної трапеції можна описати коло.', false, OPYSATY, 'Кути при одній бічній стороні — по 90°, при другій — гострий і тупий. Прямий і гострий разом менші за 180°.'],
    ['У будь-який ромб можна вписати коло.', true, VPYSATY, 'Усі сторони рівні, тож суми протилежних сторін теж рівні.'],
    ['У будь-який квадрат можна вписати коло.', true, VPYSATY, 'Усі сторони рівні, тож суми протилежних сторін теж рівні.'],
    ['У прямокутник зі сторонами 5 см і 8 см можна вписати коло.', false, VPYSATY, 'Суми протилежних сторін: 5 + 5 = 10 см і 8 + 8 = 16 см. Вони різні.'],
    ['У будь-який паралелограм можна вписати коло.', false, VPYSATY, 'Протилежні сторони рівні, тож суми 2a і 2b рівні, лише якщо a = b, — тоді це ромб.'],
    ['Навколо квадрата можна описати коло, і в нього можна вписати коло.', true, 'Перевір обидві умови: для протилежних кутів і для протилежних сторін.', 'Протилежні кути по 90°, а всі сторони рівні — виконуються обидві ознаки.'],
    ['Навколо будь-якого чотирикутника можна описати коло.', false, OPYSATY, 'Лише якщо сума протилежних кутів дорівнює 180°. Завжди це вдається тільки для трикутника.'],
    ['Протилежні кути вписаного чотирикутника рівні.', false, YAKI, 'Вони разом дають 180°. Рівні вони, лише якщо обидва прямі.'],
    ['В описаному чотирикутнику суми сусідніх сторін рівні.', false, YAKI, 'Рівні суми протилежних сторін, а не сусідніх.'],
  ];
  const [tekst, tak, pidkazka, poiasn] = r.vybir(vypadky);
  return {
    pytannia: `Чи правильне твердження? ${tekst}`,
    vidpovid: tak ? 'Так' : 'Ні',
    varianty: TN,
    pidkazka,
    rozviazok: poiasn,
  };
}

/** Периметр описаного чотирикутника і сума двох протилежних сторін. */
function perymetr(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(dotychni(r));
  const i = r.chyslo(0, 1);
  const [x, y] = [s[i], s[i + 2]];
  const P = 2 * (x + y);
  const [X, Y] = [storona(l, i), storona(l, i + 2)];
  const typ = r.chyslo(1, 3);
  const pidkazka = 'Суми протилежних сторін рівні, тож кожна з двох сум — половина периметра.';
  if (typ === 1)
    return {
      pytannia: `Чотирикутник ${l.join('')} описано навколо кола. ${X} = ${x} см, ${Y} = ${y} см. Знайди периметр.`,
      vidpovid: P,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${X} і ${Y} — протилежні сторони, їхня сума: ${x} + ${y} = ${x + y} см. Друга пара дає стільки само. Периметр: 2 · ${x + y} = ${P} см.`,
    };
  if (typ === 2)
    return {
      pytannia: `Периметр чотирикутника ${l.join('')}, описаного навколо кола, дорівнює ${P} см. ${X} = ${x} см. Знайди ${Y}.`,
      vidpovid: y,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${X} і ${Y} — протилежні сторони. Їхня сума — половина периметра: ${P} : 2 = ${x + y} см. ${Y} дорівнює ${x + y} − ${x} = ${y} см.`,
    };
  return {
    pytannia: `Периметр чотирикутника ${l.join('')}, описаного навколо кола, дорівнює ${P} см. Знайди суму ${X} + ${Y}.`,
    vidpovid: x + y,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${X} і ${Y} — протилежні сторони, їхня сума — половина периметра: ${P} : 2 = ${x + y} см.`,
  };
}

/** Трапеція, вписана в коло, — рівнобічна. */
function vpysanaTrapetsiia(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(48, 82);
  const [vidomyi, shukanyi] = r.vybir([['A', 'D'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['D', 'B']] as const);
  const hostryi = (v: string) => v === 'A' || v === 'D';
  const znach = (v: string) => (hostryi(v) ? a : 180 - a);
  const protylezhni = (vidomyi === 'A' && shukanyi === 'C') || (vidomyi === 'B' && shukanyi === 'D') || (vidomyi === 'D' && shukanyi === 'B');
  // Третій кут, через який ідемо: разом із відомим — при бічній стороні, разом із шуканим — навпроти.
  const mizh = { A: 'B', B: 'A' }[vidomyi as 'A' | 'B'];
  return {
    pytannia: `Трапецію ABCD з основами AD і BC вписано в коло, ∠${vidomyi} = ${znach(vidomyi)}°. Знайди ∠${shukanyi}.`,
    malunok: malunokVpysanyi(['A', 'B', 'C', 'D'], a, 180 - a, ['A', 'B', 'C', 'D'].map((v) => (v === vidomyi ? `${znach(v)}°` : v === shukanyi ? '?' : undefined))),
    vidpovid: znach(shukanyi),
    odynytsi: '°',
    pidkazka: protylezhni ? `Кути ${vidomyi} і ${shukanyi} — протилежні.` : `Спершу знайди кут ${mizh}: разом з кутом ${vidomyi} він дає 180° (кути при бічній стороні).`,
    rozviazok: protylezhni
      ? `Протилежні кути вписаного чотирикутника разом дають 180°: ∠${shukanyi} дорівнює 180° − ${znach(vidomyi)}° = ${znach(shukanyi)}°.`
      : `Кути при бічній стороні: ∠${mizh} дорівнює 180° − ${znach(vidomyi)}° = ${180 - znach(vidomyi)}°. Кут ${shukanyi} протилежний до ${mizh}: 180° − ${180 - znach(vidomyi)}° = ${znach(shukanyi)}°. Кути при основі рівні — вписана трапеція рівнобічна.`,
  };
}

// ——— Рівень 3 ———

/** ∠A : ∠B : ∠C = m : n : p, знайти кут. */
function vidnoshenniaKutiv(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  for (;;) {
    const [m, n, p] = [r.chyslo(1, 7), r.chyslo(1, 7), r.chyslo(1, 7)];
    if (180 % (m + p) || m === p || (m === n && n === p)) continue;
    const x = 180 / (m + p);
    const k = [m * x, n * x, p * x, 180 - n * x];
    if (Math.min(...k) < 25 || Math.max(...k) > 155) continue;
    const j = r.chyslo(0, 3);
    const zv = [`${m}x`, `${n}x`, `${p}x`].map((t) => t.replace(/^1x/, 'x'));
    const osnova = `Нехай кути ${l[0]}, ${l[1]}, ${l[2]} дорівнюють ${zv.join(', ')}. ${l[0]} і ${l[2]} — протилежні: ${zv[0]} + ${zv[2]} = 180°, ${m + p}x = 180°, звідки x = ${x}°.`;
    return {
      pytannia: `Чотирикутник ${l.join('')} вписано в коло, ${kut(l, 0)} : ${kut(l, 1)} : ${kut(l, 2)} = ${m} : ${n} : ${p}. Знайди ${kut(l, j)}.`,
      vidpovid: k[j],
      odynytsi: '°',
      pidkazka: `Познач кути ${zv.join(', ')}. Які два з них разом дають 180°?`,
      rozviazok:
        `${osnova} ` +
        (j < 3
          ? `${kut(l, j)} дорівнює ${[m, n, p][j]} · ${x}° = ${k[j]}°.`
          : `${kut(l, 1)} дорівнює ${n} · ${x}° = ${k[1]}°, а ${kut(l, 3)} — 180° − ${k[1]}° = ${k[3]}°.`),
    };
  }
}

/** AB : BC : CD = m : n : p і периметр — знайти сторону. */
function vidnoshenniaStorin(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  for (;;) {
    const [m, n, p] = [r.chyslo(1, 7), r.chyslo(1, 7), r.chyslo(1, 7)];
    const q = m + p - n; // частини четвертої сторони
    const [naim, naib] = [Math.min(m, n, p, q), Math.max(m, n, p, q)];
    if (q < 1 || naib > 5 * naim || (m === n && n === p)) continue;
    const x = r.chyslo(2, 6);
    const P = 2 * (m + p) * x;
    if (P > 80) continue;
    const zv = [`${m}x`, `${n}x`, `${p}x`].map((t) => t.replace(/^1x/, 'x'));
    return {
      pytannia: `Чотирикутник ${l.join('')} описано навколо кола. ${storona(l, 0)} : ${storona(l, 1)} : ${storona(l, 2)} = ${m} : ${n} : ${p}, периметр — ${P} см. Знайди ${storona(l, 3)}.`,
      vidpovid: q * x,
      odynytsi: 'см',
      pidkazka: `${storona(l, 0)} і ${storona(l, 2)} — протилежні сторони, їхня сума — половина периметра.`,
      rozviazok: `${storona(l, 0)} = ${zv[0]}, ${storona(l, 1)} = ${zv[1]}, ${storona(l, 2)} = ${zv[2]}. ${zv[0]} + ${zv[2]} — половина периметра: ${P} : 2 = ${P / 2} см. Отже, ${m + p}x = ${P / 2}, x = ${x}. ${storona(l, 1)} дорівнює ${n} · ${x} = ${n * x} см, а ${storona(l, 3)} — ${P / 2} − ${n * x} = ${q * x} см.`,
    };
  }
}

/** Рівнобічна трапеція, у яку вписано коло: бічна сторона — півсума основ. */
function trapetsiiaZKolom(r: Vypadok): TrenZavdannia {
  const [t1, t2] = r.rizni(2, 2, 9).sort((a, b) => a - b); // відрізки дотичних з вершин меншої й більшої основи
  const [b, a, c] = [2 * t1, 2 * t2, t1 + t2];
  const typ = r.chyslo(1, 3);
  if (typ === 1)
    return {
      pytannia: `У рівнобічну трапецію з основами ${b} см і ${a} см вписано коло. Знайди бічну сторону.`,
      malunok: malunokOpysanyi(['A', 'B', 'C', 'D'], [t2, t1, t1, t2], ['?', `${b} см`, '?', `${a} см`]),
      vidpovid: c,
      odynytsi: 'см',
      pidkazka: 'Сума основ дорівнює сумі бічних сторін, а бічні сторони рівні.',
      rozviazok: `Сума основ: ${b} + ${a} = ${a + b} см. Дві рівні бічні сторони разом дають стільки само, тож одна: ${a + b} : 2 = ${c} см.`,
    };
  if (typ === 2)
    return {
      pytannia: `У рівнобічну трапецію вписано коло. Бічна сторона дорівнює ${c} см, менша основа — ${b} см. Знайди більшу основу.`,
      vidpovid: a,
      odynytsi: 'см',
      pidkazka: 'Сума основ дорівнює сумі двох бічних сторін.',
      rozviazok: `Бічні сторони разом: 2 · ${c} = ${2 * c} см. Основи разом — стільки само. Більша основа: ${2 * c} − ${b} = ${a} см.`,
    };
  return {
    pytannia: `У рівнобічну трапецію вписано коло. Периметр трапеції — ${4 * c} см. Знайди бічну сторону.`,
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: 'Дві бічні сторони разом — половина периметра.',
    rozviazok: `Сума бічних сторін дорівнює сумі основ, тобто половині периметра: ${4 * c} : 2 = ${2 * c} см. Бічні сторони рівні: ${2 * c} : 2 = ${c} см.`,
  };
}

/** Відрізки дотичних з чотирьох вершин — периметр або сторона. */
function vidrizkyDotychnykh(r: Vypadok): TrenZavdannia {
  const t = dotychni(r);
  const s = t[0] + t[1] + t[2] + t[3];
  const [V, D] = [['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N']];
  const umova = `Коло, вписане в чотирикутник ABCD, дотикається до сторін AB, BC, CD, DA у точках K, L, M, N. ${t.map((x, i) => `${V[i]}${D[i]} = ${x} см`).join(', ')}.`;
  // З вершини i виходять рівні відрізки до точок дотику на двох її сторонах; підписуємо лише відомий.
  const malunok = kolo({
    tsentr: '',
    tochkaTsentru: false,
    kolirKola: 3,
    opysanyi: opysanyiABCD(t),
    vidrizky: t.flatMap((x, i) => [
      { a: V[i], b: D[i], k: 1, rysky: i + 1, pidpys: `${x}` },
      { a: V[i], b: D[(i + 3) % 4], k: 1, rysky: i + 1 },
    ]),
    H: 240,
  });
  if (r.shans()) {
    const i = r.chyslo(0, 3);
    const j = (i + 1) % 4;
    return {
      pytannia: `${umova} Знайди сторону ${V[i]}${V[j]}.`,
      malunok,
      vidpovid: t[i] + t[j],
      odynytsi: 'см',
      pidkazka: `Сторону ${V[i]}${V[j]} точка дотику ${D[i]} ділить на два відрізки дотичних: з вершини ${V[i]} і з вершини ${V[j]}.`,
      rozviazok: `Відрізки дотичних з однієї вершини рівні: ${V[j]}${D[i]} = ${V[j]}${D[j]} = ${t[j]} см. Сторона ${V[i]}${V[j]} дорівнює ${t[i]} + ${t[j]} = ${t[i] + t[j]} см.`,
    };
  }
  return {
    pytannia: `${umova} Знайди периметр чотирикутника.`,
    malunok,
    vidpovid: 2 * s,
    odynytsi: 'см',
    pidkazka: 'Відрізки дотичних з однієї вершини рівні, тож кожен з них входить у периметр двічі.',
    rozviazok: `З кожної вершини виходять два рівні відрізки дотичних. Сума чотирьох різних: ${t.join(' + ')} = ${s} см. Периметр: 2 · ${s} = ${2 * s} см.`,
  };
}

/** Діагональ ділить кут вписаного чотирикутника на дві частини — знайти протилежний кут. */
function zDiahonalliu(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [A, B, C, D] = l;
  for (;;) {
    const [x, y] = [r.chyslo(22, 68), r.chyslo(22, 68)];
    if (x + y < 60 || x + y > 120 || x + y === 90 || x === y) continue;
    return {
      pytannia: `Чотирикутник ${l.join('')} вписано в коло. Діагональ ${B}${D} ділить кут ${B} на частини: ∠${A}${B}${D} = ${x}°, ∠${C}${B}${D} = ${y}°. Знайди ${kut(l, 3)}.`,
      vidpovid: 180 - x - y,
      odynytsi: '°',
      pidkazka: `Спершу знайди весь кут ${B}. Він протилежний до кута ${D}.`,
      rozviazok: `Весь кут ${B} дорівнює ${x}° + ${y}° = ${x + y}°. Кут ${D} — протилежний: 180° − ${x + y}° = ${180 - x - y}°.`,
    };
  }
}

/** Один із протилежних кутів більший за другий на d. */
function riznytsiaKutiv(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const i = r.chyslo(0, 1);
  const d = 2 * r.chyslo(5, 40);
  const menshyi = (180 - d) / 2;
  const [X, Y] = [l[i], l[i + 2]];
  const shukaiemoBilshyi = r.shans();
  return {
    pytannia: `Чотирикутник ${l.join('')} вписано в коло. Кут ${X} на ${d}° більший за кут ${Y}. Знайди кут ${shukaiemoBilshyi ? X : Y}.`,
    vidpovid: shukaiemoBilshyi ? menshyi + d : menshyi,
    odynytsi: '°',
    pidkazka: `Познач кут ${Y} через x, тоді кут ${X} — це x + ${d}°. Чому дорівнює їхня сума?`,
    rozviazok: `Кути ${X} і ${Y} — протилежні: x + x + ${d}° = 180°, 2x = ${180 - d}°. Кут ${Y} дорівнює ${180 - d}° : 2 = ${menshyi}°${shukaiemoBilshyi ? `, а кут ${X} — ${menshyi}° + ${d}° = ${menshyi + d}°` : ''}.`,
  };
}

export default {
  rivni: ['протилежні кути й протилежні сторони', 'чи можна описати або вписати коло, периметр', 'відношення, трапеція, відрізки дотичних'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([protylezhnyiKut, protylezhnyiKut, chetvertaStorona, chetvertaStorona, dvaKuty])(r);
    // Завдань «Так / Ні» — менш як половина, щоб відповідь не вдавалося вгадувати.
    if (riven === 2) return r.vybir([chyVpysanyi, chyOpysanyi, tverdzhennia, perymetr, perymetr, vpysanaTrapetsiia, vpysanaTrapetsiia])(r);
    return r.vybir([vidnoshenniaKutiv, vidnoshenniaStorin, trapetsiiaZKolom, vidrizkyDotychnykh, zDiahonalliu, riznytsiaKutiv])(r);
  },
} satisfies Henerator;
