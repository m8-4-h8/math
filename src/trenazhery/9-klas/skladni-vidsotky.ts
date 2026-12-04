// Формула складних відсотків (Істер, алгебра 9, § 19): множник 1 + p/100 (і 1 − p/100 для зменшення), відсоткові кошти
// за рік, сума через 2–3 роки Aₙ = A₀(1 + p/100)ⁿ, прибуток, зниження ціни й населення, складні проти простих,
// на скільки відсотків зросла сума, підвищення і зниження на той самий відсоток, початкова сума і відсоток річних.
// Гроші рахуємо в копійках, щоб відповіді були точними.
import { ch, des, desZNuliamy, tdes, tch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { stp } from '../poslidovnosti.ts';

/** Сума через n періодів у копійках або null, якщо не ділиться націло (тоді беремо інші числа). */
function cherez(kop: number, p: number, n: number) {
  let chys = kop;
  let znam = 1;
  for (let i = 0; i < n; i++) {
    chys *= 100 + p;
    znam *= 100;
  }
  return chys % znam === 0 ? chys / znam : null;
}

/** Відповідь у гривнях: «7024,64», «7024,6» і «7024,60» — усі записи. */
function hrn(kop: number): (string | number)[] {
  if (kop % 100 === 0) return [kop / 100];
  const a = des(kop, 2);
  const b = desZNuliamy(kop, 2);
  return a === b ? [a] : [a, b];
}
/** Гроші для формули: копійки завжди двома цифрами — «124\ 185{,}60». */
const thrn = (kop: number) =>
  kop % 100 === 0 ? tch(kop / 100) : desZNuliamy(kop, 2).replace('−', '-').replace(/[\s\u00a0\u202f]/g, '\\ ').replace(',', '{,}');
/** Гроші для тексту: «124 185,60». */
const hrnT = (kop: number) => (kop % 100 === 0 ? ch(kop / 100) : desZNuliamy(kop, 2));
/** Множник 1 + p/100 для формули: 12 → «1{,}12», −3 → «0{,}97». */
const tm = (p: number) => tdes(100 + p, 2);
/** Множник у степені: «1{,}12^{3} = 1{,}404928». */
const tmSt = (p: number, n: number) => tdes((100 + p) ** n, 2 * n);
/** Відсоток для тексту: 12 → «12 %», 2,5 → «2,5 %». */
const vids = (p: number) => `${String(p).replace('.', ',')} %`;

/** Сума в гривнях, кратна `krok`, від `vid` до `do_`. */
const suma = (r: Vypadok, vid: number, do_: number, krok: number) => krok * r.chyslo(Math.ceil(vid / krok), Math.floor(do_ / krok));

// ——— Рівень 1 ———

function mnozhnyk(r: Vypadok): TrenZavdannia {
  const zbilshennia = r.shans();
  const p = zbilshennia ? r.chyslo(2, 40) : r.chyslo(1, 30);
  const [shcho, dieslovo] = r.vybir(
    zbilshennia
      ? [['Ціна товару', 'зросла'], ['Сума на рахунку', 'збільшилася'], ['Кількість учнів', 'збільшилася']]
      : [['Ціна товару', 'знизилася'], ['Населення міста', 'зменшилося'], ['Маса заготовки', 'зменшилася']],
  );
  const zn = zbilshennia ? p : -p;
  return {
    pytannia: `${shcho} ${dieslovo} на ${vids(p)}. На яке число треба помножити старе значення, щоб отримати нове?`,
    vidpovid: [...new Set([des(100 + zn, 2), desZNuliamy(100 + zn, 2)])],
    pidkazka: `Старе значення — $100\\%$. Нове — $100\\% ${zbilshennia ? '+' : '-'} ${p}\\%$. Перетвори відсотки в десятковий дріб.`,
    rozviazok: `Нове значення — $100\\% ${zbilshennia ? '+' : '-'} ${p}\\% = ${100 + zn}\\%$ старого, а $${100 + zn}\\% = ${tm(zn)}$. ${
      zbilshennia ? '' : `Множник менший за 1, бо значення зменшилося (а не $${tdes(p, 2)}$ — це сама зміна).`
    }`.trim(),
  };
}

function zaRik(r: Vypadok): TrenZavdannia {
  const A0 = r.shans() ? suma(r, 1000, 50000, 1000) : suma(r, 500, 20000, 100);
  const p = r.chyslo(3, 20);
  const vidsotkovi = (A0 * 100 * p) / 100; // у копійках
  const tilkyVidsotky = r.shans();
  return {
    pytannia: `На депозит поклали ${ch(A0)} грн під ${vids(p)} річних. ${tilkyVidsotky ? 'Скільки гривень відсоткових коштів нарахує банк за рік?' : 'Скільки гривень буде на рахунку через рік?'}`,
    vidpovid: hrn(tilkyVidsotky ? vidsotkovi : A0 * 100 + vidsotkovi),
    odynytsi: 'грн',
    pidkazka: tilkyVidsotky ? `$${p}\\% = ${tdes(p, 2)}$. Знайди ${vids(p)} від ${ch(A0)}.` : `Сума збільшиться на ${vids(p)}: помнож її на $${tm(p)}$.`,
    rozviazok: tilkyVidsotky
      ? `$${p}\\% = ${tdes(p, 2)}$, тож за рік банк нарахує $${tdes(p, 2)} \\cdot ${tch(A0)} = ${thrn(vidsotkovi)}$ (грн).`
      : `$${tch(A0)} \\cdot ${tm(p)} = ${thrn(A0 * 100 + vidsotkovi)}$ (грн). Перевірка: відсотки $${tdes(p, 2)} \\cdot ${tch(A0)} = ${thrn(vidsotkovi)}$, і $${tch(A0)} + ${thrn(vidsotkovi)} = ${thrn(A0 * 100 + vidsotkovi)}$ ✓`,
  };
}

/** Сума через 2 роки з перевіркою по роках. */
function dvaRoky(r: Vypadok): TrenZavdannia {
  const A0 = suma(r, 1000, 100000, r.vybir([100, 500, 1000]));
  const p = r.chyslo(2, 16);
  const A1 = cherez(A0 * 100, p, 1)!;
  const A2 = cherez(A0 * 100, p, 2)!;
  return {
    pytannia: `На депозит поклали ${ch(A0)} грн під ${vids(p)} річних. Скільки гривень буде на рахунку через 2 роки, якщо гроші не знімати?`,
    vidpovid: hrn(A2),
    odynytsi: 'грн',
    pidkazka: `Щороку суму множать на $${tm(p)}$, тож через 2 роки — на $${tm(p)}^2$.`,
    rozviazok: `A₂ = A₀ · ${tm(p).replace('{,}', ',')}², тобто $${tch(A0)} \\cdot ${tm(p)}^{2} = ${tch(A0)} \\cdot ${tmSt(p, 2)} = ${thrn(A2)}$ (грн). Перевірка по роках: $${tch(A0)} \\cdot ${tm(p)} = ${thrn(A1)}$, $${thrn(A1)} \\cdot ${tm(p)} = ${thrn(A2)}$ ✓`,
  };
}

// ——— Рівень 2 ———

/** Пара (A₀, p), для якої сума через n років — ціле число копійок. */
function tochni(r: Vypadok, n: number, pVid: number, pDo: number) {
  for (;;) {
    const A0 = suma(r, 1000, 100000, r.vybir([500, 1000, 5000]));
    const p = r.chyslo(pVid, pDo);
    const An = cherez(A0 * 100, p, n);
    if (An !== null) return { A0, p, An };
  }
}

function tryRoky(r: Vypadok, prybutok: boolean): TrenZavdannia {
  const n = prybutok ? r.vybir([2, 3]) : 3;
  const { A0, p, An } = tochni(r, n, 2, 20);
  const vidsotkovi = An - A0 * 100;
  return {
    pytannia: `На депозит поклали ${ch(A0)} грн під ${vids(p)} річних. ${
      prybutok ? `Скільки гривень відсоткових коштів нарахує банк за ${n} роки?` : `Скільки гривень буде на рахунку через ${n} роки?`
    }`,
    vidpovid: hrn(prybutok ? vidsotkovi : An),
    odynytsi: 'грн',
    pidkazka: prybutok
      ? `Спершу знайди суму через ${n} роки: $A_{${n}} = A_{0} \\cdot ${tm(p)}^${n}$. Відсоткові кошти — це $A_{${n}} - A_{0}$, а не ${n} рази по ${vids(p)}.`
      : `$A_{${n}} = A_{0} \\cdot (1 + \\frac{p}{100})^${n} = ${tch(A0)} \\cdot ${tm(p)}^${n}$.`,
    rozviazok:
      `A${'₀₁₂₃'[n]} = A₀ · ${tm(p).replace('{,}', ',')}${stp(n)}, тобто $${tch(A0)} \\cdot ${tm(p)}^{${n}} = ${tch(A0)} \\cdot ${tmSt(p, n)} = ${thrn(An)}$ (грн).` +
      (prybutok ? ` Відсоткові кошти: $${thrn(An)} - ${tch(A0)} = ${thrn(vidsotkovi)}$ (грн).` : ''),
  };
}

/** Зменшення на той самий відсоток: ціна щомісяця, населення щороку. */
function znyzhennia(r: Vypadok): TrenZavdannia {
  const tsina = r.shans();
  for (;;) {
    const n = r.vybir([2, 2, 3]);
    const p = tsina ? r.chyslo(2, 20) : r.chyslo(1, 4);
    const A0 = tsina ? suma(r, 400, 20000, 100) : suma(r, 10000, 200000, 10000);
    const An = cherez(A0 * 100, -p, n);
    if (An === null || (!tsina && An % 100 !== 0)) continue;
    const period = tsina ? 'місяці' : 'роки';
    return {
      pytannia: tsina
        ? `Товар коштує ${ch(A0)} грн. Щомісяця його ціна знижується на ${vids(p)}. Скільки гривень коштуватиме товар через ${n} місяці?`
        : `У місті живе ${ch(A0)} осіб. Щороку населення зменшується на ${vids(p)}. Скільки людей житиме в місті через ${n} роки?`,
      vidpovid: tsina ? hrn(An) : An / 100,
      pokaz: tsina ? undefined : ch(An / 100),
      odynytsi: tsina ? 'грн' : undefined,
      pidkazka: `Зменшення на ${vids(p)} — множення на $1 - ${tdes(p, 2)} = ${tm(-p)}$. За ${n} ${period} — на $${tm(-p)}^${n}$.`,
      rozviazok: `$${tch(A0)} \\cdot ${tm(-p)}^{${n}} = ${tch(A0)} \\cdot ${tmSt(-p, n)} = ${tsina ? thrn(An) : tch(An / 100)}$. Щоразу ${vids(p)} беруть від нового, меншого значення, тож це не те саме, що відняти ${vids(n * p)} від початкового.`,
    };
  }
}

/** Складні проти простих: різниця за 2 роки — p % від відсотків першого року. */
function skladniProtyProstykh(r: Vypadok): TrenZavdannia {
  const A0 = suma(r, 2000, 100000, 1000);
  const p = r.vybir([5, 8, 10, 12, 15, 20]);
  const kopZaRik = A0 * p; // A₀ · p/100 грн = A₀ · p копійок
  const A2 = cherez(A0 * 100, p, 2)!;
  const prosti = A0 * 100 + 2 * kopZaRik;
  return {
    pytannia: `${ch(A0)} грн поклали на 2 роки під ${vids(p)} річних. Скільки гривень вкладник отримає більше, якщо банк нараховує складні відсотки, ніж якщо прості (щороку ${vids(p)} від початкової суми)?`,
    vidpovid: hrn(A2 - prosti),
    odynytsi: 'грн',
    pidkazka: `Прості: двічі по ${vids(p)} від ${ch(A0)}. Складні: $${tch(A0)} \\cdot ${tm(p)}^2$. Порівняй.`,
    rozviazok: `Прості: $${tch(A0)} + 2 \\cdot ${thrn(kopZaRik)} = ${thrn(prosti)}$. Складні: $${tch(A0)} \\cdot ${tmSt(p, 2)} = ${thrn(A2)}$. Різниця: $${thrn(A2)} - ${thrn(prosti)} = ${thrn(A2 - prosti)}$ (грн) — це відсотки, нараховані другого року на відсотки першого.`,
  };
}

// ——— Рівень 3 ———

function pochatkovaSuma(r: Vypadok): TrenZavdannia {
  const p = r.vybir([5, 10, 20, 4, 8, 12, 15]);
  const A0 = suma(r, 2000, 100000, 1000);
  const A2 = cherez(A0 * 100, p, 2)!;
  const zaPrybutkom = r.shans(0.4);
  const prybutok = A2 - A0 * 100;
  const m2 = tmSt(p, 2);
  return {
    pytannia: zaPrybutkom
      ? `Яку суму треба покласти на депозит під ${vids(p)} річних, щоб через 2 роки отримати ${hrnT(prybutok)} грн відсоткових коштів?`
      : `Яку суму треба покласти на депозит під ${vids(p)} річних, щоб через 2 роки на рахунку було ${hrnT(A2)} грн?`,
    vidpovid: A0,
    pokaz: ch(A0),
    odynytsi: 'грн',
    pidkazka: zaPrybutkom
      ? `Через 2 роки сума стане $A_{0} \\cdot ${m2}$, тож відсоткові кошти — $A_{0} \\cdot (${m2} - 1)$.`
      : `$A_{0} \\cdot ${tm(p)}^2 = ${thrn(A2)}$. Обчисли $${tm(p)}^2$ і поділи.`,
    rozviazok: zaPrybutkom
      ? `Відсоткові кошти за 2 роки: $A_{0} \\cdot ${m2} - A_{0} = A_{0} \\cdot ${tdes((100 + p) ** 2 - 10000, 4)}$. Тож $A_{0} = ${thrn(prybutok)} : ${tdes((100 + p) ** 2 - 10000, 4)} = ${tch(A0)}$ (грн). Перевірка: $${tch(A0)} \\cdot ${m2} = ${thrn(A2)}$ ✓`
      : `A₀ · ${tm(p).replace('{,}', ',')}² = ${hrnT(A2)}, $${tm(p)}^{2} = ${m2}$, тож A₀ = $${thrn(A2)} : ${m2} = ${tch(A0)}$ (грн). Перевірка: $${tch(A0)} \\cdot ${tm(p)} \\cdot ${tm(p)} = ${thrn(A2)}$ ✓`,
  };
}

/** На скільки відсотків зросла сума за кілька років; підвищення, а потім зниження на той самий відсоток. */
function zminaUVidsotkakh(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const [p, n] = r.vybir([[10, 2], [20, 2], [30, 2], [50, 2], [5, 2], [25, 2], [10, 3], [20, 3]] as const);
    const mn = (100 + p) ** n; // у 100ⁿ-х частках
    const zmina = mn - 100 ** n; // на стільки 100ⁿ-х часток більше
    const vidp = des(zmina, 2 * n - 2); // у відсотках
    return {
      pytannia: `Ціна товару щороку зростала на ${vids(p)}. На скільки відсотків вона зросла за ${n} роки?`,
      vidpovid: vidp,
      odynytsi: '%',
      pidkazka: `Не ${n} · ${p}. Візьми ціну 100 грн і ${n === 3 ? 'тричі' : 'двічі'} збільш її на ${vids(p)}.`,
      rozviazok: `Ціна множиться на $${tm(p)}^{${n}} = ${tmSt(p, n)}$, тобто стає $${tdes(mn, 2 * n - 2)}\\%$ від початкової. Зросла на $${tdes(mn, 2 * n - 2)}\\% - 100\\% = ${tdes(zmina, 2 * n - 2)}\\%$, а не на $${n * p}\\%$: другого року ${vids(p)} беруть від уже більшої ціни.`,
    };
  }
  const p = r.vybir([10, 20, 30, 40, 50, 5, 15, 25]);
  const tsina = suma(r, 100, 2000, 100);
  const nova = (tsina * (100 + p) * (100 - p)) / 100; // у копійках
  const zmina = p * p; // у сотих відсотка
  if (r.shans()) {
    return {
      pytannia: `Ціну товару підвищили на ${vids(p)}, а потім нову ціну знизили на ${vids(p)}. На скільки відсотків остаточна ціна менша від початкової?`,
      vidpovid: des(zmina, 2),
      odynytsi: '%',
      pidkazka: 'Візьми початкову ціну 100 грн і виконай обидві зміни.',
      rozviazok: `Ціну помножили на $${tm(p)} \\cdot ${tm(-p)} = ${tdes((100 + p) * (100 - p), 4)}$, тобто вона стала $${tdes((100 + p) * (100 - p), 2)}\\%$ від початкової — менша на $${tdes(zmina, 2)}\\%$. Знижку ${vids(p)} брали від більшої ціни, тож повернутися до початкової не вийшло.`,
    };
  }
  return {
    pytannia: `Товар коштував ${ch(tsina)} грн. Його ціну підвищили на ${vids(p)}, а потім нову ціну знизили на ${vids(p)}. Скільки гривень коштує товар тепер?`,
    vidpovid: hrn(nova),
    odynytsi: 'грн',
    pidkazka: `Підвищення — множення на $${tm(p)}$, зниження — на $${tm(-p)}$.`,
    rozviazok: `$${tch(tsina)} \\cdot ${tm(p)} = ${thrn(tsina * (100 + p))}$, $${thrn(tsina * (100 + p))} \\cdot ${tm(-p)} = ${thrn(nova)}$ (грн) — менше, ніж було: знижку брали від більшої ціни.`,
  };
}

/** Відсоток річних за початковою сумою і сумою через 2 роки. */
function vidsotokRichnykh(r: Vypadok): TrenZavdannia {
  const p = r.vybir([5, 10, 20, 25, 30, 40, 50]);
  const A0 = suma(r, 1000, 50000, 1000);
  const A2 = cherez(A0 * 100, p, 2)!;
  return {
    pytannia: `На депозит поклали ${ch(A0)} грн. Через 2 роки на рахунку було ${hrnT(A2)} грн. Під який відсоток річних поклали гроші (відсотки складні)?`,
    vidpovid: p,
    odynytsi: '%',
    pidkazka: `$(1 + \\frac{p}{100})^2 = ${thrn(A2)} : ${tch(A0)}$. Яке додатне число в квадраті дає цю частку?`,
    rozviazok: `(1 + p/100)² = A₂ : A₀, тобто $${thrn(A2)} : ${tch(A0)} = ${tmSt(p, 2)} = ${tm(p)}^{2}$. Тож $1 + \\frac{p}{100} = ${tm(p)}$, p = ${p}.`,
  };
}

export default {
  rivni: ['множник, сума через рік і два', 'три роки, прибуток, зниження', 'початкова сума, відсоток, зміни у відсотках'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([mnozhnyk, zaRik, dvaRoky, dvaRoky])(r);
    if (riven === 2)
      return r.vybir([
        (r: Vypadok) => tryRoky(r, false),
        (r: Vypadok) => tryRoky(r, true),
        znyzhennia,
        znyzhennia,
        skladniProtyProstykh,
      ])(r);
    return r.vybir([pochatkovaSuma, zminaUVidsotkakh, zminaUVidsotkakh, vidsotokRichnykh])(r);
  },
} satisfies Henerator;
