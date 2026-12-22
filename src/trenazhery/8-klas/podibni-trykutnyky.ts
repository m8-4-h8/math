// Подібні трикутники: коефіцієнт подібності, кути й сторони за малюнком; відповідні сторони за порядком букв і за
// дугами кутів (другий трикутник повернуто), пропорційні чи «додали однаково», периметри, обернений коефіцієнт;
// сторони за периметром, різниця сторін, план ділянки, кути у відношенні, сума периметрів.
import { des, mnozh, nsd, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { podibniTrykutnyky, type Storony } from '../podibnist.ts';

const TN = ['Так', 'Ні'];
type Troie = [string, string, string];
const LITERY: [Troie, Troie][] = [
  [['A', 'B', 'C'], ['A₁', 'B₁', 'C₁']],
  [['A', 'B', 'C'], ['K', 'M', 'N']],
  [['D', 'E', 'F'], ['K', 'L', 'M']],
  [['M', 'N', 'K'], ['P', 'R', 'T']],
];
/** Сторони трикутників, які добре видно на малюнку (не надто плескаті), у порядку [AB, BC, CA]. */
const FORMY: Storony[] = [
  [4, 5, 6],
  [3, 4, 5],
  [5, 6, 7],
  [4, 6, 7],
  [5, 7, 8],
  [6, 7, 8],
  [5, 4, 7],
  [6, 5, 8],
];
const tr = (l: Troie) => `△${l.join('')}`;
/** Сторона i — між вершинами i та i + 1; CA пишемо як AC. */
const st = (l: Troie, i: number) => (i === 2 ? l[0] + l[2] : l[i] + l[i + 1]);
const suma = (t: number[]) => t.reduce((a, x) => a + x, 0);
const chastyn = (n: number) => mnozh(n, 'частина', 'частини', 'частин');

/** Два подібні трикутники з цілими сторонами: перший у u разів, другий у v разів більший за форму; k = v : u. */
function para(r: Vypadok, max = 40) {
  for (;;) {
    const f = r.vybir(FORMY);
    const [u, v] = r.rizni(2, 1, 6);
    if (Math.max(u, v) > 3 * Math.min(u, v) || Math.max(...f) * Math.max(u, v) > max) continue;
    return { f, u, v, s1: f.map((x) => x * u) as Storony, s2: f.map((x) => x * v) as Storony };
  }
}
/** Коефіцієнт p : q як десятковий дріб (знаменник 2, 4 чи 5) — або null, якщо дріб нескінченний. */
function koef(p: number, q: number): string | null {
  const v = Math.round((p / q) * 100);
  return v * q === p * 100 ? des(v, 2) : null;
}
const drib = (p: number, q: number) => `${p / nsd(p, q)}/${q / nsd(p, q)}`;

// ——— Рівень 1 ———

/** k — сторона першого названого до відповідної сторони другого. */
function koefitsiient(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [l1, l2] = r.vybir(LITERY);
    const { s1, s2, u, v } = para(r);
    const k = koef(u, v);
    if (!k) continue;
    const i = r.chyslo(0, 2);
    const zMalunkom = r.shans();
    return {
      pytannia: `${tr(l1)} ∼ ${tr(l2)}, ${st(l1, i)} = ${s1[i]} см, ${st(l2, i)} = ${s2[i]} см. Знайди коефіцієнт подібності k = ${st(l1, i)} : ${st(l2, i)}.`,
      malunok: zMalunkom
        ? podibniTrykutnyky({
            storony: s1,
            k: v / u,
            litery1: l1,
            litery2: l2,
            dugy: [1, 2, 3],
            pidpysySt1: [0, 1, 2].map((x) => (x === i ? `${s1[i]} см` : undefined)),
            pidpysySt2: [0, 1, 2].map((x) => (x === i ? `${s2[i]} см` : undefined)),
          })
        : undefined,
      nevidome: 'k',
      vidpovid: Number.isInteger(u / v) ? k : [k, drib(u, v)],
      pidkazka: `Поділи сторону першого трикутника на відповідну сторону другого.`,
      rozviazok: `k = ${s1[i]} : ${s2[i]} = ${k}.`,
    };
  }
}

/** Кути: відповідні рівні, третій — з суми 180°. */
function kuty(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  for (;;) {
    const [a, b] = [r.chyslo(35, 100), r.chyslo(35, 100)];
    const c = 180 - a - b;
    if (c < 35 || c > 100 || new Set([a, b, c, 90]).size < 4) continue;
    const k = [a, b, c];
    const [i, j] = r.rizni(2, 0, 2);
    const s = 3 - i - j;
    // Питаємо або відповідний до відомого кут, або третій.
    const priamo = r.shans(0.4);
    const x = priamo ? j : s;
    return {
      pytannia: `${tr(l1)} ∼ ${tr(l2)}, ∠${l1[i]} = ${k[i]}°, ∠${l1[j]} = ${k[j]}°. Знайди ∠${l2[x]}.`,
      vidpovid: k[x],
      odynytsi: '°',
      pidkazka: `Кути подібних трикутників відповідно рівні. Букви ${l1[x]} і ${l2[x]} стоять у назвах на одному місці.`,
      rozviazok: priamo
        ? `Вершині ${l2[x]} відповідає вершина ${l1[x]}, тож ∠${l2[x]} = ∠${l1[x]} = ${k[x]}°.`
        : `Кут ${l1[x]} дорівнює 180° − ${k[i]}° − ${k[j]}° = ${k[x]}°. Вершині ${l2[x]} відповідає ${l1[x]}, тож ∠${l2[x]} = ${k[x]}°.`,
    };
  }
}

/** Сторони: три сторони першого й одна другого — знайти ще одну. */
function storona(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  const { s1, s2, u, v } = para(r);
  const [i, j] = r.rizni(2, 0, 2); // i — відома пара, j — шукана сторона другого
  return {
    pytannia: `${tr(l1)} ∼ ${tr(l2)}. ${[0, 1, 2].map((x) => `${st(l1, x)} = ${s1[x]} см`).join(', ')}, ${st(l2, i)} = ${s2[i]} см. Знайди ${st(l2, j)}.`,
    malunok: podibniTrykutnyky({
      storony: s1,
      k: v / u,
      litery1: l1,
      litery2: l2,
      dugy: [1, 2, 3],
      pidpysySt1: s1.map((x) => `${x} см`),
      pidpysySt2: [0, 1, 2].map((x) => (x === i ? `${s2[i]} см` : x === j ? '?' : undefined)),
    }),
    vidpovid: s2[j],
    odynytsi: 'см',
    pidkazka: `Відповідні сторони: ${st(l1, i)} і ${st(l2, i)}, ${st(l1, j)} і ${st(l2, j)}. Склади пропорцію.`,
    rozviazok: `${st(l2, j)} : ${st(l1, j)} = ${st(l2, i)} : ${st(l1, i)}. ${st(l2, j)} дорівнює ${s1[j]} · ${s2[i]} : ${s1[i]} = ${s2[j]} см.`,
  };
}

// ——— Рівень 2 ———

/** Яка сторона відповідає? Порядок букв у назвах, а не абетка. */
function vidpovidna(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY.slice(1));
  const m = r.peremishaty(l2) as Troie;
  const i = r.chyslo(0, 2);
  // Кнопки пишемо в абетковому порядку букв, щоб запис не підказував відповідність.
  const zapys = (x: number) => [...st(m, x)].sort().join('');
  if (r.shans(0.35)) {
    return {
      pytannia: `${tr(l1)} ∼ ${tr(m)}. Який кут трикутника ${[...l2].sort().join('')} дорівнює куту ${l1[i]}?`,
      vidpovid: `∠${m[i]}`,
      varianty: [...l2].sort().map((x) => `∠${x}`),
      pidkazka: `На якому місці в назві ${l1.join('')} стоїть буква ${l1[i]}?`,
      rozviazok: `Відповідні вершини стоять у назвах на однакових місцях: ${l1.map((x, j) => `${x} → ${m[j]}`).join(', ')}. Тож ∠${l1[i]} = ∠${m[i]}.`,
    };
  }
  return {
    pytannia: `${tr(l1)} ∼ ${tr(m)}. Яка сторона другого трикутника відповідає стороні ${st(l1, i)}?`,
    vidpovid: zapys(i),
    varianty: [0, 1, 2].map(zapys).sort(),
    pidkazka: `Випиши пари вершин за порядком букв: ${l1[0]} → ${m[0]}, …`,
    rozviazok: `Пари вершин: ${l1.map((x, j) => `${x} → ${m[j]}`).join(', ')}. Стороні ${st(l1, i)} відповідає ${st(m, i)}${st(m, i) === zapys(i) ? '' : `, тобто ${zapys(i)}`}.`,
  };
}

/** Другий трикутник повернуто чи перевернуто: відповідні сторони шукаємо за дугами кутів. */
function povernutyi(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY.slice(1));
  const { s1, s2, u, v } = para(r);
  const m = r.peremishaty(l2) as Troie; // вершина i другого відповідає вершині i першого
  const [i, j] = r.rizni(2, 0, 2);
  const kutiv = l1.map((b, x) => `∠${b} = ∠${m[x]}`).join(', ');
  return {
    pytannia: `Трикутники на малюнку подібні, рівні кути позначено однаковою кількістю дуг: ${kutiv}. Знайди сторону, позначену «?».`,
    malunok: podibniTrykutnyky({
      storony: s1,
      k: v / u,
      litery1: l1,
      litery2: m,
      dugy: [1, 2, 3],
      povorot2: r.vybir([75, 110, 150, 180, 215, 250, 290]),
      dzerkalo2: r.shans(),
      pidpysySt1: [0, 1, 2].map((x) => (x === i || x === j ? `${s1[x]} см` : undefined)),
      pidpysySt2: [0, 1, 2].map((x) => (x === i ? `${s2[x]} см` : x === j ? '?' : undefined)),
    }),
    vidpovid: s2[j],
    odynytsi: 'см',
    pidkazka: 'Відповідні сторони лежать навпроти рівних кутів. Знайди пару для кожної підписаної сторони.',
    rozviazok: `Навпроти рівних кутів лежать пари: ${st(l1, i)} і ${st(m, i)}, ${st(l1, j)} і ${st(m, j)}. ${st(m, j)} дорівнює ${s1[j]} · ${s2[i]} : ${s1[i]} = ${s2[j]} см.`,
  };
}

/** Чи пропорційні сторони? Пастка — до кожної додали те саме число. */
function chyProportsiini(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  const { s1, f, u } = para(r, 24);
  const vporiadkuvaty = (t: number[]) => [...t].sort((a, b) => a - b);
  const a = vporiadkuvaty(s1);
  let b: number[];
  if (tak) {
    let v = r.chyslo(1, 6);
    while (v === u) v = r.chyslo(1, 6);
    b = vporiadkuvaty(f.map((x) => x * v));
  } else {
    const d = r.chyslo(2, 9);
    b = a.map((x) => x + d);
  }
  const vyd = (t: number[]) => `${t[0]} см, ${t[1]} см і ${t[2]} см`;
  const [v1, v2] = [`${b[0]} : ${a[0]}`, `${b[2]} : ${a[2]}`];
  const [n1, d1] = [b[0] / nsd(b[0], a[0]), a[0] / nsd(b[0], a[0])];
  return {
    pytannia: `Сторони одного трикутника — ${vyd(a)}, другого — ${vyd(b)}. Чи пропорційні вони?`,
    vidpovid: tak ? 'Так' : 'Ні',
    varianty: TN,
    pidkazka: `Поділи найменшу сторону на найменшу, найбільшу — на найбільшу: ${v1} і ${v2}. Чи однакові відношення?`,
    rozviazok: tak
      ? `Усі три відношення однакові: ${b.map((x, i) => `${x}/${a[i]}`).join(' = ')}${b[0] === n1 ? '' : ` = ${n1}/${d1}`}. Так, пропорційні.`
      : `Кожна сторона довша на ${b[0] - a[0]} см — це однакова різниця, а не відношення. Добутки навхрест різні: ${b[0]} · ${a[2]} = ${b[0] * a[2]}, а ${b[2]} · ${a[0]} = ${b[2] * a[0]}. Ні.`,
  };
}

/** Периметри відносяться як сторони. */
function perymetry(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [l1, l2] = r.vybir(LITERY);
    const { s1, s2, u, v } = para(r);
    const k = koef(u, v);
    if (!k) continue;
    const [P1, P2] = [suma(s1), suma(s2)];
    if (r.shans()) {
      return {
        pytannia: `${tr(l1)} ∼ ${tr(l2)} з коефіцієнтом подібності k = ${k}. Периметр трикутника ${l2.join('')} дорівнює ${P2} см. Знайди периметр трикутника ${l1.join('')}.`,
        vidpovid: P1,
        odynytsi: 'см',
        pidkazka: `k — у скільки разів сторони першого трикутника довші за сторони другого. А периметр?`,
        rozviazok: `Кожна сторона множиться на ${k}, тож і периметр теж: ${P2} · ${k} = ${P1} см.`,
      };
    }
    const i = r.chyslo(0, 2);
    return {
      pytannia: `${tr(l1)} ∼ ${tr(l2)}, ${st(l1, i)} = ${s1[i]} см, ${st(l2, i)} = ${s2[i]} см, периметр трикутника ${l1.join('')} — ${P1} см. Знайди периметр трикутника ${l2.join('')}.`,
      vidpovid: P2,
      odynytsi: 'см',
      pidkazka: 'Периметри подібних трикутників відносяться так само, як відповідні сторони.',
      rozviazok: `Відношення периметрів дорівнює відношенню сторін ${st(l2, i)} і ${st(l1, i)}. Периметр дорівнює ${P1} · ${s2[i]} : ${s1[i]} = ${P2} см.`,
    };
  }
}

/** Назвали у зворотному порядку — коефіцієнт обернений. */
function obernenyi(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  for (;;) {
    const [p, q] = r.rizni(2, 1, 9);
    if (nsd(p, q) !== 1) continue;
    const zap = (a: number, b: number) => (b === 1 ? `${a}` : `$\\frac{${a}}{${b}}$`);
    const des1 = koef(q, p);
    return {
      pytannia: `${tr(l1)} ∼ ${tr(l2)} з коефіцієнтом ${zap(p, q)}. З яким коефіцієнтом ${tr(l2)} ∼ ${tr(l1)}?${p === 1 ? '' : ' Дріб запиши через риску.'}`,
      nevidome: 'k',
      vidpovid: p === 1 ? q : des1 ? [`${q}/${p}`, des1] : `${q}/${p}`,
      pokaz: p === 1 ? undefined : `$\\frac{${q}}{${p}}$`,
      pidkazka: 'Тепер ділимо навпаки: сторону другого трикутника на сторону першого.',
      rozviazok: `Якщо ${st(l1, 0)} : ${st(l2, 0)} — це ${zap(p, q)}, то ${st(l2, 0)} : ${st(l1, 0)} — обернене число ${zap(q, p)}.`,
    };
  }
}

// ——— Рівень 3 ———

const YAKA = ['найменшу', 'середню за довжиною', 'найбільшу'];
/** Сторони першого і периметр другого — знайти сторону другого. */
function zaPerymetrom(r: Vypadok): TrenZavdannia {
  const { s1, s2 } = para(r);
  const [a, b] = [[...s1].sort((x, y) => x - y), [...s2].sort((x, y) => x - y)];
  const [P1, P2] = [suma(a), suma(b)];
  const i = r.vybir([0, 2]);
  return {
    pytannia: `Сторони трикутника — ${a[0]} см, ${a[1]} см і ${a[2]} см. Периметр подібного йому трикутника — ${P2} см. Знайди його ${YAKA[i]} сторону.`,
    vidpovid: b[i],
    odynytsi: 'см',
    pidkazka: 'Знайди периметр першого трикутника. Сторони відносяться так само, як периметри.',
    rozviazok: `Периметр першого: ${a.join(' + ')} = ${P1} см. Сторона дорівнює ${a[i]} · ${P2} : ${P1} = ${b[i]} см.`,
  };
}

/** Відповідні сторони відносяться як m : n, відома різниця або сума. */
function riznytsiaStorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, n] = r.rizni(2, 1, 8).sort((a, b) => a - b);
    if (nsd(m, n) !== 1 || n > 4 * m) continue;
    const x = r.chyslo(2, 7);
    const zSumoiu = r.shans(0.4);
    const menshu = r.shans();
    const c = zSumoiu ? m + n : n - m;
    const v = (menshu ? m : n) * x;
    const mx = m === 1 ? 'x' : `${m}x`;
    return {
      pytannia: `Відповідні сторони двох подібних трикутників відносяться як ${m} : ${n}, а їхня ${zSumoiu ? 'сума' : 'різниця'} — ${c * x} см. Знайди ${menshu ? 'меншу' : 'більшу'} з цих двох сторін.`,
      vidpovid: v,
      odynytsi: 'см',
      pidkazka: `Познач сторони ${mx} і ${n}x.`,
      rozviazok: `Нехай сторони ${mx} і ${n}x. ${zSumoiu ? `${mx} + ${n}x` : `${n}x − ${mx}`} = ${c * x}, ${c === 1 ? '' : `${c}x = ${c * x}, `}x = ${x}. Шукана сторона дорівнює ${menshu ? m : n} · ${x} = ${v} см.`,
    };
  }
}

/** План трикутної ділянки. */
function plan(r: Vypadok): TrenZavdannia {
  const f = [...r.vybir(FORMY)].sort((a, b) => a - b);
  const i = r.vybir([1, 2]);
  // Скільки метрів відповідає 1 см плану — щоб справжні розміри були як у житті.
  const [vyhliad, rid, chyi, vidX, doX] = r.vybir([
    ['Трикутна ділянка', 'її', 'ділянки', 5, 12],
    ['Трикутна клумба', 'її', 'клумби', 2, 3],
    ['Трикутний майданчик', 'його', 'майданчика', 3, 6],
  ] as [string, string, string, number, number][]);
  const x = r.chyslo(vidX, doX);
  if (r.shans(0.4)) {
    const P = suma(f);
    return {
      pytannia: `${vyhliad} на плані має сторони ${f[0]} см, ${f[1]} см і ${f[2]} см. Насправді найменша сторона ${chyi} — ${f[0] * x} м. Скільки метрів огорожі треба, щоб обгородити ${rid}?`,
      vidpovid: P * x,
      odynytsi: 'м',
      pidkazka: 'План подібний до ділянки. Скільком метрам відповідає 1 см плану?',
      rozviazok: `1 см плану — це ${f[0] * x} : ${f[0]} = ${x} м. Периметр на плані: ${f.join(' + ')} = ${P} см, тож насправді ${P} · ${x} = ${P * x} м.`,
    };
  }
  return {
    pytannia: `${vyhliad} на плані має сторони ${f[0]} см, ${f[1]} см і ${f[2]} см. Насправді найменша сторона ${chyi} — ${f[0] * x} м. Знайди справжню довжину сторони, яка на плані ${f[i]} см.`,
    vidpovid: f[i] * x,
    odynytsi: 'м',
    pidkazka: 'Трикутник на плані подібний до справжнього. Скільком метрам відповідає 1 см плану?',
    rozviazok: `1 см плану — це ${f[0] * x} : ${f[0]} = ${x} м. Сторона дорівнює ${f[i]} · ${x} = ${f[i] * x} м.`,
  };
}

/** Кути одного трикутника у відношенні m : n : p — знайти кут подібного. */
function kutyUVidnoshenni(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  for (;;) {
    const v = [r.chyslo(1, 7), r.chyslo(1, 7), r.chyslo(1, 7)];
    const s = suma(v);
    if (180 % s || nsd(nsd(v[0], v[1]), v[2]) !== 1 || Math.min(...v) * (180 / s) < 20) continue;
    if (v[0] === v[1] && v[1] === v[2]) continue;
    const i = r.chyslo(0, 2);
    const x = 180 / s;
    return {
      pytannia: `Кути ${l1[0]}, ${l1[1]}, ${l1[2]} трикутника ${l1.join('')} відносяться як ${v.join(' : ')}. ${tr(l1)} ∼ ${tr(l2)}. Знайди ∠${l2[i]}.`,
      vidpovid: v[i] * x,
      odynytsi: '°',
      pidkazka: `Знайди кут ${l1[i]}: разом три кути дають 180°. Кути подібних трикутників рівні.`,
      rozviazok: `Усього ${v.join(' + ')} = ${s} ${chastyn(s)}, одна — 180° : ${s} = ${x}°. ∠${l2[i]} = ∠${l1[i]}, він дорівнює ${v[i]} · ${x}° = ${v[i] * x}°.`,
    };
  }
}

/** Сума периметрів і коефіцієнт. */
function sumaPerymetriv(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  for (;;) {
    const [m, n] = r.rizni(2, 1, 6);
    if (nsd(m, n) !== 1 || Math.max(m, n) > 4 * Math.min(m, n)) continue;
    const x = r.chyslo(4, 12);
    const [P1, P2] = [m * x, n * x];
    if (Math.min(P1, P2) < 9 || Math.max(P1, P2) > 72) continue;
    const pershyi = r.shans();
    return {
      pytannia: `${tr(l1)} ∼ ${tr(l2)}, ${st(l1, 0)} : ${st(l2, 0)} = ${m} : ${n}. Сума периметрів цих трикутників — ${P1 + P2} см. Знайди периметр трикутника ${(pershyi ? l1 : l2).join('')}.`,
      vidpovid: pershyi ? P1 : P2,
      odynytsi: 'см',
      pidkazka: `Периметри теж відносяться як ${m} : ${n}. Скільки це частин разом?`,
      rozviazok: `Периметри відносяться як ${m} : ${n}, разом ${m} + ${n} = ${m + n} ${chastyn(m + n)}. Одна частина дорівнює ${P1 + P2} : ${m + n} = ${x} см. Периметр дорівнює ${pershyi ? m : n} · ${x} = ${pershyi ? P1 : P2} см.`,
    };
  }
}

export default {
  rivni: ['коефіцієнт, рівні кути, сторона за малюнком', 'відповідні сторони, пастка «додали однаково», периметри', 'сторона за периметром, план, відношення'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([koefitsiient, kuty, storona, storona])(r);
    if (riven === 2) return r.vybir([vidpovidna, povernutyi, povernutyi, chyProportsiini, perymetry, obernenyi])(r);
    return r.vybir([zaPerymetrom, riznytsiaStorin, plan, kutyUVidnoshenni, sumaPerymetriv])(r);
  },
} satisfies Henerator;
