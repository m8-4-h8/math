// Геометричні перетворення на координатній площині (9 клас): фігура F (точка, відрізок чи многокутник з вершинами в
// цілих точках) і її образ F′ для симетрії відносно точки, симетрії відносно прямої x = c чи y = c, паралельного
// перенесення на вектор, повороту на 90° чи 180° навколо точки і перетворення подібності з центром O (гомотетії) з
// коефіцієнтом k > 0. Сітка, осі, пунктирні «зв'язки» X → X′, координати
// вершин; «?» замість координат шуканої точки, тож малюнок не видає відповідь. Повертає SVG-рядок: його вставляють і
// компонент Peretvorennia, і тренажери (поле `malunok`). Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, kontur, napys, svg, tochka, vidrizok } from './trykutnyky.ts';

export type VydPeretvorennia =
  | { tsentr: P }
  | { vis: 'x' | 'y'; c: number }
  | { vektor: P }
  | { povorot: P; kut: 90 | -90 | 180 }
  /** Перетворення подібності з центром O (гомотетія): X′ на промені OX, OX′ = k · OX. Образи вершин мають бути цілими. */
  | { homotetiia: P; k: number };

export interface PeretvorenniaOpts {
  /** Вершини фігури F у клітинках (y — угору): одна точка, відрізок або многокутник. */
  fihura: P[];
  /** Назви вершин; в образу — ті самі зі штрихом. */
  litery?: string[];
  vyd: VydPeretvorennia;
  /** Малювати образ F′ (за замовчуванням так). */
  obraz?: boolean;
  /** Пунктир від кожної вершини до її образу. */
  zviazky?: boolean;
  /** Підписувати координати вершин. */
  koordynaty?: boolean;
  /** Номери вершин образу, у яких замість координат «?». */
  shukane?: number[];
  /** Назва центра симетрії чи повороту. */
  nazvaTsentru?: string;
  W?: number;
}

/** Образ точки. */
export function obrazTochky(p: P, v: VydPeretvorennia): P {
  if ('tsentr' in v) return [2 * v.tsentr[0] - p[0], 2 * v.tsentr[1] - p[1]];
  if ('vis' in v) return v.vis === 'x' ? [2 * v.c - p[0], p[1]] : [p[0], 2 * v.c - p[1]];
  if ('vektor' in v) return [p[0] + v.vektor[0], p[1] + v.vektor[1]];
  if ('homotetiia' in v) return [v.homotetiia[0] + v.k * (p[0] - v.homotetiia[0]), v.homotetiia[1] + v.k * (p[1] - v.homotetiia[1])];
  const [dx, dy] = [p[0] - v.povorot[0], p[1] - v.povorot[1]];
  if (v.kut === 180) return [v.povorot[0] - dx, v.povorot[1] - dy];
  // Поворот на 90° — проти годинникової стрілки, на −90° — за нею.
  return v.kut === 90 ? [v.povorot[0] - dy, v.povorot[1] + dx] : [v.povorot[0] + dy, v.povorot[1] - dx];
}

const ch = (n: number) => (n < 0 ? `−${-n}` : `${n}`);
const shtrykh = (l: string) => `${l}′`;

export function peretvorennia(o: PeretvorenniaOpts) {
  const { vyd } = o;
  const obraz = o.obraz ?? true;
  const F = o.fihura;
  const F2 = F.map((p) => obrazTochky(p, vyd));
  const litery = o.litery ?? F.map((_, i) => 'ABCDEF'[i]);
  const tsentr = 'tsentr' in vyd ? vyd.tsentr : 'povorot' in vyd ? vyd.povorot : 'homotetiia' in vyd ? vyd.homotetiia : undefined;
  // Вісь симетрії x = c чи y = c не має стояти на краю сітки: додаємо по точці на ній з обох боків від неї.
  const naOsi: P[] = 'vis' in vyd ? (vyd.vis === 'x' ? [[vyd.c - 1, 0], [vyd.c + 1, 0]] : [[0, vyd.c - 1], [0, vyd.c + 1]]) : [];
  const vsi = [...F, ...(obraz ? F2 : []), [0, 0] as P, ...(tsentr ? [tsentr] : []), ...naOsi];
  const xs = vsi.map((p) => p[0]);
  const ys = vsi.map((p) => p[1]);
  // Осі виходять щонайменше на 2 клітинки, щоб буква x чи y не налізала на одиничний відрізок.
  const [x0, x1, y0, y1] = [Math.min(...xs) - 1, Math.max(2, Math.max(...xs) + 1), Math.min(...ys) - 1, Math.max(2, Math.max(...ys) + 1)];
  // Центр у початку координат без координат підписуємо замість «0» — ліворуч унизу від нього.
  const tsentrUPochatku = !!tsentr && tsentr[0] === 0 && tsentr[1] === 0 && !o.koordynaty;
  const W0 = o.W ?? 320;
  // З координатами підписи довгі («B′(−4; −5)»), тож збоку лишаємо більше місця.
  const pole = 14;
  const poleX = o.koordynaty ? 42 : 14;
  const k = Math.min(30, Math.floor((W0 - 2 * poleX) / (x1 - x0)));
  const W = (x1 - x0) * k + 2 * poleX;
  const H = (y1 - y0) * k + 2 * pole;
  const m = ([x, y]: P): P => [poleX + (x - x0) * k, pole + (y1 - y) * k];

  let tilo = '';
  // Сітка й осі.
  const sitka = (a: P, b: P) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--ill-line)" stroke-width="0.8"/>`;
  for (let x = x0; x <= x1; x++) tilo += sitka(m([x, y0]), m([x, y1]));
  for (let y = y0; y <= y1; y++) tilo += sitka(m([x0, y]), m([x1, y]));
  tilo += vidrizok(m([x0, 0]), m([x1, 0]), { k: 0, tovshch: 1.6 }) + vidrizok(m([0, y0]), m([0, y1]), { k: 0, tovshch: 1.6 });
  tilo += napys([m([x1, 0])[0] - 6, m([x1, 0])[1] - 9], 'x', { k: 0, rozmir: 12, kursyv: true });
  tilo += napys([m([0, y1])[0] + 9, m([0, y1])[1] + 6], 'y', { k: 0, rozmir: 12, kursyv: true });
  // Одиничні відрізки підписуємо над віссю x і ліворуч від осі y: праворуч унизу від точки стоїть підпис центра.
  if (!tsentrUPochatku) tilo += napys([m([0, 0])[0] - 7, m([0, 0])[1] + 8], '0', { k: 0, rozmir: 10 });
  tilo += napys([m([1, 0])[0], m([1, 0])[1] - 8], '1', { k: 0, rozmir: 10 });
  tilo += napys([m([0, 1])[0] - 7, m([0, 1])[1]], '1', { k: 0, rozmir: 10 });

  const opys: string[] = [];
  const nazvaF = F.length === 1 ? `точка ${litery[0]}` : F.length === 2 ? `відрізок ${litery.join('')}` : `${F.length === 3 ? 'трикутник' : F.length === 4 ? 'чотирикутник' : 'многокутник'} ${litery.join('')}`;
  if ('vis' in vyd) {
    const [a, b]: [P, P] = vyd.vis === 'x' ? [[vyd.c, y0], [vyd.c, y1]] : [[x0, vyd.c], [x1, vyd.c]];
    tilo += vidrizok(m(a), m(b), { k: 3, tovshch: 2.2, shtrykh: true });
    // Підпис прямої x = c чи y = c (вісь координат підписана й так).
    if (vyd.c !== 0) {
      const q = m(b);
      const pravoruch = (x1 - vyd.c) * k >= 44; // підпис праворуч від прямої x = c, якщо до краю сітки вистачає місця
      tilo += napys(vyd.vis === 'x' ? [q[0] + (pravoruch ? 22 : -22), q[1] + 10] : [q[0] - 24, q[1] - 9], `${vyd.vis} = ${ch(vyd.c)}`, { k: 3, rozmir: 12, kursyv: true });
    }
    opys.push(`вісь симетрії ${vyd.vis} = ${ch(vyd.c)}`);
  }
  const malF = (t: P[], kol: number) => (t.length === 1 ? '' : t.length === 2 ? vidrizok(m(t[0]), m(t[1]), { k: kol, tovshch: 2.6 }) : kontur(t.map(m), kol));
  if (o.zviazky && obraz) {
    // Для подібності — промінь від центра O до дальшої з точок X, X′: обидві лежать на ньому.
    if ('homotetiia' in vyd) F.forEach((p, i) => (tilo += vidrizok(m(vyd.homotetiia), m(vyd.k >= 1 ? F2[i] : p), { k: 0, tovshch: 1.2, shtrykh: true })));
    else F.forEach((p, i) => (tilo += vidrizok(m(p), m(F2[i]), { k: 0, tovshch: 1.2, shtrykh: true })));
  }
  if ('vektor' in vyd && obraz) {
    // Стрілка вектора перенесення від першої вершини.
    const [a, b] = [m(F[0]), m(F2[0])];
    tilo += vidrizok(a, b, { k: 3, tovshch: 2.2 });
    const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const vist = (d: number): P => [b[0] - 10 * Math.cos(g + d), b[1] - 10 * Math.sin(g + d)];
    tilo += `<path d="M ${vist(0.4).join(' ')} L ${b.join(' ')} L ${vist(-0.4).join(' ')}" fill="none" stroke="var(--ill-3)" stroke-width="2.2"/>`;
  }
  if ('povorot' in vyd && obraz) {
    // Кут повороту: пунктирні OA і OA′ та дуга зі стрілкою від OA до OA′. На екрані y донизу, тож поворот проти
    // годинникової стрілки зменшує екранний кут (sweep 0), за стрілкою — збільшує (sweep 1).
    const [O, A, A2] = [m(vyd.povorot), m(F[0]), m(F2[0])];
    tilo += vidrizok(O, A, { k: 4, tovshch: 1.4, shtrykh: true }) + vidrizok(O, A2, { k: 4, tovshch: 1.4, shtrykh: true });
    const R = 0.5 * Math.hypot(A[0] - O[0], A[1] - O[1]);
    const sweep = vyd.kut === -90 ? 1 : 0;
    const g1 = Math.atan2(A[1] - O[1], A[0] - O[0]);
    const g2 = g1 + (sweep ? 1 : -1) * ((Math.abs(vyd.kut) * Math.PI) / 180);
    const tochkaDugy = (g: number): P => [O[0] + R * Math.cos(g), O[1] + R * Math.sin(g)];
    const [p1, p2] = [tochkaDugy(g1), tochkaDugy(g2)];
    const f = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    tilo += `<path d="M ${f(p1)} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 ${sweep} ${f(p2)}" fill="none" stroke="var(--ill-4)" stroke-width="1.8"/>`;
    const t = g2 + (sweep ? 1 : -1) * (Math.PI / 2); // напрямок руху в кінці дуги
    const vist = (d: number): P => [p2[0] - 7 * Math.cos(t + d), p2[1] - 7 * Math.sin(t + d)];
    tilo += `<path d="M ${f(vist(0.5))} L ${f(p2)} L ${f(vist(-0.5))}" fill="none" stroke="var(--ill-4)" stroke-width="1.8"/>`;
  }
  tilo += malF(F, 1);
  if (obraz) tilo += malF(F2, 2);
  const pidpys = (p: P, l: string, i: number, tsentrF: P, obrazu: boolean) => {
    const tekst = o.koordynaty ? `${l}(${obrazu && o.shukane?.includes(i) ? '?; ?' : `${ch(p[0])}; ${ch(p[1])}`})` : l;
    const [dx, dy] = [p[0] - tsentrF[0], p[1] - tsentrF[1]];
    const d = Math.hypot(dx, dy) || 1;
    const [ux, uy] = F.length === 1 ? [0.6, 0.8] : [dx / d, dy / d];
    const q = m(p);
    const zsuv = o.koordynaty ? 16 : 11;
    return tochka(q) + napys([q[0] + ux * (zsuv + (o.koordynaty ? Math.abs(ux) * 12 : 0)), q[1] - uy * 13], tekst, { k: obrazu ? 2 : 1, rozmir: o.koordynaty ? 12 : 14, kursyv: !o.koordynaty });
  };
  const sered = (t: P[]): P => [t.reduce((s, p) => s + p[0], 0) / t.length, t.reduce((s, p) => s + p[1], 0) / t.length];
  F.forEach((p, i) => (tilo += pidpys(p, litery[i], i, sered(F), false)));
  if (obraz) F2.forEach((p, i) => (tilo += pidpys(p, shtrykh(litery[i]), i, sered(F2), true)));
  if (tsentr) {
    const q = m(tsentr);
    const nazva = o.nazvaTsentru ?? 'O';
    tilo += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4" fill="var(--ill-4)"/>`;
    tilo += napys([q[0] + (o.koordynaty ? 30 : tsentrUPochatku ? -10 : 11), q[1] + 12], o.koordynaty ? `${nazva}(${ch(tsentr[0])}; ${ch(tsentr[1])})` : nazva, { k: 4, rozmir: o.koordynaty ? 12 : 14, kursyv: !o.koordynaty });
    opys.push(`${'tsentr' in vyd ? 'центр симетрії' : 'povorot' in vyd ? 'центр повороту' : 'центр подібності'} ${nazva}(${ch(tsentr[0])}; ${ch(tsentr[1])})`);
  }
  const koord = (t: P[], l: string[], obrazu: boolean) => t.map((p, i) => `${l[i]}(${obrazu && o.shukane?.includes(i) ? '?; ?' : `${ch(p[0])}; ${ch(p[1])}`})`).join(', ');
  const nazvaVydu = 'tsentr' in vyd ? 'симетрії відносно точки' : 'vis' in vyd ? 'симетрії відносно прямої' : 'vektor' in vyd ? 'паралельного перенесення' : 'homotetiia' in vyd ? 'перетворення подібності з центром у цій точці' : vyd.kut === 180 ? 'повороту на 180°' : `повороту на 90° ${vyd.kut === 90 ? 'проти годинникової стрілки' : 'за годинниковою стрілкою'}`;
  opys.unshift(`Координатна площина: ${nazvaF}${o.koordynaty ? ` (${koord(F, litery, false)})` : ''}`);
  if (obraz) opys.push(`${F.length === 1 ? 'образ точки' : 'образ фігури'} під час ${nazvaVydu}${o.koordynaty ? ` (${koord(F2, litery.map(shtrykh), true)})` : ''}`);
  return svg(W, H, opys.join('; '), tilo);
}
