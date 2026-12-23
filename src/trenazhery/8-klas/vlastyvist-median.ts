// Властивість медіан трикутника: частини медіани 2 : 1 від вершини, ціла медіана за частиною; відношення від сторони, прямокутний
// трикутник (медіана до гіпотенузи), чи лежить точка на другій медіані; периметр трикутника з вершиною в точці перетину
// медіан, рівнобедрений і рівносторонній трикутники, радіуси вписаного й описаного кіл.
import { type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { type MedianyOpts, OSNOVA, type VershynaMediany, mediany, medianyZruchni, zaMedianamy } from '../mediany.ts';
import type { P } from '../trykutnyky.ts';

type Bukvy = Record<'A' | 'B' | 'C' | 'M' | 'N' | 'K' | 'O', string>;
const LITERY: Bukvy[] = [
  { A: 'A', B: 'B', C: 'C', M: 'M', N: 'N', K: 'K', O: 'O' },
  { A: 'K', B: 'L', C: 'M', M: 'A', N: 'B', K: 'C', O: 'O' },
  { A: 'D', B: 'E', C: 'F', M: 'P', N: 'T', K: 'K', O: 'O' },
  { A: 'P', B: 'R', C: 'S', M: 'A', N: 'B', K: 'C', O: 'M' },
];
const FORMY: [P, P, P][] = [
  [[0, 0], [10, 0], [3.3, -7.4]],
  [[0, 0], [10, 0], [6.6, -7]],
  [[0, 0], [10, 0], [0.8, -6.8]],
  [[0, 0], [10, 0], [8.6, -6.6]],
];
const VERSHYNY: VershynaMediany[] = ['A', 'B', 'C'];
const sm = (n: number) => `${n} см`;
/** Назва трикутника, медіани і її частин для вершини v. */
function nazvy(l: Bukvy, v: VershynaMediany) {
  const osn = OSNOVA[v];
  return { tr: l.A + l.B + l.C, med: l[v] + l[osn], bilsha: l[v] + l.O, mensha: l.O + l[osn], v: l[v], osn: l[osn] };
}
/** Малюнок, на якому всі підписи вміщаються: пробуємо різні форми трикутника. */
function malunok(r: Vypadok, o: MedianyOpts) {
  for (const t of r.peremishaty(FORMY)) if (medianyZruchni({ ...o, t })) return mediany({ ...o, t });
  return mediany({ ...o, t: FORMY[0] });
}
/** «CK — медіана трикутника ABC, O — точка перетину медіан.»: щоб було ясно й без малюнка, куди веде медіана. */
const umova = (n: ReturnType<typeof nazvy>, l: Bukvy) => `${n.med} — медіана трикутника ${n.tr}, ${l.O} — точка перетину медіан.`;
const PRAVYLO = 'Точка перетину медіан ділить медіану у відношенні 2 : 1, рахуючи від вершини.';

// ——— Рівень 1 ———

/** Медіана відома: знайти відрізок від вершини до O або від O до сторони. */
function chastyna(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = r.vybir(VERSHYNY);
  const n = nazvy(l, v);
  const k = r.chyslo(2, 15);
  const vidVershyny = r.shans();
  const x = vidVershyny ? n.bilsha : n.mensha;
  return {
    pytannia: `${umova(n, l)} ${n.med} = ${sm(3 * k)}. Знайди ${x}.`,
    malunok: malunok(r, { litery: l, pidpysy: { [vidVershyny ? `${v}O` : `O${OSNOVA[v]}`]: '?' } }),
    vidpovid: vidVershyny ? 2 * k : k,
    odynytsi: 'см',
    pidkazka: `${PRAVYLO} Скільки рівних частин у всій медіані?`,
    rozviazok: `У медіані 2 + 1 = 3 рівні частини, одна частина: ${3 * k} : 3 = ${k} см. ${vidVershyny ? `${x} — відрізок від вершини, це дві частини: 2 · ${k} = ${2 * k} см.` : `${x} — відрізок біля сторони, це одна частина: ${k} см.`}`,
  };
}

/** Відома частина: знайти всю медіану або другу частину. */
function zaChastynoiu(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = r.vybir(VERSHYNY);
  const n = nazvy(l, v);
  const k = r.chyslo(2, 14);
  const danoBilsha = r.shans();
  const vsia = r.shans(0.6);
  const [dano, zn] = danoBilsha ? [n.bilsha, 2 * k] : [n.mensha, k];
  const druha = danoBilsha ? n.mensha : n.bilsha;
  const kliuch = danoBilsha ? `${v}O` : `O${OSNOVA[v]}`;
  const kliuch2 = danoBilsha ? `O${OSNOVA[v]}` : `${v}O`;
  return {
    pytannia: `${umova(n, l)} ${dano} = ${sm(zn)}. Знайди ${vsia ? n.med : druha}.`,
    malunok: malunok(r, { litery: l, pidpysy: { [kliuch]: sm(zn), ...(vsia ? {} : { [kliuch2]: '?' }) } }),
    vidpovid: vsia ? 3 * k : danoBilsha ? k : 2 * k,
    odynytsi: 'см',
    pidkazka: `${PRAVYLO} ${dano} — це ${danoBilsha ? 'дві частини' : 'одна частина'}.`,
    rozviazok: `${danoBilsha ? `${dano} — відрізок від вершини, дві частини. Одна частина: ${2 * k} : 2 = ${k} см.` : `${dano} — відрізок біля сторони, одна частина: ${k} см.`} ${vsia ? `Уся медіана — три частини: 3 · ${k} = ${3 * k} см.` : danoBilsha ? `${druha} — одна частина, ${k} см.` : `${druha} — дві частини: 2 · ${k} = ${2 * k} см.`}`,
  };
}

// ——— Рівень 2 ———

/** Три записи: правильний, «навпаки» і «навпіл». */
function yakyiZapys(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = r.vybir(VERSHYNY);
  const n = nazvy(l, v);
  const k = 2 * r.chyslo(1, 7);
  const zap = (a: number, b: number) => `${n.bilsha} = ${sm(a)}, ${n.mensha} = ${sm(b)}`;
  const usi = r.peremishaty([zap(2 * k, k), zap(k, 2 * k), zap(1.5 * k, 1.5 * k)]);
  const vidp = ['А', 'Б', 'В'][usi.indexOf(zap(2 * k, k))];
  return {
    pytannia: `${n.med} = ${sm(3 * k)} — медіана трикутника ${n.tr}, ${l.O} — точка перетину медіан. Який запис правильний?\nА) ${usi[0]}\nБ) ${usi[1]}\nВ) ${usi[2]}`,
    malunok: malunok(r, { litery: l }),
    vidpovid: vidp,
    varianty: ['А', 'Б', 'В'],
    pidkazka: 'Подивись на малюнок: до чого точка перетину ближче — до вершини чи до сторони?',
    rozviazok: `Довший відрізок — біля вершини, він удвічі більший за другий. Одна частина: ${3 * k} : 3 = ${k} см, тож ${zap(2 * k, k)}. Правильно ${vidp}.`,
  };
}

/** Відношення, рахуючи від вершини або від сторони. */
function vidnoshennia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = r.vybir(VERSHYNY);
  const n = nazvy(l, v);
  const typ = r.chyslo(0, 3);
  const pyt = [
    `У якому відношенні точка ${l.O} ділить цю медіану, рахуючи від точки ${n.osn}?`,
    `Знайди відношення ${n.mensha} : ${n.bilsha}.`,
    `Знайди відношення ${n.bilsha} : ${n.med}.`,
    `Знайди відношення ${n.mensha} : ${n.med}.`,
  ][typ];
  const vidp = ['1 : 2', '1 : 2', '2 : 3', '1 : 3'][typ];
  return {
    pytannia: `${umova(n, l)} ${pyt}`,
    malunok: malunok(r, { litery: l }),
    vidpovid: vidp,
    varianty: ['1 : 2', '2 : 1', '1 : 3', '2 : 3'],
    pidkazka: `${n.bilsha} — дві частини, ${n.mensha} — одна, уся медіана ${n.med} — три.`,
    rozviazok: `${PRAVYLO} ${[
      `Від точки ${n.osn} перша частина — ${n.mensha} (одна), друга — ${n.bilsha} (дві): відношення ${vidp}.`,
      `${n.mensha} — одна частина, ${n.bilsha} — дві: відношення ${vidp}.`,
      `${n.bilsha} — дві частини, а вся медіана — три: відношення ${vidp}.`,
      `${n.mensha} — одна частина, а вся медіана — три: відношення ${vidp}.`,
    ][typ]}`,
  };
}

/** Прямокутний трикутник: медіана до гіпотенузи — її половина. */
function priamokutnyi(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l, 'C');
  const k = r.chyslo(2, 9);
  const hip = l.A + l.B;
  const [a, b] = r.vybir([[6, 8], [7, 8], [9, 6], [8, 8.5], [10, 6.5]]);
  const typ = r.chyslo(0, 2);
  const forma: [P, P, P] = [[b, 0], [0, -a], [0, 0]];
  const mal = (pidpysy: Record<string, string>) => mediany({ t: forma, litery: l, mediany: ['C'], priamyi: 'CAB', pidpysy });
  if (typ === 2)
    return {
      pytannia: `У трикутнику ${n.tr} кут ${l.C} прямий, ${n.med} — медіана, ${l.O} — точка перетину медіан. ${n.bilsha} = ${sm(2 * k)}. Знайди гіпотенузу ${hip}.`,
      malunok: mal({ CO: sm(2 * k), AB: '?' }),
      vidpovid: 6 * k,
      odynytsi: 'см',
      pidkazka: `Спершу знайди всю медіану ${n.med}. Медіана, проведена до гіпотенузи, — половина гіпотенузи.`,
      rozviazok: `${n.bilsha} — дві частини, одна частина: ${2 * k} : 2 = ${k} см. ${n.med} дорівнює 3 · ${k} = ${3 * k} см. Гіпотенуза вдвічі довша за медіану: 2 · ${3 * k} = ${6 * k} см.`,
    };
  const vidVershyny = typ === 0;
  return {
    pytannia: `У трикутнику ${n.tr} кут ${l.C} прямий, гіпотенуза ${hip} = ${sm(6 * k)}, ${n.med} — медіана, ${l.O} — точка перетину медіан. Знайди ${vidVershyny ? n.bilsha : n.mensha}.`,
    malunok: mal({ AB: sm(6 * k), [vidVershyny ? 'CO' : 'OK']: '?' }),
    vidpovid: vidVershyny ? 2 * k : k,
    odynytsi: 'см',
    pidkazka: `Медіана ${n.med}, проведена до гіпотенузи, дорівнює її половині. Далі поділи медіану на 3 частини.`,
    rozviazok: `${n.med} — половина гіпотенузи: ${6 * k} : 2 = ${3 * k} см. Одна частина медіани: ${3 * k} : 3 = ${k} см. ${vidVershyny ? `${n.bilsha} — дві частини: 2 · ${k} = ${2 * k}` : `${n.mensha} — одна частина: ${k}`} см.`,
  };
}

/** Одна частина на d більша за другу. */
function riznytsia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const v = r.vybir(VERSHYNY);
  const n = nazvy(l, v);
  const d = r.chyslo(2, 14);
  const shcho = r.chyslo(0, 1);
  return {
    pytannia: `${umova(n, l)} Відрізок ${n.bilsha} на ${sm(d)} довший за ${n.mensha}. Знайди ${shcho ? n.bilsha : n.med}.`,
    vidpovid: shcho ? 2 * d : 3 * d,
    odynytsi: 'см',
    pidkazka: `${n.bilsha} — дві частини, ${n.mensha} — одна. На скільки частин вони відрізняються?`,
    rozviazok: `${n.bilsha} — дві частини, ${n.mensha} — одна, різниця 2 − 1 = 1 частина, тож одна частина — ${d} см. ${shcho ? `${n.bilsha}: 2 · ${d} = ${2 * d}` : `${n.med}: 3 · ${d} = ${3 * d}`} см.`,
  };
}

/** Точка на медіані: чи проходить через неї друга медіана? */
function chyTsia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l, 'A');
  const k = r.chyslo(3, 12);
  const tak = r.shans(0.45);
  const x = tak ? 2 * k : r.vybir([k, k + 1, 2 * k - 1, 2 * k - 2, 2 * k + 1].filter((y) => y !== 2 * k && y > 0));
  return {
    pytannia: `На медіані ${n.med} = ${sm(3 * k)} трикутника ${n.tr} позначили точку X так, що ${n.v}X = ${sm(x)}. Чи проходить через точку X медіана ${l.B}${l.N}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Усі медіани проходять через одну точку. На якій відстані від вершини ${n.v} вона лежить?`,
    rozviazok: `Медіани перетинаються на відстані двох третин медіани від вершини: ${3 * k} : 3 · 2 = ${2 * k} см від ${n.v}. ${tak ? `Точка X лежить саме там — так.` : `Точка X — на відстані ${x} см, це інша точка, — ні.`}`,
  };
}

// ——— Рівень 3 ———

/** Найменший кут трикутника, у градусах: у надто гострому куті зливаються риски рівних відрізків. */
function naimenshyiKut(t: P[]) {
  const kuty = t.map((v, i) => {
    const [a, b] = [t[(i + 1) % 3], t[(i + 2) % 3]].map((p) => Math.atan2(p[1] - v[1], p[0] - v[0]));
    const d = Math.abs(a - b);
    return (Math.min(d, 2 * Math.PI - d) * 180) / Math.PI;
  });
  return Math.min(...kuty);
}

/** Дві медіани й сторона, з яких виходить справжній трикутник із місцем для підписів. */
function dviMediany(r: Vypadok, mal: (p: number, q: number, c: number) => MedianyOpts, parna = false) {
  for (;;) {
    const [p, q] = [r.chyslo(3, 9), r.chyslo(3, 9)];
    const c = parna ? 2 * r.chyslo(3, 9) : r.chyslo(6, 18);
    // Трикутник AOB зі сторонами 2p, 2q, c: не надто плаский.
    const s = [2 * p, 2 * q, c].sort((x, y) => x - y);
    if (s[0] + s[1] < 1.2 * s[2] || p === q) continue;
    const t = zaMedianamy(3 * p, 3 * q, c);
    if (naimenshyiKut(t) < 27) continue;
    const o = { ...mal(p, q, c), t };
    if (medianyZruchni(o)) return { p, q, c, svg: mediany(o) };
  }
}

function perymetrVelykoho(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [a, b] = [nazvy(l, 'A'), nazvy(l, 'B')];
  const st = l.A + l.B;
  const { p, q, c, svg } = dviMediany(r, (_p, _q, c0) => ({ litery: l, mediany: ['A', 'B'], zalyty: 'AOB', pidpysy: { AB: sm(c0) } }));
  return {
    pytannia: `Медіани ${a.med} = ${sm(3 * p)} і ${b.med} = ${sm(3 * q)} трикутника ${a.tr} перетинаються в точці ${l.O}, ${st} = ${sm(c)}. Знайди периметр трикутника ${l.A}${l.O}${l.B}.`,
    malunok: svg,
    vidpovid: 2 * p + 2 * q + c,
    odynytsi: 'см',
    pidkazka: `${a.bilsha} і ${b.bilsha} — відрізки від вершин. Кожен — дві третини своєї медіани.`,
    rozviazok: `${a.bilsha}: ${3 * p} : 3 · 2 = ${2 * p} см. ${b.bilsha}: ${3 * q} : 3 · 2 = ${2 * q} см. Периметр: ${2 * p} + ${2 * q} + ${c} = ${2 * p + 2 * q + c} см.`,
  };
}

function perymetrMaloho(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [a, b] = [nazvy(l, 'A'), nazvy(l, 'B')];
  const st = l.A + l.B;
  const { p, q, c, svg } = dviMediany(r, (_p, _q, c0) => ({ litery: l, mediany: ['A', 'B'], serednia: true, zalyty: 'MON', pidpysy: { AB: sm(c0) } }), true);
  return {
    pytannia: `Медіани ${a.med} = ${sm(3 * p)} і ${b.med} = ${sm(3 * q)} трикутника ${a.tr} перетинаються в точці ${l.O}, ${st} = ${sm(c)}. Знайди периметр трикутника ${l.M}${l.O}${l.N}.`,
    malunok: svg,
    vidpovid: p + q + c / 2,
    odynytsi: 'см',
    pidkazka: `${a.mensha} і ${b.mensha} — відрізки біля сторін. А ${l.M}${l.N} сполучає середини двох сторін.`,
    rozviazok: `${a.mensha}: ${3 * p} : 3 = ${p} см. ${b.mensha}: ${3 * q} : 3 = ${q} см. ${l.M}${l.N} — середня лінія: ${c} : 2 = ${c / 2} см. Периметр: ${p} + ${q} + ${c / 2} = ${p + q + c / 2} см.`,
  };
}

/** За периметром трикутника AOB і стороною — сума медіан. */
function sumaMedian(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const [a, b] = [nazvy(l, 'A'), nazvy(l, 'B')];
  const st = l.A + l.B;
  const { p, q, c, svg } = dviMediany(r, (_p, _q, c0) => ({ litery: l, mediany: ['A', 'B'], zalyty: 'AOB', pidpysy: { AB: sm(c0) } }));
  const [per, s] = [2 * p + 2 * q + c, 2 * p + 2 * q];
  return {
    pytannia: `Медіани ${a.med} і ${b.med} трикутника ${a.tr} перетинаються в точці ${l.O}. Периметр трикутника ${l.A}${l.O}${l.B} — ${sm(per)}, ${st} = ${sm(c)}. Знайди суму медіан ${a.med} + ${b.med}.`,
    malunok: svg,
    vidpovid: 3 * (p + q),
    odynytsi: 'см',
    pidkazka: `Спершу знайди суму ${a.bilsha} + ${b.bilsha}. Це дві третини суми медіан.`,
    rozviazok: `${a.bilsha} + ${b.bilsha}: ${per} − ${c} = ${s} см. Це дві третини суми медіан, одна третина: ${s} : 2 = ${s / 2} см, уся сума: 3 · ${s / 2} = ${(3 * s) / 2} см.`,
  };
}

/** Рівнобедрений трикутник: медіана до основи — це й висота. */
function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const n = nazvy(l, 'C');
  const k = r.chyslo(2, 12);
  const h = r.vybir([7, 9, 11]);
  const forma: [P, P, P] = [[0, 0], [10, 0], [5, -h]];
  const pochatok = `У рівнобедреному трикутнику ${n.tr} з основою ${l.A}${l.B} медіани перетинаються в точці ${l.O}.`;
  const typ = r.chyslo(0, 2);
  if (typ === 0)
    return {
      pytannia: `${pochatok} Висота ${n.med} = ${sm(3 * k)}. Знайди відстань від точки ${l.O} до основи.`,
      malunok: mediany({ t: forma, litery: l, mediany: ['C', 'A'], priamyi: 'KCB', pidpysy: { OK: '?' } }),
      vidpovid: k,
      odynytsi: 'см',
      pidkazka: 'Висота, проведена до основи рівнобедреного трикутника, — це ще й медіана.',
      rozviazok: `${n.med} — висота до основи, тож і медіана. Точка ${l.O} лежить на ній. Відстань до основи — ${n.mensha}, третина медіани: ${3 * k} : 3 = ${k} см.`,
    };
  if (typ === 1)
    return {
      pytannia: `${pochatok} Відстань від точки ${l.O} до основи — ${sm(k)}. Знайди висоту, проведену до основи.`,
      malunok: mediany({ t: forma, litery: l, mediany: ['C', 'A'], priamyi: 'KCB', pidpysy: { OK: sm(k) } }),
      vidpovid: 3 * k,
      odynytsi: 'см',
      pidkazka: 'Висота до основи — це й медіана. Яку її частину становить відстань від точки перетину до основи?',
      rozviazok: `${n.med} — висота до основи, тож і медіана. ${n.mensha} — її третина, тому ${n.med} дорівнює 3 · ${k} = ${3 * k} см.`,
    };
  // Середина бічної сторони вдвічі ближча до основи, ніж вершина.
  const m = 2 * k;
  return {
    pytannia: `${pochatok} ${n.bilsha} = ${sm(2 * m)}. Знайди відстань від середини бічної сторони до основи.`,
    vidpovid: (3 * m) / 2,
    odynytsi: 'см',
    pidkazka: `Знайди висоту ${n.med}. Перпендикуляр із середини бічної сторони до основи — середня лінія трикутника ${l.A}${l.C}${l.K}.`,
    rozviazok: `${n.bilsha} — дві частини медіани, одна частина: ${2 * m} : 2 = ${m} см, уся медіана (вона ж висота) ${n.med}: 3 · ${m} = ${3 * m} см. Середина бічної сторони вдвічі ближча до основи, ніж вершина: ${3 * m} : 2 = ${(3 * m) / 2} см.`,
  };
}

/** Рівносторонній трикутник: точка перетину медіан — центр обох кіл. */
function rivnostoronnii(r: Vypadok): TrenZavdannia {
  const k = r.chyslo(2, 14);
  const typ = r.chyslo(0, 3);
  const pochatok = 'У рівносторонньому трикутнику медіани — це й бісектриси, тож точка їх перетину — центр обох кіл.';
  const [pyt, vidp, roz] = [
    [`Медіана рівностороннього трикутника дорівнює ${sm(3 * k)}. Знайди радіус вписаного кола.`, k, `Радіус вписаного кола — третина медіани: ${3 * k} : 3 = ${k} см.`],
    [`Медіана рівностороннього трикутника дорівнює ${sm(3 * k)}. Знайди радіус описаного кола.`, 2 * k, `Радіус описаного кола — відстань від центра до вершини, дві третини медіани: ${3 * k} : 3 · 2 = ${2 * k} см.`],
    [`Радіус вписаного в рівносторонній трикутник кола — ${sm(k)}. Знайди радіус описаного кола.`, 2 * k, `Радіус вписаного кола — одна частина медіани, радіус описаного — дві: 2 · ${k} = ${2 * k} см.`],
    [`Радіус описаного навколо рівностороннього трикутника кола — ${sm(2 * k)}. Знайди висоту трикутника.`, 3 * k, `Висота — це й медіана. Радіус описаного кола — дві її частини, одна частина: ${2 * k} : 2 = ${k} см, уся висота: 3 · ${k} = ${3 * k} см.`],
  ][typ] as [string, number, string];
  return {
    pytannia: pyt,
    vidpovid: vidp,
    odynytsi: 'см',
    pidkazka: `${pochatok} Відстань від центра до вершини — дві частини медіани, до сторони — одна.`,
    rozviazok: `${pochatok} ${roz}`,
  };
}

/** Горизонтально підвісити трикутну дошку. */
function doshka(r: Vypadok): TrenZavdannia {
  const k = 5 * r.chyslo(3, 8);
  const [shcho, de] = r.vybir([
    ['Трикутну дошку', 'дошка висіла горизонтально'],
    ['Трикутне дзеркало', 'дзеркало лежало на ній рівно'],
    ['Трикутний лист фанери', 'лист висів горизонтально'],
  ]);
  const naPidporu = shcho === 'Трикутне дзеркало';
  return {
    pytannia: `${shcho} ${naPidporu ? 'кладуть на одну тонку підпору' : 'підвішують на одній мотузці'} так, щоб ${de}. Медіана, проведена з однієї вершини, — ${sm(3 * k)}. На якій відстані від цієї вершини має бути точка ${naPidporu ? 'опори' : 'кріплення'}?`,
    vidpovid: 2 * k,
    odynytsi: 'см',
    pidkazka: 'Трикутник тримає рівновагу в точці перетину медіан. Від вершини до неї — дві частини медіани з трьох.',
    rozviazok: `Точка рівноваги — точка перетину медіан. Від вершини до неї дві третини медіани: ${3 * k} : 3 · 2 = ${2 * k} см.`,
  };
}

export default {
  rivni: ['частини медіани', 'від вершини чи від сторони, прямокутний трикутник', 'периметри, рівнобедрений і рівносторонній трикутники'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([chastyna, zaChastynoiu])(r);
    if (riven === 2) return r.vybir([yakyiZapys, vidnoshennia, priamokutnyi, priamokutnyi, riznytsia, chyTsia])(r);
    return r.vybir([perymetrVelykoho, perymetrMaloho, sumaMedian, rivnobedrenyi, rivnobedrenyi, rivnostoronnii, doshka])(r);
  },
} satisfies Henerator;
