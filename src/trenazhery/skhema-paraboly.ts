// Схематичний графік квадратичної функції для квадратної нерівності (9 клас, § 12), як у підручнику: вісь x з нулями
// тричлена (не в масштабі), парабола гілками вгору чи вниз; над віссю вона зелена зі знаком «+», під віссю — червона
// зі знаком «−». З `znak` — ще й розв'язки нерівності синьою смугою на осі: кінці, що входять, зафарбовані, що не
// входять, — порожні. Повертає SVG-рядок: його вставляють компонент KvadratnaNerivnist і тренажери (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { chysloP } from './promizhky.ts';
import { rozviazkyNerivnosti, type ZnakNerivnosti } from './kvadratni.ts';

export interface SkhemaParabolyOpts {
  /** Важить лише знак: a > 0 — гілки вгору. */
  a: number;
  /** 0, 1 або 2 нулі тричлена за зростанням. */
  koreni: number[];
  /** Показати розв'язки нерівності a·… ∨ 0 смугою на осі. */
  znak?: ZnakNerivnosti;
  /** aria-label; без нього — опис гілок і нулів. */
  opys?: string;
}

const r1 = (v: number) => v.toFixed(1);
const W = 300;
/** Відстань від середини до кореня і висота «одиниці» схеми, px. */
const KR = 58;
const SK = 26;
const U = 2.15;
const TLO = 'stroke="var(--ill-paper)" stroke-width="3" paint-order="stroke"';

export function skhemaParaboly({ a, koreni, znak, opys }: SkhemaParabolyOpts) {
  const s = a > 0 ? 1 : -1;
  const n = koreni.length;
  const h = (u: number) => s * (n === 2 ? u * u - 1 : n === 1 ? u * u : u * u + 1);
  // Вісь x (рівень 0) завжди на малюнку, навіть коли парабола її не перетинає.
  const hMax = Math.max(0, h(0), h(U));
  const hMin = Math.min(0, h(0), h(U));
  const [verkh, nyz] = [14, 28];
  const H = verkh + (hMax - hMin) * SK + nyz;
  const Y0 = verkh + hMax * SK;
  const X = (u: number) => W / 2 + u * KR;
  const Y = (v: number) => Y0 - v * SK;
  const uKoreni = n === 2 ? [-1, 1] : n === 1 ? [0] : [];

  let svg = '';
  // Розв'язки — смуга на осі (під параболою, щоб лінія лишалася видимою).
  const kintsi: string[] = [];
  if (znak) {
    const m = rozviazkyNerivnosti(a, uKoreni, znak);
    const px = (v: number | null, livyi: boolean) => (v === null ? (livyi ? 8 : W - 12) : X(v));
    const smuha = (vid: number | null, do_: number | null) =>
      `<line x1="${r1(px(vid, true))}" y1="${r1(Y0)}" x2="${r1(px(do_, false))}" y2="${r1(Y0)}" stroke="var(--ill-1)" stroke-width="7" stroke-opacity="0.45" stroke-linecap="butt"/>`;
    const kinets = (v: number, vkl: boolean) =>
      kintsi.push(`<circle cx="${r1(X(v))}" cy="${r1(Y0)}" r="5" fill="${vkl ? 'var(--ill-1)' : 'var(--ill-paper)'}" stroke="var(--ill-1)" stroke-width="2.2"/>`);
    if (m.vyd === 'promizok' || m.vyd === 'dva') {
      for (const p of m.vyd === 'dva' ? [m.p, m.q] : [m.p]) {
        svg += smuha(p.vid, p.do_);
        if (p.vid !== null) kinets(p.vid, p.vidVkl);
        if (p.do_ !== null) kinets(p.do_, p.doVkl);
      }
    } else if (m.vyd === 'tochka') kinets(m.v, true);
  }
  // Вісь x.
  svg += `<line x1="4" y1="${r1(Y0)}" x2="${W - 6}" y2="${r1(Y0)}" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${W - 4} ${r1(Y0)} l -8 -4 v 8 z" fill="var(--ill-ink)"/>`;
  svg += `<text x="${W - 12}" y="${r1(Y0 - 8)}" font-size="13" font-style="italic" fill="var(--ill-ink)">x</text>`;
  // Парабола: над віссю — зелена, під віссю — червона.
  const kroky = 120;
  let shmatok: string[] = [];
  let znakShmatka = 0;
  const zakryty = () => {
    if (shmatok.length > 1)
      svg += `<polyline points="${shmatok.join(' ')}" fill="none" stroke="${znakShmatka > 0 ? 'var(--ill-3)' : 'var(--ill-4)'}" stroke-width="3" stroke-linecap="round"/>`;
  };
  for (let i = 0; i <= kroky; i++) {
    const u = -U + (2 * U * i) / kroky;
    const v = h(u);
    const z = v > 1e-9 ? 1 : v < -1e-9 ? -1 : znakShmatka;
    if (z !== znakShmatka && shmatok.length) {
      shmatok.push(`${r1(X(u))},${r1(Y(0))}`);
      zakryty();
      shmatok = [`${r1(X(u))},${r1(Y(0))}`];
    }
    znakShmatka = z;
    shmatok.push(`${r1(X(u))},${r1(Y(v))}`);
  }
  zakryty();
  // Знаки «+» і «−» у кожній частині.
  const plius = (u: number, nad: boolean) =>
    `<text x="${r1(X(u))}" y="${r1(nad ? Y0 - 8 : Y0 + 19)}" text-anchor="middle" font-size="17" font-weight="700" fill="${nad ? 'var(--ill-3)' : 'var(--ill-4)'}">${nad ? '+' : '−'}</text>`;
  if (n === 2) {
    for (const u of [-1.7, 1.7]) svg += plius(u, s > 0);
    svg += plius(0, s < 0);
  } else for (const u of [-1.4, 1.4]) svg += plius(u, s > 0);
  svg += kintsi.join('');
  // Нулі: точки на осі й числа там, де під (над) віссю порожньо.
  koreni.forEach((k, i) => {
    const u = uKoreni[i];
    if (!znak) svg += `<circle cx="${r1(X(u))}" cy="${r1(Y0)}" r="4" fill="var(--ill-ink)"/>`;
    const [x, anchor] = n === 1 ? [X(u), 'middle'] : s > 0 ? [X(u) + (u < 0 ? -7 : 7), u < 0 ? 'end' : 'start'] : [X(u) + (u < 0 ? 7 : -7), u < 0 ? 'start' : 'end'];
    const y = n === 1 && s < 0 ? Y0 - 10 : Y0 + 18;
    svg += `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" font-size="13" font-weight="700" fill="var(--ill-ink)" ${TLO}>${chysloP(k)}</text>`;
  });
  const opysT =
    opys ??
    `Схематичний графік квадратичної функції: гілки ${s > 0 ? 'вгору' : 'вниз'}, ${n === 2 ? `вісь x перетинає в точках ${chysloP(koreni[0])} і ${chysloP(koreni[1])}` : n === 1 ? `дотикається до осі x у точці ${chysloP(koreni[0])}` : 'з віссю x спільних точок немає'}`;
  return `<svg viewBox="0 0 ${W} ${r1(H)}" width="${W}" height="${r1(H)}" role="img" aria-label="${opysT}">${svg}</svg>`;
}
