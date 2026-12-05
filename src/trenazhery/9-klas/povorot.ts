// Поворот (Істер, геометрія 9, § 21): навколо початку координат на 90° проти годинникової стрілки (x; y) → (−y; x),
// за стрілкою (x; y) → (y; −x), на 180° → (−x; −y); годинник, найменший кут, за якого фігура переходить у себе;
// невідомі координати, кут між променями після повороту; поворот навколо точки O(a; b), трикутника, кола.
import { ch, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { obrazTochky, peretvorennia } from '../peretvorennia.ts';
import type { P } from '../trykutnyky.ts';

type Kut = 90 | -90 | 180;
const para = (x: number, y: number) => `(${ch(x)}; ${ch(y)})`;
const zapyshy = (vid: string, shcho = '(x; y)') => `Запиши відповідь у вигляді $${shcho}$, наприклад ${zrazok(ZRAZKY.para, vid)}.`;
const d = (n: number) => (n < 0 ? `(${ch(n)})` : `${n}`);
const tochka = (r: Vypadok, m: number): P => {
  for (;;) {
    const p: P = [r.chyslo(-m, m), r.chyslo(-m, m)];
    if (p[0] !== 0 && p[1] !== 0 && Math.abs(p[0]) !== Math.abs(p[1])) return p;
  }
};
const LITERY = ['A', 'B', 'C', 'M', 'N', 'K'];
const NAPRIAM: Record<Kut, string> = { 90: 'на $90°$ проти годинникової стрілки', [-90]: 'на $90°$ за годинниковою стрілкою', 180: 'на $180°$' };
const FORMULA: Record<Kut, string> = { 90: "(x; y) \\to (-y; x)", [-90]: "(x; y) \\to (y; -x)", 180: "(x; y) \\to (-x; -y)" };
const PIDKAZKA = 'Навколо початку координат: на $90°$ проти годинникової стрілки $(x; y) \\to (-y; x)$, за стрілкою $(x; y) \\to (y; -x)$, на $180°$ — обидва знаки змінюються.';

/** Як отримали образ: координати міняються місцями й один знак змінюється. */
function poyasnennia([x, y]: P, kut: Kut) {
  const A2 = obrazTochky([x, y], { povorot: [0, 0], kut });
  if (kut === 180) return `На $180°$ обидві координати змінюють знак: $${para(...A2)}$.`;
  return `$${FORMULA[kut]}$: ${kut === 90 ? `перша координата — $-y = ${ch(A2[0])}$, друга — $x = ${ch(A2[1])}$` : `перша координата — $y = ${ch(A2[0])}$, друга — $-x = ${ch(A2[1])}$`}.`;
}

// ——— Рівень 1 ———

function obrazPochatok(r: Vypadok): TrenZavdannia {
  const A = tochka(r, 6);
  const kut: Kut = r.vybir([90, -90, 90, -90, 180]);
  const l = r.vybir(LITERY);
  const A2 = obrazTochky(A, { povorot: [0, 0], kut });
  const vid = para(...A2);
  return {
    pytannia: `У яку точку переходить точка $${l}${para(...A)}$ під час повороту навколо початку координат ${NAPRIAM[kut]}? ${zapyshy(vid)}`,
    malunok: peretvorennia({ fihura: [A], litery: [l], vyd: { povorot: [0, 0], kut }, obraz: false, koordynaty: true }),
    vidpovid: vid,
    pidkazka: PIDKAZKA,
    rozviazok:
      kut === 180
        ? `${poyasnennia(A, kut)} Перевірка: $${ch(A[0])} + ${d(A2[0])} = 0$, $${ch(A[1])} + ${d(A2[1])} = 0$ — середина $${l}${l}'$ у початку координат ✓`
        : `${poyasnennia(A, kut)} Перевірка: скалярний добуток $${d(A[0])} \\cdot ${d(A2[0])} + ${d(A[1])} \\cdot ${d(A2[1])} = 0$ — промені $O${l}$ і $O${l}'$ перпендикулярні ✓`,
  };
}

function hodynnyk(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const H = r.chyslo(1, 11);
    const m = 5 * r.chyslo(1, 11);
    const alfa = 6 * m;
    const vid = `${H}:${String(m).padStart(2, '0')}`;
    return {
      pytannia: `Стрілки годинника показують ${H} год. Котра буде година, коли хвилинна стрілка повернеться на $${alfa}°$? Запиши відповідь як на годиннику, через двокрапку.`,
      vidpovid: vid,
      pidkazka: 'За $60$ хвилин хвилинна стрілка робить повний оберт $360°$, тож за $1$ хвилину повертається на $6°$.',
      rozviazok: `$${alfa} : 6 = ${m}$ хв, тож годинник покаже ${vid}.`,
    };
  }
  const h = r.chyslo(1, 11);
  const alfa = 30 * h;
  return {
    pytannia: `Годинна стрілка повернулася на $${alfa}°$. Скільки годин минуло?`,
    vidpovid: h,
    odynytsi: 'год',
    pidkazka: 'За $12$ годин годинна стрілка робить повний оберт $360°$, тож за $1$ годину — $30°$.',
    rozviazok: `$${alfa} : 30 = ${h}$ год.`,
  };
}

const SAMA_V_SEBE: [string, number][] = [
  ['рівносторонній трикутник', 3], ['квадрат', 4], ['правильний п\'ятикутник', 5], ['правильний шестикутник', 6],
  ['правильний восьмикутник', 8], ['правильний десятикутник', 10], ['правильний дванадцятикутник', 12],
  ['прямокутник, який не є квадратом', 2], ['ромб, який не є квадратом', 2], ['відрізок (навколо його середини)', 2],
];

function samaVSebe(r: Vypadok): TrenZavdannia {
  const [f, n] = r.vybir(SAMA_V_SEBE);
  const kut = 360 / n;
  return {
    pytannia: `На який найменший кут треба повернути ${f} навколо ${n === 2 && f.startsWith('відрізок') ? 'середини' : 'його центра'}, щоб він перейшов сам у себе?`,
    vidpovid: kut,
    odynytsi: '°',
    pidkazka: n === 2 ? 'Поворот на $180°$ — це симетрія відносно центра.' : 'Вершина має стати на місце сусідньої вершини: повний кут $360°$ ділиться на кількість вершин.',
    rozviazok: n === 2 ? `Лише на $180°$: це центральна симетрія, а на менший кут фігура «перекоситься». $360 : 2 = 180$.` : `Вершина переходить у сусідню: $360 : ${n} = ${kut}$.`,
  };
}

// ——— Рівень 2 ———

function znaityMN(r: Vypadok): TrenZavdannia {
  const A = tochka(r, 7);
  const kut: Kut = r.vybir([90, -90]);
  const A2 = obrazTochky(A, { povorot: [0, 0], kut });
  const i = r.chyslo(0, 1); // невідома перша чи друга координата
  const zapys = (p: P, z: string) => (i === 0 ? `(${z}; ${ch(p[1])})` : `(${ch(p[0])}; ${z})`);
  const vid = para(A[i], A2[i]);
  return {
    pytannia: `Точка $A${zapys(A, 'm')}$ переходить у точку $A'${zapys(A2, 'n')}$ під час повороту навколо початку координат ${NAPRIAM[kut]}. Знайди $m$ і $n$. ${zapyshy(vid, '(m; n)')}`,
    vidpovid: vid,
    pidkazka: `${PIDKAZKA} Запиши образ точки $A$ через $m$ і порівняй з $A'$.`,
    rozviazok: `$${FORMULA[kut]}$, тож $A$ переходить у $${kut === 90 ? (i === 0 ? `(${ch(-A[1])}; m)` : `(-m; ${ch(A[0])})`) : i === 0 ? `(${ch(A[1])}; -m)` : `(m; ${ch(-A[0])})`}$. Порівнюємо з $A'${zapys(A2, 'n')}$: $m = ${ch(A[i])}$, $n = ${ch(A2[i])}$.`,
  };
}

function kutAOB(r: Vypadok): TrenZavdannia {
  for (;;) {
    const beta = 5 * r.chyslo(4, 30);
    const alfa = 5 * r.chyslo(4, 34);
    const doA = r.shans(); // повертаємо OB у бік OA чи від нього
    if (alfa === beta) continue;
    const vid = doA ? Math.abs(alfa - beta) : alfa + beta;
    if (!doA && vid >= 180) continue;
    return {
      pytannia: `Кут $AOB$ дорівнює $${beta}°$, причому від променя $OB$ до променя $OA$ треба повертати проти годинникової стрілки. Промінь $OB$ повернули навколо точки $O$ на $${alfa}°$ ${doA ? 'проти годинникової стрілки' : 'за годинниковою стрілкою'} й отримали промінь $OB'$. Знайди кут $AOB'$.`,
      vidpovid: vid,
      odynytsi: '°',
      pidkazka: 'Намалюй промені $OB$, $OA$ і $OB\'$: чи проходить $OB\'$ через $OA$ під час повороту?',
      rozviazok: doA
        ? alfa > beta
          ? `$OB'$ повертається в бік $OA$ і проходить його: $${alfa}° - ${beta}° = ${vid}°$.`
          : `$OB'$ повертається в бік $OA$, але не доходить до нього: $${beta}° - ${alfa}° = ${vid}°$.`
        : `$OB'$ повертається від $OA$, тож кути додаються: $${beta}° + ${alfa}° = ${vid}°$.`,
    };
  }
}

function hodynnykKut(r: Vypadok): TrenZavdannia {
  const m = r.chyslo(1, 59);
  if (m % 5 === 0 && r.shans()) return hodynnyk(r);
  return {
    pytannia: `На скільки градусів повертається хвилинна стрілка за ${m} хв?`,
    vidpovid: 6 * m,
    odynytsi: '°',
    pidkazka: 'За $1$ хвилину хвилинна стрілка повертається на $360° : 60 = 6°$.',
    rozviazok: `$6 \\cdot ${m} = ${6 * m}$.`,
  };
}

// ——— Рівень 3 ———

function navkoloTochky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const O: P = [r.krim(-3, 3, [0]), r.krim(-3, 3, [0])];
    const A: P = [O[0] + r.krim(-4, 4, [0]), O[1] + r.krim(-4, 4, [0])];
    const kut: Kut = r.vybir([90, -90]);
    const A2 = obrazTochky(A, { povorot: O, kut });
    if (Math.abs(A[0] - O[0]) === Math.abs(A[1] - O[1])) continue;
    const [p, q] = [A[0] - O[0], A[1] - O[1]];
    const v2: P = kut === 90 ? [-q, p] : [q, -p];
    const vid = para(...A2);
    return {
      pytannia: `Точку $A${para(...A)}$ повернули навколо точки $O${para(...O)}$ ${NAPRIAM[kut]}. Знайди координати точки $A'$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: [A], litery: ['A'], vyd: { povorot: O, kut }, obraz: false, koordynaty: true }),
      vidpovid: vid,
      pidkazka: `Знайди координати вектора $\\overrightarrow{OA}$, поверни його, як навколо початку координат, і відклади від $O$.`,
      rozviazok: `$\\overrightarrow{OA}${para(p, q)}$ після повороту стає $${para(...v2)}$. Відкладаємо від $O$: $${ch(O[0])} + ${d(v2[0])} = ${ch(A2[0])}$, $${ch(O[1])} + ${d(v2[1])} = ${ch(A2[1])}$. Отже, $A'${vid}$.`,
    };
  }
}

function trykutnyk(r: Vypadok): TrenZavdannia {
  for (;;) {
    const T: P[] = [[r.chyslo(-5, 5), r.chyslo(-5, 5)], [r.chyslo(-5, 5), r.chyslo(-5, 5)], [r.chyslo(-5, 5), r.chyslo(-5, 5)]];
    const [a, b, c] = T;
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) === 0) continue;
    const i = r.chyslo(0, 2);
    if (T[i][0] === 0 || T[i][1] === 0) continue;
    const kut: Kut = r.vybir([90, -90, 180]);
    const L = ['A', 'B', 'C'];
    const V2 = obrazTochky(T[i], { povorot: [0, 0], kut });
    const vid = para(...V2);
    return {
      pytannia: `Трикутник $ABC$ з вершинами $A${para(...a)}$, $B${para(...b)}$, $C${para(...c)}$ повернули навколо початку координат ${NAPRIAM[kut]}. Знайди координати вершини $${L[i]}'$. ${zapyshy(vid)}`,
      malunok: peretvorennia({ fihura: T, vyd: { povorot: [0, 0], kut }, obraz: false }),
      vidpovid: vid,
      pidkazka: `Поверни лише вершину $${L[i]}$. ${PIDKAZKA}`,
      rozviazok: `$${L[i]}${para(...T[i])}$. ${poyasnennia(T[i], kut)} Отже, $${L[i]}'${vid}$.`,
    };
  }
}

const kvadrat = (z: string, a: number) => (a === 0 ? `${z}^2` : `(${z} ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2`);
const rivnKola = ([a, b]: P, R: number) => `${kvadrat('x', a)} + ${kvadrat('y', b)} = ${R * R}`;

function kolo(r: Vypadok): TrenZavdannia {
  const C = tochka(r, 6);
  const R = r.chyslo(2, 7);
  const kut: Kut = r.vybir([90, -90, 180]);
  const C2 = obrazTochky(C, { povorot: [0, 0], kut });
  const vid = para(...C2);
  return {
    pytannia: `Коло $${rivnKola(C, R)}$ повернули навколо початку координат ${NAPRIAM[kut]}. Знайди координати центра нового кола. ${zapyshy(vid)}`,
    vidpovid: vid,
    pidkazka: `Поворот — переміщення: центр повертається, радіус не змінюється. ${PIDKAZKA}`,
    rozviazok: `Центр $${para(...C)}$: ${poyasnennia(C, kut)} Нове коло: $${rivnKola(C2, R)}$.`,
  };
}

export default {
  rivni: ['поворот навколо початку координат, годинник, фігура переходить у себе', 'невідомі координати, кут після повороту, градуси стрілки', 'навколо точки O(a; b), трикутник, коло'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obrazPochatok, obrazPochatok, hodynnyk, samaVSebe])(r);
    if (riven === 2) return r.vybir([znaityMN, kutAOB, hodynnykKut])(r);
    return r.vybir([navkoloTochky, trykutnyk, kolo])(r);
  },
} satisfies Henerator;
