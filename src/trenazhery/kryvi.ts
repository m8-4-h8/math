// Криві для систем рівнянь другого степеня (9 клас, § 13): пряма ax + by = c або y = kx + m, парабола
// y = ax² + bx + c, коло x² + y² = r² (центр можна зсунути), гіпербола xy = k. Тут запис рівняння (TeX і текст),
// спільні точки двох кривих (чисельно, разом із дотиком) і готовий SVG для компонента HrafikSystemy і тренажерів.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { tex as texM, tz } from './alhebra.ts';
import { chysloP } from './promizhky.ts';
import { masshtab, shmatky, sitka, tochkySvg, tsyfry, type Vikno } from './sitka.ts';
import { forma } from './systemy.ts';

export type Kryva =
  | { vyd: 'priama'; a: number; b: number; c: number }
  | { vyd: 'liniina'; k: number; m: number }
  | { vyd: 'parabola'; a: number; b: number; c: number }
  | { vyd: 'kolo'; r2: number; x0?: number; y0?: number }
  | { vyd: 'hiperbola'; k: number };

/** Рівняння кривої для формули: «x^{2} + y^{2} = 25», «y = x^{2} - 4», «xy = 6», «x - y = 1». */
export function zapysTex(k: Kryva) {
  switch (k.vyd) {
    case 'priama':
      return `${forma(k.a, k.b)} = ${tz(k.c)}`;
    case 'liniina':
      return `y = ${texM([k.m, k.k])}`;
    case 'parabola':
      return `y = ${texM([k.c, k.b, k.a])}`;
    case 'kolo': {
      const x0 = k.x0 ?? 0;
      const y0 = k.y0 ?? 0;
      const kv = (z: string, z0: number) => (z0 ? `(${z} ${z0 > 0 ? '-' : '+'} ${Math.abs(z0)})^{2}` : `${z}^{2}`);
      return `${kv('x', x0)} + ${kv('y', y0)} = ${tz(k.r2)}`;
    }
    case 'hiperbola':
      return `xy = ${tz(k.k)}`;
  }
}

/** Те саме звичайним текстом: «x² + y² = 25». */
export const zapysTekst = (k: Kryva) => zapysTex(k).replace(/\^\{2\}/g, '²').replace(/-/g, '−');

/** Ліва частина мінус права: 0 рівно на кривій. */
export function F(k: Kryva, x: number, y: number) {
  switch (k.vyd) {
    case 'priama':
      return k.a * x + k.b * y - k.c;
    case 'liniina':
      return k.k * x + k.m - y;
    case 'parabola':
      return k.a * x * x + k.b * x + k.c - y;
    case 'kolo':
      return (x - (k.x0 ?? 0)) ** 2 + (y - (k.y0 ?? 0)) ** 2 - k.r2;
    case 'hiperbola':
      return x * y - k.k;
  }
}

/** y як функція x (для малювання), або null для вертикальної прямої й кола. */
function yVidX(k: Kryva): ((x: number) => number) | null {
  if (k.vyd === 'priama') return k.b ? (x) => (k.c - k.a * x) / k.b : null;
  if (k.vyd === 'liniina') return (x) => k.k * x + k.m;
  if (k.vyd === 'parabola') return (x) => k.a * x * x + k.b * x + k.c;
  if (k.vyd === 'hiperbola') return (x) => k.k / x;
  return null;
}

/** Параметризація кривої шматками: t → (x; y) на [t1; t2]. */
function shmatkyParametra(k: Kryva): { p: (t: number) => [number, number]; t1: number; t2: number }[] {
  if (k.vyd === 'kolo') {
    const r = Math.sqrt(k.r2);
    const [x0, y0] = [k.x0 ?? 0, k.y0 ?? 0];
    return [{ p: (t) => [x0 + r * Math.cos(t), y0 + r * Math.sin(t)], t1: -Math.PI, t2: Math.PI }];
  }
  if (k.vyd === 'hiperbola')
    return [-1, 1].map((z) => ({ p: (s: number): [number, number] => [z * Math.exp(s), k.k / (z * Math.exp(s))], t1: -7, t2: 7 }));
  if (k.vyd === 'priama' && !k.b) return [{ p: (t) => [k.c / k.a, t], t1: -80, t2: 80 }];
  const f = yVidX(k)!;
  return [{ p: (t) => [t, f(t)], t1: -80, t2: 80 }];
}

const RANG = { priama: 0, liniina: 0, parabola: 1, hiperbola: 2, kolo: 3 } as const;
const okr = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return r === 0 ? 0 : r;
};

/**
 * Спільні точки двох кривих, округлені до сотих, за зростанням x. Простішу криву проходимо параметром, у другу
 * підставляємо: зміна знака — перетин (уточнюємо поділом навпіл), мінімум |F| ≈ 0 без зміни знака — дотик.
 */
export function spilniTochky(k1: Kryva, k2: Kryva): [number, number][] {
  const [A, B] = RANG[k1.vyd] <= RANG[k2.vyd] ? [k1, k2] : [k2, k1];
  const tochky: [number, number][] = [];
  for (const { p, t1, t2 } of shmatkyParametra(A)) {
    const g = (t: number) => {
      const [x, y] = p(t);
      return F(B, x, y);
    };
    const n = 16000;
    const h = (t2 - t1) / n;
    const ts = Array.from({ length: n + 1 }, (_, i) => t1 + i * h);
    const gs = ts.map(g);
    for (let i = 0; i <= n; i++) {
      if (gs[i] === 0) tochky.push(p(ts[i]));
      else if (i < n && gs[i] * gs[i + 1] < 0) {
        let [a, b] = [ts[i], ts[i + 1]];
        for (let j = 0; j < 80; j++) {
          const m = (a + b) / 2;
          if (g(a) * g(m) <= 0) b = m;
          else a = m;
        }
        tochky.push(p((a + b) / 2));
      } else if (i > 0 && i < n && Math.abs(gs[i]) <= Math.abs(gs[i - 1]) && Math.abs(gs[i]) < Math.abs(gs[i + 1]) && gs[i - 1] * gs[i + 1] > 0) {
        // Можливий дотик: шукаємо мінімум |g| потрійним поділом.
        let [a, b] = [ts[i - 1], ts[i + 1]];
        for (let j = 0; j < 100; j++) {
          const m1 = a + (b - a) / 3;
          const m2 = b - (b - a) / 3;
          if (Math.abs(g(m1)) < Math.abs(g(m2))) b = m2;
          else a = m1;
        }
        if (Math.abs(g((a + b) / 2)) < 1e-7) tochky.push(p((a + b) / 2));
      }
    }
  }
  const unikalni = new Map<string, [number, number]>();
  for (const [x, y] of tochky) {
    const t: [number, number] = [okr(x), okr(y)];
    unikalni.set(t.join(';'), t);
  }
  return [...unikalni.values()].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}

export const paraTekst = ([x, y]: [number, number]) => `(${chysloP(x)}; ${chysloP(y)})`;

const KOLIORY = ['var(--ill-1)', 'var(--ill-2)', 'var(--ill-3)'];
const r1 = (v: number) => v.toFixed(1);
const TLO = 'stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke"';

/** Лінії однієї кривої (масиви точок) у межах вікна. */
function liniiKryvoi(k: Kryva, v: Vikno): [number, number][][] {
  if (k.vyd === 'kolo') {
    const { p } = shmatkyParametra(k)[0];
    return [Array.from({ length: 241 }, (_, i) => p(-Math.PI + (2 * Math.PI * i) / 240))];
  }
  if (k.vyd === 'priama' && !k.b)
    return [[[k.c / k.a, v.yMin - 0.5], [k.c / k.a, v.yMax + 0.5]]];
  const f = yVidX(k)!;
  if (k.vyd === 'hiperbola')
    return [...shmatky(f, v.xMin - 0.5, -0.001, v, 600), ...shmatky(f, 0.001, v.xMax + 0.5, v, 600)];
  return shmatky(f, v.xMin - 0.5, v.xMax + 0.5, v);
}

export interface HrafikSystemyOpts {
  /** Позначити спільні точки (червоні кружечки). */
  tochky?: boolean;
  /** Підписати координати спільних точок. */
  pidpysy?: boolean;
  /** aria-label; не має видавати відповідь, якщо точки — це відповідь. */
  opys: string;
}

/** SVG з сіткою і графіками рівнянь системи: перша крива синя, друга помаранчева, третя зелена. */
export function hrafikSystemySvg(v: Vikno, kryvi: Kryva[], { tochky = false, pidpysy = false, opys }: HrafikSystemyOpts) {
  const { W, H, X, Y } = masshtab(v);
  let s = sitka(v);
  kryvi.forEach((k, i) => {
    for (const pts of liniiKryvoi(k, v))
      s += `<polyline points="${tochkySvg(pts, X, Y)}" fill="none" stroke="${KOLIORY[i % 3]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  s += tsyfry(v);
  if (tochky && kryvi.length >= 2) {
    const spilni = spilniTochky(kryvi[0], kryvi[1]).filter(([x, y]) => x >= v.xMin - 0.5 && x <= v.xMax + 0.5 && y >= v.yMin - 0.5 && y <= v.yMax + 0.5);
    for (const [x, y] of spilni) s += `<circle cx="${r1(X(x))}" cy="${r1(Y(y))}" r="5.5" fill="var(--ill-4)" stroke="var(--ill-paper)" stroke-width="1.5"/>`;
    if (pidpysy)
      for (const t of spilni) {
        const tekst = paraTekst(t);
        const shyryna = 7.2 * tekst.length;
        const [px, py] = [X(t[0]), Y(t[1])];
        const pravoruch = px + 9 + shyryna <= W - 2;
        const vgori = py - 22 > 0;
        s += `<text x="${r1(px + (pravoruch ? 8 : -8))}" y="${r1(py + (vgori ? -9 : 20))}" text-anchor="${pravoruch ? 'start' : 'end'}" font-size="13" font-weight="700" fill="var(--ill-4)" ${TLO}>${tekst}</text>`;
      }
  }
  return `<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${opys}">${s}</svg>`;
}
