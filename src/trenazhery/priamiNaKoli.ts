// Складніші тригонометричні рівняння (10 клас) як прямі на колі радіуса 1: sin x = a — горизонтальна пряма, cos x = a — вертикальна,
// tg x = a — пряма через центр. Корені — точки, у яких прямі перетинають коло; пряма, що до кола не дістає, коренів не дає. Другий
// малюнок — книжка на дошці, край якої піднімають: вона рушає, коли sin x = 0,4·cos x. Беруть компоненти PriamiNaKoli і KnyzhkaNaDoshtsi.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { napys } from './periodychni.ts';
import { tekstPi } from './tochni.ts';

const RAD = Math.PI / 180;
const r1 = (v: number) => v.toFixed(1);
const vidrizok = (x1: number, y1: number, x2: number, y2: number, kolir: string, t = 2, dod = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${t}" stroke-linecap="round" ${dod}/>`;
const [CHORN, SIR] = ['var(--ill-ink)', 'var(--ill-muted)'];
/** Кольори функцій — як у всіх темах тригонометрії. */
const KOLIR = { sin: 'var(--ill-2)', cos: 'var(--ill-1)', tg: 'var(--ill-3)' } as const;

export interface PriamaKola {
  f: 'sin' | 'cos' | 'tg';
  a: number;
  /** Підпис біля прямої: «sin x = 1/2». */
  nazva: string;
  /** Підписи точок (кут), якщо він не табличний: ['arctg 2', 'arctg 2 + π']. */
  kuty?: [string, string];
}

/** Кути спільних точок прямої з колом (градуси, від 0 до 360): дві, одна (дотикається) або жодної. */
export function tochkyPriamoi({ f, a }: PriamaKola): number[] {
  const na = (g: number) => (((g % 360) + 360) % 360 || 0);
  if (f === 'tg') return [na(Math.atan(a) / RAD), na(Math.atan(a) / RAD + 180)];
  if (Math.abs(a) > 1 + 1e-9) return [];
  const g = (f === 'sin' ? Math.asin(a) : Math.acos(a)) / RAD;
  return Math.abs(Math.abs(a) - 1) < 1e-9 ? [na(g)] : [na(g), na(f === 'sin' ? 180 - g : -g)];
}

const [W, R] = [344, 66];
/** Половина довжини прямої, у радіусах. */
const DOV = 1.42;
/** Коло, прямі та їхні спільні точки. `zahubleni` — номери прямих, корені яких загубили: пряма бліда, точки порожні. */
export function priamiNaKoli(priami: PriamaKola[], opys: string, zahubleni: number[] = []): string {
  const rivni = priami.filter((p) => p.f === 'sin').map((p) => p.a);
  const [verkh, niz] = [Math.max(DOV + 0.1, ...rivni.map((a) => a + 0.3)), Math.min(-DOV - 0.1, ...rivni.map((a) => a - 0.3))];
  const [CX, CY, H] = [146, 14 + verkh * R, 28 + (verkh - niz) * R + (priami.some((p) => p.f === 'cos') ? 14 : 0)];
  const X = (x: number) => CX + x * R;
  const Y = (y: number) => CY - y * R;
  let s = vidrizok(X(-DOV), CY, X(DOV), CY, 'var(--ill-line)', 1.4) + vidrizok(CX, Y(Math.min(verkh, DOV)), CX, Y(-DOV), 'var(--ill-line)', 1.4);
  s += `<circle cx="${CX}" cy="${r1(CY)}" r="${R}" fill="var(--ill-1)" fill-opacity="0.05" stroke="${SIR}" stroke-width="2"/>`;
  const zaini = new Set<number>();
  const vsiKuty = priami.map(tochkyPriamoi);
  let pidpysy = '';
  priami.forEach((p, i) => {
    const hublena = zahubleni.includes(i);
    const kolir = hublena ? SIR : KOLIR[p.f];
    const dod = hublena ? 'stroke-dasharray="4 6" opacity="0.7"' : '';
    if (p.f === 'sin') {
      s += vidrizok(X(-DOV), Y(p.a), X(DOV), Y(p.a), kolir, 2.6, dod);
      pidpysy += napys(X(DOV) + 8, Y(p.a) + 5, p.nazva, kolir, 14, 'start');
    } else if (p.f === 'cos') {
      s += vidrizok(X(p.a), Y(DOV), X(p.a), Y(-DOV), kolir, 2.6, dod);
      pidpysy += napys(X(p.a), Y(-DOV) + 18, p.nazva, kolir, 14);
    } else {
      const g = Math.atan(p.a);
      const [c, si] = [Math.cos(g) * DOV, Math.sin(g) * DOV];
      s += vidrizok(X(-c), Y(-si), X(c), Y(si), kolir, 2.6, dod);
      pidpysy += napys(X(c) + 8, Y(si) + (si > 0.9 ? 6 : 5), p.nazva, kolir, 14, 'start');
    }
    tochkyPriamoi(p).forEach((g, j) => {
      const kliuch = Math.round(g * 100);
      if (zaini.has(kliuch)) return;
      zaini.add(kliuch);
      const [c, si] = [Math.cos(g * RAD), Math.sin(g * RAD)];
      s += hublena
        ? `<circle cx="${r1(X(c))}" cy="${r1(Y(si))}" r="6.5" fill="var(--ill-paper)" stroke="var(--ill-4)" stroke-width="2.4" stroke-dasharray="3 3"/>`
        : `<circle cx="${r1(X(c))}" cy="${r1(Y(si))}" r="6" fill="${kolir}"/>`;
      // Кут — зовні кола, трохи вбік від прямої, щоб не лежати на ній.
      const t = p.kuty?.[j] ?? tekstPi(Math.round(g));
      let [x, y, yakir] = [0, 0, 'start'];
      if (p.f === 'tg') {
        // З того боку прямої, де до сусідньої точки далі.
        const inshi = vsiKuty.flatMap((k, n) => (n === i ? [] : k));
        const do_ = (napriam: number) => Math.min(...inshi.map((h) => ((((h - g) * napriam) % 360) + 360) % 360), 360);
        const h = (g + (do_(1) >= do_(-1) ? 17 : -17)) * RAD;
        [x, y, yakir] = [X(1.2 * Math.cos(h)), Y(1.2 * Math.sin(h)), si > 0.35 ? (do_(1) >= do_(-1) ? 'end' : 'start') : do_(1) >= do_(-1) ? 'start' : 'end'];
      } else {
        const zsuv = p.f === 'cos' ? [c >= -0.05 ? 0.2 : -0.2, 0.2 * Math.sign(si)] : [0.12 * Math.sign(c), si >= 0 ? 0.2 : -0.24];
        [x, y, yakir] = [X(c * 1.06 + zsuv[0]), Y(si * 1.06 + zsuv[1]), (p.f === 'cos' ? c >= -0.05 : c >= 0) ? 'start' : 'end'];
      }
      pidpysy += napys(x, y + 5, t, hublena ? 'var(--ill-4)' : kolir, 14, yakir);
    });
  });
  s += `<circle cx="${CX}" cy="${r1(CY)}" r="3" fill="${CHORN}"/>`;
  return `<svg viewBox="0 0 ${W} ${r1(H)}" width="${W}" height="${r1(H)}" role="img" aria-label="${opys}">${s}${pidpysy}</svg>`;
}

/** Коло з точками (градуси) і підписами кутів: корені рівняння, без прямих. */
export function tochkyNaKoli(kuty: number[], opys: string): string {
  const [w, h, cx, cy, r] = [260, 214, 130, 107, 72];
  let s = vidrizok(cx - r - 14, cy, cx + r + 14, cy, 'var(--ill-line)', 1.4) + vidrizok(cx, cy - r - 14, cx, cy + r + 14, 'var(--ill-line)', 1.4);
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--ill-1)" fill-opacity="0.05" stroke="${SIR}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3" fill="${CHORN}"/>`;
  for (const g of kuty) {
    const [c, si] = [Math.cos(g * RAD), Math.sin(g * RAD)];
    s += `<circle cx="${r1(cx + r * c)}" cy="${r1(cy - r * si)}" r="6" fill="var(--ill-4)"/>`;
    // На осі підпис зсунуто вбік, щоб вісь його не перекреслювала.
    const naOsi = Math.abs(c) < 0.05;
    s += napys(cx + (r + 11) * c + (naOsi ? 9 : 0), cy - (r + (naOsi ? 15 : 11)) * si + (Math.abs(si) < 0.05 ? -8 : 5), `${g}°`, 'var(--ill-4)', 14, c > -0.05 ? 'start' : 'end');
  }
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${opys}">${s}</svg>`;
}

// ——— Книжка на дошці ———

/** Тертя книжки об дошку: 0,4 ваги, коли дошка лежить рівно. */
export const TERTIA = 0.4;
/** Найбільший кут дошки для повзунка. */
export const MAKS_KUT = 40;
const dva = (v: number) => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');

export function knyzhkaDani(kut: number) {
  const [tiahne, trymaie] = [Math.sin(kut * RAD), TERTIA * Math.cos(kut * RAD)];
  const yide = tiahne > trymaie;
  return {
    tiahne: `Тягне вниз: sin ${kut}° ≈ ${dva(tiahne)}`,
    trymaie: `Тертя втримає до: 0,4 · cos ${kut}° ≈ ${dva(trymaie)}`,
    vysnovok: yide ? 'Тертя вже не втримує. Книжка їде вниз' : kut ? 'Тертя втримує. Книжка лежить' : 'Дошка лежить рівно. Книжку нічого не тягне',
    yide,
  };
}

/** Дошка під кутом `kut` до столу, на ній книжка і дві стрілки: що тягне вниз (жовтогаряча) і що може втримати тертя (синя). */
export function knyzhkaNaDoshtsi(kut: number, opys: string): string {
  const { yide } = knyzhkaDani(kut);
  const [x0, y0, L, H] = [22, 214, 286, 246];
  const g = kut * RAD;
  /** Точка на дошці: t — відстань від нижнього краю, h — висота над дошкою. */
  const na = (t: number, h = 0): [number, number] => [x0 + t * Math.cos(g) - h * Math.sin(g), y0 - t * Math.sin(g) - h * Math.cos(g)];
  const mn = (tt: [number, number][], z: string, op: number, k: string) =>
    `<path d="M ${tt.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L ')} Z" fill="${z}" fill-opacity="${op}" stroke="${k}" stroke-width="1.8" stroke-linejoin="round"/>`;
  let s = vidrizok(8, y0 + 7, W - 10, y0 + 7, CHORN, 2.4);
  // Кут між дошкою і столом.
  if (kut >= 5) {
    const r = 62;
    s += `<path d="M ${r1(x0 + r)} ${y0} A ${r} ${r} 0 0 0 ${r1(x0 + r * Math.cos(g))} ${r1(y0 - r * Math.sin(g))}" fill="none" stroke="var(--ill-4)" stroke-width="2.4"/>`;
  }
  // Число — під столом: між дошкою і столом для малих кутів місця немає.
  s += napys(x0 + 62, y0 + 26, `x = ${kut}°`, 'var(--ill-4)', 15);
  s += mn([na(0), na(L), na(L, -7), na(0, -7)], 'var(--ill-line)', 0.9, SIR);
  // Книжка: на своєму місці або вже нижче — тоді старе місце позначено пунктиром.
  const kn = (t: number) => [na(t, 0), na(t + 66, 0), na(t + 66, 26), na(t, 26)];
  const t0 = yide ? 128 : 158;
  if (yide) s += `<path d="M ${kn(158).map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L ')} Z" fill="none" stroke="${SIR}" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  s += mn(kn(t0), 'var(--ill-paper)', 1, 'none') + mn(kn(t0), 'var(--ill-3)', 0.35, 'var(--ill-3)');
  s += vidrizok(...na(t0 + 3, 8), ...na(t0 + 63, 8), 'var(--ill-3)', 1.2) + vidrizok(...na(t0 + 3, 13), ...na(t0 + 63, 13), 'var(--ill-3)', 1.2);
  // Стрілки вздовж дошки над книжкою: довжина пропорційна силі.
  const strilka = (vid: number, d: number, h: number, kolir: string) => {
    if (Math.abs(d) < 3) return '';
    const z = Math.sign(d);
    const [k1, k2, k3] = [na(vid + d, h), na(vid + d - z * 11, h + 5.5), na(vid + d - z * 11, h - 5.5)];
    return vidrizok(...na(vid, h), ...na(vid + d - z * 8, h), kolir, 4) + `<path d="M ${[k1, k2, k3].map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L ')} Z" fill="${kolir}"/>`;
  };
  const M = 150;
  s += strilka(t0 + 33, -M * Math.sin(g), 40, 'var(--ill-2)') + strilka(t0 + 33, M * TERTIA * Math.cos(g), 40, 'var(--ill-1)');
  s += `<circle cx="${r1(na(t0 + 33, 40)[0])}" cy="${r1(na(t0 + 33, 40)[1])}" r="4" fill="${CHORN}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${opys}">${s}</svg>`;
}
