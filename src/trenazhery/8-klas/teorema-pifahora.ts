// Теорема Піфагора: гіпотенуза за катетами, катет за гіпотенузою, площі квадратів на сторонах, вибір рівності; відповідь
// з коренем, винесення множника, обернена теорема, найбільша сторона проти прямого кута; драбина, шлях навпростець,
// прямокутник, ромб, рівнобедрений трикутник, рівнобічна трапеція, відношення катетів, два стовпи.
import { des, nsd, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { kvadraty, priamokutnyi, type PriamokutnyiOpts, zhyttia } from '../pifahor.ts';

const ABV = ['А', 'Б', 'В'];
const TN = ['Так', 'Ні'];
/** Найпростіші піфагорові трійки: катети й гіпотенуза. */
const TRIIKY: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37]];
type Try = [string, string, string];
/** Гострі кути й вершина прямого кута. */
const LITERY: Try[] = [
  ['A', 'B', 'C'],
  ['K', 'M', 'N'],
  ['P', 'R', 'T'],
  ['D', 'E', 'F'],
  ['A', 'C', 'B'],
  ['M', 'K', 'L'],
];
const sm = (n: number) => `${n} см`;
const kv = (n: number) => n * n;
/** Корінь у розв'язку: «\sqrt{36} = 6». */
const korin = (n: number) => `$\\sqrt{${kv(n)}} = ${n}$`;
/** Число в десятих, см чи м: 25 → «2,5». */
const d1 = (n: number) => des(n, 1);
/** Квадрат числа в десятих: 25 → «6,25». */
const d2 = (n: number) => des(n * n, 2);

/** Катети й гіпотенуза, не більша за max; катети у випадковому порядку. */
function triika(r: Vypadok, max = 50, trioky = TRIIKY) {
  for (;;) {
    const t = r.vybir(trioky);
    const k = r.chyslo(1, 10);
    if (t[2] * k > max) continue;
    const [a, b] = r.peremishaty([t[0] * k, t[1] * k]);
    return { a, b, c: t[2] * k };
  }
}
/** Положення трикутника: прямий кут не завжди внизу ліворуч, іноді знизу лежить гіпотенуза. */
function polozhennia(r: Vypadok, a: number, b: number): Pick<PriamokutnyiOpts, 'povorot' | 'dzerkalo'> {
  const [m, n] = [Math.max(a, 0.4 * b), Math.max(b, 0.4 * a)];
  const naHipotenuzi = 180 - (Math.atan2(n, m) * 180) / Math.PI;
  return { povorot: r.vybir([0, 90, 180, 270, naHipotenuzi]), dzerkalo: r.shans() };
}
/** Назва трикутника: букви за абеткою. */
const trykutnyk = (l: Try) => [...l].sort().join('');
/** Сторони за буквами: BC — катет a, AC — катет b, AB — гіпотенуза. */
const nazvy = ([A, B, C]: Try) => ({ a: B + C, b: A + C, c: A + B });

// ——— Рівень 1 ———

function hipotenuza(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l);
  const { a, b, c } = triika(r);
  return {
    pytannia: `У трикутнику ${trykutnyk(l)} кут ${l[2]} прямий, ${n.a} = ${sm(a)}, ${n.b} = ${sm(b)}. Знайди ${n.c}.`,
    malunok: priamokutnyi({ a, b, litery: l, ...polozhennia(r, a, b), pidpysy: { a: sm(a), b: sm(b), c: '?' } }),
    vidpovid: c,
    odynytsi: 'см',
    pidkazka: `${n.c} лежить проти прямого кута — це гіпотенуза. Її квадрат дорівнює сумі квадратів катетів.`,
    rozviazok: `${n.c}² дорівнює ${a}² + ${b}² = ${kv(a)} + ${kv(b)} = ${kv(c)}. ${korin(c)}, тож ${n.c} = ${c} см.`,
  };
}

function katet(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l);
  const { a, b, c } = triika(r);
  const shukA = r.shans();
  const [sh, zn, nsh, nzn] = shukA ? [a, b, n.a, n.b] : [b, a, n.b, n.a];
  return {
    pytannia: `У трикутнику ${trykutnyk(l)} кут ${l[2]} прямий, ${n.c} = ${sm(c)}, ${nzn} = ${sm(zn)}. Знайди ${nsh}.`,
    malunok: priamokutnyi({ a, b, litery: l, ...polozhennia(r, a, b), pidpysy: { a: shukA ? '?' : sm(a), b: shukA ? sm(b) : '?', c: sm(c) } }),
    vidpovid: sh,
    odynytsi: 'см',
    pidkazka: `${nsh} — катет. Квадрат катета — це квадрат гіпотенузи мінус квадрат другого катета.`,
    rozviazok: `${nsh}² дорівнює ${c}² − ${zn}² = ${kv(c)} − ${kv(zn)} = ${kv(sh)}. ${korin(sh)}, тож ${nsh} = ${sh} см.`,
  };
}

/** Площі квадратів на двох сторонах → площа третього. */
function ploshchiKvadrativ(r: Vypadok): TrenZavdannia {
  const [x, y] = r.rizni(2, 4, 60);
  const [a, b] = [Math.sqrt(x), Math.sqrt(y)];
  const s = x + y;
  // Форма трикутника справжня; дуже різні катети не беремо, щоб числа вмістилися.
  if (Math.max(x, y) > 6 * Math.min(x, y)) return ploshchiKvadrativ(r);
  const typ = r.chyslo(0, 2);
  const vidp = [s, x, y][typ];
  const pid = [
    { a: String(x), b: String(y), c: '?' },
    { a: '?', b: String(y), c: String(s) },
    { a: String(x), b: '?', c: String(s) },
  ][typ];
  return {
    pytannia: `На сторонах прямокутного трикутника побудовано квадрати. Площі двох з них — ${typ === 0 ? `${x} і ${y}` : `${typ === 1 ? y : x} і ${s}`} см², як на малюнку. Знайди площу третього квадрата.`,
    malunok: kvadraty({ a, b, klitynky: false, pidpysy: pid, rozmir: 230 }),
    vidpovid: vidp,
    odynytsi: 'см²',
    pidkazka: 'Площа квадрата на гіпотенузі дорівнює сумі площ квадратів на катетах. Який із квадратів — на гіпотенузі?',
    rozviazok: typ === 0 ? `Шукаємо квадрат на гіпотенузі: ${x} + ${y} = ${s} см².` : `Квадрат на гіпотенузі — ${s} см², шукаємо квадрат на катеті: ${s} − ${typ === 1 ? y : x} = ${vidp} см².`,
  };
}

function yakaRivnist(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l);
  const { a, b } = triika(r);
  const pravylna = r.vybir([`${n.c}² = ${n.a}² + ${n.b}²`, `${n.a}² = ${n.c}² − ${n.b}²`]);
  const hybni = r.peremishaty([`${n.a}² = ${n.b}² + ${n.c}²`, `${n.b}² = ${n.a}² + ${n.c}²`, `${n.c} = ${n.a} + ${n.b}`]).slice(0, 2);
  const vsi = r.peremishaty([pravylna, ...hybni]);
  return {
    pytannia: `У трикутнику ${trykutnyk(l)} кут ${l[2]} прямий. Яка рівність правильна?\n${vsi.map((v, i) => `${ABV[i]}) ${v}`).join('\n')}`,
    malunok: priamokutnyi({ a, b, litery: l, ...polozhennia(r, a, b) }),
    vidpovid: ABV[vsi.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: `Спершу знайди гіпотенузу: вона лежить проти прямого кута ${l[2]}, у її назві немає букви ${l[2]}.`,
    rozviazok: `Гіпотенуза — ${n.c}, катети — ${n.a} і ${n.b}. Тому ${n.c}² = ${n.a}² + ${n.b}². Якщо відняти квадрат одного катета, лишиться квадрат другого: ${n.a}² = ${n.c}² − ${n.b}².`,
  };
}

// ——— Рівень 2 ———

/** Відповідь — корінь: вписуємо підкореневе число. */
function pidKorenem(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l);
  // Підкореневе число без квадратного множника: інакше відповідь записали б з винесеним множником.
  const spro = (x: number) => x > 1 && ![2, 3, 5, 7, 11, 13, 17].some((k) => x % (k * k) === 0);
  for (;;) {
    const hip = r.shans();
    const [a, b] = r.rizni(2, 1, 12);
    if (Math.max(a, b) > 5 * Math.min(a, b)) continue;
    if (hip) {
      const s = a * a + b * b;
      if (!spro(s)) continue;
      return {
        pytannia: `У трикутнику ${trykutnyk(l)} кут ${l[2]} прямий, ${n.a} = ${sm(a)}, ${n.b} = ${sm(b)}. Знайди ${n.c} у сантиметрах. Яке число стоїть під коренем?`,
        malunok: priamokutnyi({ a, b, litery: l, ...polozhennia(r, a, b), pidpysy: { a: sm(a), b: sm(b), c: '?' } }),
        vyraz: `$${n.c} = \\sqrt{\\square}$`,
        vidpovid: s,
        pidkazka: 'Додай квадрати катетів. Корінь із суми тут не добувається націло — лиши його у відповіді.',
        rozviazok: `${n.c}² дорівнює ${a}² + ${b}² = ${kv(a)} + ${kv(b)} = ${s}, тож ${n.c} — це корінь із ${s}.`,
      };
    }
    const [c, k] = [Math.max(a, b), Math.min(a, b)];
    const s = c * c - k * k;
    if (!spro(s)) continue;
    const drugyi = Math.sqrt(s);
    return {
      pytannia: `У трикутнику ${trykutnyk(l)} кут ${l[2]} прямий, ${n.c} = ${sm(c)}, ${n.a} = ${sm(k)}. Знайди ${n.b} у сантиметрах. Яке число стоїть під коренем?`,
      malunok: priamokutnyi({ a: k, b: drugyi, litery: l, ...polozhennia(r, k, drugyi), pidpysy: { a: sm(k), b: '?', c: sm(c) } }),
      vyraz: `$${n.b} = \\sqrt{\\square}$`,
      vidpovid: s,
      pidkazka: `${n.b} — катет, тож від квадрата гіпотенузи відніми квадрат відомого катета.`,
      rozviazok: `${n.b}² дорівнює ${c}² − ${k}² = ${kv(c)} − ${kv(k)} = ${s}, тож ${n.b} — це корінь із ${s}.`,
    };
  }
}

/** Сума квадратів = k²·m: винесення множника з-під кореня. */
function vynesennia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l);
  for (;;) {
    const t = r.chyslo(2, 6);
    const [p, q] = r.rizni(2, 1, 4);
    const m = p * p + q * q;
    if (nsd(p, q) !== 1 || Number.isInteger(Math.sqrt(m)) || [2, 3, 5].some((x) => m % (x * x) === 0)) continue;
    const [a, b] = [p * t, q * t];
    return {
      pytannia: `У трикутнику ${trykutnyk(l)} кут ${l[2]} прямий, ${n.a} = ${sm(a)}, ${n.b} = ${sm(b)}. Знайди ${n.c} у сантиметрах і винеси множник з-під кореня.`,
      malunok: priamokutnyi({ a, b, litery: l, ...polozhennia(r, a, b), pidpysy: { a: sm(a), b: sm(b), c: '?' } }),
      vyraz: `$${n.c} = \\square\\sqrt{${m}}$`,
      vidpovid: t,
      pidkazka: `Сума квадратів — ${kv(a) + kv(b)}. Розклади її на множники так, щоб один був ${m}, а другий — точним квадратом.`,
      rozviazok: `${n.c}² дорівнює ${kv(a)} + ${kv(b)} = ${kv(a) + kv(b)}. $\\sqrt{${kv(a) + kv(b)}} = \\sqrt{${t * t} \\cdot ${m}} = ${t}\\sqrt{${m}}$.`,
    };
  }
}

/** Трійка, що не задає прямокутного трикутника, але задає трикутник. */
function nepriamokutna(r: Vypadok): [number, number, number] {
  for (;;) {
    const { a, b, c } = triika(r, 30, TRIIKY.slice(0, 5));
    const z = r.vybir([-2, -1, 1, 2]);
    const t = r.vybir([[a, b, c + z], [a + z, b, c], [a, b + z, c]]).sort((x, y) => x - y) as [number, number, number];
    const [x, y, m] = t;
    if (x < 3 || x + y <= m || y === m || x === y || x * x + y * y === m * m) continue;
    return t;
  }
}
const perevirka = ([x, y, m]: number[]) => `${m}² = ${kv(m)}, а ${x}² + ${y}² = ${kv(x)} + ${kv(y)} = ${kv(x) + kv(y)}`;

function obernena(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  let t: number[];
  if (tak) {
    const { a, b, c } = triika(r, 41);
    t = [Math.min(a, b), Math.max(a, b), c];
  } else t = nepriamokutna(r);
  return {
    pytannia: `Сторони трикутника — ${r.peremishaty(t).map(sm).join(', ')}. Чи прямокутний цей трикутник?`,
    vidpovid: tak ? 'Так' : 'Ні',
    varianty: TN,
    pidkazka: `Знайди найбільшу сторону. Чи дорівнює її квадрат сумі квадратів двох інших?`,
    rozviazok: `Найбільша сторона — ${t[2]} см. ${perevirka(t)}. ${tak ? 'Квадрати рівні — трикутник прямокутний' : 'Квадрати не рівні — трикутник не прямокутний'}.`,
  };
}

/** Сторони — корені: порівнюємо квадрати, тобто підкореневі числа. */
function zKoreniamy(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  for (;;) {
    const [x, y] = tak || r.shans(0.7) ? r.rizni(2, 2, 15).sort((p, q) => p - q) : [3, 4];
    const s = tak ? x + y : [x, y].join() === '3,4' ? 5 : x + y + r.vybir([-2, -1, 1, 2]);
    // Точні квадрати під коренем не лишаємо (хіба що √3, √4, √5 — часта пастка); «трикутник» має існувати.
    if (s <= y || Math.sqrt(s) >= Math.sqrt(x) + Math.sqrt(y) || ([x, y].join() !== '3,4' && [x, y, s].some((n) => Number.isInteger(Math.sqrt(n))))) continue;
    const k = (n: number) => `$\\sqrt{${n}}$ см`;
    return {
      pytannia: `Сторони трикутника — ${r.peremishaty([x, y, s]).map(k).join(', ')}. Чи прямокутний цей трикутник?`,
      vidpovid: tak ? 'Так' : 'Ні',
      varianty: TN,
      pidkazka: 'У теоремі — квадрати сторін. Чому дорівнює квадрат кожного з цих коренів?',
      rozviazok: `Квадрати сторін — ${x}, ${y} і ${s}. ${x} + ${y} = ${x + y}${tak ? ' — це квадрат найбільшої сторони. Трикутник прямокутний' : `, а квадрат найбільшої сторони — ${s}. Трикутник не прямокутний`}.`,
    };
  }
}

function yakaTriika(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 30);
  const pravylna = [Math.min(a, b), Math.max(a, b), c];
  const hybni: number[][] = [];
  while (hybni.length < 2) {
    const t = nepriamokutna(r);
    if (![pravylna, ...hybni].some((x) => x.join() === t.join())) hybni.push(t);
  }
  const vsi = r.peremishaty([pravylna, ...hybni]);
  return {
    pytannia: `У якому рядку — сторони прямокутного трикутника (у сантиметрах)?\n${vsi.map((v, i) => `${ABV[i]}) ${v.join('; ')}`).join('\n')}`,
    vidpovid: ABV[vsi.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: 'У кожному рядку порівняй квадрат найбільшого числа з сумою квадратів двох інших.',
    rozviazok: vsi.map((v, i) => `${ABV[i]}) ${perevirka(v)}${v === pravylna ? ' — рівні' : ''}`).join('. ').replaceAll('). ', ') ') + '.',
  };
}

/** Проти якої сторони лежить прямий кут? */
function protyYakoi(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 50);
  const [s1, s2, s3] = r.peremishaty([
    ['AB', a],
    ['BC', b],
    ['AC', c],
  ].map(([, x]) => x as number));
  const storony = { AB: s1, BC: s2, AC: s3 };
  const kut = s1 === c ? 'C' : s2 === c ? 'A' : 'B';
  const hip = s1 === c ? 'AB' : s2 === c ? 'BC' : 'AC';
  return {
    pytannia: `Сторони трикутника ABC: ${Object.entries(storony).map(([k, v]) => `${k} = ${sm(v)}`).join(', ')}. Який кут прямий?`,
    vidpovid: kut,
    varianty: ['A', 'B', 'C'],
    pidkazka: 'Прямий кут лежить проти найбільшої сторони. Якої букви немає в її назві?',
    rozviazok: `Найбільша сторона — ${hip}. ${perevirka([a, b, c])}, тож трикутник прямокутний. Проти сторони ${hip} лежить кут ${kut}.`,
  };
}

// ——— Рівень 3 ———

/** Драбина: від стіни, висота, довжина — у десятих частках метра. */
const DRABYNY: [number, number, number][] = [[15, 20, 25], [10, 24, 26], [12, 35, 37], [16, 30, 34], [14, 48, 50], [15, 36, 39], [7, 24, 25], [18, 24, 30], [20, 48, 52], [9, 40, 41], [21, 72, 75], [16, 63, 65]];
function drabyna(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.vybir(DRABYNY);
  const typ = r.chyslo(0, 2);
  const m = (x: number) => `${d1(x)} м`;
  const pid = [
    { a: m(a), b: '?', c: m(c) },
    { a: '?', b: m(b), c: m(c) },
    { a: m(a), b: m(b), c: '?' },
  ][typ];
  const sh = [b, a, c][typ];
  return {
    pytannia: [
      `Драбина завдовжки ${m(c)} стоїть за ${m(a)} від стіни. На якій висоті вона торкається стіни?`,
      `Драбину завдовжки ${m(c)} приставили до стіни так, що вона торкається її на висоті ${m(b)}. На якій відстані від стіни стоїть драбина?`,
      `Верх драбини має торкатися стіни на висоті ${m(b)}, а низ — стояти за ${m(a)} від стіни. Якої довжини потрібна драбина?`,
    ][typ],
    malunok: zhyttia({ stsena: 'drabyna', a, b, pidpysy: pid }),
    vidpovid: d1(sh),
    odynytsi: 'м',
    pidkazka: typ === 2 ? 'Драбина — гіпотенуза: вона лежить проти прямого кута між стіною й землею.' : 'Драбина — гіпотенуза, вона найдовша. Шукаємо катет, тож квадрати віднімаємо.',
    rozviazok:
      typ === 2
        ? `Драбина — гіпотенуза. Її квадрат: ${d2(a)} + ${d2(b)} = ${d2(c)}. ${d1(c)} · ${d1(c)} = ${d2(c)}, тож довжина ${m(c)}.`
        : `Драбина — гіпотенуза, шукаємо катет. Його квадрат: ${d2(c)} − ${d2(typ ? b : a)} = ${d2(sh)}. ${d1(sh)} · ${d1(sh)} = ${d2(sh)}, тож відповідь ${m(sh)}.`,
  };
}

/** На скільки коротший шлях навпростець. */
const PARKY: [number, number, number][] = [[400, 300, 500], [160, 120, 200], [80, 60, 100], [200, 150, 250], [120, 90, 150], [120, 50, 130], [150, 80, 170], [240, 70, 250], [240, 180, 300], [320, 240, 400], [240, 100, 260], [300, 160, 340]];
function navprostets(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.vybir(PARKY);
  const riznytsia = r.shans(0.6);
  return {
    pytannia: `Прямокутний парк має розміри ${a} м і ${b} м. Треба дійти від одного кута до протилежного. ${riznytsia ? 'На скільки метрів шлях навпростець коротший, ніж дорога вздовж двох сторін парку?' : 'Скільки метрів навпростець?'}`,
    malunok: zhyttia({ stsena: 'park', a, b, pidpysy: { a: `${a} м`, b: `${b} м`, ...(riznytsia ? {} : { c: '?' }) } }),
    vidpovid: riznytsia ? a + b - c : c,
    odynytsi: 'м',
    pidkazka: 'Шлях навпростець — гіпотенуза трикутника з катетами-сторонами парку.',
    rozviazok: `Навпростець: ${a}² + ${b}² = ${kv(a)} + ${kv(b)} = ${kv(c)}, $\\sqrt{${kv(c)}} = ${c}$, тобто ${c} м.${riznytsia ? ` Уздовж сторін ${a} + ${b} = ${a + b} м. Різниця ${a + b} − ${c} = ${a + b - c} м.` : ''}`,
  };
}

function priamokutnyk(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 40);
  if (r.shans())
    return {
      pytannia: `Сторони прямокутника — ${sm(a)} і ${sm(b)}. Знайди його діагональ.`,
      vidpovid: c,
      odynytsi: 'см',
      pidkazka: 'Діагональ ділить прямокутник на два прямокутні трикутники. Намалюй один з них: чим для нього є діагональ?',
      rozviazok: `Діагональ — гіпотенуза, сторони — катети. ${a}² + ${b}² = ${kv(a)} + ${kv(b)} = ${kv(c)}. ${korin(c)}, тож діагональ ${c} см.`,
    };
  return {
    pytannia: `Діагональ прямокутника — ${sm(c)}, одна зі сторін — ${sm(a)}. Знайди периметр прямокутника.`,
    vidpovid: 2 * (a + b),
    odynytsi: 'см',
    pidkazka: 'Діагональ — гіпотенуза. Спершу знайди другу сторону, а потім периметр.',
    rozviazok: `Друга сторона — катет: ${c}² − ${a}² = ${kv(c)} − ${kv(a)} = ${kv(b)}. ${korin(b)}, тож вона ${b} см. Периметр 2 · (${a} + ${b}) = ${2 * (a + b)} см.`,
  };
}

/** Діагоналі ромба перпендикулярні й діляться навпіл. */
function romb(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 30);
  if (r.shans())
    return {
      pytannia: `Діагоналі ромба — ${sm(2 * a)} і ${sm(2 * b)}. Знайди сторону ромба.`,
      vidpovid: c,
      odynytsi: 'см',
      pidkazka: 'Діагоналі ромба перпендикулярні й точкою перетину діляться навпіл. Сторона — гіпотенуза трикутника, катети якого — половини діагоналей.',
      rozviazok: `Половини діагоналей ${2 * a} : 2 = ${a} і ${2 * b} : 2 = ${b} см. ${a}² + ${b}² = ${kv(a)} + ${kv(b)} = ${kv(c)}. ${korin(c)}, тож сторона ${c} см.`,
    };
  return {
    pytannia: `Сторона ромба — ${sm(c)}, одна з діагоналей — ${sm(2 * a)}. Знайди другу діагональ.`,
    vidpovid: 2 * b,
    odynytsi: 'см',
    pidkazka: 'Візьми трикутник, у якому гіпотенуза — сторона ромба, а катет — половина відомої діагоналі. Другий катет — половина шуканої.',
    rozviazok: `Половина відомої діагоналі ${2 * a} : 2 = ${a} см. ${c}² − ${a}² = ${kv(c)} − ${kv(a)} = ${kv(b)}. ${korin(b)} — це половина другої діагоналі. Уся вона 2 · ${b} = ${2 * b} см.`,
  };
}

/** Висота рівнобедреного трикутника ділить основу навпіл. */
function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 40);
  if (r.shans(0.6))
    return {
      pytannia: `Бічна сторона рівнобедреного трикутника — ${sm(c)}, основа — ${sm(2 * a)}. Знайди висоту, проведену до основи.`,
      vidpovid: b,
      odynytsi: 'см',
      pidkazka: 'Висота до основи рівнобедреного трикутника — ще й медіана: вона ділить основу навпіл. Намалюй половину трикутника.',
      rozviazok: `Половина основи ${2 * a} : 2 = ${a} см. ${c}² − ${a}² = ${kv(c)} − ${kv(a)} = ${kv(b)}. ${korin(b)}, тож висота ${b} см.`,
    };
  return {
    pytannia: `Основа рівнобедреного трикутника — ${sm(2 * a)}, висота, проведена до неї, — ${sm(b)}. Знайди периметр трикутника.`,
    vidpovid: 2 * c + 2 * a,
    odynytsi: 'см',
    pidkazka: 'Висота ділить основу навпіл. Спершу знайди бічну сторону — гіпотенузу половини трикутника.',
    rozviazok: `Половина основи ${a} см. ${a}² + ${b}² = ${kv(a)} + ${kv(b)} = ${kv(c)}. ${korin(c)}, тож бічна сторона ${c} см. Периметр 2 · ${c} + ${2 * a} = ${2 * c + 2 * a} см.`,
  };
}

/** Катети відносяться як m : n. */
function vidnoshennia(r: Vypadok): TrenZavdannia {
  const [m, n, p] = r.vybir(TRIIKY.slice(0, 4));
  const k = r.chyslo(2, 9);
  const menshyi = r.shans();
  const [sh, chastka] = menshyi ? [m * k, m] : [n * k, n];
  return {
    pytannia: `Катети прямокутного трикутника відносяться як ${m} : ${n}, а гіпотенуза — ${sm(p * k)}. Знайди ${menshyi ? 'менший' : 'більший'} катет.`,
    vidpovid: sh,
    odynytsi: 'см',
    pidkazka: `Познач катети ${m}x і ${n}x. Сума їхніх квадратів дорівнює ${p * k}².`,
    rozviazok: `(${m}x)² + (${n}x)² = ${p * k}². ${kv(m)} + ${kv(n)} = ${kv(p)}, тож ${kv(p)}x² = ${kv(p * k)}, ${p}x = ${p * k}, x дорівнює ${p * k} : ${p} = ${k}. Катет ${chastka} · ${k} = ${sh} см.`,
  };
}

/** Два стовпи різної висоти: відстань між верхівками. */
function dvaStovpy(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 26, TRIIKY.slice(0, 3));
  const [vidstan, riznytsia] = [Math.max(a, b), Math.min(a, b)];
  const nyzkyi = r.chyslo(3, 8);
  return {
    pytannia: `Два прямовисні стовпи заввишки ${nyzkyi} м і ${nyzkyi + riznytsia} м стоять за ${vidstan} м один від одного. Між їхніми верхівками натягнуто дріт. Яка його довжина?`,
    vidpovid: c,
    odynytsi: 'м',
    pidkazka: 'Проведи від верхівки нижчого стовпа горизонтальну лінію до вищого. Який катет — різниця висот?',
    rozviazok: `Різниця висот ${nyzkyi + riznytsia} − ${nyzkyi} = ${riznytsia} м. Дріт — гіпотенуза: ${riznytsia}² + ${vidstan}² = ${kv(riznytsia)} + ${kv(vidstan)} = ${kv(c)}. ${korin(c)}, тож довжина ${c} м.`,
  };
}

/** Рівнобічна трапеція: катет — половина різниці основ. */
function trapetsiia(r: Vypadok): TrenZavdannia {
  const { a, b, c } = triika(r, 30);
  const mala = r.chyslo(3, 14);
  const velyka = mala + 2 * a;
  return {
    pytannia: `Основи рівнобічної трапеції — ${sm(mala)} і ${sm(velyka)}, бічна сторона — ${sm(c)}. Знайди висоту трапеції.`,
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: 'Опусти висоти з кінців меншої основи. Вони відрізають два рівні прямокутні трикутники, катет кожного — половина різниці основ.',
    rozviazok: `Половина різниці основ (${velyka} − ${mala}) : 2 = ${a} см. ${c}² − ${a}² = ${kv(c)} − ${kv(a)} = ${kv(b)}. ${korin(b)}, тож висота ${b} см.`,
  };
}

export default {
  rivni: ['гіпотенуза, катет, квадрати на сторонах', 'відповідь з коренем, обернена теорема', 'драбина, прямокутник, ромб, рівнобедрений трикутник'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([hipotenuza, hipotenuza, katet, katet, ploshchiKvadrativ, yakaRivnist])(r);
    if (riven === 2) return r.vybir([pidKorenem, pidKorenem, vynesennia, obernena, zKoreniamy, yakaTriika, protyYakoi])(r);
    return r.vybir([drabyna, navprostets, priamokutnyk, romb, rivnobedrenyi, vidnoshennia, dvaStovpy, trapetsiia])(r);
  },
} satisfies Henerator;
