// Перетворення подібності. Подібні фігури (Істер, геометрія 9, § 23): коефіцієнт подібності, обернений коефіцієнт
// і подібність двох перетворень, відповідні кути й сторони подібних многокутників, периметри, масштаб, сторони за
// відношенням, два розв'язки для подібних прямокутників, перетворення подібності з центром O на сітці.
import {
  ch, nsd, rivnyiDrib, skorotyty, tch, tdes, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY,
  type Henerator, type TrenZavdannia, type Vypadok,
} from '../dopomoha.ts';
import { peretvorennia } from '../peretvorennia.ts';
import type { P } from '../trykutnyky.ts';

type Drib = [number, number];
const tk = ([n, d]: Drib) => tvidpovidDrib(n, d, false);
const dobutok = (a: Drib, b: Drib): Drib => skorotyty(a[0] * b[0], a[1] * b[1]);

/** Коефіцієнт: ціле число від 2 до 9 або нескоротний дріб p/q ≠ 1. */
function koefitsiient(r: Vypadok): Drib {
  if (r.shans(0.4)) return [r.chyslo(2, 9), 1];
  for (;;) {
    const q = r.chyslo(2, 9);
    const p = r.chyslo(1, 12);
    if (p !== q && nsd(p, q) === 1) return [p, q];
  }
}

/** Відповідь-дріб: «1/7» або «3», приймаємо будь-який рівний запис. */
function vidpovidK([n, d]: Drib) {
  const perevirka = rivnyiDrib(n, d);
  const vidpovid = vidpovidDrib(n, d);
  return { vidpovid, perevirka, pokaz: `$${tk([n, d])}$`, zapys: `Якщо відповідь — дріб, запиши його через риску, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.` };
}

const PARY: [string, string][] = [['ABCD', 'KLMN'], ['ABCD', "A'B'C'D'"], ['MNPK', 'EFGH'], ['KLMN', 'PRST']];
/** Вершини назви, у якій можуть бути індекси: «A_1B_1C_1D_1» → ['A_1', 'B_1', 'C_1', 'D_1']. */
const vershyny = (nazva: string) => nazva.match(/[A-Z]'?/g)!;

// ——— Рівень 1 ———

function obernenyi(r: Vypadok): TrenZavdannia {
  const k = koefitsiient(r);
  const k2: Drib = [k[1], k[0]];
  const v = vidpovidK(k2);
  return {
    pytannia: `Фігура $F'$ подібна фігурі $F$ з коефіцієнтом $${tk(k)}$. З яким коефіцієнтом фігура $F$ подібна фігурі $F'$? ${v.zapys}`,
    vidpovid: v.vidpovid,
    perevirka: v.perevirka,
    pokaz: v.pokaz,
    pidkazka: "Якщо $M'N' = k \\cdot MN$, то $MN = \\frac{1}{k} \\cdot M'N'$.",
    rozviazok: `$M'N' = ${tk(k)} \\cdot MN$, тож $MN = M'N' : ${tk(k)}$ — коефіцієнт дорівнює оберненому числу $${tk(k2)}$. Перевірка: $${tk(k)} \\cdot ${tk(k2)} = 1$ ✓`,
  };
}

function vidpovidnyiElement(r: Vypadok): TrenZavdannia {
  const [n1, n2] = r.vybir(PARY);
  const [v1, v2] = [vershyny(n1), vershyny(n2)];
  const i = r.chyslo(0, 3);
  if (r.shans()) {
    const kut = 5 * r.chyslo(10, 34);
    const [z, u] = r.shans() ? [v1, v2] : [v2, v1];
    return {
      pytannia: `Чотирикутники $${n1}$ і $${n2}$ подібні, $\\angle ${z[i]} = ${kut}°$. Знайди кут $${u[i]}$.`,
      vidpovid: kut,
      odynytsi: '°',
      pidkazka: 'У подібних многокутників відповідні кути рівні. Відповідні вершини стоять на тих самих місцях у назвах.',
      rozviazok: `$${u[i]}$ стоїть у назві на тому самому місці, що й $${z[i]}$, тож $\\angle ${u[i]} = \\angle ${z[i]} = ${kut}°$.`,
    };
  }
  // Сторони: AB → KL відомі, шукаємо сторону, відповідну BC.
  const [p, q] = r.vybir<Drib>([[2, 1], [3, 1], [3, 2], [1, 2], [4, 3], [5, 2], [2, 3], [5, 4]]);
  const [t1, t2] = r.rizni(2, 2, 6);
  const [a, b, c, d] = [q * t1, p * t1, q * t2, p * t2];
  const j = (i + 1) % 4;
  const st = (v: string[], x: number, y: number) => `${v[x]}${v[y]}`;
  return {
    pytannia: `Чотирикутники $${n1}$ і $${n2}$ подібні, $${st(v1, i, j)} = ${a}$ см, $${st(v2, i, j)} = ${b}$ см, $${st(v1, j, (j + 1) % 4)} = ${c}$ см. Знайди $${st(v2, j, (j + 1) % 4)}$.`,
    vidpovid: d,
    odynytsi: 'см',
    pidkazka: `Знайди коефіцієнт подібності: $k = ${st(v2, i, j)} : ${st(v1, i, j)}$.`,
    rozviazok: `$k = ${b} : ${a} = ${tk([p, q])}$, тож $${st(v2, j, (j + 1) % 4)} = ${c} \\cdot ${tk([p, q])} = ${d}$ см. Перевірка: $${d} : ${c} = ${b} : ${a}$ ✓`,
  };
}

const FIHURY = [
  ['правильних трикутників', 'трикутника'], ['квадратів', 'квадрата'], ["правильних п'ятикутників", "п'ятикутника"],
  ['правильних шестикутників', 'шестикутника'], ['правильних восьмикутників', 'восьмикутника'],
] as const;

function perymetry(r: Vypadok): TrenZavdannia {
  const [mn, odn] = r.vybir(FIHURY);
  for (;;) {
    const p = r.chyslo(1, 6);
    const q = r.chyslo(p + 1, 9);
    if (nsd(p, q) !== 1) continue;
    const t = r.chyslo(2, 8);
    const [mensha, bilsha] = [p * t, q * t];
    const vidMenshoi = r.shans();
    const [dano, shukano] = vidMenshoi ? [mensha, bilsha] : [bilsha, mensha];
    return {
      pytannia: `Периметри двох ${mn} відносяться як $${p} : ${q}$. Сторона ${odn} з ${vidMenshoi ? 'меншим' : 'більшим'} периметром дорівнює $${dano}$ см. Знайди сторону ${odn} з ${vidMenshoi ? 'більшим' : 'меншим'} периметром.`,
      vidpovid: shukano,
      odynytsi: 'см',
      pidkazka: 'Периметри подібних многокутників відносяться як їхні відповідні сторони.',
      rozviazok: `Сторони відносяться як периметри: $${p} : ${q}$. Одна частина — $${dano} : ${vidMenshoi ? p : q} = ${t}$ см, тож шукана сторона $${vidMenshoi ? q : p} \\cdot ${t} = ${shukano}$ см. Перевірка: $${mensha} : ${bilsha} = ${p} : ${q}$ ✓`,
    };
  }
}

// ——— Рівень 2 ———

function chyPodibni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = r.rizni(2, 2, 9).sort((x, y) => x - y);
    const vyd = r.vybir(['mnozh', 'dodaty', 'dodaty', 'perestavleni', 'mnozhOdnu']);
    const k = r.chyslo(2, 4);
    const d = r.chyslo(1, 5);
    const [c, e] = vyd === 'mnozh' ? [a * k, b * k] : vyd === 'dodaty' ? [a + d, b + d] : vyd === 'perestavleni' ? [b * k, a * k] : [a * k, b * k + d];
    if (c === e) continue;
    const [m1, m2] = [Math.min(c, e), Math.max(c, e)];
    const tak = m1 * b === m2 * a;
    return {
      pytannia: `Сторони одного прямокутника дорівнюють $${a}$ см і $${b}$ см, а другого — $${c}$ см і $${e}$ см. Чи подібні ці прямокутники?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Порівняй відношення меншої сторони до меншої і більшої до більшої: подібність — це множення всіх сторін на одне число, а не додавання.',
      rozviazok: tak
        ? `Відношення однакові: $${m1} : ${a} = ${m1 / a}$ і $${m2} : ${b} = ${m2 / b}$ — обидві сторони помножили на одне число, прямокутники подібні.`
        : `Відношення різні: $${m1} : ${a} = ${tk(skorotyty(m1, a))}$, а $${m2} : ${b} = ${tk(skorotyty(m2, b))}$${vyd === 'dodaty' ? ` — до сторін додали по $${d}$ см, а не помножили на одне число` : ''}. Прямокутники не подібні.`,
    };
  }
}

function dvaKoefitsiienty(r: Vypadok): TrenZavdannia {
  const k1 = koefitsiient(r);
  const k2 = koefitsiient(r);
  const k = dobutok(k1, k2);
  if (k[0] === k[1] || k[0] > 99 || k[1] > 99) return dvaKoefitsiienty(r);
  const navpaky = r.shans(0.4);
  const shukane: Drib = navpaky ? [k[1], k[0]] : k;
  const v = vidpovidK(shukane);
  return {
    pytannia: `Фігура $F'$ подібна фігурі $F$ з коефіцієнтом $${tk(k1)}$, а фігура $F''$ подібна фігурі $F'$ з коефіцієнтом $${tk(k2)}$. З яким коефіцієнтом фігура ${navpaky ? "$F$ подібна фігурі $F''$" : "$F''$ подібна фігурі $F$"}? ${v.zapys}`,
    vidpovid: v.vidpovid,
    perevirka: v.perevirka,
    pokaz: v.pokaz,
    pidkazka: navpaky
      ? "Спочатку знайди, з яким коефіцієнтом $F''$ подібна $F$ (коефіцієнти перемножують), а потім візьми обернене число."
      : 'Відстані спочатку множаться на перший коефіцієнт, потім на другий — коефіцієнти перемножують.',
    rozviazok: `$F''$ подібна $F$ з коефіцієнтом $${tk(k1)} \\cdot ${tk(k2)} = ${tk(k)}$.${navpaky ? ` Тоді $F$ подібна $F''$ з оберненим коефіцієнтом $${tk(shukane)}$.` : ''}`,
  };
}

function kutyChotyrykutnyka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kuty = [r.chyslo(4, 17), r.chyslo(4, 17), r.chyslo(4, 17)].map((x) => 10 * x);
    const d = 360 - kuty[0] - kuty[1] - kuty[2];
    if (d < 40 || d > 170) continue;
    const [n1, n2] = r.vybir(PARY.slice(0, 2));
    const [v1, v2] = [vershyny(n1), vershyny(n2)];
    // Два відомі кути з першого чотирикутника, один — з другого.
    const z = r.chyslo(0, 2);
    const dani = kuty.map((x, i) => `\\angle ${i === z ? v2[i] : v1[i]} = ${x}°`).join('$, $');
    const shukaty = r.shans() ? v2[3] : v1[3];
    return {
      pytannia: `Чотирикутники $${n1}$ і $${n2}$ подібні, $${dani}$. Знайди кут $${shukaty}$.`,
      vidpovid: d,
      odynytsi: '°',
      pidkazka: `Відповідні кути рівні: $\\angle ${v1[z]} = \\angle ${v2[z]}$. Сума кутів чотирикутника — $360°$.`,
      rozviazok: `$\\angle ${v1[z]} = \\angle ${v2[z]} = ${kuty[z]}°$, тож $\\angle ${v1[3]} = 360° - ${kuty[0]}° - ${kuty[1]}° - ${kuty[2]}° = ${d}°$ і $\\angle ${v2[3]} = \\angle ${v1[3]} = ${d}°$.`,
    };
  }
}

function dvaVypadky(r: Vypadok): TrenZavdannia {
  const [n, m] = r.vybir<Drib>([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5], [1, 4]]);
  const g = r.chyslo(1, 4);
  const t = r.chyslo(1, 3);
  const [a, b, c] = [n * g, m * g, n * m * t];
  if (c === a || c === b) return dvaVypadky(r);
  const bilsha = r.shans();
  const vid = bilsha ? m * m * t : n * n * t;
  return {
    pytannia: `Два прямокутники подібні. Сторони одного дорівнюють $${a}$ см і $${b}$ см, а одна зі сторін другого — $${c}$ см. Знайди іншу сторону другого прямокутника, якщо вона ${bilsha ? 'більша' : 'менша'} за $${c}$ см.`,
    vidpovid: vid,
    odynytsi: 'см',
    pidkazka: `Сторона $${c}$ см може відповідати і стороні $${a}$ см, і стороні $${b}$ см — розглянь обидва випадки.`,
    rozviazok: `Якщо $${c}$ см відповідає $${a}$ см, то $k = ${c} : ${a}$ і інша сторона $${b} \\cdot ${c} : ${a} = ${m * m * t}$ см. Якщо $${c}$ см відповідає $${b}$ см, то інша сторона $${a} \\cdot ${c} : ${b} = ${n * n * t}$ см. ${bilsha ? 'Більша' : 'Менша'} за $${c}$ — $${vid}$ см.`,
  };
}

// ——— Рівень 3 ———

const VIDNOSHENNIA = [[3, 4, 5], [2, 3, 4], [4, 7, 8], [3, 4, 5, 6], [2, 3, 5, 6], [3, 4, 5, 6, 7], [2, 3, 4, 5, 6]];

function storonyZaVidnoshenniam(r: Vypadok): TrenZavdannia {
  const v = r.vybir(VIDNOSHENNIA);
  const n = v.length;
  const nazva = n === 3 ? 'трикутника' : n === 4 ? 'чотирикутника' : "п'ятикутника";
  const t = r.chyslo(2, 9);
  const [min, max, suma] = [v[0], v[n - 1], v.reduce((s, x) => s + x, 0)];
  const umova = r.vybir(['najbilsha', 'riznytsia', 'perymetr', 'suma'] as const);
  const [tekst, chastyn, znach] =
    umova === 'najbilsha' ? ['найбільша сторона дорівнює', max, max * t]
    : umova === 'riznytsia' ? ['різниця найбільшої і найменшої сторін дорівнює', max - min, (max - min) * t]
    : umova === 'perymetr' ? ['периметр дорівнює', suma, suma * t]
    : ['сума найбільшої і найменшої сторін дорівнює', max + min, (max + min) * t];
  const shukaty = umova === 'najbilsha' ? r.vybir(['najmensha', 'druha']) : r.vybir(['najmensha', 'najbilsha', 'druha']);
  const [nazvaSh, ch1] = shukaty === 'najmensha' ? ['найменшу', min] : shukaty === 'najbilsha' ? ['найбільшу', max] : ['другу за величиною', v[1]];
  const vid = ch1 * t;
  const perevirka =
    umova === 'najbilsha' ? `найбільша $${max * t}$ см`
    : umova === 'riznytsia' ? `$${max * t} - ${min * t} = ${znach}$`
    : umova === 'perymetr' ? `$${v.map((x) => x * t).join(' + ')} = ${znach}$`
    : `$${max * t} + ${min * t} = ${znach}$`;
  return {
    pytannia: `Сторони ${nazva} відносяться як $${v.join(' : ')}$. Знайди ${nazvaSh} сторону подібного йому ${nazva}, якщо в нього ${tekst} $${znach}$ см.`,
    vidpovid: vid,
    odynytsi: 'см',
    pidkazka: `Сторони подібного ${nazva} відносяться так само. Познач їх $${v.map((x) => `${x}x`).join(', ')}$.`,
    rozviazok: `Сторони $${v.map((x) => `${x}x`).join(', ')}$; умова дає $${chastyn}x = ${znach}$, $x = ${t}$. Шукана сторона $${ch1} \\cdot ${t} = ${vid}$ см. Перевірка: сторони ${v.map((x) => x * t).join(', ')} см, ${perevirka} ✓`,
  };
}

const MASSHTABY = [1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 500000, 1000000];

function masshtab(r: Vypadok): TrenZavdannia {
  const n = r.vybir(MASSHTABY);
  const tm = `1 : ${ch(n)}`;
  if (n >= 100000 && r.shans()) {
    // Масштаб за відстанню на карті й на місцевості.
    const d = r.chyslo(1, 9);
    const L = (d * n) / 100000;
    return {
      pytannia: `Відстань між двома містами на місцевості — $${tch(L)}$ км, а на карті — $${d}$ см. Знайди масштаб карти. Запиши його через двокрапку, наприклад 1 : 400.`,
      vidpovid: `1 : ${n}`,
      pokaz: tm,
      pidkazka: 'Переведи кілометри в сантиметри: $1$ км $= 100\\ 000$ см. Масштаб $1 : n$ означає, що $1$ см на карті — це $n$ см на місцевості.',
      rozviazok: `$${tch(L)}$ км — це $${tch(L * 100000)}$ см. $${tch(L * 100000)} : ${d} = ${tch(n)}$, тож масштаб ${tm}.`,
    };
  }
  for (;;) {
    const d10 = r.chyslo(5, 99);
    const cm = (d10 * n) / 10;
    const km = n >= 100000;
    const vidp = km ? cm / 100000 : cm / 100;
    if (!Number.isInteger(vidp) || vidp > 9999) continue;
    const odyn = km ? 'км' : 'м';
    return {
      pytannia: `На плані в масштабі ${tm} відстань між двома точками дорівнює $${tdes(d10, 1)}$ см. Яка відстань між ними на місцевості? Відповідь дай у ${km ? 'кілометрах' : 'метрах'}.`,
      vidpovid: vidp,
      odynytsi: odyn,
      pidkazka: `Масштаб — коефіцієнт подібності: відстані на місцевості в $${tch(n)}$ разів більші. Потім переведи сантиметри в ${odyn}.`,
      rozviazok: `$${tdes(d10, 1)} \\cdot ${tch(n)} = ${tch(cm)}$ см, а це $${tch(vidp)}$ ${odyn}.`,
    };
  }
}

const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const tn = (n: number) => (n < 0 ? `(${tch(n)})` : tch(n));

function homotetiia(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 3, 2]);
  for (;;) {
    const A: P = [r.krim(-3, 3, [0]), r.krim(-3, 3, [0])];
    if (Math.abs(A[0]) * k > 7 || Math.abs(A[1]) * k > 7) continue;
    const A2: P = [k * A[0], k * A[1]];
    if (r.shans()) {
      const vid = para(...A2);
      return {
        pytannia: `Перетворення подібності з центром у початку координат $O$ і коефіцієнтом $${k}$ переводить кожну точку $X$ у точку $X'$ на промені $OX$, для якої $OX' = ${k} \\cdot OX$. У яку точку переходить точка $A${para(...A)}$? Запиши відповідь у вигляді $(x; y)$, наприклад ${zrazok(ZRAZKY.para, vid)}.`,
        malunok: peretvorennia({ fihura: [A], litery: ['A'], vyd: { homotetiia: [0, 0], k }, obraz: false, koordynaty: true }),
        vidpovid: vid,
        pidkazka: `Точка $A'$ на тому самому промені з початку координат, але в $${k}$ рази далі: обидві координати множаться на $${k}$.`,
        rozviazok: `$x' = ${k} \\cdot ${tn(A[0])} = ${tch(A2[0])}$, $y' = ${k} \\cdot ${tn(A[1])} = ${tch(A2[1])}$, тож $A'${para(...A2)}$.`,
      };
    }
    return {
      pytannia: `Перетворення подібності з центром у початку координат $O$ переводить кожну точку $X$ у точку $X'$ на промені $OX$, $OX' = k \\cdot OX$. Точка $A${para(...A)}$ перейшла в точку $A'${para(...A2)}$. Знайди коефіцієнт $k$.`,
      vidpovid: k,
      nevidome: '$k$',
      pidkazka: 'Порівняй координати: у скільки разів кожна координата $A\'$ більша за координату $A$?',
      rozviazok: `$${tch(A2[0])} : ${tn(A[0])} = ${k}$ і $${tch(A2[1])} : ${tn(A[1])} = ${k}$, тож $k = ${k}$.`,
    };
  }
}

function koefitsiientZaMalunkom(r: Vypadok): TrenZavdannia {
  // Трикутник з горизонтальною стороною на сітці і його образ з k = 2, 3 або 1/2.
  const k: Drib = r.vybir<Drib>([[2, 1], [3, 1], [1, 2]]);
  for (;;) {
    const O: P = [r.chyslo(-2, 0), r.chyslo(-1, 0)];
    const m = k[1] === 2 ? 2 : 1;
    const A: P = [O[0] + m * r.chyslo(1, 2), O[1] + m * r.chyslo(1, 2)];
    const B: P = [A[0] + m * r.chyslo(1, 2), A[1]];
    const C: P = [A[0] + m * r.chyslo(0, 1), A[1] + m * r.chyslo(1, 2)];
    const kk = k[0] / k[1];
    const all = [A, B, C].map((p) => [O[0] + kk * (p[0] - O[0]), O[1] + kk * (p[1] - O[1])]);
    if (all.flat().some((x) => Math.abs(x) > 9)) continue;
    // Вершини не на осях координат: інакше підписи налазять на осі й одиничні відрізки.
    if ([A, B, C, ...all].some((p) => p[0] === 0 || p[1] === 0)) continue;
    const v = vidpovidK(k);
    const AB = B[0] - A[0];
    return {
      pytannia: `Трикутник $A'B'C'$ отримали з трикутника $ABC$ перетворенням подібності з центром $O$. Знайди коефіцієнт подібності. ${v.zapys}`,
      malunok: peretvorennia({ fihura: [A, B, C], vyd: { homotetiia: O, k: kk }, zviazky: true }),
      vidpovid: v.vidpovid,
      perevirka: v.perevirka,
      pokaz: v.pokaz,
      pidkazka: "Порахуй клітинки: у скільки разів сторона $A'B'$ довша (чи коротша) за $AB$?",
      rozviazok: `$AB = ${AB}$ кл., $A'B' = ${AB * kk}$ кл., $k = ${AB * kk} : ${AB} = ${tk(k)}$.`,
    };
  }
}

export default {
  rivni: ['коефіцієнт, кути й сторони', 'з підступом', 'складніші задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obernenyi, vidpovidnyiElement, vidpovidnyiElement, perymetry])(r);
    if (riven === 2) return r.vybir([chyPodibni, dvaKoefitsiienty, kutyChotyrykutnyka, dvaVypadky])(r);
    return r.vybir([storonyZaVidnoshenniam, masshtab, homotetiia, koefitsiientZaMalunkom])(r);
  },
} satisfies Henerator;
