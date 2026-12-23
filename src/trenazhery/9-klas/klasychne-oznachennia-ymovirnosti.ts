// Класичне означення ймовірності (Істер, алгебра 9, § 24): p(A) = m/n для рівноможливих наслідків; подія «не A» і «A або B»,
// брак у партії, два гральні кубики (таблиця 36 наслідків), картки з числами, три монети, невідома кількість кульок,
// PIN-код і числа з цифр (n і m — за правилом добутку), двоє чергових, відривний календар.
import { ch, rivnyiDrib, skilky, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

/** Відповідь-ймовірність: нескоротний дріб, але приймаємо будь-який рівний запис (і десятковий). */
function vidpovidP(m: number, n: number) {
  const vidpovid = vidpovidDrib(m, n).slice(0, 1);
  const perevirka = rivnyiDrib(m, n);
  return { vidpovid, pokaz: `$${tvidpovidDrib(m, n, false)}$`, perevirka, zr: zrazok(ZRAZKY.drib, vidpovid, perevirka) };
}

/** «P = 6/36 = 1/6» або «P = 5/36». */
function pRivne(m: number, n: number) {
  const [d] = vidpovidDrib(m, n);
  return `p = ${m}/${n}${d !== `${m}/${n}` ? ` = ${d}` : ''}`;
}

function zadacha(pytannia: string, m: number, n: number, pidkazka: string, rozviazok: string): TrenZavdannia {
  const { zr, ...v } = vidpovidP(m, n);
  return { pytannia: `${pytannia} Запиши дробом через риску, наприклад ${zr}.`, ...v, pidkazka, rozviazok };
}

// ——— Рівень 1 ———

const NABORY = [
  { de: 'У кошику', shcho: 'яблука', kolory: [['червоних', 'червоне'], ['зелених', 'зелене'], ['жовтих', 'жовте']], odne: 'одне яблуко', tse: 'воно' },
  { de: 'У коробці', shcho: 'олівці', kolory: [['червоних', 'червоний'], ['зелених', 'зелений'], ['синіх', 'синій']], odne: 'один олівець', tse: 'він' },
  { de: 'У мішечку', shcho: 'кульки', kolory: [['білих', 'біла'], ['чорних', 'чорна'], ['синіх', 'синя']], odne: 'одну кульку', tse: 'вона' },
];

function koliory(r: Vypadok): TrenZavdannia {
  const nb = r.vybir(NABORY);
  const k = [r.chyslo(1, 9), r.chyslo(1, 9), r.chyslo(1, 9)];
  const n = k[0] + k[1] + k[2];
  const [i, j] = r.rizni(2, 0, 2);
  const vyd = r.vybir(['odyn', 'abo', 'ne'] as const);
  const umova = `${nb.de} ${nb.shcho}: ${nb.kolory[0][0]} — ${k[0]}, ${nb.kolory[1][0]} — ${k[1]}, ${nb.kolory[2][0]} — ${k[2]}. Навмання беруть ${nb.odne}.`;
  if (vyd === 'odyn')
    return zadacha(`${umova} Яка ймовірність, що ${nb.tse} ${nb.kolory[i][1]}?`, k[i], n, `Усіх наслідків n = ${k.join(' + ')}.`, `n = ${k.join(' + ')} = ${n}, m = ${k[i]}; ${pRivne(k[i], n)}.`);
  if (vyd === 'abo')
    return zadacha(
      `${umova} Яка ймовірність, що ${nb.tse} ${nb.kolory[i][1]} або ${nb.kolory[j][1]}?`,
      k[i] + k[j],
      n,
      `Сприятливі — і ${nb.kolory[i][0]}, і ${nb.kolory[j][0]}: додай їх.`,
      `n = ${n}, m = ${k[i]} + ${k[j]} = ${k[i] + k[j]}; ${pRivne(k[i] + k[j], n)}.`,
    );
  return zadacha(
    `${umova} Яка ймовірність, що ${nb.tse} не ${nb.kolory[i][1]}?`,
    n - k[i],
    n,
    `Сприятливі всі, крім ${nb.kolory[i][0]}: m = ${n} − ${k[i]}.`,
    `n = ${n}, m = ${n} − ${k[i]} = ${n - k[i]}; ${pRivne(n - k[i], n)}. Перевірка: ${k[i]}/${n} + ${n - k[i]}/${n} = 1 ✓`,
  );
}

const PARTII: [string, string, boolean][] = [
  ['деталей', 'деталь', true],
  ['смартфонів', 'смартфон', false],
  ['лампочок', 'лампочка', true],
  ['ручок', 'ручка', true],
];

function partiia(r: Vypadok): TrenZavdannia {
  const [shcho, odna, zhin] = r.vybir(PARTII);
  const n = r.vybir([50, 100, 200, 250, 400, 500, 1000]);
  const d = r.chyslo(1, Math.min(12, n / 10));
  const yakisna = r.shans(0.4);
  const m = yakisna ? n - d : d;
  return zadacha(
    `У партії з ${ch(n)} ${shcho} бракованих — ${d}. Яка ймовірність, що навмання ${zhin ? 'вибрана' : 'вибраний'} ${odna} ${yakisna ? 'якісн' : 'бракован'}${zhin ? 'а' : 'ий'}?`,
    m,
    n,
    yakisna ? `Якісних ${shcho}: ${n} − ${d}.` : `Сприятливих наслідків стільки, скільки бракованих ${shcho}.`,
    `n = ${n}, m = ${yakisna ? `${n} − ${d} = ${m}` : m}; ${pRivne(m, n)}.`,
  );
}

function klas(r: Vypadok): TrenZavdannia {
  if (r.shans(0.5)) {
    const [kh, d] = [r.chyslo(8, 18), r.chyslo(8, 18)];
    const khlopets = r.shans();
    const m = khlopets ? kh : d;
    return zadacha(
      `У класі ${kh} хлопців і ${d} дівчат. Навмання вибирають одного учня. Яка ймовірність, що це ${khlopets ? 'хлопець' : 'дівчина'}?`,
      m,
      kh + d,
      `Усіх учнів ${kh} + ${d}.`,
      `n = ${kh} + ${d} = ${kh + d}, m = ${m}; ${pRivne(m, kh + d)}.`,
    );
  }
  const n = r.chyslo(20, 40);
  const k = r.chyslo(1, 6);
  const vyvchenyi = r.shans();
  const m = vyvchenyi ? n - k : k;
  return zadacha(
    `Із ${n} екзаменаційних білетів учениця не вивчила ${k === 1 ? 'один' : k}. Яка ймовірність, що вона витягне ${vyvchenyi ? 'вивчений' : 'невивчений'} білет?`,
    m,
    n,
    vyvchenyi ? `Вивчених білетів ${n} − ${k}.` : `Сприятливих наслідків стільки, скільки невивчених білетів.`,
    `n = ${n}, m = ${vyvchenyi ? `${n} − ${k} = ${m}` : m}; ${pRivne(m, n)}.`,
  );
}

// ——— Рівень 2 ———

type Umova = [string, (a: number, b: number) => boolean];

function umovyKubykiv(r: Vypadok): Umova {
  const s = r.chyslo(2, 12);
  const t = r.chyslo(3, 9);
  const d = r.vybir([4, 6, 8, 12, 18, 24]);
  return r.vybir<Umova>([
    [`сума очок дорівнюватиме ${s}`, (a, b) => a + b === s],
    [`сума очок дорівнюватиме ${s}`, (a, b) => a + b === s],
    [`сума очок буде меншою за ${t}`, (a, b) => a + b < t],
    [`сума очок буде не меншою за ${t + 2}`, (a, b) => a + b >= t + 2],
    ['випаде однакова кількість очок', (a, b) => a === b],
    ['випаде різна кількість очок', (a, b) => a !== b],
    ['сума очок буде парним числом', (a, b) => (a + b) % 2 === 0],
    [`добуток очок дорівнюватиме ${d}`, (a, b) => a * b === d],
    [`добуток очок буде меншим за ${t}`, (a, b) => a * b < t],
  ]);
}

function dvaKubyky(r: Vypadok): TrenZavdannia {
  const [opys, umova] = umovyKubykiv(r);
  const pary: string[] = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (umova(a, b)) pary.push(`(${a}; ${b})`);
  const m = pary.length;
  return zadacha(
    `Одночасно підкидають два гральні кубики. Яка ймовірність, що ${opys}?`,
    m,
    36,
    'Усіх наслідків 6 · 6 = 36 (склади таблицю 6 на 6). Порахуй клітинки, що підходять.',
    m <= 10 ? `n = 36. Підходять: ${pary.join(', ')} — m = ${m}; ${pRivne(m, 36)}.` : `n = 36; у таблиці 6 на 6 таких клітинок m = ${m}; ${pRivne(m, 36)}.`,
  );
}

const proste = (x: number) => x > 1 && Array.from({ length: x - 2 }, (_, i) => i + 2).every((d) => x % d !== 0);

function kartky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const N = r.chyslo(12, 40);
    const k = r.chyslo(3, 9);
    const [opys, umova] = r.vybir<Umova>([
      [`дільником числа ${N}`, (x) => N % x === 0],
      ['простим числом', (x) => proste(x)],
      [`кратним ${k}`, (x) => x % k === 0],
      ['двоцифровим', (x) => x >= 10],
      [`дільником числа ${N} або простим числом`, (x) => N % x === 0 || proste(x)],
    ]);
    const pidkhodiat = Array.from({ length: N }, (_, i) => i + 1).filter((x) => umova(x, 0));
    const m = pidkhodiat.length;
    if (m === 0 || m === N) continue;
    return zadacha(
      `З натуральних чисел від 1 до ${N} навмання вибирають одне. Яка ймовірність, що воно буде ${opys}?`,
      m,
      N,
      'Випиши числа, що підходять, і порахуй їх.',
      `n = ${N}. Підходять: ${pidkhodiat.length <= 20 && opys !== 'двоцифровим' ? pidkhodiat.join(', ') : `${pidkhodiat.slice(0, 3).join(', ')}, …, ${pidkhodiat.at(-1)}`} — m = ${m}; ${pRivne(m, N)}.`,
    );
  }
}

function monety(r: Vypadok): TrenZavdannia {
  if (r.shans(0.35)) {
    return zadacha(
      'Монету підкидають двічі. Яка ймовірність, що хоча б один раз випаде герб?',
      3,
      4,
      'Випиши всі наслідки: ГГ, ГЧ, ЧГ, ЧЧ (Г — герб, Ч — число).',
      'Наслідків 4: ГГ, ГЧ, ЧГ, ЧЧ. Герб є в трьох — m = 3; p = 3/4. Або: p(жодного герба) = 1/4, тож 1 − 1/4 = 3/4.',
    );
  }
  const [opys, m, yaki] = r.vybir<[string, number, string]>([
    ['випадуть три герби', 1, 'ГГГ'],
    ['випаде рівно один герб', 3, 'ГЧЧ, ЧГЧ, ЧЧГ'],
    ['випадуть рівно два герби', 3, 'ГГЧ, ГЧГ, ЧГГ'],
    ['випаде хоча б один герб', 7, 'усі, крім ЧЧЧ'],
    ['на всіх монетах випаде однаково', 2, 'ГГГ, ЧЧЧ'],
    ['гербів випаде більше, ніж чисел', 4, 'ГГГ, ГГЧ, ГЧГ, ЧГГ'],
  ]);
  return zadacha(
    `Одночасно підкидають три монети. Яка ймовірність, що ${opys}?`,
    m,
    8,
    'Кожна монета — 2 наслідки, тож усіх 2 · 2 · 2 = 8. Випиши їх: ГГГ, ГГЧ, …',
    `n = 2 · 2 · 2 = 8. Підходять: ${yaki} — m = ${m}; ${pRivne(m, 8)}.`,
  );
}

// ——— Рівень 3 ———

/** Невідома кількість кульок за відомою ймовірністю. */
function nevidoma(r: Vypadok): TrenZavdannia {
  if (r.shans(0.5)) {
    // a чорних, b зелених, x білих; p(біла) = 1/q → x = (a + b)/(q − 1).
    const q = r.chyslo(2, 6);
    const x = r.chyslo(3, 15);
    const razom = x * (q - 1);
    if (razom < 4) return nevidoma(r);
    const a = r.chyslo(1, razom - 1);
    const b = razom - a;
    return {
      pytannia: `У коробці чорних кульок — ${a}, зелених — ${b}, а решта — білі. Скільки білих кульок у коробці, якщо ймовірність навмання витягти білу дорівнює 1/${q}?`,
      vidpovid: x,
      pidkazka: `Нехай білих x. Тоді n = ${a + b} + x, m = x, і x/(${a + b} + x) = 1/${q}.`,
      rozviazok: `$\\frac{x}{${a + b} + x} = \\frac{1}{${q}}$, тож ${q}x = ${a + b} + x, ${q === 2 ? '' : `${q - 1}x = ${a + b}, `}x = ${x}. Перевірка: ${x}/${a + b + x} = 1/${q} ✓`,
    };
  }
  for (;;) {
    const [pTekst, pc, pz] = r.vybir<[string, number, number]>([
      ['0,75', 3, 4],
      ['0,8', 4, 5],
      ['0,6', 3, 5],
      ['0,4', 2, 5],
      ['0,25', 1, 4],
      ['0,2', 1, 5],
    ]);
    const kratnist = r.chyslo(2, 6);
    const syni = pc * kratnist;
    const usi = pz * kratnist;
    const chervoni = usi - syni;
    return {
      pytannia: `У коробці ${skilky(syni, 'синій олівець', 'сині олівці', 'синіх олівців')} і кілька червоних. Скільки червоних олівців у коробці, якщо ймовірність навмання витягти синій дорівнює ${pTekst}?`,
      vidpovid: chervoni,
      pidkazka: `Усіх олівців n = ${syni} : ${pTekst}. Червоних — решта.`,
      rozviazok: `${syni}/n = ${pTekst}, тож n = ${syni} : ${pTekst} = ${usi}. Червоних ${usi} − ${syni} = ${chervoni}.`,
    };
  }
}

function pin(r: Vypadok): TrenZavdannia {
  const [opys, n, poiasnennia] = r.vybir<[string, number, string]>([
    ['забув дві останні цифри PIN-коду, але пам\'ятає, що вони різні', 90, 'Дві цифри: 10 · 10 = 100 комбінацій, з них 10 з однаковими цифрами (00, 11, …, 99), тож n = 100 − 10 = 90'],
    ['забув дві останні цифри PIN-коду', 100, 'Кожна з двох цифр — будь-яка з 10: n = 10 · 10 = 100'],
    ['забув три останні цифри PIN-коду, але пам\'ятає, що всі вони різні', 720, 'Цифри не повторюються: n = 10 · 9 · 8 = 720'],
    ['забув останню цифру PIN-коду, але пам\'ятає, що вона непарна', 5, 'Непарних цифр п\'ять: 1, 3, 5, 7, 9 — n = 5'],
    ['забув дві останні цифри PIN-коду, але пам\'ятає, що обидві непарні', 25, 'Кожна з двох цифр — одна з 5 непарних: n = 5 · 5 = 25'],
  ]);
  return zadacha(
    `Власник телефона ${opys}. Яка ймовірність, що він відкриє телефон з першої спроби, якщо введе ці цифри навмання?`,
    1,
    n,
    'Сприятливий наслідок лише один — правильний код. Порахуй за правилом добутку, скільки всього можливих варіантів.',
    `${poiasnennia}; m = 1, p = 1/${n}.`,
  );
}

const CHYSLA = ['одноцифрове', 'двоцифрове', 'трицифрове', 'чотирицифрове'];
const abo = (s: number[]) => (s.length === 1 ? String(s[0]) : `${s.slice(0, -1).join(', ')} або ${s.at(-1)}`);

function chysloZTsyfr(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.chyslo(4, 6);
    const tsyfry = r.rizni(k, 1, 9).sort((a, b) => a - b);
    const dovzh = r.chyslo(2, 3);
    const parni = tsyfry.filter((t) => t % 2 === 0);
    const vyd = r.vybir(['parne', 'bilshe'] as const);
    const n = dovzh === 2 ? k * (k - 1) : k * (k - 1) * (k - 2);
    const reshta = dovzh === 2 ? k - 1 : (k - 1) * (k - 2);
    if (vyd === 'parne') {
      if (parni.length === 0 || parni.length === k) continue;
      const m = parni.length * reshta;
      return zadacha(
        `З цифр ${tsyfry.join(', ')} навмання складають ${CHYSLA[dovzh - 1]} число, цифри в якому не повторюються. Яка ймовірність, що воно парне?`,
        m,
        n,
        'n і m порахуй за правилом добутку. Парне число закінчується парною цифрою.',
        `Усіх чисел n = ${dovzh === 2 ? `${k} · ${k - 1}` : `${k} · ${k - 1} · ${k - 2}`} = ${n}. Остання цифра — ${abo(parni)}, ${parni.length > 1 ? 'для кожної ' : ''}решту цифр розставляємо ${reshta} способами: m = ${parni.length} · ${reshta} = ${m}; ${pRivne(m, n)}.`,
      );
    }
    const mezha = r.vybir(tsyfry.slice(1, -1));
    const bilshi = tsyfry.filter((t) => t >= mezha);
    const porih = mezha * 10 ** (dovzh - 1);
    const m = bilshi.length * reshta;
    return zadacha(
      `З цифр ${tsyfry.join(', ')} навмання складають ${CHYSLA[dovzh - 1]} число, цифри в якому не повторюються. Яка ймовірність, що воно не менше за ${porih}?`,
      m,
      n,
      `Число не менше за ${porih}, якщо його перша цифра не менша за ${mezha}.`,
      `Усіх чисел n = ${dovzh === 2 ? `${k} · ${k - 1}` : `${k} · ${k - 1} · ${k - 2}`} = ${n}. Перша цифра — ${abo(bilshi)}, ${bilshi.length > 1 ? 'для кожної ' : ''}решту цифр розставляємо ${reshta} способами: m = ${bilshi.length} · ${reshta} = ${m}; ${pRivne(m, n)}.`,
    );
  }
}

function cherhovi(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(8, 30);
  const par = (n * (n - 1)) / 2;
  return zadacha(
    `У класі ${n} учнів, серед них Оля і Петро. Навмання вибирають двох чергових. Яка ймовірність, що черговими будуть саме Оля і Петро?`,
    1,
    par,
    `Пар учнів: ${n} · ${n - 1}, але кожну пару пораховано двічі.`,
    `n = ${n} · ${n - 1} : 2 = ${par}, m = 1; p = 1/${par}.`,
  );
}

function kalendar(r: Vypadok): TrenZavdannia {
  const vysokosnyi = r.shans(0.35);
  const dni = vysokosnyi ? 366 : 365;
  const dovzhyny = [31, vysokosnyi ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const [opys, umova] = r.vybir<Umova>([
    ['число 1', (x) => x === 1],
    ['число 31', (x) => x === 31],
    ['число 30', (x) => x === 30],
    ['число 29', (x) => x === 29],
    ['число, кратне 10', (x) => x % 10 === 0],
    ['число, кратне 15', (x) => x % 15 === 0],
  ]);
  const poMisiatsiakh = dovzhyny.map((d) => Array.from({ length: d }, (_, i) => i + 1).filter((x) => umova(x, 0)).length);
  const m = poMisiatsiakh.reduce((a, b) => a + b, 0);
  return zadacha(
    `Маємо відривний календар ${vysokosnyi ? 'високосного' : 'невисокосного'} року. Навмання відривають один листок. Яка ймовірність, що на ньому ${opys}?`,
    m,
    dni,
    `Усіх листків ${dni}. Порахуй, у скількох місяцях є таке число (у лютому ${vysokosnyi ? 29 : 28} днів).`,
    `n = ${dni}; по місяцях m = ${poMisiatsiakh.join(' + ')} = ${m}; ${pRivne(m, dni)}.`,
  );
}

export default {
  rivni: ['кольори, брак, клас і білети', 'два кубики, картки з числами, монети', 'невідома кількість, PIN-код, числа з цифр, календар'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([koliory, koliory, partiia, klas])(r);
    if (riven === 2) return r.vybir([dvaKubyky, dvaKubyky, kartky, monety])(r);
    return r.vybir([nevidoma, pin, chysloZTsyfr, cherhovi, kalendar, dvaKubyky])(r);
  },
} satisfies Henerator;
