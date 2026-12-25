// Графіки тангенса й котангенса (10 клас, § 12): ліхтар у центрі одиничного кола світить на стіну x = 1 (вісь тангенсів), а поруч у тому
// самому масштабі виростає графік — висота плями над розпрямленою дугою; графіки y = A·tg(kx + bπ) + c і y = A·ctg(kx + bπ) + c окремими
// гілками, з асимптотами пунктиром, точками, прямою y = a і виділеним проміжком. Беруть компоненти KoloITanhens, HrafikTanhensa і тренажери.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { znachennia } from './odynychne.ts';
import { kryva, napys } from './periodychni.ts';
import { chyslaOsi } from './synusoida.ts';
import { tekstPi } from './tochni.ts';

export type TC = 'tg' | 'ctg';
const RAD = Math.PI / 180;
const W = 344;
const r1 = (v: number) => v.toFixed(1);
const vidrizok = (x1: number, y1: number, x2: number, y2: number, kolir: string, t = 2, dod = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${t}" stroke-linecap="round" ${dod}/>`;
const kruzhok = (x: number, y: number, r: number, kolir: string) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${kolir}"/>`;

// ——— Ліхтар, стіна і графік ———

const R = 34;
const [CX, CY, HK] = [40, 158, 318];
const STINA = CX + R;
const X0 = 166;
const [VERKH, NYZ] = [CY - 134, CY + 134];
/** Промінь повернуто на `kut` (−90…270°): висота плями на стіні x = 1 дорівнює висоті графіка y = tg x. */
export function koloITanhens(kut: number, opys: string): string {
  const X = (g: number) => X0 + g * RAD * R;
  const [cos, sin] = [Math.cos(kut * RAD), Math.sin(kut * RAD)];
  const [bx, by] = [CX + R * cos, CY - R * sin];
  const paralelno = Math.abs(cos) < 1e-9;
  const yT = CY - (R * sin) / cos;
  let s = '';
  for (const y of [-3, -2, -1, 1, 2, 3]) s += `<line x1="${r1(X(-90))}" y1="${CY - R * y}" x2="${r1(X(270))}" y2="${CY - R * y}" stroke="var(--ill-line)" stroke-width="1" opacity="0.4"/>`;
  for (const g of [180]) s += `<line x1="${r1(X(g))}" y1="${VERKH}" x2="${r1(X(g))}" y2="${NYZ}" stroke="var(--ill-line)" stroke-width="1" opacity="0.4"/>`;
  // Асимптоти: та, до якої щойно дійшли, — яскрава.
  for (const g of [-90, 90, 270]) s += vidrizok(X(g), VERKH, X(g), NYZ, kut === g ? 'var(--ill-4)' : 'var(--ill-muted)', kut === g ? 2.6 : 1.5, 'stroke-dasharray="5 5"');
  // Осі: горизонтальна спільна, вертикальна — у графіка.
  s += vidrizok(3, CY, W - 8, CY, 'var(--ill-ink)', 1.4) + `<path d="M ${W - 2} ${CY} l -8 -4 v 8 z" fill="var(--ill-ink)"/>`;
  s += vidrizok(X0, NYZ, X0, VERKH - 4, 'var(--ill-ink)', 1.4) + `<path d="M ${X0} ${VERKH - 11} l -4 8 h 8 z" fill="var(--ill-ink)"/>`;
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--ill-line)" stroke-width="1.8"/>`;
  // Стіна.
  s += `<rect x="${STINA}" y="${VERKH}" width="7" height="${NYZ - VERKH}" fill="var(--ill-muted)" opacity="0.28"/>` + vidrizok(STINA, VERKH, STINA, NYZ, 'var(--ill-ink)', 1.8);
  s += napys(STINA + 4, VERKH - 9, 'стіна x = 1', 'var(--ill-muted)', 12.5, 'middle', false);
  // Дуга, яку пройшов промінь, і такий самий завдовжки відрізок осі.
  if (kut) {
    s += `<path d="M ${CX + R} ${CY} A ${R} ${R} 0 ${Math.abs(kut) > 180 ? 1 : 0} ${kut > 0 ? 0 : 1} ${r1(bx)} ${r1(by)}" fill="none" stroke="var(--ill-4)" stroke-width="4"/>`;
    s += vidrizok(X0, CY, X(kut), CY, 'var(--ill-4)', 4);
  }
  // Пройдена частина графіка: гілка до поточного кута, а після асимптоти — ще й наступна.
  const mezha = Math.atan(133 / R) / RAD;
  const hilka = (vid: number, do_: number) => (do_ > vid ? kryva((g) => Math.tan(g * RAD), vid, do_, X, (y) => CY - R * y, 'stroke="var(--ill-3)" stroke-width="2.8"') : '');
  s += hilka(-mezha, Math.min(kut, mezha)) + hilka(180 - mezha, Math.min(kut, 180 + mezha));
  // Промінь світить в обидва боки: до стіни доходить той кінець, що праворуч.
  if (paralelno) s += vidrizok(CX, VERKH, CX, NYZ, 'var(--ill-ink)', 1.8, 'stroke-dasharray="7 5"');
  else {
    s += vidrizok(CX, CY, STINA, yT, 'var(--ill-ink)', 1.8, cos < 0 ? 'stroke-dasharray="7 5"' : '');
    s += vidrizok(CX, CY, cos < 0 ? bx : CX - R * cos, cos < 0 ? by : CY + R * sin, 'var(--ill-ink)', 1.8, cos < 0 ? '' : 'stroke-dasharray="7 5"');
    s += vidrizok(STINA, yT, X(kut), yT, 'var(--ill-muted)', 1.2, 'stroke-dasharray="4 4"');
    s += vidrizok(STINA, CY, STINA, yT, 'var(--ill-3)', 4.5) + vidrizok(X(kut), CY, X(kut), yT, 'var(--ill-3)', 4);
  }
  s += kruzhok(CX, CY, 4, 'var(--ill-ink)') + kruzhok(bx, by, 4.5, 'var(--ill-4)');
  if (!paralelno) s += kruzhok(STINA, yT, 5, 'var(--ill-3)') + kruzhok(X(kut), yT, 5, 'var(--ill-3)');
  const linii = [(px: number) => (px < X(kut) && px < X(90) ? CY - R * Math.tan((px - X0) / R) : NaN), (px: number) => (px > X0 && px < X(kut) ? CY : NaN)];
  s += chyslaOsi(X0, (y) => CY - R * y, -3, 3, linii);
  for (let g = -90; g <= 270; g += 90) s += napys(X(g), NYZ + 17, tekstPi(g), 'var(--ill-muted)', 12, 'middle', false);
  s += napys(X0 + 11, VERKH - 5, 'y', 'var(--ill-ink)', 13, 'middle', false) + napys(W - 7, CY - 9, 'x', 'var(--ill-ink)', 13, 'middle', false);
  return `<svg viewBox="0 0 ${W} ${HK}" width="${W}" height="${HK}" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Рядки під ліхтарем: «Дуга x = π/4 (45°)», «Висота плями: tg x = 1». */
export const opysPliamy = (kut: number) => ({
  duha: `Дуга x = ${tekstPi(kut)} (${String(kut).replace('-', '−')}°)`,
  znach: Math.abs(kut) % 180 === 90 ? 'Промінь паралельний стіні: tg x не існує' : `Висота плями: tg x ${znachennia('tg', kut)}`,
});

// ——— Гілки з асимптотами ———

/** y = A·f(kx + bπ) + c. */
export interface Tanhensoida {
  f: TC;
  A?: number;
  k?: number;
  /** Доданок у дужках у частках π: −0.25 — це «− π/4». */
  b?: number;
  c?: number;
  kolir?: 1 | 2 | 3 | 4;
  punktyr?: boolean;
}
export function znachTanhensoidy({ f, A = 1, k = 1, b = 0, c = 0 }: Tanhensoida, x: number) {
  const u = (k * x + b) * Math.PI;
  return A * (f === 'tg' ? Math.tan(u) : Math.cos(u) / Math.sin(u)) + c;
}
/** Асимптоти від `vid` до `do_` (частки π), кінці теж рахуємо. */
export function asymptoty({ f, k = 1, b = 0 }: Pick<Tanhensoida, 'f' | 'k' | 'b'>, vid: number, do_: number): number[] {
  const z = f === 'tg' ? 0.5 : 0; // функції немає, коли kx + b = z + n
  const res: number[] = [];
  for (let n = Math.ceil(k * vid + b - z - 1e-9); n <= k * do_ + b - z + 1e-9; n++) res.push((n + z - b) / k);
  return res;
}

export interface HrafikTanhensaOpts {
  hilky: Tanhensoida[];
  /** Межі осі x у частках π. */
  vid?: number;
  do?: number;
  /** До якої висоти малюємо гілки. */
  maks?: number;
  /** Точки: x — у частках π. `naOsi` — пунктир від точки до осі x і підпис абсциси з іншого боку осі. */
  tochky?: { x: number; y: number; pidpys?: string; naOsi?: string; kolir?: 1 | 2 | 3 | 4 }[];
  /** Горизонтальна пряма y = a. */
  priama?: number;
  /** Проміжок осі x, який треба виділити (частки π). */
  smuha?: [number, number];
  /** Тонкі лінії ще й через π/4: щоб прочитати зсунуті асимптоти. */
  chvertky?: boolean;
  /** aria-label: не має видавати відповідь. */
  opys: string;
}
export function hrafikTanhensa(o: HrafikTanhensaOpts): string {
  const { hilky, vid = -2, do: kinets = 2, maks = 4, tochky = [], priama, smuha } = o;
  const LIVO = vid === 0 ? 26 : 19;
  const naPi = (W - LIVO - 18) / (kinets - vid);
  const X = (x: number) => LIVO + (x - vid) * naPi;
  // Одиниці на осях однакові, але не більші за 34 px і не менші за 22 px.
  const od = Math.max(22, Math.min(34, naPi / Math.PI));
  const Y = (y: number) => 22 + (maks - y) * od;
  const niz = Y(-maks);
  const H = niz + 24;
  const linX = (x: number, op: number) => `<line x1="${r1(X(x))}" y1="${r1(Y(maks))}" x2="${r1(X(x))}" y2="${r1(niz)}" stroke="var(--ill-line)" stroke-width="1" opacity="${op}"/>`;
  let s = '';
  if (smuha) s += `<rect x="${r1(X(smuha[0]))}" y="${r1(Y(maks))}" width="${r1(X(smuha[1]) - X(smuha[0]))}" height="${r1(niz - Y(maks))}" fill="var(--ill-2)" opacity="0.14"/>`;
  if (o.chvertky) for (let i = Math.ceil(vid * 4); i <= Math.floor(kinets * 4); i++) if (i % 2) s += linX(i / 4, 0.28);
  for (let i = Math.ceil(vid * 2); i <= Math.floor(kinets * 2); i++) if (i) s += linX(i / 2, 0.45);
  for (let y = 1 - maks; y < maks; y++) if (y) s += `<line x1="${LIVO - 6}" y1="${r1(Y(y))}" x2="${W - 14}" y2="${r1(Y(y))}" stroke="var(--ill-line)" stroke-width="1" opacity="0.45"/>`;
  s += vidrizok(4, Y(0), W - 8, Y(0), 'var(--ill-ink)', 1.6) + `<path d="M ${W - 2} ${r1(Y(0))} l -9 -4.5 v 9 z" fill="var(--ill-ink)"/>`;
  if (vid <= 0 && kinets >= 0) s += vidrizok(X(0), niz, X(0), 10, 'var(--ill-ink)', 1.6) + `<path d="M ${r1(X(0))} 3 l -4.5 9 h 9 z" fill="var(--ill-ink)"/>`;
  // Асимптоти — для графіків, накреслених суцільною лінією; вісь y, коли вона теж асимптота, вже є.
  const mezhi = [...new Set(hilky.filter((h) => !h.punktyr).flatMap((h) => asymptoty(h, vid, kinets)).map((x) => Math.round(x * 1e6) / 1e6))].filter((x) => x || vid > 0);
  for (const x of mezhi) s += vidrizok(X(x), Y(maks), X(x), niz, 'var(--ill-ink)', 1.7, 'stroke-dasharray="2 5"');
  if (priama !== undefined) s += vidrizok(LIVO - 6, Y(priama), W - 14, Y(priama), 'var(--ill-4)', 2.2);
  for (const h of hilky) {
    const styl = `stroke="var(--ill-${h.kolir ?? 3})" stroke-width="${h.punktyr ? 2 : 3}"${h.punktyr ? ' stroke-dasharray="6 5"' : ''}`;
    for (const [a, b] of hilkyVikna(h, vid, kinets, maks)) s += kryva((x) => znachTanhensoidy(h, x), a, b, X, Y, styl);
  }
  for (const t of tochky) {
    const kolir = `var(--ill-${t.kolir ?? 4})`;
    if (t.naOsi) s += vidrizok(X(t.x), Y(t.y), X(t.x), Y(0), kolir, 1.6, 'stroke-dasharray="3 4"') + napys(X(t.x), Y(0) + (t.y < 0 ? -8 : 17), t.naOsi, kolir, 13);
    s += kruzhok(X(t.x), Y(t.y), 4.8, kolir);
    if (t.pidpys) s += napys(X(t.x) - 8, Y(t.y) - 7, t.pidpys, kolir, 13, 'end');
  }
  for (let i = Math.ceil(vid * 2); i <= Math.floor(kinets * 2); i++) s += napys(X(i / 2), niz + 16, tekstPi(90 * i), 'var(--ill-muted)', 11.5, 'middle', false);
  if (vid <= 0 && kinets >= 0) {
    const linii = hilky.map((h) => (px: number) => {
      const x = vid + (px - LIVO) / naPi;
      const y = x >= vid && x <= kinets ? znachTanhensoidy(h, x) : NaN;
      return Math.abs(y) <= maks ? Y(y) : NaN;
    });
    s += chyslaOsi(X(0), Y, 1 - maks, maks - 1, linii, priama === undefined ? undefined : Y(priama), mezhi.map(X));
    s += napys(X(0) + 11, 14, 'y', 'var(--ill-ink)', 13, 'middle', false);
  }
  s += napys(W - 8, Y(0) - 9, 'x', 'var(--ill-ink)', 13, 'middle', false);
  return `<svg viewBox="0 0 ${W} ${r1(H)}" width="${W}" height="${r1(H)}" role="img" aria-label="${o.opys}">${s}</svg>`;
}
/** Проміжки осі x (частки π), де гілки не вищі за `maks` і не нижчі за −`maks`. */
function hilkyVikna(h: Tanhensoida, vid: number, do_: number, maks: number): [number, number][] {
  const { f, A = 1, k = 1, b = 0, c = 0 } = h;
  const krok = 1 / k;
  const res: [number, number][] = [];
  for (const a of asymptoty(h, vid - krok, do_)) {
    // Гілка від асимптоти a до a + 1/k: рахуємо, де вона проходить висоти ±maks.
    const kintsi = [-maks, maks].map((y) => {
      const t = Math.atan((y - c) / A) / Math.PI; // від −1/2 до 1/2
      return a + (f === 'tg' ? 0.5 + t : 0.5 - t) * krok;
    });
    const [x1, x2] = [Math.max(vid, Math.min(...kintsi)), Math.min(do_, Math.max(...kintsi))];
    if (x2 - x1 > 1e-6) res.push([x1, x2]);
  }
  return res;
}
