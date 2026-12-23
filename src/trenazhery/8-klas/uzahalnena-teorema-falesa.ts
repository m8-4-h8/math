// Узагальнена теорема Фалеса: четвертий відрізок за трьома відомими (кут, трикутник, вулиці й проспекти), відношення;
// частина й уся сторона, вибір правильної пропорції, чи може пряма бути паралельною стороні; три відрізки, рівняння,
// трапеція, поділ відрізка в заданому відношенні.
import { nsd, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { proportsiini } from '../fales.ts';

const TN = ['Так', 'Ні'];
const ABV = ['А', 'Б', 'В'];
/** Вершини трикутника (пряма паралельна стороні між першою і третьою) і точки на сторонах. */
const TRYKUTNYKY: [string, string, string, string, string][] = [
  ['A', 'B', 'C', 'M', 'N'],
  ['D', 'E', 'F', 'K', 'L'],
  ['K', 'L', 'M', 'P', 'Q'],
  ['P', 'R', 'T', 'E', 'F'],
];

/** Відношення m : n (нескоротне, різні числа) і пропорційні відрізки: a = (mp, np), b = (mq, nq). */
function proportsiia(r: Vypadok, max = 24) {
  for (;;) {
    const [m, n] = r.rizni(2, 1, 6);
    const [p, q] = r.rizni(2, 1, 6);
    if (nsd(m, n) !== 1 || Math.max(m, n) * Math.max(p, q) > max || Math.max(m, n) > 5 * Math.min(m, n)) continue;
    if (Math.max(p, q) > 3 * Math.min(p, q)) continue; // сторони не надто різні, щоб малюнок був схожий на умову
    return { m, n, p, q, a: [m * p, n * p], b: [m * q, n * q] };
  }
}
/** Розв'язок пропорції «відоме : відоме = відоме : шукане» — добуток середніх ділимо на крайній. */
const zProportsii = (shukane: string, x: number, y: number, z: number, od = 'см') => `${shukane} дорівнює ${x} · ${y} : ${z} = ${(x * y) / z} ${od}.`;

// ——— Рівень 1 ———

/** Кут: OA₁, A₁A₂, OB₁, B₁B₂ — три відомі, четвертий шукаємо. */
function uKuti(r: Vypadok): TrenZavdannia {
  const { a, b } = proportsiia(r);
  const vidO = r.shans(0.65);
  const nazvy = vidO ? ['OA₁', 'A₁A₂', 'OB₁', 'B₁B₂'] : ['A₁A₂', 'A₂A₃', 'B₁B₂', 'B₂B₃'];
  const v = [...a, ...b];
  const i = r.chyslo(0, 3);
  const [susid, navproty, inshyi] = [i ^ 1, i ^ 2, i ^ 3]; // на тій самій стороні; між тими самими прямими; решта
  const p = v.map((x, j) => (j === i ? '?' : `${x} см`));
  const priami = vidO ? 'Паралельні прямі A₁B₁ і A₂B₂ перетинають' : 'Паралельні прямі A₁B₁, A₂B₂ і A₃B₃ перетинають';
  return {
    pytannia: `${priami} сторони кута з вершиною O. ${v.map((x, j) => (j === i ? '' : `${nazvy[j]} = ${x} см`)).filter(Boolean).join(', ')}. Знайди ${nazvy[i]}.`,
    malunok: proportsiini({ a, b, vidO, pidpysyA: [p[0], p[1]], pidpysyB: [p[2], p[3]] }),
    vidpovid: v[i],
    odynytsi: 'см',
    pidkazka: `Склади пропорцію з відрізків між тими самими прямими: ${nazvy[0]} : ${nazvy[1]} = ${nazvy[2]} : ${nazvy[3]}.`,
    rozviazok: `${nazvy[0]} : ${nazvy[1]} = ${nazvy[2]} : ${nazvy[3]}. ${zProportsii(nazvy[i], v[susid], v[navproty], v[inshyi])}`,
  };
}

/** Трикутник, MN ∥ AC: частини сторін. */
function uTrykutnyku(r: Vypadok): TrenZavdannia {
  const { a, b } = proportsiia(r);
  const [A, B, C, M, N] = r.vybir(TRYKUTNYKY);
  const nazvy = [B + M, M + A, B + N, N + C];
  const v = [...a, ...b];
  const i = r.chyslo(0, 3);
  const [susid, navproty, inshyi] = [i ^ 1, i ^ 2, i ^ 3];
  const p = v.map((x, j) => (j === i ? '?' : `${x} см`));
  return {
    pytannia: `Пряма ${M}${N} паралельна стороні ${A}${C} трикутника ${A}${B}${C} і перетинає сторони ${A}${B} і ${B}${C} у точках ${M} і ${N}. ${v.map((x, j) => (j === i ? '' : `${nazvy[j]} = ${x} см`)).filter(Boolean).join(', ')}. Знайди ${nazvy[i]}.`,
    malunok: proportsiini({ vyd: 'trykutnyk', a, b, pidpysyA: [p[0], p[1]], pidpysyB: [p[2], p[3]], litery: [A, B, C, M, N] }),
    vidpovid: v[i],
    odynytsi: 'см',
    pidkazka: `Пряма ${M}${N} ділить обидві сторони в тому самому відношенні: ${nazvy[0]} : ${nazvy[1]} = ${nazvy[2]} : ${nazvy[3]}.`,
    rozviazok: `${nazvy[0]} : ${nazvy[1]} = ${nazvy[2]} : ${nazvy[3]}. ${zProportsii(nazvy[i], v[susid], v[navproty], v[inshyi])}`,
  };
}

/** Відоме відношення частин однієї сторони. */
function vidnoshennia(r: Vypadok): TrenZavdannia {
  const { m, n, q, b } = proportsiia(r);
  const [A, B, C, M, N] = r.vybir(TRYKUTNYKY);
  const persha = r.shans();
  const [dano, shukaiemo] = persha ? [B + N, N + C] : [N + C, B + N];
  const [x, y, cx, cy] = persha ? [b[0], b[1], m, n] : [b[1], b[0], n, m];
  return {
    pytannia: `У трикутнику ${A}${B}${C} точка ${M} лежить на стороні ${A}${B}, точка ${N} — на стороні ${B}${C}, ${M}${N} ∥ ${A}${C}. ${B}${M} : ${M}${A} = ${m} : ${n}, ${dano} = ${x} см. Знайди ${shukaiemo}.`,
    vidpovid: y,
    odynytsi: 'см',
    pidkazka: `Сторону ${B}${C} пряма ${M}${N} ділить у тому самому відношенні ${m} : ${n}. Скільки сантиметрів в одній частині?`,
    rozviazok: `${B}${N} : ${N}${C} = ${B}${M} : ${M}${A} = ${m} : ${n}. Одна частина дорівнює ${x} : ${cx} = ${q} см, тож ${shukaiemo} дорівнює ${cy} · ${q} = ${y} см.`,
  };
}

const VID_DO = ['від Садової до Паркової', 'від Паркової до Лісової'];
/** Вулиці й проспекти: відстані вздовж двох проспектів. */
function vulytsi(r: Vypadok): TrenZavdannia {
  let d: { a: number[]; b: number[] };
  do {
    const { m, n } = proportsiia(r);
    const [p, q] = r.rizni(2, 4, 12); // частина на проспекті — від 40 до 120 м
    d = { a: [m * p * 10, n * p * 10], b: [m * q * 10, n * q * 10] };
  } while (Math.max(...d.a, ...d.b) > 600 || Math.min(...d.a, ...d.b) < 60 || Math.max(d.a[0] / d.b[0], d.b[0] / d.a[0]) > 1.45);
  const { a, b } = d;
  const i = r.chyslo(0, 1);
  const j = 1 - i;
  return {
    pytannia: `Вулиці Садова, Паркова й Лісова паралельні. На проспекті Миру ${VID_DO[0]} ${a[0]} м, ${VID_DO[1]} — ${a[1]} м. На проспекті Науки ${VID_DO[j]} ${b[j]} м. Скільки метрів на проспекті Науки ${VID_DO[i]}?`,
    malunok: proportsiini({
      vyd: 'vulytsi',
      a,
      b,
      pidpysyA: a.map((x) => `${x} м`),
      pidpysyB: b.map((x, k) => (k === i ? '?' : `${x} м`)),
    }),
    vidpovid: b[i],
    odynytsi: 'м',
    pidkazka: 'Паралельні вулиці ділять обидва проспекти в тому самому відношенні. Склади пропорцію.',
    rozviazok: `Відрізки проспектів між тими самими вулицями пропорційні. Відстань дорівнює ${b[j]} · ${a[i]} : ${a[j]} = ${b[i]} м.`,
  };
}

// ——— Рівень 2 ———

/** Частина й уся сторона: не сплутати A₁A₂ з OA₂. */
function tsila(r: Vypadok): TrenZavdannia {
  const { a, b } = proportsiia(r, 20);
  const [sa, sb] = [a[0] + a[1], b[0] + b[1]];
  const typ = r.chyslo(1, 3);
  const pochatok = 'Паралельні прямі A₁B₁ і A₂B₂ перетинають сторони кута з вершиною O.';
  if (typ === 1)
    return {
      pytannia: `${pochatok} OA₁ = ${a[0]} см, OA₂ = ${sa} см, OB₁ = ${b[0]} см. Знайди OB₂.`,
      malunok: proportsiini({ a, b, pidpysyA: [`${a[0]} см`], tsilaA: `${sa} см`, pidpysyB: [`${b[0]} см`], tsilaB: '?' }),
      vidpovid: sb,
      odynytsi: 'см',
      pidkazka: 'OA₂ і OB₂ — уся сторона від вершини. Частина до цілого: OA₁ : OA₂ = OB₁ : OB₂.',
      rozviazok: `OA₁ : OA₂ = OB₁ : OB₂. ${zProportsii('OB₂', b[0], sa, a[0])}`,
    };
  if (typ === 2)
    return {
      pytannia: `${pochatok} OA₁ = ${a[0]} см, OA₂ = ${sa} см, OB₁ = ${b[0]} см. Знайди B₁B₂.`,
      malunok: proportsiini({ a, b, pidpysyA: [`${a[0]} см`], tsilaA: `${sa} см`, pidpysyB: [`${b[0]} см`, '?'] }),
      vidpovid: b[1],
      odynytsi: 'см',
      pidkazka: 'OA₂ — це не частина, а вся сторона. Спершу знайди частину A₁A₂.',
      rozviazok: `A₁A₂ дорівнює ${sa} − ${a[0]} = ${a[1]} см. OA₁ : A₁A₂ = OB₁ : B₁B₂. ${zProportsii('B₁B₂', b[0], a[1], a[0])}`,
    };
  return {
    pytannia: `${pochatok} OA₁ = ${a[0]} см, OA₂ = ${sa} см, OB₂ = ${sb} см. Знайди OB₁.`,
    malunok: proportsiini({ a, b, pidpysyA: [`${a[0]} см`], tsilaA: `${sa} см`, pidpysyB: ['?'], tsilaB: `${sb} см` }),
    vidpovid: b[0],
    odynytsi: 'см',
    pidkazka: 'Частина до цілого: OA₁ : OA₂ = OB₁ : OB₂.',
    rozviazok: `OA₁ : OA₂ = OB₁ : OB₂. ${zProportsii('OB₁', a[0], sb, sa)}`,
  };
}

/** Яка пропорція правильна? Пастки: частину сплутано з усією стороною, відрізки взято навхрест, паралельні сторони. */
function yakaProportsiia(r: Vypadok): TrenZavdannia {
  const [A, B, C, M, N] = r.vybir(TRYKUTNYKY);
  const [BM, MA, BA, BN, NC, BC, MN, AC] = [B + M, M + A, B + A, B + N, N + C, B + C, M + N, A + C];
  const vypadky: [string, [string, string], string][] = [
    [`${BM} : ${MA} = ${BN} : ${NC}`, [`${BM} : ${MA} = ${BN} : ${BC}`, `${BM} : ${MA} = ${MN} : ${AC}`], 'Ліворуч частина до частини, тож і праворуч має бути частина до частини.'],
    [`${BM} : ${BA} = ${BN} : ${BC}`, [`${BM} : ${BA} = ${BN} : ${NC}`, `${BM} : ${BA} = ${NC} : ${BC}`], 'Ліворуч частина від вершини до всієї сторони, тож і праворуч — так само.'],
    [`${MA} : ${BA} = ${NC} : ${BC}`, [`${MA} : ${BA} = ${BN} : ${BC}`, `${MA} : ${BA} = ${NC} : ${BN}`], 'Ліворуч нижня частина до всієї сторони, тож і праворуч — нижня частина до всієї сторони.'],
    [`${MA} : ${BM} = ${NC} : ${BN}`, [`${MA} : ${BM} = ${BN} : ${NC}`, `${MA} : ${BM} = ${AC} : ${MN}`], 'Ліворуч нижня частина до верхньої, тож і праворуч — нижня до верхньої.'],
  ];
  const [pravylna, khybni, poiasn] = r.vybir(vypadky);
  const spysok = r.peremishaty([pravylna, ...khybni]);
  return {
    pytannia: `У трикутнику ${A}${B}${C} пряма ${M}${N} паралельна стороні ${A}${C} (${M} — на стороні ${A}${B}, ${N} — на стороні ${B}${C}). Яка рівність правильна?\n${spysok.map((x, i) => `${ABV[i]}) ${x}`).join('\n')}`,
    malunok: proportsiini({ vyd: 'trykutnyk', a: [3, 4], b: [3, 4], litery: [A, B, C, M, N] }),
    vidpovid: ABV[spysok.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: 'Знайди на малюнку кожен відрізок. Обидві частини рівності мають порівнювати відрізки з однаковим місцем: верхній, нижній, уся сторона.',
    rozviazok: `${pravylna}. ${poiasn}`,
  };
}

/** Чи може MN бути паралельною AC? Пастка — однакова різниця замість однакового відношення. */
function chyParalelna(r: Vypadok): TrenZavdannia {
  const [A, B, C, M, N] = r.vybir(TRYKUTNYKY);
  const tak = r.shans();
  let { a, b } = proportsiia(r, 20);
  if (!tak) {
    const d = r.chyslo(1, 5);
    b = [a[0] + d, a[1] + d];
  }
  const [x, y] = [a[0] * b[1], a[1] * b[0]];
  return {
    pytannia: `Точка ${M} ділить сторону ${B}${A} трикутника ${A}${B}${C} на частини ${B}${M} = ${a[0]} см і ${M}${A} = ${a[1]} см, а точка ${N} ділить сторону ${B}${C} на частини ${B}${N} = ${b[0]} см і ${N}${C} = ${b[1]} см. Чи може пряма ${M}${N} бути паралельною ${A}${C}?`,
    vidpovid: tak ? 'Так' : 'Ні',
    varianty: TN,
    pidkazka: `Якби ${M}${N} була паралельна ${A}${C}, відрізки були б пропорційні. Перевір відношення ${a[0]} : ${a[1]} і ${b[0]} : ${b[1]}.`,
    rozviazok: tak
      ? `Відношення рівні, бо добутки навхрест однакові: ${a[0]} · ${b[1]} = ${a[1]} · ${b[0]} = ${x}. Може.`
      : `Відношення різні, бо добутки навхрест не збігаються: ${a[0]} · ${b[1]} = ${x}, а ${a[1]} · ${b[0]} = ${y}. Частини другої сторони на ${b[0] - a[0]} см довші — це однакова різниця, а не однакове відношення. Не може.`,
  };
}

// ——— Рівень 3 ———

/** Чотири паралельні прямі: три відрізки на одній стороні й уся друга сторона. */
function tryVidrizky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = [r.chyslo(1, 6), r.chyslo(1, 6), r.chyslo(1, 6)];
    const s = v[0] + v[1] + v[2];
    const [p, q] = r.rizni(2, 1, 4);
    if (Math.max(...v) > 3 * Math.min(...v) || nsd(nsd(v[0], v[1]), v[2]) !== 1 || s * Math.max(p, q) > 45 || (v[0] === v[1] && v[1] === v[2])) continue;
    const [a, b] = [v.map((x) => x * p), v.map((x) => x * q)];
    const i = r.chyslo(0, 2);
    const nB = ['OB₁', 'B₁B₂', 'B₂B₃'];
    return {
      pytannia: `Паралельні прямі A₁B₁, A₂B₂, A₃B₃ перетинають сторони кута з вершиною O. OA₁ = ${a[0]} см, A₁A₂ = ${a[1]} см, A₂A₃ = ${a[2]} см, а вся сторона OB₃ = ${s * q} см. Знайди ${nB[i]}.`,
      malunok: proportsiini({ a, b, pidpysyA: a.map((x) => `${x} см`), pidpysyB: b.map((_, j) => (j === i ? '?' : undefined)), tsilaB: `${s * q} см` }),
      vidpovid: b[i],
      odynytsi: 'см',
      pidkazka: 'Знайди, скільки сантиметрів уся перша сторона, і порівняй зі всією другою.',
      rozviazok: `Уся сторона OA₃ дорівнює ${a.join(' + ')} = ${s * p} см. ${zProportsii(nB[i], a[i], s * q, s * p)}`,
    };
  }
}

/** Одна частина на d довша за іншу: пропорція з невідомим. */
function rivniannia(r: Vypadok): TrenZavdannia {
  const [A, B, C, M, N] = r.vybir(TRYKUTNYKY);
  const { m, n, p, a, b } = proportsiia(r);
  const d = Math.abs(a[0] - a[1]);
  const persha = m < n; // BM коротша за MA
  const [korotsha, dovsha] = persha ? [B + M, M + A] : [M + A, B + M];
  const [bk, bd] = persha ? b : [b[1], b[0]];
  const [mk, md] = persha ? [m, n] : [n, m];
  return {
    pytannia: `У трикутнику ${A}${B}${C} пряма ${M}${N} паралельна ${A}${C} (${M} — на стороні ${A}${B}, ${N} — на стороні ${B}${C}). ${B}${N} = ${b[0]} см, ${N}${C} = ${b[1]} см, а відрізок ${dovsha} на ${d} см довший за ${korotsha}. Знайди ${korotsha}.`,
    vidpovid: mk * p,
    odynytsi: 'см',
    pidkazka: `Скороти відношення ${bk} : ${bd} і познач відрізки через частини.`,
    rozviazok: `${korotsha} : ${dovsha} = ${bk} : ${bd}, тобто ${mk} : ${md}. Нехай ${korotsha} = ${mk === 1 ? '' : mk}x, ${dovsha} = ${md}x. Різниця: ${md}x − ${mk === 1 ? '' : mk}x = ${d}, тож ${md - mk === 1 ? '' : `${md - mk}x = ${d}, `}x = ${p}. ${korotsha} дорівнює ${mk} · ${p} = ${mk * p} см.`,
  };
}

/** Трапеція: пряма, паралельна основам. */
function trapetsiia(r: Vypadok): TrenZavdannia {
  const { a, b } = proportsiia(r);
  const sb = b[0] + b[1];
  const i = r.chyslo(0, 1);
  const nazvy = ['CN', 'ND'];
  return {
    pytannia: `ABCD — трапеція з основами AD і BC. Пряма, паралельна основам, перетинає бічні сторони AB і CD у точках M і N. BM = ${a[0]} см, MA = ${a[1]} см, CD = ${sb} см. Знайди ${nazvy[i]}.`,
    malunok: proportsiini({ vyd: 'trapetsiia', a, b, pidpysyA: a.map((x) => `${x} см`), pidpysyB: b.map((_, j) => (j === i ? '?' : undefined)) }),
    vidpovid: b[i],
    odynytsi: 'см',
    pidkazka: `BC, MN і AD — паралельні прямі, тож CN : ND = BM : MA. А CD — це вся сторона.`,
    rozviazok: `CN : ND = BM : MA. Уся сторона AB дорівнює ${a[0]} + ${a[1]} = ${a[0] + a[1]} см. ${zProportsii(nazvy[i], a[i], sb, a[0] + a[1])}`,
  };
}

/** Поділ відрізка у відношенні m : n за допомогою паралельних прямих. */
function podilVidrizka(r: Vypadok): TrenZavdannia {
  const { m, n, q } = proportsiia(r);
  const s = (m + n) * q;
  const typ = r.chyslo(1, 3);
  const umova = `Відрізок AB = ${s} см точкою C ділять у відношенні AC : CB = ${m} : ${n}.`;
  if (typ === 1)
    return {
      pytannia: `${umova} Для цього з точки A проводять допоміжний промінь і відкладають на ньому рівні відрізки. Скільки їх треба?`,
      vidpovid: m + n,
      pidkazka: 'Скільки рівних частин припадає на AC і скільки на CB?',
      rozviazok: `На AC припадає ${skilky(m, 'частина', 'частини', 'частин')}, на CB — ${n}, разом ${m} + ${n} = ${m + n}.`,
    };
  if (typ === 2)
    return {
      pytannia: `${umova} На допоміжному промені з точки A відклали ${skilky(m + n, 'рівний відрізок', 'рівні відрізки', 'рівних відрізків')}, їхні кінці — ${m + n < 5 ? Array.from({ length: m + n }, (_, i) => `A${ind(i + 1)}`).join(', ') : `A₁, A₂, …, A${ind(m + n)}`}. Точку A${ind(m + n)} сполучили з B. Через точку з яким номером провести паралельну пряму, щоб вона перетнула AB у точці C?`,
      vidpovid: m,
      pidkazka: 'Скільки рівних частин припадає на AC? Стільки ж їх має бути від A до потрібної точки.',
      rozviazok: `На AC припадає ${skilky(m, 'частина', 'частини', 'частин')}, на CB — ${n}. Від A до потрібної точки теж ${skilky(m, 'частина', 'частини', 'частин')}, тож це A${ind(m)}, номер ${m}.`,
    };
  const pershyi = r.shans();
  return {
    pytannia: `${umova} Знайди ${pershyi ? 'AC' : 'CB'}.`,
    vidpovid: (pershyi ? m : n) * q,
    odynytsi: 'см',
    pidkazka: `Усього ${skilky(m + n, 'рівна частина', 'рівні частини', 'рівних частин')}. Скільки сантиметрів в одній?`,
    rozviazok: `Усього ${m} + ${n} = ${skilky(m + n, 'частина', 'частини', 'частин')}, одна частина дорівнює ${s} : ${m + n} = ${q} см. ${pershyi ? 'AC' : 'CB'} дорівнює ${pershyi ? m : n} · ${q} = ${(pershyi ? m : n) * q} см.`,
  };
}
const ind = (n: number) => String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('');

export default {
  rivni: ['четвертий відрізок за трьома', 'частина й уся сторона, правильна пропорція', 'три відрізки, трапеція, поділ відрізка'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([uKuti, uTrykutnyku, vidnoshennia, vulytsi])(r);
    if (riven === 2) return r.vybir([tsila, tsila, yakaProportsiia, chyParalelna])(r);
    return r.vybir([tryVidrizky, rivniannia, trapetsiia, podilVidrizka])(r);
  },
} satisfies Henerator;
