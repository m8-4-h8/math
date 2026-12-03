// Вибірка та її характеристики (Істер, алгебра 9, § 26): розмах, мода, медіана (непарна і парна кількість), середнє
// значення, відносна частота у відсотках за частотною таблицею, мода й медіана за таблицею частот, обсяг вибірки,
// розподіл автобусів пропорційно до частот, пропущене число ранжованої вибірки за середнім.
import { des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const suma = (a: number[]) => a.reduce((s, v) => s + v, 0);
const vporiadkuvaty = (a: number[]) => [...a].sort((x, y) => x - y);
const zapys = (a: number[]) => a.join('; ');
/** Порядковий числівник середнього роду цифрами: 1-ше, 2-ге, 3-тє, 7-ме, 16-те, 40-ве. */
function por(n: number) {
  if (n % 100 >= 11 && n % 100 <= 19) return `${n}-те`;
  if (n % 100 === 40) return `${n}-ве`;
  return `${n}-${['те', 'ше', 'ге', 'тє', 'те', 'те', 'те', 'ме', 'ме', 'те'][n % 10]}`;
}

interface Kontekst {
  vstup: (n: number) => string; // «Стрілець у 7 серіях влучив у мішень таку кількість разів:»
  vid: number;
  do_: number;
}

const KONTEKSTY: Kontekst[] = [
  { vstup: (n) => `Стрілець у ${n} серіях по 10 пострілів влучив у мішень стільки разів:`, vid: 3, do_: 10 },
  { vstup: (n) => `Баскетболістка в ${n} серіях по 5 кидків влучила в кошик стільки разів:`, vid: 0, do_: 5 },
  { vstup: (n) => `Учні отримали за тест такі бали (вибірка з ${n} робіт):`, vid: 2, do_: 12 },
  { vstup: (n) => `Розмір взуття ${n} дев'ятикласниць:`, vid: 34, do_: 40 },
  { vstup: (n) => `Кількість учнів у ${n} класах школи:`, vid: 22, do_: 32 },
  { vstup: () => 'Дано вибірку:', vid: 1, do_: 30 },
];

function vybirka(r: Vypadok, n: number) {
  const k = r.vybir(KONTEKSTY);
  return { k, chysla: Array.from({ length: n }, () => r.chyslo(k.vid, k.do_)) };
}

// ——— Рівень 1 ———

function rozmah(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { k, chysla } = vybirka(r, r.chyslo(5, 10));
    const [min, max] = [Math.min(...chysla), Math.max(...chysla)];
    if (min === max) continue;
    return {
      pytannia: `${k.vstup(chysla.length)} ${zapys(chysla)}. Знайди розмах вибірки.`,
      vidpovid: max - min,
      pidkazka: 'Розмах — різниця між найбільшим і найменшим значеннями вибірки.',
      rozviazok: `Найбільше значення ${max}, найменше ${min}: $R = ${max} - ${min} = ${max - min}$.`,
    };
  }
}

function modaVybirky(chysla: number[]) {
  const ch = new Map<number, number>();
  for (const v of chysla) ch.set(v, (ch.get(v) ?? 0) + 1);
  const max = Math.max(...ch.values());
  const mody = [...ch.entries()].filter(([, c]) => c === max).map(([v]) => v);
  return { max, mody };
}

function moda(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { k, chysla } = vybirka(r, r.chyslo(6, 11));
    const { max, mody } = modaVybirky(chysla);
    if (max < 2 || mody.length !== 1) continue;
    return {
      pytannia: `${k.vstup(chysla.length)} ${zapys(chysla)}. Знайди моду вибірки.`,
      vidpovid: mody[0],
      pidkazka: 'Мода — значення, яке трапляється найчастіше. Порахуй, скільки разів трапляється кожне число.',
      rozviazok: `Найчастіше — ${max} ${max <= 4 ? 'рази' : 'разів'} — трапляється ${mody[0]}, тож Mo = ${mody[0]}.`,
    };
  }
}

function mediana(r: Vypadok, parna: boolean): TrenZavdannia {
  for (;;) {
    const n = parna ? r.vybir([4, 6, 8, 10]) : r.vybir([5, 7, 9, 11]);
    const { k, chysla } = vybirka(r, n);
    const v = vporiadkuvaty(chysla);
    // Не даємо вибірку, яка вже впорядкована: ранжування — частина завдання.
    if (chysla.every((x, i) => x === v[i])) continue;
    if (!parna) {
      const m = v[(n - 1) / 2];
      return {
        pytannia: `${k.vstup(n)} ${zapys(chysla)}. Знайди медіану вибірки.`,
        vidpovid: m,
        pidkazka: 'Спершу ранжуй вибірку (розстав числа за неспаданням). Медіана — число посередині.',
        rozviazok: `Ранжуємо: ${zapys(v)}. Чисел ${n}, посередині — ${por((n + 1) / 2)}: Me = ${m}.`,
      };
    }
    const [a, b] = [v[n / 2 - 1], v[n / 2]];
    const m2 = a + b; // медіана = m2 / 2
    return {
      pytannia: `${k.vstup(n)} ${zapys(chysla)}. Знайди медіану вибірки.`,
      vidpovid: des(m2 * 5, 1),
      pidkazka: 'Ранжуй вибірку. Чисел парна кількість — посередині стоять два числа; медіана — їхнє середнє арифметичне.',
      rozviazok: `Ранжуємо: ${zapys(v)}. Посередині ${por(n / 2)} і ${por(n / 2 + 1)} числа: $(${a} + ${b}) : 2 = ${tdes(m2 * 5, 1)}$.`,
    };
  }
}

// ——— Рівень 2 ———

function serednie(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { k, chysla } = vybirka(r, r.chyslo(5, 10));
    const n = chysla.length;
    const s = suma(chysla);
    let d = 0;
    while (d <= 2 && (s * 10 ** d) % n !== 0) d++;
    if (d > 2) continue;
    return {
      pytannia: `${k.vstup(n)} ${zapys(chysla)}. Знайди середнє значення вибірки.`,
      vidpovid: des((s * 10 ** d) / n, d),
      pidkazka: `Додай усі ${n} ${n <= 4 ? 'числа' : 'чисел'} і поділи на ${n}.`,
      rozviazok: `$(${chysla.join(' + ')}) : ${n} = ${s} : ${n} = ${tdes((s * 10 ** d) / n, d)}$.`,
    };
  }
}

/** Частотна таблиця маршрутів: відносна частота у відсотках. */
function vidnosnaChastota(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T = r.vybir([50, 100, 200, 250, 400, 500]);
    const k = r.chyslo(3, 4);
    const chastoty = Array.from({ length: k - 1 }, () => r.chyslo(Math.round(T / 10), Math.round(T / 3)));
    const ostannia = T - suma(chastoty);
    if (ostannia < 1) continue;
    chastoty.push(ostannia);
    const i = r.chyslo(0, k - 1);
    if ((chastoty[i] * 100) % T !== 0) continue;
    return {
      pytannia: `Опитали ${T} мешканців міста, яким автобусним маршрутом вони користуються найчастіше: ${chastoty.map((c, j) => `№ ${j + 1} — ${c}`).join(', ')}. Яка відносна частота маршруту № ${i + 1} (у відсотках)?`,
      vidpovid: (chastoty[i] * 100) / T,
      odynytsi: '%',
      pidkazka: `Відносна частота = частота : обсяг вибірки · 100 %. Обсяг — усі опитані, ${T}.`,
      rozviazok: `$${chastoty[i]} : ${T} \\cdot 100 = ${(chastoty[i] * 100) / T}$ (%).`,
    };
  }
}

// ——— Рівень 3 ———

/** Мода, медіана або обсяг за таблицею частот (розмір взуття, бали). */
function tablytsia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const x0 = r.vybir([34, 35]);
    const k = r.chyslo(5, 6);
    const x = Array.from({ length: k }, (_, i) => x0 + i);
    // Як у житті: найчастіший розмір усередині, до країв частоти спадають.
    const p = r.chyslo(1, k - 2);
    const n: number[] = [];
    n[p] = r.chyslo(6, 10);
    for (let i = p - 1; i >= 0; i--) n[i] = Math.max(1, n[i + 1] - r.chyslo(1, 4));
    for (let i = p + 1; i < k; i++) n[i] = Math.max(1, n[i - 1] - r.chyslo(1, 4));
    const N = suma(n);
    const tabl = x.map((v, i) => `${v} — ${n[i]}`).join(', ');
    const pytannia = `Розміри взуття дівчат 9-х класів (розмір — скільки дівчат): ${tabl}.`;
    const shcho = r.vybir(['moda', 'mediana', 'obsiah'] as const);
    if (shcho === 'obsiah')
      return {
        pytannia: `${pytannia} Який обсяг вибірки?`,
        vidpovid: N,
        pidkazka: 'Обсяг вибірки — сума всіх частот.',
        rozviazok: `$${n.join(' + ')} = ${N}$.`,
      };
    if (shcho === 'moda') {
      const max = Math.max(...n);
      if (n.filter((c) => c === max).length !== 1) continue;
      const mo = x[n.indexOf(max)];
      return {
        pytannia: `${pytannia} Знайди моду вибірки.`,
        vidpovid: mo,
        pidkazka: 'Мода — значення з найбільшою частотою. Відповідь — розмір, а не кількість дівчат.',
        rozviazok: `Найбільша частота ${max} — у розміру ${mo}, тож Mo = ${mo}.`,
      };
    }
    // Медіана: знаходимо значення на середніх місцях за накопиченими частотами.
    const naMisci = (m: number) => {
      let s = 0;
      for (let i = 0; i < k; i++) {
        s += n[i];
        if (m <= s) return x[i];
      }
      return x[k - 1];
    };
    const [a, b] = N % 2 ? [naMisci((N + 1) / 2), naMisci((N + 1) / 2)] : [naMisci(N / 2), naMisci(N / 2 + 1)];
    const nakop: number[] = [];
    n.reduce((s, c) => (nakop.push(s + c), s + c), 0);
    const misce = N % 2 ? `${por((N + 1) / 2)} місце` : `${por(N / 2)} і ${por(N / 2 + 1)} місця`;
    return {
      pytannia: `${pytannia} Знайди медіану вибірки.`,
      vidpovid: des((a + b) * 5, 1),
      pidkazka: `Усього ${N} значень. Знайди, яке значення стоїть посередині ранжованої вибірки, рахуючи частоти від найменшого розміру.`,
      rozviazok: `Обсяг ${N}, медіана — ${misce}. Накопичуємо частоти: ${nakop.map((s, i) => `до ${x[i]} — ${s}`).join(', ')}. ${a === b ? `На ${N % 2 ? 'цьому місці' : 'обох місцях'} стоїть ${a}: Me = ${a}.` : `На цих місцях ${a} і ${b}: $(${a} + ${b}) : 2 = ${tdes((a + b) * 5, 1)}$.`}`,
    };
  }
}

function rozpodil(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T = r.vybir([100, 200, 250, 400]);
    const B = r.vybir([20, 25, 40, 50]);
    const k = 4;
    const chastoty = Array.from({ length: k - 1 }, () => r.chyslo(Math.round(T / 8), Math.round(T / 3)));
    const ostannia = T - suma(chastoty);
    if (ostannia < T / 10) continue;
    chastoty.push(ostannia);
    if (chastoty.some((c) => (c * B) % T !== 0)) continue;
    const i = r.chyslo(0, k - 1);
    const vidsotok = (chastoty[i] * 100) / T;
    const avt = (chastoty[i] * B) / T;
    return {
      pytannia: `Опитали ${T} пасажирів, яким маршрутом вони їздять найчастіше: ${chastoty.map((c, j) => `№ ${j + 1} — ${c}`).join(', ')}. Місто має ${B} автобусів і розподіляє їх пропорційно до відносних частот. Скільки автобусів треба виділити на маршрут № ${i + 1}?`,
      vidpovid: avt,
      pidkazka: `Знайди відносну частоту маршруту № ${i + 1} і візьми таку саму частку від ${B} автобусів.`,
      rozviazok: `Відносна частота $${chastoty[i]} : ${T} \\cdot 100 = ${vidsotok}$ (%), автобусів $${B} \\cdot ${chastoty[i]} : ${T} = ${avt}$.`,
    };
  }
}

/** Ранжована вибірка з невідомим числом x, відоме середнє — знайти x. */
function propushchene(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(5, 7);
    const v = vporiadkuvaty(Array.from({ length: n }, () => r.chyslo(1, 20)));
    const j = r.chyslo(1, n - 2);
    const s = suma(v);
    if (s % n !== 0) continue;
    const m = s / n;
    const zap = v.map((c, i) => (i === j ? 'x' : String(c))).join('; ');
    const inshi = v.filter((_, i) => i !== j);
    return {
      pytannia: `Ранжована вибірка: ${zap}. Її середнє значення дорівнює ${m}. Знайди x.`,
      vidpovid: v[j],
      nevidome: '$x$',
      pidkazka: `Сума всіх ${n} чисел дорівнює ${m} · ${n}.`,
      rozviazok: `Сума: $${m} \\cdot ${n} = ${s}$; без x: $${inshi.join(' + ')} = ${suma(inshi)}$; x = $${s} - ${suma(inshi)} = ${v[j]}$. Перевірка: ${v[j - 1]} ≤ ${v[j]} ≤ ${v[j + 1]} ✓`,
    };
  }
}

export default {
  rivni: ['розмах, мода, медіана', 'медіана парної вибірки, середнє, відносна частота', 'таблиця частот, розподіл автобусів, невідоме число'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([rozmah, moda, (r: Vypadok) => mediana(r, false), (r: Vypadok) => mediana(r, false)])(r);
    if (riven === 2) return r.vybir([(r: Vypadok) => mediana(r, true), (r: Vypadok) => mediana(r, true), serednie, vidnosnaChastota])(r);
    return r.vybir([tablytsia, tablytsia, rozpodil, propushchene, (r: Vypadok) => mediana(r, true)])(r);
  },
} satisfies Henerator;
