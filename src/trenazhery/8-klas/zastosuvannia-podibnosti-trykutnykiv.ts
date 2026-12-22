// Застосування подібності трикутників: висота за довжиною тіні, довжина тіні за висотою, вибір пропорції; дзеркало на
// землі, ширина річки, різні одиниці, трикутник на папері; жердина з висотою очей, лінійка на витягнутій руці, прямий кут
// книжки (висота до гіпотенузи), тінь від ліхтаря.
import { des, raziv, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { mistsevist, type Predmet } from '../mistsevist.ts';

const ABV = ['А', 'Б', 'В'];
/** Довжини рахуємо в сантиметрах, показуємо в метрах: 160 → «1,6». */
const m = (cm: number) => des(cm, 2);
const mm = (cm: number) => `${m(cm)} м`;
/** Множник k = k2 : 2 — «у 7 разів», «у 7,5 раза». */
const uRaziv = (k2: number) => (k2 % 2 ? `${des(k2 * 5, 1)} раза` : `${k2 / 2} ${raziv(k2 / 2)}`);
const k = (k2: number) => des(k2 * 5, 1);

interface Rich {
  vyd: Predmet;
  naz: string;
  rod: string;
  /** Звичайна висота, см. */
  min: number;
  max: number;
}
const RECHI: Rich[] = [
  { vyd: 'derevo', naz: 'дерево', rod: 'дерева', min: 500, max: 2500 },
  { vyd: 'derevo', naz: 'тополя', rod: 'тополі', min: 900, max: 3000 },
  { vyd: 'derevo', naz: 'дуб', rod: 'дуба', min: 700, max: 2500 },
  { vyd: 'budynok', naz: 'будинок', rod: 'будинку', min: 900, max: 3600 },
  { vyd: 'budynok', naz: 'вежа', rod: 'вежі', min: 1500, max: 4500 },
  { vyd: 'stovp', naz: 'ліхтар', rod: 'ліхтаря', min: 450, max: 1000 },
  { vyd: 'stovp', naz: 'щогла', rod: 'щогли', min: 600, max: 2500 },
];
const kruhle = (cm: number) => cm % 10 === 0;

/** Подібні прямокутні трикутники: малий (h, s) і великий (H, S) = (h, s) · k2 : 2. */
function para(r: Vypadok, vysoty: number[], vidstani: number[]) {
  for (;;) {
    const rich = r.vybir(RECHI);
    const h = r.vybir(vysoty);
    const s = r.vybir(vidstani);
    const k2 = r.chyslo(5, 40);
    const [H, S] = [(h * k2) / 2, (s * k2) / 2];
    if (h === s || h / s < 0.5 || h / s > 1.7 || H < rich.min || H > rich.max || !kruhle(H) || !kruhle(S)) continue;
    return { rich, h, s, H, S, k2 };
  }
}

// ——— Рівень 1 ———

const TINI = [100, 120, 150, 180, 200, 210, 240, 250, 300, 320];
/** Хто відкидає малу тінь: людина чи жердина. */
function tini(r: Vypadok) {
  const liudyna = r.shans(0.6);
  const p = para(r, liudyna ? [150, 160, 170, 180] : [100, 120, 150, 200], TINI);
  return { ...p, malyi: liudyna ? ('liudyna' as const) : ('zherdyna' as const), khto: liudyna ? 'Людина' : 'Жердина', rodKhto: liudyna ? 'людини' : 'жердини' };
}

function vysotaZaTinniu(r: Vypadok): TrenZavdannia {
  const { rich, h, s, H, S, k2, malyi, khto, rodKhto } = tini(r);
  return {
    pytannia: `${khto} заввишки ${mm(h)} відкидає тінь завдовжки ${mm(s)}. У той самий час тінь ${rich.rod} — ${mm(S)}. Яка висота ${rich.rod}?`,
    malunok: mistsevist({ stsena: 'tin', nakhyl: h / s, predmet: rich.vyd, nazva: rich.naz, malyi, pidpysy: { H: '?', S: mm(S), h: mm(h), s: mm(s) } }),
    vidpovid: m(H),
    odynytsi: 'м',
    pidkazka: `Трикутники подібні. У скільки разів тінь ${rich.rod} довша за тінь ${rodKhto}, у стільки ж разів більша й висота.`,
    rozviazok: `Тінь ${rich.rod} довша у ${m(S)} : ${m(s)} = ${uRaziv(k2)}. Висота більша в стільки ж разів: ${m(h)} · ${k(k2)} = ${m(H)} м.`,
  };
}

function tinZaVysotoiu(r: Vypadok): TrenZavdannia {
  const { rich, h, s, H, S, k2, malyi, khto, rodKhto } = tini(r);
  return {
    pytannia: `${khto} заввишки ${mm(h)} відкидає тінь завдовжки ${mm(s)}. Висота ${rich.rod} — ${mm(H)}. Яка завдовжки тінь ${rich.rod} в цей самий час?`,
    malunok: mistsevist({ stsena: 'tin', nakhyl: h / s, predmet: rich.vyd, nazva: rich.naz, malyi, pidpysy: { H: mm(H), S: '?', h: mm(h), s: mm(s) } }),
    vidpovid: m(S),
    odynytsi: 'м',
    pidkazka: `Порівняй висоти: у скільки разів висота ${rich.rod} більша за висоту ${rodKhto}?`,
    rozviazok: `Висота більша у ${m(H)} : ${m(h)} = ${uRaziv(k2)}. Тінь довша в стільки ж разів: ${m(s)} · ${k(k2)} = ${m(S)} м.`,
  };
}

/** «Тінь жердини вдвічі довша за жердину» — те саме для вежі. */
function tinUdvichi(r: Vypadok): TrenZavdannia {
  const rich = r.vybir(RECHI);
  const [slovo, num, d] = r.vybir([
    ['удвічі', 2, 1],
    ['утричі', 3, 1],
    ['у 1,5 раза', 3, 2],
    ['у 2,5 раза', 5, 2],
  ] as [string, number, number][]);
  const dovsha = r.shans();
  for (;;) {
    const H = r.chyslo(Math.ceil(rich.min / 100), Math.floor(rich.max / 100)) * 100;
    const S = dovsha ? (H * num) / d : (H * d) / num;
    if (!Number.isInteger(S) || S % 50 || H === S) continue;
    const diia = dovsha ? `${m(S)} : ${des((num * 10) / d, 1)}` : `${m(S)} · ${des((num * 10) / d, 1)}`;
    return {
      pytannia: `Тінь прямовисної жердини ${slovo} ${dovsha ? 'довша' : 'коротша'} за саму жердину. У цей час тінь ${rich.rod} — ${mm(S)}. Яка висота ${rich.rod}?`,
      vidpovid: m(H),
      odynytsi: 'м',
      pidkazka: `Промені падають під тим самим кутом, тож і тінь ${rich.rod} ${slovo} ${dovsha ? 'довша' : 'коротша'} за ${rich.vyd === 'derevo' ? 'дерево' : 'висоту'}.`,
      rozviazok: `Тінь ${rich.rod} теж ${slovo} ${dovsha ? 'довша' : 'коротша'} за висоту. Отже, висота ${diia} = ${m(H)} м.`,
    };
  }
}

/** Яка пропорція правильна? */
function yakaProportsiia(r: Vypadok): TrenZavdannia {
  const { rich, h, s, S, malyi, khto } = tini(r);
  const [a, b, c] = [m(h), m(s), m(S)];
  const pravylna = r.vybir([`x : ${a} = ${c} : ${b}`, `x : ${c} = ${a} : ${b}`]);
  const hybni = r.peremishaty([`x : ${a} = ${b} : ${c}`, `x : ${b} = ${c} : ${a}`, `x : ${c} = ${b} : ${a}`]).slice(0, 2);
  const vsi = r.peremishaty([pravylna, ...hybni]);
  return {
    pytannia: `${khto} заввишки ${mm(h)} відкидає тінь ${mm(s)}, а тінь ${rich.rod} — ${mm(S)}. Висоту ${rich.rod} позначили x. Яка пропорція правильна?\n${vsi.map((v, i) => `${ABV[i]}) ${v}`).join('\n')}`,
    malunok: mistsevist({ stsena: 'tin', nakhyl: h / s, predmet: rich.vyd, nazva: rich.naz, malyi, pidpysy: { H: '?', S: mm(S), h: mm(h), s: mm(s) } }),
    vidpovid: ABV[vsi.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: 'Висота більшого відноситься до висоти меншого так само, як тінь більшого до тіні меншого. Перевір порядок у кожному відношенні.',
    rozviazok: `В обох частинах — той самий порядок. Висоти відносяться так, як тіні: x : ${a} = ${c} : ${b}, або, якщо переставити середні члени, x : ${c} = ${a} : ${b}.`,
  };
}

// ——— Рівень 2 ———

const OCHI = [140, 150, 160, 170];
function dzerkaloVysota(r: Vypadok): TrenZavdannia {
  const { rich, h, s, H, S, k2 } = para(r, OCHI, [100, 120, 150, 180, 200, 240, 250, 300]);
  return {
    pytannia: `Дзеркало лежить на землі. Людина відійшла від нього на ${mm(s)} і побачила в ньому верхівку ${rich.rod}. Очі людини — на висоті ${mm(h)}, від дзеркала до ${rich.rod} — ${mm(S)}. Яка висота ${rich.rod}?`,
    malunok: mistsevist({ stsena: 'dzerkalo', nakhyl: h / s, predmet: rich.vyd, nazva: rich.naz, pidpysy: { H: '?', S: mm(S), h: mm(h), s: mm(s) } }),
    vidpovid: m(H),
    odynytsi: 'м',
    pidkazka: 'Кути біля дзеркала рівні, ще по одному куту — прямі. Тож трикутники подібні. У скільки разів більша відстань від дзеркала?',
    rozviazok: `Трикутники подібні за двома кутами. ${m(S)} : ${m(s)} = ${k(k2)}, тож висота більша за висоту очей у ${uRaziv(k2)}: ${m(h)} · ${k(k2)} = ${m(H)} м.`,
  };
}
function dzerkaloVidstan(r: Vypadok): TrenZavdannia {
  const { rich, h, s, H, S, k2 } = para(r, OCHI, [100, 120, 150, 180, 200, 240, 250, 300]);
  return {
    pytannia: `Висота ${rich.rod} — ${mm(H)}. Людина стоїть за ${mm(s)} від дзеркала, що лежить на землі, і бачить у ньому верхівку ${rich.rod}. Її очі — на висоті ${mm(h)}. Яка відстань від дзеркала до ${rich.rod}?`,
    malunok: mistsevist({ stsena: 'dzerkalo', nakhyl: h / s, predmet: rich.vyd, nazva: rich.naz, pidpysy: { H: mm(H), S: '?', h: mm(h), s: mm(s) } }),
    vidpovid: m(S),
    odynytsi: 'м',
    pidkazka: `У скільки разів ${rich.naz} вище за очі людини? У стільки ж разів далі від дзеркала.`,
    rozviazok: `Трикутники подібні. ${m(H)} : ${m(h)} = ${k(k2)}, тож відстань більша в стільки ж разів: ${m(s)} · ${k(k2)} = ${m(S)} м.`,
  };
}

function shyrynaRichky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const cd = r.chyslo(4, 20);
    const de = r.chyslo(4, 24);
    const k2 = r.chyslo(3, 12);
    const [bc, ab] = [(cd * k2) / 2, (de * k2) / 2];
    if (!Number.isInteger(bc) || !Number.isInteger(ab) || cd === de || de / cd < 0.5 || de / cd > 1.7 || ab < 15 || ab > 90 || bc > 80) continue;
    return {
      pytannia: `Щоб знайти ширину річки AB, уздовж берега відклали BC = ${bc} м і CD = ${cd} м. Потім пішли від берега під прямим кутом до точки E, з якої C і A видно на одній прямій. DE = ${de} м. Яка ширина річки?`,
      malunok: mistsevist({ stsena: 'richka', nakhyl: de / cd, pidpysy: { H: '?', S: `${bc} м`, h: `${de} м`, s: `${cd} м` } }),
      vidpovid: ab,
      odynytsi: 'м',
      pidkazka: 'Кути при точці C вертикальні, кути B і D прямі. Які сторони відповідні: AB і DE, BC і …?',
      rozviazok: `△ABC ∼ △EDC за двома кутами. ${bc} : ${cd} = ${k(k2)}, тож і AB більша за DE у ${uRaziv(k2)}: ${de} · ${k(k2)} = ${ab} м.`,
    };
  }
}

/** Мала висота й тінь — у сантиметрах, велика тінь — у метрах. */
function rizniOdynytsi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const rich = r.vybir(RECHI);
    const h = r.vybir([40, 50, 60, 75, 80, 90]);
    const s = r.vybir([30, 40, 50, 60, 75, 80, 90, 100, 120]);
    const S = r.chyslo(6, 60) * 50;
    const H = (S * h) / s;
    if (h === s || h / s < 0.5 || h / s > 1.7 || !Number.isInteger(H) || !kruhle(H) || H < rich.min || H > rich.max) continue;
    return {
      pytannia: `Кілочок заввишки ${h} см відкидає тінь ${s} см. У той самий час тінь ${rich.rod} — ${mm(S)}. Яка висота ${rich.rod} в метрах?`,
      malunok: mistsevist({ stsena: 'tin', nakhyl: h / s, predmet: rich.vyd, nazva: rich.naz, malyi: 'zherdyna', pidpysy: { H: '?', S: mm(S), h: `${h} см`, s: `${s} см` } }),
      vidpovid: m(H),
      odynytsi: 'м',
      pidkazka: `Відношення ${h} : ${s} не залежить від одиниць. Висота ${rich.rod} відноситься до довжини тіні так само, лише в метрах.`,
      rozviazok: `Висота відноситься до тіні, як ${h} : ${s}. Тінь — ${m(S)} м, тож висота ${m(S)} · ${h} : ${s} = ${m(H)} м.`,
    };
  }
}

/** Недоступна точка: подібний трикутник на папері. */
function trykutnykNaPaperi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a1 = r.chyslo(3, 9); // A₁B₁ у сантиметрах
    const c1 = r.krim(4, 14, [a1]);
    const q = r.vybir([5, 8, 10, 12, 15, 20]); // скільки метрів в одному сантиметрі
    if (c1 > 2 * a1 || a1 > 2 * c1) continue;
    const [AB, AC] = [a1 * q, c1 * q];
    const [tsil, de] = r.vybir([
      ['острова на озері', 'На березі'],
      ['човна на річці', 'На березі'],
      ['дерева на тому боці яру', 'На краю яру'],
    ]);
    return {
      pytannia: `До ${tsil} (точка C) не підійти. ${de} відклали AB = ${AB} м і виміряли кути A і B. На папері накреслили трикутник A₁B₁C₁ з такими самими кутами: A₁B₁ = ${a1} см, A₁C₁ = ${c1} см. Знайди відстань AC у метрах.`,
      vidpovid: AC,
      odynytsi: 'м',
      pidkazka: 'Кути однакові, тож трикутники подібні. Скільки метрів на місцевості припадає на 1 см на папері?',
      rozviazok: `Трикутники подібні за двома кутами. На 1 см припадає ${AB} : ${a1} = ${q} м. AC дорівнює ${c1} · ${q} = ${AC} м.`,
    };
  }
}

// ——— Рівень 3 ———

/** Людина дивиться повз верх жердини: до знайденої висоти треба додати висоту очей. */
function zherdyna(r: Vypadok): TrenZavdannia {
  for (;;) {
    const rich = r.vybir(RECHI);
    const e = r.vybir([150, 160, 170]);
    const riznytsia = r.vybir([40, 50, 60, 80, 90, 100, 120, 130, 150]);
    const s = r.vybir([100, 120, 150, 200, 250, 300]);
    const kr = r.chyslo(4, 20);
    const h = e + riznytsia;
    const [S, H] = [s * kr, e + riznytsia * kr];
    if (h < 200 || h > 300 || riznytsia / s < 0.3 || riznytsia / s > 0.62 || H < rich.min || H > rich.max || S > 4000) continue;
    return {
      pytannia: `Людина стоїть за ${mm(s)} від жердини заввишки ${mm(h)} і за ${mm(S)} від ${rich.rod}. Верх жердини й верхівка ${rich.rod} для неї — на одній прямій. Очі людини — на висоті ${mm(e)}. Яка висота ${rich.rod}?`,
      malunok: mistsevist({ stsena: 'zherdyna', nakhyl: riznytsia / s, predmet: rich.vyd, nazva: rich.naz, pidpysy: { H: '?', S: mm(S), h: mm(h), s: mm(s), e: mm(e) } }),
      vidpovid: m(H),
      odynytsi: 'м',
      pidkazka: 'Подібні трикутники — над пунктирною лінією на рівні очей. На скільки жердина вища за очі? Наприкінці не забудь додати висоту очей.',
      rozviazok: `Жердина вища за очі на ${m(h)} − ${m(e)} = ${m(riznytsia)} м. ${m(S)} : ${m(s)} = ${kr}, тож верхівка вища за очі на ${m(riznytsia)} · ${kr} = ${m(riznytsia * kr)} м. Уся висота: ${m(riznytsia * kr)} + ${m(e)} = ${m(H)} м.`,
    };
  }
}

/** Лінійка на витягнутій руці закриває предмет. */
function liniika(r: Vypadok): TrenZavdannia {
  for (;;) {
    const rich = r.vybir(RECHI.filter((x) => x.vyd !== 'stovp'));
    const s = r.vybir([50, 60]);
    const h = r.chyslo(8, 30);
    const S = r.chyslo(3, 14) * 500;
    const H = (S * h) / s;
    if (!Number.isInteger(H) || !kruhle(H) || H < rich.min || H > rich.max || h / s < 0.2) continue;
    return {
      pytannia: `Лінійку тримають прямовисно за ${s} см від ока. Предмет (${rich.naz}) закриває на ній рівно ${h} см. Від ока до ${rich.rod} — ${mm(S)}. Яка висота ${rich.rod} в метрах?`,
      malunok: mistsevist({ stsena: 'liniika', nakhyl: H / S, predmet: rich.vyd, nazva: rich.naz, pidpysy: { H: '?', S: mm(S), h: `${h} см`, s: `${s} см` } }),
      vidpovid: m(H),
      odynytsi: 'м',
      pidkazka: `Лінійка паралельна предмету, тож трикутники з вершиною в оці подібні. Висота відноситься до ${m(S)} м, як ${h} до ${s}.`,
      rozviazok: `Висота відноситься до відстані, як ${h} : ${s}. Отже, вона дорівнює ${m(S)} · ${h} : ${s} = ${m(H)} м.`,
    };
  }
}

/** Прямий кут книжки: відстань до дерева — висота до гіпотенузи. Очі e, відстань d: d² ділиться на e. */
const KNYZHKA: [number, number][] = [
  [160, 240], [160, 320], [160, 360], [160, 400], [160, 440], [160, 480], [160, 560],
  [150, 300], [150, 450], [150, 600], [180, 300], [180, 360], [180, 420], [180, 480], [180, 540], [180, 600],
  [140, 280], [140, 420], [140, 560], [170, 340], [170, 510], [125, 250], [125, 500],
];
function knyzhka(r: Vypadok): TrenZavdannia {
  const [e, d] = r.vybir(KNYZHKA);
  const x = (d * d) / e;
  const H = e + x;
  return {
    pytannia: `Кут книжки приклали до ока: одна її сторона спрямована на верхівку дерева, друга — на його основу. Очі — на висоті ${mm(e)}, до дерева — ${mm(d)}. Яка висота дерева?`,
    malunok: mistsevist({ stsena: 'knyzhka', nakhyl: d / e, pidpysy: { H: '?', S: mm(d), e: mm(e) } }),
    vidpovid: m(H),
    odynytsi: 'м',
    pidkazka: `Кут книжки прямий, тож відстань ${mm(d)} — висота прямокутного трикутника, проведена до гіпотенузи. Вона — середнє пропорційне між частинами дерева нижче й вище за рівень очей.`,
    rozviazok: `Нехай над рівнем очей x м. Тоді ${m(d)} · ${m(d)} = ${m(e)} · x, тож x дорівнює ${des(d * d, 4)} : ${m(e)} = ${m(x)}. Уся висота: ${m(x)} + ${m(e)} = ${m(H)} м.`,
  };
}

/** Ліхтар H, людина h, відстань d між ними, тінь x: x : (x + d) = h : H. */
const LIKHTARI: [number, number, number, number][] = [
  // H, h, чисельник і знаменник відношення x : d = h : (H − h)
  [600, 180, 3, 7], [500, 150, 3, 7], [450, 150, 1, 2], [480, 160, 1, 2], [640, 160, 1, 3], [800, 160, 1, 4],
  [720, 180, 1, 3], [540, 180, 1, 2], [510, 170, 1, 2], [400, 160, 2, 3], [450, 180, 2, 3], [750, 150, 1, 4], [680, 170, 1, 3],
];
function likhtar(r: Vypadok): TrenZavdannia {
  const [H, h, u, v] = r.vybir(LIKHTARI);
  const q = r.vybir([50, 100, 150, 200].filter((t) => u * t >= 100 && v * t <= 1000 && u * t <= 450));
  const [x, d] = [u * q, v * q];
  const S = x + d;
  if (x === h || r.shans())
    return {
      pytannia: `Ліхтар висить на висоті ${mm(H)}. Людина заввишки ${mm(h)} стоїть за ${mm(d)} від стовпа. Яка завдовжки її тінь?`,
      malunok: mistsevist({ stsena: 'likhtar', nakhyl: h / H, pidpysy: { H: mm(H), h: mm(h), d: mm(d), s: '?' } }),
      vidpovid: m(x),
      odynytsi: 'м',
      pidkazka: `Познач тінь x. Великий трикутник має основу x + ${m(d)}, малий — x. Їхні висоти — ${mm(H)} і ${mm(h)}.`,
      rozviazok: `Нехай тінь — x м. Трикутники подібні: x : (x + ${m(d)}) = ${m(h)} : ${m(H)}. Тоді ${m(H)}x = ${m(h)}x + ${des(h * d, 4)}, звідси ${m(H - h)}x = ${des(h * d, 4)}, x дорівнює ${des(h * d, 4)} : ${m(H - h)} = ${m(x)}.`,
    };
  return {
    pytannia: `Людина заввишки ${mm(h)} стоїть за ${mm(d)} від ліхтаря й відкидає тінь ${mm(x)}. На якій висоті висить ліхтар?`,
    malunok: mistsevist({ stsena: 'likhtar', nakhyl: h / H, pidpysy: { H: '?', h: mm(h), d: mm(d), s: mm(x) } }),
    vidpovid: m(H),
    odynytsi: 'м',
    pidkazka: 'Основа великого трикутника — від стовпа до кінця тіні: відстань до людини разом з її тінню.',
    rozviazok: `Від стовпа до кінця тіні ${m(d)} + ${m(x)} = ${m(S)} м. Трикутники подібні, тож висота ліхтаря ${m(h)} · ${m(S)} : ${m(x)} = ${m(H)} м.`,
  };
}

export default {
  rivni: ['висота за довжиною тіні', 'дзеркало, ширина річки, різні одиниці', 'висота очей, лінійка, ліхтар, кут книжки'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([vysotaZaTinniu, vysotaZaTinniu, tinZaVysotoiu, tinUdvichi, yakaProportsiia])(r);
    if (riven === 2) return r.vybir([dzerkaloVysota, dzerkaloVysota, dzerkaloVidstan, shyrynaRichky, shyrynaRichky, rizniOdynytsi, trykutnykNaPaperi])(r);
    return r.vybir([zherdyna, liniika, knyzhka, likhtar])(r);
  },
} satisfies Henerator;
