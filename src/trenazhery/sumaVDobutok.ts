// Сума в добуток (10 клас, § 15): дві кабінки на колесі огляду з радіусом 1, між ними гірлянда, посередині — ліхтарик. Його висоту
// і зсув убік рахуємо двічі (півсума й піврізниця кутів), а різниці кабінок — катети трикутника, гіпотенуза якого — гірлянда. Биття:
// дві струни з близькими частотами звучать як одна нота, що то гучнішає, то стихає. Беруть компоненти HirliandaNaKoli, Byttia.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { skilky } from './dopomoha.ts';
import { napys } from './periodychni.ts';

const RAD = Math.PI / 180;
const W = 344;
const r1 = (v: number) => v.toFixed(1);
const vidrizok = (x1: number, y1: number, x2: number, y2: number, kolir: string, t = 2, dod = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${t}" stroke-linecap="round" ${dod}/>`;
const kruzhok = (x: number, y: number, r: number, kolir: string) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${kolir}"/>`;
/** «≈ 0,81», «= 0,75». */
const dva = (v: number) => {
  const z = Math.round(v * 100) / 100 || 0;
  return `${Math.abs(v - z) < 1e-9 ? '=' : '≈'} ${String(z).replace('.', ',').replace('-', '−')}`;
};

// ——— Гірлянда між кабінками ———

export type VydHirliandy = 'sumy' | 'riznytsi';
const R = 146;
const [CX, CY, H] = [150, 186, 212];
const na = (g: number, r: number): [number, number] => [CX + r * Math.cos(g * RAD), CY - r * Math.sin(g * RAD)];
const sin = (g: number) => Math.sin(g * RAD);
const cos = (g: number) => Math.cos(g * RAD);
/** Прямий кут у вершині: сторони йдуть у напрямах g і g + 90. */
function priamyi(x: number, y: number, g: number, r = 9) {
  const t = [[r, g], [r * Math.SQRT2, g + 45], [r, g + 90]].map(([q, k]) => `${r1(x + q * cos(k))} ${r1(y - q * sin(k))}`);
  return `<path d="M ${t.join(' L ')}" fill="none" stroke="var(--ill-muted)" stroke-width="1.4"/>`;
}

/**
 * Кабінка A під кутом a (80…130°), кабінка B — під кутом b (0…40°), кратні 10. 'sumy' — висота ліхтарика M і його зсув убік,
 * 'riznytsi' — на скільки A вища й лівіша за B.
 */
export function hirlianda(a: number, b: number, vyd: VydHirliandy, opys: string): string {
  const [m, d] = [(a + b) / 2, (a - b) / 2];
  const [[ax, ay], [bx, by], [mx, my]] = [na(a, R), na(b, R), na(m, R * cos(d))];
  const [syn, pom, zel] = ['var(--ill-1)', 'var(--ill-2)', 'var(--ill-3)'];
  // Обід і рівень осі.
  let s = `<path d="M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}" fill="none" stroke="var(--ill-line)" stroke-width="3"/>`;
  s += vidrizok(CX - R, CY, CX + R + 4, CY, 'var(--ill-line)', 1.6);
  s += vidrizok(CX, CY, ax, ay, 'var(--ill-ink)', 2) + vidrizok(CX, CY, bx, by, 'var(--ill-ink)', 2);
  // Два рівні кути — піврізниця — по обидва боки від променя OM; зелена дужка — півсума. Промінь дотягуємо пунктиром до обода.
  const duha = (x: number, y: number, g1: number, g2: number, r: number, kolir: string) => {
    const [p, q] = [g1, g2].map((g) => `${r1(x + r * cos(g))} ${r1(y - r * sin(g))}`);
    return `<path d="M ${p} A ${r} ${r} 0 0 0 ${q}" fill="none" stroke="${kolir}" stroke-width="2.2"/>`;
  };
  s += duha(CX, CY, b, m, 34, 'var(--ill-4)') + duha(CX, CY, m, a, 38, 'var(--ill-4)') + duha(CX, CY, 0, m, 20, zel);
  s += vidrizok(mx, my, ...na(m, R + 4), zel, 1.6, 'stroke-dasharray="4 5"') + priamyi(mx, my, m + 90);
  if (vyd === 'sumy') {
    // Висоти кабінок — тонким пунктиром: висота ліхтарика посередині між ними.
    for (const [x, y] of [[ax, ay], [bx, by]]) if (CY - y > 1) s += vidrizok(x, y, x, CY, pom, 1.6, 'stroke-dasharray="3 5"');
    s += vidrizok(CX, CY, mx, CY, syn, 5) + vidrizok(mx, my, mx, CY, pom, 5);
    s += vidrizok(ax, ay, bx, by, 'var(--ill-muted)', 2) + vidrizok(CX, CY, mx, my, zel, 4);
  } else {
    s += priamyi(bx, ay, 180) + duha(bx, by, 90, m + 90, 17, zel) + vidrizok(bx, ay, bx, by, pom, 5) + vidrizok(ax, ay, bx, ay, syn, 5);
    s += vidrizok(CX, CY, mx, my, 'var(--ill-ink)', 2) + vidrizok(ax, ay, bx, by, zel, 4);
  }
  // Піврізниця біля центра: що вужчий кут, то далі підпис. По бік B він не має лягти на висоту ліхтарика.
  const rl = Math.max(54, 12.5 / sin(d / 2));
  for (const g of [m - d / 2, m + d / 2]) {
    let [x, y] = na(g, rl);
    if (vyd === 'sumy' && g < m && Math.abs(x - mx) < 17) {
      x = mx + 18;
      y = Math.min(y, CY - ((x + 12 - CX) * sin(b)) / cos(b) - 8);
    }
    s += napys(x, y + 5, `${d}°`, 'var(--ill-4)', 13);
  }
  // Кути кабінок і середини — ззовні обода, як на транспортирі.
  const zovni = (g: number, t: string, kolir: string, r = R + 11) => {
    const [x, y] = na(g, r);
    const yakir = g < 70 ? 'start' : g > 110 ? 'end' : 'middle';
    return napys(x, y + (g < 25 ? 5 : g > 70 && g < 110 ? -1 : 2), t, kolir, 14, yakir);
  };
  // Синій катет може пройти якраз там, де підпис середини: тоді підпис — над ним.
  const rm = vyd === 'riznytsi' && Math.abs(CY - (R + 11) * sin(m) - 3 - ay) < 14 ? (CY - ay + 9) / sin(m) : R + 11;
  s += zovni(a, `A, ${a}°`, 'var(--ill-ink)') + zovni(b, `B, ${b}°`, 'var(--ill-ink)') + zovni(m, `${m}°`, zel, rm);
  s += kruzhok(CX, CY, 3.6, 'var(--ill-ink)') + napys(CX - 4, CY + 17, 'O', 'var(--ill-ink)', 13);
  s += kruzhok(ax, ay, 6, 'var(--ill-ink)') + kruzhok(bx, by, 6, 'var(--ill-ink)') + kruzhok(mx, my, 6.5, zel);
  // M — у трикутнику OMA, а коли там тісно від підпису кута, — по інший бік гірлянди.
  const [vid, kudy] = d < 55 ? [25, m + 135] : [18, m - 45];
  s += napys(mx + vid * cos(kudy), my - vid * sin(kudy) + 5, 'M', zel, 14);
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Рядки під колесом: півсума й піврізниця, а далі висоти (синуси) і зсуви (косинуси), пораховані двома способами. */
export function opysHirliandy(a: number, b: number, vyd: VydHirliandy): { kuty: string[]; vysota: string[]; zsuv: string[] } {
  const [m, d] = [(a + b) / 2, (a - b) / 2];
  const kuty = [`Півсума: (${a}° + ${b}°) : 2 = ${m}°`, `Піврізниця: (${a}° − ${b}°) : 2 = ${d}°`];
  if (vyd === 'sumy') {
    const [v, z] = [dva(sin(m) * cos(d)), dva(cos(m) * cos(d))];
    return {
      kuty,
      vysota: [`Висота M: (sin ${a}° + sin ${b}°) : 2 ${v}`, `через центр: sin ${m}° · cos ${d}° ${v}`],
      zsuv: [`Зсув M: (cos ${a}° + cos ${b}°) : 2 ${z}`, `через центр: cos ${m}° · cos ${d}° ${z}`],
    };
  }
  const [v, z] = [dva(2 * sin(d) * cos(m)), dva(2 * sin(d) * sin(m))];
  return {
    kuty,
    vysota: [`A вище на sin ${a}° − sin ${b}° ${v}`, `через гірлянду: 2 sin ${d}° · cos ${m}° ${v}`],
    zsuv: [`A лівіше на cos ${b}° − cos ${a}° ${z}`, `через гірлянду: 2 sin ${d}° · sin ${m}° ${z}`],
  };
}

// ——— Биття двох струн ———

/** Частота камертона «ля», коливань за секунду. */
export const NOTA = 440;
const [T0, T1, YS, YR, HB] = [12, 332, 44, 134, 212];
/**
 * Одна секунда звуку: угорі дві струни (друга коливається на `rizn` разів за секунду частіше), унизу їхня сума і пунктиром — межі
 * ±2cos(π·rizn·t). Коливання намальовано вдвадцятеро рідше, ніж насправді: інакше вони злилися б у смугу.
 */
export function byttia(rizn: number, opys: string): string {
  const [f, a] = [20, 19];
  const X = (t: number) => T0 + (T1 - T0) * t;
  const kryva = (g: (t: number) => number, y0: number, kolir: string, t = 2, dod = '') => {
    const n = 960;
    const pts = Array.from({ length: n + 1 }, (_, i) => `${r1(X(i / n))},${r1(y0 - a * g(i / n))}`);
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${kolir}" stroke-width="${t}" stroke-linejoin="round" ${dod}/>`;
  };
  const khvylia = (k: number) => (t: number) => Math.sin(2 * Math.PI * k * t);
  const suma = (t: number) => khvylia(f)(t) + khvylia(f + rizn)(t);
  const mezha = (z: number) => (t: number) => 2 * z * Math.cos(Math.PI * rizn * t);
  let s = napys(T0, 15, 'дві струни окремо', 'var(--ill-muted)', 13, 'start', false) + napys(T0, 88, 'разом', 'var(--ill-muted)', 13, 'start', false);
  s += vidrizok(T0, YS, T1, YS, 'var(--ill-line)', 1) + vidrizok(T0, YR, T1, YR, 'var(--ill-line)', 1);
  s += kryva(khvylia(f), YS, 'var(--ill-1)') + kryva(khvylia(f + rizn), YS, 'var(--ill-3)');
  s += kryva(suma, YR, 'var(--ill-2)', 2.2);
  s += kryva(mezha(1), YR, 'var(--ill-4)', 2.2, 'stroke-dasharray="6 5"') + kryva(mezha(-1), YR, 'var(--ill-4)', 2.2, 'stroke-dasharray="6 5"');
  // Вісь часу.
  s += vidrizok(T0, 186, T1, 186, 'var(--ill-ink)', 1.4);
  for (const [t, p, yakir] of [[0, '0', 'start'], [0.5, '0,5 с', 'middle'], [1, '1 с', 'end']] as const)
    s += vidrizok(X(t), 182, X(t), 190, 'var(--ill-ink)', 1.4) + napys(X(t), 205, p, 'var(--ill-muted)', 12.5, yakir, false);
  return `<svg viewBox="0 0 ${W} ${HB}" width="${W}" height="${HB}" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Рядки під хвилями: частоти струн і скільки разів за секунду звук гучнішає. */
export const opysByttia = (rizn: number) => ({
  chastoty: `Струни: ${NOTA} і ${NOTA + rizn} коливань за секунду`,
  bytt: rizn ? `За секунду звук гучнішає ${skilky(rizn, 'раз', 'рази', 'разів')}: ${NOTA + rizn} − ${NOTA} = ${rizn}` : 'Струни звучать однаково: биття зникло',
});
