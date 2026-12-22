// Куля. Площа поверхні та об'єм (Істер, геометрія 9, § 33): площа сфери 4πr² (чотири круги того самого радіуса),
// об'єм 4/3 πr³ (дві третини циліндра, який куля щільно заповнює); відповідь — число у віконці □π. Пастки: діаметр
// замість радіуса, r² і r³, поверхня чи об'єм, у скільки разів. Рівень 3: деталі з півкуль, циліндрів і конусів,
// переплавлення кульок, маса, фарба на купол, підняття рівня води.
import { des, kPi, mnozh, nsd, raziv, tdes, zPi, zrazok, ZRAZKY, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { konusKuliaTsylindr, kulia, tiloObertannia, type ChastynaTila } from '../prostir.ts';

/** Об'єм кулі без π — ціле число, коли радіус ділиться на 3. */
const obiemKuli = (r: number) => (4 * r ** 3) / 3;
/** Округлення без сумнівів: дробова частина далеко від 0,5, тож проміжне округлення відповіді не змінить. */
const bezSumniviv = (x: number, zapas = 0.1) => Math.abs(x - Math.floor(x) - 0.5) > zapas;
/** «=», якщо число вийшло точним, інакше «≈». */
const znak = (tochne: number, okruhlene: number) => (Math.abs(tochne - okruhlene) < 1e-9 ? '=' : '\\approx');

// ——— Рівень 1 ———

function poverkhnia(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(2, 15);
  const od = r.vybir(['см', 'дм', 'м']);
  return {
    pytannia: `Радіус кулі дорівнює $${x}$ ${od}. Знайди площу поверхні кулі.`,
    malunok: kulia({ pidpysy: { r: `${x} ${od}` } }),
    ...zPi('S', 4 * x * x, `${od}²`),
    pidkazka: 'Поверхню кулі покривають чотири круги того самого радіуса. Площа одного — $\\pi r^2$.',
    rozviazok: `$S = 4\\pi r^2 = 4\\pi \\cdot ${x}^2 = ${kPi(4 * x * x)}$ ${od}².`,
  };
}

function obiem(r: Vypadok): TrenZavdannia {
  const x = r.vybir([3, 6, 9, 12, 15]);
  const od = r.vybir(['см', 'дм', 'м']);
  const V = obiemKuli(x);
  return {
    pytannia: `Радіус кулі дорівнює $${x}$ ${od}. Знайди об'єм кулі.`,
    malunok: kulia({ pidpysy: { r: `${x} ${od}` } }),
    ...zPi('V', V, `${od}³`),
    pidkazka: 'Об\'єм кулі: $\\frac{4}{3}\\pi$ помножити на куб радіуса. Спершу знайди $r^3$, поділи на $3$ і помнож на $4$.',
    rozviazok: `$V = \\frac{4}{3}\\pi r^3$. $${x}^3 = ${x ** 3}$, $${x ** 3} : 3 \\cdot 4 = ${V}$, тож $V = ${kPi(V)}$ ${od}³.`,
  };
}

const PLOSHCHA = 'площу поверхні';
const OBIEM = 'об\'єм';
/** Що саме питають: [запитання, що знайти, пояснення]. */
const SHCHO = [
  ['Скільки шкіри пішло на футбольний м\'яч?', PLOSHCHA, 'Шкіра вкриває м\'яч ззовні'],
  ['Скільки повітря вміщує надутий м\'яч?', OBIEM, 'Повітря заповнює м\'яч усередині'],
  ['Скільки фарби треба, щоб пофарбувати дерев\'яну кулю?', PLOSHCHA, 'Фарба вкриває кулю ззовні'],
  ['Скільки важить сталева кулька, якщо відомо масу 1 см³ сталі?', OBIEM, 'Маса — це густина, помножена на об\'єм'],
  ['Скільки газу помістилося в кулястому газосховищі?', OBIEM, 'Газ заповнює кулю всередині'],
  ['Скільки фольги треба, щоб обгорнути кулясту цукерку?', PLOSHCHA, 'Фольга вкриває цукерку ззовні'],
  ['Скільки скла пішло на суцільну скляну кульку?', OBIEM, 'Скло заповнює всю кульку'],
  ['Скільки свинцю треба, щоб відлити кулясте грузило?', OBIEM, 'Свинець заповнює все грузило'],
  ['Скільки шкірки зняли з кулястого апельсина?', PLOSHCHA, 'Шкірка — це поверхня апельсина'],
  ['Скільки води витіснить кулька, якщо занурити її повністю?', OBIEM, 'Кулька витісняє стільки води, скільки місця займає сама'],
  ['Скільки тканини треба на оболонку кулястої повітряної кулі?', PLOSHCHA, 'Оболонка — це поверхня кулі'],
  ['Скільки паперу треба, щоб обклеїти глобус картою?', PLOSHCHA, 'Карта вкриває глобус ззовні'],
] as const;

function shchoShukaty(r: Vypadok): TrenZavdannia {
  const [zapytannia, vid, chomu] = r.vybir(SHCHO);
  return {
    pytannia: `${zapytannia} Що для цього треба знайти — площу поверхні кулі чи її об'єм?`,
    vidpovid: vid,
    varianty: [PLOSHCHA, OBIEM],
    pidkazka: 'Подумай: це вкриває кулю ззовні чи заповнює її всередині?',
    rozviazok: vid === PLOSHCHA ? `${chomu} — потрібна площа поверхні $4\\pi r^2$ (квадратні одиниці).` : `${chomu} — потрібен об'єм $\\frac{4}{3}\\pi r^3$ (кубічні одиниці).`,
  };
}

/** Переріз через центр — круг радіуса r: поверхня кулі вчетверо більша. */
function pereriz(r: Vypadok): TrenZavdannia {
  const k = 10 * r.chyslo(30, 80);
  const shukaiemoPoverkhniu = r.shans();
  return {
    pytannia: shukaiemoPoverkhniu
      ? `Кавун у формі кулі розрізали навпіл через центр. Площа круга-розрізу — $${k}$ см². Знайди площу поверхні цілого кавуна.`
      : `Площа поверхні кулястого кавуна — $${4 * k}$ см². Його розрізали навпіл через центр. Знайди площу круга-розрізу.`,
    vidpovid: shukaiemoPoverkhniu ? 4 * k : k,
    odynytsi: 'см²',
    pidkazka: 'Круг-розріз має той самий радіус, що й куля. Скільки таких кругів покривають поверхню кулі?',
    rozviazok: shukaiemoPoverkhniu
      ? `Площа розрізу $\\pi r^2$, а поверхні — $4\\pi r^2$, учетверо більша: $4 \\cdot ${k} = ${4 * k}$ см².`
      : `Поверхня $4\\pi r^2$ учетверо більша за розріз $\\pi r^2$: $${4 * k} : 4 = ${k}$ см².`,
  };
}

/** Куля щільно в циліндрі: 2 : 3. */
function uTsylindri(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 40);
  const shukaiemoKuliu = r.shans();
  return {
    pytannia: `Куля щільно входить у циліндр: торкається обох основ і бічної поверхні. Об'єм ${shukaiemoKuliu ? 'циліндра' : 'кулі'} — $${kPi(shukaiemoKuliu ? 3 * k : 2 * k)}$ см³. Знайди об'єм ${shukaiemoKuliu ? 'кулі' : 'циліндра'}.`,
    malunok: kulia({ tsylindr: true }),
    ...zPi('V', shukaiemoKuliu ? 2 * k : 3 * k, 'см³'),
    pidkazka: 'Куля займає дві третини такого циліндра.',
    rozviazok: shukaiemoKuliu
      ? `Третина циліндра — $${3 * k} : 3 = ${k}$, а куля — дві третини: $2 \\cdot ${k} = ${2 * k}$, тож $V = ${kPi(2 * k)}$ см³.`
      : `Куля — дві третини циліндра. Одна третина — $${2 * k} : 2 = ${k}$, а весь циліндр — $3 \\cdot ${k} = ${3 * k}$, тож $V = ${kPi(3 * k)}$ см³.`,
  };
}

// ——— Рівень 2 ———

function diametr(r: Vypadok): TrenZavdannia {
  const obiemna = r.shans();
  const x = obiemna ? r.vybir([3, 6, 9, 12]) : r.chyslo(2, 15);
  const d = 2 * x;
  const uKorobtsi = r.shans(0.4);
  const V = obiemKuli(x);
  return {
    pytannia: `${uKorobtsi ? `М'яч щільно лежить у кубічній коробці з ребром $${d}$ см і торкається всіх її граней.` : `Діаметр кулі дорівнює $${d}$ см.`} Знайди ${obiemna ? 'об\'єм' : 'площу поверхні'} ${uKorobtsi ? 'м\'яча' : 'кулі'}.`,
    malunok: uKorobtsi ? undefined : kulia({ pidpysy: { d: `${d} см` } }),
    ...(obiemna ? zPi('V', V, 'см³') : zPi('S', 4 * x * x)),
    pidkazka: uKorobtsi ? 'Ребро коробки — це діаметр м\'яча. А у формулу підставляють радіус.' : 'У формулу підставляють радіус, а дано діаметр.',
    rozviazok: obiemna
      ? `$r = ${d} : 2 = ${x}$ см. $${x}^3 = ${x ** 3}$, $V = \\frac{4}{3}\\pi \\cdot ${x ** 3} = ${kPi(V)}$ см³.`
      : `$r = ${d} : 2 = ${x}$ см, $S = 4\\pi \\cdot ${x}^2 = ${kPi(4 * x * x)}$ см².`,
  };
}

function zaPloshcheiu(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const x = r.chyslo(2, 15);
    return {
      pytannia: `Площа поверхні кулі дорівнює $${kPi(4 * x * x)}$ см². Знайди радіус кулі.`,
      malunok: kulia({ pidpysy: { r: '?' } }),
      vidpovid: x,
      odynytsi: 'см',
      pidkazka: '$4\\pi r^2 = S$: поділи на $4\\pi$ і добудь квадратний корінь.',
      rozviazok: `$r^2 = ${4 * x * x} : 4 = ${x * x}$, $r = ${x}$ см. Перевірка: $4\\pi \\cdot ${x}^2 = ${kPi(4 * x * x)}$ ✓`,
    };
  }
  const x = r.vybir([3, 6, 9, 12]);
  const [choho, yoho] = r.vybir([['кулі', 'її'], ['м\'яча', 'його'], ['глобуса', 'його']]);
  return {
    pytannia: `Площа поверхні ${choho} дорівнює $${kPi(4 * x * x)}$ см². Знайди ${yoho} об'єм.`,
    malunok: kulia({ pidpysy: { r: '?' } }),
    ...zPi('V', obiemKuli(x), 'см³'),
    pidkazka: 'Спершу з $4\\pi r^2$ знайди радіус, а тоді об\'єм.',
    rozviazok: `$r^2 = ${4 * x * x} : 4 = ${x * x}$, $r = ${x}$ см. $V = \\frac{4}{3}\\pi \\cdot ${x}^3 = \\frac{4}{3}\\pi \\cdot ${x ** 3} = ${kPi(obiemKuli(x))}$ см³.`,
  };
}

function razy(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 5);
  const vyd = r.vybir(['rS', 'rV', 'masa', 'Sr', 'Vr'] as const);
  if (vyd === 'Sr' || vyd === 'Vr') {
    const s = vyd === 'Sr' ? 2 : 3;
    const n = k ** s;
    return {
      pytannia: `${s === 2 ? 'Площа поверхні' : 'Об\'єм'} першої кулі у $${n}$ ${raziv(n)} більш${s === 2 ? 'а' : 'ий'}, ніж ${s === 2 ? 'площа поверхні' : 'об\'єм'} другої. У скільки разів радіус першої кулі більший?`,
      vidpovid: k,
      pidkazka: s === 2 ? 'Площа поверхні росте як квадрат радіуса.' : 'Об\'єм росте як куб радіуса.',
      rozviazok: `$k^${s} = ${n}$, тож $k = ${k}$. Перевірка: $${k}^${s} = ${n}$ ✓`,
    };
  }
  const s = vyd === 'rS' ? 2 : 3;
  const n = k ** s;
  return {
    pytannia: vyd === 'masa'
      ? `Дві кулі виготовили з однакового матеріалу. Радіус другої у $${k}$ ${raziv(k)} більший за радіус першої. У скільки разів друга куля важча за першу?`
      : `Радіус кулі збільшили в $${k}$ ${raziv(k)}. У скільки разів ${s === 2 ? 'збільшилася площа її поверхні' : 'збільшився її об\'єм'}?`,
    vidpovid: n,
    pidkazka: s === 2 ? 'Радіус входить у $4\\pi r^2$ у квадраті.' : 'Радіус входить у $\\frac{4}{3}\\pi r^3$ у кубі.',
    rozviazok: s === 2
      ? `$4\\pi (${k}r)^2 = ${n} \\cdot 4\\pi r^2$ — у $${n}$ ${raziv(n)}.`
      : `$\\frac{4}{3}\\pi (${k}r)^3 = ${n} \\cdot \\frac{4}{3}\\pi r^3$ — у $${n}$ ${raziv(n)}${vyd === 'masa' ? ' більший об\'єм, а отже, і маса' : ''}.`,
  };
}

function vidnoshennia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = [r.chyslo(1, 6), r.chyslo(1, 6)];
    if (p === q || nsd(p, q) !== 1) continue;
    const obiemy = r.shans();
    const s = obiemy ? 3 : 2;
    if (obiemy && Math.max(p, q) > 5) continue;
    const navpaky = r.shans(0.35);
    const vid = navpaky ? `${p}:${q}` : `${p ** s}:${q ** s}`;
    const zapys = `Запиши відповідь через двокрапку, наприклад ${zrazok(ZRAZKY.vidnoshennia, vid)}.`;
    return {
      pytannia: navpaky
        ? `${obiemy ? 'Об\'єми' : 'Площі поверхонь'} двох куль відносяться як $${p ** s} : ${q ** s}$. Як відносяться їхні радіуси? ${zapys}`
        : `Радіуси двох куль відносяться як $${p} : ${q}$. Як відносяться їхні ${obiemy ? 'об\'єми' : 'площі поверхонь'}? ${zapys}`,
      vidpovid: vid,
      pokaz: vid.replace(':', ' : '),
      pidkazka: obiemy ? 'Об\'єми куль відносяться як куби радіусів.' : 'Площі поверхонь куль відносяться як квадрати радіусів.',
      rozviazok: navpaky
        ? `$${p ** s} = ${p}^${s}$, $${q ** s} = ${q}^${s}$, тож радіуси відносяться як $${p} : ${q}$.`
        : `$${p}^${s} : ${q}^${s} = ${p ** s} : ${q ** s}$.`,
    };
  }
}

/** Конус, куля і циліндр з однаковим радіусом, висота конуса й циліндра — діаметр кулі: 1 : 2 : 3. */
function tryTila(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 30);
  const NAZVY = ['конуса', 'кулі', 'циліндра'] as const;
  const [z, n] = r.vybir([[0, 1], [2, 1], [1, 0], [1, 2]] as const);
  const [dano, vid] = [(z + 1) * k, (n + 1) * k];
  const pidpysy = NAZVY.map((_, i) => (i === z ? `${dano}π см³` : i === n ? '?' : ''));
  return {
    pytannia: `Радіуси конуса, кулі й циліндра однакові, а висота конуса і циліндра дорівнює діаметру кулі. Об'єм ${NAZVY[z]} — $${kPi(dano)}$ см³. Знайди об'єм ${NAZVY[n]}.`,
    malunok: konusKuliaTsylindr({ pidpysy }),
    ...zPi('V', vid, 'см³'),
    pidkazka: 'Конус і куля разом дають циліндр. Конус — одна частина, куля — дві, циліндр — три.',
    rozviazok: `${z === 0 ? `Конус — одна частина: $${k}\\pi$.` : `${z === 1 ? 'Куля — дві частини' : 'Циліндр — три частини'}, тож одна частина — $${dano} : ${z + 1} = ${k}$.`} ${zVelykoi(NAZVY_N[n])} — ${n === 0 ? `одна частина: $${kPi(vid)}$` : `${n === 1 ? 'дві' : 'три'}: $${n + 1} \\cdot ${k} = ${vid}$, тобто $${kPi(vid)}$`} см³.`,
  };
}
const NAZVY_N = ['конус', 'куля', 'циліндр'];
const zVelykoi = (s: string) => s[0].toUpperCase() + s.slice(1);

// ——— Рівень 3 ———

/** Деталь із півкулі та циліндра чи конуса (або всіх трьох): об'єм — сума частин. */
function detal(r: Vypadok): TrenZavdannia {
  const x = r.vybir([3, 6, 9]);
  const [h1, h2] = [r.chyslo(x === 9 ? 5 : 3, x + 9), r.chyslo(x, x + 6)]; // пропорції — щоб малюнок читався
  const pivkulia: ChastynaTila = { vyd: 'pivkulia', r: x };
  const tsylindr: ChastynaTila = { vyd: 'tsylindr', r: x, h: h1, pidpysH: `${h1} см` };
  const konus: ChastynaTila = { vyd: 'konus', r: x, h: h2, pidpysH: `${h2} см` };
  const zR = (c: ChastynaTila): ChastynaTila => ({ ...c, pidpysR: `${x} см` });
  const [Vp, Vt, Vk] = [obiemKuli(x) / 2, x * x * h1, (x * x * h2) / 3];
  const vyd = r.vybir(['pt', 'tp', 'pk', 'kt', 'ktp'] as const);
  if (vyd === 'kt' && r.shans(0.5)) return detal(r); // без кулі — рідше
  const { chastyny, sklad } = {
    pt: { chastyny: [zR(pivkulia), tsylindr], sklad: 'півкулі й циліндра' },
    tp: { chastyny: [tsylindr, zR(pivkulia)], sklad: 'циліндра й півкулі' },
    pk: { chastyny: [zR(pivkulia), konus], sklad: 'півкулі й конуса' },
    kt: { chastyny: [zR(konus), tsylindr], sklad: 'конуса й циліндра' },
    ktp: { chastyny: [konus, tsylindr, zR(pivkulia)], sklad: 'конуса, циліндра й півкулі' },
  }[vyd];
  const kroky: string[] = [];
  const chysla: number[] = [];
  if (vyd !== 'kt') {
    kroky.push(`Півкуля: $\\frac{1}{2} \\cdot \\frac{4}{3}\\pi \\cdot ${x}^3 = ${kPi(Vp)}$.`);
    chysla.push(Vp);
  }
  if (vyd !== 'pk') {
    kroky.push(`Циліндр: $\\pi \\cdot ${x}^2 \\cdot ${h1} = ${kPi(Vt)}$.`);
    chysla.push(Vt);
  }
  if (vyd === 'pk' || vyd === 'kt' || vyd === 'ktp') {
    kroky.push(`Конус: $\\frac{1}{3}\\pi \\cdot ${x}^2 \\cdot ${h2} = ${kPi(Vk)}$.`);
    chysla.push(Vk);
  }
  const V = chysla.reduce((a, b) => a + b, 0);
  return {
    pytannia: `Деталь складається з ${sklad} зі спільною основою. Розміри — на малюнку. Знайди об'єм деталі.`,
    malunok: tiloObertannia({ chastyny }),
    ...zPi('V', V, 'см³'),
    pidkazka: `Знайди об'єм кожної частини окремо і додай. ${vyd === 'kt' ? 'Конус — третина свого циліндра.' : 'Півкуля — половина кулі, а її радіус — той самий, що в основи.'}`,
    rozviazok: `${kroky.join(' ')} Разом: $${chysla.map(kPi).join(' + ')} = ${kPi(V)}$ см³.`,
  };
}

/** Куля радіуса R з конуса чи циліндра радіуса r і висоти h: r²h = 4R³ (конус) або 3r²h = 4R³ (циліндр). */
const KONUS_V_KULIU = [[2, 2, 8], [3, 3, 12], [3, 6, 3], [4, 4, 16], [4, 8, 4], [5, 5, 20], [5, 10, 5], [6, 6, 24], [6, 12, 6]];
const TSYLINDR_V_KULIU = [[3, 3, 4], [3, 2, 9], [6, 6, 8], [6, 4, 18], [6, 12, 2], [9, 9, 12], [9, 6, 27]];

function pereplavka(r: Vypadok): TrenZavdannia {
  const metal = r.vybir([['свинцевих', 'свинцеві', 'Свинцеву', 'Свинцевий'], ['мідних', 'мідні', 'Мідну', 'Мідний'], ['олов\'яних', 'олов\'яні', 'Олов\'яну', 'Олов\'яний']]);
  const vyd = r.vybir(['razom', 'narizno', 'zTila'] as const);
  if (vyd === 'zTila') {
    const zKonusa = r.shans();
    const [R, x, h] = r.vybir(zKonusa ? KONUS_V_KULIU : TSYLINDR_V_KULIU);
    const V = x * x * h;
    return {
      pytannia: `${metal[3]} ${zKonusa ? 'конус' : 'циліндр'} з радіусом основи $${x}$ см і висотою $${h}$ см переплавили в кулю. Знайди радіус кулі.`,
      vidpovid: R,
      odynytsi: 'см',
      pidkazka: 'Об\'єм металу не змінився. Знайди його, прирівняй до $\\frac{4}{3}\\pi R^3$ і знайди $R^3$.',
      rozviazok: zKonusa
        ? `$\\frac{4}{3}\\pi R^3 = \\frac{1}{3}\\pi \\cdot ${x}^2 \\cdot ${h}$. Помножимо на $3$ і скоротимо $\\pi$: $4R^3 = ${V}$, $R^3 = ${V} : 4 = ${R ** 3}$, $R = ${R}$ см.`
        : `$V = \\pi \\cdot ${x}^2 \\cdot ${h} = ${kPi(V)}$ см³. $\\frac{4}{3}\\pi R^3 = ${kPi(V)}$, тож $R^3 = 3 \\cdot ${V} : 4 = ${R ** 3}$, $R = ${R}$ см.`,
    };
  }
  const k = r.chyslo(2, 5);
  const x = r.chyslo(1, Math.floor(12 / k));
  const n = k ** 3;
  if (vyd === 'razom') {
    return {
      pytannia: `$${n}$ ${mnozh(n, 'однакову кульку', `однакові ${metal[1]} кульки`, `однакових ${metal[0]} кульок`)} радіуса $${x}$ см переплавили в одну кулю. Знайди її радіус.`,
      vidpovid: k * x,
      odynytsi: 'см',
      pidkazka: `Об'єм великої кулі в $${n}$ ${raziv(n)} більший. У скільки разів тоді більший її радіус?`,
      rozviazok: `Об'єм росте як куб радіуса: $${n} = ${k}^3$, тож радіус у $${k}$ ${raziv(k)} більший: $${k} \\cdot ${x} = ${k * x}$ см. Перевірка: $${n} \\cdot ${x}^3 = ${(k * x) ** 3}$ і $${k * x}^3 = ${(k * x) ** 3}$ ✓`,
    };
  }
  return {
    pytannia: `${metal[2]} кулю радіуса $${k * x}$ см переплавили на кульки радіуса $${x}$ см. Скільки кульок вийшло?`,
    vidpovid: n,
    pidkazka: 'Поділи об\'єм великої кулі на об\'єм маленької: $\\frac{4}{3}\\pi$ скоротиться, лишаться куби радіусів.',
    rozviazok: `$${k * x}^3 : ${x}^3 = ${(k * x) ** 3} : ${x ** 3} = ${n}$ ${mnozh(n, 'кулька', 'кульки', 'кульок')}. Радіус у $${k}$ ${raziv(k)} менший — кульок $${k}^3 = ${n}$ ✓`,
  };
}

const KULKY = [['Суцільна скляна кулька', 'скла', 25], ['Суцільна сталева куля', 'сталі', 78], ['Суцільна свинцева куля', 'свинцю', 113], ['Суцільна дубова куля', 'дуба', 7]] as const;

function masa(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [shcho, choho, gust] = r.vybir(KULKY);
    const x = r.chyslo(1, 6);
    const cherezD = r.shans();
    const V = (4 * 3.14 * x ** 3) / 3;
    const m = (V * gust) / 10;
    if (m < 5 || !bezSumniviv(m, 0.12)) continue;
    return {
      pytannia: `${shcho} має ${cherezD ? `діаметр $${2 * x}$` : `радіус $${x}$`} см. Маса $1$ см³ ${choho} — $${tdes(gust, 1)}$ г. Знайди масу кулі. Візьми $\\pi \\approx 3{,}14$ і округли до цілих грамів.`,
      malunok: kulia({ pidpysy: cherezD ? { d: `${2 * x} см` } : { r: `${x} см` } }),
      vidpovid: Math.round(m),
      odynytsi: 'г',
      pidkazka: 'Маса — це об\'єм, помножений на масу одного кубічного сантиметра.',
      rozviazok: `${cherezD ? `$r = ${2 * x} : 2 = ${x}$ см. ` : ''}$V \\approx \\frac{4}{3} \\cdot 3{,}14 \\cdot ${x}^3 \\approx ${tdes(Math.round(V * 100), 2)}$ см³. Маса: $${tdes(Math.round(V * 100), 2)} \\cdot ${tdes(gust, 1)} \\approx ${tdes(Math.round(m), 0)}$ г.`,
    };
  }
}

function farba(r: Vypadok): TrenZavdannia {
  for (;;) {
    if (r.shans()) {
      // Купол — півсфера: 2πR² м², витрата в грамах на м², відповідь у кілограмах.
      const [R, g] = [r.chyslo(3, 10), r.vybir([150, 200, 250, 300])];
      const S = 2 * 314 * R * R; // у сотих м²
      const kg10 = (S * g) / 10000;
      if (!bezSumniviv(kg10)) continue;
      return {
        pytannia: `Купол обсерваторії має форму півсфери радіуса $${R}$ м. На $1$ м² витрачають $${g}$ г фарби. Скільки кілограмів фарби треба на весь купол? Візьми $\\pi \\approx 3{,}14$ і округли до десятих.`,
        vidpovid: des(Math.round(kg10), 1),
        odynytsi: 'кг',
        pidkazka: 'Півсфера — половина поверхні кулі: $2\\pi R^2$. Грами переведи в кілограми.',
        rozviazok: `$S = \\frac{1}{2} \\cdot 4\\pi R^2 \\approx 2 \\cdot 3{,}14 \\cdot ${R}^2 = ${tdes(S, 2)}$ м². $${tdes(S, 2)} \\cdot ${tdes(g, 3)} ${znak(kg10, Math.round(kg10))} ${tdes(Math.round(kg10), 1)}$ кг.`,
      };
    }
    const [d, n, g] = [r.vybir([6, 7, 8, 10, 12]), r.vybir([50, 100, 200]), r.vybir([80, 100, 120, 150])];
    const S = 314 * d * d; // поверхня однієї кульки, соті см²
    const hramy = (S * n * g) / 1000000;
    if (!bezSumniviv(hramy)) continue;
    return {
      pytannia: `Майстерня фарбує $${n}$ ялинкових кульок діаметра $${d}$ см. На $1$ м² поверхні йде $${g}$ г фарби. Скільки грамів фарби треба? Візьми $\\pi \\approx 3{,}14$ і округли до цілих.`,
      vidpovid: Math.round(hramy),
      odynytsi: 'г',
      pidkazka: 'Знайди площу поверхні однієї кульки (радіус — половина діаметра), усіх кульок, а потім переведи: $1$ м² $= 10\\,000$ см².',
      rozviazok: `$r = ${tdes(d * 5, 1)}$ см, одна кулька — $4 \\cdot 3{,}14 \\cdot ${tdes(d * 5, 1)}^2 = ${tdes(S, 2)}$ см². Усі: $${tdes(S, 2)} \\cdot ${n} = ${tdes(S * n, 2)}$ см² $= ${tdes(S * n, 6)}$ м². Фарби: $${tdes(S * n, 6)} \\cdot ${g} ${znak(hramy, Math.round(hramy))} ${Math.round(hramy)}$ г.`,
    };
  }
}

/** Кульки занурили в циліндричну посудину: рівень води піднявся на x = n · 4r³ : (3R²). Беремо x із не більш як двома знаками. */
function voda(r: Vypadok): TrenZavdannia {
  for (;;) {
    const r10 = r.vybir([15, 30, 30, 60]);
    const R = r.chyslo(2, 12);
    const n = r.vybir([1, 1, 2, 3, 4, 5, 8, 10]);
    if (10 * R <= r10 || (n > 1 && r10 === 60)) continue;
    // Об'єм однієї кульки в десятих: 4 · r³ : 3; рівень у сотих сантиметра.
    const V10 = (4 * r10 ** 3) / 300;
    const x100 = (10 * V10 * n) / (R * R);
    if (Math.abs(x100 - Math.round(x100)) > 1e-9 || x100 < 20 || x100 > 900) continue;
    const [tr, tV, tnV, x] = [tdes(r10, 1), tdes(V10, 1), tdes(V10 * n, 1), Math.round(x100)];
    return {
      pytannia: `У циліндричну посудину з водою, внутрішній радіус якої $${R}$ см, занурили ${n === 1 ? `кульку радіуса $${tr}$ см` : `$${n}$ ${mnozh(n, 'однакову кульку', 'однакові кульки', 'однакових кульок')} радіуса $${tr}$ см`}. Вода повністю ${n === 1 ? 'її накрила' : 'їх накрила'}. На скільки сантиметрів піднявся рівень води?`,
      vidpovid: des(x, 2),
      odynytsi: 'см',
      pidkazka: `${n === 1 ? 'Кулька витіснила' : 'Кульки витіснили'} «шар» води — циліндр радіуса $${R}$ см. Прирівняй об'єми: $\\pi$ скоротиться.`,
      rozviazok: `Кулька: $\\frac{4}{3}\\pi \\cdot ${tr}^3 = ${tV}\\pi$ см³${n > 1 ? `, усі — $${n} \\cdot ${tV} = ${tnV}$, тобто $${tnV}\\pi$ см³` : ''}. Шар води: $\\pi \\cdot ${R}^2 \\cdot x = ${tnV}\\pi$, тож $x = ${tnV} : ${R * R} = ${tdes(x, 2)}$ см.`,
    };
  }
}

export default {
  rivni: ['площа поверхні й об\'єм', 'діаметр, радіус за площею, у скільки разів', 'деталі, переплавлення, маса, фарба'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([poverkhnia, poverkhnia, obiem, obiem, shchoShukaty, pereriz, uTsylindri])(r);
    if (riven === 2) return r.vybir([diametr, diametr, zaPloshcheiu, zaPloshcheiu, razy, vidnoshennia, tryTila])(r);
    return r.vybir([detal, detal, pereplavka, masa, farba, voda])(r);
  },
} satisfies Henerator;
