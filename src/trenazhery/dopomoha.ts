// Спільне для всіх генераторів тренажерів: типи, випадкові числа, запис чисел і дробів, імена, відмінки.
//
// Генератор теми — файл `src/trenazhery/<N>-klas/<тема>.ts` з тією самою назвою, що й сторінка теми
// (`src/content/docs/<N>-klas/<тема>.mdx`). Він бере випадкові числа, складає з них завдання і сам рахує
// правильну відповідь, тож завдання не закінчуються. Приклад — `src/trenazhery/1-klas/sklad-chysla.ts`.
//
// Генератори запускаються і в браузері, і в автоперевірці (`npm test`) прямо через Node, тому:
// імпорти — з розширенням `.ts`, типи — лише через `import type`, без enum і namespace.
import { pravylno } from '../scripts/perevirka.ts';

export type Riven = 1 | 2 | 3;

export interface TrenZavdannia {
  /** Звичайний текст: інструкція або умова задачі. Формули — у $...$, як у темах. */
  pytannia?: string;
  /** Малюнок SVG над умовою (наприклад, годинник). Кольори — з ilustratsii.css: var(--ill-1) тощо. */
  malunok?: string;
  /** Великий приклад, наприклад «7 + 5 =» або «$\frac{1}{2} + \frac{1}{3} =$». */
  vyraz?: string;
  /** Правильна відповідь; кілька — якщо її можна записати по-різному. Перша показується дитині. */
  vidpovid: string | number | (string | number)[];
  /** Як показати правильну відповідь, якщо інакше, ніж перша з `vidpovid`: «$\frac{3}{4}$». */
  pokaz?: string;
  /** Кнопки замість поля (для «так/ні», «>, <, =», вибору виду). Мають містити правильну відповідь. */
  varianty?: (string | number)[];
  /** Додаткова перевірка, якщо правильних записів забагато (наприклад, будь-який рівний дріб). */
  perevirka?: (vvid: string) => boolean;
  /** Наводящий крок; з'являється після другої помилки. */
  pidkazka?: string;
  /** Коротке пояснення розв'язку: показується після помилки й у розборі в кінці гри. */
  rozviazok?: string;
  /** Одиниці виміру біля поля: «см», «грн». */
  odynytsi?: string;
  /**
   * Що вписати в поле, якщо це значення змінної: «$k$». Тоді поле стоїть окремим рядком «k = [ ]».
   * Для рівнянь у `vyraz` («$3x + 5 = 20$», «□ − 6 = 2») визначається саме — див. `shukane`.
   */
  nevidome?: string;
}

export interface Henerator {
  /** Що означає кожен рівень, коротко: ['до 10', 'до 20', 'до 100']. */
  rivni: [string, string, string];
  zavdannia(r: Vypadok, riven: Riven): TrenZavdannia;
}

// ——— Випадкові числа ———

export interface Vypadok {
  /** Ціле число від `vid` до `do_` включно. */
  chyslo(vid: number, do_: number): number;
  /** Ціле число від `vid` до `do_`, крім заборонених. */
  krim(vid: number, do_: number, zaboroneni: number[]): number;
  vybir<T>(spysok: readonly T[]): T;
  peremishaty<T>(spysok: readonly T[]): T[];
  /** true з імовірністю p. */
  shans(p?: number): boolean;
  /** Кілька різних цілих чисел з проміжку. */
  rizni(kilkist: number, vid: number, do_: number): number[];
}

/** Без `zerno` — справжні випадкові числа; із зерном — однакові щоразу (для автоперевірки). */
export function stvorytyVypadok(zerno?: number): Vypadok {
  let s = (zerno ?? Math.floor(Math.random() * 2 ** 32)) >>> 0;
  const vypadkove =
    zerno === undefined
      ? () => Math.random() // не сама Math.random: перевірка в браузері підміняє її вже після завантаження сторінки
      : () => {
          // mulberry32
          s = (s + 0x6d2b79f5) >>> 0;
          let t = s;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
  // Порожній чи дробовий проміжок — помилка в генераторі: краще впасти в тестах, ніж тихо дати не те число.
  const chyslo = (vid: number, do_: number) => {
    if (!Number.isInteger(vid) || !Number.isInteger(do_) || vid > do_) throw new Error(`chyslo(${vid}, ${do_}): порожній проміжок`);
    return vid + Math.floor(vypadkove() * (do_ - vid + 1));
  };
  const r: Vypadok = {
    chyslo,
    krim(vid, do_, zaboroneni) {
      const dozvoleni: number[] = [];
      for (let x = vid; x <= do_; x++) if (!zaboroneni.includes(x)) dozvoleni.push(x);
      if (!dozvoleni.length) throw new Error(`krim(${vid}, ${do_}): усі числа заборонені`);
      return r.vybir(dozvoleni);
    },
    vybir: (spysok) => spysok[chyslo(0, spysok.length - 1)],
    peremishaty(spysok) {
      const a = [...spysok];
      for (let i = a.length - 1; i > 0; i--) {
        const j = chyslo(0, i);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    shans: (p = 0.5) => vypadkove() < p,
    rizni(kilkist, vid, do_) {
      return r.peremishaty(Array.from({ length: do_ - vid + 1 }, (_, i) => vid + i)).slice(0, kilkist);
    },
  };
  return r;
}

// ——— Числа ———

export const nsd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : nsd(b, a % b));
export const nsk = (a: number, b: number) => (a / nsd(a, b)) * b;

/** 12345 → «12 345» (нерозривний пробіл) для тексту. Чотирицифрові пишемо разом: 1234. */
export function ch(n: number) {
  const z = n < 0 ? '−' : '';
  const s = String(Math.abs(n));
  return z + (s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
}

/** 12345 → «12\ 345», −5 → «-5» для формули в $...$. */
export function tch(n: number) {
  const s = String(Math.abs(n));
  return (n < 0 ? '-' : '') + (s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\ '));
}

/**
 * Десятковий дріб без похибок: ціле число `cile`, поділене на 10^znakiv.
 * des(325, 2) → «3,25»; des(320, 2) → «3,2»; des(-5, 1) → «−0,5».
 */
export function des(cile: number, znakiv: number) {
  const z = cile < 0 ? '−' : '';
  const s = String(Math.abs(cile)).padStart(znakiv + 1, '0');
  const tsila = s.slice(0, s.length - znakiv) || '0';
  const drob = s.slice(s.length - znakiv).replace(/0+$/, '');
  return z + ch(Number(tsila)) + (drob ? ',' + drob : '');
}

/** Десятковий дріб з усіма знаками, навіть нулями в кінці: desZNuliamy(320, 2) → «3,20». */
export function desZNuliamy(cile: number, znakiv: number) {
  const z = cile < 0 ? '−' : '';
  const s = String(Math.abs(cile)).padStart(znakiv + 1, '0');
  return z + ch(Number(s.slice(0, s.length - znakiv))) + (znakiv ? ',' + s.slice(s.length - znakiv) : '');
}

/** Те саме для формули: «3{,}25». */
export function tdes(cile: number, znakiv: number) {
  return des(cile, znakiv).replace('−', '-').replace(/ /g, '\\ ').replace(',', '{,}');
}

// ——— Дроби ———

/** \frac{n}{d} для формули. */
export const tdrib = (n: number, d: number) => `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
/** Число a, помножене на дріб n/d, для формули; зі знаменником 1 — без дробу: «12 · 2/3», «12 · 4». */
export const naDrib = (a: number, n: number, d: number) => `${a} \\cdot ${d === 1 ? n : tdrib(n, d)}`;

/** Скорочує дріб: [6, 8] → [3, 4]. Знак — у чисельнику. */
export function skorotyty(n: number, d: number): [number, number] {
  const k = nsd(n, d) * (d < 0 ? -1 : 1);
  return [n / k, d / k];
}

/** Нескоротний дріб як відповідь: 7/4 → ['7/4', '1 3/4']; 4/2 → ['2']; 0 → ['0']. */
export function vidpovidDrib(n: number, d: number): string[] {
  const [a, b] = skorotyty(n, d);
  const z = a < 0 ? '−' : '';
  const m = Math.abs(a);
  if (b === 1) return [`${z}${m}`];
  if (m < b) return [`${z}${m}/${b}`];
  return [`${z}${m}/${b}`, `${z}${Math.floor(m / b)} ${m % b}/${b}`];
}

/** Те саме для формули: 7/4 → «1\frac{3}{4}» (мішане), 3/4 → «\frac{3}{4}». */
export function tvidpovidDrib(n: number, d: number, mishane = true) {
  const [a, b] = skorotyty(n, d);
  const z = a < 0 ? '-' : '';
  const m = Math.abs(a);
  if (b === 1) return `${z}${m}`;
  if (!mishane || m < b) return `${z}\\frac{${m}}{${b}}`;
  return `${z}${Math.floor(m / b)}\\frac{${m % b}}{${b}}`;
}

/**
 * Перевірка «будь-який дріб, рівний n/d»: дитина може не скорочувати або записати мішаним числом.
 * Розуміє «6/8», «1 3/4», «2», «0,75».
 */
export function rivnyiDrib(n: number, d: number) {
  return (vvid: string) => {
    const t = vvid.replace(/\s+/g, ' ').trim().replace(/[−–]/g, '-');
    let m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
    if (m) {
      const z = m[1] ? -1 : 1;
      return z * (Number(m[2]) * Number(m[4]) + Number(m[3])) * d === n * Number(m[4]);
    }
    m = t.match(/^(-?\d+)\/(-?\d+)$/);
    if (m) return Number(m[2]) !== 0 && Number(m[1]) * d === n * Number(m[2]);
    m = t.match(/^-?\d+(?:[.,]\d+)?$/);
    if (m) return Math.abs(Number(t.replace(',', '.')) * d - n) < 1e-9;
    return false;
  };
}

/** Як rivnyiDrib, але дріб у відповіді має бути нескоротним: «2/3» і «1 1/2» — так, «4/6» — ні. */
export function neskorotnyiDrib(n: number, d: number) {
  const rivnyi = rivnyiDrib(n, d);
  return (vvid: string) => {
    const m = vvid.match(/(\d+)\s*\/\s*(\d+)\s*$/);
    return rivnyi(vvid) && (!m || nsd(Number(m[1]), Number(m[2])) === 1);
  };
}

// ——— Поле відповіді ———

/**
 * Що шукаємо, якщо завдання — рівність із невідомим. Тоді поле стоїть окремим рядком «x = [ ]»,
 * а не одразу після «= 49», де його легко прийняти за місце для результату правої частини.
 * Береться з `nevidome`, а якщо його нема — з `vyraz`: рівність, що не закінчується «=»,
 * з віконцем □ або з однією буквою-змінною. Повертає «□», «x» або «$x$» (як записано рівняння).
 */
export function shukane(z: TrenZavdannia): string | undefined {
  if (z.nevidome !== undefined) return z.nevidome || undefined;
  if (!z.vyraz || z.varianty) return undefined;
  const formula = z.vyraz.includes('$');
  const v = z.vyraz.replace(/\$/g, '');
  const chastyny = v.split('=');
  if (chastyny.length < 2 || !/[^\s?…]/.test(chastyny.at(-1)!)) return undefined;
  if (/□|\\square/.test(v)) return formula ? '$\\square$' : '□';
  const bukvy = new Set(v.replace(/\\[a-z]+/gi, '').match(/(?<!\p{L})[a-z](?!\p{L})/gu) || []);
  if (bukvy.size !== 1) return undefined;
  const [b] = bukvy;
  return formula ? `$${b}$` : b;
}

/** Готові зразки запису для `zrazok`. Числа в різних зразках одного списку не повторюються. */
export const ZRAZKY = {
  drib: ['2/3', '4/5', '1/6', '7/9'],
  mishane: ['2 1/3', '4 5/6', '7 8/9', '10 11/12'],
  vidnoshennia: ['2:3', '4:5', '1:6', '7:9'],
  para: ['(5; 1)', '(2; 4)', '(3; 6)', '(7; 8)'],
  koordynaty: ['−3; 2', '4; −1', '−5; 6', '7; −8'],
} as const;

/**
 * Зразок запису для умови («Запиши дріб через риску, наприклад 4/5»), що не підказує відповідь.
 * Бере перший зі зразків, де немає жодного числа з відповіді; якщо такого нема — перший, який
 * тренажер не зарахував би як відповідь. Приклад, що збігається з відповіддю, — це готова відповідь.
 */
export function zrazok(kandydaty: readonly string[], vidpovid: TrenZavdannia['vidpovid'], perevirka?: (vvid: string) => boolean) {
  const vidpovidi = (Array.isArray(vidpovid) ? vidpovid : [vidpovid]).map(String);
  const chysla = (s: string) => s.match(/\d+/g) || [];
  const zaboroneni = new Set(vidpovidi.flatMap(chysla));
  const mozhna = kandydaty.filter((k) => !pravylno(k, vidpovidi) && !perevirka?.(k));
  const z = mozhna.find((k) => !chysla(k).some((c) => zaboroneni.has(c))) ?? mozhna[0];
  if (z === undefined) throw new Error(`zrazok: усі зразки збігаються з відповіддю «${vidpovidi[0]}»`);
  return z;
}

/** Віконце у формулі: поле стоїть окремим рядком «□ = [ ]». */
export const VIKNO = '$\\square$';
/** Відповідь через π — число перед ним: «S = □π см²». Дробове число — рядком через `des`: '4,5'. */
export const zPi = (nazva: string, k: number | string, od = 'см²'): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome'> => ({
  vyraz: `$${nazva} = \\square\\pi$ ${od}`,
  vidpovid: k,
  nevidome: VIKNO,
});
/** Те саме число з π у розв'язку: 1 → «\pi», 12 → «12\pi». */
export const kPi = (k: number) => (k === 1 ? '\\pi' : `${k}\\pi`);

/** Випадковий нескоротний дріб a/b із заданим знаменником (a < b). */
export function neskorotnyiChyselnyk(r: Vypadok, b: number) {
  for (;;) {
    const a = r.chyslo(1, b - 1);
    if (nsd(a, b) === 1) return a;
  }
}

// ——— Слова ———

/** Форма слова після числа: mnozh(1, 'яблуко', 'яблука', 'яблук') → «яблуко», 3 → «яблука», 5 → «яблук». */
export function mnozh(n: number, odyn: string, dva: string, piat: string) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return piat;
  if (b === 1) return odyn;
  if (b >= 2 && b <= 4) return dva;
  return piat;
}

/** «5 яблук». */
export const skilky = (n: number, odyn: string, dva: string, piat: string) => `${ch(n)} ${mnozh(n, odyn, dva, piat)}`;
/** «рази» чи «разів» після числа: «у 4 рази», «у 9 разів», «у 64 рази». */
export const raziv = (n: number) => mnozh(n, 'раз', 'рази', 'разів');
/** Прийменник перед числом після голосного: «зріс у 8 разів» («вісім» — лише «у»), але «зросла в 5 разів». */
export const uv = (n: number) => (slovamy(n).startsWith('в') ? 'у' : 'в');

export interface Osoba {
  imia: string;
  /** true — хлопчик: «купив»; false — дівчинка: «купила». */
  khlopets: boolean;
}

const KHLOPTSI = ['Андрій', 'Богдан', 'Василь', 'Денис', 'Іван', 'Марко', 'Назар', 'Остап', 'Петро', 'Тарас', 'Максим', 'Олег'];
const DIVCHATA = ['Оля', 'Марійка', 'Софія', 'Ганна', 'Ірина', 'Леся', 'Настя', 'Дарина', 'Катя', 'Соломія', 'Зоряна', 'Віра'];

export function osoba(r: Vypadok): Osoba {
  return r.shans() ? { imia: r.vybir(KHLOPTSI), khlopets: true } : { imia: r.vybir(DIVCHATA), khlopets: false };
}

/** Дві різні особи. */
export function dviOsoby(r: Vypadok): [Osoba, Osoba] {
  const a = osoba(r);
  let b = osoba(r);
  while (b.imia === a.imia) b = osoba(r);
  return [a, b];
}

/** Дієслово за родом: rid(osoba, 'купив', 'купила'). */
export const rid = (o: Osoba, cholovichyi: string, zhinochyi: string) => (o.khlopets ? cholovichyi : zhinochyi);

/** Скорочення в кінці речення: «100 см.», але «100 коп.» і «12 міс.», бо крапка в них уже є. */
export const krapka = (s: string) => (s.endsWith('.') ? s : `${s}.`);

/** Перша літера велика. */
export const zVelykoi = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Римське число, набране кирилицею (Х, І, С, М), — латиницею і великими літерами: «хvіі» → «XVII». */
export const rymskeLatynytseiu = (v: string) =>
  v.trim().toUpperCase().replace(/[ХІСМ]/g, (c) => ({ Х: 'X', І: 'I', С: 'C', М: 'M' })[c as 'Х']);

const ODYNYTSI = ['', 'один', 'два', 'три', 'чотири', "п'ять", 'шість', 'сім', 'вісім', "дев'ять"];
const NADTSIAT = ['десять', 'одинадцять', 'дванадцять', 'тринадцять', 'чотирнадцять', "п'ятнадцять", 'шістнадцять', 'сімнадцять', 'вісімнадцять', "дев'ятнадцять"];
const DESIATKY = ['', '', 'двадцять', 'тридцять', 'сорок', "п'ятдесят", 'шістдесят', 'сімдесят', 'вісімдесят', "дев'яносто"];
const SOTNI = ['', 'сто', 'двісті', 'триста', 'чотириста', "п'ятсот", 'шістсот', 'сімсот', 'вісімсот', "дев'ятсот"];

// Трійка цифр словами; zhinochyi — для тисяч: «одна тисяча», «дві тисячі».
function triika(n: number, zhinochyi: boolean) {
  const s = Math.floor(n / 100);
  const d = Math.floor((n % 100) / 10);
  const o = n % 10;
  const slova = [SOTNI[s]];
  if (d === 1) slova.push(NADTSIAT[o]);
  else {
    slova.push(DESIATKY[d]);
    slova.push(zhinochyi && o === 1 ? 'одна' : zhinochyi && o === 2 ? 'дві' : ODYNYTSI[o]);
  }
  return slova.filter(Boolean).join(' ');
}

/** Число словами (до 999 999 999): 3 200 005 → «три мільйони двісті тисяч п'ять». */
export function slovamy(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) throw new Error(`slovamy: ${n}`);
  if (n === 0) return 'нуль';
  const mln = Math.floor(n / 1_000_000);
  const tys = Math.floor((n % 1_000_000) / 1000);
  const od = n % 1000;
  const chastyny: string[] = [];
  if (mln) chastyny.push(`${triika(mln, false)} ${mnozh(mln, 'мільйон', 'мільйони', 'мільйонів')}`);
  if (tys) chastyny.push(`${triika(tys, true)} ${mnozh(tys, 'тисяча', 'тисячі', 'тисяч')}`);
  if (od) chastyny.push(triika(od, false));
  return chastyny.join(' ');
}

// ——— Перевірки для відповідей-списків ———

const chyslaZVvodu = (vvid: string) => (vvid.replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).map(Number);

/** Ті самі числа в будь-якому порядку: «1, 2, 4» = «4 2 1». Кожне — один раз. */
export function tiSamiChysla(spysok: number[]) {
  const pravylni = [...spysok].sort((a, b) => a - b).join(' ');
  return (vvid: string) => [...chyslaZVvodu(vvid)].sort((a, b) => a - b).join(' ') === pravylni;
}

export const proste = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

/** Розклад на прості множники: 60 → [2, 2, 3, 5]. */
export function rozklad(n: number) {
  const out: number[] = [];
  for (let d = 2; d * d <= n; d++) while (n % d === 0) (out.push(d), (n /= d));
  if (n > 1) out.push(n);
  return out;
}
