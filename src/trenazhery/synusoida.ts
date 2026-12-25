// Графіки синуса й косинуса (10 клас, § 12): одиничне коло і хвиля поруч в одному масштабі — дугу, яку пройшла точка, розпрямлено
// вздовж осі x, а її координату поставлено сторч; графіки y = A·sin(kx + bπ) + c на осі з поділками через π/2, з точками, прямою y = a
// і виділеним проміжком. Беруть компоненти KoloISynusoida, HrafikHvyl і тренажери (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { znachennia } from './odynychne.ts';
import { kryva, napys } from './periodychni.ts';
import { tekstPi } from './tochni.ts';

export type SC = 'sin' | 'cos';
const RAD = Math.PI / 180;
const W = 344;
const r1 = (v: number) => v.toFixed(1);
const KOLIR: Record<SC, string> = { sin: 'var(--ill-2)', cos: 'var(--ill-1)' };
const vidrizok = (x1: number, y1: number, x2: number, y2: number, kolir: string, t = 2, dod = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${t}" stroke-linecap="round" ${dod}/>`;
const kruzhok = (x: number, y: number, r: number, kolir: string) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${kolir}"/>`;

// ——— Коло і хвиля ———

const R = 36;
const [CX, CY, X0, HK] = [48, 58, 106, 128];
/** Точка пройшла кут `kut` (0…360°): дуга на колі дорівнює відрізку на осі x, координата точки — висоті графіка. */
export function koloISynusoida(f: SC, kut: number, opys: string): string {
  const X = (g: number) => X0 + g * RAD * R;
  const kolir = KOLIR[f];
  const fn = (g: number) => (f === 'sin' ? Math.sin(g * RAD) : Math.cos(g * RAD));
  const [bx, by] = [CX + R * Math.cos(kut * RAD), CY - R * Math.sin(kut * RAD)];
  const [gx, gy] = [X(kut), CY - R * fn(kut)];
  let s = '';
  for (let g = 90; g <= 360; g += 90) s += `<line x1="${r1(X(g))}" y1="${CY - R - 6}" x2="${r1(X(g))}" y2="${CY + R + 8}" stroke="var(--ill-line)" stroke-width="1" opacity="0.45"/>`;
  s += vidrizok(X0, CY - R, X(360), CY - R, 'var(--ill-line)', 1, 'opacity="0.45" stroke-dasharray="3 4"') + vidrizok(X0, CY + R, X(360), CY + R, 'var(--ill-line)', 1, 'opacity="0.45" stroke-dasharray="3 4"');
  // Осі: горизонтальна спільна, вертикальні — у кола і в графіка.
  s += vidrizok(4, CY, W - 8, CY, 'var(--ill-ink)', 1.4) + `<path d="M ${W - 2} ${CY} l -8 -4 v 8 z" fill="var(--ill-ink)"/>`;
  s += vidrizok(CX, CY - R - 8, CX, CY + R + 8, 'var(--ill-line)', 1.2) + vidrizok(X0, CY + R + 8, X0, CY - R - 10, 'var(--ill-ink)', 1.4) + `<path d="M ${X0} ${CY - R - 16} l -4 8 h 8 z" fill="var(--ill-ink)"/>`;
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--ill-line)" stroke-width="1.8"/>`;
  // Пройдена дуга і такий самий завдовжки відрізок осі.
  if (kut > 0) {
    const kinets = kut === 360 ? tochkaKola(359.9) : [bx, by];
    s += `<path d="M ${CX + R} ${CY} A ${R} ${R} 0 ${kut > 180 ? 1 : 0} 0 ${r1(kinets[0])} ${r1(kinets[1])}" fill="none" stroke="var(--ill-4)" stroke-width="4"/>`;
    s += vidrizok(X0, CY, gx, CY, 'var(--ill-4)', 4);
    s += kryva(fn, 0, kut, X, (y) => CY - R * y, `stroke="${kolir}" stroke-width="2.6"`);
  }
  s += vidrizok(CX, CY, bx, by, 'var(--ill-ink)', 1.8);
  if (f === 'sin') {
    s += vidrizok(bx, by, gx, gy, 'var(--ill-muted)', 1.2, 'stroke-dasharray="4 4"');
    s += vidrizok(bx, CY, bx, by, kolir, 4);
  } else s += vidrizok(CX, CY, bx, CY, kolir, 4);
  s += vidrizok(gx, CY, gx, gy, kolir, 4);
  s += kruzhok(CX, CY, 2.6, 'var(--ill-ink)') + kruzhok(bx, by, 5, 'var(--ill-ink)') + kruzhok(gx, gy, 5, kolir);
  for (let g = 0; g <= 360; g += 90) s += napys(X(g), CY + R + 24, tekstPi(g), 'var(--ill-muted)', 12, 'middle', false);
  s += napys(X0 - 7, CY - R + 4, '1', 'var(--ill-muted)', 11.5, 'end', false) + napys(X0 - 7, CY + R + 4, '−1', 'var(--ill-muted)', 11.5, 'end', false);
  return `<svg viewBox="0 0 ${W} ${HK}" width="${W}" height="${HK}" role="img" aria-label="${opys}">${s}</svg>`;
}
const tochkaKola = (g: number): [number, number] => [CX + R * Math.cos(g * RAD), CY - R * Math.sin(g * RAD)];
/** Рядки під колом і хвилею: «Дуга x = π/6 (30°)», «Висота точки: sin x = 0,5». */
export const opysHvyli = (f: SC, kut: number) => ({
  duha: `Дуга x = ${tekstPi(kut)} (${kut}°)`,
  znach: `${f === 'sin' ? 'Висота точки' : 'Зміщення вбік'}: ${f} x ${znachennia(f, kut)}`,
});

/**
 * Числа від `vid` до `do_` на осі y, яка стоїть у x0: ліворуч від осі, а якщо там проходить лінія — праворуч або трохи вище чи нижче від
 * своєї поділки. `linii` — висота кожної лінії в пікселях над точкою px (NaN, де її немає), `priama` — висота горизонтальної прямої,
 * `storch` — де стоять вертикальні лінії (асимптоти).
 */
export function chyslaOsi(x0: number, Y: (y: number) => number, vid: number, do_: number, linii: ((px: number) => number)[], priama?: number, storch: number[] = []): string {
  const vilno = (x1: number, x2: number, y1: number, y2: number) => {
    if (storch.some((x) => x > x1 - 2 && x < x2 + 2)) return false;
    for (let px = x1 - 3; px <= x2 + 3; px += 0.25) if (linii.some((l) => Math.abs(l(px) - (y1 + y2) / 2) < (y2 - y1) / 2 + 3)) return false;
    return priama === undefined || priama < y1 - 2 || priama > y2 + 2;
  };
  let s = '';
  for (let y = vid; y <= do_; y++) {
    if (!y) continue;
    const shyr = y < 0 ? 15 : 8;
    const [dali, blyzhche] = y > 0 ? [-4, 15] : [13, -6];
    const mistsia: [boolean, number][] = [4, dali, blyzhche].flatMap((d): [boolean, number][] => [[true, d], [false, d]]);
    const [livoruch, dy] = mistsia.find(([l, d]) => vilno(l ? x0 - 6 - shyr : x0 + 6, l ? x0 - 6 : x0 + 6 + shyr, Y(y) + d - 9, Y(y) + d)) ?? mistsia[0];
    s += napys(x0 + (livoruch ? -6 : 6), Y(y) + dy, String(y).replace('-', '−'), 'var(--ill-muted)', 11.5, livoruch ? 'end' : 'start', false);
  }
  return s;
}

// ——— Графік на осі з поділками через π/2 ———

/** y = A·f(kx + bπ) + c. */
export interface Hvylia {
  f: SC;
  A?: number;
  k?: number;
  /** Доданок у дужках у частках π: 0.5 — це «+ π/2». */
  b?: number;
  c?: number;
  kolir?: 1 | 2 | 3 | 4;
  punktyr?: boolean;
}
export const znachHvyli = ({ f, A = 1, k = 1, b = 0, c = 0 }: Hvylia, x: number) => A * (f === 'sin' ? Math.sin((k * x + b) * Math.PI) : Math.cos((k * x + b) * Math.PI)) + c;

export interface HrafikHvylOpts {
  hvyli: Hvylia[];
  /** Межі осі x у частках π. */
  vid?: number;
  do?: number;
  /** Точки: x — у частках π. `naOsi` — пунктир від точки до осі x і підпис абсциси з іншого боку осі. */
  tochky?: { x: number; y: number; pidpys?: string; naOsi?: string; kolir?: 1 | 2 | 3 | 4 }[];
  /** Горизонтальна пряма y = a. */
  priama?: number;
  /** Проміжок осі x, який треба виділити (частки π). */
  smuha?: [number, number];
  /** aria-label: не має видавати відповідь. */
  opys: string;
}
export function hrafikHvyl(o: HrafikHvylOpts): string {
  const { hvyli, vid = -2, do: kinets = 2, tochky = [], priama, smuha } = o;
  // Коли вісь y — лівий край малюнка, числа біля неї потребують місця; інакше — досить пів підпису «−3π/2».
  const LIVO = vid === 0 ? 26 : 19;
  const naPi = (W - LIVO - 18) / (kinets - vid);
  const X = (x: number) => LIVO + (x - vid) * naPi;
  const vysoty = hvyli.flatMap(({ A = 1, c = 0 }) => [c - Math.abs(A), c + Math.abs(A)]).concat(priama ?? 0, 0);
  const [yMin, yMax] = [Math.min(-1, ...vysoty), Math.max(1, ...vysoty)];
  // Одиниця на осі y майже як на осі x, але не дрібніша за 30 px, не більша за 40 px і щоб малюнок не був зависокий.
  const od = Math.min(Math.max(30, Math.min(40, naPi / Math.PI)), 230 / (yMax - yMin));
  const Y = (y: number) => 26 + (yMax - y) * od;
  const niz = Y(yMin) + 10;
  const H = niz + 24;
  let s = '';
  if (smuha) s += `<rect x="${r1(X(smuha[0]))}" y="18" width="${r1(X(smuha[1]) - X(smuha[0]))}" height="${r1(niz - 18)}" fill="var(--ill-3)" opacity="0.14"/>`;
  for (let i = Math.ceil(vid * 2); i <= Math.floor(kinets * 2); i++) if (i) s += `<line x1="${r1(X(i / 2))}" y1="18" x2="${r1(X(i / 2))}" y2="${r1(niz)}" stroke="var(--ill-line)" stroke-width="1" opacity="0.45"/>`;
  for (let y = Math.ceil(yMin); y <= yMax; y++) if (y) s += `<line x1="${LIVO - 6}" y1="${r1(Y(y))}" x2="${W - 14}" y2="${r1(Y(y))}" stroke="var(--ill-line)" stroke-width="1" opacity="0.45"/>`;
  s += vidrizok(4, Y(0), W - 8, Y(0), 'var(--ill-ink)', 1.6) + `<path d="M ${W - 2} ${r1(Y(0))} l -9 -4.5 v 9 z" fill="var(--ill-ink)"/>`;
  if (vid <= 0 && kinets >= 0) s += vidrizok(X(0), niz, X(0), 10, 'var(--ill-ink)', 1.6) + `<path d="M ${r1(X(0))} 3 l -4.5 9 h 9 z" fill="var(--ill-ink)"/>`;
  if (priama !== undefined) s += vidrizok(LIVO - 6, Y(priama), W - 14, Y(priama), 'var(--ill-4)', 2.2);
  for (const h of hvyli) {
    const kolir = `var(--ill-${h.kolir ?? 1})`;
    s += kryva((x) => znachHvyli(h, x), vid, kinets, X, Y, `stroke="${kolir}" stroke-width="${h.punktyr ? 2.2 : 3}"${h.punktyr ? ' stroke-dasharray="6 5"' : ''}`);
  }
  for (const t of tochky) {
    const kolir = `var(--ill-${t.kolir ?? 4})`;
    if (t.naOsi) s += vidrizok(X(t.x), Y(t.y), X(t.x), Y(0), kolir, 1.6, 'stroke-dasharray="3 4"') + napys(X(t.x), Y(0) + (t.y < 0 ? -8 : 17), t.naOsi, kolir, 13);
    s += kruzhok(X(t.x), Y(t.y), 4.8, kolir);
    if (t.pidpys) s += napys(X(t.x), Y(t.y) - 9, t.pidpys, kolir, 13);
  }
  // Підписи осі x — під сіткою, щоб хвиля їх не перекривала; числа осі y — біля неї.
  for (let i = Math.ceil(vid * 2); i <= Math.floor(kinets * 2); i++) s += napys(X(i / 2), niz + 15, tekstPi(90 * i), 'var(--ill-muted)', 11.5, 'middle', false);
  if (vid <= 0 && kinets >= 0) {
    const linii = hvyli.map((h) => (px: number) => {
      const x = vid + (px - LIVO) / naPi;
      return x >= vid && x <= kinets ? Y(znachHvyli(h, x)) : NaN;
    });
    s += chyslaOsi(X(0), Y, Math.ceil(yMin), yMax, linii, priama === undefined ? undefined : Y(priama));
    s += napys(X(0) + 11, 14, 'y', 'var(--ill-ink)', 13, 'middle', false);
  }
  s += napys(W - 8, Y(0) - 9, 'x', 'var(--ill-ink)', 13, 'middle', false);
  return `<svg viewBox="0 0 ${W} ${r1(H)}" width="${W}" height="${r1(H)}" role="img" aria-label="${o.opys}">${s}</svg>`;
}
