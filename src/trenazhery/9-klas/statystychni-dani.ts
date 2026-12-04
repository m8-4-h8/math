// Статистичні дані (Істер, алгебра 9, § 25): середнє значення вимірювань, групування оцінок за рівнями, відсоток групи,
// вибір способу подання (графік, гістограма, кругова діаграма), кут сектора, середнє за частотною таблицею, пропущене
// значення за середнім, нове середнє після додавання числа.
import { ch, des, skilky, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

const suma = (a: number[]) => a.reduce((s, v) => s + v, 0);
/** Від'ємні числа в сумі — у дужках: «3 + (−2)». */
const tSuma = (a: number[]) => a.map((v, i) => (v < 0 ? (i === 0 ? `-${-v}` : `(-${-v})`) : String(v))).join(' + ');

/** Ціле або десяткове c / n (не більше двох знаків після коми) — або null. */
function chastka(c: number, n: number): [string, string] | null {
  for (let d = 0; d <= 2; d++) if ((c * 10 ** d) % n === 0) return [des((c * 10 ** d) / n, d), tdes((c * 10 ** d) / n, d)];
  return null;
}

interface Vymir {
  shcho: (n: number) => string; // «Виміряли зріст 8 учнів (у см):»
  vid: number;
  do_: number;
  odynytsi: string;
  serednie: string; // «середній зріст» (знахідний відмінок)
  nazyvnyi?: string; // «середня маса кавуна»
}

const VYMIRY: Vymir[] = [
  { shcho: (n) => `Під час медогляду виміряли зріст ${skilky(n, 'учня', 'учнів', 'учнів')} (у см):`, vid: 152, do_: 184, odynytsi: 'см', serednie: 'середній зріст' },
  { shcho: (n) => `Маса ${skilky(n, 'кавуна', 'кавунів', 'кавунів')} на прилавку (у кг):`, vid: 4, do_: 12, odynytsi: 'кг', serednie: 'середню масу кавуна', nazyvnyi: 'середня маса кавуна' },
  { shcho: (n) => `Час, за який ${skilky(n, 'учень пробіг', 'учні пробігли', 'учнів пробігли')} 60 м (у секундах):`, vid: 8, do_: 13, odynytsi: 'с', serednie: 'середній час' },
  { shcho: (n) => `Кількість відвідувачів музею за ${skilky(n, 'день', 'дні', 'днів')}:`, vid: 80, do_: 240, odynytsi: '', serednie: 'середню кількість відвідувачів за день' },
  { shcho: (n) => `Кількість сторінок, які Оля прочитала за ${skilky(n, 'день', 'дні', 'днів')}:`, vid: 12, do_: 45, odynytsi: '', serednie: 'скільки сторінок у середньому вона читала за день' },
];

// ——— Рівень 1 ———

function serednie(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = r.vybir(VYMIRY);
    const n = r.chyslo(4, 8);
    const chysla = Array.from({ length: n }, () => r.chyslo(v.vid, v.do_));
    const s = suma(chysla);
    const x = chastka(s, n);
    if (!x || (x[0].includes(',') && x[0].split(',')[1].length > 1)) continue;
    return {
      pytannia: `${v.shcho(n)} ${chysla.join('; ')}. Знайди ${v.serednie}.`,
      vidpovid: x[0],
      odynytsi: v.odynytsi || undefined,
      pidkazka: `Додай усі ${n} ${n <= 4 ? 'числа' : 'чисел'} і поділи суму на ${n}.`,
      rozviazok: `$(${chysla.join(' + ')}) : ${n} = ${s} : ${n} = ${x[1]}$${v.odynytsi ? ` (${v.odynytsi})` : ''}.`,
    };
  }
}

const RIVNI: [string, number, number][] = [
  ['початковий', 1, 3],
  ['середній', 4, 6],
  ['достатній', 7, 9],
  ['високий', 10, 12],
];

function zaRivnem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(14, 20);
    const baly = Array.from({ length: n }, () => r.chyslo(2, 12));
    const [nazva, vid, do_] = r.vybir(RIVNI);
    const tak = baly.filter((b) => b >= vid && b <= do_);
    if (tak.length < 2) continue;
    return {
      pytannia: `Учні отримали за контрольну такі бали: ${baly.join(', ')}. Скільки учнів мають ${nazva} рівень (${vid}–${do_} ${do_ <= 4 ? 'бали' : 'балів'})?`,
      vidpovid: tak.length,
      pidkazka: `Переглянь бали по черзі й став рисочку за кожен бал від ${vid} до ${do_}.`,
      rozviazok: `Бали від ${vid} до ${do_}: ${tak.join(', ')} — їх ${tak.length}.`,
    };
  }
}

function vidsotok(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T = r.vybir([20, 25, 40, 50]);
    const a = r.chyslo(1, Math.floor(T / 5));
    const b = r.chyslo(Math.floor(T / 5), Math.floor(T / 2));
    const c = r.chyslo(Math.floor(T / 5), T - a - b - 1);
    const d = T - a - b - c;
    if (d < 1) continue;
    const k = [a, b, c, d];
    const i = r.chyslo(0, 3);
    if ((k[i] * 100) % T !== 0) continue;
    return {
      pytannia: `${T} учнів розподілилися за рівнями навчальних досягнень так: початковий — ${a}, середній — ${b}, достатній — ${c}, високий — ${d}. Скільки відсотків учнів мають ${RIVNI[i][0]} рівень?`,
      vidpovid: (k[i] * 100) / T,
      odynytsi: '%',
      pidkazka: `Поділи кількість учнів цього рівня на всіх ${T} і помнож на 100 %.`,
      rozviazok: `$${k[i]} : ${T} \\cdot 100 = ${(k[i] * 100) / T}$ (%).`,
    };
  }
}

// ——— Рівень 2 ———

const SPOSOBY = ['графік', 'гістограма', 'кругова діаграма'];
const DANI: [string, string][] = [
  ['як змінювалася температура повітря протягом доби', 'графік'],
  ['як зростав прибуток фірми з року в рік протягом восьми років', 'графік'],
  ['як змінювався зріст дитини щороку від 1 до 10 років', 'графік'],
  ['як змінювалася кількість відвідувачів сайту щодня впродовж місяця', 'графік'],
  ['як змінювався рівень води в річці щотижня впродовж весни', 'графік'],
  ['скільки учнів отримали кожен бал від 1 до 12', 'гістограма'],
  ['скільки книжок кожного жанру є в шкільній бібліотеці', 'гістограма'],
  ['скільки дерев кожного виду росте в парку', 'гістограма'],
  ['скільки голосів отримав кожен із п\'яти кандидатів у президенти класу', 'гістограма'],
  ['скільки учнів кожного рівня навчальних досягнень є в класі', 'гістограма'],
  ['яку частину бюджету родини становить кожна стаття витрат', 'кругова діаграма'],
  ['яка частка учнів класу обрала кожен гурток (кожен учень — один гурток)', 'кругова діаграма'],
  ['скільки відсотків повітря становлять азот, кисень та інші гази', 'кругова діаграма'],
  ['яку частину площі області займають ліси, поля, міста й водойми', 'кругова діаграма'],
  ['яку частку від усіх медалей команди становлять золоті, срібні й бронзові', 'кругова діаграма'],
];

function sposib(r: Vypadok): TrenZavdannia {
  const [dani, vid] = r.vybir(DANI);
  return {
    pytannia: `Треба наочно показати, ${dani}. Який спосіб подання найкращий?`,
    vidpovid: vid,
    varianty: SPOSOBY,
    pidkazka: 'Зміна величини з часом — графік. Порівняння кількостей у групах — гістограма. Частини одного цілого — кругова діаграма.',
    rozviazok:
      vid === 'графік'
        ? 'Дані показують зміну величини з часом — їх подають графіком.'
        : vid === 'гістограма'
          ? 'Треба порівняти кількості в окремих групах — стовпчаста діаграма (гістограма).'
          : 'Частини складають одне ціле (100 %) — кругова діаграма.',
  };
}

function kut(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T = r.vybir([20, 24, 30, 36, 40, 45, 60, 72, 90, 120]);
    const k = r.chyslo(1, Math.floor(T / 2));
    if ((k * 360) % T !== 0) continue;
    const [shcho, kh] = r.vybir([
      ['опитали', 'обрали футбол'],
      ['опитали', 'щодня читають книжки'],
      ['опитали', 'добираються до школи пішки'],
    ]);
    return {
      pytannia: `${zVelykoi(shcho)} ${T} учнів, із них ${k} ${kh}. Скільки градусів має сектор кругової діаграми, що відповідає цим учням?`,
      vidpovid: (k * 360) / T,
      odynytsi: '°',
      pidkazka: `Увесь круг — 360°. Ці учні становлять ${k}/${T} усіх.`,
      rozviazok: `$360 \\cdot ${k} : ${T} = ${(k * 360) / T}$ (°).`,
    };
  }
}

const zVelykoi = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function serednieTablytsia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const pochatok = r.chyslo(3, 9);
    const k = r.chyslo(3, 4);
    const x = Array.from({ length: k }, (_, i) => pochatok + i);
    const nn = x.map(() => r.chyslo(1, 8));
    const N = suma(nn);
    const S = suma(x.map((v, i) => v * nn[i]));
    const sr = chastka(S, N);
    if (!sr) continue;
    return {
      pytannia: `За самостійну роботу учні отримали такі бали: ${x.map((v, i) => `${v} ${v <= 4 ? 'бали' : 'балів'} — ${skilky(nn[i], 'учень', 'учні', 'учнів')}`).join(', ')}. Знайди середній бал.`,
      vidpovid: sr[0],
      pidkazka: 'Помнож кожен бал на кількість учнів, додай і поділи на кількість усіх учнів (а не на кількість різних балів).',
      rozviazok: `$(${x.map((v, i) => `${v} \\cdot ${nn[i]}`).join(' + ')}) : (${nn.join(' + ')}) = ${S} : ${N} = ${sr[1]}$.`,
    };
  }
}

// ——— Рівень 3 ———

function propushchene(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = r.vybir(VYMIRY.slice(0, 3));
    const n = r.chyslo(4, 6);
    const chysla = Array.from({ length: n }, () => r.chyslo(v.vid, v.do_));
    const s = suma(chysla);
    if (s % n !== 0) continue;
    const m = s / n;
    const vidomi = chysla.slice(0, -1);
    return {
      pytannia: `${v.shcho(n)} ${vidomi.join('; ')} і ще одне значення, яке загубилося. Відомо, що ${v.nazyvnyi ?? v.serednie} — ${m}${v.odynytsi ? ` ${v.odynytsi}` : ''}. Знайди загублене значення.`,
      vidpovid: chysla[n - 1],
      odynytsi: v.odynytsi || undefined,
      pidkazka: `Сума всіх ${n} значень дорівнює середньому, помноженому на ${n}.`,
      rozviazok: `Сума всіх: $${m} \\cdot ${n} = ${s}$; відомих: $${vidomi.join(' + ')} = ${suma(vidomi)}$; загублене: $${s} - ${suma(vidomi)} = ${chysla[n - 1]}$.`,
    };
  }
}

function noveSerednie(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.chyslo(4, 12);
    const m = r.chyslo(5, 30);
    const a = r.chyslo(1, 60);
    if ((n * m + a) % (n + 1) !== 0 || a === m) continue;
    const nove = (n * m + a) / (n + 1);
    return {
      pytannia: `Середнє арифметичне ${skilky(n, 'числа', 'чисел', 'чисел')} дорівнює ${m}. До них дописали число ${a}. Яким стало середнє арифметичне?`,
      vidpovid: nove,
      pidkazka: `Сума ${n} чисел — ${m} · ${n}. Додай ${a} і поділи на нову кількість чисел.`,
      rozviazok: `Сума була $${m} \\cdot ${n} = ${m * n}$, стала $${m * n} + ${a} = ${m * n + a}$; чисел ${n + 1}: $${m * n + a} : ${n + 1} = ${nove}$.`,
    };
  }
}

function temperatura(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = Array.from({ length: 7 }, () => r.chyslo(-8, 6));
    const s = suma(t);
    const x = chastka(s, 7);
    if (!x || !t.some((v) => v < 0)) continue;
    const zapys = t.map((v) => ch(v)).join('; ');
    return {
      pytannia: `Опівдні протягом тижня термометр показував (у °C): ${zapys}. Знайди середню температуру тижня.`,
      vidpovid: x[0],
      odynytsi: '°C',
      pidkazka: 'Додай усі сім температур з урахуванням знаків і поділи на 7.',
      rozviazok: `Сума: ${zapys.replace(/; /g, ' + ').replace(/\+ −(\d+)/g, '+ (−$1)')} = ${ch(s)}; ${ch(s)} : 7 = ${x[0]} (°C).`,
    };
  }
}

function kilkistZVidsotka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T = r.vybir([20, 24, 25, 28, 30, 32, 35, 40]);
    const p = r.vybir([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]);
    if ((T * p) % 100 !== 0) continue;
    const [nazva] = r.vybir(RIVNI);
    return {
      pytannia: `У класі ${T} учнів. За підсумками семестру ${p} % з них мають ${nazva} рівень. Скільки це учнів?`,
      vidpovid: (T * p) / 100,
      pidkazka: `${p} % — це ${p}/100 від ${T}.`,
      rozviazok: `$${T} \\cdot ${p} : 100 = ${(T * p) / 100}$.`,
    };
  }
}

export default {
  rivni: ['середнє, групування за рівнями, відсоток групи', 'спосіб подання, кут сектора, середнє за таблицею', 'загублене значення, нове середнє, температура'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([serednie, serednie, zaRivnem, vidsotok])(r);
    if (riven === 2) return r.vybir([sposib, kut, serednieTablytsia, serednieTablytsia])(r);
    return r.vybir([propushchene, noveSerednie, temperatura, kilkistZVidsotka, serednieTablytsia])(r);
  },
} satisfies Henerator;
