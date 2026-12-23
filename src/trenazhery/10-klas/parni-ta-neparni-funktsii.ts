// Парні й непарні функції (Істер, алгебра 10, § 2): f(−a) за f(a), вид функції за формулою і за графіком (зокрема пастка
// з несиметричною областю визначення), половина графіка, 2f(−a) − 3g(−a), f(x) = ax⁵ + bx³ + c, нулі парної й непарної
// функції, парність разом із монотонністю, параметр.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import { hrafikKuskiv, type Kusok, type Vikno } from '../kusky.ts';

type Vyd = 'парна' | 'непарна' | 'ні парна, ні непарна';
const VYDY: Vyd[] = ['парна', 'непарна', 'ні парна, ні непарна'];
const plius = (b: number) => (b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
const perelik = (s: string[]) => (s.length > 1 ? `${s.slice(0, -1).join(', ')} і ${s[s.length - 1]}` : s[0]);

/** Вид функції обчисленням: у точках x і −x. NaN — точка поза областю визначення. */
function vydFunktsii(f: (x: number) => number): Vyd {
  let [parna, neparna] = [true, true];
  for (let i = 1; i <= 60; i++) {
    const x = i * 0.15;
    const [p, l] = [f(x), f(-x)];
    if (!Number.isFinite(p) && !Number.isFinite(l)) continue;
    if (!Number.isFinite(p) || !Number.isFinite(l)) return 'ні парна, ні непарна';
    if (Math.abs(p - l) > 1e-7) parna = false;
    if (Math.abs(p + l) > 1e-7) neparna = false;
  }
  return parna ? 'парна' : neparna ? 'непарна' : 'ні парна, ні непарна';
}

// ——— f(−a) за f(a) ———

function znachenniaProtylezhnoho(r: Vypadok): TrenZavdannia {
  const parna = r.shans();
  const a = r.krim(-9, 9, [0]);
  const b = r.krim(-12, 12, [0, a, -a]);
  const v = parna ? b : -b;
  return {
    pytannia: `Функція $f$ ${parna ? 'парна' : 'непарна'} і $f(${tz(a)}) = ${tz(b)}$. Знайди $f(${tz(-a)})$.`,
    vidpovid: ch(v),
    nevidome: `$f(${tz(-a)})$`,
    pidkazka: `Числа ${ch(a)} і ${ch(-a)} протилежні. Які значення має в них ${parna ? 'парна' : 'непарна'} функція: однакові чи протилежні?`,
    rozviazok: parna ? `У парної функції значення для протилежних чисел однакові: $f(${tz(-a)}) = f(${tz(a)}) = ${tz(v)}$.` : `У непарної функції значення для протилежних чисел протилежні: $f(${tz(-a)}) = -f(${tz(a)}) = ${tz(v)}$.`,
  };
}

function kombinatsiia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.chyslo(1, 9);
    const [f, g] = [r.krim(-9, 9, [0]), r.krim(-9, 9, [0])];
    const fNeparna = r.shans();
    const gNeparna = r.shans(0.3) ? fNeparna : !fNeparna;
    const [m, n] = [r.vybir([1, 1, 2, 3]), r.vybir([-3, -2, -1, 1, 2, 3])];
    const [f1, g1] = [fNeparna ? -f : f, gNeparna ? -g : g];
    const v = m * f1 + n * g1;
    if (!fNeparna && !gNeparna) continue;
    const k = (z: number) => (Math.abs(z) === 1 ? '' : Math.abs(z));
    const slovo = (np: boolean) => (np ? 'непарна' : 'парна');
    return {
      pytannia: `Функція $f$ ${slovo(fNeparna)}, функція $g$ ${slovo(gNeparna)}, $f(${a}) = ${tz(f)}$, $g(${a}) = ${tz(g)}$. Знайди значення виразу.`,
      vyraz: `$${k(m)}f(-${a}) ${n < 0 ? '-' : '+'} ${k(n)}g(-${a})$`,
      vidpovid: ch(v),
      nevidome: '',
      pidkazka: `Спершу окремо знайди f(−${a}) і g(−${a}).`,
      rozviazok: `$f(-${a}) = ${tz(f1)}$ (${slovo(fNeparna)}), $g(-${a}) = ${tz(g1)}$ (${slovo(gNeparna)}). Маємо $${m === 1 ? tz(f1) : `${m} \\cdot ${vd(f1)}`} ${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 ? vd(g1) : `${Math.abs(n)} \\cdot ${vd(g1)}`} = ${tz(v)}$.`,
    };
  }
}

// ——— Вид функції за формулою ———

interface Formula {
  tex: string;
  f: (x: number) => number;
  /** Що виходить після підстановки −x — для розв'язку. */
  chomu: string;
}

const mnohochlen = (k: number[]): Formula => {
  const minus = k.map((c, i) => (i % 2 ? -c : c));
  return { tex: `y = ${tex(k)}`, f: (x) => k.reduce((s, c, i) => s + c * x ** i, 0), chomu: `f(-x) = ${tex(minus.map((c) => c || 0))}` };
};

function formulaProsta(r: Vypadok): Formula {
  const c = () => r.krim(-6, 6, [0]);
  const c1 = () => r.vybir([1, 1, -1, 2, 3, -2]);
  const cil = r.vybir(VYDY);
  if (cil === 'парна')
    return r.vybir([
      () => mnohochlen([c(), 0, c1()]),
      () => mnohochlen([c(), 0, c(), 0, c1()]),
      () => mnohochlen([0, 0, c(), 0, c1()]),
      () => {
        const [a, b] = [c1(), c()];
        return { tex: `y = ${a === 1 ? '' : a === -1 ? '-' : a}|x|${plius(b)}`, f: (x: number) => a * Math.abs(x) + b, chomu: `|-x| = |x|$, тож $f(-x) = f(x)` };
      },
      () => {
        const a = c();
        return { tex: `y = ${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{x^{2}}`, f: (x: number) => a / (x * x), chomu: `(-x)^{2} = x^{2}$, тож $f(-x) = f(x)` };
      },
    ])();
  if (cil === 'непарна')
    return r.vybir([
      () => mnohochlen([0, c(), 0, c1()]),
      () => mnohochlen([0, r.vybir([2, 4, 6, -2, -4, 3])]),
      () => mnohochlen([0, 0, 0, c(), 0, c1()]),
      () => {
        const a = c();
        return { tex: `y = ${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{x}`, f: (x: number) => a / x, chomu: `f(-x) = \\frac{${tz(a)}}{-x} = ${a > 0 ? '-' : ''}\\frac{${Math.abs(a)}}{x}` };
      },
    ])();
  return r.vybir([() => mnohochlen([0, c(), c1()]), () => mnohochlen([c(), 0, 0, c1()]), () => mnohochlen([c(), c()]), () => mnohochlen([0, 0, c(), c1()]), () => mnohochlen([c(), c(), c1()])])();
}

const VYSNOVOK: Record<Vyd, string> = {
  парна: 'Це $f(x)$, тож функція парна.',
  непарна: 'Це $-f(x)$, тож функція непарна.',
  'ні парна, ні непарна': 'Це не $f(x)$ і не $-f(x)$, тож функція ні парна, ні непарна.',
};

function vydZaFormuloiu(r: Vypadok): TrenZavdannia {
  const F = formulaProsta(r);
  const vyd = vydFunktsii(F.f);
  return {
    pytannia: `Визнач, якою є функція $${F.tex}$.`,
    vidpovid: vyd,
    varianty: VYDY,
    pidkazka: 'Заміни x на −x і спрости. Парний степінь мінус «з\'їдає», непарний — залишає.',
    rozviazok: `$${F.chomu}$. ${VYSNOVOK[vyd]}`,
  };
}

/** Пастки: несиметрична область визначення, дужки, модуль, дріб. */
function vydZPastkoiu(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(1, 7);
  const b = r.krim(1, 9, [a]);
  const n = r.vybir([2, 3, 4]);
  const naVidrizku = (f: (x: number) => number, p: number, q: number) => (x: number) => (x < p || x > q ? NaN : f(x));
  type P = { t: string; f: (x: number) => number; chomu: string };
  const p = r.vybir<() => P>([
    () => ({ t: `y = (x - ${a})^{2}`, f: (x) => (x - a) ** 2, chomu: `Розкриваємо дужки: $x^{2} - ${2 * a}x + ${a * a}$. Доданок з $x$ змінює знак, решта — ні.` }),
    () => ({ t: `y = (x - ${a})(x + ${a})`, f: (x) => (x - a) * (x + a), chomu: `Розкриваємо дужки: $x^{2} - ${a * a}$. Після заміни $x$ на $-x$ нічого не змінилося.` }),
    () => ({ t: `y = x(x^{2} - ${a})`, f: (x) => x * (x * x - a), chomu: `Перший множник змінює знак, вираз у дужках — ні, тож змінює знак увесь добуток.` }),
    () => ({ t: `y = x|x|`, f: (x) => x * Math.abs(x), chomu: `Множник $x$ змінює знак, а $|x|$ — ні, тож змінює знак увесь добуток.` }),
    () => ({ t: `y = |x| + ${a === 1 ? '' : a}x`, f: (x) => Math.abs(x) + a * x, chomu: `Доданок $|x|$ не змінюється, а $${a === 1 ? '' : a}x$ змінює знак.` }),
    () => ({ t: `y = |x - ${a}|`, f: (x) => Math.abs(x - a), chomu: `Перевіряємо число ${a}: $f(${a}) = 0$, а $f(-${a}) = ${2 * a}$. Значення ні однакові, ні протилежні.` }),
    () => ({ t: `y = \\sqrt{x} + ${a}`, f: (x) => Math.sqrt(x) + a, chomu: `Область визначення $[0; +\\infty)$ не симетрична відносно нуля.` }),
    () => ({ t: `y = \\sqrt{${a * a} - x^{2}}`, f: (x) => Math.sqrt(a * a - x * x), chomu: `Область визначення $[-${a}; ${a}]$ симетрична, а $x^{2}$ від заміни $x$ на $-x$ не змінюється.` }),
    () => ({ t: `y = \\frac{x^{2} + ${a}}{x}`, f: (x) => (x * x + a) / x, chomu: `Чисельник не змінюється, знаменник змінює знак, тож змінює знак увесь дріб.` }),
    () => ({ t: `y = \\frac{x^{3}}{x^{2} + ${a}}`, f: (x) => x ** 3 / (x * x + a), chomu: `Чисельник змінює знак, знаменник — ні, тож змінює знак увесь дріб.` }),
    () => ({ t: `y = \\frac{${b}}{x - ${a}}`, f: (x) => (Math.abs(x - a) < 1e-9 ? NaN : b / (x - a)), chomu: `Число ${a} не входить в область визначення, а $-${a}$ входить: вона не симетрична відносно нуля.` }),
    () => ({ t: `y = x^{${n}}`, f: (x) => x ** n, chomu: '' }),
    () => ({ t: `y = x^{${n}}`, f: (x) => x ** n, chomu: '' }),
  ])();
  if (!p.chomu) {
    // Степінь на відрізку: симетричному чи ні.
    const sym = r.shans(0.35);
    const q = r.chyslo(2, 7);
    const l = sym ? q : r.krim(0, 7, [q]);
    const f = naVidrizku((x) => x ** n, -l, q);
    const vyd = sym ? vydFunktsii(f) : 'ні парна, ні непарна';
    return {
      pytannia: `Функцію $y = x^{${n}}$ задано лише на відрізку $[${tz(-l || 0)}; ${q}]$. Визнач, якою вона є.`,
      vidpovid: vyd,
      varianty: VYDY,
      pidkazka: 'Чи симетрична область визначення відносно нуля?',
      rozviazok: sym
        ? `Відрізок $[-${q}; ${q}]$ симетричний відносно нуля, а показник ${n} ${n % 2 ? 'непарний' : 'парний'}. Функція ${vyd}.`
        : `Відрізок $[${tz(-l || 0)}; ${q}]$ не симетричний відносно нуля: наприклад, ${l < q ? `число ${q} у ньому є, а числа −${q} немає` : `число −${l} у ньому є, а числа ${l} немає`}. Функція ні парна, ні непарна.`,
    };
  }
  // Число 7 · 0,15 тощо може не влучити в особливу точку x = a, тож її перевіряємо окремо.
  const osoblyva = !Number.isFinite(p.f(a)) !== !Number.isFinite(p.f(-a));
  const vyd = osoblyva ? 'ні парна, ні непарна' : vydFunktsii(p.f);
  const vysnovok = vyd === 'парна' ? 'Функція парна.' : vyd === 'непарна' ? 'Функція непарна.' : 'Функція ні парна, ні непарна.';
  return {
    pytannia: `Визнач, якою є функція $${p.t}$.`,
    vidpovid: vyd,
    varianty: VYDY,
    pidkazka: 'Почни з області визначення: чи симетрична вона відносно нуля? Потім заміни x на −x.',
    rozviazok: `${p.chomu} ${vysnovok}`,
  };
}

// ——— Вид функції за графіком ———

function vydZaHrafikom(r: Vypadok, zPastkoiu = false): TrenZavdannia {
  const z = r.shans() ? 1 : -1;
  const c = r.chyslo(-2, 3);
  const V: Vikno = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
  const usiudy = (f: (x: number) => number): Kusok[] => [{ f, vid: null, do_: null }];
  const m = r.krim(-2, 2, [0]);
  const nakhyl = r.vybir([0.5, 1]);
  const kusky = zPastkoiu
    ? r.vybir<() => Kusok[]>([
        () => [{ f: (x) => (z * x * x) / 2 + c, vid: -r.chyslo(1, 2), do_: 3 }],
        () => [{ f: (x) => (z * x * x) / 2 + c, vid: -3, do_: 3 }],
        () => [{ f: (x) => (z * x ** 3) / 6, vid: -2, do_: 3 }],
        () => [{ f: (x) => (z * x ** 3) / 6, vid: -3, do_: 3 }],
        () => usiudy((x) => (z * (x ** 3 - 9 * x)) / 6),
        () => usiudy((x) => (z * (x ** 3 - 9 * x)) / 6 + m),
        () => usiudy((x) => (z * (x ** 4 - 10 * x * x)) / 8 + 2 * z),
      ])()
    : r.vybir<() => Kusok[]>(
        r.vybir<(() => Kusok[])[]>([
          [() => usiudy((x) => z * x * x - z * 2), () => usiudy((x) => z * Math.abs(x) + c), () => usiudy((x) => (z * x * x) / 2 + c)],
          [
            () => usiudy((x) => (z * x ** 3) / 4),
            () => usiudy((x) => z * nakhyl * x),
            () => [
              { f: (x) => (z * 4) / x, vid: null, do_: -1e-6, bezKintsiv: true },
              { f: (x) => (z * 4) / x, vid: 1e-6, do_: null, bezKintsiv: true },
            ],
          ],
          [
            () => usiudy((x) => z * (x - m) ** 2 - z * 2),
            () => usiudy((x) => z * Math.abs(x - m) + c),
            () => usiudy((x) => (z * x) / 2 + m),
            () => usiudy((x) => (z * x ** 3) / 4 + m),
          ],
        ]),
      )();
  const f = (x: number) => {
    const k = kusky.find((q) => (q.vid === null || x >= q.vid) && (q.do_ === null || x <= q.do_));
    return k ? k.f(x) : NaN;
  };
  const vyd = vydFunktsii(f);
  const [vid, do_] = [kusky[0].vid, kusky[kusky.length - 1].do_];
  const nesym = kusky.length === 1 && vid !== null && do_ !== null && vid !== -do_;
  return {
    malunok: hrafikKuskiv(V, { kusky, opys: 'Графік функції y = f(x) на координатній площині' }),
    pytannia: 'Визнач, якою є функція, графік якої на малюнку.',
    vidpovid: vyd,
    varianty: VYDY,
    pidkazka: 'Уяви, що аркуш згинають по осі y. Чи збігаються половини? А якщо графік повернути на 180° навколо точки (0; 0)?',
    rozviazok:
      vyd === 'парна'
        ? 'Ліва і права половини симетричні відносно осі $y$: протилежним $x$ відповідають однакові $y$. Функція парна.'
        : vyd === 'непарна'
          ? 'Графік симетричний відносно початку координат: протилежним $x$ відповідають протилежні $y$. Функція непарна.'
          : nesym
            ? `Графік побудовано на відрізку $[${tz(vid!)}; ${tz(do_!)}]$, а він не симетричний відносно нуля. Функція ні парна, ні непарна.`
            : 'Немає симетрії ні відносно осі $y$, ні відносно початку координат. Функція ні парна, ні непарна.',
  };
}

// ——— Половина графіка ———

function polovynaHrafika(r: Vypadok): TrenZavdannia {
  for (;;) {
    const parna = r.shans();
    const b = r.chyslo(4, 5);
    const ys = [parna ? r.chyslo(-3, 4) : 0];
    for (let x = 1; x <= b; x++) ys.push(ys[x - 1] + r.vybir([-3, -2, -1, 1, 2, 3]));
    if (ys.some((y) => y < -4 || y > 5)) continue;
    const a = r.chyslo(1, b);
    if (ys[a] === 0 || Math.abs(ys[a]) === a) continue;
    const kusky: Kusok[] = ys.slice(1).map((y, i) => ({ f: (x) => ys[i] + (y - ys[i]) * (x - i), vid: i, do_: i + 1 }));
    const v = parna ? ys[a] : -ys[a];
    return {
      malunok: hrafikKuskiv({ xMin: -b - 1, xMax: b + 1, yMin: Math.min(-2, ...ys) - 1, yMax: Math.max(2, ...ys) + 1 }, { kusky, opys: 'Права половина графіка функції, від осі y праворуч' }),
      pytannia: `На малюнку — частина графіка ${parna ? 'парної' : 'непарної'} функції $f$ для $x \\ge 0$. Знайди $f(-${a})$.`,
      vidpovid: ch(v),
      nevidome: `$f(-${a})$`,
      pidkazka: `Знайди на графіку f(${a}). Як пов'язані f(−${a}) і f(${a}) у ${parna ? 'парної' : 'непарної'} функції?`,
      rozviazok: `За графіком $f(${a}) = ${tz(ys[a])}$. Функція ${parna ? `парна, тож $f(-${a}) = f(${a}) = ${tz(v)}$` : `непарна, тож $f(-${a}) = -f(${a}) = ${tz(v)}$`}.`,
    };
  }
}

// ——— Рівень 3 ———

/** f(x) = ax⁵ + bx³ + c або парна частина + kx: f(−p) за f(p). */
function chastynyFunktsii(r: Vypadok): TrenZavdannia {
  const p = r.chyslo(2, 9);
  if (r.shans(0.65)) {
    const [st1, st2] = r.vybir([
      [5, 3],
      [3, 1],
      [7, 5],
      [5, 1],
    ]);
    const c = r.krim(-9, 9, [0]);
    const n = r.krim(-15, 15, [0]);
    const v = -n + c;
    const zapys = `ax^{${st1}} + bx${st2 === 1 ? '' : `^{${st2}}`}`;
    return {
      pytannia: `$f(x) = ${zapys}${plius(c)}$ і $f(${p}) = ${tz(n + c)}$. Знайди $f(-${p})$.`,
      vidpovid: ch(v),
      nevidome: `$f(-${p})$`,
      pidkazka: `Перші два доданки разом — непарна функція. Чому вони дорівнюють при x = ${p}? А при x = −${p}?`,
      rozviazok: `Непарна частина $${zapys}$ при $x = ${p}$ дорівнює $${tz(n + c)} - ${vd(c)} = ${tz(n)}$, а при $x = -${p}$ — протилежному числу $${tz(-n)}$. Отже, $f(-${p}) = ${tz(-n)}${plius(c)} = ${tz(v)}$.`,
    };
  }
  const k = r.krim(-5, 5, [0]);
  const n = r.krim(-15, 15, [0]);
  const zapys = 'ax^{4} + bx^{2}';
  const kx = `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x`;
  const fp = n + k * p;
  const v = n - k * p;
  return {
    pytannia: `$f(x) = ${zapys} ${kx}$ і $f(${p}) = ${tz(fp)}$. Знайди $f(-${p})$.`,
    vidpovid: ch(v),
    nevidome: `$f(-${p})$`,
    pidkazka: `Перші два доданки разом — парна функція: при x = ${p} і x = −${p} вона однакова. Знак змінює лише останній доданок.`,
    rozviazok: `Парна частина $${zapys}$ при $x = ${p}$ дорівнює $${tz(fp)} - ${vd(k * p)} = ${tz(n)}$, і при $x = -${p}$ вона така сама. Останній доданок при $x = -${p}$ дорівнює $${tz(-k * p)}$. Отже, $f(-${p}) = ${tz(n)}${plius(-k * p)} = ${tz(v)}$.`,
  };
}

function nuliSymetrychnoi(r: Vypadok): TrenZavdannia {
  const parna = r.shans();
  const slovo = parna ? 'Парна' : 'Непарна';
  const n = r.chyslo(1, 3);
  const dod = r.rizni(n, 1, 12).sort((a, b) => a - b);
  const zNulem = parna ? r.shans() : true;
  const usi = 2 * n + (zNulem ? 1 : 0);
  const vyd = r.vybir(['suma', 'skilky', 'naimenshyi'] as const);
  const spysok = perelik(dod.map((x) => `$${x}$`));
  if (vyd === 'suma')
    return {
      pytannia: `${slovo} функція має рівно ${usi === 2 ? 'два нулі' : usi === 3 ? 'три нулі' : usi === 4 ? 'чотири нулі' : usi === 5 ? "п'ять нулів" : usi === 6 ? 'шість нулів' : 'сім нулів'}, найбільший із них — $${dod[n - 1]}$. Знайди суму всіх нулів.`,
      vidpovid: 0,
      nevidome: '',
      pidkazka: 'Якщо число a — нуль такої функції, то й число −a теж нуль. Яка сума в кожній парі?',
      rozviazok: `Якщо $f(a) = 0$, то й $f(-a) = 0$: ненульові нулі розбиваються на пари протилежних чисел із сумою $0$.${usi % 2 ? ' Нуль без пари — це саме число $0$.' : ''} Сума всіх нулів $0$.`,
    };
  if (vyd === 'naimenshyi')
    return {
      pytannia: `${slovo} функція на проміжку $(0; +\\infty)$ має ${n === 1 ? 'один нуль' : 'лише такі нулі'}: ${spysok}. Знайди найменший з усіх нулів цієї функції.`,
      vidpovid: ch(-dod[n - 1]),
      nevidome: '$x$',
      pidkazka: "Від'ємні нулі протилежні додатним. Який із них найменший?",
      rozviazok: `Для кожного додатного нуля $a$ число $-a$ теж нуль. Найменшим буде число, протилежне найбільшому додатному нулю: $-${dod[n - 1]}$.`,
    };
  return {
    pytannia: `${slovo} функція визначена на всій числовій прямій${parna ? `, $f(0) ${zNulem ? '= 0' : '\\ne 0'}$,` : ''} і на проміжку $(0; +\\infty)$ має ${n === 1 ? 'лише один нуль' : 'лише такі нулі'}: ${spysok}. Скільки всього нулів у цієї функції?`,
    vidpovid: usi,
    nevidome: '',
    pidkazka: `Скільки нулів на проміжку (−∞; 0)? ${parna ? 'А що сказано про число 0?' : 'А яке значення непарної функції в нулі?'}`,
    rozviazok: `На $(0; +\\infty)$ нулів ${n}, стільки ж на $(-\\infty; 0)$. ${
      parna ? (zNulem ? 'Число $0$ теж нуль за умовою.' : 'Число $0$ нулем не є.') : 'Для непарної функції $f(0) = -f(0)$, тож $f(0) = 0$ — ще один нуль.'
    } Усього нулів: ${usi}.`,
  };
}

/** Парна / непарна функція з відомою монотонністю на [0; +∞): порівняти f(−a) і f(b). */
function parnistIMonotonnist(r: Vypadok): TrenZavdannia {
  const parna = r.shans(0.6);
  const zrostaie = r.shans();
  const [a, b] = r.rizni(2, 1, 9);
  const zMinusomPersha = r.shans();
  const [x1, x2] = zMinusomPersha ? [-a, b] : [a, -b];
  if (parna) {
    const bilshe = zrostaie === a > b;
    return {
      pytannia: `Парна функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на $[0; +\\infty)$. Порівняй значення.`,
      vyraz: `$f(${tz(x1)})$ □ $f(${tz(x2)})$`,
      vidpovid: bilshe ? '>' : '<',
      varianty: ['>', '<', '='],
      pidkazka: `Заміни f(−${zMinusomPersha ? a : b}) на рівне значення f(${zMinusomPersha ? a : b}) — і порівнюй на проміжку [0; +∞).`,
      rozviazok: `Функція парна, тож $f(-${zMinusomPersha ? a : b}) = f(${zMinusomPersha ? a : b})$. На $[0; +\\infty)$ вона ${zrostaie ? 'зростає' : 'спадає'}, а $${a} ${a > b ? '>' : '<'} ${b}$, тож $f(${a}) ${bilshe ? '>' : '<'} f(${b})$. Отже, $f(${tz(x1)}) ${bilshe ? '>' : '<'} f(${tz(x2)})$.`,
    };
  }
  // Непарна, зростає на [0; +∞) — отже, зростає і на (−∞; 0]: порівнюємо від'ємні числа.
  const bilshe = zrostaie === -a > -b;
  return {
    pytannia: `Непарна функція $f$ ${zrostaie ? 'зростає' : 'спадає'} на $[0; +\\infty)$. Порівняй значення.`,
    vyraz: `$f(-${a})$ □ $f(-${b})$`,
    vidpovid: bilshe ? '>' : '<',
    varianty: ['>', '<', '='],
    pidkazka: `Спершу порівняй f(${a}) і f(${b}), а потім зміни знаки обох значень.`,
    rozviazok: `$f(${a}) ${zrostaie === a > b ? '>' : '<'} f(${b})$, бо функція ${zrostaie ? 'зростає' : 'спадає'} на $[0; +\\infty)$. Функція непарна, тож значення для $-${a}$ і $-${b}$ протилежні, а від зміни знаків нерівність змінюється на протилежну: $f(-${a}) ${bilshe ? '>' : '<'} f(-${b})$.`,
  };
}

function parametr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.krim(-9, 9, [0]);
    const parna = r.shans();
    const duzhka = `(a ${a > 0 ? '-' : '+'} ${Math.abs(a)})`;
    const c = r.krim(-9, 9, [0]);
    const k = r.krim(-6, 6, [0]);
    if (c === a || k === a) continue;
    const zapys = parna
      ? r.vybir([`x^{2} + ${duzhka}x${plius(c)}`, `x^{4} + ${duzhka}x^{3}${plius(c)}`, `${duzhka}x^{3} + x^{2}${plius(c)}`])
      : r.vybir([`x^{3} + ${duzhka}x^{2} ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x`, `x^{3} ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x + ${duzhka}`, `x^{5} + ${duzhka}x^{4} + x`]);
    return {
      pytannia: `За якого значення $a$ функція $y = ${zapys}$ ${parna ? 'парна' : 'непарна'}?`,
      vidpovid: ch(a),
      nevidome: '$a$',
      pidkazka: `У ${parna ? 'парної' : 'непарної'} функції-многочлена лишаються тільки ${parna ? 'парні степені x (і число)' : 'непарні степені x'}. Який доданок заважає?`,
      rozviazok: `Заважає доданок із множником $${duzhka.slice(1, -1)}$: у ньому ${parna ? 'непарний' : 'парний'} степінь $x$${!parna && zapys.endsWith(duzhka) ? ' (число — це $x^{0}$)' : ''}. Він має зникнути, тож $${duzhka.slice(1, -1)} = 0$ і $a = ${tz(a)}$.`,
    };
  }
}

export default {
  rivni: ['f(−a) за f(a), вид за формулою і графіком', 'пастки: область визначення, половина графіка', 'нулі, параметр, парність і монотонність разом'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachenniaProtylezhnoho, vydZaFormuloiu, vydZaFormuloiu, (v: Vypadok) => vydZaHrafikom(v)])(r);
    if (riven === 2) return r.vybir([kombinatsiia, polovynaHrafika, vydZPastkoiu, vydZPastkoiu, (v: Vypadok) => vydZaHrafikom(v, true)])(r);
    return r.vybir([chastynyFunktsii, nuliSymetrychnoi, parnistIMonotonnist, parametr])(r);
  },
} satisfies Henerator;
