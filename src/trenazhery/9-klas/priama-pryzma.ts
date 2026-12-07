// Пряма призма. Площа поверхні та об'єм (Істер, геометрія 9, § 29): куб і прямокутний паралелепіпед, пряма трикутна
// призма з прямокутним трикутником в основі, скільки граней, ребер і вершин у n-кутної призми; повна поверхня
// (не забути дві основи), правильна призма, ромб в основі; прикладні задачі: шпалери, пакет соку, акваріум, трапеція.
import { mnozh, skilky, tdes, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { paralelepiped, pravylnyi, pryzma } from '../prostir.ts';

const TRIIKY: [number, number, number][] = [];
for (let a = 3; a <= 24; a++) for (let b = a + 1; b <= 40; b++) {
  const c = Math.round(Math.hypot(a, b));
  if (c * c === a * a + b * b && c <= 41) TRIIKY.push([a, b, c]);
}
/** Пропорції для малюнка: довжини в межах від 1 до 2, щоб фігура не була надто видовженою. */
const proportsii = (xs: number[]) => {
  const mx = Math.max(...xs);
  return xs.map((x) => Math.max(0.55, x / mx) * 1.6);
};

// ——— Рівень 1 ———

function kub(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(2, 12);
  const [od, shcho] = r.shans() ? ['см', 'S'] : ['см', 'V'];
  return {
    pytannia: `Ребро куба дорівнює $${a}$ ${od}. Знайди ${shcho === 'S' ? 'площу його повної поверхні' : 'його об\'єм'}.`,
    malunok: paralelepiped({ a: 1, b: 1, c: 1, pidpysy: { AB: `${a} ${od}` } }),
    vidpovid: shcho === 'S' ? 6 * a * a : a ** 3,
    odynytsi: shcho === 'S' ? 'см²' : 'см³',
    pidkazka: shcho === 'S' ? 'У куба $6$ однакових граней-квадратів.' : 'Куб — призма: площа основи помножена на висоту.',
    rozviazok: shcho === 'S' ? `$S = 6 \\cdot ${a}^2 = 6 \\cdot ${a * a} = ${6 * a * a}$ см².` : `$V = ${a}^2 \\cdot ${a} = ${a ** 3}$ см³.`,
  };
}

function korobka(r: Vypadok): TrenZavdannia {
  const [a, b, c] = r.rizni(3, 2, 12);
  const [pa, pb, pc] = proportsii([a, b, c]);
  const shcho = r.vybir(['V', 'Sb', 'S'] as const);
  const Sb = 2 * (a + b) * c;
  const vid = shcho === 'V' ? a * b * c : shcho === 'Sb' ? Sb : Sb + 2 * a * b;
  return {
    pytannia: `Виміри прямокутного паралелепіпеда $AB = ${a}$ см, $AD = ${b}$ см, $AA_1 = ${c}$ см. Знайди ${shcho === 'V' ? 'його об\'єм' : shcho === 'Sb' ? 'площу бічної поверхні (основа — $ABCD$)' : 'площу повної поверхні'}.`,
    malunok: paralelepiped({ a: pa, b: pb * 0.7, c: pc * 0.8, pidpysy: { AB: `${a} см`, AD: `${b} см`, AA1: `${c} см` } }),
    vidpovid: vid,
    odynytsi: shcho === 'V' ? 'см³' : 'см²',
    pidkazka: shcho === 'V' ? 'Об\'єм — площа основи, помножена на висоту.' : shcho === 'Sb' ? 'Бічна поверхня — 4 бічні грані: периметр основи, помножений на висоту.' : 'Повна поверхня — бічна поверхня і ще дві основи.',
    rozviazok:
      shcho === 'V'
        ? `$V = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$ см³.`
        : shcho === 'Sb'
          ? `$P = 2 \\cdot (${a} + ${b}) = ${2 * (a + b)}$ см, $S = ${2 * (a + b)} \\cdot ${c} = ${Sb}$ см².`
          : `Бічна поверхня $2 \\cdot (${a} + ${b}) \\cdot ${c} = ${Sb}$ см², дві основи $2 \\cdot ${a} \\cdot ${b} = ${2 * a * b}$ см², разом $${Sb} + ${2 * a * b} = ${vid}$ см².`,
  };
}

function trykutna(r: Vypadok): TrenZavdannia {
  const [p, q, s] = r.vybir(TRIIKY);
  const h = r.chyslo(3, 20);
  const shcho = r.shans() ? 'V' : 'Sb';
  const [pp, pq] = proportsii([p, q]);
  return {
    pytannia: `В основі прямої призми $ABCA_1B_1C_1$ — прямокутний трикутник $ABC$ з катетами $AB = ${p}$ см і $AC = ${q}$ см, гіпотенуза $BC = ${s}$ см. Бічне ребро дорівнює $${h}$ см. Знайди ${shcho === 'V' ? 'об\'єм призми' : 'площу бічної поверхні призми'}.`,
    malunok: pryzma({ osnova: [[0, 0], [pp, 0], [0, pq * 0.9]], h: 1.3, osnovy: shcho === 'V', pidpysy: { AB: `${p} см`, AC: `${q} см`, AA1: `${h} см` } }),
    vidpovid: shcho === 'V' ? (p * q * h) / 2 : (p + q + s) * h,
    odynytsi: shcho === 'V' ? 'см³' : 'см²',
    pidkazka: shcho === 'V' ? 'Площа основи — половина добутку катетів. Об\'єм — площа основи, помножена на висоту.' : 'Бічна поверхня — периметр основи, помножений на висоту (бічне ребро).',
    rozviazok: shcho === 'V'
      ? `$S_{\\text{осн}} = ${p} \\cdot ${q} : 2 = ${(p * q) / 2}$ см², $V = ${(p * q) / 2} \\cdot ${h} = ${(p * q * h) / 2}$ см³.`
      : `$P = ${p} + ${q} + ${s} = ${p + q + s}$ см, $S_{\\text{бічн}} = ${p + q + s} \\cdot ${h} = ${(p + q + s) * h}$ см².`,
  };
}

function lichba(r: Vypadok): TrenZavdannia {
  const n = r.chyslo(3, 10);
  const shcho = r.vybir(['граней', 'ребер', 'вершин'] as const);
  const vid = shcho === 'граней' ? n + 2 : shcho === 'ребер' ? 3 * n : 2 * n;
  const nazvy: Record<number, string> = { 3: 'трикутна', 4: 'чотирикутна', 5: "п'ятикутна", 6: 'шестикутна', 7: 'семикутна', 8: 'восьмикутна', 9: "дев'ятикутна", 10: 'десятикутна' };
  return {
    pytannia: `Скільки ${shcho} у ${nazvy[n].replace(/а$/, 'ої')} призми?`,
    malunok: n <= 8 ? pryzma({ osnova: pravylnyi(n), h: 1.5, bezNazv: true }) : undefined,
    vidpovid: vid,
    pidkazka: `Основа — ${n}-кутник: у ньому $${n}$ ${mnozh(n, 'сторона', 'сторони', 'сторін')} і $${n}$ ${mnozh(n, 'вершина', 'вершини', 'вершин')}. А основ дві.`,
    rozviazok:
      shcho === 'граней'
        ? `$${n}$ ${mnozh(n, 'бічна грань', 'бічні грані', 'бічних граней')} і $2$ основи: $${n} + 2 = ${vid}$.`
        : shcho === 'ребер'
          ? `По $${n}$ ${mnozh(n, 'ребро', 'ребра', 'ребер')} у кожній основі і $${n}$ ${mnozh(n, 'бічне', 'бічні', 'бічних')}: $${n} \\cdot 3 = ${vid}$.`
          : `По $${n}$ ${mnozh(n, 'вершина', 'вершини', 'вершин')} у кожній основі: $${n} \\cdot 2 = ${vid}$.`,
  };
}

// ——— Рівень 2 ———

function povnaTrykutna(r: Vypadok): TrenZavdannia {
  const [p, q, s] = r.vybir(TRIIKY);
  const h = r.chyslo(3, 20);
  const Sb = (p + q + s) * h;
  const [pp, pq] = proportsii([p, q]);
  return {
    pytannia: `В основі прямої призми — прямокутний трикутник з катетами $${p}$ см і $${q}$ см та гіпотенузою $${s}$ см. Висота призми $${h}$ см. Знайди площу повної поверхні призми.`,
    malunok: pryzma({ osnova: [[0, 0], [pp, 0], [0, pq * 0.9]], h: 1.3, osnovy: true, pidpysy: { AB: `${p} см`, AC: `${q} см`, BC: `${s} см`, AA1: `${h} см` } }),
    vidpovid: Sb + p * q,
    odynytsi: 'см²',
    pidkazka: 'Повна поверхня — бічна поверхня і дві основи. Не забудь про другу основу!',
    rozviazok: `$S_{\\text{бічн}} = (${p} + ${q} + ${s}) \\cdot ${h} = ${Sb}$ см², $S_{\\text{осн}} = ${p} \\cdot ${q} : 2 = ${(p * q) / 2}$ см². $S_{\\text{п.п.}} = ${Sb} + 2 \\cdot ${(p * q) / 2} = ${Sb + p * q}$ см².`,
  };
}

function hipotenuza(r: Vypadok): TrenZavdannia {
  const [p, q, s] = r.vybir(TRIIKY);
  const [dano, shukane] = r.shans() ? [p, q] : [q, p];
  const h = r.chyslo(3, 20);
  const shcho = r.shans() ? 'V' : 'Sb';
  return {
    pytannia: `В основі прямої призми — прямокутний трикутник з гіпотенузою $${s}$ см і катетом $${dano}$ см. Висота призми $${h}$ см. Знайди ${shcho === 'V' ? 'об\'єм призми' : 'площу бічної поверхні призми'}.`,
    vidpovid: shcho === 'V' ? (p * q * h) / 2 : (p + q + s) * h,
    odynytsi: shcho === 'V' ? 'см³' : 'см²',
    pidkazka: 'Спочатку знайди другий катет за теоремою Піфагора.',
    rozviazok: `Другий катет $\\sqrt{${s}^2 - ${dano}^2} = ${shukane}$ см. ${shcho === 'V'
      ? `$S_{\\text{осн}} = ${p} \\cdot ${q} : 2 = ${(p * q) / 2}$ см², $V = ${(p * q) / 2} \\cdot ${h} = ${(p * q * h) / 2}$ см³.`
      : `$P = ${p} + ${q} + ${s} = ${p + q + s}$ см, $S_{\\text{бічн}} = ${p + q + s} \\cdot ${h} = ${(p + q + s) * h}$ см².`}`,
  };
}

function pravylna(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(2, 12);
  const h = r.krim(3, 20, [a]);
  const n = r.vybir([3, 4, 6]);
  const nazva = n === 3 ? 'трикутної' : n === 4 ? 'чотирикутної' : 'шестикутної';
  const shcho = n === 4 ? r.vybir(['Sb', 'S', 'V'] as const) : 'Sb';
  const vid = shcho === 'Sb' ? n * a * h : shcho === 'S' ? 4 * a * h + 2 * a * a : a * a * h;
  return {
    pytannia: `Сторона основи правильної ${nazva} призми дорівнює $${a}$ см, бічне ребро — $${h}$ см. Знайди ${shcho === 'Sb' ? 'площу бічної поверхні' : shcho === 'S' ? 'площу повної поверхні' : 'об\'єм'} призми.`,
    malunok: pryzma({ osnova: pravylnyi(n), h: 1.6, bezNazv: true }),
    vidpovid: vid,
    odynytsi: shcho === 'V' ? 'см³' : 'см²',
    pidkazka: `Правильна призма — пряма, і в основі в неї правильний многокутник: усі ${n === 3 ? 'три сторони' : n === 4 ? 'чотири сторони' : 'шість сторін'} основи рівні.`,
    rozviazok:
      shcho === 'Sb'
        ? `$P = ${n} \\cdot ${a} = ${n * a}$ см, $S_{\\text{бічн}} = ${n * a} \\cdot ${h} = ${n * a * h}$ см².`
        : shcho === 'S'
          ? `В основі квадрат: $S_{\\text{бічн}} = 4 \\cdot ${a} \\cdot ${h} = ${4 * a * h}$ см², $S_{\\text{осн}} = ${a}^2 = ${a * a}$ см², $S_{\\text{п.п.}} = ${4 * a * h} + 2 \\cdot ${a * a} = ${vid}$ см².`
          : `В основі квадрат: $V = ${a}^2 \\cdot ${h} = ${vid}$ см³.`,
  };
}

function romb(r: Vypadok): TrenZavdannia {
  const [x, y, s] = r.vybir(TRIIKY.filter(([a, b]) => a <= 15 && b <= 20));
  const [d1, d2] = [2 * x, 2 * y];
  const h = r.chyslo(3, 20);
  const shcho = r.shans() ? 'V' : 'S';
  const So = (d1 * d2) / 2;
  return {
    pytannia: `В основі прямої призми лежить ромб з діагоналями $${d1}$ см і $${d2}$ см. Бічне ребро призми $${h}$ см. Знайди ${shcho === 'V' ? 'об\'єм' : 'площу повної поверхні'} призми.`,
    malunok: pryzma({ osnova: [[-0.9, 0], [0, -0.75], [0.9, 0], [0, 0.75]], h: 1.4, osnovy: true, bezNazv: true }),
    vidpovid: shcho === 'V' ? So * h : 4 * s * h + 2 * So,
    odynytsi: shcho === 'V' ? 'см³' : 'см²',
    pidkazka: shcho === 'V' ? 'Площа ромба — половина добутку діагоналей.' : 'Діагоналі ромба перпендикулярні й діляться навпіл: сторону знайди з прямокутного трикутника з катетами — половинами діагоналей.',
    rozviazok: shcho === 'V'
      ? `$S_{\\text{осн}} = ${d1} \\cdot ${d2} : 2 = ${So}$ см², $V = ${So} \\cdot ${h} = ${So * h}$ см³.`
      : `Сторона ромба $\\sqrt{${x}^2 + ${y}^2} = ${s}$ см. $S_{\\text{бічн}} = 4 \\cdot ${s} \\cdot ${h} = ${4 * s * h}$ см², $S_{\\text{осн}} = ${d1} \\cdot ${d2} : 2 = ${So}$ см², $S_{\\text{п.п.}} = ${4 * s * h} + 2 \\cdot ${So} = ${4 * s * h + 2 * So}$ см².`,
  };
}

function vsiRivni(r: Vypadok): TrenZavdannia {
  const a = 2 * r.chyslo(1, 7);
  return {
    pytannia: `У прямій чотирикутній призмі всі ребра рівні, а в основі — ромб з гострим кутом $30°$. Площа бічної поверхні дорівнює $${4 * a * a}$ см². Знайди об'єм призми.`,
    vidpovid: a ** 3 / 2,
    odynytsi: 'см³',
    pidkazka: 'Бічна поверхня — $4$ рівні квадрати. Площа ромба зі стороною $a$ і кутом $30°$ дорівнює $a^2 \\sin 30°$.',
    rozviazok: `Одна бічна грань — квадрат площею $${4 * a * a} : 4 = ${a * a}$ см², тож ребро $${a}$ см. $S_{\\text{осн}} = ${a}^2 \\cdot \\frac{1}{2} = ${(a * a) / 2}$ см², $V = ${(a * a) / 2} \\cdot ${a} = ${a ** 3 / 2}$ см³.`,
  };
}

function vysota(r: Vypadok): TrenZavdannia {
  const So = r.chyslo(6, 60);
  const h = r.chyslo(3, 25);
  return {
    pytannia: `Об'єм прямої призми дорівнює $${So * h}$ см³, а площа її основи — $${So}$ см². Знайди висоту призми.`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: 'Об\'єм — площа основи, помножена на висоту. Невідомий множник — ділимо.',
    rozviazok: `$h = ${So * h} : ${So} = ${h}$ см. Перевірка: $${So} \\cdot ${h} = ${So * h}$.`,
  };
}

// ——— Рівень 3: прикладні задачі ———

function shpalery(r: Vypadok): TrenZavdannia {
  for (;;) {
    // Розміри в сантиметрах.
    const [L, W] = [r.vybir([300, 350, 400, 450, 500]), r.vybir([250, 300, 350, 400])];
    const H = r.vybir([250, 260, 270, 280, 300]);
    const [dh, dw] = [200, r.vybir([80, 90])];
    const [vh, vw] = r.vybir([[100, 120], [150, 120], [140, 150]]);
    if (W >= L) continue;
    // Площі в десятих квадратного метра: 1 м² = 10 000 см², тож ділимо на 1000.
    const Sb = (2 * (L + W) * H) / 1000;
    const [Sd, Sv] = [(dh * dw) / 1000, (vh * vw) / 1000];
    const S = Sb - Sd - Sv;
    const rulony = Math.ceil(S / 53);
    if (S % 53 === 0 || S / 53 - Math.floor(S / 53) > 0.92) continue;
    // Довжини — у десятих метра (см : 10), площі — у десятих квадратного метра.
    const m = (x: number) => tdes(x, 1);
    const shcho = r.shans(0.6) ? 'rulony' : 'S';
    return {
      pytannia: `Кімната має довжину $${m(L / 10)}$ м, ширину $${m(W / 10)}$ м і висоту $${m(H / 10)}$ м. У ній двері $${m(dh / 10)} \\times ${m(dw / 10)}$ м і вікно $${m(vh / 10)} \\times ${m(vw / 10)}$ м. ${shcho === 'S' ? 'Знайди площу стін, яку треба обклеїти шпалерами.' : 'Скільки рулонів шпалер треба купити, якщо рулон має $10$ м завдовжки і $0{,}53$ м завширшки?'}`,
      vidpovid: shcho === 'S' ? m(S).replace('{,}', ',') : rulony,
      odynytsi: shcho === 'S' ? 'м²' : undefined,
      pidkazka: 'Стіни кімнати — бічна поверхня прямокутного паралелепіпеда: периметр підлоги, помножений на висоту. Двері й вікно не обклеюють.',
      rozviazok:
        `$S_{\\text{бічн}} = 2 \\cdot (${m(L / 10)} + ${m(W / 10)}) \\cdot ${m(H / 10)} = ${m(Sb)}$ м², двері $${m(dh / 10)} \\cdot ${m(dw / 10)} = ${m(Sd)}$ м², вікно $${m(vh / 10)} \\cdot ${m(vw / 10)} = ${m(Sv)}$ м². ` +
        `Обклеїти треба $${m(Sb)} - ${m(Sd)} - ${m(Sv)} = ${m(S)}$ м².` +
        (shcho === 'S' ? '' : ` Рулон — $10 \\cdot 0{,}53 = 5{,}3$ м². $${m(S)} : 5{,}3 \\approx ${tdes(Math.round((S * 10) / 53), 1)}$, тож потрібно ${skilky(rulony, 'рулон', 'рулони', 'рулонів')}: неповний рулон теж доведеться купити.`),
    };
  }
}

function paket(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(5, 8), r.chyslo(8, 12)];
    const h2 = r.vybir([24, 30, 32, 36, 39, 40, 48]); // висота в половинах сантиметра
    if ((a * b * h2) % 2) continue;
    const h = tdes(h2 * 5, 1);
    const shcho = r.shans() ? 'S' : 'V';
    const Sb2 = 2 * (a + b) * h2; // у половинах см²
    const S = Sb2 / 2 + 2 * a * b;
    const V = (a * b * h2) / 2;
    if (!Number.isInteger(S)) continue;
    return {
      pytannia: `Пакет соку має форму прямокутного паралелепіпеда з ребрами $${a}$ см, $${b}$ см і $${h}$ см. Знайди ${shcho === 'S' ? 'площу матеріалу, з якого зроблено пакет (без швів)' : 'об\'єм пакета'}.`,
      malunok: paralelepiped({ a: 0.7, b: 0.6, c: 1.5, pidpysy: { AB: `${a} см`, AD: `${b} см`, AA1: `${h} см` } }),
      vidpovid: shcho === 'S' ? S : V,
      odynytsi: shcho === 'S' ? 'см²' : 'см³',
      pidkazka: shcho === 'S' ? 'Матеріал — уся поверхня пакета: чотири бічні грані й дві основи.' : 'Об\'єм — площа основи, помножена на висоту.',
      rozviazok: shcho === 'S'
        ? `$S_{\\text{бічн}} = 2 \\cdot (${a} + ${b}) \\cdot ${h} = ${tdes(Sb2 * 5, 1)}$ см², $S_{\\text{осн}} = ${a} \\cdot ${b} = ${a * b}$ см². $S = ${tdes(Sb2 * 5, 1)} + 2 \\cdot ${a * b} = ${S}$ см².`
        : `$S_{\\text{осн}} = ${a} \\cdot ${b} = ${a * b}$ см², $V = ${a * b} \\cdot ${h} = ${V}$ см³${V > 1000 ? ' — трохи більше за літр' : ''}.`,
    };
  }
}

function akvarium(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [L, W, H] = [10 * r.chyslo(4, 10), 10 * r.chyslo(2, 5), 10 * r.chyslo(3, 6)];
    const nyzhche = r.vybir([5, 10]);
    const hv = H - nyzhche;
    if (W >= L || (L * W * hv) % 1000) continue;
    return {
      pytannia: `Акваріум має форму прямокутного паралелепіпеда завдовжки $${L}$ см, завширшки $${W}$ см і заввишки $${H}$ см. Скільки літрів води в ньому, якщо рівень води на $${nyzhche}$ см нижчий за верхній край?`,
      vidpovid: (L * W * hv) / 1000,
      odynytsi: 'л',
      pidkazka: 'Вода сама має форму прямокутного паралелепіпеда — але з меншою висотою. $1$ л $= 1000$ см³.',
      rozviazok: `Висота води $${H} - ${nyzhche} = ${hv}$ см. $V = ${L} \\cdot ${W} \\cdot ${hv} = ${L * W * hv}$ см³, це $${L * W * hv} : 1000 = ${(L * W * hv) / 1000}$ л.`,
    };
  }
}

function trapetsiia(r: Vypadok): TrenZavdannia {
  const [x, t, c] = r.vybir(TRIIKY.filter(([a, b]) => a <= 12 && b <= 16).flatMap(([a, b, cc]) => [[a, b, cc], [b, a, cc]] as [number, number, number][]));
  const b = r.chyslo(2, 12);
  const B = b + 2 * x;
  const H = r.chyslo(5, 20);
  const So = ((B + b) * t) / 2;
  if (!Number.isInteger(So)) return trapetsiia(r);
  const shcho = r.shans() ? 'V' : 'S';
  const Sb = (B + b + 2 * c) * H;
  return {
    pytannia: `В основі прямої призми — рівнобічна трапеція з основами $${B}$ см і $${b}$ см та бічною стороною $${c}$ см. Бічне ребро призми $${H}$ см. Знайди ${shcho === 'V' ? 'об\'єм' : 'площу повної поверхні'} призми.`,
    malunok: pryzma({ osnova: [[0, 0], [1.7, 0], [1.7 - (1.7 * x) / B, 0.9], [(1.7 * x) / B, 0.9]], h: 1.3, osnovy: true, bezNazv: true }),
    vidpovid: shcho === 'V' ? So * H : Sb + 2 * So,
    odynytsi: shcho === 'V' ? 'см³' : 'см²',
    pidkazka: `Проведи висоту трапеції з вершини меншої основи: вона відтинає відрізок $(${B} - ${b}) : 2$ і разом з бічною стороною дає прямокутний трикутник.`,
    rozviazok:
      `Висота трапеції $\\sqrt{${c}^2 - ${x}^2} = ${t}$ см, $S_{\\text{осн}} = (${B} + ${b}) : 2 \\cdot ${t} = ${So}$ см². ` +
      (shcho === 'V'
        ? `$V = ${So} \\cdot ${H} = ${So * H}$ см³.`
        : `$S_{\\text{бічн}} = (${B} + ${b} + 2 \\cdot ${c}) \\cdot ${H} = ${Sb}$ см², $S_{\\text{п.п.}} = ${Sb} + 2 \\cdot ${So} = ${Sb + 2 * So}$ см².`),
  };
}

export default {
  rivni: ['куб, паралелепіпед, призма', 'з підступом', 'прикладні задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([kub, korobka, korobka, trykutna, trykutna, lichba])(r);
    if (riven === 2) return r.vybir([povnaTrykutna, hipotenuza, pravylna, romb, vsiRivni, vysota])(r);
    return r.vybir([shpalery, shpalery, paket, akvarium, trapetsiia, trapetsiia])(r);
  },
} satisfies Henerator;
