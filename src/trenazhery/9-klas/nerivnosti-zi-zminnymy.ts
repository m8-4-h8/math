// Нерівності зі змінними (Істер, алгебра 9, § 4): чи є число розв'язком нерівності (підстановка), цілі розв'язки
// подвійної нерівності, найменший і найбільший цілий розв'язок, «скільки з чисел задовольняють нерівність»,
// нерівності з квадратом і коренем, які розв'язуються без перетворень, натуральні розв'язки √a < x ≤ b.
import { ch, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';

type Znak = '<' | '>' | '\\le' | '\\ge';
const ZMINNI = ['x', 'y', 'a', 'p', 't'];
const vykonano = (l: number, z: Znak, p: number) => (z === '<' ? l < p : z === '>' ? l > p : z === '\\le' ? l <= p : l >= p);
const stroha = (z: Znak) => z === '<' || z === '>';
const tD = (x10: number) => tdes(x10, 1);
const spysok = (chysla: number[]) => chysla.map((n) => `$${tz(n)}$`).join(', ');

// ——— Рівень 1 ———

// Підстановка числа в лінійну нерівність; mezha — число саме на межі (пастка зі строгим знаком).
function chyRozviazok(r: Vypadok, mezha: boolean): TrenZavdannia {
  const X = r.vybir(ZMINNI);
  const x0 = r.chyslo(-6, 9);
  let liva: string;
  let obch: string;
  let L: number;
  if (r.shans(0.3)) {
    const k = r.chyslo(1, 5);
    const m = r.chyslo(5, 30);
    L = m - k * x0;
    liva = `${m} - ${k === 1 ? '' : k}${X}`;
    obch = k === 1 ? `${m} - ${vd(x0)} = ${tz(L)}` : `${m} - ${k} \\cdot ${vd(x0)} = ${tz(L)}`;
  } else {
    const k = r.krim(-6, 6, [-1, 0, 1]);
    const m = r.krim(-12, 12, [0]);
    L = k * x0 + m;
    liva = `${tz(k)}${X} ${m < 0 ? '-' : '+'} ${Math.abs(m)}`;
    obch = `${vd(k)} \\cdot ${vd(x0)} ${m < 0 ? '-' : '+'} ${Math.abs(m)} = ${tz(L)}`;
  }
  const z = r.vybir<Znak>(['<', '>', '\\le', '\\ge']);
  const n = mezha ? L : L + r.krim(-6, 6, [0]);
  const tak = vykonano(L, z, n);
  const dodatok = mezha
    ? stroha(z)
      ? " Межа строгої нерівності не є розв'язком."
      : ' Нестрога нерівність допускає рівність.'
    : '';
  return {
    pytannia: `Чи є число $${tz(x0)}$ розв'язком нерівності $${liva} ${z} ${tz(n)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Підстав $${tz(x0)}$ замість $${X}$ і порівняй з правою частиною.`,
    rozviazok: `Підставляємо $${X} = ${tz(x0)}$, ліва частина $${obch}$. Маємо $${tz(L)} ${z} ${tz(n)}$ — ${
      tak ? 'правильна' : 'неправильна'
    } нерівність, тож ${tak ? 'так' : 'ні'}.${dodatok}`,
  };
}

// Скільки цілих розв'язків має подвійна нерівність; desiatkovi — межі з десятими, suma — знайти суму розв'язків.
function tsiliRozviazky(r: Vypadok, desiatkovi: boolean): TrenZavdannia {
  for (;;) {
    let a10: number;
    let b10: number;
    if (desiatkovi) {
      a10 = r.chyslo(-80, 40);
      b10 = a10 + r.chyslo(15, 90);
      if (a10 % 10 === 0 && b10 % 10 === 0) continue;
    } else {
      a10 = r.chyslo(-8, 6) * 10;
      b10 = a10 + r.chyslo(2, 8) * 10;
    }
    const [z1, z2] = [r.vybir<Znak>(['<', '\\le']), r.vybir<Znak>(['<', '\\le'])];
    const tsili: number[] = [];
    for (let n = Math.ceil(a10 / 10); n * 10 <= b10; n++) if (vykonano(a10, z1, n * 10) && vykonano(n * 10, z2, b10)) tsili.push(n);
    if (!tsili.length || tsili.length > 12) continue;
    const suma = desiatkovi && tsili.length <= 8 && r.shans(0.4);
    const zapys = `${tD(a10)} ${z1} x ${z2} ${tD(b10)}`;
    const mezhi = [
      a10 % 10 === 0 ? `Число $${tD(a10)}$ ${z1 === '<' ? 'не підходить' : 'підходить'}, бо знак біля нього ${z1 === '<' ? 'строгий' : 'нестрогий'}.` : '',
      b10 % 10 === 0 ? `Число $${tD(b10)}$ ${z2 === '<' ? 'не підходить' : 'підходить'}, бо знак біля нього ${z2 === '<' ? 'строгий' : 'нестрогий'}.` : '',
    ]
      .filter(Boolean)
      .join(' ');
    const sumaZapys = tsili.map(vd).join(' + ');
    const s = tsili.reduce((u, w) => u + w, 0);
    return {
      pytannia: suma ? `Знайди суму цілих розв'язків нерівності $${zapys}$.` : `Скільки цілих розв'язків має нерівність $${zapys}$?`,
      vidpovid: suma ? ch(s) : tsili.length,
      pidkazka: 'Випиши по порядку всі цілі числа між межами. Окремо перевір, чи підходять самі межі.',
      rozviazok: `${tsili.length === 1 ? `Цілий розв'язок лише один: $${tz(tsili[0])}$` : `Цілі розв'язки: ${spysok(tsili)}${suma ? '' : ` — їх $${tsili.length}$`}`}.${mezhi ? ` ${mezhi}` : ''}${
        suma ? ` Сума: ${tsili.length === 1 ? `$${tz(s)}$` : `$${sumaZapys} = ${tz(s)}$`}.` : ''
      }`,
    };
  }
}

// Найменший цілий розв'язок x > c (x ≥ c) або найбільший x < c (x ≤ c); desiatkovi — межа з десятими.
function naiTsilyi(r: Vypadok, desiatkovi: boolean): TrenZavdannia {
  const X = r.vybir(ZMINNI);
  const c10 = desiatkovi ? r.krim(-95, 95, [...Array(19)].map((_, i) => (i - 9) * 10)) : r.chyslo(-9, 9) * 10;
  const bilshi = r.shans();
  const z = r.vybir<Znak>(bilshi ? ['>', '\\ge'] : ['<', '\\le']);
  const tsila = c10 % 10 === 0;
  const c = c10 / 10;
  const n = tsila ? (stroha(z) ? (bilshi ? c + 1 : c - 1) : c) : bilshi ? Math.ceil(c) : Math.floor(c);
  // Іноді змінна праворуч: «−2,5 < x» — це те саме, що «x > −2,5».
  const naopak = desiatkovi && r.shans(0.4);
  const obernenyi: Record<Znak, Znak> = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };
  const zapys = naopak ? `${tD(c10)} ${obernenyi[z]} ${X}` : `${X} ${z} ${tD(c10)}`;
  const krok = bilshi ? 1 : -1;
  const mezha = tsila
    ? stroha(z)
      ? ` Саме $${tz(c)}$ не підходить, бо нерівність строга.`
      : ` Саме $${tz(c)}$ підходить, бо нерівність нестрога.`
    : ` На координатній прямій $${tz(n)}$ лежить ${bilshi ? 'правіше' : 'лівіше'} за $${tD(c10)}$.`;
  return {
    pytannia: `Знайди ${bilshi ? 'найменший' : 'найбільший'} цілий розв'язок нерівності $${zapys}$.`,
    vidpovid: ch(n),
    pidkazka: `Яке ціле число стоїть першим ${bilshi ? 'праворуч' : 'ліворуч'} від $${tD(c10)}$${tsila && !stroha(z) ? ' або на самій межі' : ''}?`,
    rozviazok: `Цілі розв'язки: $${tz(n)}$, $${tz(n + krok)}$, $${tz(n + 2 * krok)}$, … ${bilshi ? 'Найменший' : 'Найбільший'} з них $${tz(n)}$.${mezha}`,
  };
}

// ——— Рівень 2 ———

// Нерівності з квадратом: (x − k)² ∨ 0, −(x − k)² ∨ 0, (x − k)² + c ∨ 0.
function kvadratna(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(-6, 6);
  const vyd = r.vybir(['kv', 'kv', 'minus', 'plus']);
  const z = r.vybir<Znak>(['<', '>', '\\le', '\\ge']);
  const c = r.chyslo(1, 15);
  const kv = k === 0 ? 'x^{2}' : `(x ${k > 0 ? '-' : '+'} ${Math.abs(k)})^{2}`;
  const USI = 'будь-яке число';
  const KRIM = `будь-яке, крім ${ch(k)}`;
  const LYSHE = `лише ${ch(k)}`;
  const NEMA = "розв'язків немає";
  let vyraz: string;
  let vidpovid: string;
  let poiasnennia: string;
  if (vyd === 'kv') {
    vyraz = kv;
    vidpovid = { '>': KRIM, '\\ge': USI, '<': NEMA, '\\le': LYSHE }[z];
    poiasnennia = `Квадрат не буває від'ємним: $${kv} \\ge 0$ за будь-якого $x$, а нулю він дорівнює лише при $x = ${tz(k)}$.`;
  } else if (vyd === 'minus') {
    vyraz = k === 0 ? '-x^{2}' : `-${kv}`;
    vidpovid = { '>': NEMA, '\\ge': LYSHE, '<': KRIM, '\\le': USI }[z];
    poiasnennia = `$${kv} \\ge 0$, тож $${vyraz} \\le 0$ за будь-якого $x$, а нулю цей вираз дорівнює лише при $x = ${tz(k)}$.`;
  } else {
    vyraz = `${kv} + ${c}`;
    vidpovid = z === '>' || z === '\\ge' ? USI : NEMA;
    poiasnennia = `$${kv} \\ge 0$, тож $${vyraz} \\ge ${c}$ — вираз завжди додатний.`;
  }
  const vysnovok: Record<string, string> = {
    [USI]: 'Нерівність правильна за будь-якого $x$.',
    [KRIM]: `Нерівність правильна скрізь, крім $x = ${tz(k)}$: там виходить $0 ${z} 0$, а це неправильно.`,
    [LYSHE]: `Лишається тільки рівність нулю, тобто $x = ${tz(k)}$.`,
    [NEMA]: 'Нерівність неправильна за будь-якого $x$.',
  };
  return {
    pytannia: `Розв'яжи нерівність $${vyraz} ${z} 0$.`,
    vidpovid,
    varianty: [USI, KRIM, LYSHE, NEMA],
    pidkazka: "Чи буває квадрат від'ємним? За якого $x$ він дорівнює нулю?",
    rozviazok: `${poiasnennia} ${vysnovok[vidpovid]}`,
  };
}

// Скільки з шести чисел задовольняють нерівність x² + αx ∨ β + γx (як 4.5–4.6 в Істера).
function skilkyZChysel(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [r1, r2] = r.rizni(2, -5, 5).sort((u, w) => u - w);
    const g = r.chyslo(-5, 5);
    const al = g - (r1 + r2);
    const be = -r1 * r2;
    const z = r.vybir<Znak>(['<', '>', '\\le', '\\ge']);
    const inshi = r.rizni(6, -6, 6).filter((x) => x !== r1 && x !== r2);
    // Серед чисел — хоча б один корінь (межа): на ній перевіряється, строгий знак чи ні.
    const pershyi = r.shans() ? r1 : r2;
    const druhyi = r.shans(0.4) ? [pershyi === r1 ? r2 : r1] : [];
    const chysla = r.peremishaty([pershyi, ...druhyi, ...inshi].slice(0, 6));
    const liva = (x: number) => x * x + al * x;
    const prava = (x: number) => be + g * x;
    const tak = chysla.filter((x) => vykonano(liva(x), z, prava(x)));
    if (tak.length < 1 || tak.length > 5) continue;
    const kroky = chysla.map((x) => `при $x = ${tz(x)}$ маємо $${tz(liva(x))} ${z} ${tz(prava(x))}$ ${tak.includes(x) ? '✓' : '✗'}`);
    return {
      pytannia: `Скільки з чисел ${spysok(chysla)} є розв'язками нерівності $${tex([0, al, 1])} ${z} ${tex([be, g])}$?`,
      vidpovid: tak.length,
      pidkazka: 'Підстав кожне число в обидві частини окремо і порівняй.',
      rozviazok: `${kroky.join('; ')}. Розв'язки: ${spysok(tak)}.`,
    };
  }
}

// ——— Рівень 3 ———

// Нерівності з коренем: √(x − k) ∨ 0, √(x − k) + c ∨ 0, √(x − k) ∨ −c.
function korin(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(-6, 9);
  const pid = k === 0 ? 'x' : `x ${k > 0 ? '-' : '+'} ${Math.abs(k)}`;
  const sq = `\\sqrt{${pid}}`;
  const vyd = r.vybir(['nul', 'nul', 'plus', 'minus']);
  const z = r.vybir<Znak>(['<', '>', '\\le', '\\ge']);
  const c = r.chyslo(1, 9);
  const BILSHE = `x > ${ch(k)}`;
  const NE_MENSHE = `x ≥ ${ch(k)}`;
  const LYSHE = `лише ${ch(k)}`;
  const NEMA = "розв'язків немає";
  const zapys = vyd === 'nul' ? `${sq} ${z} 0` : vyd === 'plus' ? `${sq} + ${c} ${z} 0` : `${sq} ${z} -${c}`;
  const vidpovid =
    vyd === 'nul' ? { '>': BILSHE, '\\ge': NE_MENSHE, '<': NEMA, '\\le': LYSHE }[z] : z === '>' || z === '\\ge' ? NE_MENSHE : NEMA;
  const osnova = `Корінь $${sq}$ існує лише при $x \\ge ${tz(k)}$ і не буває від'ємним, а нулю він дорівнює при $x = ${tz(k)}$.`;
  const vysnovok =
    vyd === 'nul'
      ? {
          '>': `Додатний він при $x > ${tz(k)}$.`,
          '\\ge': `Тож нерівність правильна для всіх $x \\ge ${tz(k)}$.`,
          '<': "Від'ємним він не буває, тож розв'язків немає.",
          '\\le': `Лишається тільки $${sq} = 0$, тобто $x = ${tz(k)}$.`,
        }[z]
      : `${vyd === 'plus' ? `Тому $${sq} + ${c} \\ge ${c}$, ліва частина завжди додатна.` : `Тому $${sq} \\ge 0$, а це більше за $-${c}$.`} ${
          vidpovid === NEMA ? "Розв'язків немає." : `Нерівність правильна для всіх $x \\ge ${tz(k)}$, де корінь існує.`
        }`;
  return {
    pytannia: `Розв'яжи нерівність $${zapys}$.`,
    vidpovid,
    varianty: [BILSHE, NE_MENSHE, LYSHE, NEMA],
    pidkazka: "За яких $x$ корінь існує? Чи буває він від'ємним?",
    rozviazok: `${osnova} ${vysnovok}`,
  };
}

const NEKVADRATY = [...Array(98)].map((_, i) => i + 2).filter((n) => !Number.isInteger(Math.sqrt(n)));
const otsinkaKorenia = (a: number) => {
  const s = Math.floor(Math.sqrt(a));
  return { s, zapys: `$${s}^{2} = ${s * s} < ${a} < ${s + 1}^{2} = ${(s + 1) ** 2}$, тож $${s} < \\sqrt{${a}} < ${s + 1}$` };
};

// Натуральні розв'язки √a < x ≤ b або цілі розв'язки −√a < x < √b.
function naturalni(r: Vypadok): TrenZavdannia {
  if (r.shans(0.65)) {
    const a = r.vybir(NEKVADRATY.filter((n) => n < 70));
    const { s, zapys } = otsinkaKorenia(a);
    const b = s + r.chyslo(2, 9);
    const z = r.vybir<Znak>(['<', '\\le']);
    const ostannie = z === '<' ? b - 1 : b;
    return {
      pytannia: `Скільки натуральних розв'язків має нерівність $\\sqrt{${a}} < x ${z} ${b}$?`,
      vidpovid: ostannie - s,
      pidkazka: `Між якими сусідніми цілими числами лежить $\\sqrt{${a}}$?`,
      rozviazok: `${zapys}. ${ostannie === s + 1 ? `Підходить лише натуральне число $${s + 1}$` : `Розв'язки — натуральні числа від $${s + 1}$ до $${ostannie}$`}${
        z === '<' ? ` (число $${b}$ не підходить, бо нерівність строга)` : ''
      }${ostannie === s + 1 ? '' : `, їх $${ostannie} - ${s} = ${ostannie - s}$`}.`,
    };
  }
  const [a, b] = [r.vybir(NEKVADRATY.filter((n) => n < 50)), r.vybir(NEKVADRATY.filter((n) => n < 50))];
  const oa = otsinkaKorenia(a);
  const ob = otsinkaKorenia(b);
  const kilkist = oa.s + ob.s + 1;
  return {
    pytannia: `Скільки цілих розв'язків має нерівність $-\\sqrt{${a}} < x < \\sqrt{${b}}$?`,
    vidpovid: kilkist,
    pidkazka: 'Оціни кожен корінь між сусідніми цілими числами.',
    rozviazok: `${oa.zapys}; ${ob.zapys}. Цілі розв'язки — від $${tz(-oa.s)}$ до $${ob.s}$, їх $${ob.s} - ${vd(-oa.s)} + 1 = ${kilkist}$.`,
  };
}

export default {
  rivni: ['підстав і перевір', 'межі, квадрат, кілька чисел', 'корінь, десяткові межі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(v: Vypadok) => chyRozviazok(v, false), (v: Vypadok) => tsiliRozviazky(v, false), (v: Vypadok) => naiTsilyi(v, false)])(r);
    if (riven === 2) return r.vybir([(v: Vypadok) => chyRozviazok(v, true), kvadratna, skilkyZChysel, (v: Vypadok) => naiTsilyi(v, true)])(r);
    return r.vybir([korin, naturalni, (v: Vypadok) => tsiliRozviazky(v, true), skilkyZChysel])(r);
  },
} satisfies Henerator;
