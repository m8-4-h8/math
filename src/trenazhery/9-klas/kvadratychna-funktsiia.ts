// Функція y = ax² + bx + c (Істер, алгебра 9, § 11): напрям гілок, вершина xв = −b/(2a) і yв, вісь симетрії,
// найбільше й найменше значення, область значень, проміжки зростання і спадання, чи належить точка графіку;
// коефіцієнти за вершиною, вершина за двома симетричними точками, задачі на найбільшу висоту і площу, формула за
// графіком.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tekst, tz, vd } from '../alhebra.ts';
import { liva, type Chlen } from '../kvadratni.ts';
import { tekstPromizku } from '../promizhky.ts';
import { hrafikSvg } from '../sitka.ts';

const NE_ISNUIE = 'не існує';

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

interface Parabola {
  a: number;
  b: number;
  c: number;
  xv: number;
  yv: number;
  /** Формула для TeX: «-2x^2 + 8x - 3». */
  f: string;
}

/** Парабола з цілою вершиною: a ≠ 0, xв ≠ 0 (щоб b ≠ 0). */
function parabola(r: Vypadok, aMezha = 3, xMezha = 6, cMezha = 12): Parabola {
  const a = r.krim(-aMezha, aMezha, [0]);
  const xv = r.krim(-xMezha, xMezha, [0]);
  const b = -2 * a * xv;
  const c = r.chyslo(-cMezha, cMezha);
  return { a, b, c, xv, yv: a * xv * xv + b * xv + c, f: liva([[a, 2], [b, 1], [c, 0]]) };
}

/** Крок «xв = −b/(2a) = …» для формули. */
const krokXv = (p: Parabola) => `x_{\\text{в}} = -\\frac{${tz(p.b)}}{2 \\cdot ${vd(p.a)}} = ${tz(p.xv)}`;
/** Крок «yв = a·xв² + b·xв + c = …» для формули. */
const krokYv = (p: Parabola) =>
  `y_{\\text{в}} = ${vd(p.a)} \\cdot ${vd(p.xv)}^{2} ${p.b < 0 ? '-' : '+'} ${Math.abs(p.b)} \\cdot ${vd(p.xv)}${p.c === 0 ? '' : ` ${p.c < 0 ? '-' : '+'} ${Math.abs(p.c)}`} = ${tz(p.yv)}`;

// ——— Рівень 1: гілки і вершина ———

function hilky(r: Vypadok): TrenZavdannia {
  const a = r.krim(-5, 5, [0]);
  const chleny: Chlen[] = r.peremishaty<Chlen>([[a, 2], [r.krim(-9, 9, [0]), 1], [r.krim(-9, 9, [0]), 0]]);
  return {
    pytannia: `Куди напрямлені гілки параболи $y = ${liva(chleny)}$?`,
    vidpovid: a > 0 ? 'вгору' : 'вниз',
    varianty: ['вгору', 'вниз'],
    pidkazka: 'Знайди коефіцієнт при x². Решта коефіцієнтів на напрям гілок не впливає.',
    rozviazok: `Коефіцієнт при $x^2$ дорівнює $${tz(a)}$ — він ${a > 0 ? 'додатний, тож гілки вгору' : "від'ємний, тож гілки вниз"}.`,
  };
}

function abstsysa(r: Vypadok): TrenZavdannia {
  const p = parabola(r);
  const vis = r.shans(0.35);
  return {
    pytannia: vis ? `Запиши рівняння осі симетрії параболи $y = ${p.f}$.` : `Знайди абсцису вершини параболи $y = ${p.f}$.`,
    vidpovid: vis ? [`x = ${ch(p.xv)}`, ch(p.xv)] : ch(p.xv),
    pidkazka: 'xв = −b/(2a): b — коефіцієнт при x, a — при x². Не загуби мінус.',
    rozviazok: `$a = ${tz(p.a)}$, $b = ${tz(p.b)}$, тож $${krokXv(p)}$.${vis ? ` Вісь симетрії — пряма $x = ${tz(p.xv)}$.` : ''}`,
  };
}

function ordynata(r: Vypadok): TrenZavdannia {
  const p = parabola(r, 3, 4, 9);
  const para = r.shans(0.4);
  return {
    pytannia: para ? `Знайди координати вершини параболи $y = ${p.f}$. Запиши у вигляді $(x; y)$.` : `Знайди ординату вершини параболи $y = ${p.f}$.`,
    vidpovid: para ? `(${ch(p.xv)}; ${ch(p.yv)})` : ch(p.yv),
    pidkazka: 'Спершу xв = −b/(2a), потім підстав xв у формулу функції. Ордината вершини — не c.',
    rozviazok: `$${krokXv(p)}$, $${krokYv(p)}$.${para ? ` Вершина $(${tz(p.xv)}; ${tz(p.yv)})$.` : ''}`,
  };
}

// ——— Рівень 2: властивості ———

function naiZnachennia(r: Vypadok): TrenZavdannia {
  let p = parabola(r, 3, 4, 9);
  while (new Set([p.yv, p.c, p.xv, -p.yv]).size < 3) p = parabola(r, 3, 4, 9); // щоб вистачило різних варіантів
  const naibilshe = r.shans();
  const isnuie = naibilshe === p.a < 0;
  const pravylna = isnuie ? ch(p.yv) : NE_ISNUIE;
  const slovo = naibilshe ? 'найбільше' : 'найменше';
  return {
    pytannia: `Знайди ${slovo} значення функції $y = ${p.f}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [ch(p.yv), ch(p.c), ch(p.xv), ch(-p.yv), NE_ISNUIE]),
    pidkazka: 'Куди напрямлені гілки? Найменше значення є лише тоді, коли гілки вгору, найбільше — коли вниз.',
    rozviazok: `Гілки ${p.a > 0 ? 'вгору' : 'вниз'}, тож вершина — ${p.a > 0 ? 'найнижча' : 'найвища'} точка. $${krokXv(p)}$, $${krokYv(p)}$. ${
      isnuie
        ? `${naibilshe ? 'Найбільше' : 'Найменше'} значення $${tz(p.yv)}$.`
        : `${naibilshe ? 'Найбільшого' : 'Найменшого'} значення не існує: гілки йдуть ${p.a > 0 ? 'вгору' : 'вниз'} без кінця.`
    }`,
  };
}

function oblastZnachen(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = parabola(r, 3, 4, 9);
    if (p.yv === p.c || p.yv === -p.yv) continue;
    const vhoru = (v: number) => tekstPromizku({ vid: v, do_: null, vidVkl: true, doVkl: false });
    const vnyz = (v: number) => tekstPromizku({ vid: null, do_: v, vidVkl: false, doVkl: true });
    const pravylna = p.a > 0 ? vhoru(p.yv) : vnyz(p.yv);
    return {
      pytannia: `Знайди область значень функції $y = ${p.f}$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, [vhoru(p.yv), vnyz(p.yv), p.a > 0 ? vhoru(p.c) : vnyz(p.c), p.a > 0 ? vhoru(p.xv) : vnyz(p.xv), p.a > 0 ? vnyz(p.c) : vhoru(p.c)]),
      pidkazka: 'Знайди вершину. Гілки вгору — значення від yв і більші, вниз — від yв і менші.',
      rozviazok: `$${krokXv(p)}$, $${krokYv(p)}$. Гілки ${p.a > 0 ? 'вгору' : 'вниз'}, тож $E = ${p.a > 0 ? `[${tz(p.yv)}; +\\infty)` : `(-\\infty; ${tz(p.yv)}]`}$.`,
    };
  }
}

function promizhok(r: Vypadok): TrenZavdannia {
  const p = parabola(r, 3, 6, 12);
  const zrostaie = r.shans();
  const livo = (v: number) => tekstPromizku({ vid: null, do_: v, vidVkl: false, doVkl: true });
  const pravo = (v: number) => tekstPromizku({ vid: v, do_: null, vidVkl: true, doVkl: false });
  // Гілки вгору: спадає зліва від вершини, зростає справа. Гілки вниз — навпаки.
  const pravoruch = zrostaie === p.a > 0;
  const pravylna = pravoruch ? pravo(p.xv) : livo(p.xv);
  return {
    pytannia: `На якому проміжку функція $y = ${p.f}$ ${zrostaie ? 'зростає' : 'спадає'}?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [pravo(p.xv), livo(p.xv), pravo(-p.xv), livo(-p.xv)]),
    pidkazka: 'Знайди абсцису вершини і подумай, куди йде графік зліва і справа від неї.',
    rozviazok: `$${krokXv(p)}$, гілки ${p.a > 0 ? 'вгору' : 'вниз'}: зліва від вершини графік іде ${p.a > 0 ? 'вниз' : 'вгору'}, справа — ${p.a > 0 ? 'вгору' : 'вниз'}. Функція ${zrostaie ? 'зростає' : 'спадає'} на ${pravylna}.`,
  };
}

function tochkaNalezhyt(r: Vypadok): TrenZavdannia {
  const a = r.krim(-2, 2, [0]);
  const b = r.krim(-6, 6, [0]);
  const c = r.chyslo(-6, 6);
  const x0 = r.krim(-3, 3, [0]);
  const y = a * x0 * x0 + b * x0 + c;
  const tak = r.shans();
  const y0 = tak ? y : y + r.krim(-3, 3, [0]);
  const f = liva([[a, 2], [b, 1], [c, 0]]);
  const pidst = `${vd(a)} \\cdot ${vd(x0)}^{2} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${vd(x0)}${c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}`} = ${tz(y)}`;
  return {
    pytannia: `Чи належить графіку функції $y = ${f}$ точка $(${tz(x0)}; ${tz(y0)})$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав абсцису точки у формулу і порівняй результат з ординатою.',
    rozviazok: `При $x = ${tz(x0)}$ маємо $y = ${pidst}$. ${tak ? 'Збігається з ординатою точки — належить.' : `А ордината точки $${tz(y0)}$ — не належить.`}`,
  };
}

// ——— Рівень 3: задачі ———

function koefZaVershynoiu(r: Vypadok): TrenZavdannia {
  const xv = r.krim(-5, 5, [0]);
  const yv = r.chyslo(-9, 9);
  if (r.shans(0.6)) {
    const b = -2 * xv;
    const c = yv + xv * xv;
    const shukaiemo = r.shans() ? 'b' : 'c';
    return {
      pytannia: `Вершина параболи $y = x^2 + bx + c$ — точка $(${tz(xv)}; ${tz(yv)})$. Знайди $${shukaiemo}$.`,
      vidpovid: ch(shukaiemo === 'b' ? b : c),
      nevidome: `$${shukaiemo}$`,
      pidkazka: 'xв = −b/2. Потім підстав координати вершини у формулу.',
      rozviazok: `$-\\frac{b}{2} = ${tz(xv)}$, тож $b = ${tz(b)}$.${
        shukaiemo === 'c' ? ` Вершина лежить на параболі: $${vd(xv)}^{2} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${vd(xv)} + c = ${tz(yv)}$, тож $c = ${tz(c)}$.` : ''
      } Перевірка: $${liva([[1, 2], [b, 1], [c, 0]])} = (x ${xv > 0 ? '-' : '+'} ${Math.abs(xv)})^2${yv === 0 ? '' : ` ${yv < 0 ? '-' : '+'} ${Math.abs(yv)}`}$ ✓`,
    };
  }
  const a = r.krim(-3, 3, [0, 1]);
  const k = -2 * a * xv;
  return {
    pytannia: `Абсциса вершини параболи $y = ax^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)}x + 1$ дорівнює $${tz(xv)}$. Знайди $a$.`,
    vidpovid: ch(a),
    nevidome: '$a$',
    pidkazka: `xв = −b/(2a), тут b = ${ch(k)}. Склади рівняння з a.`,
    rozviazok: `$-\\frac{${tz(k)}}{2a} = ${tz(xv)}$, тож $2a \\cdot ${vd(xv)} = ${tz(-k)}$ і $a = ${tz(a)}$.`,
  };
}

function symetriia(r: Vypadok): TrenZavdannia {
  const xv = r.chyslo(-6, 6);
  const d = r.chyslo(1, 6);
  const [x1, x2] = [xv - d, xv + d];
  const y = r.chyslo(-9, 9);
  if (r.shans()) {
    return {
      pytannia: `Парабола $y = ax^2 + bx + c$ проходить через точки $(${tz(x1)}; ${tz(y)})$ і $(${tz(x2)}; ${tz(y)})$. Знайди абсцису її вершини.`,
      vidpovid: ch(xv),
      pidkazka: 'Точки з однаковою ординатою симетричні відносно осі параболи.',
      rozviazok: `Ординати однакові, тож точки симетричні відносно осі $x = x_{\\text{в}}$, і вона посередині: $x_{\\text{в}} = \\frac{${tz(x1)} + ${vd(x2)}}{2} = ${tz(xv)}$.`,
    };
  }
  return {
    pytannia: `Вісь симетрії параболи — пряма $x = ${tz(xv)}$. Точка $(${tz(x1)}; ${tz(y)})$ лежить на параболі. Знайди абсцису другої точки параболи з ординатою $${tz(y)}$.`,
    vidpovid: ch(x2),
    pidkazka: `Точка ${ch(x1)} лежить на відстані ${d} від осі. Друга — на такій самій відстані з іншого боку.`,
    rozviazok: `Від $${tz(x1)}$ до осі $${tz(xv)}$ — відстань $${d}$. Симетрична точка — на ${d} правіше від осі: $${tz(xv)} + ${d} = ${tz(x2)}$.`,
  };
}

function zadacha(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const tv = r.chyslo(1, 3);
    const v = 10 * tv;
    const h0 = r.chyslo(0, 3);
    const hmax = 5 * tv * tv + h0;
    const chas = r.shans(0.35);
    const f = liva([[-5, 2], [v, 1], [h0, 0]]).replace(/x/g, 't');
    return {
      pytannia: `М'яч підкинули вгору. Його висота через $t$ с дорівнює $h = ${f}$ (у метрах). ${chas ? 'Через скільки секунд м\'яч буде найвище?' : 'Яка найбільша висота м\'яча?'}`,
      vidpovid: chas ? tv : hmax,
      odynytsi: chas ? 'с' : 'м',
      pidkazka: 'Гілки вниз — найбільше значення у вершині: tв = −b/(2a).',
      rozviazok: `$t_{\\text{в}} = -\\frac{${v}}{2 \\cdot (-5)} = ${tv}$ с. ${chas ? '' : `Висота: $h = -5 \\cdot ${tv * tv} + ${v} \\cdot ${tv}${h0 ? ` + ${h0}` : ''} = ${hmax}$ м.`}`.trim(),
    };
  }
  const P = 4 * r.chyslo(5, 25);
  const storona = P / 4;
  return {
    pytannia: `Прямокутну ділянку обгороджують парканом завдовжки ${P} м. Яку найбільшу площу може мати ділянка?`,
    vidpovid: storona * storona,
    odynytsi: 'м²',
    pidkazka: `Якщо одна сторона x м, то друга ${P / 2} − x. Площа S = x(${P / 2} − x) — квадратична функція.`,
    rozviazok: `$S = x(${P / 2} - x) = -x^2 + ${P / 2}x$. Гілки вниз, $x_{\\text{в}} = -\\frac{${P / 2}}{2 \\cdot (-1)} = ${storona}$. Ділянка — квадрат зі стороною $${storona}$ м, $S = ${storona} \\cdot ${storona} = ${storona * storona}$ м².`,
  };
}

function formulaZaMalunkom(r: Vypadok): TrenZavdannia {
  const a = r.shans() ? 1 : -1;
  const p = r.krim(-3, 3, [0]);
  const q = a > 0 ? r.krim(-5, 1, [0]) : r.krim(-1, 5, [0]);
  const tekstF = (aa: number, pp: number, qq: number) => `y = ${tekst([aa * pp * pp + qq, -2 * aa * pp, aa])}`;
  const malunok = hrafikSvg(
    { xMin: -6, xMax: 6, yMin: -6, yMax: 6 },
    [{ f: (x) => a * (x - p) ** 2 + q }],
    'Парабола — графік функції y = ax² + bx + c',
  );
  const pravylna = tekstF(a, p, q);
  return {
    malunok,
    pytannia: 'Яка формула задає функцію, графік якої зображено на малюнку?',
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [tekstF(a, -p, q), tekstF(-a, p, q), tekstF(a, p, -q), tekstF(a, -p, -q)]),
    pidkazka: 'Подивись, куди напрямлені гілки і де вершина. Перевір кожну формулу: xв = −b/(2a).',
    rozviazok: `Гілки ${a > 0 ? 'вгору' : 'вниз'}, тож $a = ${a}$. Вершина $(${tz(p)}; ${tz(q)})$, тож $y = ${a < 0 ? '-' : ''}(x ${p > 0 ? '-' : '+'} ${Math.abs(p)})^2${q === 0 ? '' : ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}`}$. Розкриваємо дужки: ${pravylna}.`,
  };
}

export default {
  rivni: ['гілки і вершина', 'властивості', 'задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([hilky, abstsysa, abstsysa, ordynata, ordynata])(r);
    if (riven === 2) return r.vybir([naiZnachennia, oblastZnachen, promizhok, tochkaNalezhyt])(r);
    return r.vybir([koefZaVershynoiu, symetriia, zadacha, formulaZaMalunkom])(r);
  },
} satisfies Henerator;
