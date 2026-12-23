// Нескінченна геометрична прогресія (Істер, алгебра 9, § 21): сума S = b₁ : (1 − q) при |q| < 1, чи існує сума,
// сума за першими членами, перший член і знаменник за сумою, сума за k-м членом, періодичні дроби у звичайні,
// задачі про відрізки, квадрати і м'яч.
import { ch, des, vidpovidDrib, rivnyiDrib, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chl, perelik, stp, dr, dMnozh, dDil, dDod, dVidn, dStepin, dTex, dTexM, dTexS, dTekst, tsile, type Drib } from '../poslidovnosti.ts';

const BUKVY = ['b', 'c', 'x', 'y'];
const ODYN: Drib = [1, 1];

/** Знаменник дробу — лише двійки й п'ятірки: дріб записується скінченним десятковим. */
function desiatkovyi(a: Drib): string | null {
  let z = a[1];
  let k = 0;
  while (z % 2 === 0 || z % 5 === 0) {
    z = z % 2 === 0 ? z / 2 : z / 5;
    k++;
  }
  if (z !== 1 || k > 3) return null;
  const st = 10 ** k;
  return des((a[0] * st) / a[1], k);
}

/** Відповідь-дріб: десятковим записом, якщо можна, інакше «4/9»; зараховується будь-який рівний запис. */
function vidpovidQ(a: Drib): Pick<TrenZavdannia, 'vidpovid' | 'perevirka' | 'pokaz'> {
  if (tsile(a)) return { vidpovid: a[0], pokaz: ch(a[0]) };
  const d = desiatkovyi(a);
  if (d) return { vidpovid: [d, ...vidpovidDrib(a[0], a[1])], perevirka: rivnyiDrib(a[0], a[1]), pokaz: d };
  return { vidpovid: vidpovidDrib(a[0], a[1]), perevirka: rivnyiDrib(a[0], a[1]), pokaz: `$${dTex(a)}$` };
}

/** S = b₁ : (1 − q) для формули: «12 : (1 - \frac{1}{3}) = 12 : \frac{2}{3} = 18». */
const lantsiuh = (b1: Drib, q: Drib) => {
  const S = dDil(b1, dVidn(ODYN, q));
  return `${dTex(b1)} : (1 - ${dTexM(q)}) = ${dTex(b1)} : ${dTexM(dVidn(ODYN, q))} = ${dTex(S)}`;
};

const ZNAMENNYKY: Drib[] = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [-1, 2], [-1, 3], [-1, 4], [1, 10], [-2, 3]];

/** Пара (b₁, q) з цілим b₁ і «гарною» сумою: S ціла або скінченний десятковий дріб. */
function para(r: Vypadok) {
  for (;;) {
    const q = r.vybir(ZNAMENNYKY);
    const b1 = dr(r.krim(-12, 30, [0]) * r.vybir([1, q[1]]));
    const S = dDil(b1, dVidn(ODYN, q));
    if (Math.abs(b1[0]) > 200) continue;
    if (tsile(S) || desiatkovyi(S)) return { b1, q, S };
  }
}

// ——— Рівень 1 ———

function zaB1iQ(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const { b1, q, S } = para(r);
  return {
    pytannia: `Знайди суму нескінченної геометричної прогресії $(${b}_n)$, якщо $${b}_1 = ${dTex(b1)}$, $q = ${dTex(q)}$.`,
    ...vidpovidQ(S),
    nevidome: '$S$',
    pidkazka: `$|q| < 1$, тож $S = \\frac{${b}_1}{1 - q}$. Уважно з від'ємним $q$: $1 - (-a) = 1 + a$.`,
    rozviazok: `S = b₁ : (1 − q), тобто $${lantsiuh(b1, q)}$.`,
  };
}

function zaPershymy(r: Vypadok): TrenZavdannia {
  for (;;) {
    // Перший член ділиться на знаменник дробу q у квадраті — три перші члени цілі.
    const q = r.vybir(ZNAMENNYKY);
    const b1 = dr(r.krim(-6, 8, [0]) * q[1] ** 2);
    const S = dDil(b1, dVidn(ODYN, q));
    if (Math.abs(b1[0]) > 400 || (!tsile(S) && !desiatkovyi(S))) continue;
    const chleny = [0, 1, 2].map((i) => dMnozh(b1, dStepin(q, i)));
    const zapys = (a: Drib) => desiatkovyi(a) ?? dTekst(a);
    return {
      pytannia: `Знайди суму нескінченної геометричної прогресії ${perelik(chleny.map(zapys))}; …`,
      ...vidpovidQ(S),
      nevidome: '$S$',
      pidkazka: 'Спершу знайди знаменник $q = b_2 : b_1$ і переконайся, що $|q| < 1$.',
      rozviazok: `q = $${dTex(chleny[1])} : ${dTexM(b1)} = ${dTex(q)}$, |q| < 1. S = b₁ : (1 − q), тобто $${lantsiuh(b1, q)}$.`,
    };
  }
}

/** Чи має нескінченна прогресія суму: лише при |q| < 1. */
function chyIsnuie(r: Vypadok): TrenZavdannia {
  const q = r.vybir<Drib>([[1, 2], [-1, 3], [3, 4], [2, 1], [-2, 1], [-1, 1], [1, 1], [5, 4], [-3, 2], [1, 10]]);
  const b1 = dr(r.chyslo(1, 6) * q[1] * q[1]);
  const chleny = [0, 1, 2].map((i) => dMnozh(b1, dStepin(q, i)));
  const ye = Math.abs(q[0]) < q[1];
  return {
    pytannia: `Чи можна знайти суму нескінченної геометричної прогресії ${perelik(chleny.map((c) => desiatkovyi(c) ?? dTekst(c)))}; …?`,
    vidpovid: ye ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Знайди знаменник. Сума існує лише тоді, коли $|q| < 1$.',
    rozviazok: `q = ${dTekst(q)}, |q| ${ye ? '<' : '≥'} 1, тож ${
      ye ? 'суму знайти можна: члени швидко зменшуються за модулем.' : 'суми немає: члени не зменшуються за модулем, і сума n членів не наближається до жодного числа.'
    }`,
  };
}

// ——— Рівень 2 ———

function pershyiChlen(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir(ZNAMENNYKY);
    const S = dr(r.krim(-20, 40, [0]) * q[1]);
    const b1 = dMnozh(S, dVidn(ODYN, q));
    if (!tsile(b1) && !desiatkovyi(b1)) continue;
    return {
      pytannia: `Сума нескінченної геометричної прогресії $(${b}_n)$ дорівнює $${dTex(S)}$, а знаменник $q = ${dTex(q)}$. Знайди $${b}_1$.`,
      ...vidpovidQ(b1),
      nevidome: `$${b}_1$`,
      pidkazka: `$S = \\frac{${b}_1}{1 - q}$, тож $${b}_1 = S \\cdot (1 - q)$.`,
      rozviazok: `${chl(b, 1)} = S · (1 − q), тобто $${dTex(S)} \\cdot (1 - ${dTexM(q)}) = ${dTex(S)} \\cdot ${dTexM(dVidn(ODYN, q))} = ${dTex(b1)}$.`,
    };
  }
}

function znamennyk(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir(ZNAMENNYKY);
    const b1 = dr(r.chyslo(1, 15) * q[1]);
    const S = dDil(b1, dVidn(ODYN, q));
    if (!tsile(S)) continue;
    const chastka = dDil(b1, S);
    return {
      pytannia: `Перший член нескінченної геометричної прогресії $(${b}_n)$ дорівнює $${dTex(b1)}$, а її сума — $${dTex(S)}$. Знайди знаменник.`,
      ...vidpovidQ(q),
      nevidome: '$q$',
      pidkazka: `$\\frac{${dTex(b1)}}{1 - q} = ${dTex(S)}$, тож $1 - q = ${dTex(b1)} : ${dTexM(S)}$.`,
      rozviazok: `1 − q = b₁ : S, тобто $${dTex(b1)} : ${dTexM(S)} = ${dTex(chastka)}$, тож q = $1 - ${dTexM(chastka)} = ${dTex(q)}$ (|q| < 1 ✓).`,
    };
  }
}

/** Нескінченний періодичний дріб 0,(a) або 0,(ab) у звичайний. */
function periodychnyi(r: Vypadok, zmishanyi: boolean): TrenZavdannia {
  for (;;) {
    const dovzhyna = zmishanyi ? 1 : r.vybir([1, 1, 2]);
    const period = dovzhyna === 1 ? r.chyslo(1, 8) : r.chyslo(10, 98);
    if (dovzhyna === 2 && period % 11 === 0) continue; // 0,(33) — це 0,(3)
    const pZapys = String(period).padStart(dovzhyna, '0');
    const mn = 10 ** dovzhyna; // q = 1/10 або 1/100
    if (!zmishanyi) {
      const S = dr(period, mn - 1);
      return {
        pytannia: `Запиши нескінченний періодичний дріб $0{,}(${pZapys})$ у вигляді звичайного дробу.`,
        vidpovid: vidpovidDrib(S[0], S[1]),
        perevirka: rivnyiDrib(S[0], S[1]),
        pokaz: `$${dTex(S)}$`,
        pidkazka: `$0{,}(${pZapys}) = 0{,}${pZapys} + 0{,}${'0'.repeat(dovzhyna)}${pZapys} + \\ldots$ — геометрична прогресія з $q = ${dovzhyna === 1 ? '0{,}1' : '0{,}01'}$.`,
        rozviazok: `b₁ = 0,${pZapys}, q = ${dovzhyna === 1 ? '0,1' : '0,01'}; S = b₁ : (1 − q), тобто $${dovzhyna === 1 ? `0{,}${pZapys} : 0{,}9` : `0{,}${pZapys} : 0{,}99`} = \\frac{${period}}{${mn - 1}}${S[1] !== mn - 1 ? ` = ${dTex(S)}` : ''}$.`,
      };
    }
    // 0,a(b): a/10 + b/90.
    const a = r.chyslo(1, 9);
    const p = r.krim(1, 9, [a]);
    const S = dr(9 * a + p, 90);
    return {
      pytannia: `Запиши нескінченний періодичний дріб $0{,}${a}(${p})$ у вигляді звичайного дробу.`,
      vidpovid: vidpovidDrib(S[0], S[1]),
      perevirka: rivnyiDrib(S[0], S[1]),
      pokaz: `$${dTex(S)}$`,
      pidkazka: `$0{,}${a}(${p}) = 0{,}${a} + 0{,}0${p} + 0{,}00${p} + \\ldots$ Період починається з другої цифри: $b_1 = 0{,}0${p}$, $q = 0{,}1$.`,
      rozviazok: `Сума прогресії 0,0${p} + 0,00${p} + …: $0{,}0${p} : 0{,}9 = \\frac{${p}}{90}$. Тож $\\frac{${a}}{10} + \\frac{${p}}{90} = \\frac{${9 * a}}{90} + \\frac{${p}}{90} = \\frac{${9 * a + p}}{90}${S[1] !== 90 ? ` = ${dTex(S)}` : ''}$.`,
    };
  }
}

// ——— Рівень 3 ———

/** Сума за k-м членом і знаменником. */
function zaChlenom(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir<Drib>([[1, 2], [1, 3], [-1, 2], [-1, 3], [2, 3]]);
    const k = r.chyslo(2, 4);
    const b1 = dr(r.krim(-8, 12, [0]) * q[1] ** (k - 1));
    const bk = dMnozh(b1, dStepin(q, k - 1));
    const S = dDil(b1, dVidn(ODYN, q));
    if (Math.abs(b1[0]) > 300 || !tsile(bk) || (!tsile(S) && !desiatkovyi(S))) continue;
    return {
      pytannia: `У нескінченній геометричній прогресії $(${b}_n)$ $${b}_{${k}} = ${dTex(bk)}$, $q = ${dTex(q)}$. Знайди суму прогресії.`,
      ...vidpovidQ(S),
      nevidome: '$S$',
      pidkazka: `Спершу знайди $${b}_1 = ${b}_{${k}} : ${k === 2 ? 'q' : `q^{${k - 1}}`}$.`,
      rozviazok: `${chl(b, 1)} = ${chl(b, k)} : q${stp(k - 1)}, тобто $${dTex(bk)} : ${dTexS(q)}^{${k - 1}} = ${dTex(b1)}$. S = b₁ : (1 − q), тобто $${lantsiuh(b1, q)}$.`,
    };
  }
}

function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['vidrizky', 'kvadraty', 'miach'] as const);
  if (vyd === 'vidrizky') {
    const q = r.vybir<Drib>([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
    const S = r.chyslo(2, 12) * q[1];
    const b1 = dMnozh(dr(S), dVidn(ODYN, q));
    if (!tsile(b1)) return zadacha(r);
    return {
      pytannia: `Від точки O на промені відклали відрізок завдовжки ${b1[0]} см, потім відрізок, що становить $${dTex(q)}$ попереднього, потім ще $${dTex(q)}$ останнього, і так без кінця. Якою буде сума довжин усіх відрізків?`,
      vidpovid: S,
      odynytsi: 'см',
      pidkazka: `Довжини — нескінченна геометрична прогресія з $b_1 = ${b1[0]}$ і $q = ${dTex(q)}$.`,
      rozviazok: `S = b₁ : (1 − q), тобто $${lantsiuh(b1, q)}$ (см).`,
    };
  }
  if (vyd === 'kvadraty') {
    const a = r.chyslo(2, 10);
    return {
      pytannia: `Сторона квадрата — ${a} см. Середини його сторін — вершини другого квадрата, середини сторін другого — вершини третього, і так без кінця. Знайди суму площ усіх квадратів.`,
      vidpovid: 2 * a * a,
      odynytsi: 'см²',
      pidkazka: 'Квадрат із вершинами в серединах сторін має вдвічі меншу площу: $q = \\frac{1}{2}$.',
      rozviazok: `Площі: ${a * a}; ${des(a * a * 5, 1)}; …, тобто b₁ = ${a * a}, q = 1/2. S = $${a * a} : (1 - \\frac{1}{2}) = ${a * a} : \\frac{1}{2} = ${2 * a * a}$ (см²).`,
    };
  }
  // М'яч: падає з h, підскакує на q·h, …; весь шлях h + 2·(hq + hq² + …).
  const q = r.vybir<Drib>([[1, 2], [1, 3], [2, 3], [1, 4]]);
  const h = r.chyslo(1, 5) * q[1];
  const vhoru = dDil(dMnozh(dr(h), q), dVidn(ODYN, q)); // сума висот підскоків
  const shliakh = dDod(dr(h), dMnozh(dr(2), vhoru));
  if (!tsile(shliakh) || !tsile(vhoru)) return zadacha(r);
  return {
    pytannia: `М'яч упав з висоти ${h} м, а після кожного удару об підлогу підскакує на $${dTex(q)}$ попередньої висоти. Який шлях пройде м'яч, поки не зупиниться (якщо підскоки тривають без кінця)?`,
    vidpovid: shliakh[0],
    odynytsi: 'м',
    pidkazka: `Униз м'яч летить ${h} м, а потім кожен підскок проходить двічі — угору й униз. Висоти підскоків: $${h} \\cdot ${dTexM(q)}$, … — прогресія.`,
    rozviazok: `Висоти підскоків — прогресія з b₁ = ${dTekst(dMnozh(dr(h), q))}, q = ${dTekst(q)}, їхня сума: $${lantsiuh(dMnozh(dr(h), q), q)}$. Шлях: $${h} + 2 \\cdot ${vhoru[0]} = ${shliakh[0]}$ (м).`,
  };
}


export default {
  rivni: ['сума за b₁ і q, чи існує сума', 'перший член, знаменник, періодичні дроби', 'сума за k-м членом, мішані періодичні дроби, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zaB1iQ, zaB1iQ, zaPershymy, chyIsnuie])(r);
    if (riven === 2) return r.vybir([pershyiChlen, znamennyk, (r: Vypadok) => periodychnyi(r, false), zaPershymy])(r);
    return r.vybir([zaChlenom, zadacha, zadacha, (r: Vypadok) => periodychnyi(r, true)])(r);
  },
} satisfies Henerator;
