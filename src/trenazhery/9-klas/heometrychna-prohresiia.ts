// Геометрична прогресія (Істер, алгебра 9, § 18): знаменник (зокрема дробовий і від'ємний), n-й член bₙ = b₁qⁿ⁻¹,
// вибір прогресії серед послідовностей, перший член, чи містить прогресія число, середнє геометричне сусідів,
// знаменник за двома членами, bₖbₗ = bₚbₛ, задачі про поділ клітин, м'яч, трикутники і площу ряски.
import { ch, vidpovidDrib, rivnyiDrib, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chl, perelik, stp, dr, dMnozh, dStepin, dTex, dTexM, dTexS, dTekst, tsile, type Drib } from '../poslidovnosti.ts';

const BUKVY = ['b', 'c', 'x', 'y'];
const LITERY = ['А', 'Б', 'В', 'Г'];
const NI = 'ні';

/** Перші k членів: b₁, b₁q, b₁q², … */
const pershi = (b1: Drib, q: Drib, k: number) => Array.from({ length: k }, (_, i) => dMnozh(b1, dStepin(q, i)));

/** Відповідь-дріб: ціле — числом, дріб — «1/9» і будь-який рівний запис. */
function vidpovidQ(a: Drib): Pick<TrenZavdannia, 'vidpovid' | 'perevirka' | 'pokaz'> {
  if (tsile(a)) return { vidpovid: a[0], pokaz: ch(a[0]) };
  return { vidpovid: vidpovidDrib(a[0], a[1]), perevirka: rivnyiDrib(a[0], a[1]), pokaz: `$${dTex(a)}$` };
}

/** «3 \cdot 2^{5} = 3 \cdot 32 = 96» — обчислення b₁qᵏ. */
function lantsiuh(b1: Drib, q: Drib, k: number) {
  const st = dStepin(q, k);
  const rez = dMnozh(b1, st);
  if (k === 1) return `${dTex(b1)} \\cdot ${dTexM(q)} = ${dTex(rez)}`;
  return `${dTex(b1)} \\cdot ${dTexS(q)}^{${k}} = ${dTex(b1)} \\cdot ${dTexM(st)} = ${dTex(rez)}`;
}

const tsiliZnamennyky: Drib[] = [[2, 1], [3, 1], [4, 1], [5, 1], [-2, 1], [-3, 1]];
const drobovi: Drib[] = [[1, 2], [1, 3], [1, 4], [1, 5], [-1, 2], [-1, 3], [2, 3], [3, 2]];

// ——— Рівень 1 ———

function znamennyk(r: Vypadok, drobovyi: boolean): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const q = r.vybir(drobovyi ? drobovi : tsiliZnamennyky);
  // Щоб чотири члени були цілими, перший ділиться на знаменник дробу в кубі.
  const b1 = dr(r.krim(-6, 9, [0]) * q[1] ** 3);
  const chleny = pershi(b1, q, 4);
  if (chleny.some((c) => Math.abs(c[0]) > 3000)) return znamennyk(r, drobovyi);
  const spadna = q[0] > 0 && q[0] < q[1] && b1[0] > 0;
  return {
    pytannia: `Знайди знаменник геометричної прогресії $(${b}_n)$: ${perelik(chleny.map(dTekst))}; …`,
    ...vidpovidQ(q),
    nevidome: '$q$',
    pidkazka: `Другий член поділи на перший: $q = ${b}_2 : ${b}_1$.${spadna ? ' Члени зменшуються, але залишаються додатними — знаменник додатний.' : ''}`,
    rozviazok: `q = ${chl(b, 2)} : ${chl(b, 1)}, тобто $${dTex(chleny[1])} : ${dTexM(b1)} = ${dTex(q)}$. Перевірка: $${dTex(chleny[2])} : ${dTexM(chleny[1])} = ${dTex(q)}$ ✓${
      q[0] < 0 ? ' Знаки чергуються — знаменник від\'ємний.' : ''
    }`,
  };
}

function ntyiChlen(r: Vypadok, vyd: 'tsilyi' | 'drobovyi' | 'drib'): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir(vyd === 'tsilyi' ? tsiliZnamennyky.slice(0, 2).concat([[-2, 1], [-3, 1], [10, 1]]) : drobovi);
    const n = r.chyslo(4, vyd === 'tsilyi' ? 8 : 6);
    // Дробовий знаменник: перший член ділиться на знаменник дробу в степені n − 1, тож bₙ ціле; 'drib' — bₙ може бути дробом.
    const b1 = dr(r.krim(-9, 9, [0, 1, -1]) * (vyd === 'drobovyi' ? q[1] ** (n - 1) : vyd === 'drib' ? r.vybir([1, q[1], q[1] ** 2]) : 1));
    const bn = dMnozh(b1, dStepin(q, n - 1));
    if (Math.abs(bn[0]) > 50000 || Math.abs(b1[0]) > 2000 || (vyd === 'drib' && tsile(bn))) continue;
    return {
      pytannia: `У геометричній прогресії $(${b}_n)$ $${b}_1 = ${dTex(b1)}$, $q = ${dTex(q)}$. Знайди $${b}_{${n}}$.`,
      ...vidpovidQ(bn),
      pidkazka: `Від $${b}_1$ до $${b}_{${n}}$ — ${skilky(n - 1, 'множення', 'множення', 'множень')} на $q$: $${b}_{${n}} = ${b}_1 \\cdot q^{${n - 1}}$. Спершу степінь, потім множення.`,
      rozviazok: `${chl(b, n)} = ${chl(b, 1)} · q${stp(n - 1)}, тобто $${lantsiuh(b1, q, n - 1)}$.`,
    };
  }
}

/** Яка з послідовностей — геометрична прогресія (А–Г). */
function chyHeometrychna(r: Vypadok, pidstup: boolean): TrenZavdannia {
  for (;;) {
    const b1 = r.krim(-5, 6, [0]);
    const q = pidstup && r.shans(0.3) ? 1 : r.vybir([2, 3, -2, -3]);
    const prohresiia = [0, 1, 2, 3].map((i) => b1 * q ** i);
    const c = r.chyslo(1, 6);
    const d = r.chyslo(2, 6);
    const x = r.chyslo(2, 5);
    const kandydaty = [
      [c, c + d, c + 2 * d, c + 3 * d], // арифметична
      [x * x, (x + 1) ** 2, (x + 2) ** 2, (x + 3) ** 2], // квадрати
      [c, 2 * c, 4 * c, 6 * c], // спершу множимо, потім додаємо
      [b1, b1 * q, b1 * q * q, b1 * q ** 3 + r.vybir([-1, 1])], // останній «зіпсований»
      [c, c * x, c * x * x, c * x * x * x + c], // теж зіпсований
    ];
    if (pidstup) kandydaty.push([0, 0, 0, 0]);
    const khybni = r.peremishaty(kandydaty).slice(0, 3);
    const usi = r.peremishaty([prohresiia, ...khybni]);
    const zapysy = usi.map((s) => perelik(s.map(ch)));
    if (new Set(zapysy).size < 4) continue;
    const i = usi.indexOf(prohresiia);
    const chastky = (s: number[]) =>
      s.some((v) => v === 0) ? 'є нулі' : s.slice(1).map((v, j) => dTekst(dr(v, s[j]))).join(', ');
    return {
      pytannia: `Яка з послідовностей — геометрична прогресія? ${zapysy.map((z, j) => `${LITERY[j]}) ${z}`).join('.  ')}.`,
      vidpovid: LITERY[i],
      varianty: LITERY,
      pidkazka: 'Поділи кожен член на попередній. У геометричній прогресії всі частки однакові, а нулів немає.',
      rozviazok: `Частки сусідніх членів: ${usi.map((s, j) => `${LITERY[j]}) ${chastky(s)}`).join('; ')}. Однакові лише у ${LITERY[i]}${
        q === 1 ? ' (усі частки 1: стала послідовність — теж геометрична прогресія, $q = 1$)' : ''
      }.`,
    };
  }
}

// ——— Рівень 2 ———

function pershyiChlen(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir(tsiliZnamennyky);
    const k = r.chyslo(3, 6);
    const b1 = dr(r.krim(-8, 8, [0]));
    const bk = dMnozh(b1, dStepin(q, k - 1));
    if (Math.abs(bk[0]) > 20000) continue;
    const st = dStepin(q, k - 1);
    return {
      pytannia: `У геометричній прогресії $(${b}_n)$ $${b}_{${k}} = ${dTex(bk)}$, $q = ${dTex(q)}$. Знайди $${b}_1$.`,
      ...vidpovidQ(b1),
      nevidome: `$${b}_1$`,
      pidkazka: `$${b}_{${k}} = ${b}_1 \\cdot q^{${k - 1}}$. Тож $${b}_1 = ${b}_{${k}} : q^{${k - 1}}$.`,
      rozviazok: `${chl(b, 1)} = ${chl(b, k)} : q${stp(k - 1)}, тобто $${dTex(bk)} : ${dTexS(q)}^{${k - 1}} = ${dTex(bk)} : ${dTexM(st)} = ${dTex(b1)}$. Перевірка: $${lantsiuh(b1, q, k - 1)}$ ✓`,
    };
  }
}

/** Чи є число членом прогресії b₁; b₁q; … з цілим q > 1. */
function chyNalezhyt(r: Vypadok): TrenZavdannia {
  for (;;) {
    const b1 = r.chyslo(1, 7);
    const q = r.vybir([2, 3]);
    const tak = r.shans(0.6);
    const n0 = r.chyslo(5, q === 2 ? 11 : 7);
    // «Ні»: число ділиться на b₁, але частка — не степінь q (множимо на інше число).
    const x = tak ? b1 * q ** (n0 - 1) : b1 * q ** (n0 - 2) * (q === 2 ? 3 : 2);
    if (x > 6000) continue;
    const chastka = x / b1;
    const nyzhche = q ** Math.floor(Math.log(chastka) / Math.log(q) + 1e-9);
    const st = Math.round(Math.log(nyzhche) / Math.log(q));
    return {
      pytannia: `Чи є число ${ch(x)} членом геометричної прогресії ${perelik(pershi(dr(b1), dr(q), 3).map(dTekst))}; …? Якщо так, запиши його номер; якщо ні, напиши «ні».`,
      vidpovid: tak ? n0 : [NI, 'не є', 'не'],
      pidkazka: `Запиши формулу $b_n = ${b1 === 1 ? '' : `${b1} \\cdot `}${q}^{n-1}$ і розв'яжи рівняння $b_n = ${x}$: яким степенем числа ${q} є частка?`,
      rozviazok:
        `q = ${q}, bₙ = ${b1 === 1 ? '' : `${b1} · `}${q}ⁿ⁻¹. ` +
        (b1 === 1 ? '' : `${q}ⁿ⁻¹ = ${ch(x)} : ${b1}, тобто $${x} : ${b1} = ${chastka}$. `) +
        (tak
          ? `$${chastka} = ${q}^{${n0 - 1}}$, тож n − 1 = ${n0 - 1}, n = ${n0}: ${ch(x)} = ${chl('b', n0)}.`
          : `${ch(chastka)} — не степінь числа ${q}: $${q}^{${st}} = ${nyzhche}$, а $${q}^{${st + 1}} = ${nyzhche * q}$. Тож ${ch(x)} у прогресії немає.`),
    };
  }
}

/** Середнє геометричне: bₖ² = bₖ₋₁ · bₖ₊₁, члени додатні. */
function serednieHeometrychne(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const [s, t] = [r.chyslo(1, 5), r.chyslo(1, 5)];
    if (s === t || dr(s, t)[1] !== t) continue;
    const m = r.chyslo(1, 6);
    const [lv, sr, pr] = [m * t * t, m * s * t, m * s * s];
    const k = r.chyslo(2, 12);
    return {
      pytannia: `Усі члени геометричної прогресії $(${b}_n)$ додатні, $${b}_{${k - 1}} = ${lv}$, $${b}_{${k + 1}} = ${pr}$. Знайди $${b}_{${k}}$.`,
      vidpovid: sr,
      pidkazka: `Кожен член — середнє геометричне сусідніх: $${b}_{${k}}^2 = ${b}_{${k - 1}} \\cdot ${b}_{${k + 1}}$.`,
      rozviazok: `${chl(b, k)}² = ${chl(b, k - 1)} · ${chl(b, k + 1)}, тобто $${lv} \\cdot ${pr} = ${lv * pr}$. Члени додатні, тож ${chl(b, k)} = $\\sqrt{${lv * pr}} = ${sr}$. Перевірка: $${sr} : ${lv} = ${pr} : ${sr}$ ✓`,
    };
  }
}

// ——— Рівень 3 ———

/** Знаменник за двома членами: bₖ₊₃ = bₖq³ (одне значення) або bₖ₊₂ = bₖq² (два, обираємо за умовою). */
function znamennykZDvokh(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  const k = r.chyslo(1, 6);
  const q = r.vybir<Drib>([[2, 1], [3, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2]]);
  if (r.shans()) {
    const bk = dr(r.krim(-5, 5, [0]) * q[1] ** 3);
    const bm = dMnozh(bk, dStepin(q, 3));
    const q3 = dStepin(q, 3);
    return {
      pytannia: `У геометричній прогресії $(${b}_n)$ $${b}_{${k}} = ${dTex(bk)}$, $${b}_{${k + 3}} = ${dTex(bm)}$. Знайди знаменник $q$.`,
      ...vidpovidQ(q),
      nevidome: '$q$',
      pidkazka: `Від $${b}_{${k}}$ до $${b}_{${k + 3}}$ — три множення на $q$: $${b}_{${k + 3}} = ${b}_{${k}} \\cdot q^3$.`,
      rozviazok: `${chl(b, k + 3)} = ${chl(b, k)} · q³, тож q³ = ${chl(b, k + 3)} : ${chl(b, k)}, тобто $${dTex(bm)} : ${dTexM(bk)} = ${dTex(q3)}$, і $q = ${dTex(q)}$, бо $${dTexS(q)}^{3} = ${dTex(q3)}$.`,
    };
  }
  const bk = dr(r.krim(-5, 5, [0]) * q[1] ** 2);
  const bm = dMnozh(bk, dStepin(q, 2));
  const q2 = dStepin(q, 2);
  const dodatnyi = q[0] > 0;
  return {
    pytannia: `У геометричній прогресії $(${b}_n)$ $${b}_{${k}} = ${dTex(bk)}$, $${b}_{${k + 2}} = ${dTex(bm)}$, а знаменник ${dodatnyi ? 'додатний' : "від'ємний"}. Знайди $q$.`,
    ...vidpovidQ(q),
    nevidome: '$q$',
    pidkazka: `$${b}_{${k + 2}} = ${b}_{${k}} \\cdot q^2$. Рівняння $q^2 = \\ldots$ має два корені — обери ${dodatnyi ? 'додатний' : "від'ємний"}.`,
    rozviazok: `q² = ${chl(b, k + 2)} : ${chl(b, k)}, тобто $${dTex(bm)} : ${dTexM(bk)} = ${dTex(q2)}$, тож $q = ${dTex(dr(Math.abs(q[0]), q[1]))}$ або $q = ${dTex(dr(-Math.abs(q[0]), q[1]))}$. За умовою знаменник ${dodatnyi ? 'додатний' : "від'ємний"}: $q = ${dTex(q)}$.`,
  };
}

/** bₖbₗ = bₚbₛ, якщо k + l = p + s. */
function vlastyvist(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const [k, l] = r.rizni(2, 1, 20).sort((x, y) => x - y);
    if ((k + l) % 2 === 0 && r.shans()) {
      // k + l = 2m: bₖbₗ = bₘ², члени додатні — bₘ = √(bₖbₗ).
      const m = (k + l) / 2;
      const bm = r.chyslo(2, 15);
      return {
        pytannia: `Усі члени геометричної прогресії додатні, $${b}_{${k}} \\cdot ${b}_{${l}} = ${bm * bm}$. Знайди $${b}_{${m}}$.`,
        vidpovid: bm,
        pidkazka: `$${k} + ${l} = ${m} + ${m}$, тож $${b}_{${k}} \\cdot ${b}_{${l}} = ${b}_{${m}}^2$.`,
        rozviazok: `${k} + ${l} = ${m} + ${m}, тож ${chl(b, m)}² = ${chl(b, k)} · ${chl(b, l)} = ${bm * bm}. Члени додатні: ${chl(b, m)} = $\\sqrt{${bm * bm}} = ${bm}$.`,
      };
    }
    if (l - k < 3) continue;
    const p = r.chyslo(k + 1, l - 1);
    const s = k + l - p;
    if (s <= p) continue;
    // Показник k + l − 2 парний — добуток b₁²qᵏ⁺ˡ⁻² додатний.
    const dob = (k + l) % 2 === 0 ? r.chyslo(2, 90) : r.krim(-60, 90, [0, 1]);
    return {
      pytannia: `У геометричній прогресії $${b}_{${k}} \\cdot ${b}_{${l}} = ${dob}$. Знайди $${b}_{${p}} \\cdot ${b}_{${s}}$.`,
      vidpovid: dob,
      pokaz: ch(dob),
      pidkazka: `Порівняй суми номерів: $${k} + ${l}$ і $${p} + ${s}$.`,
      rozviazok: `${k} + ${l} = ${p} + ${s} = ${k + l}, тож ${chl(b, p)} · ${chl(b, s)} = ${chl(b, k)} · ${chl(b, l)} = ${ch(dob)}. Справді, обидва добутки дорівнюють ${chl(b, 1)}² · q${stp(k + l - 2)}.`,
    };
  }
}

function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['bakterii', 'miach', 'trykutnyky', 'riaska'] as const);
  if (vyd === 'bakterii') {
    const n0 = r.chyslo(2, 9);
    const hod = r.chyslo(3, 8);
    const vidp = n0 * 2 ** hod;
    return {
      pytannia: `У пробірці ${skilky(n0, 'бактерія', 'бактерії', 'бактерій')}. Щогодини кожна бактерія ділиться на дві. Скільки бактерій буде через ${skilky(hod, 'годину', 'години', 'годин')}?`,
      vidpovid: vidp,
      pidkazka: `Кількості бактерій — геометрична прогресія з $b_1 = ${n0}$ і $q = 2$. Через ${hod} год — це ${hod + 1}-й член, а не ${hod}-й.`,
      rozviazok: `${chl('b', 1)} = ${n0} (на початку), через ${hod} год — ${chl('b', hod + 1)} = ${n0} · 2${stp(hod)}, тобто $${n0} \\cdot 2^{${hod}} = ${n0} \\cdot ${2 ** hod} = ${vidp}$.`,
    };
  }
  if (vyd === 'miach') {
    const udar = r.chyslo(2, 5);
    const vidp = r.chyslo(2, 9);
    const h0 = vidp * 2 ** udar;
    if (h0 > 400 || h0 < 40) return zadacha(r);
    return {
      pytannia: `М'яч падає з висоти ${h0} см і після кожного удару об підлогу підскакує на половину попередньої висоти. На яку висоту він підскочить після ${udar}-го удару?`,
      vidpovid: vidp,
      odynytsi: 'см',
      pidkazka: `Щоразу висоту множимо на $\\frac{1}{2}$. Після ${udar}-го удару — ${udar} множень.`,
      rozviazok: `Висоти — геометрична прогресія з $q = \\frac{1}{2}$. Після ${udar}-го удару: $${h0} \\cdot (\\frac{1}{2})^{${udar}} = ${h0} : ${2 ** udar} = ${vidp}$ (см).`,
    };
  }
  if (vyd === 'trykutnyky') {
    const nom = r.chyslo(3, 5);
    const vidp = r.chyslo(1, 4) * (r.shans() ? 1 : 3);
    const s1 = vidp * 4 ** (nom - 1);
    if (s1 > 2000) return zadacha(r);
    return {
      pytannia: `Площа трикутника — ${s1} см². Середини його сторін — вершини другого трикутника, середини сторін другого — вершини третього, і так далі. Знайди площу ${nom}-го трикутника.`,
      vidpovid: vidp,
      odynytsi: 'см²',
      pidkazka: 'Середини сторін ділять трикутник на 4 рівні трикутники, тож площа щоразу зменшується в 4 рази: $q = \\frac{1}{4}$.',
      rozviazok: `Площі — геометрична прогресія з $S_1 = ${s1}$ і $q = \\frac{1}{4}$. Від першого до ${nom}-го — ${nom - 1} кроки: $${s1} \\cdot (\\frac{1}{4})^{${nom - 1}} = ${s1} : ${4 ** (nom - 1)} = ${vidp}$ (см²).`,
    };
  }
  // Ряска: на який день площа досягне …
  const s1 = r.chyslo(2, 6);
  const q = r.vybir([2, 3]);
  const den = r.chyslo(4, q === 2 ? 8 : 5);
  const sn = s1 * q ** (den - 1);
  return {
    pytannia: `Першого дня ряска вкривала ${s1} м² ставка, а кожного наступного — у ${q === 2 ? 'два' : 'три'} рази більшу площу. Якого дня вона вкриє ${sn} м²?`,
    vidpovid: den,
    nevidome: '$n$',
    pidkazka: `$${s1} \\cdot ${q}^{n-1} = ${sn}$. Яким степенем числа ${q} є $${sn} : ${s1}$?`,
    rozviazok: `${s1} · ${q}ⁿ⁻¹ = ${sn}, тож ${q}ⁿ⁻¹ = $${sn} : ${s1} = ${sn / s1} = ${q}^{${den - 1}}$, n − 1 = ${den - 1}, n = ${den}. Перевірка: $${s1} \\cdot ${q}^{${den - 1}} = ${sn}$ ✓`,
  };
}

export default {
  rivni: ['знаменник, n-й член', 'дробовий знаменник, перший член, чи є число членом', 'задачі, два члени, властивості'],
  zavdannia(r, riven) {
    if (riven === 1)
      return r.vybir([
        (r: Vypadok) => znamennyk(r, false),
        (r: Vypadok) => ntyiChlen(r, 'tsilyi'),
        (r: Vypadok) => ntyiChlen(r, 'tsilyi'),
        (r: Vypadok) => chyHeometrychna(r, false),
      ])(r);
    if (riven === 2)
      return r.vybir([
        (r: Vypadok) => znamennyk(r, true),
        (r: Vypadok) => ntyiChlen(r, 'drobovyi'),
        pershyiChlen,
        chyNalezhyt,
        serednieHeometrychne,
        (r: Vypadok) => chyHeometrychna(r, true),
      ])(r);
    return r.vybir([zadacha, zadacha, znamennykZDvokh, vlastyvist, (r: Vypadok) => ntyiChlen(r, 'drib')])(r);
  },
} satisfies Henerator;
