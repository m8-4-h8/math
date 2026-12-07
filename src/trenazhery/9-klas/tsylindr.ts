// Циліндр. Площа поверхні та об'єм (Істер, геометрія 9, § 31): бічна поверхня 2πrh (розгортка — прямокутник
// завдовжки з довжину кола основи), повна 2πr(h + r), об'єм πr²h; відповідь — число у віконці □π. Пастки: діаметр
// замість радіуса, резервуар без кришки, у скільки разів зміниться об'єм, обертання прямокутника навколо сторони.
// Прикладні задачі: мензурка з деталлю, бочка в літрах, фарба для бака (π ≈ 3,14).
import { skilky, tdes, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { rozghortkaTsylindra, tsylindr } from '../prostir.ts';

const VIKNO = '$\\square$';
const zPi = (nazva: string, k: number, od: string): Pick<TrenZavdannia, 'vidpovid' | 'vyraz' | 'nevidome'> => ({
  vyraz: `$${nazva} = \\square\\pi$ ${od}`,
  vidpovid: k,
  nevidome: VIKNO,
});
const kPi = (k: number) => (k === 1 ? '\\pi' : `${k}\\pi`);
/** Пропорції малюнка: висота відносно радіуса в межах 0,8–3, щоб циліндр не був ні «монетою», ні «олівцем». */
const vyglyad = (r: number, h: number) => ({ r: 1, h: Math.min(3, Math.max(0.8, h / r)) });

// ——— Рівень 1 ———

function bichna(r: Vypadok): TrenZavdannia {
  const [rr, h] = [r.chyslo(2, 12), r.chyslo(2, 20)];
  return {
    pytannia: `Радіус основи циліндра дорівнює $${rr}$ см, а висота — $${h}$ см. Знайди площу бічної поверхні циліндра.`,
    malunok: tsylindr({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: `${rr} см`, h: `${h} см` } }),
    ...zPi('S_{\\text{бічн}}', 2 * rr * h, 'см²'),
    pidkazka: 'Розгорни бічну поверхню: це прямокутник зі сторонами $h$ і $2\\pi r$ (довжина кола основи).',
    rozviazok: `$S_{\\text{бічн}} = 2\\pi r h = 2\\pi \\cdot ${rr} \\cdot ${h} = ${kPi(2 * rr * h)}$ см².`,
  };
}

function obiem(r: Vypadok): TrenZavdannia {
  const [rr, h] = [r.chyslo(2, 10), r.chyslo(2, 20)];
  return {
    pytannia: `Радіус основи циліндра дорівнює $${rr}$ см, а висота — $${h}$ см. Знайди об'єм циліндра.`,
    malunok: tsylindr({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: `${rr} см`, h: `${h} см` } }),
    ...zPi('V', rr * rr * h, 'см³'),
    pidkazka: 'Циліндр — як призма: площа основи (круга $\\pi r^2$), помножена на висоту.',
    rozviazok: `$V = \\pi r^2 h = \\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(rr * rr * h)}$ см³.`,
  };
}

function povna(r: Vypadok): TrenZavdannia {
  const [rr, h] = [r.chyslo(2, 10), r.chyslo(2, 15)];
  return {
    pytannia: `Радіус основи циліндра дорівнює $${rr}$ см, а висота — $${h}$ см. Знайди площу повної поверхні циліндра.`,
    malunok: rozghortkaTsylindra({ r: 1, h: Math.min(2.4, Math.max(1, h / rr)), pidpysy: { r: `${rr} см`, h: `${h} см` } }),
    ...zPi('S_{\\text{п.п.}}', 2 * rr * h + 2 * rr * rr, 'см²'),
    pidkazka: 'Повна поверхня — бічна поверхня і дві основи-круги: $2\\pi r h + 2\\pi r^2$.',
    rozviazok: `$S_{\\text{бічн}} = 2\\pi \\cdot ${rr} \\cdot ${h} = ${kPi(2 * rr * h)}$, дві основи $2\\pi \\cdot ${rr}^2 = ${kPi(2 * rr * rr)}$. $S_{\\text{п.п.}} = ${kPi(2 * rr * h)} + ${kPi(2 * rr * rr)} = ${kPi(2 * rr * h + 2 * rr * rr)}$ см².`,
  };
}

function rozghortka(r: Vypadok): TrenZavdannia {
  const [rr, h] = [r.chyslo(2, 15), r.chyslo(3, 20)];
  return {
    pytannia: `Бічну поверхню циліндра з радіусом основи $${rr}$ см і висотою $${h}$ см розрізали по твірній і розгорнули. Вийшов прямокутник. Знайди довжину його сторони, яка не дорівнює висоті.`,
    malunok: rozghortkaTsylindra({ r: 1, h: 1.4, pidpysy: { h: `${h} см`, dovzhyna: '?', r: `${rr} см` } }),
    ...zPi('a', 2 * rr, 'см'),
    pidkazka: 'Ця сторона «обгортала» коло основи.',
    rozviazok: `Сторона прямокутника — довжина кола основи: $2\\pi r = 2\\pi \\cdot ${rr} = ${kPi(2 * rr)}$ см.`,
  };
}

// ——— Рівень 2 ———

function diametr(r: Vypadok): TrenZavdannia {
  const [rr, h] = [r.chyslo(2, 10), r.chyslo(2, 20)];
  const d = 2 * rr;
  const shcho = r.shans() ? 'V' : 'Sb';
  return {
    pytannia: `Діаметр основи циліндра дорівнює $${d}$ см, а висота — $${h}$ см. Знайди ${shcho === 'V' ? 'об\'єм циліндра' : 'площу бічної поверхні циліндра'}.`,
    malunok: tsylindr({ ...vyglyad(rr, h), osnovy: true, pidpysy: { d: `${d} см`, h: `${h} см` } }),
    ...(shcho === 'V' ? zPi('V', rr * rr * h, 'см³') : zPi('S_{\\text{бічн}}', 2 * rr * h, 'см²')),
    pidkazka: 'У формулах — радіус, а дано діаметр. Радіус — половина діаметра.',
    rozviazok: shcho === 'V'
      ? `$r = ${d} : 2 = ${rr}$ см, $V = \\pi \\cdot ${rr}^2 \\cdot ${h} = ${kPi(rr * rr * h)}$ см³.`
      : `$r = ${d} : 2 = ${rr}$ см, $S_{\\text{бічн}} = 2\\pi \\cdot ${rr} \\cdot ${h} = ${kPi(2 * rr * h)}$ см² (або одразу $\\pi d h = \\pi \\cdot ${d} \\cdot ${h}$).`,
  };
}

function rezervuar(r: Vypadok): TrenZavdannia {
  const [rr, h] = [r.chyslo(2, 8), r.chyslo(3, 12)];
  const kryshka = r.shans();
  const k = 2 * rr * h + (kryshka ? 2 : 1) * rr * rr;
  return {
    pytannia: `Резервуар має форму циліндра ${kryshka ? 'з кришкою' : 'без кришки'}. Радіус його основи $${rr}$ м, висота — $${h}$ м. Скільки квадратних метрів матеріалу пішло на резервуар (без швів)?`,
    malunok: tsylindr({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: `${rr} м`, h: `${h} м` } }),
    ...zPi('S', k, 'м²'),
    pidkazka: kryshka ? 'З кришкою — це повна поверхня: бічна і дві основи.' : 'Без кришки — бічна поверхня і лише ОДНА основа (дно).',
    rozviazok: `Бічна поверхня $2\\pi \\cdot ${rr} \\cdot ${h} = ${kPi(2 * rr * h)}$, ${kryshka ? `дві основи $2\\pi \\cdot ${rr}^2 = ${kPi(2 * rr * rr)}$` : `дно $\\pi \\cdot ${rr}^2 = ${kPi(rr * rr)}$`}. Разом $${kPi(k)}$ м².`,
  };
}

function razy(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 5);
  const vyd = r.vybir(['rV', 'hV', 'rS'] as const);
  const [shcho, yak] = vyd === 'rV' ? ['Радіус основи', 'об\'єм'] : vyd === 'hV' ? ['Висоту', 'об\'єм'] : ['Радіус основи', 'площа бічної поверхні'];
  const vid = vyd === 'rV' ? k * k : k;
  return {
    pytannia: `${shcho} циліндра збільшили в $${k}$ рази, а ${vyd === 'hV' ? 'радіус' : 'висоту'} не змінили. У скільки разів збільшилася ${yak === 'об\'єм' ? 'його місткість (об\'єм)' : 'площа його бічної поверхні'}?`,
    vidpovid: vid,
    pidkazka: vyd === 'rS' ? 'Подивись, у якому степені радіус входить у $2\\pi r h$.' : 'Подивись, у якому степені змінена величина входить у $\\pi r^2 h$.',
    rozviazok:
      vyd === 'rV'
        ? `$\\pi (${k}r)^2 h = ${k * k}\\pi r^2 h$ — радіус у квадраті, тож у $${k * k}$ разів, а не в $${k}$.`
        : vyd === 'hV'
          ? `$\\pi r^2 \\cdot ${k}h = ${k}\\pi r^2 h$ — у $${k}$ рази.`
          : `$2\\pi \\cdot ${k}r \\cdot h = ${k} \\cdot 2\\pi r h$ — у $${k}$ рази.`,
  };
}

function navkolo(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(2, 9), r.chyslo(2, 9)];
    if (a >= b) continue;
    const shcho = r.vybir(['V', 'Sb'] as const);
    const vid = shcho === 'Sb' ? 'однаково' : `навколо сторони ${a} см`;
    return {
      pytannia: `Прямокутник зі сторонами $${a}$ см і $${b}$ см обертають навколо однієї зі сторін — виходить циліндр. Навколо якої сторони треба обертати, щоб ${shcho === 'V' ? 'об\'єм циліндра був більшим' : 'площа бічної поверхні була більшою'}?`,
      vidpovid: vid,
      varianty: [`навколо сторони ${a} см`, `навколо сторони ${b} см`, 'однаково'],
      pidkazka: 'Сторона, навколо якої обертають, стає висотою, а друга — радіусом. Порахуй обидва випадки.',
      rozviazok: shcho === 'V'
        ? `Навколо $${a}$: $r = ${b}$, $V = \\pi \\cdot ${b}^2 \\cdot ${a} = ${kPi(b * b * a)}$. Навколо $${b}$: $r = ${a}$, $V = \\pi \\cdot ${a}^2 \\cdot ${b} = ${kPi(a * a * b)}$. Більший об'єм — навколо меншої сторони: радіус входить у квадраті.`
        : `Навколо $${a}$: $2\\pi \\cdot ${b} \\cdot ${a} = ${kPi(2 * a * b)}$, навколо $${b}$: $2\\pi \\cdot ${a} \\cdot ${b} = ${kPi(2 * a * b)}$ — однаково.`,
    };
  }
}

// ——— Рівень 3 ———

function menzurka(r: Vypadok): TrenZavdannia {
  const rr = r.chyslo(2, 8);
  const x = r.chyslo(2, 12);
  const pidniavsia = r.shans();
  return {
    pytannia: pidniavsia
      ? `У циліндричну мензурку з внутрішнім діаметром $${2 * rr}$ см занурили металеву деталь, і рівень води піднявся на $${x}$ см. Знайди об'єм деталі.`
      : `З циліндричної мензурки з внутрішнім діаметром $${2 * rr}$ см вийняли деталь, і рівень води знизився на $${x}$ см. Знайди об'єм деталі.`,
    malunok: tsylindr({ r: 1, h: 2.2, osnovy: true, pidpysy: { d: `${2 * rr} см`, h: `${x} см` } }),
    ...zPi('V', rr * rr * x, 'см³'),
    pidkazka: `Деталь витіснила циліндр води з тим самим радіусом основи і висотою $${x}$ см.`,
    rozviazok: `$r = ${2 * rr} : 2 = ${rr}$ см. Об'єм деталі дорівнює об'єму води «шаром» $${x}$ см: $\\pi \\cdot ${rr}^2 \\cdot ${x} = ${kPi(rr * rr * x)}$ см³.`,
  };
}

function bochka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = r.vybir([40, 50, 60, 70, 80]);
    const h = r.vybir([60, 70, 80, 90, 100]);
    const rr = d / 2;
    // V = 3,14 · r² · h см³ = 314 · r² · h / 100 000 л.
    const sotiLitriv = 314 * rr * rr * h; // у стотисячних літра
    const V = sotiLitriv / 100000;
    const okr = Math.round(V);
    if (Math.abs(V - okr - 0.5) < 0.01 || Math.abs(V - okr + 0.5) < 0.01) continue;
    return {
      pytannia: `Бочка має форму циліндра з діаметром основи $${d}$ см і висотою $${h}$ см. Скільки літрів води вона вміщує? Візьми $\\pi \\approx 3{,}14$ і округли до цілих літрів.`,
      malunok: tsylindr({ ...vyglyad(rr, h), osnovy: true, pidpysy: { d: `${d} см`, h: `${h} см` } }),
      vidpovid: okr,
      odynytsi: 'л',
      pidkazka: 'Знайди об\'єм у см³ (радіус — половина діаметра), а потім переведи: $1$ л $= 1000$ см³.',
      rozviazok: `$r = ${rr}$ см, $V \\approx 3{,}14 \\cdot ${rr}^2 \\cdot ${h} = ${tdes(sotiLitriv, 2)}$ см³ $\\approx ${okr}$ л.`,
    };
  }
}

function farba(r: Vypadok): TrenZavdannia {
  for (;;) {
    const rr = r.chyslo(1, 3);
    const h = r.chyslo(2, 6);
    const pokryvaie = r.vybir([5, 8, 10]);
    // Бічна поверхня і дах (одна основа), π ≈ 3,14, у сотих м².
    const S100 = 314 * (2 * rr * h + rr * rr);
    const banky = Math.ceil(S100 / (100 * pokryvaie));
    if (S100 % (100 * pokryvaie) === 0) continue;
    return {
      pytannia: `Бак у формі циліндра стоїть на землі. Радіус його основи $${rr}$ м, висота — $${h}$ м. Фарбують бічну поверхню і верхню основу. Скільки банок фарби треба купити, якщо однієї банки вистачає на $${pokryvaie}$ м²? Візьми $\\pi \\approx 3{,}14$.`,
      malunok: tsylindr({ ...vyglyad(rr, h), osnovy: true, pidpysy: { r: `${rr} м`, h: `${h} м` } }),
      vidpovid: banky,
      pidkazka: 'Фарбують бічну поверхню $2\\pi r h$ і одну основу $\\pi r^2$: дно стоїть на землі.',
      rozviazok: `$S \\approx 3{,}14 \\cdot (2 \\cdot ${rr} \\cdot ${h} + ${rr}^2) = 3{,}14 \\cdot ${2 * rr * h + rr * rr} = ${tdes(S100, 2)}$ м². $${tdes(S100, 2)} : ${pokryvaie} \\approx ${tdes(Math.round(S100 / pokryvaie), 2)}$, тож ${skilky(banky, 'банка', 'банки', 'банок')}: неповну банку теж доведеться купити.`,
    };
  }
}

function obertannia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(2, 9), r.chyslo(2, 9)];
    if (a === b) continue;
    const shcho = r.shans() ? 'V' : 'S';
    // Обертаємо навколо сторони a: висота a, радіус b.
    const k = shcho === 'V' ? b * b * a : 2 * b * (a + b);
    return {
      pytannia: `Прямокутник зі сторонами $${a}$ см і $${b}$ см обертають навколо сторони $${a}$ см. Знайди ${shcho === 'V' ? 'об\'єм' : 'площу повної поверхні'} утвореного циліндра.`,
      ...(shcho === 'V' ? zPi('V', k, 'см³') : zPi('S_{\\text{п.п.}}', k, 'см²')),
      pidkazka: `Сторона $${a}$ см, навколо якої обертають, стає висотою (віссю), а сторона $${b}$ см — радіусом основи.`,
      rozviazok: shcho === 'V'
        ? `$h = ${a}$ см, $r = ${b}$ см: $V = \\pi \\cdot ${b}^2 \\cdot ${a} = ${kPi(k)}$ см³.`
        : `$h = ${a}$ см, $r = ${b}$ см: $S_{\\text{п.п.}} = 2\\pi \\cdot ${b} \\cdot (${a} + ${b}) = ${kPi(k)}$ см².`,
    };
  }
}

export default {
  rivni: ['бічна поверхня й об\'єм', 'діаметр, без кришки, у скільки разів', 'прикладні задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([bichna, obiem, obiem, povna, rozghortka])(r);
    if (riven === 2) return r.vybir([diametr, diametr, rezervuar, razy, navkolo])(r);
    return r.vybir([menzurka, bochka, farba, obertannia])(r);
  },
} satisfies Henerator;
