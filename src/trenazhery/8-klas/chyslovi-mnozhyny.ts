// Множини й числові множини N ⊂ Z ⊂ Q ⊂ R: чи належить число множині, найменша множина числа, раціональне чи
// ірраціональне (пастки √16, 12/4, 3,14, 0,(3)), підмножина, кількість елементів (і порожня множина);
// порівняння дійсних чисел (√n і десятковий дріб, π), між якими цілими лежить √n, найбільше з трьох чисел.
import { ch, des, mnozh, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

type Klas = 'N' | 'Z' | 'Q' | 'I';
interface Chyslo {
  tex: string;
  klas: Klas;
  chomu: string;
}
const RANG: Record<Klas, number> = { N: 0, Z: 1, Q: 2, I: 3 };
const MNOZHYNY = ['N', 'Z', 'Q', 'R'] as const;
type Mnozhyna = (typeof MNOZHYNY)[number];
const RANG_M: Record<Mnozhyna, number> = { N: 0, Z: 1, Q: 2, R: 3 };
const NAZVA: Record<Mnozhyna, string> = { N: 'натуральних чисел', Z: 'цілих чисел', Q: 'раціональних чисел', R: 'дійсних чисел' };
const bb = (m: Mnozhyna) => `\\mathbb{${m}}`;
const KVADRATY = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
const elementiv = (n: number) => `${n} ${mnozh(n, 'елемент', 'елементи', 'елементів')}`;

/** Випадкове число з поясненням, до якої множини воно належить. */
function chyslo(r: Vypadok, vyd = r.vybir(['nat', 'nul', 'vidiemne', 'drib', 'des', 'period', 'korinKv', 'minusKorinKv', 'korinDes', 'korin', 'korin', 'pi', 'nepereodychnyi', 'dribTsilyi'])): Chyslo {
  switch (vyd) {
    case 'nat': {
      const n = r.chyslo(1, 99);
      return { tex: `${n}`, klas: 'N', chomu: `${n} — натуральне число` };
    }
    case 'nul':
      return { tex: '0', klas: 'Z', chomu: '0 — ціле число, але не натуральне: натуральні числа починаються з 1' };
    case 'vidiemne': {
      const n = r.chyslo(1, 50);
      return { tex: `-${n}`, klas: 'Z', chomu: `${ch(-n)} — ціле від’ємне число, не натуральне` };
    }
    case 'drib': {
      const q = r.chyslo(2, 9);
      const p = r.krim(1, 20, Array.from({ length: 20 }, (_, i) => i + 1).filter((v) => v % q === 0));
      const minus = r.shans(0.4);
      return { tex: `${minus ? '-' : ''}\\frac{${p}}{${q}}`, klas: 'Q', chomu: `$${minus ? '-' : ''}\\frac{${p}}{${q}}$ — дріб, раціональне, але не ціле число` };
    }
    case 'des': {
      const c = r.krim(-99, 99, [0, -90, -80, -70, -60, -50, -40, -30, -20, -10, 10, 20, 30, 40, 50, 60, 70, 80, 90]);
      return { tex: tdes(c, 1), klas: 'Q', chomu: `${des(c, 1)} — скінченний десятковий дріб: раціональне, але не ціле число` };
    }
    case 'period': {
      const a = r.chyslo(0, 5);
      const b = r.chyslo(1, 9);
      return { tex: `${a}{,}(${b})`, klas: 'Q', chomu: `${a},(${b}) — нескінченний періодичний дріб, а такі дроби раціональні` };
    }
    case 'korinKv': {
      const n = r.chyslo(2, 12);
      return { tex: `\\sqrt{${n * n}}`, klas: 'N', chomu: `$\\sqrt{${n * n}} = ${n}$ — натуральне число, хоч і записане через корінь` };
    }
    case 'minusKorinKv': {
      const n = r.chyslo(1, 12);
      return { tex: `-\\sqrt{${n * n}}`, klas: 'Z', chomu: `$-\\sqrt{${n * n}} = -${n}$ — ціле від’ємне число` };
    }
    case 'korinDes': {
      const n = r.krim(1, 9, []);
      return { tex: `\\sqrt{${tdes(n * n, 2)}}`, klas: 'Q', chomu: `$\\sqrt{${tdes(n * n, 2)}} = ${tdes(n, 1)}$ — десятковий дріб, раціональне число` };
    }
    case 'korin': {
      const n = r.krim(2, 99, KVADRATY);
      const minus = r.shans(0.3);
      return {
        tex: `${minus ? '-' : ''}\\sqrt{${n}}`,
        klas: 'I',
        chomu: `$${minus ? '-' : ''}\\sqrt{${n}}$ — ірраціональне число: ${n} не є квадратом цілого числа, тож корінь — нескінченний неперіодичний дріб`,
      };
    }
    case 'pi':
      return { tex: '\\pi', klas: 'I', chomu: 'π — ірраціональне число, а 3,14 — лише його наближення' };
    case 'nepereodychnyi':
      return { tex: '0{,}1010010001\\ldots', klas: 'I', chomu: 'після коми щоразу на один нуль більше — дріб нескінченний і неперіодичний, тож число ірраціональне' };
    default: {
      const q = r.chyslo(2, 6);
      const k = r.chyslo(2, 9);
      return { tex: `\\frac{${q * k}}{${q}}`, klas: 'N', chomu: `$\\frac{${q * k}}{${q}} = ${k}$ — натуральне число` };
    }
  }
}

// Чи правильно, що x ∈ M (або x ∉ M)?
function nalezhnist(r: Vypadok): TrenZavdannia {
  const x = chyslo(r);
  const m = r.vybir([...MNOZHYNY]);
  const ne = r.shans(0.3);
  const nalezhyt = RANG[x.klas] <= RANG_M[m];
  return {
    pytannia: `Чи правильно, що $${x.tex} ${ne ? '\\notin' : '\\in'} ${bb(m)}$?`,
    vidpovid: nalezhyt !== ne ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'N — натуральні, Z — цілі, Q — раціональні, R — дійсні. Спершу з’ясуй, яке це число (корінь чи дріб спершу обчисли, якщо можна).',
    rozviazok: `${x.chomu}. Отже, воно ${nalezhyt ? 'належить' : 'не належить'} множині ${NAZVA[m]} ${m}.`,
  };
}

// Найменша з множин N, Z, Q, R, якій належить число.
function naimensha(r: Vypadok): TrenZavdannia {
  const x = chyslo(r);
  const m: Mnozhyna = x.klas === 'I' ? 'R' : x.klas;
  return {
    pytannia: `До якої найменшої з множин $\\mathbb{N}$, $\\mathbb{Z}$, $\\mathbb{Q}$, $\\mathbb{R}$ належить число $${x.tex}$?`,
    vidpovid: m,
    varianty: [...MNOZHYNY],
    pidkazka: 'Множини вкладені одна в одну: N ⊂ Z ⊂ Q ⊂ R. Перевіряй по черзі, починаючи з N.',
    rozviazok: `${x.chomu}. Найменша множина — ${m} (${NAZVA[m]}).`,
  };
}

// Раціональне чи ірраціональне — з пастками √16, 3,14, 22/7, 0,(3).
function ratsionalne(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['korinKv', 'korinDes', 'korin', 'korin', 'pi', 'nepereodychnyi', 'period', 'dribTsilyi', 'pi314', 'dvadtsiatdvaSomykh']);
  let x: Chyslo;
  if (vyd === 'pi314') x = { tex: '3{,}14', klas: 'Q', chomu: '3,14 — скінченний десятковий дріб, раціональне число. Це лише наближення π, а не саме π' };
  else if (vyd === 'dvadtsiatdvaSomykh') x = { tex: '\\frac{22}{7}', klas: 'Q', chomu: '$\\frac{22}{7}$ — звичайний дріб, раціональне число (наближення π, а не саме π)' };
  else x = chyslo(r, vyd);
  const rats = x.klas !== 'I';
  return {
    pytannia: `Раціональне чи ірраціональне число $${x.tex}$?`,
    vidpovid: rats ? 'раціональне' : 'ірраціональне',
    varianty: ['раціональне', 'ірраціональне'],
    pidkazka: 'Раціональне число можна записати дробом m/n — це скінченний або періодичний десятковий дріб. Корінь спершу спробуй обчислити.',
    rozviazok: `${x.chomu}.${rats && x.klas !== 'Q' ? ' А всі цілі числа раціональні.' : ''}`,
  };
}

const mnozhynaTex = (a: number[]) => (a.length ? `\\{${a.map((v) => (v < 0 ? `-${-v}` : `${v}`)).join(';\\ ')}\\}` : '\\varnothing');

// Чи є B підмножиною A.
function pidmnozhyna(r: Vypadok): TrenZavdannia {
  const a = r.rizni(r.chyslo(4, 6), 1, 12).sort((p, q) => p - q);
  const vyd = r.vybir(['tak', 'tak', 'ni', 'porozhnia']);
  let b: number[];
  let zaivyi: number | undefined;
  if (vyd === 'porozhnia') b = [];
  else {
    b = r.peremishaty([...a]).slice(0, r.chyslo(2, 3));
    if (vyd === 'ni') {
      for (;;) {
        const z = r.chyslo(1, 15);
        if (!a.includes(z)) {
          zaivyi = z;
          b[b.length - 1] = z;
          break;
        }
      }
    }
    b.sort((p, q) => p - q);
  }
  const tak = zaivyi === undefined;
  return {
    pytannia: `$A = ${mnozhynaTex(a)}$, $B = ${mnozhynaTex(b)}$. Чи правильно, що $B \\subset A$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'B — підмножина A, якщо кожен елемент B є і в A. Перевір елементи B по одному.',
    rozviazok:
      vyd === 'porozhnia'
        ? 'Так: порожня множина є підмножиною будь-якої множини.'
        : tak
          ? `Так: кожен елемент B (${b.join('; ')}) є в A.`
          : `Ні: елемент ${zaivyi} є в B, але його немає в A.`,
  };
}

/** Довга множина — звичайним текстом: він, на відміну від формули, переноситься після «;». */
const perelik = (a: number[]) => `{${a.map((v) => ch(v)).join('; ')}}`;

// Скільки елементів у множині: дільники, цілі числа на проміжку, корені рівняння.
function kilkist(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['dilnyky', 'tsili', 'koreni']);
  if (vyd === 'dilnyky') {
    const n = r.chyslo(6, 60);
    const d = Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
    return {
      pytannia: `Скільки елементів має множина натуральних дільників числа ${n}?`,
      vidpovid: d.length,
      pidkazka: 'Випиши дільники парами: 1 і саме число, далі 2 і частка, і так далі.',
      rozviazok: `${perelik(d)} — ${elementiv(d.length)}.`,
    };
  }
  if (vyd === 'tsili') {
    const a = r.chyslo(1, 6);
    const b = r.chyslo(0, 6);
    const strohoLivo = r.shans();
    const pochatok = strohoLivo ? -a + 1 : -a;
    const els = Array.from({ length: b - pochatok + 1 }, (_, i) => pochatok + i);
    return {
      pytannia: `Скільки елементів має множина цілих чисел $x$, для яких $-${a} ${strohoLivo ? '<' : '\\le'} x \\le ${b}$?`,
      vidpovid: els.length,
      pidkazka: `Випиши всі цілі числа від найменшого до ${b}. Чи входить саме число ${ch(-a)}?`,
      rozviazok: `${perelik(els)} — ${elementiv(els.length)}.`,
    };
  }
  const c = r.vybir([-r.chyslo(1, 25), 0, r.vybir(KVADRATY)]);
  const n = c < 0 ? 0 : c === 0 ? 1 : 2;
  return {
    pytannia: `Множина $A$ складається з коренів рівняння $x^2 = ${c < 0 ? `-${-c}` : c}$. Скільки в ній елементів?`,
    vidpovid: n,
    pidkazka: 'Скільки чисел у квадраті дають праву частину? Згадай параболу y = x².',
    rozviazok:
      c < 0
        ? `Жодного: квадрат не буває від’ємним. $A = \\varnothing$ — порожня множина, 0 елементів.`
        : c === 0
          ? '$A = \\{0\\}$ — 1 елемент.'
          : `$A = \\{-${Math.sqrt(c)};\\ ${Math.sqrt(c)}\\}$ — 2 елементи.`,
  };
}

// Порівняння: √n і десятковий дріб, −√n і −d, π і 3,14 / 3,15, періодичний дріб і скінченний.
function porivniaty(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['korin', 'korin', 'minusKorin', 'pi', 'period']);
  const ZNAKY = ['<', '=', '>'];
  if (vyd === 'pi') {
    const d = r.vybir([314, 315, 313, 316, 3141, 3142]);
    const z = d > 1000 ? 3 : 2;
    const znak = Math.PI < d / 10 ** z ? '<' : '>';
    return {
      pytannia: `Порівняй: $\\pi$ □ $${tdes(d, z)}$.`,
      vidpovid: znak,
      varianty: ZNAKY,
      pidkazka: 'π = 3,14159… — порівнюй цифри зліва направо.',
      rozviazok: `π = 3,14159…, тож π ${znak} ${des(d, z)}.`,
    };
  }
  if (vyd === 'period') {
    const a = r.chyslo(0, 5);
    const b = r.chyslo(1, 8);
    // a,b і a,bb менші за a,(b); a,b(b+1) — більше.
    const [insha, z] = r.vybir([[10 * a + b, 1], [100 * a + 11 * b, 2], [100 * a + 10 * b + b + 1, 2]] as [number, number][]);
    const znak = a + b / 9 < insha / 10 ** z ? '<' : '>';
    return {
      pytannia: `Порівняй: $${a}{,}(${b})$ □ $${tdes(insha, z)}$.`,
      vidpovid: znak,
      varianty: ZNAKY,
      pidkazka: 'Розпиши періодичний дріб кількома цифрами після коми і порівнюй цифри зліва направо.',
      rozviazok: `${a},(${b}) = ${a},${String(b).repeat(4)}…, тож ${a},(${b}) ${znak} ${des(insha, z)}.`,
    };
  }
  for (;;) {
    const n = r.krim(2, 99, KVADRATY);
    const d10 = r.krim(Math.max(11, Math.floor(Math.sqrt(n) * 10) - 4), Math.floor(Math.sqrt(n) * 10) + 5, [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    const kv = d10 * d10;
    if (kv === n * 100) continue;
    const menshe = n * 100 < kv; // √n < d
    const minus = vyd === 'minusKorin';
    const znak = menshe !== minus ? '<' : '>';
    const lv = `${minus ? '-' : ''}\\sqrt{${n}}`;
    const pv = minus ? `-${tdes(d10, 1)}` : tdes(d10, 1);
    return {
      pytannia: `Порівняй: $${lv}$ □ $${pv}$.`,
      vidpovid: znak,
      varianty: ZNAKY,
      pidkazka: minus
        ? 'Спершу порівняй числа без мінусів (підніси обидва до квадрата), а потім згадай: з двох від’ємних більше те, модуль якого менший.'
        : 'Обидва числа додатні — порівняй їхні квадрати.',
      rozviazok: `${des(d10, 1)} · ${des(d10, 1)} = ${des(kv, 2)}, ${menshe ? 'а це більше' : 'а це менше'} за ${n}. Тому $\\sqrt{${n}} ${menshe ? '<' : '>'} ${tdes(d10, 1)}$${minus ? `, а для протилежних чисел знак змінюється: $${lv} ${znak} ${pv}$` : ''}.`,
    };
  }
}

// Між якими сусідніми цілими лежить √n (або −√n).
function mizhTsilymy(r: Vypadok): TrenZavdannia {
  const n = r.krim(2, 200, [...KVADRATY, 169, 196, 1]);
  const k = Math.floor(Math.sqrt(n));
  const minus = r.shans(0.3);
  const vidp = minus ? -(k + 1) : k;
  return {
    pytannia: `Між якими двома сусідніми цілими числами лежить число $${minus ? '-' : ''}\\sqrt{${n}}$? Запиши менше з них.`,
    vidpovid: ch(vidp),
    pidkazka: `Знайди два сусідні квадрати цілих чисел, між якими лежить ${n}.${minus ? ' Для від’ємного числа менше — те, що далі від нуля.' : ''}`,
    rozviazok: `${k} · ${k} = ${k * k} і ${k + 1} · ${k + 1} = ${(k + 1) ** 2}, тож $${k} < \\sqrt{${n}} < ${k + 1}$.${minus ? ` Тоді $${-(k + 1)} < -\\sqrt{${n}} < ${-k}$, менше — ${ch(-(k + 1))}.` : ''}`,
  };
}

// Найбільше (найменше) з трьох дійсних чисел: √n, десятковий дріб, π або періодичний дріб.
function naibilshe(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.krim(2, 15, [4, 9]);
    const d10 = r.chyslo(15, 39);
    if (d10 % 10 === 0) continue;
    const tretie = r.shans() ? { tex: '\\pi', v: Math.PI, t: 'π ≈ 3,14' } : (() => {
      const a = r.chyslo(1, 3);
      const b = r.chyslo(1, 8);
      return { tex: `${a}{,}(${b})`, v: a + b / 9, t: `${a},(${b}) = ${a},${String(b).repeat(3)}…` };
    })();
    const chysla = [
      { tex: `\\sqrt{${n}}`, v: Math.sqrt(n), t: `√${n} ≈ ${Math.sqrt(n).toFixed(2).replace('.', ',')}` },
      { tex: tdes(d10, 1), v: d10 / 10, t: des(d10, 1) },
      tretie,
    ];
    const vp = chysla.map((c) => c.v);
    if (Math.min(...vp.flatMap((a, i) => vp.filter((_, j) => j > i).map((b) => Math.abs(a - b)))) < 0.05) continue;
    const poriadok = r.peremishaty(chysla);
    const naib = r.shans(0.6);
    const tsil = naib ? Math.max(...vp) : Math.min(...vp);
    const liter = ['А', 'Б', 'В'];
    const i = poriadok.findIndex((c) => c.v === tsil);
    return {
      pytannia: `Яке з чисел ${naib ? 'найбільше' : 'найменше'}: А) $${poriadok[0].tex}$; Б) $${poriadok[1].tex}$; В) $${poriadok[2].tex}$?`,
      vidpovid: liter[i],
      varianty: liter,
      pidkazka: 'Запиши кожне число десятковим дробом (корінь — наближено, через квадрати сусідніх чисел) і порівняй.',
      rozviazok: `${poriadok.map((c, j) => `${liter[j]}) ${c.t}`).join('; ')}. ${naib ? 'Найбільше' : 'Найменше'} — ${liter[i]}.`,
    };
  }
}

export default {
  rivni: ['чи належить число множині', 'раціональні й ірраціональні, підмножини', 'порівняння дійсних чисел'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([nalezhnist, nalezhnist, naimensha, naimensha])(r);
    if (riven === 2) return r.vybir([ratsionalne, ratsionalne, pidmnozhyna, kilkist, naimensha])(r);
    return r.vybir([porivniaty, porivniaty, mizhTsilymy, naibilshe])(r);
  },
} satisfies Henerator;
