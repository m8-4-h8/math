// Формули додавання і подвійного кута (10 клас, § 13–14): панель завдовжки 1 на похилому даху — висота її краю складається з двох
// підйомів, а зсув убік — різниця двох зсувів; намет із двох жердин завдовжки 1 — площа входу двома способами. Точні значення для
// кутів, кратних 15°. Беруть компоненти PanelNaDakhu, Namet і генератори обох тем.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { napys } from './periodychni.ts';
import { TEXF } from './tochni.ts';

const RAD = Math.PI / 180;
const W = 344;
const r1 = (v: number) => v.toFixed(1);
type SC = 'sin' | 'cos';
const vidrizok = (x1: number, y1: number, x2: number, y2: number, kolir: string, t = 2, dod = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${t}" stroke-linecap="round" ${dod}/>`;
const kruzhok = (x: number, y: number, r: number, kolir: string) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${kolir}"/>`;
/** Дуга кута: від напряму g1 до g2 (градуси проти годинникової стрілки) навколо точки. */
function duha(x: number, y: number, r: number, g1: number, g2: number, kolir: string, t = 2) {
  const p = (g: number) => `${r1(x + r * Math.cos(g * RAD))} ${r1(y - r * Math.sin(g * RAD))}`;
  return `<path d="M ${p(g1)} A ${r} ${r} 0 0 ${g2 > g1 ? 0 : 1} ${p(g2)}" fill="none" stroke="${kolir}" stroke-width="${t}"/>`;
}
const na = (x: number, y: number, r: number, g: number): [number, number] => [x + r * Math.cos(g * RAD), y - r * Math.sin(g * RAD)];
/** Прямий кут у вершині: сторони йдуть у напрямах g і g + 90. */
function priamyi(x: number, y: number, g: number, r = 9) {
  const [a, b, c] = [na(x, y, r, g), na(x, y, r * Math.SQRT2, g + 45), na(x, y, r, g + 90)];
  return `<path d="M ${a.map(r1).join(' ')} L ${b.map(r1).join(' ')} L ${c.map(r1).join(' ')}" fill="none" stroke="var(--ill-muted)" stroke-width="1.4"/>`;
}
/** «≈ 0,97», «= 1»; sin 85° пишемо «≈ 0,996», бо «≈ 1» скидалося б на sin 90°. */
const dva = (v: number) => {
  const doSotykh = Math.round(v * 100) / 100 || 0;
  const z = Number.isInteger(doSotykh) && Math.abs(v - doSotykh) > 1e-9 ? Math.round(v * 1000) / 1000 : doSotykh;
  return `${Math.abs(v - z) < 1e-9 ? '=' : '≈'} ${String(z).replace('.', ',').replace('-', '−')}`;
};

// ——— Панель на даху ———

const L = 208;
const [OX, OY, HP] = [74, 244, 274];
/**
 * Дах нахилено на a, панель (завдовжки 1) піднято над ним на b, підпірка стоїть до даху під прямим кутом. `f` — що показуємо:
 * 'sin' — висоту верхнього краю (сума двох підйомів), 'cos' — його зсув убік (різниця двох зсувів).
 */
export function panel(a: number, b: number, f: SC, opys: string): string {
  const [sa, ca, sb, cb] = [Math.sin(a * RAD), Math.cos(a * RAD), Math.sin(b * RAD), Math.cos(b * RAD)];
  const X = (x: number) => OX + x * L;
  const Y = (y: number) => OY - y * L;
  // O — низ, B — де підпірка торкається даху, C — верхній край панелі.
  const [bx, by] = [X(ca * cb), Y(sa * cb)];
  const [cx, cy] = [X(ca * cb - sa * sb), Y(sa * cb + ca * sb)];
  const [syn, pom, rozh] = ['var(--ill-1)', 'var(--ill-2)', 'var(--ill-4)'];
  let s = `<rect x="${OX}" y="${r1(cy)}" width="${r1(bx - OX)}" height="${r1(OY - cy)}" fill="none" stroke="var(--ill-line)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
  s += vidrizok(12, OY, W - 12, OY, 'var(--ill-line)', 1.6);
  // Дах трохи довший за трикутник.
  const [dx, dy] = na(bx, by, 11, a);
  s += `<path d="M ${OX} ${OY} L ${r1(dx)} ${r1(dy)} L ${r1(dx)} ${OY} Z" fill="var(--ill-muted)" opacity="0.13"/>` + vidrizok(OX, OY, dx, dy, 'var(--ill-ink)', 3);
  s += vidrizok(bx, by, cx, cy, 'var(--ill-ink)', 2.2) + priamyi(bx, by, a + 90);
  s += vidrizok(OX, OY, cx, cy, 'var(--ill-3)', 5.5);
  // Кути: α — між горизонтом і дахом, β — між дахом і панеллю; ще один α — між підпіркою і вертикаллю.
  s += duha(OX, OY, 40, 0, a, 'var(--ill-ink)') + duha(OX, OY, 47, a, a + b, 'var(--ill-3)');
  const [ax, ay] = na(OX, OY + 5, 53, a / 2);
  const [bbx, bby] = na(OX, OY + 5, 61, a + b / 2);
  s += napys(ax, ay, 'α', 'var(--ill-ink)', 14) + napys(bbx, bby, 'β', 'var(--ill-3)', 14);
  s += duha(bx, by, 26, 90, 90 + a, 'var(--ill-ink)');
  const [vx, vy] = na(bx, by + 5, 38, 90 + a / 2);
  s += napys(vx, vy, 'α', 'var(--ill-ink)', 13);
  if (f === 'sin') {
    s += vidrizok(OX, OY, OX, cy, rozh, 5) + vidrizok(bx, OY, bx, by, syn, 5) + vidrizok(bx, by, bx, cy, pom, 5);
    s += napys(OX - 9, (OY + cy) / 2 + 4, 'sin(α + β)', rozh, 13, 'end');
    s += napys(bx + 9, (OY + by) / 2 + 5, 'sin α cos β', syn, 13, 'start') + napys(bx + 9, (by + cy) / 2 + 5, 'cos α sin β', pom, 13, 'start');
  } else {
    s += vidrizok(OX, OY, bx, OY, syn, 5) + vidrizok(cx, cy, bx, cy, pom, 5) + (cx - OX > 1 ? vidrizok(OX, cy, cx, cy, rozh, 5) : '');
    s += napys((OX + bx) / 2, OY + 19, 'cos α cos β', syn, 13);
    s += napys(Math.min((OX + cx) / 2, cx - 38), cy - 11, 'cos(α + β)', rozh, 13) + napys(Math.max((cx + bx) / 2, cx + 41), cy - 11, 'sin α sin β', pom, 13);
  }
  // Довжини вздовж даху, підпірки й панелі.
  const [mx, my] = na((OX + bx) / 2 + 10 * ca, (OY + by) / 2 - 10 * sa, 14, a - 90);
  s += napys(mx, my + 4, 'cos β', 'var(--ill-ink)', 13, 'middle', false);
  const [px, py] = na((bx + cx) / 2, (by + cy) / 2, 11, a + 180);
  s += napys(px, py + 7, 'sin β', 'var(--ill-ink)', 13, 'end', false);
  // Майже стрімка панель стоїть упритул до рожевої висоти: тоді «1» пишемо з іншого боку.
  const [t1, bik] = f === 'sin' && a + b === 85 ? [0.47, -90] : [0.6, 90];
  const [qx, qy] = na(OX + t1 * (cx - OX), OY + t1 * (cy - OY), 13, a + b + bik);
  s += napys(qx, qy + 4, '1', 'var(--ill-3)', 15);
  s += kruzhok(OX, OY, 4, 'var(--ill-ink)') + kruzhok(bx, by, 4, 'var(--ill-ink)') + kruzhok(cx, cy, 5, 'var(--ill-3)');
  return `<svg viewBox="0 0 ${W} ${HP}" width="${W}" height="${HP}" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Два рядки під панеллю: справжнє значення і хибне «додали самі функції». */
export function opysPaneli(a: number, b: number, f: SC): { pravda: string; khyba: string } {
  const fn = (g: number) => (f === 'sin' ? Math.sin(g * RAD) : Math.cos(g * RAD));
  const suma = fn(a) + fn(b);
  return {
    pravda: `${f === 'sin' ? 'Висота краю' : 'Зсув краю вбік'}: ${f} ${a + b}° ${dva(fn(a + b))}`,
    khyba: `А ${f} ${a}° + ${f} ${b}° ${dva(suma)}: ${suma > 1 ? 'більше за саму панель' : 'це не те саме'}`,
  };
}

// ——— Намет ———

const D = 140;
const [VX, ZEMLIA, HN] = [168, 164, 192];
/**
 * Дві жердини завдовжки 1, між ними кут 2a (a від 20° до 70°): висота намету cos α, половина основи sin α. Рожева висота, опущена з
 * лівого кута на праву жердину (або на її продовження), дорівнює sin 2α: площу входу рахуємо двічі.
 */
export function namet(a: number, opys: string): string {
  const [sa, ca] = [Math.sin(a * RAD), Math.cos(a * RAD)];
  const vy = ZEMLIA - D * ca;
  const [px, qx] = [VX - D * sa, VX + D * sa];
  const k = Math.cos(2 * a * RAD); // де основа рожевої висоти: частка жердини від вершини, від'ємна — на продовженні
  const uzdovzh = (t: number): [number, number] => [VX + t * D * sa, vy + t * D * ca];
  const [fx, fy] = uzdovzh(k);
  let s = vidrizok(10, ZEMLIA, W - 10, ZEMLIA, 'var(--ill-line)', 1.6);
  s += `<path d="M ${r1(px)} ${ZEMLIA} L ${VX} ${r1(vy)} L ${r1(qx)} ${ZEMLIA} Z" fill="var(--ill-3)" opacity="0.12"/>`;
  if (k < -1e-9) s += vidrizok(VX, vy, fx, fy, 'var(--ill-line)', 1.8, 'stroke-dasharray="5 5"');
  // Висота намету — пунктиром усередині і розмірною лінією праворуч: у вузькому наметі підпис не вмістився б.
  s += vidrizok(VX, vy, VX, ZEMLIA, 'var(--ill-1)', 1.8, 'stroke-dasharray="4 5"') + vidrizok(VX, vy, 330, vy, 'var(--ill-line)', 1.2, 'stroke-dasharray="3 5"');
  s += vidrizok(330, vy, 330, ZEMLIA, 'var(--ill-1)', 4.5) + napys(321, (vy + ZEMLIA) / 2 + 3, 'cos α', 'var(--ill-1)', 14, 'end');
  s += priamyi(fx, fy, 180 + a);
  s += vidrizok(VX, vy, px, ZEMLIA, 'var(--ill-ink)', 4) + vidrizok(VX, vy, qx, ZEMLIA, 'var(--ill-ink)', 4);
  // Рожева висота — поверх жердин: коли кут між ними прямий, вона збігається з лівою.
  s += vidrizok(px, ZEMLIA, fx, fy, 'var(--ill-4)', 3);
  s += vidrizok(px, ZEMLIA, VX, ZEMLIA, 'var(--ill-2)', 5) + priamyi(VX, ZEMLIA, 0, 8);
  // Два однакові кути при вершині.
  s += duha(VX, vy, 28, 270 - a, 270, 'var(--ill-ink)') + duha(VX, vy, 32, 270, 270 + a, 'var(--ill-ink)');
  const rl = Math.max(43, 9 / Math.sin((a / 2) * RAD));
  for (const g of [270 - a / 2, 270 + a / 2]) {
    const [x, y] = na(VX, vy + 5, rl, g);
    s += napys(x, y, 'α', 'var(--ill-ink)', 14);
  }
  s += napys((px + VX) / 2, ZEMLIA + 20, 'sin α', 'var(--ill-2)', 14) + napys((qx + VX) / 2, ZEMLIA + 20, 'sin α', 'var(--ill-muted)', 14, 'middle', false);
  // Довжини жердин — там, де їх не перекриває рожева лінія.
  const [lx, ly] = [VX - 0.45 * D * sa, vy + 0.45 * D * ca];
  s += k >= -1e-9 ? napys(lx - 11, ly - 1, '1', 'var(--ill-ink)', 15, 'end') : napys(lx + 3, ly + 19, '1', 'var(--ill-ink)', 15);
  const [rx, ry] = uzdovzh(k > 0.45 ? 0.3 : k > -1e-9 ? 0.72 : 0.5);
  s += napys(rx + 10, ry - 2, '1', 'var(--ill-ink)', 15, 'start');
  if (k > -1e-9) s += napys(fx + 9, fy - 1, 'sin 2α', 'var(--ill-4)', 14, 'start');
  else s += napys(px + 0.6 * (fx - px) - 8, ZEMLIA + 0.6 * (fy - ZEMLIA) + 2, 'sin 2α', 'var(--ill-4)', 14, 'end');
  s += kruzhok(VX, vy, 4.5, 'var(--ill-ink)');
  return `<svg viewBox="0 0 ${W} ${HN}" width="${W}" height="${HN}" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Під наметом: площа двома способами і чому sin 2α — не 2 sin α. */
export function opysNametu(a: number): { ploshcha: string; khyba: string } {
  const [sa, ca, s2] = [Math.sin(a * RAD), Math.cos(a * RAD), Math.sin(2 * a * RAD)];
  return {
    ploshcha: `Площа входу: sin ${a}° · cos ${a}° = ½ · sin ${2 * a}° ${dva(sa * ca)}`,
    khyba: `2 sin ${a}° ${dva(2 * sa)}, а sin ${2 * a}° ${dva(s2)}`,
  };
}

// ——— Точні значення для кутів, кратних 15° ———

/** (p√6 + q√2)/4, де p, q = ±1. */
export interface Kor62 {
  p: 1 | -1;
  q: 1 | -1;
}
export const chysloK = ({ p, q }: Kor62) => (p * Math.sqrt(6) + q * Math.sqrt(2)) / 4;
/** Додатний корінь — першим: «\frac{\sqrt{6} - \sqrt{2}}{4}», «\frac{\sqrt{2} - \sqrt{6}}{4}», а два від'ємні — «-\frac{\sqrt{6} + \sqrt{2}}{4}». */
export function texK({ p, q }: Kor62) {
  if (p < 0 && q < 0) return '-\\frac{\\sqrt{6} + \\sqrt{2}}{4}';
  const [a, b] = p > 0 ? ['\\sqrt{6}', '\\sqrt{2}'] : ['\\sqrt{2}', '\\sqrt{6}'];
  return `\\frac{${a} ${p > 0 && q > 0 ? '+' : '-'} ${b}}{4}`;
}
/** sin чи cos кута 15° · непарне (крім кратних 45°). */
export function znachK(f: SC, kut: number): Kor62 {
  const v = f === 'sin' ? Math.sin(kut * RAD) : Math.cos(kut * RAD);
  const vsi: Kor62[] = [{ p: 1, q: 1 }, { p: 1, q: -1 }, { p: -1, q: 1 }, { p: -1, q: -1 }];
  const z = vsi.find((k) => Math.abs(chysloK(k) - v) < 1e-9);
  if (!z) throw new Error(`znachK: ${TEXF[f]} ${kut}°`);
  return z;
}
