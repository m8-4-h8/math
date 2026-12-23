// Властивість бісектриси трикутника: бісектриса ділить протилежну сторону на частини, пропорційні прилеглим сторонам.
// Невідома частина чи сторона, відношення, ділянка з доріжкою; уся сторона, правильна пропорція, чи може відрізок бути
// бісектрисою, до якої вершини ближче; периметр, різниця сторін чи частин, рівнобедрений трикутник.
import { nsd, skilky, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { bisektrysaTrykutnyka } from '../bisektrysa.ts';

const TN = ['Так', 'Ні'];
const ABV = ['А', 'Б', 'В'];
type Chotyry = [string, string, string, string];
/** Вершина кута, кінці протилежної сторони, основа бісектриси. */
const LITERY: Chotyry[] = [
  ['A', 'B', 'C', 'L'],
  ['A', 'B', 'C', 'K'],
  ['M', 'K', 'N', 'D'],
  ['P', 'E', 'F', 'T'],
];
const sm = (n: number) => `${n} см`;
const umova = ([A, B, C, L]: Chotyry) => `${A}${L} — бісектриса трикутника ${A}${B}${C}.`;
const vidr = ([A, B, C, L]: Chotyry) => ({ AB: A + B, AC: A + C, BL: B + L, LC: L + C, BC: B + C });
const kx = (k: number) => (k === 1 ? 'x' : `${k}x`);
/** «BL дорівнює 3 · 4 = 12 см» або, якщо частина одна, «LC — це одна частина, 4 см». */
const zChastyn = (nazva: string, k: number, odna: number) =>
  k === 1 ? `${nazva} — це одна частина, ${odna} см.` : `${nazva} дорівнює ${k} · ${odna} = ${k * odna} см.`;

/** Сторони AB = mp, AC = np і частини BL = mq, LC = nq (m : n нескоротне); трикутник існує і не надто плескатий. */
function trykutnyk(r: Vypadok, max = 30) {
  for (;;) {
    const [m, n] = r.rizni(2, 1, 7);
    const [p, q] = [r.chyslo(1, 8), r.chyslo(1, 6)];
    const [ab, ac, bl, lc] = [m * p, n * p, m * q, n * q];
    const bc = bl + lc;
    if (nsd(m, n) !== 1 || Math.max(m, n) > 3 * Math.min(m, n) || Math.max(ab, ac, bc) > max || Math.min(ab, ac) < 4 || Math.min(bl, lc) < 2) continue;
    if (p === q || bc > 0.9 * (ab + ac) || bc < 1.15 * Math.abs(ab - ac) || bc < 0.6 * Math.max(ab, ac)) continue;
    return { m, n, p, q, ab, ac, bl, lc, bc };
  }
}

// ——— Рівень 1 ———

/** Три відомі з AB, AC, BL, LC — знайти четвертий. */
function chetvertyi(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const t = trykutnyk(r);
  const dovzhyny = [t.ab, t.ac, t.bl, t.lc];
  const nazvy = [v.AB, v.AC, v.BL, v.LC];
  const i = r.vybir([0, 1, 2, 2, 3, 3]); // частіше питаємо частину сторони
  const [susid, navproty, inshyi] = [i ^ 1, i ^ 2, i ^ 3];
  const p = dovzhyny.map((x, j) => (j === i ? '?' : sm(x)));
  return {
    pytannia: `${umova(l)} ${nazvy.map((x, j) => (j === i ? '' : `${x} = ${sm(dovzhyny[j])}`)).filter(Boolean).join(', ')}. Знайди ${nazvy[i]}.`,
    malunok: bisektrysaTrykutnyka({ ab: t.ab, ac: t.ac, bc: t.bc, litery: l, pidpysy: { AB: p[0], AC: p[1], BL: p[2], LC: p[3] } }),
    vidpovid: dovzhyny[i],
    odynytsi: 'см',
    pidkazka: `Кожна частина сторони відповідає стороні, до якої прилягає: ${v.BL} : ${v.LC} = ${v.AB} : ${v.AC}.`,
    rozviazok: `${v.BL} : ${v.LC} = ${v.AB} : ${v.AC}. ${nazvy[i]} дорівнює ${dovzhyny[susid]} · ${dovzhyny[navproty]} : ${dovzhyny[inshyi]} = ${dovzhyny[i]} см.`,
  };
}

/** У якому відношенні бісектриса ділить сторону? */
function vidnoshennia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  let t = trykutnyk(r);
  while (t.p === 1) t = trykutnyk(r);
  const vidp = `${t.m}:${t.n}`;
  return {
    pytannia: `${umova(l)} ${v.AB} = ${sm(t.ab)}, ${v.AC} = ${sm(t.ac)}. У якому відношенні точка ${l[3]} ділить сторону ${v.BC}, якщо рахувати від вершини ${l[1]}? Запиши найменшими числами, наприклад ${zrazok(ZRAZKY.vidnoshennia, vidp)}.`,
    malunok: bisektrysaTrykutnyka({ ab: t.ab, ac: t.ac, bc: t.bc, litery: l, pidpysy: { AB: sm(t.ab), AC: sm(t.ac) } }),
    vidpovid: vidp,
    pidkazka: `${v.BL} : ${v.LC} = ${v.AB} : ${v.AC}. Скороти відношення ${t.ab} : ${t.ac}.`,
    rozviazok: `${v.BL} : ${v.LC} = ${v.AB} : ${v.AC} = ${t.ab} : ${t.ac} = ${t.m} : ${t.n}.`,
  };
}

/** Трикутна ділянка: доріжка ділить кут навпіл і виходить на паркан. Сторони в метрах. */
function dilianka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const t = trykutnyk(r, 16);
    const k = r.vybir([4, 5]);
    const [ab, ac, bl, lc, bc] = [t.ab, t.ac, t.bl, t.lc, t.bc].map((x) => x * k);
    if (Math.max(ab, ac, bc) > 70 || Math.min(ab, ac) < 20) continue;
    const m = (x: number) => `${x} м`;
    const [mista, de] = r.vybir([
      ['ділянка', 'паркан'],
      ['сквер', 'алею'],
      ['подвір\'я', 'паркан'],
    ] as [string, string][]);
    const pochatok = `${mista === 'сквер' ? 'Трикутний' : mista === 'ділянка' ? 'Трикутна' : 'Трикутне'} ${mista} ABC: AB = ${m(ab)}, AC = ${m(ac)}. Доріжка з вершини A ділить кут A навпіл і виходить на ${de} BC у точці L.`;
    return {
      pytannia: `${pochatok} Від B до L ${m(bl)}. Скільки метрів від L до C?`,
      malunok: bisektrysaTrykutnyka({ ab, ac, bc, pidpysy: { AB: m(ab), AC: m(ac), BL: m(bl), LC: '?' } }),
      vidpovid: lc,
      odynytsi: 'м',
      pidkazka: 'Доріжка — бісектриса кута A. У скільки разів AC довша чи коротша за AB?',
      rozviazok: `BL : LC = AB : AC. LC дорівнює ${bl} · ${ac} : ${ab} = ${lc} м.`,
    };
  }
}

// ——— Рівень 2 ———

/** Відомі дві сторони і вся третя: ділимо її у відношенні прилеглих. */
function tsilaStorona(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const { m, n, q, ab, ac, bl, lc, bc } = trykutnyk(r);
  const persha = r.shans();
  const [ns, vidp, k] = persha ? [v.BL, bl, m] : [v.LC, lc, n];
  return {
    pytannia: `${umova(l)} ${v.AB} = ${sm(ab)}, ${v.AC} = ${sm(ac)}, ${v.BC} = ${sm(bc)}. Знайди ${ns}.`,
    malunok: bisektrysaTrykutnyka({ ab, ac, bc, litery: l, pidpysy: { AB: sm(ab), AC: sm(ac), BC: sm(bc), [persha ? 'BL' : 'LC']: '?' } }),
    vidpovid: vidp,
    odynytsi: 'см',
    pidkazka: `${v.BC} — уся сторона. Поділи її у відношенні ${v.AB} : ${v.AC}: скільки це рівних частин разом?`,
    rozviazok: `${v.BL} : ${v.LC} = ${ab === m ? '' : `${ab} : ${ac} = `}${m} : ${n}. Усього ${m} + ${n} = ${skilky(m + n, 'частина', 'частини', 'частин')}, одна дорівнює ${bc} : ${m + n} = ${q} см. ${zChastyn(ns, k, q)}`,
  };
}

/** Яка пропорція правильна? Пастки: навхрест, частина до всієї сторони, бісектриса в пропорції. */
function yakaProportsiia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const AL = l[0] + l[3];
  const { ab, ac, bc } = trykutnyk(r);
  const [pravylna, khybni] = r.vybir([
    [`${v.BL} : ${v.LC} = ${v.AB} : ${v.AC}`, [`${v.BL} : ${v.LC} = ${v.AC} : ${v.AB}`, `${v.BL} : ${v.BC} = ${v.AB} : ${v.AC}`]],
    [`${v.LC} : ${v.BL} = ${v.AC} : ${v.AB}`, [`${v.LC} : ${v.BL} = ${v.AB} : ${v.AC}`, `${v.LC} : ${v.BC} = ${v.AC} : ${v.AB}`]],
    [`${v.AB} : ${v.BL} = ${v.AC} : ${v.LC}`, [`${v.AB} : ${v.LC} = ${v.AC} : ${v.BL}`, `${v.AB} : ${AL} = ${AL} : ${v.AC}`]],
  ] as [string, [string, string]][]);
  const spysok = r.peremishaty([pravylna, ...khybni]);
  return {
    pytannia: `${umova(l)} Яка рівність правильна?\n${spysok.map((x, i) => `${ABV[i]}) ${x}`).join('\n')}`,
    malunok: bisektrysaTrykutnyka({ ab, ac, bc, litery: l }),
    vidpovid: ABV[spysok.indexOf(pravylna)],
    varianty: ABV,
    pidkazka: `Знайди на малюнку пари «сторона і частина, що до неї прилягає»: ${v.AB} і ${v.BL}, ${v.AC} і ${v.LC}.`,
    rozviazok: `${pravylna}. ${v.BL} прилягає до сторони ${v.AB}, а ${v.LC} — до ${v.AC}. Сама бісектриса ${AL} і вся сторона ${v.BC} у цю пропорцію не входять.`,
  };
}

/** Чи може відрізок бути бісектрисою? Пастка — однакова різниця замість однакового відношення. */
function chyBisektrysa(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const AL = l[0] + l[3];
  const tak = r.shans();
  for (;;) {
    const t = trykutnyk(r);
    let { bl, lc } = t;
    if (!tak) {
      // Частини відрізняються на стільки ж сантиметрів, на скільки й сторони.
      const d = r.chyslo(1, Math.min(t.ab, t.ac) - 2);
      [bl, lc] = [t.ab - d, t.ac - d];
      const bc = bl + lc;
      if (bc >= t.ab + t.ac || bc <= Math.abs(t.ab - t.ac)) continue;
    }
    const [x, y] = [t.ab * lc, t.ac * bl];
    return {
      pytannia: `Точка ${l[3]} лежить на стороні ${v.BC} трикутника ${l.slice(0, 3).join('')}. ${v.AB} = ${sm(t.ab)}, ${v.AC} = ${sm(t.ac)}, ${v.BL} = ${sm(bl)}, ${v.LC} = ${sm(lc)}. Чи може ${AL} бути бісектрисою?`,
      vidpovid: tak ? 'Так' : 'Ні',
      varianty: TN,
      pidkazka: `Якби ${AL} була бісектрисою, відношення ${bl} : ${lc} і ${t.ab} : ${t.ac} були б однакові. Перевір навхрест.`,
      rozviazok: tak
        ? `Відношення рівні, бо добутки навхрест однакові: ${t.ab} · ${lc} = ${t.ac} · ${bl} = ${x}. Може.`
        : `Відношення різні, бо добутки навхрест не збігаються: ${t.ab} · ${lc} = ${x}, а ${t.ac} · ${bl} = ${y}. Однакова тут лише різниця. Не може.`,
    };
  }
}

/** До якої вершини ближча основа бісектриси? Пастка — «посередині». */
function doYakoiBlyzhche(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const rivni = r.shans(0.3);
  const { ab, ac, bc, bl } = trykutnyk(r);
  const [B, C, L] = [l[1], l[2], l[3]];
  const varianty = [`до ${B}`, `до ${C}`, 'посередині'];
  if (rivni) {
    const osn = 2 * r.chyslo(2, Math.min(9, ab - 1));
    return {
      pytannia: `${umova(l)} ${v.AB} = ${v.AC} = ${sm(ab)}, ${v.BC} = ${sm(osn)}. До якої вершини ближча точка ${L}: до ${B} чи до ${C}?`,
      vidpovid: 'посередині',
      varianty,
      pidkazka: `${v.BL} : ${v.LC} = ${v.AB} : ${v.AC}. А сторони ${v.AB} і ${v.AC} тут рівні.`,
      rozviazok: `Сторони рівні, тож і частини рівні: ${v.BL} = ${v.LC} = ${osn / 2} см. Лише в такому трикутнику бісектриса влучає в середину сторони.`,
    };
  }
  const blyzhcha = ab < ac ? B : C;
  return {
    pytannia: `${umova(l)} ${v.AB} = ${sm(ab)}, ${v.AC} = ${sm(ac)}, ${v.BC} = ${sm(bc)}. До якої вершини ближча точка ${L}: до ${B} чи до ${C}?`,
    vidpovid: `до ${blyzhcha}`,
    varianty,
    pidkazka: 'Коротша частина прилягає до коротшої сторони.',
    rozviazok: `${ab < ac ? v.AB : v.AC} коротша, тож і частина біля вершини ${blyzhcha} коротша: ${v.BL} = ${bl} см, ${v.LC} = ${bc - bl} см. Ближче до ${blyzhcha}.`,
  };
}

// ——— Рівень 3 ———

/** Частини сторони і периметр → сторони. */
function zaPerymetrom(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const { m, n, p, ab, ac, bl, lc, bc } = trykutnyk(r);
  const persha = r.shans();
  const [ns, vidp, k] = persha ? [v.AB, ab, m] : [v.AC, ac, n];
  const P = ab + ac + bc;
  return {
    pytannia: `${umova(l)} ${v.BL} = ${sm(bl)}, ${v.LC} = ${sm(lc)}, периметр трикутника — ${sm(P)}. Знайди ${ns}.`,
    malunok: bisektrysaTrykutnyka({ ab, ac, bc, litery: l, pidpysy: { BL: sm(bl), LC: sm(lc), [persha ? 'AB' : 'AC']: '?' } }),
    vidpovid: vidp,
    odynytsi: 'см',
    pidkazka: `Спершу знайди суму ${v.AB} + ${v.AC}: від периметра відніми сторону ${v.BC}. Потім поділи цю суму у відношенні ${v.BL} : ${v.LC}.`,
    rozviazok: `${v.BC} дорівнює ${bl} + ${lc} = ${bc} см, тож ${v.AB} + ${v.AC} дорівнює ${P} − ${bc} = ${ab + ac} см. Сторони відносяться як ${bl === m ? '' : `${bl} : ${lc} = `}${m} : ${n}, це ${skilky(m + n, 'частина', 'частини', 'частин')}, одна дорівнює ${ab + ac} : ${m + n} = ${p} см. ${zChastyn(ns, k, p)}`,
  };
}

/** Одна сторона на d довша за другу, частини відомі. */
function riznytsiaStorin(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const { m, n, p, ab, ac, bl, lc, bc } = trykutnyk(r);
  const [korotsha, dovsha, mk, md, dk] = ab < ac ? [v.AB, v.AC, m, n, ab] : [v.AC, v.AB, n, m, ac];
  const d = Math.abs(ab - ac);
  return {
    pytannia: `${umova(l)} ${v.BL} = ${sm(bl)}, ${v.LC} = ${sm(lc)}, а сторона ${dovsha} на ${d} см довша за ${korotsha}. Знайди ${korotsha}.`,
    malunok: bisektrysaTrykutnyka({ ab, ac, bc, litery: l, pidpysy: { BL: sm(bl), LC: sm(lc), [ab < ac ? 'AB' : 'AC']: '?' } }),
    vidpovid: dk,
    odynytsi: 'см',
    pidkazka: `${v.AB} : ${v.AC} = ${bl} : ${lc}. Скороти відношення і познач сторони через x.`,
    rozviazok: `${v.AB} : ${v.AC} = ${bl === m ? '' : `${bl} : ${lc} = `}${m} : ${n}. Нехай ${korotsha} = ${kx(mk)}, ${dovsha} = ${kx(md)}. ${kx(md)} − ${kx(mk)} = ${d}, ${md - mk === 1 ? '' : `${kx(md - mk)} = ${d}, `}x = ${p}. ${mk === 1 ? `Отже, ${korotsha} = ${dk} см.` : `${korotsha} дорівнює ${mk} · ${p} = ${dk} см.`}`,
  };
}

/** Рівнобедрений трикутник: бісектриса кута при основі ділить бічну сторону. */
function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    // AB = BC = bichna, AC = osnova; BL : LC = AB : AC = m : n.
    const [m, n] = r.rizni(2, 1, 6);
    const x = r.chyslo(1, 5);
    const bichna = m * (m + n) * x;
    const osnova = n * (m + n) * x;
    if (nsd(m, n) !== 1 || Math.max(bichna, osnova) > 45 || osnova > 1.7 * bichna || Math.max(m, n) > 3 * Math.min(m, n)) continue;
    const [bl, lc] = [m * m * x, m * n * x];
    if (Math.min(bl, lc) < 2) continue;
    const persha = r.shans();
    const [ns, vidp, k] = persha ? ['BL', bl, m] : ['LC', lc, n];
    return {
      pytannia: `У рівнобедреному трикутнику ABC основа AC = ${sm(osnova)}, бічні сторони AB і BC по ${sm(bichna)}. AL — бісектриса кута A, точка L лежить на стороні BC. Знайди ${ns}.`,
      malunok: bisektrysaTrykutnyka({ ab: bichna, ac: osnova, bc: bichna, pidpysy: { AB: sm(bichna), AC: sm(osnova), BC: sm(bichna), [ns]: '?' } }),
      vidpovid: vidp,
      odynytsi: 'см',
      pidkazka: 'Кут A лежить між сторонами AB і AC. У якому відношенні бісектриса ділить бічну сторону BC?',
      rozviazok: `BL : LC = AB : AC = ${bichna} : ${osnova} = ${m} : ${n}. BC = ${bichna} см — це ${m} + ${n} = ${skilky(m + n, 'частина', 'частини', 'частин')}, одна дорівнює ${bichna} : ${m + n} = ${m * x} см. ${zChastyn(ns, k, m * x)}`,
    };
  }
}

/** Відомі відношення сторін і різниця частин → уся сторона. */
function riznytsiaChastyn(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = vidr(l);
  const { m, n, q, bl, lc, bc } = trykutnyk(r);
  const [korotsha, dovsha, mk, md] = bl < lc ? [v.BL, v.LC, m, n] : [v.LC, v.BL, n, m];
  const d = Math.abs(bl - lc);
  return {
    pytannia: `${umova(l)} ${v.AB} : ${v.AC} = ${m} : ${n}, а відрізок ${dovsha} на ${d} см довший за ${korotsha}. Знайди сторону ${v.BC}.`,
    vidpovid: bc,
    odynytsi: 'см',
    pidkazka: `${v.BL} : ${v.LC} — таке саме відношення, ${m} : ${n}. Познач частини ${kx(m)} і ${kx(n)}.`,
    rozviazok: `Нехай ${korotsha} = ${kx(mk)}, ${dovsha} = ${kx(md)}. ${kx(md)} − ${kx(mk)} = ${d}, ${md - mk === 1 ? '' : `${kx(md - mk)} = ${d}, `}x = ${q}. ${v.BC} — це ${m} + ${n} = ${skilky(m + n, 'частина', 'частини', 'частин')}, тож ${v.BC} дорівнює ${m + n} · ${q} = ${bc} см.`,
  };
}

export default {
  rivni: ['невідома частина або сторона, відношення', 'уся сторона, правильна пропорція, чи це бісектриса', 'периметр, різниця, рівнобедрений трикутник'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([chetvertyi, chetvertyi, vidnoshennia, dilianka])(r);
    if (riven === 2) return r.vybir([tsilaStorona, tsilaStorona, yakaProportsiia, chyBisektrysa, doYakoiBlyzhche])(r);
    return r.vybir([zaPerymetrom, riznytsiaStorin, rivnobedrenyi, riznytsiaChastyn])(r);
  },
} satisfies Henerator;
