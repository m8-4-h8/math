// Функція y = x²: значення за x (і від'ємні, і десяткові), чи лежить точка на параболі, x за y, порівняння
// значень (протилежні x — однакові y), найменше й найбільше значення, графічне розв'язування x² = kx + b і x² = c.
import { ch, des, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tvd, tz } from '../alhebra.ts';
import { parabola } from '../parabola.ts';

const tochka = (x: string, y: string) => `$(${x};\\, ${y})$`;
const ZNAKY = ['<', '=', '>'];

// y = x² при цілому або десятковому x.
function znachennia(r: Vypadok): TrenZavdannia {
  if (r.shans(0.6)) {
    const x = r.krim(-12, 12, [0]);
    return {
      pytannia: `Функцію задано формулою $y = x^2$. Знайди $y$, якщо $x = ${tz(x)}$.`,
      vidpovid: x * x,
      nevidome: '$y$',
      pidkazka: x < 0 ? 'Від’ємне число підставляй у дужках: квадрат від’ємного числа додатний.' : `Помнож ${x} на ${x}.`,
      rozviazok: `y = ${tvd(x)} · ${tvd(x)} = ${x * x}`,
    };
  }
  const x10 = r.krim(-15, 15, [0, -10, 10]);
  const d = x10 < 0 ? `(${des(x10, 1)})` : des(x10, 1);
  return {
    pytannia: `Функцію задано формулою $y = x^2$. Знайди $y$, якщо $x = ${tdes(x10, 1)}$.`,
    vidpovid: des(x10 * x10, 2),
    nevidome: '$y$',
    pidkazka: 'Десятковий дріб з одним знаком після коми в квадраті має два знаки після коми.',
    rozviazok: `y = ${d} · ${d} = ${des(x10 * x10, 2)}`,
  };
}

// Чи лежить точка на графіку: пастки — мінус у y, переставлені координати, −x² замість x².
function chyNalezhyt(r: Vypadok): TrenZavdannia {
  const x = r.krim(-9, 9, [0, 1, -1]);
  const vyd = r.vybir(['tak', 'tak', 'minus', 'perestavleni', 'blyzko']);
  const [px, py] =
    vyd === 'tak' ? [x, x * x] : vyd === 'minus' ? [x, -x * x] : vyd === 'perestavleni' ? [x * x, x] : [x, x * x + r.vybir([-1, 1, 2 * Math.abs(x)])];
  const tak = py === px * px;
  return {
    pytannia: `Чи належить графіку функції $y = x^2$ точка ${tochka(tz(px), tz(py))}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав абсцису (перше число) у формулу і порівняй з ординатою (другим числом).',
    rozviazok: `${tvd(px)} · ${tvd(px)} = ${px * px}${tak ? ` — це ордината точки, тож належить.` : `, а ордината ${ch(py)}, тож не належить.`}`,
  };
}

// x за y: скільки значень і яке від'ємне / додатне.
function xZaY(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['vid', 'dod', 'skilky', 'skilky']);
  if (vyd === 'skilky') {
    const c = r.vybir([r.chyslo(1, 12) ** 2, r.chyslo(2, 30), 0, -r.chyslo(1, 25)]);
    const vidpovid = c > 0 ? 'два' : c === 0 ? 'одне' : 'жодного';
    return {
      pytannia: `Скільки є значень $x$, при яких функція $y = x^2$ дорівнює $${tz(c)}$?`,
      vidpovid,
      varianty: ['жодного', 'одне', 'два'],
      pidkazka: 'Квадрат числа не буває від’ємним, а протилежні числа мають однакові квадрати.',
      rozviazok:
        c > 0
          ? `Два: додатне число і протилежне до нього дають у квадраті ${c}.`
          : c === 0
            ? 'Одне: лише x = 0 дає y = 0 — це вершина параболи.'
            : `Жодного: x² ≥ 0, а ${ch(c)} — від’ємне. Парабола лежить не нижче осі x.`,
    };
  }
  const n = r.chyslo(2, 15);
  return {
    pytannia: `При якому ${vyd === 'vid' ? 'від’ємному' : 'додатному'} значенні $x$ функція $y = x^2$ набуває значення $${n * n}$?`,
    vidpovid: ch(vyd === 'vid' ? -n : n),
    nevidome: '$x$',
    pidkazka: `${n * n} — квадрат якого числа? Таких чисел два.`,
    rozviazok: `${n} · ${n} = ${n * n} і (−${n}) · (−${n}) = ${n * n}. ${vyd === 'vid' ? 'Від’ємне' : 'Додатне'} з них — ${ch(vyd === 'vid' ? -n : n)}.`,
  };
}

// Порівняти значення функції при двох x.
function porivniaty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a10 = r.krim(-40, 40, [0]);
    const b10 = r.shans(0.3) ? -a10 : r.krim(-40, 40, [0]);
    if (a10 === b10) continue;
    if (Math.sign(a10) === Math.sign(b10) && r.shans(0.6)) continue; // частіше різні знаки — там пастка
    const ya = a10 * a10;
    const yb = b10 * b10;
    const znak = ya < yb ? '<' : ya === yb ? '=' : '>';
    const t = (v: number) => (v % 10 === 0 ? tz(v / 10) : tdes(v, 1));
    const tt = (v: number) => (v % 10 === 0 ? ch(v / 10) : des(v, 1));
    return {
      pytannia: `Порівняй значення функції $y = x^2$ при $x = ${t(a10)}$ і при $x = ${t(b10)}$. Яке має стояти між ними: $y(${t(a10)})$ □ $y(${t(b10)})$?`,
      vidpovid: znak,
      varianty: ZNAKY,
      pidkazka: 'Квадрат залежить лише від модуля числа: порівняй числа без знаків.',
      rozviazok: `|${tt(a10)}| ${Math.abs(a10) < Math.abs(b10) ? '<' : Math.abs(a10) === Math.abs(b10) ? '=' : '>'} |${tt(b10)}|, тому й квадрати: ${des(ya, 2)} ${znak} ${des(yb, 2)}.`,
    };
  }
}

// Найменше / найбільше значення виразів на зразок x² − 19, 18 + (x − 3)², 17 − x².
function ekstremum(r: Vypadok): TrenZavdannia {
  const c = r.krim(-25, 25, [0]);
  const a = r.krim(-9, 9, [0]);
  const vyd = r.vybir(['min1', 'min2', 'max']);
  const zsuv = `(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2`;
  if (vyd === 'max') {
    return {
      pytannia: `Знайди найбільше значення виразу $${c} - ${r.shans() ? 'x^2' : zsuv}$.`,
      vidpovid: ch(c),
      pidkazka: 'Квадрат не менший від нуля, тож від числа віднімаємо щонайменше 0.',
      rozviazok: `Квадрат ≥ 0, тому вираз ≤ ${ch(c)}; значення ${ch(c)} буде, коли квадрат дорівнює 0.`,
    };
  }
  const zapys = vyd === 'min1' ? `x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : `${tz(c)} + ${zsuv}`;
  return {
    pytannia: `Знайди найменше значення виразу $${zapys}$.`,
    vidpovid: ch(c),
    pidkazka: 'Найменше значення квадрата — 0. Коли він дорівнює нулю?',
    rozviazok: `Квадрат ≥ 0, тому вираз ≥ ${ch(c)}; значення ${ch(c)} буде при x = ${vyd === 'min1' ? 0 : ch(a)}.`,
  };
}

// Графічне розв'язування x² = kx + b: корені — цілі r1 < r2 від −3 до 3.
function hrafichno(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [r1, r2] = r.rizni(2, -3, 3).sort((p, q) => p - q);
    const k = r1 + r2;
    const b = -r1 * r2;
    if (k === 0 && b === 0) continue;
    const prava = `${k === 0 ? '' : k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`}${b === 0 ? '' : b < 0 ? ` - ${-b}` : k === 0 ? `${b}` : ` + ${b}`}`;
    const pravaT = prava.replace(/-/g, '−');
    const bilshyi = r.shans();
    return {
      pytannia: `За графіками знайди ${bilshyi ? 'більший' : 'менший'} корінь рівняння $x^2 = ${prava}$.`,
      malunok: parabola({ m: 3, yMin: -2, priama: { k, b, pidpys: `y = ${pravaT}` } }),
      vidpovid: ch(bilshyi ? r2 : r1),
      nevidome: '$x$',
      pidkazka: 'Корені — абсциси (x) точок перетину параболи і прямої.',
      rozviazok: `Графіки перетинаються в точках з абсцисами ${ch(r1)} і ${ch(r2)}. Перевірка: ${tvd(r1)} · ${tvd(r1)} = ${r1 * r1} і ${tvd(r2)} · ${tvd(r2)} = ${r2 * r2} — стільки ж дає права частина ${pravaT} при тих самих x.`,
    };
  }
}

// x² = c: скільки коренів (з малюнком горизонтальної прямої).
function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const c = r.vybir([1, 4, 9, 2, 5, 0, -1, -2, -3]);
  const vidpovid = c > 0 ? 'два' : c === 0 ? 'один' : 'жодного';
  return {
    pytannia: `Скільки коренів має рівняння $x^2 = ${tz(c)}$? Подивись, скільки разів пряма $y = ${tz(c)}$ перетинає параболу.`,
    malunok: parabola({ m: 3, yMin: Math.min(-1, c - 1), horyzontal: { c, pidpys: `y = ${ch(c)}` } }),
    vidpovid,
    varianty: ['жодного', 'один', 'два'],
    pidkazka: 'Парабола лежить не нижче осі x і симетрична відносно осі y.',
    rozviazok:
      c > 0 ? `Пряма y = ${c} вище вершини — перетинає обидві гілки: два корені.` : c === 0 ? 'Пряма y = 0 — це вісь x, вона торкається параболи лише у вершині: один корінь x = 0.' : `Пряма y = ${ch(c)} нижче осі x, а парабола — не нижче: коренів немає.`,
  };
}

export default {
  rivni: ['значення і точки графіка', 'властивості: x за y, порівняння, найменше значення', 'графічне розв’язування'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znachennia, znachennia, chyNalezhyt])(r);
    if (riven === 2) return r.vybir([xZaY, porivniaty, ekstremum, chyNalezhyt])(r);
    return r.vybir([hrafichno, hrafichno, skilkyKoreniv, ekstremum])(r);
  },
} satisfies Henerator;
