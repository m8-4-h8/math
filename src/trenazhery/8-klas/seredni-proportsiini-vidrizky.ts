// Середні пропорційні відрізки у прямокутному трикутнику: середнє пропорційне двох чисел, висота за проєкціями катетів,
// катет за гіпотенузою і своєю проєкцією; уся гіпотенуза за частинами, інша частина, вибір правильної рівності;
// відношення проєкцій, рівняння, відповідь з коренем, висота за катетами, дах.
import { des, nsd, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { type VidrizokVysoty, vysotaDoHipotenuzy } from '../priamokutnyi.ts';

const ABV = ['А', 'Б', 'В'];
type Chotyry = [string, string, string, string];
/** Кінці гіпотенузи, вершина прямого кута, основа висоти. */
const LITERY: Chotyry[] = [
  ['A', 'B', 'C', 'D'],
  ['A', 'B', 'C', 'H'],
  ['K', 'M', 'N', 'P'],
  ['P', 'R', 'T', 'E'],
];
const sm = (n: number) => `${n} см`;
const kv = (n: number) => n * n;
/** Корінь у розв'язку: «\sqrt{36} = 6». */
const korin = (n: number) => `$\\sqrt{${kv(n)}} = ${n}$`;
const nazvy = ([A, B, C, D]: Chotyry): Record<VidrizokVysoty, string> => ({ AD: A + D, DB: D + B, AB: A + B, CD: C + D, AC: A + C, BC: B + C });
const umova = ([A, B, C, D]: Chotyry) => `У трикутнику ${A}${B}${C} кут ${C} прямий, ${C}${D} — висота.`;

/** Проєкції катетів: AD = m²t, DB = n²t, висота mnt. */
function proektsii(r: Vypadok, max = 60) {
  for (;;) {
    const [m, n] = r.rizni(2, 1, 6);
    const t = r.chyslo(1, 5);
    const [ad, db] = [m * m * t, n * n * t];
    if (nsd(m, n) !== 1 || ad + db > max || Math.max(m, n) > 4 * Math.min(m, n) || m * n * t < 3 || m * n * t > 30) continue;
    return { m, n, t, ad, db, cd: m * n * t, ab: ad + db };
  }
}
/** Гіпотенуза p²t, проєкція катета q²t (q < p), катет pqt. */
function katetIProektsiia(r: Vypadok, max = 50) {
  for (;;) {
    const [q, p] = r.rizni(2, 1, 8).sort((a, b) => a - b);
    const t = r.chyslo(1, 6);
    if (nsd(p, q) !== 1 || p * p * t > max || q * q * t < 2 || p > 4 * q || p * q * t < 4 || p * q * t > 30) continue;
    return { ab: p * p * t, pr: q * q * t, katet: p * q * t };
  }
}

// ——— Рівень 1 ———

function serednie(r: Vypadok): TrenZavdannia {
  const { ad, db, cd } = proektsii(r, 100);
  const [a, b] = r.peremishaty([ad, db]);
  return {
    pytannia: `Знайди середнє пропорційне чисел ${a} і ${b}.`,
    vidpovid: cd,
    pidkazka: `Квадрат середнього пропорційного дорівнює добутку чисел: x² = ${a} · ${b}.`,
    rozviazok: `Добуток: ${a} · ${b} = ${a * b}. ${korin(cd)}. Перевірка: ${a} : ${cd} = ${cd} : ${b}.`,
  };
}

/** AD і DB → висота. */
function vysota(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ad, db, cd } = proektsii(r);
  return {
    pytannia: `${umova(l)} ${v.AD} = ${sm(ad)}, ${v.DB} = ${sm(db)}. Знайди ${v.CD}.`,
    malunok: vysotaDoHipotenuzy({ ad, db, litery: l, pidpysy: { AD: sm(ad), DB: sm(db), CD: '?' } }),
    vidpovid: cd,
    odynytsi: 'см',
    pidkazka: `Висота до гіпотенузи — середнє пропорційне між її частинами: ${v.CD}² = ${v.AD} · ${v.DB}.`,
    rozviazok: `${v.CD}² дорівнює ${ad} · ${db} = ${ad * db}. ${korin(cd)}, тож ${v.CD} = ${cd} см.`,
  };
}

/** Гіпотенуза і проєкція катета → катет. */
function katet(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ab, pr, katet: k } = katetIProektsiia(r);
  const livyi = r.shans();
  const [nk, np] = livyi ? [v.AC, v.AD] : [v.BC, v.DB];
  return {
    pytannia: `${umova(l)} ${v.AB} = ${sm(ab)}, ${np} = ${sm(pr)}. Знайди катет ${nk}.`,
    malunok: vysotaDoHipotenuzy({
      ad: livyi ? pr : ab - pr,
      db: livyi ? ab - pr : pr,
      litery: l,
      proektsiia: livyi ? 'AC' : 'BC',
      pidpysy: { AB: sm(ab), [livyi ? 'AD' : 'DB']: sm(pr), [livyi ? 'AC' : 'BC']: '?' },
    }),
    vidpovid: k,
    odynytsi: 'см',
    pidkazka: `${np} — проєкція катета ${nk} на гіпотенузу. Катет — середнє пропорційне між гіпотенузою і своєю проєкцією.`,
    rozviazok: `${nk}² = ${v.AB} · ${np}, це ${ab} · ${pr} = ${ab * pr}. ${korin(k)}, тож ${nk} = ${k} см.`,
  };
}

/** Який відрізок — проєкція катета на гіпотенузу? */
function yakaProektsiia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ad, db } = proektsii(r);
  const livyi = r.shans();
  const [nk, np, spilna] = livyi ? [v.AC, v.AD, l[0]] : [v.BC, v.DB, l[1]];
  return {
    pytannia: `${umova(l)} Який відрізок — проєкція катета ${nk} на гіпотенузу?`,
    malunok: vysotaDoHipotenuzy({ ad, db, litery: l }),
    vidpovid: np,
    varianty: r.peremishaty([v.AD, v.DB, v.CD]),
    pidkazka: `Проєкція — «тінь» катета на гіпотенузі, якщо світити вздовж висоти ${v.CD}. Вона починається в тій самій вершині ${spilna}, що й катет.`,
    rozviazok: `Катет ${nk} і його проєкція виходять з однієї вершини ${spilna}, а закінчується проєкція в основі висоти ${l[3]}. Це ${np}.`,
  };
}

// ——— Рівень 2 ———

/** AD і DB → катет: спершу вся гіпотенуза. */
function katetZaChastynamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ab, pr, katet: k } = katetIProektsiia(r);
  const livyi = r.shans();
  const insha = ab - pr;
  const [nk, np] = livyi ? [v.AC, v.AD] : [v.BC, v.DB];
  const [ad, db] = livyi ? [pr, insha] : [insha, pr];
  return {
    pytannia: `${umova(l)} ${v.AD} = ${sm(ad)}, ${v.DB} = ${sm(db)}. Знайди катет ${nk}.`,
    malunok: vysotaDoHipotenuzy({ ad, db, litery: l, pidpysy: { AD: sm(ad), DB: sm(db), [livyi ? 'AC' : 'BC']: '?' } }),
    vidpovid: k,
    odynytsi: 'см',
    pidkazka: `${nk}² = ${v.AB} · ${np}. Тут потрібна вся гіпотенуза ${v.AB}, а не друга її частина.`,
    rozviazok: `Гіпотенуза ${v.AB} дорівнює ${ad} + ${db} = ${ab} см. ${nk}² дорівнює ${ab} · ${pr} = ${ab * pr}. ${korin(k)}, тож ${nk} = ${k} см.`,
  };
}

/** Висота й одна частина гіпотенузи → друга частина. */
function inshaChastyna(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ad, db, cd } = proektsii(r);
  const livyi = r.shans(); // яку частину знаємо
  const [vidoma, nv, ns, sh] = livyi ? [ad, v.AD, v.DB, db] : [db, v.DB, v.AD, ad];
  return {
    pytannia: `${umova(l)} ${v.CD} = ${sm(cd)}, ${nv} = ${sm(vidoma)}. Знайди ${ns}.`,
    malunok: vysotaDoHipotenuzy({ ad, db, litery: l, pidpysy: { CD: sm(cd), AD: livyi ? sm(ad) : '?', DB: livyi ? '?' : sm(db) } }),
    vidpovid: sh,
    odynytsi: 'см',
    pidkazka: `${v.CD}² = ${v.AD} · ${v.DB}. Піднеси висоту до квадрата і поділи на відому частину.`,
    rozviazok: `${v.CD}² дорівнює ${cd} · ${cd} = ${kv(cd)}. ${ns} дорівнює ${kv(cd)} : ${vidoma} = ${sh} см.`,
  };
}

/** Катет і гіпотенуза → його проєкція або друга частина; катет і проєкція → гіпотенуза. */
function zKateta(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ab, pr, katet: k } = katetIProektsiia(r);
  const livyi = r.shans();
  const [nk, np, ni] = livyi ? [v.AC, v.AD, v.DB] : [v.BC, v.DB, v.AD];
  const [klK, klP, klI]: VidrizokVysoty[] = livyi ? ['AC', 'AD', 'DB'] : ['BC', 'DB', 'AD'];
  const forma = { ad: livyi ? pr : ab - pr, db: livyi ? ab - pr : pr, litery: l };
  const typ = r.chyslo(1, 3);
  if (typ === 1)
    return {
      pytannia: `${umova(l)} ${v.AB} = ${sm(ab)}, ${nk} = ${sm(k)}. Знайди проєкцію ${np} цього катета.`,
      malunok: vysotaDoHipotenuzy({ ...forma, pidpysy: { AB: sm(ab), [klK]: sm(k), [klP]: '?' } }),
      vidpovid: pr,
      odynytsi: 'см',
      pidkazka: `${nk}² = ${v.AB} · ${np}. Піднеси катет до квадрата і поділи на гіпотенузу.`,
      rozviazok: `${nk}² дорівнює ${k} · ${k} = ${kv(k)}. ${np} дорівнює ${kv(k)} : ${ab} = ${pr} см.`,
    };
  if (typ === 2)
    return {
      pytannia: `${umova(l)} ${nk} = ${sm(k)}, ${np} = ${sm(pr)}. Знайди гіпотенузу ${v.AB}.`,
      malunok: vysotaDoHipotenuzy({ ...forma, pidpysy: { AB: '?', [klK]: sm(k), [klP]: sm(pr) } }),
      vidpovid: ab,
      odynytsi: 'см',
      pidkazka: `${nk}² = ${v.AB} · ${np}. Піднеси катет до квадрата і поділи на його проєкцію.`,
      rozviazok: `${nk}² дорівнює ${k} · ${k} = ${kv(k)}. ${v.AB} дорівнює ${kv(k)} : ${pr} = ${ab} см.`,
    };
  return {
    pytannia: `${umova(l)} ${v.AB} = ${sm(ab)}, ${nk} = ${sm(k)}. Знайди ${ni}.`,
    malunok: vysotaDoHipotenuzy({ ...forma, pidpysy: { AB: sm(ab), [klK]: sm(k), [klI]: '?' } }),
    vidpovid: ab - pr,
    odynytsi: 'см',
    pidkazka: `${ni} — це не проєкція катета ${nk}. Спершу знайди його проєкцію ${np}, а потім відніми від гіпотенузи.`,
    rozviazok: `${np} дорівнює ${kv(k)} : ${ab} = ${pr} см. ${ni} дорівнює ${ab} − ${pr} = ${ab - pr} см.`,
  };
}

/** Яка рівність правильна? Пастки: чужа проєкція, дві частини замість гіпотенузи. */
function yakaRivnist(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ad, db } = proektsii(r);
  const [pravylna, khybni, poiasn] = r.vybir([
    [`${v.AC}² = ${v.AB} · ${v.AD}`, [`${v.AC}² = ${v.AB} · ${v.DB}`, `${v.AC}² = ${v.AD} · ${v.DB}`], `Катет ${v.AC} — середнє пропорційне між усією гіпотенузою ${v.AB} і своєю проєкцією ${v.AD}.`],
    [`${v.BC}² = ${v.AB} · ${v.DB}`, [`${v.BC}² = ${v.AB} · ${v.AD}`, `${v.BC}² = ${v.AD} · ${v.DB}`], `Катет ${v.BC} — середнє пропорційне між усією гіпотенузою ${v.AB} і своєю проєкцією ${v.DB}.`],
    [`${v.CD}² = ${v.AD} · ${v.DB}`, [`${v.CD}² = ${v.AB} · ${v.AD}`, `${v.CD}² = ${v.AB} · ${v.DB}`], `Висота ${v.CD} — середнє пропорційне між частинами гіпотенузи ${v.AD} і ${v.DB}.`],
    [`${v.CD}² = ${v.AD} · ${v.DB}`, [`${v.CD} = ${v.AD} · ${v.DB}`, `${v.CD}² = ${v.AC} · ${v.BC}`], `Висота ${v.CD} — середнє пропорційне між частинами гіпотенузи: до квадрата підносимо висоту, а перемножуємо ${v.AD} і ${v.DB}.`],
  ] as [string, [string, string], string][]);
  const spysok = r.peremishaty([pravylna, ...khybni]);
  return {
    pytannia: `${umova(l)} Яка рівність правильна?\n${spysok.map((x, i) => `${ABV[i]}) ${x}`).join('\n')}`,
    malunok: vysotaDoHipotenuzy({ ad, db, litery: l }),
    vidpovid: ABV[spysok.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: 'Катет — з усією гіпотенузою і своєю проєкцією. Висота — з двома частинами гіпотенузи.',
    rozviazok: `${pravylna}. ${poiasn}`,
  };
}

// ——— Рівень 3 ———

/** Проєкції відносяться як m² : n², відома висота. */
function vidnoshenniaProektsii(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  let d = proektsii(r);
  while (d.t < 2 || d.m === 1 || d.n === 1) d = proektsii(r, 90);
  const { m, n, t, ad, db, cd, ab } = d;
  const [a, b] = [m * m, n * n];
  const [nazva, vidp] = r.vybir([
    [v.AD, ad],
    [v.DB, db],
    [`гіпотенузу ${v.AB}`, ab],
  ] as [string, number][]);
  return {
    pytannia: `${umova(l)} ${v.AD} : ${v.DB} = ${a} : ${b}, ${v.CD} = ${sm(cd)}. Знайди ${nazva}.`,
    vidpovid: vidp,
    odynytsi: 'см',
    pidkazka: `Познач ${v.AD} = ${a}x, ${v.DB} = ${b}x. Тоді ${v.CD}² = ${a}x · ${b}x.`,
    rozviazok: `Нехай ${v.AD} = ${a}x, ${v.DB} = ${b}x. ${a}x · ${b}x = ${kv(cd)}, тож ${a * b}x² = ${kv(cd)}, x² = ${kv(t)}, x = ${t}. ${v.AD} дорівнює ${a} · ${t} = ${ad} см, ${v.DB} дорівнює ${b} · ${t} = ${db} см${vidp === ab ? `, а ${v.AB} дорівнює ${ad} + ${db} = ${ab} см` : ''}.`,
  };
}

/** Одна частина на d довша за другу: квадратне рівняння. */
function rivniannia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const { ad, db, cd } = proektsii(r, 45);
  const [men, bil] = [Math.min(ad, db), Math.max(ad, db)];
  const [nm, nb] = ad < db ? [v.AD, v.DB] : [v.DB, v.AD];
  const d = bil - men;
  return {
    pytannia: `${umova(l)} ${v.CD} = ${sm(cd)}, а відрізок ${nb} на ${d} см довший за ${nm}. Знайди ${nm}.`,
    malunok: vysotaDoHipotenuzy({ ad, db, litery: l, pidpysy: { CD: sm(cd), [ad < db ? 'AD' : 'DB']: '?' } }),
    vidpovid: men,
    odynytsi: 'см',
    pidkazka: `Познач ${nm} через x, тоді ${nb} = x + ${d}. Склади рівняння з ${v.CD}² = ${v.AD} · ${v.DB}.`,
    rozviazok: `x · (x + ${d}) = ${kv(cd)}, тобто x² + ${d}x − ${kv(cd)} = 0. Корені ${men} і −${bil}. Довжина додатна, тож ${nm} = ${men} см. Перевірка: ${men} · ${bil} = ${kv(cd)}.`,
  };
}

/** Відповідь з коренем: AC = □√n. */
function zKorenem(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  for (;;) {
    const n = r.vybir([2, 3, 5, 6, 7]);
    const k = r.chyslo(2, 7);
    const dobutok = k * k * n;
    // Висота чи катет: добуток двох відрізків — k²n; перший множник — частина гіпотенузи.
    const naVysotu = r.shans();
    const dilnyky = Array.from({ length: dobutok }, (_, i) => i + 1).filter((x) => dobutok % x === 0 && x >= 2 && dobutok / x <= 40 && x !== dobutok / x);
    if (!dilnyky.length) continue;
    const a = r.vybir(dilnyky);
    const b = dobutok / a;
    if (Math.max(a, b) > 8 * Math.min(a, b)) continue;
    if (naVysotu)
      return {
        pytannia: `${umova(l)} ${v.AD} = ${sm(a)}, ${v.DB} = ${sm(b)}. Знайди ${v.CD}. Яке число у віконці?`,
        malunok: vysotaDoHipotenuzy({ ad: a, db: b, litery: l, pidpysy: { AD: sm(a), DB: sm(b), CD: '?' } }),
        vyraz: `$${v.CD} = \\square\\sqrt{${n}}$`,
        vidpovid: k,
        pidkazka: `${v.CD}² = ${a} · ${b}. Розклади добуток на два множники, щоб один був точним квадратом.`,
        rozviazok: `${v.CD}² дорівнює ${a} · ${b} = ${dobutok}, а ${dobutok} = ${k * k} · ${n}. Отже, $${v.CD} = \\sqrt{${dobutok}} = ${k}\\sqrt{${n}}$.`,
      };
    const [pr, ab] = [Math.min(a, b), Math.max(a, b)];
    return {
      pytannia: `${umova(l)} ${v.AB} = ${sm(ab)}, ${v.AD} = ${sm(pr)}. Знайди катет ${v.AC}. Яке число у віконці?`,
      malunok: vysotaDoHipotenuzy({ ad: pr, db: ab - pr, litery: l, proektsiia: 'AC', pidpysy: { AB: sm(ab), AD: sm(pr), AC: '?' } }),
      vyraz: `$${v.AC} = \\square\\sqrt{${n}}$`,
      vidpovid: k,
      pidkazka: `${v.AC}² = ${ab} · ${pr}. Розклади добуток на два множники, щоб один був точним квадратом.`,
      rozviazok: `${v.AC}² дорівнює ${ab} · ${pr} = ${dobutok}, а ${dobutok} = ${k * k} · ${n}. Отже, $${v.AC} = \\sqrt{${dobutok}} = ${k}\\sqrt{${n}}$.`,
    };
  }
}

/** Катети 3a, 4a і гіпотенуза 5a: висота — з подібності малого трикутника до великого. */
function vysotaZaKatetamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = nazvy(l);
  const a = r.chyslo(1, 10);
  const livyiMenshyi = r.shans();
  const [ac, bc] = livyiMenshyi ? [3 * a, 4 * a] : [4 * a, 3 * a];
  const ab = 5 * a;
  const cd = des(24 * a, 1); // 3a · 4a : 5a = 2,4a
  const [A, , C, D] = l;
  return {
    pytannia: `${umova(l)} ${v.AC} = ${sm(ac)}, ${v.BC} = ${sm(bc)}, ${v.AB} = ${sm(ab)}. Знайди висоту ${v.CD}.`,
    malunok: vysotaDoHipotenuzy({ ad: ac * ac, db: bc * bc, litery: l, pidpysy: { AC: sm(ac), BC: sm(bc), AB: sm(ab), CD: '?' } }),
    vidpovid: cd,
    odynytsi: 'см',
    pidkazka: `Трикутник ${A}${C}${D} подібний до ${A}${l[1]}${C}. У першому ${v.CD} — катет навпроти кута ${A}, у другому навпроти нього лежить ${v.BC}.`,
    rozviazok: `△${A}${C}${D} ∼ △${A}${l[1]}${C} за двома кутами, тому ${v.CD} : ${v.BC} = ${v.AC} : ${v.AB}. ${v.CD} дорівнює ${bc} · ${ac} : ${ab} = ${cd} см.`,
  };
}

/** Дах з прямим кутом на гребені: стояк, крокви, балка. Довжини в сантиметрах. */
const DAKHY: [number, number, number][] = [
  // [частина балки, друга частина, стояк]
  [180, 320, 240],
  [160, 360, 240],
  [100, 400, 200],
  [120, 270, 180],
  [200, 450, 300],
  [90, 160, 120],
  [80, 180, 120],
  [270, 480, 360],
  [225, 400, 300],
  [150, 600, 300],
  [120, 480, 240],
  [240, 540, 360],
];
function dakh(r: Vypadok): TrenZavdannia {
  const [x, y, h] = r.vybir(DAKHY);
  const [a, b] = r.shans() ? [x, y] : [y, x];
  const m = (n: number) => `${des(n, 2)} м`;
  const pochatok = 'Дві крокви даху сходяться на гребені під прямим кутом. Від гребеня до балки поставили прямовисний стояк.';
  if (r.shans(0.65))
    return {
      pytannia: `${pochatok} Він ділить балку на частини ${m(a)} і ${m(b)}. Яка довжина стояка в метрах?`,
      malunok: vysotaDoHipotenuzy({ ad: a, db: b, pidpysy: { AD: m(a), DB: m(b), CD: '?' } }),
      vidpovid: des(h, 2),
      odynytsi: 'м',
      pidkazka: 'Крокви й балка утворюють прямокутний трикутник, балка — гіпотенуза. А що таке стояк?',
      rozviazok: `Стояк — висота до гіпотенузи, її квадрат дорівнює ${des(a, 2)} · ${des(b, 2)} = ${des(a * b, 4)}. ${des(h, 2)} · ${des(h, 2)} = ${des(h * h, 4)}, тож довжина стояка ${m(h)}.`,
    };
  return {
    pytannia: `${pochatok} Довжина стояка ${m(h)}, він стоїть на балці за ${m(a)} від її лівого кінця. Скільки метрів від стояка до правого кінця балки?`,
    malunok: vysotaDoHipotenuzy({ ad: a, db: b, pidpysy: { AD: m(a), DB: '?', CD: m(h) } }),
    vidpovid: des(b, 2),
    odynytsi: 'м',
    pidkazka: 'Стояк — висота до гіпотенузи. Її квадрат дорівнює добутку частин балки.',
    rozviazok: `Квадрат стояка: ${des(h, 2)} · ${des(h, 2)} = ${des(h * h, 4)}. Друга частина балки дорівнює ${des(h * h, 4)} : ${des(a, 2)} = ${m(b)}.`,
  };
}

export default {
  rivni: ['середнє пропорційне, висота, катет', 'уся гіпотенуза чи частина, правильна рівність', 'рівняння, відповідь з коренем, дах'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([serednie, vysota, vysota, katet, katet, yakaProektsiia])(r);
    if (riven === 2) return r.vybir([katetZaChastynamy, inshaChastyna, zKateta, zKateta, yakaRivnist])(r);
    return r.vybir([vidnoshenniaProektsii, rivniannia, zKorenem, vysotaZaKatetamy, dakh])(r);
  },
} satisfies Henerator;
