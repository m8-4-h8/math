// Ірраціональні нерівності (програма НУШ для 10 класу, додаткові теми; у підручнику Істера їх немає): корінь і число (область
// визначення дає межу, від'ємне число праворуч), кубічний корінь; ax + b під коренем, корінь і корінь, усамітнення, множник із
// коренем (окрема точка), вісь зі знаками різниці; корінь і вираз з x (сторонній корінь або два справжні), заміна √x = t,
// квадратний тричлен під коренем, задачі про обрій, маятник, гальмівний слід і падіння.
import { ch, des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz } from '../alhebra.ts';
import { osZnakiv, rozviazkyIntervaliv, tekstChastyn, tsiliChastyn, znakyIntervaliv } from '../intervaly.ts';
import { FORMULA, liniinyi } from '../irratsionalni.ts';
import { kor } from '../korin-n.ts';
import { ZNAK_TEX, type ZnakNerivnosti } from '../kvadratni.ts';
import { chysloP } from '../promizhky.ts';

const ZNAKY: ZnakNerivnosti[] = ['>', '<', '>=', '<='];
const lin = (k: number, c: number) => liniinyi(k, c, FORMULA);
const nenulove = (r: Vypadok, m: number) => r.krim(-m, m, [0]);
const bilshe = (z: ZnakNerivnosti) => z[0] === '>';
const strohyi = (z: ZnakNerivnosti) => z.length === 1;
const cysTex = (v: number) => chysloP(v, true);

type F = (x: number) => number;
const korF = (a: number, b: number): F => (x) => (a * x + b < -1e-9 ? NaN : Math.sqrt(Math.max(0, a * x + b)));
/** Розв'язки f(x) ∨ 0; `xs` — межі області визначення й корені рівняння f(x) = 0. */
const rozv = (f: F, xs: number[], znak: ZnakNerivnosti) => rozviazkyIntervaliv(f, [...new Set(xs)].sort((a, b) => a - b), znak);

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

const NEMAIE = "розв'язків немає";
/** «(3; +∞)», «[3; +∞)», «(−∞; 3)». */
const pravoruch = (x: number, vkl: boolean) => `${vkl ? '[' : '('}${chysloP(x)}; +∞)`;
const livoruch = (x: number, vkl: boolean) => `(−∞; ${chysloP(x)}${vkl ? ']' : ')'}`;

// ——— Рівень 1: корінь і число ———

function korinBilshyi(r: Vypadok): TrenZavdannia {
  const n = r.vybir([2, 2, 2, 4]);
  const t = r.chyslo(1, n === 2 ? 9 : 3);
  const b = nenulove(r, 20);
  const znak = r.vybir<ZnakNerivnosti>(['>', '>=']);
  const x1 = t ** n - b;
  const v = strohyi(znak) ? x1 + 1 : x1;
  return {
    pytannia: `Знайди найменший цілий розв'язок нерівності $${kor(n, lin(1, b))} ${ZNAK_TEX[znak]} ${t}$.`,
    vidpovid: ch(v),
    pidkazka: `Обидві частини невід'ємні, тож їх можна піднести до ${n === 2 ? 'квадрата' : 'четвертого степеня'}. ${strohyi(znak) ? 'Нерівність строга.' : 'Нерівність нестрога.'}`,
    rozviazok: `Підносимо: $${lin(1, b)} ${ZNAK_TEX[znak]} ${t ** n}$, тож $x ${ZNAK_TEX[znak]} ${tz(x1)}$. Умова $${lin(1, b)} \\ge 0$ виконується сама. Найменше ціле число: $${tz(v)}$.`,
  };
}

function korinMenshyi(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(2, 7);
  const b = nenulove(r, 20);
  const znak = r.vybir<ZnakNerivnosti>(['<', '<=']);
  const [x0, x1] = [-b, t * t - b];
  const kinets = strohyi(znak) ? x1 - 1 : x1;
  const poiasnennia = `Під коренем невід'ємне число, тож $0 \\le ${lin(1, b)} ${ZNAK_TEX[znak]} ${t * t}$, тобто $${tz(x0)} \\le x ${ZNAK_TEX[znak]} ${tz(x1)}$.`;
  const nerivnist = `$${kor(2, lin(1, b))} ${ZNAK_TEX[znak]} ${t}$`;
  const vyd = r.vybir(['skilky', 'naimenshyi', 'naibilshyi'] as const);
  if (vyd === 'skilky')
    return {
      pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
      vidpovid: kinets - x0 + 1,
      pidkazka: "Не забудь про область визначення: під коренем не може бути від'ємного числа.",
      rozviazok: `${poiasnennia} Цілі числа від $${tz(x0)}$ до $${tz(kinets)}$, їх ${kinets - x0 + 1}.`,
    };
  const naim = vyd === 'naimenshyi';
  return {
    pytannia: `Знайди ${naim ? 'найменший' : 'найбільший'} ${naim ? '' : 'цілий '}розв'язок нерівності ${nerivnist}.`,
    vidpovid: ch(naim ? x0 : kinets),
    pidkazka: naim ? 'Що обмежує x знизу? Подивися на вираз під коренем.' : 'Піднеси обидві частини до квадрата. Нерівність строга чи нестрога?',
    rozviazok: `${poiasnennia} ${naim ? `Найменше число: $${tz(x0)}$, корінь тоді дорівнює $0$.` : `Найбільше ціле число: $${tz(kinets)}$.`}`,
  };
}

/** Праворуч від'ємне число або нуль: відповідь видно без піднесення до квадрата. */
function vidiemneChyNul(r: Vypadok): TrenZavdannia {
  const b = nenulove(r, 12);
  const znak = r.vybir(ZNAKY);
  const nul = r.shans(0.35);
  const t = nul ? 0 : r.chyslo(1, 6);
  const x0 = -b;
  const f = korF(1, b);
  const pravylna = tekstChastyn(rozv((x) => f(x) + t, [x0], znak));
  const x1 = t * t - b;
  const inshi = nul
    ? [NEMAIE, pravoruch(x0, true), pravoruch(x0, false), `{${ch(x0)}}`]
    : [NEMAIE, pravoruch(x0, true), pravoruch(x1, strohyi(znak) ? false : true), `[${ch(x0)}; ${ch(x1)}${strohyi(znak) ? ')' : ']'}`];
  return {
    pytannia: `Розв'яжи нерівність $${kor(2, lin(1, b))} ${ZNAK_TEX[znak]} ${t === 0 ? 0 : `-${t}`}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, inshi),
    pidkazka: "Квадратний корінь не буває від'ємним. Що тоді можна сказати про цю нерівність?",
    rozviazok: nul
      ? `Корінь невід'ємний, а нулю дорівнює лише при $x = ${tz(x0)}$. Відповідь: ${pravylna}.`
      : `Корінь невід'ємний, тож ${bilshe(znak) ? `він завжди більший за $-${t}$, коли існує: $x \\ge ${tz(x0)}$` : `меншим за від'ємне число не буває`}. Відповідь: ${pravylna}.`,
  };
}

function kubichnyi(r: Vypadok): TrenZavdannia {
  const t = r.vybir([1, 2, 3, 4, 5]) * (r.shans(0.7) ? -1 : 1);
  const b = nenulove(r, 20);
  const znak = r.vybir(ZNAKY);
  const x1 = t ** 3 - b;
  const v = strohyi(znak) ? (bilshe(znak) ? x1 + 1 : x1 - 1) : x1;
  return {
    pytannia: `Знайди ${bilshe(znak) ? 'найменший' : 'найбільший'} цілий розв'язок нерівності $${kor(3, lin(1, b))} ${ZNAK_TEX[znak]} ${tz(t)}$.`,
    vidpovid: ch(v),
    pidkazka: "Кубічний корінь існує з будь-якого числа, а куб не змінює знака нерівності. Піднеси обидві частини до куба.",
    rozviazok: `Підносимо до куба: $${lin(1, b)} ${ZNAK_TEX[znak]} ${t ** 3}$, тож $x ${ZNAK_TEX[znak]} ${tz(x1)}$. Інших умов немає. Відповідь: $${tz(v)}$.`,
  };
}

function vybirZChyslom(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(1, 7);
  const b = nenulove(r, 15);
  const znak = r.vybir(ZNAKY);
  const f = korF(1, b);
  const [x0, x1] = [-b, t * t - b];
  const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv((x) => f(x) - t, [x0, x1], z));
  const pravylna = mnozhyna(znak);
  return {
    pytannia: `Розв'яжи нерівність $${kor(2, lin(1, b))} ${ZNAK_TEX[znak]} ${t}$.`,
    vidpovid: pravylna,
    // Хибні: без області визначення, інший знак, не піднесли число до квадрата.
    varianty: chotyry(r, pravylna, [
      livoruch(x1, !strohyi(znak)),
      ...ZNAKY.map(mnozhyna),
      bilshe(znak) ? pravoruch(t - b, !strohyi(znak)) : `[${ch(x0)}; ${ch(t - b)}${strohyi(znak) ? ')' : ']'}`,
      bilshe(znak) ? pravoruch(x0, true) : NEMAIE,
    ]),
    pidkazka: "Число праворуч додатне, тож обидві частини можна піднести до квадрата. І згадай, яким має бути вираз під коренем.",
    rozviazok: bilshe(znak)
      ? `Підносимо до квадрата: $${lin(1, b)} ${ZNAK_TEX[znak]} ${t * t}$, тож $x ${ZNAK_TEX[znak]} ${tz(x1)}$. Відповідь: ${pravylna}.`
      : `Під коренем невід'ємне число, тож $0 \\le ${lin(1, b)} ${ZNAK_TEX[znak]} ${t * t}$. Відповідь: ${pravylna}.`,
  };
}

// ——— Рівень 2: ax + b, корінь і корінь, усамітнення, множник із коренем ———

/** √(ax + b) ∨ t: межа області визначення може бути праворуч (a < 0) або дробом. */
function liniinyiPidKorenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = r.vybir([2, 2, 3, 4, 5, -1, -1, -2, -3]);
    const t = r.chyslo(2, 9);
    const x1 = r.chyslo(-9, 15);
    const b = t * t - a * x1;
    const x0 = -b / a;
    if (b === 0 || Math.abs(b) > 60 || (a < 0 && b < 0) || !Number.isInteger(x0 * 2)) continue;
    const znak = r.vybir(ZNAKY);
    const f = korF(a, b);
    const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv((x) => f(x) - t, [x0, x1], z));
    const nerivnist = `$${kor(2, lin(a, b))} ${ZNAK_TEX[znak]} ${t}$`;
    const pidkazka = "Піднеси до квадрата й окремо запиши умову: вираз під коренем невід'ємний.";
    const kroky = bilshe(znak)
      ? `$${lin(a, b)} ${ZNAK_TEX[znak]} ${t * t}$, тож $x ${a > 0 ? ZNAK_TEX[znak] : strohyi(znak) ? '<' : '\\le'} ${tz(x1)}$${a < 0 ? " (ділимо на від'ємне число, знак міняється)" : ''}. Умова $${lin(a, b)} \\ge 0$ виконується сама.`
      : `$0 \\le ${lin(a, b)} ${ZNAK_TEX[znak]} ${t * t}$, тож ${a > 0 ? `$${cysTex(x0)} \\le x ${ZNAK_TEX[znak]} ${tz(x1)}$` : `$${tz(x1)} ${ZNAK_TEX[znak]} x \\le ${cysTex(x0)}$`}.`;
    const chastyny = rozv((x) => f(x) - t, [x0, x1], znak);
    if (!bilshe(znak) && r.shans(0.55)) {
      const tsili = tsiliChastyn(chastyny, Math.min(x0, x1), Math.max(x0, x1));
      if (tsili.length < 2 || tsili.length > 40) continue;
      return {
        pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
        vidpovid: tsili.length,
        pidkazka,
        rozviazok: `${kroky} Цілі числа від $${tz(tsili[0])}$ до $${tz(tsili[tsili.length - 1])}$, їх ${tsili.length}.`,
      };
    }
    const pravylna = mnozhyna(znak);
    const bezOblasti = a > 0 === bilshe(znak) ? pravoruch(x1, !strohyi(znak)) : livoruch(x1, !strohyi(znak));
    const inshyiBik = a > 0 === bilshe(znak) ? livoruch(x1, !strohyi(znak)) : pravoruch(x1, !strohyi(znak));
    return {
      pytannia: `Розв'яжи нерівність ${nerivnist}.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, [bezOblasti, inshyiBik, ...ZNAKY.map(mnozhyna)]),
      pidkazka,
      rozviazok: `${kroky} Відповідь: ${pravylna}.`,
    };
  }
}

/** √(ax + b) ∨ √(cx + d): порівнюємо вирази під коренями, але обидва мають бути невід'ємні. */
function korinIKorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, c] = r.vybir([[2, 1], [3, 1], [3, 2], [1, 2], [1, 3], [1, -1], [2, -1], [-1, 1], [-1, 2]] as const);
    const x1 = r.chyslo(-6, 10);
    const u = r.chyslo(1, 14);
    const [b, d] = [u - a * x1, u - c * x1];
    const [m1, m2] = [-b / a, -d / c];
    if (b === 0 || d === 0 || (a < 0 && b < 0) || (c < 0 && d < 0) || !Number.isInteger(m1 * 2) || !Number.isInteger(m2 * 2)) continue;
    const znak = r.vybir(ZNAKY);
    const [f, g] = [korF(a, b), korF(c, d)];
    const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv((x) => f(x) - g(x), [m1, m2, x1], z));
    const pravylna = mnozhyna(znak);
    const menshyi = bilshe(znak) ? [c, d] : [a, b];
    // Менший з двох виразів має бути невід'ємним: тоді й більший невід'ємний.
    const mezha = -menshyi[1] / menshyi[0];
    const vpravo = a - c > 0 === bilshe(znak);
    const khybni = [
      vpravo ? pravoruch(x1, !strohyi(znak)) : livoruch(x1, !strohyi(znak)),
      vpravo ? livoruch(x1, !strohyi(znak)) : pravoruch(x1, !strohyi(znak)),
      ...ZNAKY.map(mnozhyna),
    ];
    if (new Set(khybni.filter((v) => v !== pravylna)).size < 3) continue;
    return {
      pytannia: `Розв'яжи нерівність $${kor(2, lin(a, b))} ${ZNAK_TEX[znak]} ${kor(2, lin(c, d))}$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, khybni),
      pidkazka: "Порівняй вирази під коренями. А ще менший із них має бути невід'ємним.",
      rozviazok: `Вирази під коренями: $${lin(a, b)} ${ZNAK_TEX[znak]} ${lin(c, d)}$, звідки $x ${vpravo ? (strohyi(znak) ? '>' : '\\ge') : strohyi(znak) ? '<' : '\\le'} ${tz(x1)}$. Менший вираз має бути невід'ємним: $${lin(menshyi[0], menshyi[1])} \\ge 0$, тобто $x ${menshyi[0] > 0 ? '\\ge' : '\\le'} ${cysTex(mezha)}$. Відповідь: ${pravylna}.`,
    };
  }
}

/** k√(x + b) + c ∨ d, зокрема з мінусом перед коренем: знак нерівності тоді міняється. */
function usamitnyty(r: Vypadok): TrenZavdannia {
  const t = r.chyslo(1, 7);
  const k = r.vybir([2, 3, 4, 5]);
  const b = nenulove(r, 12);
  const minus = r.shans(0.5);
  const znak = r.vybir(ZNAKY);
  const c = minus ? r.chyslo(2, 20) : nenulove(r, 12);
  const d = minus ? c - k * t : c + k * t;
  // Знак нерівності для самого кореня.
  const zk = (minus ? { '>': '<', '<': '>', '>=': '<=', '<=': '>=' }[znak] : znak) as ZnakNerivnosti;
  const korin = `${k}${kor(2, lin(1, b))}`;
  const nerivnist = `$${minus ? `${c} - ${korin}` : `${korin} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`} ${ZNAK_TEX[znak]} ${tz(d)}$`;
  const [x0, x1] = [-b, t * t - b];
  const usam = `${minus ? `Переносимо $${c}$ і ділимо на $-${k}$, знак міняється` : `Усамітнюємо корінь`}: $${kor(2, lin(1, b))} ${ZNAK_TEX[zk]} ${t}$.`;
  const pidkazka = minus ? `Спершу усамітни корінь. Обережно: ділитимеш на −${k}, тож знак нерівності зміниться.` : 'Спершу усамітни корінь, і лише тоді підноси до квадрата.';
  if (bilshe(zk)) {
    const v = strohyi(zk) ? x1 + 1 : x1;
    return {
      pytannia: `Знайди найменший цілий розв'язок нерівності ${nerivnist}.`,
      vidpovid: ch(v),
      pidkazka,
      rozviazok: `${usam} Тоді $${lin(1, b)} ${ZNAK_TEX[zk]} ${t * t}$, $x ${ZNAK_TEX[zk]} ${tz(x1)}$. Відповідь: $${tz(v)}$.`,
    };
  }
  const v = strohyi(zk) ? x1 - 1 : x1;
  return {
    pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
    vidpovid: v - x0 + 1,
    pidkazka,
    rozviazok: `${usam} Тоді $0 \\le ${lin(1, b)} ${ZNAK_TEX[zk]} ${t * t}$, $${tz(x0)} \\le x ${ZNAK_TEX[zk]} ${tz(x1)}$. Цілих чисел тут ${v - x0 + 1}.`,
  };
}

/** (x − p)√(x − q) ∨ 0: нуль кореня — теж розв'язок нестрогої нерівності. */
function mnozhnykZKorenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [p, q] = r.rizni(2, -9, 10);
    if (p === 0 || q === 0 || Math.abs(p - q) < 2) continue;
    const znak = r.vybir(ZNAKY);
    const f = korF(1, -q);
    const F0: F = (x) => (x - p) * f(x);
    const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv(F0, [p, q], z));
    const chastyny = rozv(F0, [p, q], znak);
    const pravylna = tekstChastyn(chastyny);
    const nerivnist = `$(${lin(1, -p)})${kor(2, lin(1, -q))} ${ZNAK_TEX[znak]} 0$`;
    const oblast = `Область визначення: $x \\ge ${tz(q)}$. Корінь дорівнює нулю при $x = ${tz(q)}$, а далі додатний, тож знак залежить від $${lin(1, -p)}$${p < q ? ', а цей множник тут завжди додатний' : ''}.`;
    const pidkazka = 'Спершу область визначення. Потім подивися, коли добуток дорівнює нулю і який знак має перший множник.';
    if (p > q && znak === '>=' && r.shans(0.5))
      return {
        pytannia: `Знайди найменший розв'язок нерівності ${nerivnist}.`,
        vidpovid: ch(q),
        pidkazka,
        rozviazok: `${oblast} Розв'язки: ${pravylna}. При $x = ${tz(q)}$ добуток дорівнює нулю, тож це число підходить. Відповідь: $${tz(q)}$.`,
      };
    if (p > q && !bilshe(znak) && r.shans(0.6)) {
      const tsili = tsiliChastyn(chastyny, q, p);
      return {
        pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
        vidpovid: tsili.length,
        pidkazka,
        rozviazok: `${oblast} Розв'язки: ${pravylna}. Цілих чисел тут ${tsili.length}.`,
      };
    }
    const khybni = [
      ...ZNAKY.map(mnozhyna),
      bilshe(znak) ? pravoruch(p, !strohyi(znak)) : livoruch(p, !strohyi(znak)),
      pravoruch(q, !strohyi(znak)),
      NEMAIE,
    ];
    return {
      pytannia: `Розв'яжи нерівність ${nerivnist}.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, khybni),
      pidkazka,
      rozviazok: `${oblast} Відповідь: ${pravylna}.`,
    };
  }
}

/** Вісь зі знаками різниці √(ax + b) − (x + c) уже готова: лишається прочитати з неї відповідь. */
function zaOssiu(r: Vypadok): TrenZavdannia {
  const { a, b, c, x0, x1 } = korinIPriama(r);
  const znak = r.vybir(ZNAKY);
  const f = korF(a, b);
  const F0: F = (x) => f(x) - x - c;
  const xs = [x0, x1];
  const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv(F0, xs, z));
  const pravylna = mnozhyna(znak);
  const korin = kor(2, lin(a, b));
  return {
    malunok: osZnakiv({
      tochky: [{ x: x0, vkl: true }, { x: x1 }],
      znaky: znakyIntervaliv(F0, xs),
      opys: `Вісь x з точками ${ch(x0)} і ${ch(x1)}. Лівіше від ${ch(x0)} різниці немає, між точками плюс, правіше від ${ch(x1)} мінус`,
    }),
    pytannia: `На осі показано знаки різниці $${korin} - (${lin(1, c)})$; при $x = ${tz(x1)}$ вона дорівнює нулю. Розв'яжи нерівність $${korin} ${ZNAK_TEX[znak]} ${lin(1, c)}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [...ZNAKY.map(mnozhyna), livoruch(x1, !strohyi(znak)), pravoruch(x0, true)]),
    pidkazka: `Корінь ${bilshe(znak) ? 'більший за праву частину там, де різниця додатна' : "менший за праву частину там, де різниця від'ємна"}. Перевір кожен кінець окремо.`,
    rozviazok: `Різниця має бути ${bilshe(znak) ? 'додатною' : "від'ємною"}${strohyi(znak) ? '' : ' або нулем'}, тож беремо проміжок зі знаком «${bilshe(znak) ? '+' : '−'}»${bilshe(znak) ? `, разом із $x = ${cysTex(x0)}$, бо там корінь існує й нерівність правильна` : ''}. Відповідь: ${pravylna}.`,
  };
}

// ——— Рівень 3: корінь і вираз з x, заміна, тричлен під коренем, задачі ———

/** Числа для √(ax + b) = x + c: справжній корінь x₁, сторонній s, ліва межа області визначення x₀. */
function korinIPriama(r: Vypadok) {
  for (;;) {
    const c = r.krim(-8, 8, [0]);
    const [s, x1] = r.rizni(2, -9, 12);
    const a = s + x1 + 2 * c;
    const b = c * c - s * x1;
    if (a <= 0 || a > 6 || b === 0 || Math.abs(b) > 60 || s + c >= 0 || x1 + c <= 0) continue;
    const x0 = -b / a;
    if (Number.isInteger(x0 * 2) && x1 - x0 >= 1) return { a, b, c, s, x0, x1 };
  }
}

/** √(ax + b) ∨ x + c: область визначення, корінь рівняння (другий сторонній), пробні числа. */
function korinIVyraz(r: Vypadok): TrenZavdannia {
  const { a, b, c, s, x0, x1 } = korinIPriama(r);
  const znak = r.vybir(ZNAKY);
  const f = korF(a, b);
  const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv((x) => f(x) - x - c, [x0, x1], z));
  const chastyny = rozv((x) => f(x) - x - c, [x0, x1], znak);
  const pravylna = tekstChastyn(chastyny);
  const nerivnist = `$${kor(2, lin(a, b))} ${ZNAK_TEX[znak]} ${lin(1, c)}$`;
  const [y0, y1] = [Math.min(s, x1), Math.max(s, x1)];
  const [l, p] = strohyi(znak) ? ['(', ')'] : ['[', ']'];
  // Якщо просто піднести до квадрата: x² + … ∧ 0 з обома коренями.
  const slipo = bilshe(znak) ? `${l}${ch(y0)}; ${ch(y1)}${p}` : `(−∞; ${ch(y0)}${p} ∪ ${l}${ch(y1)}; +∞)`;
  const kroky = `Область визначення: $x \\ge ${cysTex(x0)}$. Рівняння $${kor(2, lin(a, b))} = ${lin(1, c)}$ має корінь $${tz(x1)}$, а число $${tz(s)}$ стороннє: праворуч тоді $${tz(s + c)}$. Пробні числа показують: до $${tz(x1)}$ корінь більший за праву частину, після $${tz(x1)}$ менший.`;
  if (bilshe(znak) && r.shans(0.5)) {
    const tsili = tsiliChastyn(chastyny, x0, x1);
    return {
      pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
      vidpovid: tsili.length,
      pidkazka: "Знайди область визначення й корінь рівняння. Чи може права частина бути від'ємною?",
      rozviazok: `${kroky} Розв'язки: ${pravylna}, цілих серед них ${tsili.length}.`,
    };
  }
  return {
    pytannia: `Розв'яжи нерівність ${nerivnist}.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, [slipo, ...ZNAKY.map(mnozhyna), livoruch(x1, !strohyi(znak))]),
    pidkazka: "Не поспішай підносити до квадрата: права частина буває від'ємною. Область визначення, рівняння, пробні числа.",
    rozviazok: `${kroky} Відповідь: ${pravylna}.`,
  };
}

/** √(ax + b) ∨ x + c, де обидва корені справжні: [y₁, y₂] — значення x + c в них; 0 — корінь на самій межі області визначення. */
const PARY = [[0, 2], [0, 3], [0, 4], [0, 5], [2, 6], [3, 6]] as const;
function dvaKoreni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [y1, y2] = r.vybir(PARY);
    const c = r.krim(-7, 7, [0]);
    const [a, u, v] = [y1 + y2, y1 - c, y2 - c];
    const b = a * c - y1 * y2;
    if (b === 0 || Math.abs(b) > 60) continue;
    const x0 = -b / a;
    const znak = r.vybir(ZNAKY);
    const f = korF(a, b);
    const F0: F = (x) => f(x) - x - c;
    const xs = [x0, u, v];
    const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv(F0, xs, z));
    const pravylna = mnozhyna(znak);
    const [l, p] = strohyi(znak) ? ['(', ')'] : ['[', ']'];
    // Без області визначення: зліва від меншого кореня «все підходить».
    const bezOblasti = `(−∞; ${ch(u)}${p} ∪ ${l}${ch(v)}; +∞)`;
    return {
      pytannia: `Розв'яжи нерівність $${kor(2, lin(a, b))} ${ZNAK_TEX[znak]} ${lin(1, c)}$.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, [bezOblasti, ...ZNAKY.map(mnozhyna), pravoruch(v, !strohyi(znak))]),
      pidkazka: 'Рівняння має два корені, обидва справжні. Познач їх разом із межею області визначення й перевір кожен інтервал.',
      rozviazok: `Область визначення: $x \\ge ${cysTex(x0)}$. Рівняння має корені $${tz(u)}$ і $${tz(v)}$, обидва справжні. Між ними корінь більший за праву частину, після $${tz(v)}$ менший${y1 > 0 ? `, до $${tz(u)}$ теж менший` : ''}. Відповідь: ${pravylna}.`,
    };
  }
}

/** x − s√x + p ∨ 0: заміна √x = t, t ≥ 0. */
function zamina(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t2 = r.chyslo(2, 8);
    const t1 = r.shans(0.5) ? -r.chyslo(1, 7) : r.krim(1, 7, [t2]);
    const [u, w] = [Math.min(t1, t2), Math.max(t1, t2)];
    const [s, p] = [u + w, u * w];
    if (s === 0) continue;
    const znak = r.vybir(ZNAKY);
    const f = korF(1, 0);
    const F0: F = (x) => x - s * f(x) + p;
    const xs = u > 0 ? [0, u * u, w * w] : [0, w * w];
    const chastyny = rozv(F0, xs, znak);
    const pravylna = tekstChastyn(chastyny);
    const nerivnist = `$x ${s > 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}\\sqrt{x} ${p < 0 ? '-' : '+'} ${Math.abs(p)} ${ZNAK_TEX[znak]} 0$`;
    const kvadr = tex([p, -s, 1], 't');
    const zam = `Нехай $\\sqrt{x} = t$, $t \\ge 0$. Нерівність $${kvadr} ${ZNAK_TEX[znak]} 0$ має нулі $${tz(u)}$ і $${tz(w)}$.`;
    const pidkazka = "Познач √x буквою t: вийде квадратна нерівність. Пам'ятай, що t невід'ємне, і повернися до x.";
    if (!bilshe(znak)) {
      const tsili = tsiliChastyn(chastyny, 0, w * w);
      return {
        pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
        vidpovid: tsili.length,
        pidkazka,
        rozviazok: `${zam} ${u > 0 ? `Тоді $${u} ${ZNAK_TEX[znak]} \\sqrt{x} ${ZNAK_TEX[znak]} ${w}$` : `Тоді $0 \\le \\sqrt{x} ${ZNAK_TEX[znak]} ${w}$`}. Розв'язки: ${pravylna}, цілих серед них ${tsili.length}.`,
      };
    }
    const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv(F0, xs, z));
    return {
      pytannia: `Розв'яжи нерівність ${nerivnist}.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, [
        ...ZNAKY.map(mnozhyna),
        pravoruch(w, !strohyi(znak)),
        `(−∞; ${ch(u > 0 ? u * u : 0)}) ∪ ${pravoruch(w * w, !strohyi(znak))}`,
        ...(u > 0 ? [pravoruch(w * w, !strohyi(znak))] : []),
      ]),
      pidkazka,
      rozviazok: `${zam} ${u > 0 ? `Тоді $\\sqrt{x} ${strohyi(znak) ? '<' : '\\le'} ${u}$ або $\\sqrt{x} ${ZNAK_TEX[znak]} ${w}$` : `Тоді $\\sqrt{x} ${ZNAK_TEX[znak]} ${w}$`}. Відповідь: ${pravylna}.`,
    };
  }
}

/** √(x² + px + q) ∨ t: область визначення — два промені. [відстань m, ширина D, t]: m(D + m) = t². */
const TRIIKY = [[1, 3, 2], [1, 8, 3], [2, 6, 4], [4, 5, 6], [3, 9, 6], [2, 16, 6], [4, 12, 8]] as const;
function trychlenPidKorenem(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, D, t] = r.vybir(TRIIKY);
    const u = r.chyslo(-9, 4);
    const v = u + D;
    const [p, q] = [-(u + v), u * v];
    if (p === 0 || Math.abs(q) > 60) continue;
    const znak = r.vybir(ZNAKY);
    const f: F = (x) => {
      const y = (x - u) * (x - v);
      return y < 0 ? NaN : Math.sqrt(y);
    };
    const xs = [u - m, u, v, v + m];
    const chastyny = rozv((x) => f(x) - t, xs, znak);
    const pravylna = tekstChastyn(chastyny);
    const kv = tex([q, p, 1]);
    const nerivnist = `$${kor(2, kv)} ${ZNAK_TEX[znak]} ${t}$`;
    const pidkazka = "Дві умови: вираз під коренем невід'ємний, а його значення порівнюємо з квадратом числа праворуч. Познач усе на одній осі.";
    const druha = `$${kv} ${ZNAK_TEX[znak]} ${t * t}$, тобто $${tex([q - t * t, p, 1])} ${ZNAK_TEX[znak]} 0$`;
    if (!bilshe(znak)) {
      const tsili = tsiliChastyn(chastyny, xs[0], xs[3]);
      return {
        pytannia: `Скільки цілих розв'язків має нерівність ${nerivnist}?`,
        vidpovid: tsili.length,
        pidkazka,
        rozviazok: `Перша умова: $${kv} \\ge 0$, звідки $x \\le ${tz(u)}$ або $x \\ge ${tz(v)}$. Друга: ${druha}, звідки $x$ від $${tz(xs[0])}$ до $${tz(xs[3])}$${strohyi(znak) ? ' без кінців' : ' включно'}. Спільне: ${pravylna}, цілих чисел тут ${tsili.length}.`,
      };
    }
    const mnozhyna = (z: ZnakNerivnosti) => tekstChastyn(rozv((x) => f(x) - t, xs, z));
    return {
      pytannia: `Розв'яжи нерівність ${nerivnist}.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, [...ZNAKY.map(mnozhyna), pravoruch(xs[3], !strohyi(znak)), `(−∞; ${ch(u)}] ∪ [${ch(v)}; +∞)`]),
      pidkazka,
      rozviazok: `Підносимо до квадрата: ${druha}. Нулі $${tz(xs[0])}$ і $${tz(xs[3])}$, тож беремо проміжки по краях. Там вираз під коренем більший за нуль. Відповідь: ${pravylna}.`,
    };
  }
}

/** Формули з коренем із життя: найбільше чи найменше значення того, що під коренем. */
function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['obrii', 'maiatnyk', 'halma', 'padinnia'] as const);
  if (vyd === 'obrii') {
    const t = r.chyslo(2, 9);
    const d = 36 * t;
    return {
      pytannia: `Відстань до обрію в кілометрах наближено дорівнює $3{,}6\\sqrt{h}$, де $h$ — висота очей над водою в метрах. На якій найменшій висоті мають бути очі, щоб обрій був не ближче ніж за $${tdes(d, 1)}$ км?`,
      vidpovid: t * t,
      odynytsi: 'м',
      pidkazka: `Склади нерівність зі знаком «не менше» і спершу оціни сам корінь: поділи ${des(d, 1)} на 3,6.`,
      rozviazok: `$3{,}6\\sqrt{h} \\ge ${tdes(d, 1)}$, $\\sqrt{h} \\ge ${t}$, $h \\ge ${t * t}$. Найменша висота ${t * t} м.`,
    };
  }
  if (vyd === 'maiatnyk') {
    const T = r.vybir([10, 12, 14, 16, 18, 20, 24, 26, 30, 40, 50]);
    const s = T / 2;
    return {
      pytannia: `Одне повне коливання маятника триває приблизно $2\\sqrt{l}$ секунд, де $l$ — довжина нитки в метрах. Коливання має тривати не довше ніж $${tdes(T, 1)}$ с. Якою найбільшою може бути довжина нитки?`,
      vidpovid: des(s * s, 2),
      odynytsi: 'м',
      pidkazka: `Склади нерівність зі знаком «не більше»: два корені з l не більші за ${des(T, 1)}.`,
      rozviazok: `$2\\sqrt{l} \\le ${tdes(T, 1)}$, $\\sqrt{l} \\le ${tdes(s, 1)}$, $0 \\le l \\le ${tdes(s * s, 2)}$. Найбільша довжина ${des(s * s, 2)} м.`,
    };
  }
  if (vyd === 'halma') {
    const t = r.chyslo(3, 9);
    return {
      pytannia: `Швидкість автомобіля за гальмівним слідом на сухому асфальті приблизно дорівнює $13\\sqrt{s}$ км/год, де $s$ — довжина сліду в метрах. Автомобіль їхав не швидше ніж ${13 * t} км/год. Якою найбільшою може бути довжина сліду?`,
      vidpovid: t * t,
      odynytsi: 'м',
      pidkazka: `Поділи ${13 * t} на 13: корінь не більший за це число. А що тоді під коренем?`,
      rozviazok: `$13\\sqrt{s} \\le ${13 * t}$, $\\sqrt{s} \\le ${t}$, $0 \\le s \\le ${t * t}$. Найбільша довжина ${t * t} м.`,
    };
  }
  const t = r.chyslo(2, 6);
  return {
    pytannia: `Камінь падає з висоти $h$ метрів приблизно $\\sqrt{\\frac{h}{5}}$ секунд. Він падав менше ніж ${t} с. Якою найбільшою могла бути висота, якщо це ціле число метрів?`,
    vidpovid: 5 * t * t - 1,
    odynytsi: 'м',
    pidkazka: 'Піднеси обидві частини до квадрата й домнож на 5. Нерівність строга!',
    rozviazok: `$\\frac{h}{5} < ${t * t}$, тож $0 \\le h < ${5 * t * t}$. Найбільше ціле число тут $${5 * t * t - 1}$, тож висота ${5 * t * t - 1} м.`,
  };
}

export default {
  rivni: ['корінь і число', 'вираз під коренем, корінь і корінь, множник із коренем', 'корінь і вираз з x, заміна, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([korinBilshyi, korinMenshyi, korinMenshyi, vidiemneChyNul, vidiemneChyNul, kubichnyi, vybirZChyslom, vybirZChyslom])(r);
    if (riven === 2) return r.vybir([liniinyiPidKorenem, liniinyiPidKorenem, korinIKorin, korinIKorin, usamitnyty, mnozhnykZKorenem, mnozhnykZKorenem, zaOssiu])(r);
    return r.vybir([korinIVyraz, korinIVyraz, korinIVyraz, dvaKoreni, dvaKoreni, zamina, zamina, trychlenPidKorenem, trychlenPidKorenem, zadacha, zadacha])(r);
  },
} satisfies Henerator;
