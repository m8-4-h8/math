// Площі подібних фігур (Істер, геометрія 9, § 24): площі подібних многокутників і кругів відносяться як квадрати
// відповідних лінійних розмірів; відношення площ за сторонами і навпаки, площа за відношенням сторін, масштаб і площа,
// сума й різниця площ, трикутник, відтятий прямою, паралельною стороні, піца.
import { nsd, tch, tdes, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { chlen } from '../alhebra.ts';

/** Нескоротне відношення p : q, p ≠ q, обидва від 1 до 9. */
function vidnoshennia(r: Vypadok, mensheSpochatku?: boolean): [number, number] {
  for (;;) {
    const [p, q] = [r.chyslo(1, 9), r.chyslo(1, 9)];
    if (p === q || nsd(p, q) !== 1) continue;
    if (mensheSpochatku !== undefined && (p < q) !== mensheSpochatku) continue;
    return [p, q];
  }
}
/** «у 4 рази», «у 9 разів», «у 64 рази». */
const razy = (n: number) => (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'рази' : 'разів');
const zapysVidnoshennia = (vid: string) => `Запиши відповідь через двокрапку, наприклад ${zrazok(ZRAZKY.vidnoshennia, vid)}.`;

const ROZMIRY = [
  ['сторони', 'квадратів'], ['сторони', 'правильних трикутників'], ['сторони', 'правильних шестикутників'],
  ['медіани', 'правильних трикутників'], ['діагоналі', 'квадратів'], ['радіуси', 'кругів'], ['периметри', 'подібних многокутників'],
  ['висоти', 'подібних трикутників'], ['відповідні сторони', 'подібних многокутників'],
] as const;

// ——— Рівень 1 ———

function uSkilkyRaziv(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 9);
  const [fihura, rozmir] = r.vybir([['квадрата', 'Сторона'], ['правильного трикутника', 'Сторона'], ['круга', 'Радіус'], ['правильного шестикутника', 'Сторона']] as const);
  if (r.shans(0.65)) {
    const druhyi = r.shans();
    return {
      pytannia: `${rozmir} першого ${fihura} у $${k}$ ${razy(k)} більш${rozmir === 'Радіус' ? 'ий' : 'а'}, ніж ${rozmir === 'Радіус' ? 'радіус' : 'сторона'} другого. У скільки разів площа ${druhyi ? 'другого менша від площі першого' : 'першого більша за площу другого'}?`,
      vidpovid: k * k,
      pidkazka: "Площі подібних фігур відносяться як квадрати лінійних розмірів: $S' : S = k^2$.",
      rozviazok: `Фігури подібні з коефіцієнтом $${k}$, тож площі відрізняються в $${k}^2 = ${k * k}$ ${razy(k * k)}.`,
    };
  }
  return {
    pytannia: `Площа одного ${fihura} у $${k * k}$ ${razy(k * k)} більша за площу іншого. У скільки разів ${rozmir === 'Радіус' ? 'радіус' : 'сторона'} першого ${fihura} більш${rozmir === 'Радіус' ? 'ий' : 'а'}?`,
    vidpovid: k,
    pidkazka: 'Площі відносяться як квадрати лінійних розмірів, тож лінійні розміри — як квадратні корені з площ.',
    rozviazok: `$k^2 = ${k * k}$, тож $k = \\sqrt{${k * k}} = ${k}$. Перевірка: $${k}^2 = ${k * k}$ ✓`,
  };
}

function vidnoshenniaPloshch(r: Vypadok): TrenZavdannia {
  const [p, q] = vidnoshennia(r);
  const [rozmir, fihury] = r.vybir(ROZMIRY);
  const vid = `${p * p}:${q * q}`;
  return {
    pytannia: `${rozmir[0].toUpperCase()}${rozmir.slice(1)} двох ${fihury} відносяться як $${p} : ${q}$. Як відносяться їхні площі? ${zapysVidnoshennia(vid)}`,
    vidpovid: vid,
    pokaz: `${p * p} : ${q * q}`,
    pidkazka: 'Площі подібних фігур відносяться як квадрати відповідних лінійних розмірів.',
    rozviazok: `$S : S' = ${p}^2 : ${q}^2 = ${p * p} : ${q * q}$.`,
  };
}

function ploshchaDruhoi(r: Vypadok): TrenZavdannia {
  const [p, q] = vidnoshennia(r);
  const t = r.chyslo(1, 6);
  const [S1, S2] = [p * p * t, q * q * t];
  return {
    pytannia: `Відповідні сторони двох подібних многокутників відносяться як $${p} : ${q}$. Площа першого дорівнює $${S1}$ см². Знайди площу другого.`,
    vidpovid: S2,
    odynytsi: 'см²',
    pidkazka: `Площі відносяться як $${p}^2 : ${q}^2$.`,
    rozviazok: `$S : S' = ${p * p} : ${q * q}$, одна частина — $${S1} : ${p * p} = ${t}$, тож $S' = ${q * q} \\cdot ${t} = ${S2}$ см². Перевірка: $${S1} : ${S2} = ${p * p} : ${q * q}$ ✓`,
  };
}

// ——— Рівень 2 ———

function vidnoshenniaRozmiriv(r: Vypadok): TrenZavdannia {
  const [p, q] = vidnoshennia(r);
  const [rozmir, fihury] = r.vybir(ROZMIRY);
  const vid = `${p}:${q}`;
  return {
    pytannia: `Площі двох ${fihury} відносяться як $${p * p} : ${q * q}$. Як відносяться їхні ${rozmir}? ${zapysVidnoshennia(vid)}`,
    vidpovid: vid,
    pokaz: `${p} : ${q}`,
    pidkazka: `${rozmir[0].toUpperCase()}${rozmir.slice(1)} — лінійні розміри: їхнє відношення дорівнює квадратному кореню з відношення площ, а не самому відношенню площ.`,
    rozviazok: `$k^2 = ${p * p} : ${q * q}$, тож $k = \\sqrt{${p * p}} : \\sqrt{${q * q}} = ${p} : ${q}$. Перевірка: $${p}^2 : ${q}^2 = ${p * p} : ${q * q}$ ✓`,
  };
}

function storonaZaPloshchamy(r: Vypadok): TrenZavdannia {
  const [p, q] = vidnoshennia(r);
  const t = r.chyslo(1, 8);
  const [a, b] = [p * t, q * t];
  return {
    pytannia: `Площі двох подібних многокутників відносяться як $${p * p} : ${q * q}$. Одна зі сторін першого дорівнює $${a}$ см. Знайди відповідну їй сторону другого.`,
    vidpovid: b,
    odynytsi: 'см',
    pidkazka: `Спочатку знайди відношення сторін: $\\sqrt{${p * p}} : \\sqrt{${q * q}}$.`,
    rozviazok: `Сторони відносяться як $${p} : ${q}$. Одна частина — $${a} : ${p} = ${t}$, тож сторона $${q} \\cdot ${t} = ${b}$ см.`,
  };
}

function masshtabPloshchi(r: Vypadok): TrenZavdannia {
  const varianty = r.vybir(['ploshcha', 'ploshcha', 'razy', 'masshtab'] as const);
  if (varianty === 'razy') {
    const n = r.vybir([100, 200, 500, 1000, 2000]);
    return {
      pytannia: `План ділянки виконано в масштабі 1 : ${n}. У скільки разів площа ділянки більша за площу її зображення на плані?`,
      vidpovid: n * n,
      pidkazka: 'Масштаб — коефіцієнт подібності, а площі відносяться як квадрат коефіцієнта.',
      rozviazok: `Відстані більші в $${n}$ ${razy(n)}, а площі — у $${n}^2 = ${tch(n * n)}$ ${razy(n * n)}.`,
    };
  }
  if (varianty === 'masshtab') {
    // Ліс площею A·n²/10⁸ га займає на карті A см².
    const [n, A] = [r.vybir([10000, 20000, 50000]), r.chyslo(2, 30)];
    const ha = (A * n * n) / 100000000;
    return {
      pytannia: `Площа лісу дорівнює $${tch(ha)}$ га, а на карті ліс займає $${A}$ см². Знайди масштаб карти. Запиши його через двокрапку, наприклад 1 : 400.`,
      vidpovid: `1 : ${n}`,
      pokaz: `1 : ${tch(n).replace(/\\ /g, ' ')}`,
      pidkazka: '$1$ га $= 10\\ 000$ м² $= 100\\ 000\\ 000$ см². Відношення площ — це квадрат масштабу.',
      rozviazok: `$${tch(ha)}$ га — це $${tch(A * n * n)}$ см². $${tch(A * n * n)} : ${A} = ${tch(n * n)} = ${tch(n)}^2$, тож масштаб 1 : ${tch(n).replace(/\\ /g, ' ')}.`,
    };
  }
  for (;;) {
    const n = r.vybir([100, 200, 500, 1000, 2000]);
    const A10 = r.chyslo(2, 60);
    // Площа на місцевості: A10/10 см² · n² = A10 · n² / 10 см², у м² ділимо ще на 10 000.
    const m2 = (A10 * n * n) / 100000;
    if (!Number.isInteger(m2)) continue;
    const A = tdes(A10, 1);
    return {
      pytannia: `Площа земельної ділянки на плані дорівнює $${A}$ см², масштаб плану 1 : ${n}. Яка площа ділянки насправді? Відповідь дай у квадратних метрах.`,
      vidpovid: m2,
      odynytsi: 'м²',
      pidkazka: `Площа на місцевості в $${n}^2$ разів більша. Потім переведи: $1$ м² $= 10\\ 000$ см².`,
      rozviazok: `$${A} \\cdot ${n}^2 = ${tch(m2 * 10000)}$ см², а це $${tch(m2)}$ м².`,
    };
  }
}

// ——— Рівень 3 ———

function sumaChyRiznytsia(r: Vypadok): TrenZavdannia {
  const [p, q] = vidnoshennia(r, true);
  const t = r.chyslo(1, 6);
  const [S1, S2] = [p * p * t, q * q * t];
  const suma = r.shans();
  const dano = suma ? S1 + S2 : S2 - S1;
  const [scho, chastyn] = suma ? ['сума їхніх площ', p * p + q * q] : ['різниця їхніх площ', q * q - p * p];
  const bilshu = r.shans();
  const rozmir = r.vybir(['периметри', 'відповідні сторони']);
  return {
    pytannia: `${rozmir === 'периметри' ? 'Периметри' : 'Відповідні сторони'} двох подібних многокутників відносяться як $${p} : ${q}$, а ${scho} дорівнює $${dano}$ см². Знайди площу ${bilshu ? 'більшого' : 'меншого'} многокутника.`,
    vidpovid: bilshu ? S2 : S1,
    odynytsi: 'см²',
    pidkazka: `Площі відносяться як $${p * p} : ${q * q}$. Познач їх $${chlen(p * p, 'x', 1)}$ і $${q * q}x$.`,
    rozviazok: `Площі $${chlen(p * p, 'x', 1)}$ і $${q * q}x$; $${chastyn}x = ${dano}$, $x = ${t}$. Площі $${S1}$ см² і $${S2}$ см². Перевірка: $${suma ? `${S1} + ${S2}` : `${S2} - ${S1}`} = ${dano}$ ✓`,
  };
}

function vidtynaie(r: Vypadok): TrenZavdannia {
  // Пряма MN ∥ AC, M на BA, N на BC; BM : MA = m : n. Трикутник MBN подібний ABC з k = m/(m + n).
  for (;;) {
    const [m, n] = [r.chyslo(1, 4), r.chyslo(1, 4)];
    if (nsd(m, n) !== 1) continue;
    const c = m + n;
    const t = r.chyslo(1, 5);
    const S = c * c * t;
    const [Smal, Strap] = [m * m * t, (c * c - m * m) * t];
    const trapetsiia = r.shans();
    return {
      pytannia: `Пряма, паралельна стороні $AC$ трикутника $ABC$, перетинає сторони $BA$ і $BC$ у точках $M$ і $N$, $BM : MA = ${m} : ${n}$. Площа трикутника $ABC$ дорівнює $${S}$ см². Знайди площу ${trapetsiia ? 'трапеції $AMNC$' : 'трикутника $MBN$'}.`,
      vidpovid: trapetsiia ? Strap : Smal,
      odynytsi: 'см²',
      pidkazka: `Трикутник $MBN$ подібний трикутнику $ABC$, $k = BM : BA = ${m} : ${c}$.`,
      rozviazok: `$k = ${m} : ${c}$, тож $S_{MBN} = ${S} \\cdot ${m * m} : ${c * c} = ${Smal}$ см².${trapetsiia ? ` Трапеція: $${S} - ${Smal} = ${Strap}$ см².` : ''}`,
    };
  }
}

function pitsa(r: Vypadok): TrenZavdannia {
  for (;;) {
    const D = 5 * r.chyslo(6, 9);
    const d = 5 * r.chyslo(3, 5);
    const n = r.chyslo(2, 4);
    if (d >= D) continue;
    const [velyka, mali] = [D * D, n * d * d];
    if (Math.abs(velyka - mali) > 0.5 * velyka) continue;
    const vid = velyka > mali ? 'одна велика' : velyka < mali ? 'маленькі разом' : 'однаково';
    return {
      pytannia: `Що більше за площею: одна піца діаметром $${D}$ см чи ${n === 2 ? 'дві' : n === 3 ? 'три' : 'чотири'} піци діаметром $${d}$ см разом?`,
      vidpovid: vid,
      varianty: ['одна велика', 'маленькі разом', 'однаково'],
      pidkazka: `Круги подібні, площі відносяться як квадрати діаметрів. Порівняй $${D}^2$ з $${n} \\cdot ${d}^2$.`,
      rozviazok: `$${D}^2 = ${velyka}$, $${n} \\cdot ${d}^2 = ${mali}$. ${vid === 'однаково' ? 'Площі однакові.' : vid === 'одна велика' ? 'Велика піца більша.' : 'Маленькі разом більші.'}`,
    };
  }
}

export default {
  rivni: ['площі за сторонами', 'з підступом', 'складніші задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([uSkilkyRaziv, vidnoshenniaPloshch, ploshchaDruhoi])(r);
    if (riven === 2) return r.vybir([vidnoshenniaRozmiriv, storonaZaPloshchamy, masshtabPloshchi])(r);
    return r.vybir([sumaChyRiznytsia, vidtynaie, vidtynaie, pitsa])(r);
  },
} satisfies Henerator;
