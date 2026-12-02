// Комбінаторні задачі (Істер, алгебра 9, § 22): правило суми («або») і правило добутку («і»), числа з цифр
// без повторень і з повтореннями (зокрема з нулем), шикування в ряд, посади (порядок важливий), пари без порядку
// (дороги між містами, рукостискання, ігри), парні числа (правило суми + добутку), коди й слова, шляхи через місто.
import { ch, mnozh, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const dobutok = (chysla: number[]) => chysla.reduce((s, v) => s * v, 1);
const faktorial = (n: number) => dobutok(Array.from({ length: n }, (_, i) => n - i));
/** «4 · 3 · 2 = 24» для формули. */
const lantsiuh = (chysla: number[]) => `${chysla.join(' \\cdot ')} = ${dobutok(chysla)}`;

interface Para {
  shcho: [string, string, string]; // одна, дві, п'ять: «пара кросівок»
  druhe: [string, string, string];
  vybir: string; // «одну пару взуття»
  dobutok: string; // «комплект з однієї … і одного …»
}

const PARY: Para[] = [
  { shcho: ['пара кросівок', 'пари кросівок', 'пар кросівок'], druhe: ['пара кедів', 'пари кедів', 'пар кедів'], vybir: 'одну пару взуття', dobutok: '' },
  { shcho: ['вид пиріжків', 'види пиріжків', 'видів пиріжків'], druhe: ['вид соку', 'види соку', 'видів соку'], vybir: 'щось одне — пиріжок або сік', dobutok: 'сніданок з одного пиріжка й однієї склянки соку' },
  { shcho: ['блузка', 'блузки', 'блузок'], druhe: ['спідниця', 'спідниці', 'спідниць'], vybir: 'одну річ', dobutok: 'костюм з однієї блузки й однієї спідниці' },
  { shcho: ['вид ручок', 'види ручок', 'видів ручок'], druhe: ['вид зошитів', 'види зошитів', 'видів зошитів'], vybir: 'один предмет — ручку або зошит', dobutok: 'комплект з однієї ручки й одного зошита' },
  { shcho: ['детектив', 'детективи', 'детективів'], druhe: ['книжка пригод', 'книжки пригод', 'книжок пригод'], vybir: 'одну книжку', dobutok: 'дві книжки: один детектив і одну книжку пригод' },
  { shcho: ['футболка', 'футболки', 'футболок'], druhe: ['пара шортів', 'пари шортів', 'пар шортів'], vybir: 'одну річ', dobutok: 'комплект з однієї футболки й однієї пари шортів' },
];

// ——— Рівень 1 ———

function pravyloSumy(r: Vypadok, dobutkom: boolean): TrenZavdannia {
  const p = r.vybir(dobutkom ? PARY.slice(1) : PARY);
  const [a, b] = [r.chyslo(2, 9), r.chyslo(2, 9)];
  const ye = `${skilky(a, ...p.shcho)} і ${skilky(b, ...p.druhe)}`;
  if (!dobutkom) {
    return {
      pytannia: `Є ${ye}. Скількома способами можна вибрати ${p.vybir}?`,
      vidpovid: a + b,
      pidkazka: 'Береш щось одне: або з першої групи, або з другої. «Або» — правило суми.',
      rozviazok: `Вибираємо або з ${a}, або з ${b} варіантів, тож за правилом суми $${a} + ${b} = ${a + b}$ способів.`,
    };
  }
  return {
    pytannia: `Є ${ye}. Скільки різних варіантів вибрати ${p.dobutok}?`,
    vidpovid: a * b,
    pidkazka: `Береш і перше, і друге. До кожного з ${a} перших варіантів пасує кожен із ${b} других — правило добутку.`,
    rozviazok: `Перше можна вибрати ${a} способами, а до кожного з них друге — ${b} способами, тож за правилом добутку $${a} \\cdot ${b} = ${a * b}$.`,
  };
}

/** Три вибори поспіль: обід, маршрут, номер. */
function tryVybory(r: Vypadok): TrenZavdannia {
  const [a, b, c] = [r.chyslo(2, 5), r.chyslo(2, 5), r.chyslo(2, 4)];
  const vyd = r.vybir(['obid', 'marshrut'] as const);
  if (vyd === 'obid') {
    return {
      pytannia: `У меню їдальні ${skilky(a, 'перша страва', 'перші страви', 'перших страв')}, ${skilky(b, 'друга страва', 'другі страви', 'других страв')} і ${skilky(c, 'напій', 'напої', 'напоїв')}. Скільки різних обідів з однієї першої страви, однієї другої й одного напою можна скласти?`,
      vidpovid: a * b * c,
      pidkazka: 'Обід — це і перша страва, і друга, і напій: правило добутку поширюється на три вибори.',
      rozviazok: `За правилом добутку $${lantsiuh([a, b, c])}$.`,
    };
  }
  return {
    pytannia: `З міста A до міста B ведуть ${skilky(a, 'дорога', 'дороги', 'доріг')}, з B до C — ${skilky(b, 'дорога', 'дороги', 'доріг')}, а з C до D — ${skilky(c, 'дорога', 'дороги', 'доріг')}. Скількома шляхами можна доїхати з A до D через B і C?`,
    vidpovid: a * b * c,
    pidkazka: 'Шлях — це вибір дороги на кожній ділянці: правило добутку.',
    rozviazok: `$${lantsiuh([a, b, c])}$ шляхів.`,
  };
}

// ——— Рівень 2 ———

/** Числа з даних цифр: без повторень або з повтореннями; цифра 0 не може стояти першою. */
function tsyfry(r: Vypadok): TrenZavdannia {
  const z_nulem = r.shans(0.4);
  const kilkist = r.chyslo(3, 6);
  const tsyfr = z_nulem ? [0, ...r.rizni(kilkist - 1, 1, 9).sort((x, y) => x - y)] : r.rizni(kilkist, 1, 9).sort((x, y) => x - y);
  const dovzhyna = r.chyslo(2, Math.min(4, kilkist));
  const povtor = r.shans();
  const mistsia: number[] = [];
  for (let i = 0; i < dovzhyna; i++) {
    if (povtor) mistsia.push(i === 0 && z_nulem ? kilkist - 1 : kilkist);
    else mistsia.push(z_nulem ? (i === 0 ? kilkist - 1 : kilkist - i) : kilkist - i);
  }
  const nazva = ['', '', 'двоцифрових', 'трицифрових', 'чотирицифрових'][dovzhyna];
  return {
    pytannia: `Скільки ${nazva} чисел можна скласти з цифр ${tsyfr.join(', ')}, якщо цифри в числі ${povtor ? 'можуть повторюватися' : 'не повторюються'}?`,
    vidpovid: dobutok(mistsia),
    pidkazka: `Заповнюй розряди зліва направо й рахуй, скільки цифр можна поставити на кожне місце.${z_nulem ? ' Число не може починатися з нуля.' : ''}${povtor ? '' : ' Використану цифру вдруге брати не можна.'}`,
    rozviazok: `Перший розряд: ${mistsia[0]} ${mnozh(mistsia[0], 'цифра', 'цифри', 'цифр')}${z_nulem ? ' (без нуля)' : ''}; ${
      povtor ? 'на кожне наступне місце — будь-яка з ' + kilkist + ' цифр' : z_nulem ? 'далі нуль уже можна, але без уже взятих цифр' : 'на кожне наступне — на одну менше'
    }. $${lantsiuh(mistsia)}$.`,
  };
}

const LIUDY: [[string, string, string], string][] = [
  [['учня', 'учнів', 'учнів'], 'вишикувати в ряд'],
  [['книжку', 'книжки', 'книжок'], 'поставити на полицю в ряд'],
  [['гостя', 'гостей', 'гостей'], 'розсадити на стільці в ряд'],
  [['бігуна', 'бігунів', 'бігунів'], 'розставити на старті по доріжках'],
];

function vyshykuvaty(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(3, 7);
  const [khto, shcho] = r.vybir(LIUDY);
  const mistsia = Array.from({ length: n }, (_, i) => n - i);
  return {
    pytannia: `Скількома способами можна ${shcho} ${skilky(n, ...khto)}${khto[1] === 'гостей' ? ` (стільців теж ${n})` : ''}?`,
    vidpovid: faktorial(n),
    pidkazka: `На перше місце — ${n} варіантів, на друге — на один менше, і так до останнього.`,
    rozviazok: `$${lantsiuh(mistsia)}$ способів.`,
  };
}

const POSADY = [
  { hrupa: ['учень у класі', 'учні в класі', 'учнів у класі'], role: ['старосту', 'його заступника'], khto: ['староста', 'заступник'] },
  { hrupa: ['гравець у команді', 'гравці в команді', 'гравців у команді'], role: ['капітана', 'його заступника'], khto: ['капітан', 'заступник'] },
  { hrupa: ['учасник гуртка', 'учасники гуртка', 'учасників гуртка'], role: ['голову', 'секретаря'], khto: ['голова', 'секретар'] },
];

/** Вибрати кількох на різні посади — порядок важливий: n(n − 1)… */
function posady(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(5, 30);
  if (r.shans(0.3)) {
    const k = r.chyslo(8, 16);
    return {
      pytannia: `У забігу беруть участь ${k} бігунів. Скількома способами можуть розподілитися золота, срібна й бронзова медалі?`,
      vidpovid: k * (k - 1) * (k - 2),
      pidkazka: 'Золото може отримати будь-хто, срібло — будь-хто з решти, бронзу — з тих, хто лишився.',
      rozviazok: `$${lantsiuh([k, k - 1, k - 2])}$.`,
    };
  }
  const p = r.vybir(POSADY);
  return {
    pytannia: `Є ${skilky(n, ...(p.hrupa as [string, string, string]))}. Скількома способами можна вибрати ${p.role[0]} і ${p.role[1]}?`,
    vidpovid: n * (n - 1),
    pidkazka: `Першу посаду може отримати будь-хто з ${n}, другу — будь-хто з тих, хто лишився.`,
    rozviazok: `$${lantsiuh([n, n - 1])}$. Ділити на 2 не треба: «Оля — ${p.khto[0]}, Петро — ${p.khto[1]}» і навпаки — різні варіанти.`,
  };
}

// ——— Рівень 3 ———

/** Пари без порядку: дороги між містами, рукостискання, ігри «кожен з кожним». */
function paryBezPoriadku(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(4, 25);
  const vyd = r.vybir([
    `У країні ${n} міст, і кожні два з них сполучено прямою авіалінією. Скільки всього авіаліній?`,
    `На зустріч прийшли ${n} друзів, і кожен потиснув руку кожному. Скільки було рукостискань?`,
    `У турнірі ${n} команд, кожна зіграла з кожною по одному матчу. Скільки всього матчів?`,
  ]);
  return {
    pytannia: vyd,
    vidpovid: (n * (n - 1)) / 2,
    pidkazka: `Перший учасник пари — будь-який з ${n}, другий — з решти ${n - 1}. Але так кожну пару пораховано двічі.`,
    rozviazok: `$${n} \\cdot ${n - 1} = ${n * (n - 1)}$ — кожну пару пораховано двічі (A–B і B–A), тож $${n * (n - 1)} : 2 = ${(n * (n - 1)) / 2}$.`,
  };
}

/** Парні (або кратні 5) числа з усіх даних цифр без повторень: правило суми для останньої цифри. */
function parni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const kilkist = r.chyslo(3, 5);
    const tsyfr = r.rizni(kilkist, 1, 9).sort((x, y) => x - y);
    const parnykh = tsyfr.filter((t) => t % 2 === 0);
    if (parnykh.length < 2 || parnykh.length === kilkist) continue;
    const abo = `${parnykh.slice(0, -1).join(', ')} або ${parnykh[parnykh.length - 1]}`;
    const reshta = faktorial(kilkist - 1);
    const nazva = ['', '', '', 'трицифрових', 'чотирицифрових', "п'ятицифрових"][kilkist];
    return {
      pytannia: `Скільки парних ${nazva} чисел можна скласти з цифр ${tsyfr.join(', ')}, якщо цифри в числі не повторюються?`,
      vidpovid: parnykh.length * reshta,
      pidkazka: `Парне число закінчується парною цифрою: тут це ${abo}. Порахуй числа для кожного закінчення й додай.`,
      rozviazok: `Остання цифра — ${abo}. Для кожної з них решту ${kilkist - 1} ${mnozh(kilkist - 1, 'цифру', 'цифри', 'цифр')} розставляємо $${lantsiuh(Array.from({ length: kilkist - 1 }, (_, i) => kilkist - 1 - i))}$ способами. За правилом суми: ${parnykh.map(() => reshta).join(' + ')} = ${parnykh.length * reshta}.`,
    };
  }
}

/** Коди й слова: на кожне місце — ті самі варіанти. */
function kody(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['zamok', 'slova', 'nomer'] as const);
  if (vyd === 'zamok') {
    const k = r.chyslo(2, 5);
    return {
      pytannia: `Кодовий замок має ${skilky(k, 'коліщатко', 'коліщатка', 'коліщаток')}, на кожному — цифри від 0 до 9. Скільки існує різних кодів?`,
      vidpovid: 10 ** k,
      pokaz: ch(10 ** k),
      pidkazka: 'На кожне коліщатко — 10 варіантів, цифри можуть повторюватися.',
      rozviazok: `$${lantsiuh(Array(k).fill(10)).replace(/ = (\d+)$/, (_, v) => ` = ${Number(v) >= 10000 ? ch(Number(v)).replace(/\s/g, '\\ ') : v}`)}$.`,
    };
  }
  if (vyd === 'slova') {
    const bukv = r.chyslo(2, 3);
    const dovzh = r.chyslo(2, 5);
    const abetka = ['«а» і «б»', '«а», «б» і «в»'][bukv - 2];
    return {
      pytannia: `В абетці вигаданого племені лише ${bukv === 2 ? 'дві букви' : 'три букви'}: ${abetka}. Скільки різних слів з ${dovzh} букв можна скласти (букви можуть повторюватися)?`,
      vidpovid: bukv ** dovzh,
      pidkazka: `На кожне з ${dovzh} місць — будь-яка з ${bukv} букв.`,
      rozviazok: `$${lantsiuh(Array(dovzh).fill(bukv))}$.`,
    };
  }
  const bukv = r.vybir([3, 4, 5]);
  const tsyfr = r.chyslo(2, 3);
  const mistsia = [bukv, bukv, ...Array(tsyfr).fill(10)];
  return {
    pytannia: `Номер шафки складається з двох букв і ${tsyfr === 2 ? 'двох цифр' : 'трьох цифр'}. Букви беруть з ${bukv} дозволених, цифри — будь-які від 0 до 9, усе може повторюватися. Скільки різних номерів можна скласти?`,
    vidpovid: dobutok(mistsia),
    pokaz: ch(dobutok(mistsia)),
    pidkazka: `Дві букви — по ${bukv} варіанти, кожна цифра — 10 варіантів.`,
    rozviazok: `$${mistsia.join(' \\cdot ')} = ${ch(dobutok(mistsia)).replace(/\s/g, '\\ ')}$.`,
  };
}

/** Шляхи: через місто B (добуток) або напряму (сума). */
function shliakhy(r: Vypadok): TrenZavdannia {
  const [a, b, c] = [r.chyslo(2, 6), r.chyslo(2, 5), r.chyslo(1, 5)];
  return {
    pytannia: `З міста A до міста B ведуть ${skilky(a, 'дорога', 'дороги', 'доріг')}, з B до C — ${skilky(b, 'дорога', 'дороги', 'доріг')}, а з A до C напряму, не заїжджаючи в B, — ще ${skilky(c, 'дорога', 'дороги', 'доріг')}. Скількома шляхами можна дістатися з A до C?`,
    vidpovid: a * b + c,
    pidkazka: 'Їдемо або через B (дорога до B і дорога від B — добуток), або напряму. «Або» — додаємо.',
    rozviazok: `Через B: $${a} \\cdot ${b} = ${a * b}$ шляхів; напряму — ${c}. За правилом суми $${a * b} + ${c} = ${a * b + c}$.`,
  };
}

export default {
  rivni: ['правило суми і добутку', 'числа з цифр, шикування, посади', 'пари, парні числа, коди, шляхи'],
  zavdannia(r, riven) {
    if (riven === 1)
      return r.vybir([
        (r: Vypadok) => pravyloSumy(r, false),
        (r: Vypadok) => pravyloSumy(r, true),
        (r: Vypadok) => pravyloSumy(r, true),
        tryVybory,
      ])(r);
    if (riven === 2) return r.vybir([tsyfry, tsyfry, vyshykuvaty, posady])(r);
    return r.vybir([paryBezPoriadku, parni, kody, shliakhy, tsyfry])(r);
  },
} satisfies Henerator;
