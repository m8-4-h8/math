// Сума n перших членів геометричної прогресії (Істер, алгебра 9, § 20): Sₙ = b₁(qⁿ − 1) : (q − 1) за першим членом
// і знаменником (цілим, від'ємним, дробовим), за першими членами, Sₙ = (bₙq − b₁) : (q − 1) за останнім доданком,
// пастка q = 1, перший член за сумою, скільки членів додати, задачі про шахівницю, кущі, розсилку, кубики.
import { ch, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chl, perelik, stp, dr, dMnozh, dDod, dVidn, dStepin, dTex, dTexM, dTexS, dTekst, tsile, type Drib } from '../poslidovnosti.ts';

const BUKVY = ['b', 'c', 'x', 'y'];
const RODOVYI: Record<number, string> = { 3: 'трьох', 4: 'чотирьох', 5: "п'яти", 6: 'шести', 7: 'семи', 8: 'восьми', 9: "дев'яти", 10: 'десяти' };
const ODYN: Drib = [1, 1];

const pershi = (b1: Drib, q: Drib, k: number) => Array.from({ length: k }, (_, i) => dMnozh(b1, dStepin(q, i)));
const sumaChleniv = (chleny: Drib[]) => chleny.reduce((s, c) => dDod(s, c), dr(0));

/** Обчислення Sₙ за формулою для формули TeX: ціле q — b₁(qⁿ − 1) : (q − 1), дробове — b₁(1 − qⁿ) : (1 − q). */
function lantsiuh(b1: Drib, q: Drib, n: number) {
  const S = sumaChleniv(pershi(b1, q, n));
  const b = dTex(b1);
  if (!menshyi(q)) {
    const qn1 = dVidn(dStepin(q, n), ODYN);
    if (q[0] === 2 && q[1] === 1) return b1[0] === 1 && b1[1] === 1 ? `2^{${n}} - 1 = ${dTex(S)}` : `${b} \\cdot (2^{${n}} - 1) = ${b} \\cdot ${dTex(qn1)} = ${dTex(S)}`;
    return `${b} \\cdot (${dTexS(q)}^{${n}} - 1) : (${dTex(q)} - 1) = ${b} \\cdot ${dTexM(qn1)} : ${dTexM(dVidn(q, ODYN))} = ${dTex(S)}`;
  }
  const verkh = dVidn(ODYN, dStepin(q, n));
  return `${b} \\cdot (1 - ${dTexS(q)}^{${n}}) : (1 - ${dTexM(q)}) = ${b} \\cdot ${dTexM(verkh)} : ${dTexM(dVidn(ODYN, q))} = ${dTex(S)}`;
}

/** |q| < 1: зручніша форма (1 − qⁿ) : (1 − q) — без від'ємних знаменників. */
const menshyi = (q: Drib) => Math.abs(q[0]) < q[1];

/** Формула словами для розв'язку: «S₆ = b₁(q⁶ − 1) : (q − 1)». */
const formula = (b: string, n: number, q: Drib) =>
  !menshyi(q) ? `${chl('S', n)} = ${chl(b, 1)}(q${stp(n)} − 1) : (q − 1)` : `${chl('S', n)} = ${chl(b, 1)}(1 − q${stp(n)}) : (1 − q)`;

const tsiliQ: Drib[] = [[2, 1], [3, 1], [-2, 1], [-3, 1]];

// ——— Рівень 1 ———

function zaB1iQ(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir(tsiliQ);
    const n = r.chyslo(4, 7);
    const b1 = dr(r.krim(-8, 9, [0]));
    const S = sumaChleniv(pershi(b1, q, n));
    if (Math.abs(S[0]) > 30000) continue;
    return {
      pytannia: `У геометричній прогресії $(${b}_n)$ $${b}_1 = ${dTex(b1)}$, $q = ${dTex(q)}$. Знайди $S_{${n}}$ — суму ${RODOVYI[n]} перших членів.`,
      vidpovid: S[0],
      pokaz: ch(S[0]),
      pidkazka: `$S_n = \\frac{${b}_1(q^n - 1)}{q - 1}$. Підстав $${b}_{1} = ${dTex(b1)}$, $q = ${dTex(q)}$, $n = ${n}$.`,
      rozviazok: `${formula(b, n, q)}, тобто $${lantsiuh(b1, q, n)}$. Перевірка: $${pershi(b1, q, n).map(dTexM).join(' + ')} = ${dTex(S)}$ ✓`,
    };
  }
}

function zaPershymy(r: Vypadok, drobovyi: boolean): TrenZavdannia {
  for (;;) {
    const q = drobovyi ? r.vybir<Drib>([[1, 2], [1, 3], [-1, 2], [3, 2]]) : r.vybir(tsiliQ);
    const n = r.chyslo(4, drobovyi ? 6 : 7);
    const b1 = dr(r.krim(-6, 9, [0]) * (drobovyi ? q[1] ** (n - 1) : 1));
    const chleny = pershi(b1, q, n);
    const S = sumaChleniv(chleny);
    if (Math.abs(S[0]) > 30000 || Math.abs(b1[0]) > 1000) continue;
    const tryChleny = chleny.slice(0, 3);
    return {
      pytannia: `Знайди суму ${RODOVYI[n]} перших членів геометричної прогресії ${perelik(tryChleny.map(dTekst))}; …`,
      vidpovid: S[0],
      pokaz: ch(S[0]),
      pidkazka: `Спершу знайди знаменник: $q = b_2 : b_1$. Потім скористайся формулою суми з $n = ${n}$.`,
      rozviazok: `q = $${dTex(tryChleny[1])} : ${dTexM(b1)} = ${dTex(q)}$. ${formula('b', n, q)}, тобто $${lantsiuh(b1, q, n)}$.`,
    };
  }
}

// ——— Рівень 2 ———

/** Пастка: q = 1 — ділити на q − 1 = 0 не можна, усі члени однакові. */
function qOdyn(r: Vypadok): TrenZavdannia {
  const b1 = r.krim(-9, 15, [0, 1]);
  const n = r.krim(6, 30, [21]);
  return {
    pytannia: r.shans()
      ? `Знайди суму ${n} перших членів геометричної прогресії ${perelik([b1, b1, b1].map(ch))}; …`
      : `У геометричній прогресії $b_1 = ${b1}$, $q = 1$. Знайди $S_{${n}}$.`,
    vidpovid: n * b1,
    pokaz: ch(n * b1),
    pidkazka: 'Знаменник $q = 1$: формула з діленням на $q - 1$ не працює. Які всі члени?',
    rozviazok: `q = 1, усі члени дорівнюють ${ch(b1)}, тож ${chl('S', n)} = n · b₁, тобто $${n} \\cdot ${b1 < 0 ? `(${b1})` : b1} = ${n * b1}$.`,
  };
}

/** Сума за останнім доданком: 3 + 6 + 12 + … + 384, Sₙ = (bₙq − b₁) : (q − 1). */
function zaOstannim(r: Vypadok): TrenZavdannia {
  for (;;) {
    const q = r.vybir([2, 3, 4, 5]);
    const n = r.chyslo(5, 9);
    const b1 = r.chyslo(1, 7);
    const bn = b1 * q ** (n - 1);
    if (bn > 20000) continue;
    const S = (bn * q - b1) / (q - 1);
    return {
      pytannia: `Обчисли суму ${[0, 1, 2].map((i) => ch(b1 * q ** i)).join(' + ')} + … + ${ch(bn)}, доданки якої — послідовні члени геометричної прогресії.`,
      vidpovid: S,
      pokaz: ch(S),
      pidkazka: `Відомі перший доданок, останній і знаменник $q = ${q}$: $S_n = \\frac{b_n q - b_1}{q - 1}$.`,
      rozviazok: `q = ${q}, bₙ = ${ch(bn)}, b₁ = ${b1}; Sₙ = (bₙq − b₁) : (q − 1), тобто $(${bn} \\cdot ${q} - ${b1}) : (${q} - 1) = ${bn * q - b1} : ${q - 1} = ${S}$. Доданків ${n}: $${b1} \\cdot ${q}^{${n - 1}} = ${bn}$.`,
    };
  }
}

function pershyiZaSumoiu(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const q = r.vybir([2, 3, -2, -3]);
    const n = r.chyslo(3, 6);
    const b1 = r.krim(-7, 9, [0]);
    const mn = (q ** n - 1) / (q - 1); // Sₙ = b₁ · (qⁿ − 1)/(q − 1)
    const S = b1 * mn;
    if (Math.abs(S) > 5000) continue;
    return {
      pytannia: `У геометричній прогресії $(${b}_n)$ $q = ${q}$, $S_{${n}} = ${S}$. Знайди $${b}_1$.`,
      vidpovid: b1,
      pokaz: ch(b1),
      nevidome: `$${b}_1$`,
      pidkazka: `$S_{${n}} = ${b}_1 \\cdot \\frac{q^{${n}} - 1}{q - 1}$. Обчисли дріб і поділи на нього суму.`,
      rozviazok: `(q${stp(n)} − 1) : (q − 1), тобто $(${q < 0 ? `(${q})` : q}^{${n}} - 1) : (${q} - 1) = ${mn}$, тож ${chl('S', n)} = ${mn}${chl(b, 1)}, і ${chl(b, 1)} = $${S} : ${mn < 0 ? `(${mn})` : mn} = ${b1}$.`,
    };
  }
}

// ——— Рівень 3 ———

function shakhivnytsia(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(5, 20);
  const suma = r.shans(0.6);
  return {
    pytannia: `На першу клітинку шахівниці поклали 1 зернину, на другу — 2, на третю — 4, і так далі: на кожну наступну вдвічі більше, ніж на попередню. Скільки зернин ${
      suma ? `лежить на перших ${k} клітинках разом` : `лежить на ${k}-й клітинці`
    }?`,
    vidpovid: suma ? 2 ** k - 1 : 2 ** (k - 1),
    pokaz: ch(suma ? 2 ** k - 1 : 2 ** (k - 1)),
    pidkazka: suma ? `Це сума ${k} перших членів прогресії з $b_1 = 1$, $q = 2$.` : `Це один член, а не сума: $b_{${k}} = 1 \\cdot 2^{${k - 1}}$.`,
    rozviazok: suma
      ? `b₁ = 1, q = 2, тож ${chl('S', k)} = (2${stp(k)} − 1) : (2 − 1), тобто $2^{${k}} - 1 = ${2 ** k} - 1 = ${2 ** k - 1}$.`
      : `${chl('b', k)} = 1 · 2${stp(k - 1)}, тобто $2^{${k - 1}} = ${2 ** (k - 1)}$ — це зернини лише на одній клітинці.`,
  };
}

function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['kushchi', 'rozsylka', 'kubyky'] as const);
  if (vyd === 'kushchi') {
    const n = r.vybir([4, 5]);
    const b1 = r.chyslo(1, 3) * 2 ** (n - 1);
    const chleny = pershi(dr(b1), [3, 2], n);
    const S = sumaChleniv(chleny)[0];
    return {
      pytannia: `На першій ділянці посадили ${skilky(b1, 'кущ', 'кущі', 'кущів')} смородини, а на кожній наступній — у 1,5 раза більше, ніж на попередній. Скільки всього кущів на ${RODOVYI[n]} ділянках?`,
      vidpovid: S,
      pidkazka: 'Кількості кущів — геометрична прогресія з $q = 1{,}5 = \\frac{3}{2}$. Можна знайти всі члени й додати або скористатися формулою.',
      rozviazok: `${perelik(chleny.map(dTekst))} — разом $${chleny.map(dTex).join(' + ')} = ${S}$. За формулою: $${lantsiuh(dr(b1), [3, 2], n)}$ ✓`,
    };
  }
  if (vyd === 'rozsylka') {
    const q = r.vybir([2, 3]);
    const dni = r.chyslo(4, q === 2 ? 8 : 6);
    const b1 = q;
    const S = (b1 * (q ** dni - 1)) / (q - 1);
    return {
      pytannia: `Першого дня Оля переслала новину ${q === 2 ? 'двом' : 'трьом'} друзям. Наступного дня кожен, хто отримав новину, переслав її ${q === 2 ? 'двом' : 'трьом'} новим людям, і так щодня. Скільки людей (без Олі) дізналися новину за ${skilky(dni, 'день', 'дні', 'днів')}?`,
      vidpovid: S,
      pokaz: ch(S),
      pidkazka: `Першого дня — ${q}, другого — ${q * q}, третього — ${q ** 3}: геометрична прогресія з $b_1 = ${q}$ і $q = ${q}$. Додай ${dni} членів.`,
      rozviazok: `${chl('S', dni)} = b₁(q${stp(dni)} − 1) : (q − 1), тобто $${lantsiuh(dr(b1), dr(q), dni)}$.`,
    };
  }
  const shary = r.chyslo(3, 5);
  const S = (4 ** shary - 1) / 3;
  return {
    pytannia: `Із кубиків склали фігуру з ${shary} шарів: у верхньому шарі 1 кубик, а в кожному нижчому — у 4 рази більше, ніж у шарі над ним. Скільки всього кубиків у фігурі?`,
    vidpovid: S,
    pokaz: ch(S),
    pidkazka: 'Кількості кубиків у шарах — геометрична прогресія з $b_1 = 1$ і $q = 4$.',
    rozviazok: `${perelik(pershi(ODYN, [4, 1], shary).map(dTekst))}; ${chl('S', shary)} = (4${stp(shary)} − 1) : (4 − 1), тобто $(4^{${shary}} - 1) : (4 - 1) = ${4 ** shary - 1} : 3 = ${S}$.`,
  };
}

/** b₂ і b₄ відомі, знак q — з умови; знайти Sₙ. */
function dvaChleny(r: Vypadok): TrenZavdannia {
  const b = r.vybir(BUKVY);
  for (;;) {
    const qa = r.vybir([2, 3]);
    const q = r.shans() ? qa : -qa;
    const b1 = r.krim(-5, 6, [0]);
    const n = r.chyslo(4, 6);
    const [b2, b4] = [b1 * q, b1 * q ** 3];
    const S = sumaChleniv(pershi(dr(b1), dr(q), n))[0];
    if (Math.abs(S) > 5000) continue;
    return {
      pytannia: `У геометричній прогресії $(${b}_n)$ $${b}_2 = ${b2}$, $${b}_4 = ${b4}$, а знаменник ${q > 0 ? 'додатний' : "від'ємний"}. Знайди $S_{${n}}$.`,
      vidpovid: S,
      pokaz: ch(S),
      pidkazka: `$${b}_4 = ${b}_2 \\cdot q^2$. Обери корінь потрібного знака, знайди $${b}_1 = ${b}_2 : q$, а потім суму.`,
      rozviazok: `q² = ${chl(b, 4)} : ${chl(b, 2)}, тобто $${b4} : ${b2 < 0 ? `(${b2})` : b2} = ${qa * qa}$, q = ${q > 0 ? '' : '−'}${qa}; ${chl(b, 1)} = ${chl(b, 2)} : q = ${ch(b1)}. ${formula(b, n, dr(q))}, тобто $${lantsiuh(dr(b1), dr(q), n)}$.`,
    };
  }
}

/** Скільки перших членів треба додати: b₁(qⁿ − 1) : (q − 1) = S. */
function skilkyChleniv(r: Vypadok): TrenZavdannia {
  const q = r.vybir([2, 3]);
  const b1 = r.chyslo(1, 6);
  const n = r.chyslo(4, q === 2 ? 9 : 6);
  const S = (b1 * (q ** n - 1)) / (q - 1);
  return {
    pytannia: `Скільки перших членів геометричної прогресії ${perelik([b1, b1 * q, b1 * q * q].map(ch))}; … треба додати, щоб отримати ${ch(S)}?`,
    vidpovid: n,
    nevidome: '$n$',
    pidkazka: `$${b1} \\cdot \\frac{${q}^n - 1}{${q} - 1} = ${S}$. Знайди $${q}^n$.`,
    rozviazok: `${
      q === 2
        ? `${b1 === 1 ? '' : `${b1} · `}(2ⁿ − 1) = ${ch(S)}, тож 2ⁿ − 1 = ${b1 === 1 ? ch(S) : `$${S} : ${b1} = ${q ** n - 1}$`}`
        : `${b1} · (${q}ⁿ − 1) : ${q - 1} = ${ch(S)}, тож ${q}ⁿ − 1 = $${S} \\cdot ${q - 1} : ${b1} = ${q ** n - 1}$`
    }, ${q}ⁿ = ${q ** n}, n = ${n}. Перевірка: $${[...Array(n)].map((_, i) => b1 * q ** i).join(' + ')} = ${S}$ ✓`,
  };
}

export default {
  rivni: ['сума за першим членом і знаменником', 'дробовий знаменник, q = 1, останній доданок', 'задачі, шахівниця, кількість членів'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zaB1iQ, zaB1iQ, (r: Vypadok) => zaPershymy(r, false)])(r);
    if (riven === 2) return r.vybir([(r: Vypadok) => zaPershymy(r, true), qOdyn, zaOstannim, pershyiZaSumoiu])(r);
    return r.vybir([shakhivnytsia, zadacha, zadacha, dvaChleny, skilkyChleniv])(r);
  },
} satisfies Henerator;
