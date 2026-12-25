// Найпростіші тригонометричні рівняння (10 клас, § 16) на колі й на графіку одночасно: рівень a перетинає коло у двох точках (зелена —
// арксинус чи арккосинус, рожева — друга), а графік — у тих самих точках на кожному оберті, n — номер оберту. Для тангенса — промінь
// ліхтаря, що потрапляє на стіну x = 1 на висоті a. Беруть компоненти RivnianniaNaKoli і RivnianniaTanhensa.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { kryva, napys } from './periodychni.ts';
import { ark, NAZVARK, serii, tekstPeriod, tekstSeriia, ZNACH_SC, ZNACH_T, type SC } from './rivnianniaTryh.ts';
import { chysloZ, tekstPi, tekstZ, type Fn, type Tochne } from './tochni.ts';

const RAD = Math.PI / 180;
const W = 344;
const r1 = (v: number) => v.toFixed(1);
const vidrizok = (x1: number, y1: number, x2: number, y2: number, kolir: string, t = 2, dod = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${t}" stroke-linecap="round" ${dod}/>`;
const kruzhok = (x: number, y: number, r: number, kolir: string) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${kolir}"/>`;
const [ZEL, ROZH, CHORN, SIR] = ['var(--ill-3)', 'var(--ill-4)', 'var(--ill-ink)', 'var(--ill-muted)'];
const KOLIR: Record<Fn, string> = { sin: 'var(--ill-2)', cos: 'var(--ill-1)', tg: 'var(--ill-3)', ctg: 'var(--ill-4)' };
/** Дуга кола від кута g1 до g2 (градуси, проти годинникової стрілки, якщо g2 > g1). */
function duha(cx: number, cy: number, r: number, g1: number, g2: number, kolir: string, t: number, dod = '') {
  const p = (g: number) => `${r1(cx + r * Math.cos(g * RAD))} ${r1(cy - r * Math.sin(g * RAD))}`;
  return `<path d="M ${p(g1)} A ${r} ${r} 0 ${Math.abs(g2 - g1) > 180 ? 1 : 0} ${g2 > g1 ? 0 : 1} ${p(g2)}" fill="none" stroke="${kolir}" stroke-width="${t}" ${dod}/>`;
}

/** Рівень a, який обирають повзунком: табличне число або таке, для якого потрібен калькулятор. */
export interface RivenA {
  v: number;
  t: string;
  z?: Tochne;
}
const zTablytsi = (z: Tochne): RivenA => ({ v: chysloZ(z), t: tekstZ(z), z });
const chyslo = (v: number): RivenA => ({ v, t: String(v).replace('.', ',').replace('-', '−') });
const sort = (a: RivenA[]) => a.sort((x, y) => x.v - y.v);
export const RIVNI_SC = sort([...ZNACH_SC.map(zTablytsi), ...[-1.2, -0.3, 0.3, 1.2].map(chyslo)]);
export const RIVNI_TG = sort([...ZNACH_T.map(zTablytsi), ...[-2, 2].map(chyslo)]);

/** Два кути одного оберту (зелений і рожевий) у градусах; для ±1 — один, для |a| > 1 — жодного. */
function dvaKuty(f: SC, a: RivenA): number[] {
  if (Math.abs(a.v) > 1) return [];
  const g = a.z ? ark(f, a.z) : (f === 'sin' ? Math.asin(a.v) : Math.acos(a.v)) / RAD;
  return Math.abs(a.v) === 1 ? [g] : [g, f === 'sin' ? 180 - g : -g];
}
/** Підписи цих кутів: «π/6», «5π/6» або «arcsin 0,3», «π − arcsin 0,3». */
function nazvyKutiv(f: SC, a: RivenA): string[] {
  const k = dvaKuty(f, a);
  if (a.z) return k.map((g) => tekstPi(g));
  const n = `${NAZVARK[f]} ${a.v < 0 ? `(${a.t})` : a.t}`.replace(' (', '(');
  return k.length ? [n, f === 'sin' ? `π − ${n}` : `−${n}`] : [];
}

const [CX, CY, R] = [172, 98, 60];
const [GY, AMP, H] = [266, 34, 334];
/** Рівняння f(x) = a: коло з рівнем a і двома точками, під ним графік на трьох обертах, точки тих самих кольорів. */
export function rivnianniaNaKoli(f: SC, a: RivenA, opys: string): string {
  const kuty = dvaKuty(f, a);
  const nazvy = nazvyKutiv(f, a);
  const kolory = [ZEL, ROZH];
  let s = '';
  // Осі кола названо за функціями: буква x тут — кут.
  s += vidrizok(CX - R - 26, CY, CX + R + 26, CY, 'var(--ill-line)', 1.4) + vidrizok(CX, CY - R - 20, CX, CY + R + 18, 'var(--ill-line)', 1.4);
  s += napys(CX + R + 32, CY + 5, 'cos', KOLIR.cos, 13, 'start') + napys(CX - 8, CY - R - 24, 'sin', KOLIR.sin, 13, 'end');
  // Половина кола, на якій живе арксинус чи арккосинус.
  s += duha(CX, CY, R, f === 'cos' ? 0 : -90, f === 'cos' ? 180 : 90, ZEL, 10, 'opacity="0.28"');
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  const riven = a.v * R;
  if (f === 'sin') s += vidrizok(CX - R - 34, CY - riven, CX + R + 26, CY - riven, CHORN, 2) + napys(CX - R - 40, CY - riven + 5, a.t, CHORN, 14, 'end');
  else s += vidrizok(CX + riven, CY - R - 18, CX + riven, CY + R + 18, CHORN, 2) + napys(CX + riven, CY + R + 33, a.t, CHORN, 14);
  kuty.forEach((g, i) => {
    const [px, py] = [CX + R * Math.cos(g * RAD), CY - R * Math.sin(g * RAD)];
    if (Math.abs(g) > 8) s += duha(CX, CY, i ? 24 : 16, 0, g, kolory[i], 2.2);
    s += vidrizok(CX, CY, px, py, kolory[i], 2.4);
  });
  kuty.forEach((g, i) => {
    const [px, py] = [CX + R * Math.cos(g * RAD), CY - R * Math.sin(g * RAD)];
    s += kruzhok(px, py, 6, kolory[i]);
    // Підпис — збоку від точки й не на лінії рівня: для синуса вище чи нижче, для косинуса ліворуч чи праворуч.
    const pravo = f === 'sin' ? i === 0 : a.v >= 0;
    const vyshche = f === 'sin' ? a.v >= 0 : i === 0;
    const dali = f === 'sin' && !a.z ? 5 : 0; // довгий підпис не має торкатися числа біля лівого краю рівня
    s += napys(px + (pravo ? 10 : -10), py + (vyshche ? -8 - dali : 18 + dali), nazvy[i], kolory[i], 14, pravo ? 'start' : 'end');
  });
  s += kruzhok(CX, CY, 3, CHORN);

  // Графік: три вікна по 2π, у кожному — ті самі дві точки.
  const vid = f === 'cos' ? -3 : -2.5;
  const [LIVO, naPi] = [12, (W - 24) / 6];
  const X = (x: number) => LIVO + (x - vid) * naPi;
  const Y = (y: number) => GY - y * AMP;
  const [verkh, niz] = [Y(1.25), Y(-1.25)];
  s += `<rect x="${r1(X(vid + 2))}" y="${r1(verkh)}" width="${r1(2 * naPi)}" height="${r1(niz - verkh)}" fill="${ZEL}" opacity="0.13"/>`;
  for (let i = 0; i <= 3; i++) s += vidrizok(X(vid + 2 * i), verkh - 12, X(vid + 2 * i), niz, 'var(--ill-line)', 1.2, 'stroke-dasharray="3 4"');
  for (let n = -1; n <= 1; n++) s += napys(X(vid + 3 + 2 * n), verkh - 4, `n = ${String(n).replace('-', '−')}`, n ? SIR : ZEL, 12.5, 'middle', !n);
  s += vidrizok(4, Y(0), W - 8, Y(0), CHORN, 1.5) + `<path d="M ${W - 2} ${Y(0)} l -8 -4 v 8 z" fill="${CHORN}"/>`;
  const fn = (x: number) => (f === 'sin' ? Math.sin(x * Math.PI) : Math.cos(x * Math.PI));
  s += kryva(fn, vid, vid + 6, X, Y, `stroke="${KOLIR[f]}" stroke-width="2.6"`);
  s += vidrizok(X(vid), Y(a.v), X(vid + 6), Y(a.v), CHORN, 2);
  for (let n = -1; n <= 1; n++)
    kuty.forEach((g, i) => {
      const x = g / 180 + 2 * n;
      if (Math.abs(a.v) > 0.05) s += vidrizok(X(x), Y(a.v), X(x), Y(0), kolory[i], 1.6, 'stroke-dasharray="3 4"');
      s += kruzhok(X(x), Y(a.v), 4.8, kolory[i]);
    });
  for (let k = Math.ceil(vid + 0.6); k <= vid + 5.6; k++) {
    s += vidrizok(X(k), Y(0) - 3, X(k), Y(0) + 3, CHORN, 1.4) + napys(X(k), niz + 15, tekstPi(180 * k), SIR, 12, 'middle', false);
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${opys}">${s}</svg>`;
}

const nabl = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−');
const vysh = (g: number) => (g < 0 ? '(−1)^{k+1}' : '(−1)^k');
/** Рядки під малюнком: рівняння, зелена серія, рожева серія і запис одним рядком (степінь у ньому — «^k» чи «^{k+1}», див. zStepenem). */
export function opysRivniannia(f: SC, a: RivenA): { rivn: string; zel: string; rozh: string; razom: string } {
  const rivn = `${f} x = ${a.t}`;
  const kuty = dvaKuty(f, a);
  const nazva = f === 'sin' ? 'синус' : 'косинус';
  if (!kuty.length) return { rivn, zel: '', rozh: '', razom: `Розв'язків немає: ${nazva} не буває ${a.v > 0 ? 'більший за 1' : 'менший за −1'}` };
  if (kuty.length === 1) return { rivn, zel: `x = ${tekstSeriia(kuty[0], 360)}`, rozh: '', razom: 'Точка на колі одна, тож і рядок один' };
  if (!a.z) {
    const [n, m] = nazvyKutiv(f, a);
    const [u, v] = kuty.map((g) => nabl(g * RAD));
    return { rivn, zel: `x = ${n} + 2πn ≈ ${u} + 2πn`, rozh: `x = ${m} + 2πn ≈ ${v} + 2πn`, razom: f === 'cos' ? `Одним рядком: x = ±${n} + 2πn` : `Одним рядком: x = (−1)^k ${n} + πk` };
  }
  const [zel, rozh] = kuty.map((g) => `x = ${tekstSeriia(g, 360)}`);
  if (!a.z.z) return { rivn, zel, rozh, razom: `Точки через пів оберту, одним рядком: x = ${tekstSeriia(kuty[0], 180)}` };
  const g = kuty[0];
  return { rivn, zel, rozh, razom: f === 'cos' ? `Одним рядком: x = ±${tekstPi(g)} + 2πn` : `Одним рядком: x = ${vysh(g)} · ${tekstPi(Math.abs(g))} + πk` };
}
/** Степінь для HTML: «(−1)^{k+1}» → «(−1)<sup>k+1</sup>». */
export const zStepenem = (t: string) => t.replace(/\^(?:\{([^}]+)\}|(\w))/g, (_, a, b) => `<sup>${a ?? b}</sup>`);

// ——— Тангенс: промінь на стіну ———

const [TX, TY, TR] = [134, 104, 42];
const [TGY, TO, TMAKS, TH] = [282, 24, 2.3, 366];
/** Рівняння tg x = a: промінь через точку стіни x = 1 на висоті a перетинає коло двічі — через пів оберту; під ним п'ять гілок графіка. */
export function rivnianniaTanhensa(a: RivenA, opys: string): string {
  const g = a.z ? ark('tg', a.z) : Math.atan(a.v) / RAD;
  const nazva = a.z ? tekstPi(g) : `arctg${a.v < 0 ? `(${a.t})` : ` ${a.t}`}`;
  const stina = TX + TR;
  let s = vidrizok(TX - TR - 24, TY, stina, TY, 'var(--ill-line)', 1.4) + vidrizok(TX, TY - TR - 22, TX, TY + TR + 22, 'var(--ill-line)', 1.4);
  s += duha(TX, TY, TR, -90, 90, ROZH, 10, 'opacity="0.22"') + `<circle cx="${TX}" cy="${TY}" r="${TR}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  s += `<rect x="${stina}" y="${TY - 96}" width="7" height="192" fill="${SIR}" opacity="0.28"/>` + vidrizok(stina, TY - 96, stina, TY + 96, CHORN, 1.8);
  s += napys(stina + 14, a.v > 1 ? TY + 95 : TY - 86, 'стіна x = 1', SIR, 12.5, 'start', false);
  const [c, si] = [Math.cos(g * RAD), Math.sin(g * RAD)];
  const yT = TY - a.v * TR;
  // Промінь світить в обидва боки.
  s += vidrizok(TX - 1.55 * TR * c, TY + 1.55 * TR * si, stina, yT, CHORN, 1.8);
  if (Math.abs(a.v) > 0.05) s += vidrizok(stina, TY, stina, yT, KOLIR.tg, 5);
  s += kruzhok(stina, yT, 5.5, CHORN) + napys(stina + 14, yT + 5, `a = ${a.t}`, CHORN, 14, 'start');
  if (Math.abs(g) > 8) s += duha(TX, TY, 18, 0, g, ROZH, 2.2);
  const [p, q] = [[TX + TR * c, TY - TR * si], [TX - TR * c, TY + TR * si]];
  s += kruzhok(p[0], p[1], 5.5, ROZH) + kruzhok(q[0], q[1], 5.5, ROZH) + kruzhok(TX, TY, 3, CHORN);
  // Кут першої точки між колом і стіною не вміщається, тож він — у кутку малюнка.
  s += napys(TX - 1.55 * TR * c - 8, TY + 1.55 * TR * si + (si > 0.05 ? 12 : si < -0.05 ? -4 : -8), `${g ? `${nazva} + π` : 'π'}`, ROZH, 14, 'end');
  s += napys(12, 18, `кут ${nazva}`, ROZH, 14, 'start');

  const vid = -2.5;
  const naPi = (W - 24) / 5;
  const X = (x: number) => 12 + (x - vid) * naPi;
  const Y = (y: number) => TGY - y * TO;
  const [verkh, niz] = [Y(TMAKS), Y(-TMAKS)];
  s += `<rect x="${r1(X(-0.5))}" y="${r1(verkh)}" width="${r1(naPi)}" height="${r1(niz - verkh)}" fill="${ROZH}" opacity="0.11"/>`;
  for (let i = 0; i <= 5; i++) s += vidrizok(X(vid + i), verkh - 12, X(vid + i), niz, SIR, 1.3, 'stroke-dasharray="3 4"');
  for (let n = -2; n <= 2; n++) s += napys(X(n), verkh - 4, `k = ${String(n).replace('-', '−')}`, n ? SIR : ROZH, 12.5, 'middle', !n);
  s += vidrizok(4, Y(0), W - 8, Y(0), CHORN, 1.5) + `<path d="M ${W - 2} ${Y(0)} l -8 -4 v 8 z" fill="${CHORN}"/>`;
  const mezha = Math.atan(TMAKS) / Math.PI;
  for (let n = -2; n <= 2; n++) s += kryva((x) => Math.tan(x * Math.PI), n - mezha, n + mezha, X, Y, `stroke="${KOLIR.tg}" stroke-width="2.6"`);
  s += vidrizok(X(vid), Y(a.v), X(vid + 5), Y(a.v), CHORN, 2);
  for (let n = -2; n <= 2; n++) {
    const x = g / 180 + n;
    if (Math.abs(a.v) > 0.05) s += vidrizok(X(x), Y(a.v), X(x), Y(0), ROZH, 1.6, 'stroke-dasharray="3 4"');
    s += kruzhok(X(x), Y(a.v), 4.8, ROZH);
  }
  for (let k = -2; k <= 2; k++) s += napys(X(k), niz + 16, tekstPi(180 * k), SIR, 12, 'middle', false);
  return `<svg viewBox="0 0 ${W} ${TH}" width="${W}" height="${TH}" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Рядки під стіною: рівняння, розв'язок і чому період π. */
export function opysTanhensa(a: RivenA): { rivn: string; rozv: string; chomu: string } {
  const g = a.z ? serii('tg', a.z).kuty[0] : Math.atan(a.v) / RAD;
  const nazva = `arctg${a.v < 0 ? `(${a.t})` : ` ${a.t}`}`;
  return {
    rivn: `tg x = ${a.t}`,
    rozv: a.z ? `x = ${tekstSeriia(g, 180)}` : `x = ${nazva} + πk ≈ ${nabl(g * RAD)} + πk`,
    chomu: 'Промінь перетинає коло двічі, через пів оберту',
  };
}

// ——— Кут mx: одна хвиля, дві шкали ———

const DVA_PI = 6; // хвилю малюємо від −π до 5π
/** Корені cos mx = 1/2 на двох шкалах: угорі кут mx, унизу x. Точки ті самі, а числа внизу в m разів менші — і корінь, і крок. */
export function dviShkaly(m: number, opys: string): string {
  const [L, naPi] = [12, (W - 24) / DVA_PI];
  const X = (t: number) => L + (t + 1) * naPi;
  const [y0, amp] = [48, 28];
  const Y = (y: number) => y0 - y * amp;
  const tochky = [-1 / 3, 1 / 3, 5 / 3, 7 / 3, 11 / 3, 13 / 3].map((t, i) => ({ t, kolir: i % 2 ? ZEL : ROZH, zelena: i % 2 === 1 }));
  const [V1, V2] = [118, 200];
  let s = vidrizok(L - 6, Y(0), W - 6, Y(0), 'var(--ill-line)', 1.2);
  for (const p of tochky) s += vidrizok(X(p.t), Y(0.5), X(p.t), V2, p.kolir, 1.4, 'stroke-dasharray="3 4"');
  s += kryva((t) => Math.cos(t * Math.PI), -1, 5, X, Y, `stroke="${KOLIR.cos}" stroke-width="2.6"`) + vidrizok(L - 6, Y(0.5), W - 6, Y(0.5), CHORN, 1.8);
  for (const p of tochky) s += kruzhok(X(p.t), Y(0.5), 4.8, p.kolir);
  for (const [y, d, nazva] of [[V1, 1, m === 1 ? 'x' : `${m}x`], [V2, m, 'x']] as const) {
    s += vidrizok(4, y, W - 8, y, CHORN, 1.6) + `<path d="M ${W - 2} ${y} l -8 -4 v 8 z" fill="${CHORN}"/>`;
    for (let i = 0; i <= 4; i++) s += vidrizok(X(i), y - 4, X(i), y + 4, CHORN, 1.4) + napys(X(i), y + 18, tekstPi((180 * i) / d), SIR, 12, 'middle', false);
    for (const p of tochky) s += kruzhok(X(p.t), y, 4.2, p.kolir) + napys(X(p.t) + (p.zelena ? 5 : -5), y - (p.zelena ? 8 : 21), tekstPi(Math.round((180 * p.t * 1e6) / d) / 1e6), p.kolir, 12.5, p.zelena ? 'start' : 'end');
    // Крок між двома зеленими точками.
    const [a, b] = [X(1 / 3), X(7 / 3)];
    s += vidrizok(a + 6, y + 34, b - 6, y + 34, ZEL, 2) + `<path d="M ${r1(a)} ${y + 34} l 9 -4.5 v 9 z M ${r1(b)} ${y + 34} l -9 -4.5 v 9 z" fill="${ZEL}"/>`;
    s += napys(b + 8, y + 39, `крок ${tekstPi(360 / d)}`, ZEL, 13, 'start') + napys(8, y + 39, nazva, CHORN, 15, 'start');
  }
  return `<svg viewBox="0 0 ${W} 250" width="${W}" height="250" role="img" aria-label="${opys}">${s}</svg>`;
}
/** Рядки під шкалами: рівняння, що читаємо вгорі, що внизу, скільки коренів за оберт x. */
export function opysShkal(m: number): { rivn: string; verkh: string; nyz: string; skilky: string } {
  const mx = m === 1 ? 'x' : `${m}x`;
  return {
    rivn: `cos ${mx} = 1/2`,
    verkh: `Верхня шкала: ${mx} = ±π/3 + 2πn`,
    nyz: `Нижня шкала: x = ±${tekstPi(60 / m)} + ${tekstPeriod(360 / m, 'n')}`,
    skilky: `Коренів від 0 до 2π: ${2 * m}`,
  };
}
