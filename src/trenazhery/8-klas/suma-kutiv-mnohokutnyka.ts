// Многокутник, його елементи, сума кутів опуклого n-кутника 180° · (n − 2): діагональ чи сторона, опуклий чи ні, скільки
// діагоналей і трикутників з однієї вершини, невідомий кут, зовнішній кут; кількість сторін за сумою, чи може бути така сума, усі
// діагоналі, сума зовнішніх кутів 360°, кілька прямих кутів; відношення кутів, рівняння, гострі кути, описаний многокутник.
import { type Henerator, type Vypadok, type TrenZavdannia, mnozh, raziv, skilky } from '../dopomoha.ts';
import { kolo, kutyDotyku } from '../kolo.ts';
import { type MnohokutnykOpts, mnohokutnyk, mnohokutnykZruchnyi, nazvaKutnyka, rivnistStorin, sumaKutiv, zaKutamy } from '../mnohokutnyk.ts';
import { vnutrishniiKut } from '../chotyrykutnyky.ts';
import { type P, pereminyty, tsentr } from '../trykutnyky.ts';

const TN = ['так', 'ні'];
const LITERY = ['ABCDEFGH', 'KLMNPRST', 'MNPQRSTK', 'DEFKLMNP'];
/** Перші n букв одного з наборів. */
const bukvy = (r: Vypadok, n: number) => [...r.vybir(LITERY)].slice(0, n);
const nazva = nazvaKutnyka;
/** «опуклого шестикутника». */
const nazvaR = (n: number) => `опуклого ${nazva(n)}а`;
const trykutnykiv = (n: number) => skilky(n, 'трикутник', 'трикутники', 'трикутників');
const PODIL = 'Діагоналі з однієї вершини ділять многокутник на трикутники: їх на 2 менше, ніж сторін.';

/** Кути опуклого n-кутника, кратні `krok`, з яких виходить не надто витягнута фігура, а всі підписи вміщаються. */
function kutyN(r: Vypadok, n: number, krok: number, mal: (k: number[]) => Omit<MnohokutnykOpts, 't'>) {
  const [vid, do_] = [Math.ceil(72 / krok), Math.floor(156 / krok)];
  for (;;) {
    const k = Array.from({ length: n }, () => krok * r.chyslo(vid, do_));
    const i = r.chyslo(0, n - 1);
    k[i] = sumaKutiv(n) - k.reduce((s, g, j) => (j === i ? s : s + g), 0);
    if (k[i] < 72 || k[i] > 156 || k[i] === 90) continue;
    let t: P[];
    try {
      t = zaKutamy(k);
    } catch {
      continue;
    }
    if (rivnistStorin(t) < 0.4) continue;
    const o = { ...mal(k), t };
    if (mnohokutnykZruchnyi(o)) return { k, i, svg: mnohokutnyk(o) };
  }
}

// ——— Рівень 1 ———

function suma(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(5, 20);
  return {
    pytannia: `Знайди суму кутів ${nazvaR(n)}.`,
    vidpovid: sumaKutiv(n),
    odynytsi: '°',
    pidkazka: `${PODIL} У кожному трикутнику кути разом дають 180°.`,
    rozviazok: `Трикутників: ${n} − 2 = ${n - 2}. Сума кутів: 180° · ${n - 2} = ${sumaKutiv(n)}°.`,
  };
}

function zVershyny(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(6, 20);
  if (r.shans())
    return {
      pytannia: `З однієї вершини ${nazvaR(n)} провели всі діагоналі. На скільки трикутників вони його поділили?`,
      vidpovid: n - 2,
      pidkazka: "Намалюй п'ятикутник і проведи з однієї вершини всі діагоналі. На скільки менше трикутників, ніж сторін?",
      rozviazok: `Кожна сторона, крім двох, що сходяться в цій вершині, дає свій трикутник: ${n} − 2 = ${n - 2}.`,
    };
  return {
    pytannia: `Скільки діагоналей можна провести з однієї вершини ${nazvaR(n)}?`,
    vidpovid: n - 3,
    pidkazka: 'З яких трьох вершин діагональ не вийде? З неї самої і з двох сусідніх.',
    rozviazok: `Діагональ не проведеш до самої вершини і до двох сусідніх: ${n} − 3 = ${n - 3}.`,
  };
}

function nevidomyiKut(r: Vypadok): TrenZavdannia {
  const n = r.vybir([5, 5, 6]);
  const l = bukvy(r, n);
  const y = r.chyslo(0, n - 1);
  const { k, svg } = kutyN(r, n, 5, (q) => ({ bukvy: l, kuty: q.map((g, j) => (j === y ? '?' : `${g}°`)) }));
  const vidomi = k.filter((_, j) => j !== y);
  const s = sumaKutiv(n) - k[y];
  return {
    pytannia: `Знайди кут ${l[y]} ${nazva(n)}а.`,
    malunok: svg,
    vidpovid: k[y],
    odynytsi: '°',
    pidkazka: `Спершу знайди суму всіх кутів ${nazva(n)}а: 180° · (${n} − 2).`,
    rozviazok: `Сума всіх кутів: 180° · ${n - 2} = ${sumaKutiv(n)}°. Відомі кути разом: ${vidomi.map((g) => `${g}°`).join(' + ')} = ${s}°. Кут ${l[y]}: ${sumaKutiv(n)}° − ${s}° = ${k[y]}°.`,
  };
}

function diahonalChyStorona(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(5, 7);
  const l = bukvy(r, n);
  const i = r.chyslo(0, n - 1);
  const j = (i + r.chyslo(2, n - 2)) % n;
  const zapys = (a: number, b: number) => (r.shans() ? l[a] + l[b] : l[b] + l[a]);
  const storony = r.rizni(2, 0, n - 1).map((a) => zapys(a, (a + 1) % n));
  const d = zapys(i, j);
  return {
    pytannia: `Який із відрізків — діагональ ${nazva(n)}а ${l.join('')}?`,
    vidpovid: d,
    varianty: r.peremishaty([d, ...storony]),
    pidkazka: 'Вершини названо по колу. Діагональ сполучає дві вершини, які не стоять поруч.',
    rozviazok: `Букви в назві ${l.join('')} ідуть по колу. ${storony.join(' і ')} сполучають сусідні вершини — це сторони. ${d} сполучає несусідні вершини — це діагональ.`,
  };
}

function opuklyiChyNi(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(4, 6);
  const l = bukvy(r, n);
  const tak = r.shans();
  for (;;) {
    const k = Array.from({ length: n }, () => r.chyslo(70, 155));
    k[0] = sumaKutiv(n) - k.slice(1).reduce((a, b) => a + b, 0);
    if (k[0] < 65 || k[0] > 155) continue;
    let t: P[];
    try {
      t = pereminyty(zaKutamy(k), r.chyslo(-30, 30));
    } catch {
      continue;
    }
    if (rivnistStorin(t) < 0.45) continue;
    // Неопуклий: одну вершину «вдавлюємо» всередину, за відрізок між сусідніми.
    const i = r.chyslo(0, n - 1);
    if (!tak) {
      const c = tsentr(t);
      const z = r.vybir([0.05, 0.15]);
      t = t.map((p, j) => (j === i ? [c[0] + (p[0] - c[0]) * z, c[1] + (p[1] - c[1]) * z] : p));
      const kut = vnutrishniiKut(t, i);
      if (kut < 205 || kut > 285) continue;
    }
    const o: MnohokutnykOpts = { t, bukvy: l, taiemno: true, shyryna: 190, vysota: 150 };
    if (!mnohokutnykZruchnyi(o)) continue;
    return {
      pytannia: `Чи опуклий многокутник ${l.join('')}?`,
      malunok: mnohokutnyk(o),
      vidpovid: tak ? 'так' : 'ні',
      varianty: TN,
      pidkazka: 'Подумки продовж кожну сторону в обидва боки. Чи лишається весь многокутник з одного боку від неї?',
      rozviazok: tak
        ? 'Від прямої, що проходить через будь-яку сторону, многокутник лежить з одного боку, усі кути менші за 180° — так.'
        : `При вершині ${l[i]} многокутник «вгинається»: кут там більший за 180°, а продовження сторони розрізає фігуру — ні.`,
    };
  }
}

function zovnishniiKut(r: Vypadok): TrenZavdannia {
  const g = r.krim(48, 165, [90]);
  const l = bukvy(r, 6);
  const n = r.vybir([5, 6]);
  const i = r.chyslo(0, n - 1);
  const vnutrishnii = r.shans();
  const [dano, vidp] = vnutrishnii ? [180 - g, g] : [g, 180 - g];
  return {
    pytannia: vnutrishnii
      ? `Зовнішній кут ${nazvaR(n)} ${l.slice(0, n).join('')} при вершині ${l[i]} дорівнює ${dano}°. Знайди кут ${nazva(n)}а при цій вершині.`
      : `Кут ${nazvaR(n)} ${l.slice(0, n).join('')} при вершині ${l[i]} дорівнює ${dano}°. Знайди зовнішній кут при цій вершині.`,
    vidpovid: vidp,
    odynytsi: '°',
    pidkazka: 'Зовнішній кут — суміжний з кутом многокутника. Скільки градусів дають суміжні кути разом?',
    rozviazok: `Суміжні кути разом дають 180°: 180° − ${dano}° = ${vidp}°.`,
  };
}

// ——— Рівень 2 ———

function storinZaSumoiu(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(6, 22);
  const s = sumaKutiv(n);
  return {
    pytannia: `Сума кутів опуклого многокутника дорівнює ${s}°. Скільки в нього сторін?`,
    vidpovid: n,
    pidkazka: `Знайди, скільки в цій сумі разів по 180°. Це ще не сторони, а трикутники.`,
    rozviazok: `Трикутників: ${s} : 180 = ${n - 2}. Сторін на 2 більше: ${n - 2} + 2 = ${n}. Перевірка: 180° · (${n} − 2) = ${s}° ✓`,
  };
}

function chyBuvaie(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(4, 16);
  const tak = r.shans(0.45);
  const s = 180 * m + (tak ? 0 : r.vybir([-90, -80, -60, 20, 40, 60, 80, 90]));
  const tsile = Math.floor(s / 180);
  return {
    pytannia: `Чи може сума кутів опуклого многокутника дорівнювати ${s}°?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Сума кутів складається із сум кутів трикутників. Чи ділиться це число на 180 без остачі?',
    rozviazok: tak
      ? `${s} : 180 = ${m} — рівно ${trykutnykiv(m)}, тож це ${nazva(m + 2)} — так.`
      : `180 · ${tsile} = ${180 * tsile}, а 180 · ${tsile + 1} = ${180 * (tsile + 1)}. Число ${s} на 180 не ділиться — ні.`,
  };
}

/** Ті самі діагоналі в житті: пари, що не стоять поруч у колі. */
const KOLO: ((n: number) => string)[] = [
  (n) => `За круглим столом сидять ${n} гостей. Кожні двоє, що не сидять поруч, потиснули одне одному руки. Скільки було рукостискань?`,
  (n) => `На кільцевій дорозі ${n} сіл, сусідні сполучає сама дорога. Між кожними двома несусідніми селами проклали пряму стежку. Скільки стежок?`,
];

function usiDiahonali(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(6, 15);
  const d = (n * (n - 3)) / 2;
  const zhyttia = r.shans(0.4);
  return {
    pytannia: zhyttia ? r.vybir(KOLO)(n) : `Скільки всього діагоналей має опуклий ${nazva(n)}?`,
    vidpovid: d,
    pidkazka: zhyttia
      ? `Уяви ${n}-кутник: люди чи села — його вершини. Пари несусідніх вершин сполучають діагоналі.`
      : 'Спершу порахуй діагоналі з однієї вершини. Потім подумай, скільки разів так порахуєш кожну діагональ.',
    rozviazok: `${zhyttia ? `Це діагоналі ${n}-кутника. ` : ''}З кожної вершини виходить ${n} − 3 = ${n - 3} ${mnozh(n - 3, 'діагональ', 'діагоналі', 'діагоналей')}, з усіх разом — ${n} · ${n - 3} = ${n * (n - 3)}. Але кожна має два кінці, тож пораховано її двічі: ${n * (n - 3)} : 2 = ${d}.`,
  };
}

function zovnishniNevidomyi(r: Vypadok): TrenZavdannia {
  const n = r.vybir([5, 5, 6]);
  const l = bukvy(r, n);
  const y = r.chyslo(0, n - 1);
  const { k, svg } = kutyN(r, n, 1, (q) => ({ bukvy: l, zovnishni: q.map((g, j) => (j === y ? '?' : `${180 - g}°`)) }));
  const e = k.map((g) => 180 - g);
  const s = 360 - e[y];
  return {
    pytannia: `Знайди зовнішній кут ${nazva(n)}а при вершині ${l[y]}.`,
    malunok: svg,
    vidpovid: e[y],
    odynytsi: '°',
    pidkazka: 'Зовнішні кути, взяті по одному при кожній вершині, разом дають повний оберт.',
    rozviazok: `Зовнішні кути разом дають 360°, скільки б сторін не було. Відомі: ${e.filter((_, j) => j !== y).map((g) => `${g}°`).join(' + ')} = ${s}°. Шуканий: 360° − ${s}° = ${e[y]}°.`,
  };
}

function sumaZovnishnikh(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(6, 18);
  const s = sumaKutiv(n);
  if (r.shans(0.25))
    return {
      pytannia: `Чому дорівнює сума зовнішніх кутів ${nazvaR(n)}, взятих по одному при кожній вершині?`,
      vidpovid: 360,
      odynytsi: '°',
      pidkazka: 'Обійди многокутник уздовж сторін: на кожній вершині повертаєш на зовнішній кут. На скільки повернешся за весь обхід?',
      rozviazok: 'За повний обхід робиш рівно один оберт, тож сума зовнішніх кутів — 360° для будь-якої кількості сторін.',
    };
  return {
    pytannia: `На скільки градусів сума кутів ${nazvaR(n)} більша за суму його зовнішніх кутів, взятих по одному при кожній вершині?`,
    vidpovid: s - 360,
    odynytsi: '°',
    pidkazka: 'Сума зовнішніх кутів не залежить від кількості сторін. А сума внутрішніх — залежить.',
    rozviazok: `Сума кутів: 180° · ${n - 2} = ${s}°. Сума зовнішніх кутів завжди 360°. Різниця: ${s}° − 360° = ${s - 360}°.`,
  };
}

/** [сторін, прямих кутів, кожен з решти кутів, кути по колу для малюнка]. */
const Z_PRIAMYMY: [number, number, number, number[]?][] = [
  [5, 2, 120, [90, 120, 120, 120, 90]],
  [5, 3, 135, [90, 90, 135, 135, 90]],
  [6, 1, 126],
  [6, 2, 135, [90, 135, 135, 135, 135, 90]],
  [6, 3, 150, [90, 90, 150, 150, 150, 90]],
  [7, 1, 135],
  [7, 2, 144],
  [8, 2, 150],
  [8, 3, 162],
  [9, 3, 165],
  [10, 1, 150],
];
const PRIAMYKH = ['', 'Один кут', 'Два кути', 'Три кути'];
function dekilkaPriamykh(r: Vypadok): TrenZavdannia {
  const [n, p, x, kuty] = r.vybir(Z_PRIAMYMY);
  const [s, reshta] = [sumaKutiv(n), n - p];
  return {
    pytannia: `${PRIAMYKH[p]} ${nazvaR(n)} ${p === 1 ? 'прямий' : 'прямі'}, а решта рівні між собою. Знайди один з рівних кутів.`,
    malunok: kuty && mnohokutnyk({ t: zaKutamy(kuty), bukvy: false, priami: kuty.flatMap((g, i) => (g === 90 ? [i] : [])), kuty: kuty.map((g) => (g === 90 ? undefined : '?')), shyryna: 190, vysota: 150 }),
    vidpovid: x,
    odynytsi: '°',
    pidkazka: `Знайди суму всіх кутів ${nazva(n)}а, відніми прямі кути. Скільки кутів лишилося?`,
    rozviazok: `Сума всіх кутів: 180° · ${n - 2} = ${s}°. Без прямих: ${s}° − ${p === 1 ? '90°' : `${p} · 90°`} = ${s - 90 * p}°. Лишилося ${n} − ${p} = ${skilky(reshta, 'рівний кут', 'рівні кути', 'рівних кутів')}: ${s - 90 * p}° : ${reshta} = ${x}°.`,
  };
}

// ——— Рівень 3 ———

function vidnoshennia(r: Vypadok): TrenZavdannia {
  const n = r.vybir([5, 6]);
  const s = sumaKutiv(n);
  for (;;) {
    const ch = Array.from({ length: n }, () => r.chyslo(2, 8)).sort((a, b) => a - b);
    const usi = ch.reduce((a, b) => a + b, 0);
    const x = s / usi;
    if (!Number.isInteger(x) || ch[n - 1] * x >= 175 || ch[0] * x < 40 || ch[n - 1] - ch[0] < 2) continue;
    const naibilshyi = r.shans(0.6);
    const vidp = (naibilshyi ? ch[n - 1] : ch[0]) * x;
    return {
      pytannia: `Кути ${nazvaR(n)} відносяться як ${ch.join(' : ')}. Знайди ${naibilshyi ? 'найбільший' : 'найменший'} кут.`,
      vidpovid: vidp,
      odynytsi: '°',
      pidkazka: `Познач одну частину через x. Скільки частин у всій сумі кутів ${nazva(n)}а?`,
      rozviazok: `Усього частин: ${ch.join(' + ')} = ${usi}. Сума кутів: 180° · ${n - 2} = ${s}°. Одна частина: ${s}° : ${usi} = ${x}°. Шуканий кут: ${naibilshyi ? ch[n - 1] : ch[0]} · ${x}° = ${vidp}°.`,
    };
  }
}

function odnakoviKuty(r: Vypadok): TrenZavdannia {
  const n = r.vybir([5, 6, 8, 9, 10, 12, 15, 18, 20, 24]);
  const [e, k] = [360 / n, sumaKutiv(n) / n];
  return {
    pytannia: `Кожен кут опуклого многокутника дорівнює ${k}°. Скільки в нього сторін?`,
    vidpovid: n,
    pidkazka: 'Знайди зовнішній кут. Усі зовнішні кути теж рівні, а разом дають 360°.',
    rozviazok: `Зовнішній кут: 180° − ${k}° = ${e}°. Усі разом — 360°: 360 : ${e} = ${n}. Перевірка: ${k}° · ${n} = ${k * n}°, 180° · (${n} − 2) = ${sumaKutiv(n)}° ✓`,
  };
}

function chyBuvaieKut(r: Vypadok): TrenZavdannia {
  const tak = r.shans(0.45);
  const e = tak ? r.vybir([72, 60, 45, 40, 36, 30, 24, 20, 18, 15, 12, 10]) : r.vybir([80, 70, 65, 50, 48, 35, 32, 28, 25, 22, 14, 16]);
  const n = Math.floor(360 / e);
  return {
    pytannia: `Чи може кожен кут опуклого многокутника дорівнювати ${180 - e}°?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Знайди зовнішній кут. Чи можна скласти з таких кутів рівно 360°?',
    rozviazok: `Зовнішній кут: 180° − ${180 - e}° = ${e}°. ${tak ? `360 : ${e} = ${n} — ціле число, це ${nazva(n)} — так.` : `${e}° · ${n} = ${e * n}°, а ${e}° · ${n + 1} = ${e * (n + 1)}°: рівно 360° не вийде — ні.`}`,
  };
}

function storinZaDiahonaliamy(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(6, 16);
  const d = (n * (n - 3)) / 2;
  return {
    pytannia: `Опуклий многокутник має ${skilky(d, 'діагональ', 'діагоналі', 'діагоналей')}. Скільки в нього сторін?`,
    vidpovid: n,
    pidkazka: 'Діагоналей n(n − 3) : 2. Шукай два множники, що відрізняються на 3.',
    rozviazok: `n(n − 3) = 2 · ${d} = ${2 * d}. Множники відрізняються на 3: ${n} · ${n - 3} = ${2 * d}, тож сторін ${n}. (Другий корінь рівняння від'ємний.)`,
  };
}

function uKilkaRaziv(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 9);
  const n = 2 * k + 2;
  return {
    pytannia: `Сума кутів опуклого многокутника в ${k} ${raziv(k)} більша за суму його зовнішніх кутів, взятих по одному при кожній вершині. Скільки в нього сторін?`,
    vidpovid: n,
    pidkazka: 'Суму зовнішніх кутів ти знаєш і без кількості сторін. Знайди суму кутів, а далі — трикутники.',
    rozviazok: `Сума зовнішніх кутів — 360°. Сума кутів: 360° · ${k} = ${360 * k}°. Трикутників: ${360 * k} : 180 = ${2 * k}, сторін: ${2 * k} + 2 = ${n}.`,
  };
}

/** Один кут a, решта по b: n · (180 − b) = 360 + a − b. */
const ODYN_INSHYI: [number, number, number][] = [
  [120, 150, 11], [90, 150, 10], [60, 150, 9], [100, 140, 8], [60, 140, 7], [90, 135, 7], [45, 135, 6], [100, 160, 15],
  [120, 160, 16], [80, 160, 14], [60, 160, 13], [72, 144, 8], [108, 144, 9], [60, 120, 5], [90, 165, 19], [150, 165, 23],
];
function odynInshyi(r: Vypadok): TrenZavdannia {
  const [a, b, n] = r.vybir(ODYN_INSHYI);
  const reshta = 360 - (180 - a);
  return {
    pytannia: `Один кут опуклого многокутника дорівнює ${a}°, а кожен з решти — ${b}°. Скільки сторін має многокутник?`,
    vidpovid: n,
    pidkazka: 'Перейди до зовнішніх кутів: один такий, решта рівні, а разом 360°.',
    rozviazok: `Зовнішні кути: 180° − ${a}° = ${180 - a}° і по 180° − ${b}° = ${180 - b}°. На рівні припадає 360° − ${180 - a}° = ${reshta}°, їх ${reshta} : ${180 - b} = ${n - 1}. Разом з першим: ${n - 1} + 1 = ${n}. Перевірка: ${a}° + ${b}° · ${n - 1} = ${a + b * (n - 1)}°, 180° · ${n - 2} = ${sumaKutiv(n)}° ✓`,
  };
}

function kozhenNastupnyi(r: Vypadok): TrenZavdannia {
  const n = r.vybir([5, 6]);
  const d = n === 5 ? r.chyslo(2, 16) : 2 * r.chyslo(1, 6);
  const dodano = (d * n * (n - 1)) / 2;
  const s = sumaKutiv(n);
  const x = (s - dodano) / n;
  const naibilshyi = r.shans();
  return {
    pytannia: `Кути ${nazvaR(n)} записали за зростанням: кожен наступний на ${d}° більший за попередній. Знайди ${naibilshyi ? 'найбільший' : 'найменший'} кут.`,
    vidpovid: naibilshyi ? x + (n - 1) * d : x,
    odynytsi: '°',
    pidkazka: `Познач найменший кут через x. Тоді наступні — x + ${d}°, x + ${2 * d}° і так далі, а разом вони дають 180° · ${n - 2}.`,
    rozviazok: `${n}x + ${Array.from({ length: n - 1 }, (_, i) => `${(i + 1) * d}°`).join(' + ')} = ${s}°, тобто ${n}x + ${dodano}° = ${s}°. Звідси ${n}x = ${s - dodano}°, x = ${x}° — найменший кут.${naibilshyi ? ` Найбільший: ${x}° + ${(n - 1) * d}° = ${x + (n - 1) * d}°.` : ''}`,
  };
}

function hostri(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 5);
  const n = r.chyslo(Math.max(5, k + 1), 12);
  const tak = k <= 3;
  const skilkyKutiv = ['', '', 'два гострі кути', 'три гострі кути', 'чотири гострі кути', "п'ять гострих кутів"][k];
  return {
    pytannia: `Чи може опуклий ${nazva(n)} мати ${skilkyKutiv}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: TN,
    pidkazka: 'Зовнішній кут при гострому куті — тупий. Скільки тупих кутів може бути в сумі 360°?',
    rozviazok: tak
      ? `При гострому куті зовнішній кут більший за 90°. Таких може бути не більше трьох, бо разом зовнішні кути дають 360°. ${k === 2 ? 'Два' : 'Три'} — можна: так.`
      : `При гострому куті зовнішній кут більший за 90°. ${k === 4 ? 'Чотири' : "П'ять"} таких дали б понад 360°, а сума зовнішніх кутів рівно 360° — ні.`,
  };
}

function bilsheStorin(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(4, 12);
  const m = r.chyslo(2, 9);
  const s = sumaKutiv(n);
  if (r.shans())
    return {
      pytannia: `Кількість сторін опуклого многокутника збільшили на ${m}. На скільки градусів збільшилася сума його кутів?`,
      vidpovid: 180 * m,
      odynytsi: '°',
      pidkazka: 'Одна нова сторона — один новий трикутник.',
      rozviazok: `Кожна нова сторона додає ще один трикутник, тобто 180°. Разом: 180° · ${m} = ${180 * m}°.`,
    };
  return {
    pytannia: `Сума кутів одного опуклого многокутника на ${180 * m}° більша, ніж другого. У другого ${skilky(n, 'сторона', 'сторони', 'сторін')}. Скільки сторін у першого?`,
    vidpovid: n + m,
    pidkazka: 'Скільки трикутників додають ці градуси? Одна сторона — один трикутник.',
    rozviazok: `${180 * m} : 180 = ${m} — на стільки більше трикутників, а отже, і сторін: ${n} + ${m} = ${n + m}. Перевірка: ${s}° + ${180 * m}° = ${s + 180 * m}°, 180° · (${n + m} − 2) = ${sumaKutiv(n + m)}° ✓`,
  };
}

/** П'ятикутник, описаний навколо кола: відрізки дотичних з однієї вершини рівні. */
function opysanyi(r: Vypadok): TrenZavdannia {
  const V = [...'ABCDE'];
  const D = [...'KLMNP']; // точки дотику на AB, BC, CD, DE, EA
  for (;;) {
    const t = Array.from({ length: 5 }, () => r.chyslo(2, 7));
    // Коло вписується, якщо кожен півкут не надто гострий: t близькі одне до одного.
    if (Math.max(...t) - Math.min(...t) > 3 || new Set(t).size < 3) continue;
    const s = t.reduce((a, b) => a + b, 0);
    const malunok = kolo({
      tsentr: '',
      tochkaTsentru: false,
      kolirKola: 3,
      opysanyi: { vershyny: [...V].reverse(), dotyku: ['P', 'N', 'M', 'L', 'K'], kuty: kutyDotyku([...t].reverse()) },
      vidrizky: t.flatMap((x, i) => [
        { a: V[i], b: D[i], k: 1, rysky: i % 3 + 1, pidpys: `${x}` },
        { a: V[i], b: D[(i + 4) % 5], k: 1, rysky: i % 3 + 1 },
      ]),
      H: 250,
    });
    const umova = `П'ятикутник ABCDE описано навколо кола, K, L, M, N, P — точки дотику. AK = ${t[0]} см, BL = ${t[1]} см, CM = ${t[2]} см, DN = ${t[3]} см, EP = ${t[4]} см.`;
    if (r.shans(0.35)) {
      const i = r.chyslo(0, 4);
      const j = (i + 1) % 5;
      return {
        pytannia: `${umova} Знайди сторону ${V[i]}${V[j]}.`,
        malunok,
        vidpovid: t[i] + t[j],
        odynytsi: 'см',
        pidkazka: `Точка дотику ${D[i]} ділить сторону на два відрізки. Відрізки дотичних з однієї вершини рівні.`,
        rozviazok: `${V[j]}${D[i]} = ${V[j]}${D[j]} = ${t[j]} см — відрізки дотичних з вершини ${V[j]}. ${V[i]}${V[j]} дорівнює ${t[i]} + ${t[j]} = ${t[i] + t[j]} см.`,
      };
    }
    return {
      pytannia: `${umova} Знайди периметр п'ятикутника.`,
      malunok,
      vidpovid: 2 * s,
      odynytsi: 'см',
      pidkazka: 'З кожної вершини до кола виходять два рівні відрізки дотичних.',
      rozviazok: `Різні відрізки разом: ${t.join(' + ')} = ${s} см. Кожен входить у периметр двічі: 2 · ${s} = ${2 * s} см.`,
    };
  }
}

export default {
  rivni: ['сума кутів і невідомий кут', 'кількість сторін, діагоналі, зовнішні кути', 'рівняння і складніші задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([suma, suma, zVershyny, nevidomyiKut, nevidomyiKut, diahonalChyStorona, opuklyiChyNi, zovnishniiKut])(r);
    if (riven === 2) return r.vybir([storinZaSumoiu, storinZaSumoiu, chyBuvaie, usiDiahonali, zovnishniNevidomyi, zovnishniNevidomyi, sumaZovnishnikh, dekilkaPriamykh])(r);
    return r.vybir([vidnoshennia, odnakoviKuty, chyBuvaieKut, storinZaDiahonaliamy, uKilkaRaziv, odynInshyi, kozhenNastupnyi, hostri, bilsheStorin, opysanyi])(r);
  },
} satisfies Henerator;
