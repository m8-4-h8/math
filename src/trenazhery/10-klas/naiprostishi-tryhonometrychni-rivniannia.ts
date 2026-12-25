// Рівняння sin x = a і cos x = a (Істер, алгебра 10, § 16): арксинус і арккосинус у градусах, скільки розв'язків за оберт, загальний
// розв'язок серед схожих, окремі випадки a = 0, ±1, знаменник у записі; рівняння з коефіцієнтом, найменший додатний і найбільший
// від'ємний корінь, корінь і кількість коренів на проміжку, спільні точки хвилі з прямою, другий корінь за калькулятором; сума коренів,
// скільки часу кабінка вища за рівень, a за розв'язками, arcsin(sin 150°), сума арків, квадрат функції, sin x = cos 50°.
import { des, skilky, tdes, VIKNO, zVelykoi, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import {
  ark,
  koreni,
  kotryiZapys,
  odnaSeriia,
  plusMinus,
  poiasnennia,
  serii,
  texArk,
  texRozv,
  texSeriiaHrad,
  zapysRozv,
  zChereduvanniam,
  zKoefitsiientom,
  ZNACH_SC,
  type SC,
  type Zapys,
} from '../rivnianniaTryh.ts';
import { hrafikHvyl } from '../synusoida.ts';
import { chysloZ, TEXF, texPi, texZ, type Tochne } from '../tochni.ts';

const RAD = Math.PI / 180;
const NAZVA: Record<SC, string> = { sin: 'синус', cos: 'косинус' };
const ROD: Record<SC, string> = { sin: 'синуса', cos: 'косинуса' };
const NAZVA_ARK: Record<SC, string> = { sin: 'Арксинус', cos: 'Арккосинус' };
const MEZHI: Record<SC, string> = { sin: 'від −90° до 90°', cos: 'від 0° до 180°' };
const TEXMEZHI: Record<SC, string> = { sin: 'від $-90°$ до $90°$', cos: 'від $0°$ до $180°$' };
const funktsiia = (r: Vypadok) => r.vybir(['sin', 'cos'] as const);
const odynychne = (a: Tochne) => a.n === 1 && a.d === 1; // 0, 1 чи −1: окремий випадок
/** Табличні значення з двома точками за оберт. */
const ZVYCHAINI = ZNACH_SC.filter((a) => a.z && !odynychne(a));
const OKREMI = ZNACH_SC.filter(odynychne);
const rivn = (f: SC, a: Tochne) => `${TEXF[f]} x = ${texZ(a)}`;
const kutF = (f: SC, g: number) => `${TEXF[f]}${g < 0 ? `(${g}°)` : ` ${g}°`}`;
const DE_DRUHA: Record<SC, string> = {
  sin: 'Друга точка на тій самій висоті стоїть ліворуч: від 180° відніми перший кут.',
  cos: 'Друга точка має протилежний кут.',
};

// ——— Рівень 1 ———

/** arccos(−√3/2) = 150°. */
function duha(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(ZNACH_SC);
  const g = ark(f, a);
  return {
    pytannia: 'Обчисли. Відповідь — у градусах.',
    vyraz: `$${texArk(f, a)} =$`,
    vidpovid: g,
    odynytsi: '°',
    pidkazka: `${NAZVA_ARK[f]} — це кут ${MEZHI[f]}. ${zVelykoi(NAZVA[f])} якого з них дорівнює числу в завданні?`,
    rozviazok: `$${kutF(f, g)} = ${texZ(a)}$, і кут $${g}°$ лежить ${TEXMEZHI[f]}.`,
  };
}

/** Скільки разів за оберт точка на рівні a. */
function skilkyZaObert(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  // Дроби й корені поруч із 1: √3/2 менше за 1, а √3 — більше.
  const [t, v] = r.vybir<[string, number]>([
    ...[13, 12, 15, 25].map((n): [string, number] => [tdes(n, 1), n / 10]),
    ...[2, 3, 4, 6, 7, 8, 9].map((n): [string, number] => [tdes(n, 1), n / 10]),
    ['1', 1], ['1', 1], ['1', 1], ['0', 0],
    ['\\frac{\\sqrt{3}}{2}', Math.sqrt(3) / 2], ['\\sqrt{3}', Math.sqrt(3)], ['\\sqrt{2}', Math.sqrt(2)],
    ['\\frac{\\pi}{2}', Math.PI / 2], ['\\frac{\\pi}{4}', Math.PI / 4], ['\\frac{4}{3}', 4 / 3], ['\\frac{3}{4}', 0.75],
  ]);
  const minus = v > 0 && r.shans();
  const a = minus ? -v : v;
  const n = v > 1 ? 0 : v === 1 ? 1 : 2;
  const [nemaie, odyn, dva] = ['жодного', 'один', 'два'];
  const nablyzhene = Math.round(a * 100) / 100;
  const priblyzno = /sqrt|frac/.test(t) ? `$${minus ? '-' : ''}${t} \\approx ${tdes(Math.round(a * 100), 2)}$. ` : '';
  return {
    pytannia: `Скільки розв'язків має рівняння $${TEXF[f]} x = ${minus ? '-' : ''}${t}$ на одному оберті, тобто для $0° \\le x < 360°$?`,
    vidpovid: [nemaie, odyn, dva][n],
    varianty: [nemaie, odyn, dva],
    pidkazka: `Точка на колі має ${f === 'sin' ? 'висоту' : 'зсув убік'} від −1 до 1. Де проходить рівень із завдання?`,
    rozviazok:
      n === 0
        ? `${priblyzno}${nablyzhene > 0 ? 'Це більше за $1$' : 'Це менше за $-1$'}, а ${NAZVA[f]} не виходить за межі від $-1$ до $1$. Розв'язків немає.`
        : n === 1
          ? `Рівень $${minus ? '-1' : '1'}$ торкається кола в одній точці, тож розв'язок один.`
          : `${priblyzno}Рівень проходить між $-1$ і $1$ та перетинає коло у двох точках.`,
  };
}

/** Записи, схожі на правильний: загублена точка, крок у пів оберту, чужа формула, забутий мінус. */
function skhozhi(f: SC, a: Tochne): Zapys[] {
  const g = ark(f, a);
  const bezMinusa = Math.abs(f === 'cos' && g > 90 ? 180 - g : g);
  const spilni = [odnaSeriia(g, 360), odnaSeriia(g, 180), plusMinus(bezMinusa, 180)];
  return f === 'sin'
    ? [...spilni, plusMinus(Math.abs(g), 360), zChereduvanniam(-g)]
    : [...spilni, zChereduvanniam(g), plusMinus(180 - g, 360)];
}
function zahalnyi(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(ZVYCHAINI);
  return {
    pytannia: `Котрий запис дає всі розв'язки рівняння $${rivn(f, a)}$?`,
    ...kotryiZapys(r, zapysRozv(f, a), skhozhi(f, a)),
    pidkazka: `Скільки точок за оберт? ${DE_DRUHA[f]} І через скільки все повторюється?`,
    rozviazok: poiasnennia(f, a),
  };
}

/** Записи для a = 0, 1, −1. */
const DLIA_OKREMYKH = [odnaSeriia(0, 360), odnaSeriia(0, 180), odnaSeriia(90, 180), odnaSeriia(90, 360), odnaSeriia(-90, 360), odnaSeriia(180, 360)];
const NA_KOLI: Record<string, string> = { sin1: 'найвища', 'sin-1': 'найнижча', cos1: 'крайня права', 'cos-1': 'крайня ліва' };
/** a = 0, 1, −1. */
function okremyi(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(OKREMI);
  return {
    pytannia: `Котрий запис дає всі розв'язки рівняння $${rivn(f, a)}$?`,
    ...kotryiZapys(r, zapysRozv(f, a), DLIA_OKREMYKH),
    pidkazka: `Уяви коло. ${f === 'sin' ? 'Синус — це висота точки' : 'Косинус — це зсув точки вбік'}. Де така точка і чи є ще одна?`,
    rozviazok: a.z
      ? `${zVelykoi(NAZVA[f])} дорівнює $${a.z}$ в одній точці кола, це ${NA_KOLI[f + a.z]}. Кут $${texPi(ark(f, a))}$, далі через повний оберт: $${texRozv(f, a)}$.`
      : `Нульов${f === 'sin' ? 'у висоту мають дві точки: крайня права і крайня ліва' : 'ий зсув мають дві точки: найвища і найнижча'}. Вони через пів оберту, тому крок $\\pi$: $${texRozv(f, a)}$.`,
  };
}

/** x = ±π/□ + 2πn. */
function znamennyk(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(ZVYCHAINI);
  const tochna = texPi(Math.abs(ark(f, a)));
  const zVikntsem = tochna.replace(/\}\{(\d)\}$/, '}{\\square}');
  const vidpovid = Number(tochna.match(/\}\{(\d)\}$/)![1]);
  const zapys = texRozv(f, a);
  return {
    pytannia: `Ось усі розв'язки рівняння $${rivn(f, a)}$. Яке число у віконці?`,
    vyraz: `$x = ${zapys.replace(tochna, zVikntsem)}$`,
    vidpovid,
    nevidome: VIKNO,
    pidkazka: `Знайди в таблиці кут, ${NAZVA[f]} якого дорівнює $${texZ({ ...a, z: 1 })}$, і запиши його через π.${f === 'cos' && a.z < 0 ? ' Косинус від\'ємний, тож кут тупий.' : ''}`,
    rozviazok: `$${texArk(f, a)} = ${texPi(ark(f, a))}$, тож $x = ${zapys}$.`,
  };
}

// ——— Рівень 2 ———

function zKoef(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(r.shans(0.8) ? ZVYCHAINI : OKREMI);
  const { rivn: t, krok } = zKoefitsiientom(r, `${TEXF[f]} x`, a);
  return {
    pytannia: `Розв'яжи рівняння $${t}$. Обери всі його розв'язки.`,
    ...kotryiZapys(r, zapysRozv(f, a), odynychne(a) ? DLIA_OKREMYKH : skhozhi(f, a)),
    pidkazka: `Спершу залиш зліва лише ${NAZVA[f]}. Потім згадай кут і другу точку на колі.`,
    rozviazok: `$${krok}$. ${poiasnennia(f, a)}`,
  };
}

/** Серії в градусах для розв'язку: «$-30° + 360°n$ і $210° + 360°n$». */
const seriiTekstom = (f: SC, a: Tochne) => {
  const { kuty, period } = serii(f, a);
  return kuty.map((g) => `$${texSeriiaHrad(g, period)}$`).join(' і ');
};
function krainii(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(r.shans(0.8) ? ZVYCHAINI : OKREMI);
  const { rivn: t } = r.shans(0.4) ? zKoefitsiientom(r, `${TEXF[f]} x`, a) : { rivn: rivn(f, a) };
  const dodatnyi = r.shans(0.6);
  const vidpovid = dodatnyi ? koreni(f, a, 1, 360)[0] : koreni(f, a, -360, -1).at(-1)!;
  const { kuty, period } = serii(f, a);
  const pershi = kuty.map((g) => (dodatnyi ? koreni(f, a, 1, 360) : koreni(f, a, -360, -1)).filter((x) => (((x - g) % period) + period) % period === 0).at(dodatnyi ? 0 : -1)!);
  const yakyi = dodatnyi ? 'найменший додатний' : "найбільший від'ємний";
  return {
    pytannia: `Знайди ${yakyi} корінь рівняння $${t}$. Відповідь — у градусах.`,
    vidpovid,
    odynytsi: '°',
    pidkazka: `Запиши всі розв'язки в градусах і підставляй замість букви −1, 0, 1. Не забудь про другу точку на колі.`,
    rozviazok:
      `$${rivn(f, a)}$, тож $x$ — це ${seriiTekstom(f, a)}. ` +
      (pershi.length > 1
        ? `${dodatnyi ? 'Перші додатні числа цих серій' : "Найближчі до нуля від'ємні числа цих серій"}: $${pershi[0]}°$ і $${pershi[1]}°$. ${dodatnyi ? 'Менше' : 'Більше'} з них: $${vidpovid}°$.`
        : `${dodatnyi ? 'Перше додатне число' : "Найближче до нуля від'ємне число"}: $${vidpovid}°$.`),
  };
}

const kinets = (i: number) => texPi(90 * i);
const promizhok = (i: number, j: number) => (i % 2 || j % 2 ? `\\left[${kinets(i)};\\, ${kinets(j)}\\right]` : `[${kinets(i)};\\, ${kinets(j)}]`);

/** Один корінь на проміжку завдовжки пів оберту. */
function korinNaPromizhku(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = funktsiia(r);
    const a = r.vybir(ZVYCHAINI);
    const i = r.chyslo(-4, 5);
    const zn = koreni(f, a, 90 * i, 90 * (i + 2));
    if (zn.length !== 1 || (i === 0 && f === 'cos') || (i === -1 && f === 'sin')) continue; // там корінь — сам арккосинус чи арксинус
    return {
      pytannia: `Знайди корінь рівняння $${rivn(f, a)}$ на проміжку $${promizhok(i, i + 2)}$. Відповідь — у градусах.`,
      vidpovid: zn[0],
      odynytsi: '°',
      pidkazka: `Переведи проміжок у градуси: від ${String(90 * i).replace('-', '−')}° до ${String(90 * (i + 2)).replace('-', '−')}°. Яке число з двох серій туди потрапляє?`,
      rozviazok: `Проміжок — від $${90 * i}°$ до $${90 * (i + 2)}°$. Розв'язки: ${seriiTekstom(f, a)}. На проміжок потрапляє лише $${zn[0]}°$: $${kutF(f, zn[0])} = ${texZ(a)}$.`,
    };
  }
}

function skilkyNaPromizhku(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  if (r.shans(0.4)) {
    // Нетабличне число: рахуємо оберти.
    const n = r.chyslo(1, 9);
    const minus = r.shans() ? '-' : '';
    const [i, obertiv] = [r.vybir([-4, -2, 0, 0, 2]), r.chyslo(1, 4)];
    const [vid, do_] = f === 'cos' ? [i, i + 4 * obertiv] : [i + 1, i + 1 + 4 * obertiv];
    return {
      pytannia: `Скільки коренів має рівняння $${TEXF[f]} x = ${minus}${tdes(n, 1)}$ на проміжку $${promizhok(vid, do_)}$?`,
      vidpovid: 2 * obertiv,
      pidkazka: 'Скільки повних обертів у цьому проміжку? А скільки разів за один оберт точка на такому рівні?',
      rozviazok: `Довжина проміжку дорівнює $${texPi(360 * obertiv)}$, це ${skilky(obertiv, 'повний оберт', 'повні оберти', 'повних обертів')}. За кожен оберт точка двічі на рівні $${minus}${tdes(n, 1)}$, тож коренів $2 \\cdot ${obertiv} = ${2 * obertiv}$.`,
    };
  }
  for (;;) {
    const a = r.vybir(ZNACH_SC);
    const [i, d] = [r.chyslo(-4, 2), r.chyslo(3, 9)];
    const zn = koreni(f, a, 90 * i, 90 * (i + d));
    if (zn.length < 2 || zn.length > 6) continue;
    return {
      pytannia: `Скільки коренів має рівняння $${rivn(f, a)}$ на проміжку $${promizhok(i, i + d)}$?`,
      vidpovid: zn.length,
      pidkazka: `Переведи проміжок у градуси й підставляй у розв'язки −1, 0, 1, 2. Квадратна дужка означає, що кінець теж рахується.`,
      rozviazok: `Проміжок — від $${90 * i}°$ до $${90 * (i + d)}°$. Туди потрапляють ${zn.map((x) => `$${x}°$`).join(', ')}. Разом $${zn.length}$.`,
    };
  }
}

/** Котре з чотирьох чисел є коренем; правильне — не сам арксинус чи арккосинус. */
function chyKorin(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(ZVYCHAINI);
  const krok = a.n === 2 ? 45 : 30;
  const usi = koreni(f, a, -360, 720).filter((g) => g !== ark(f, a));
  const vidpovid = r.vybir(usi);
  const chuzhi: number[] = [];
  for (let g = -360; g <= 720; g += krok) if (g % 90 && Math.abs(Math.abs(chysloZ(a)) - Math.abs({ sin: Math.sin, cos: Math.cos }[f](g * RAD))) < 1e-9 && !koreni(f, a, g, g).length) chuzhi.push(g);
  const knopky = [vidpovid, ...r.peremishaty(chuzhi).slice(0, 3)].map((g) => `$${texPi(g)}$`);
  return {
    pytannia: `Котре з чисел є коренем рівняння $${rivn(f, a)}$?`,
    vidpovid: knopky[0],
    varianty: r.peremishaty(knopky),
    pidkazka: `Переведи числа в градуси. У котрій чверті кожна точка і який там знак ${ROD[f]}?`,
    rozviazok: `$${texPi(vidpovid)} = ${vidpovid}°$, і $${kutF(f, vidpovid)} = ${texZ(a)}$. В інших чисел ${NAZVA[f]} має протилежний знак.`,
  };
}

/** Спільні точки хвилі й прямої y = a. */
function zHrafika(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = funktsiia(r);
    const n = r.vybir([-8, -6, -5, -4, -3, 3, 4, 5, 6, 8]);
    const [vid, do_] = r.vybir<[number, number]>([[-2, 2], [-1, 3], [0, 4], [-1.5, 2.5], [-0.5, 3.5], [0, 3], [-1, 2], [-1.5, 1.5]]);
    const g = (f === 'sin' ? Math.asin(n / 10) : Math.acos(n / 10)) / RAD;
    const zn: number[] = [];
    for (const x0 of [g, f === 'sin' ? 180 - g : -g]) for (let x = x0 - 1080; x <= 1080; x += 360) if (x >= 180 * vid && x <= 180 * do_) zn.push(x / 180);
    if (zn.some((x) => Math.min(x - vid, do_ - x) < 0.12)) continue; // спільна точка на самому краю малюнка
    return {
      pytannia: `На малюнку — хвиля $y = ${TEXF[f]} x$ і пряма $y = ${tdes(n, 1)}$. Скільки коренів має рівняння $${TEXF[f]} x = ${tdes(n, 1)}$ на проміжку $${promizhok(vid * 2, do_ * 2)}$?`,
      malunok: hrafikHvyl({ hvyli: [{ f }], vid, do: do_, priama: n / 10, opys: 'Хвиля і горизонтальна пряма на координатній площині, поділки на осі x — через π/2' }),
      vidpovid: zn.length,
      pidkazka: 'Корінь рівняння — це x спільної точки хвилі й прямої. Скільки таких точок на малюнку?',
      rozviazok: `Кожна спільна точка хвилі й прямої — один корінь. На цьому проміжку їх $${zn.length}$.`,
    };
  }
}

/** Котре з чотирьох рівнянь без розв'язків. */
function bezRozviazkiv(r: Vypadok): TrenZavdannia {
  const odyn = (ye: boolean) => {
    const f = funktsiia(r);
    const m = r.chyslo(2, 7);
    const c = ye ? r.chyslo(1, m) : r.chyslo(m + 1, m + 3);
    const z = r.shans() ? '-' : '';
    return { t: `${m}${TEXF[f]} x = ${z}${c}`, f, m, c, z };
  };
  for (;;) {
    const bez = odyn(false);
    const reshta = [odyn(true), odyn(true), odyn(true)];
    const vsi = [bez, ...reshta];
    if (new Set(vsi.map((x) => x.t)).size < 4) continue;
    const drib = `${bez.z}\\frac{${bez.c}}{${bez.m}}`;
    return {
      pytannia: "Котре рівняння не має розв'язків?",
      vidpovid: `$${bez.t}$`,
      varianty: r.peremishaty(vsi.map((x) => `$${x.t}$`)),
      pidkazka: 'У кожному рівнянні спершу залиш саму функцію. Її значення мають бути від −1 до 1.',
      rozviazok: `$${bez.t}$, тож $${TEXF[bez.f]} x = ${drib}$. Це ${bez.z ? 'менше за $-1$' : 'більше за $1$'}, а ${NAZVA[bez.f]} таким не буває.`,
    };
  }
}

/** arccos 0,3 ≈ 1,27 з калькулятора: котре число — інший корінь. */
function druhyiZKalkuliatora(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  for (;;) {
    const n = r.krim(-9, 9, [-5, 0, 5]);
    const g = f === 'sin' ? Math.asin(n / 10) : Math.acos(n / 10);
    const g2 = Math.round(g * 100) / 100;
    const P = 3.14;
    const druhi = f === 'sin' ? [P - g2, 2 * P + g2] : [-g2, 2 * P - g2, 2 * P + g2];
    const khybni = f === 'sin' ? [-g2, P + g2, 2 * P - g2] : [P - g2, P + g2, g2 - P];
    const sotykh = (x: number) => Math.round(x * 100);
    const pravylna = sotykh(r.vybir(druhi));
    const inshi = khybni.map(sotykh);
    const vsi = [pravylna, ...inshi];
    // Хибне число не має випадково бути коренем, а правильне — розходитися через округлення.
    const fn = { sin: Math.sin, cos: Math.cos }[f];
    if (new Set(vsi).size < 4 || Math.abs(fn(pravylna / 100) - n / 10) > 0.02 || inshi.some((x) => Math.abs(fn(x / 100) - n / 10) < 0.15)) continue;
    const z = (x: number) => des(x, 2);
    const t = tdes(n, 1);
    const arkT = n < 0 ? `(${t})` : ` ${t}`;
    const kr = f === 'sin' ? (pravylna === sotykh(P - g2) ? `$\\pi - \\arcsin${arkT}$` : `$2\\pi + \\arcsin${arkT}$`) : pravylna === sotykh(-g2) ? `$-\\arccos${arkT}$` : pravylna === sotykh(2 * P - g2) ? `$2\\pi - \\arccos${arkT}$` : `$2\\pi + \\arccos${arkT}$`;
    return {
      pytannia: `Калькулятор у радіанах показує $\\arc${f}${arkT} \\approx ${tdes(sotykh(g2), 2)}$. Котре число — теж корінь рівняння $${TEXF[f]} x = ${t}$ (наближено)? Візьми $\\pi \\approx 3{,}14$.`,
      vidpovid: z(pravylna),
      varianty: r.peremishaty(vsi).map(z),
      pidkazka: f === 'sin' ? 'Друга точка на тій самій висоті має кут π мінус перший. А ще до кожного кореня можна додати 2π.' : 'Друга точка має протилежний кут. А ще до кожного кореня можна додати 2π.',
      rozviazok: `Це ${kr}, приблизно $${tdes(pravylna, 2)}$. На цих числах косинус чи синус такий самий.`.replace('косинус чи синус', NAZVA[f]).replace('На цих числах', 'У цій точці'),
    };
  }
}

// ——— Рівень 3 ———

function sumaKoreniv(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(ZVYCHAINI);
  const [vid, do_] = r.vybir<[number, number]>([[0, 360], [0, 360], [-180, 180], [0, 720], [-90, 270], [0, 540]]);
  const zn = koreni(f, a, vid, do_);
  const suma = zn.reduce((x, y) => x + y, 0);
  const t = r.shans(0.5) ? zKoefitsiientom(r, `${TEXF[f]} x`, a).rivn : rivn(f, a);
  const doDanok = (x: number, i: number) => (i && x < 0 ? `(${x}°)` : `${x}°`);
  return {
    pytannia: `Знайди суму всіх коренів рівняння $${t}$, які лежать від $${vid}°$ до $${do_}°$. Відповідь — у градусах.`,
    vidpovid: suma,
    odynytsi: '°',
    pidkazka: 'Спершу знайди обидві точки одного оберту. Потім додавай по 360°, доки корінь ще на проміжку.',
    rozviazok: `$${rivn(f, a)}$. Корені на проміжку: ${zn.map((x) => `$${x}°$`).join(', ')}. ${zn.length > 1 ? `Сума: $${zn.map(doDanok).join(' + ')} = ${suma}°$.` : 'Корінь один.'}`,
  };
}

const POLOZHENNIA = [
  { ch: 'half', vyshche: [1, 3], kuty: ['30°', '150°', '120°'] },
  { ch: 'zero', vyshche: [1, 2], kuty: ['0°', '180°', '180°'] },
  { ch: 'minus', vyshche: [2, 3], kuty: ['-30°', '210°', '240°'] },
] as const;
/** Скільки часу за оберт точка вища (нижча) за рівень. */
function vyshcheRivnia(r: Vypadok): TrenZavdannia {
  const p = r.vybir([POLOZHENNIA[0], POLOZHENNIA[0], POLOZHENNIA[1], POLOZHENNIA[2], POLOZHENNIA[2]]);
  const vytriak = r.shans(0.4);
  const T = vytriak ? r.vybir([3, 6, 9, 12, 15]) * (p.ch === 'zero' ? 2 : 1) : r.vybir([6, 9, 12, 15, 18, 24, 30]) * (p.ch === 'zero' ? 2 : 1);
  const R = 2 * (vytriak ? r.chyslo(4, 12) : T > 12 ? r.chyslo(15, 33) : r.chyslo(7, 14)); // велике колесо крутиться повільно
  const H = vytriak ? R + r.chyslo(6, 20) : R + r.chyslo(1, 4);
  const h = H + (p.ch === 'half' ? R / 2 : p.ch === 'minus' ? -R / 2 : 0);
  const nyzhcha = p.ch !== 'zero' && r.shans(0.3);
  const [n, d] = nyzhcha ? [p.vyshche[1] - p.vyshche[0], p.vyshche[1]] : p.vyshche;
  const vidpovid = (T * n) / d;
  const [od1, od2, od5] = vytriak ? ['секунда', 'секунди', 'секунд'] : ['хвилина', 'хвилини', 'хвилин'];
  const kut = p.kuty;
  const duhaHrad = nyzhcha ? 360 - parseInt(kut[2]) : parseInt(kut[2]);
  return {
    pytannia: vytriak
      ? `Лопать вітряка завдовжки $${R}$ м робить повний оберт за $${T}$ с. Її вісь на висоті $${H}$ м. Скільки секунд за один оберт кінець лопаті ${nyzhcha ? 'нижчий' : 'вищий'} за $${h}$ м?`
      : `Радіус колеса огляду $${R}$ м, вісь на висоті $${H}$ м, повний оберт триває $${T}$ хв. Скільки хвилин за один оберт кабінка ${nyzhcha ? 'нижча' : 'вища'} за $${h}$ м?`,
    vidpovid,
    odynytsi: vytriak ? 'с' : 'хв',
    pidkazka: `Висота точки — це $${H} + ${R}\\sin x$. Прирівняй її до $${h}$ і знайди два кути одного оберту.`,
    rozviazok:
      `$${H} + ${R}\\sin x = ${h}$, тож $\\sin x = ${p.ch === 'half' ? '\\frac{1}{2}' : p.ch === 'zero' ? '0' : '-\\frac{1}{2}'}$: кути $${kut[0]}$ і $${kut[1]}$. ` +
      `Вище за рівень — дуга $${kut[2]}$${nyzhcha ? `, а нижче — решта, $${duhaHrad}°$` : ''}. Це $\\frac{${n}}{${d}}$ оберту: $${T} : ${d}${n > 1 ? ` \\cdot ${n}` : ''} = ${vidpovid}$, тобто ${skilky(vidpovid, od1, od2, od5)}.`,
  };
}

function znaidyA(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const a = r.vybir(ZNACH_SC);
  const inshi = r.peremishaty(ZNACH_SC.filter((b) => b !== a && Math.abs(b.z) === Math.abs(a.z) && (odynychne(a) || !odynychne(b)))).slice(0, 3);
  const vsi = a.z ? [a, ...inshi, ...ZNACH_SC.filter((b) => b.z && b !== a && !inshi.includes(b))].slice(0, 4) : [a, ...r.peremishaty(ZNACH_SC.filter((b) => b.z)).slice(0, 3)];
  const g = ark(f, a);
  return {
    pytannia: `Усі розв'язки рівняння $${TEXF[f]} x = a$ — це $x = ${texRozv(f, a)}$. Чому дорівнює $a$?`,
    vidpovid: `$${texZ(a)}$`,
    varianty: r.peremishaty(vsi).map((b) => `$${texZ(b)}$`),
    pidkazka: 'Кожен розв\'язок перетворює рівняння на правильну рівність. Підстав той, де замість букви стоїть 0.',
    rozviazok: `Для ${serii(f, a).period === 180 || (f === 'sin' && serii(f, a).kuty.length > 1) ? '$k = 0$' : '$n = 0$'} маємо $x = ${texPi(g)}$. Тож $a = ${kutF(f, g)} = ${texZ(a)}$.`,
  };
}

/** arcsin(sin 150°) = 30°. */
function arkVidFunktsii(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const g = r.vybir([-150, -135, -120, -60, -45, -30, 120, 135, 150, 210, 225, 240, 300, 315, 330, 390, 405, 420].filter((x) => (f === 'sin' ? x < -90 || x > 90 : (x < 0 && x > -90) || x > 180)));
  const v = { sin: Math.sin, cos: Math.cos }[f](g * RAD);
  const vidpovid = Math.round((f === 'sin' ? Math.asin(v) : Math.acos(v)) / RAD);
  return {
    pytannia: 'Обчисли. Відповідь — у градусах.',
    vyraz: `$\\arc${f}(${kutF(f, g)}) =$`,
    vidpovid,
    odynytsi: '°',
    pidkazka: `${NAZVA_ARK[f]} завжди дає кут ${MEZHI[f]}. Знайди там кут із таким самим ${f === 'sin' ? 'синусом' : 'косинусом'}.`,
    rozviazok: `Кут $${g}°$ не лежить ${TEXMEZHI[f]}. Такий самий ${NAZVA[f]} має кут $${vidpovid}°$: $${kutF(f, g)} = ${kutF(f, vidpovid)}$. Отже, $\\arc${f}(${kutF(f, g)}) = ${vidpovid}°$.`,
  };
}

function sumaArkiv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [f, h] = [funktsiia(r), funktsiia(r)];
    const [a, b] = [r.vybir(ZNACH_SC), r.vybir(ZNACH_SC)];
    if (f === h && a === b) continue;
    const plius = r.shans(0.6);
    const [x, y] = [ark(f, a), ark(h, b)];
    const vidpovid = plius ? x + y : x - y;
    return {
      pytannia: `Обчисли $${texArk(f, a)} ${plius ? '+' : '-'} ${texArk(h, b)}$. Відповідь — у градусах.`,
      vidpovid,
      odynytsi: '°',
      pidkazka: 'Знайди кожен кут окремо. Арксинус — від −90° до 90°, арккосинус — від 0° до 180°.',
      rozviazok: `$${texArk(f, a)} = ${x}°$, $${texArk(h, b)} = ${y}°$. $${x}° ${plius ? '+' : '-'} ${y < 0 ? `(${y}°)` : `${y}°`} = ${vidpovid}°$.`,
    };
  }
}

/** 4 sin²x = 3: два рівняння замість одного. */
function kvadrat(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const F = `${TEXF[f]}^2 x`;
  // [чисельник, знаменник, корінь із дробу]
  const [c, d, kor] = r.vybir<[number, number, string]>([
    [1, 4, '\\frac{1}{2}'], [1, 2, '\\frac{\\sqrt{2}}{2}'], [3, 4, '\\frac{\\sqrt{3}}{2}'], [1, 1, '1'], [0, 1, '0'], [3, 2, ''], [5, 4, ''],
  ]);
  const m = r.chyslo(1, d > 2 ? 3 : 6);
  const [liva, prava] = [`${m * d === 1 ? '' : m * d}${F}`, m * c];
  const v = c / d;
  const vidpovid = v > 1 ? 0 : v === 1 || v === 0 ? 2 : 4;
  const drib = d === 1 ? String(c) : `\\frac{${c}}{${d}}`;
  return {
    pytannia: `Скільки розв'язків має рівняння $${liva} = ${prava}$ на одному оберті, тобто для $0° \\le x < 360°$?`,
    vidpovid,
    pidkazka: `Чому дорівнює квадрат ${ROD[f]}? Число з таким квадратом може бути і додатним, і від'ємним.`,
    rozviazok:
      `$${F} = ${drib}$. ` +
      (vidpovid === 0
        ? `Квадрат ${ROD[f]} не буває більший за $1$, тож розв'язків $0$.`
        : v === 0
          ? `Тоді $${TEXF[f]} x = 0$: дві точки на колі через пів оберту.`
          : `Тоді $${TEXF[f]} x = ${kor}$ або $${TEXF[f]} x = -${kor}$. ${v === 1 ? 'Кожне рівняння дає одну точку: разом $2$.' : 'Кожне рівняння дає дві точки: разом $4$.'}`),
  };
}

/** sin x = cos 50°: спершу назви функцій мають стати однаковими. */
function kofunktsiia(r: Vypadok): TrenZavdannia {
  const f = funktsiia(r);
  const h: SC = f === 'sin' ? 'cos' : 'sin';
  const g = r.krim(11, 79, [45, 30, 60]);
  const minus = r.shans(0.4);
  const ho = 90 - g;
  const vidpovid = !minus ? ho : f === 'sin' ? 180 + ho : 180 - ho;
  return {
    pytannia: `Знайди найменший додатний корінь рівняння $${TEXF[f]} x = ${minus ? '-' : ''}${TEXF[h]} ${g}°$. Відповідь — у градусах.`,
    vidpovid,
    odynytsi: '°',
    pidkazka: `Заміни ${h === 'sin' ? 'синус' : 'косинус'} на ${NAZVA[f]}: разом два гострі кути мають 90°.${minus ? ` Потім знайди, де ${NAZVA[f]} від'ємний.` : ''}`,
    rozviazok: minus
      ? `$${TEXF[h]} ${g}° = ${TEXF[f]} ${ho}°$, тож $${TEXF[f]} x = -${TEXF[f]} ${ho}°$. ${f === 'sin' ? `Синус від'ємний, коли точка нижче осі, тому $x = 180° + ${ho}° = ${vidpovid}°$` : `Косинус від'ємний, коли точка ліворуч, тому $x = 180° - ${ho}° = ${vidpovid}°$`}.`
      : `$${TEXF[h]} ${g}° = ${TEXF[f]}(90° - ${g}°) = ${TEXF[f]} ${ho}°$. Перший додатний корінь: $${ho}°$${f === 'sin' ? `, наступний: $${180 - ho}°$` : ''}.`,
  };
}

export default {
  rivni: ["кут і всі розв'язки", 'корені на проміжку', 'задачі й складніші випадки'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([duha, duha, skilkyZaObert, zahalnyi, zahalnyi, okremyi, znamennyk])(r);
    if (riven === 2) return r.vybir([zKoef, zKoef, krainii, krainii, korinNaPromizhku, skilkyNaPromizhku, chyKorin, zHrafika, bezRozviazkiv, druhyiZKalkuliatora])(r);
    return r.vybir([sumaKoreniv, vyshcheRivnia, vyshcheRivnia, znaidyA, arkVidFunktsii, sumaArkiv, kvadrat, kofunktsiia])(r);
  },
} satisfies Henerator;
