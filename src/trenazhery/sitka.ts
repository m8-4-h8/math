// Координатна сітка для графіків функцій (9 клас): масштаб, осі з підписами, лінії графіка з формули.
// Спільне для компонентів VlastyvostiFunktsii і PeretvorenniaHrafika та тренажерів (hrafikSvg — малюнок для поля
// `malunok`). Файл не є генератором: генератори лежать у `<N>-klas/`.

export interface Vikno {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

const r1 = (v: number) => v.toFixed(1);
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const TLO = 'stroke="var(--ill-paper)" stroke-width="3" paint-order="stroke"';

/** Масштаб і функції координат: клітинка 14–30 px, щоб сітка вміщалася на телефоні. */
export function masshtab({ xMin, xMax, yMin, yMax }: Vikno) {
  const kl = Math.max(14, Math.min(30, 330 / (xMax - xMin + 1), 300 / (yMax - yMin + 2)));
  const W = (xMax - xMin + 1) * kl;
  const H = (yMax - yMin + 2) * kl;
  const X = (x: number) => (x - xMin + 0.5) * kl;
  const Y = (y: number) => (yMax + 1 - y) * kl;
  return { kl, W, H, X, Y };
}

/** Сітка й осі (SVG-рядок). Числа на осях — з підкладкою, щоб їх не перекривали лінії. */
export function sitka(v: Vikno) {
  const { W, H, X, Y } = masshtab(v);
  let s = '';
  for (let x = v.xMin; x <= v.xMax; x++)
    s += `<line x1="${r1(X(x))}" y1="${r1(Y(v.yMax + 0.5))}" x2="${r1(X(x))}" y2="${r1(Y(v.yMin - 0.5))}" stroke="var(--ill-line)" stroke-width="0.6" opacity="0.6"/>`;
  for (let y = v.yMin; y <= v.yMax; y++)
    s += `<line x1="${r1(X(v.xMin - 0.5))}" y1="${r1(Y(y))}" x2="${r1(X(v.xMax + 0.5))}" y2="${r1(Y(y))}" stroke="var(--ill-line)" stroke-width="0.6" opacity="0.6"/>`;
  s += `<line x1="4" y1="${r1(Y(0))}" x2="${r1(W - 6)}" y2="${r1(Y(0))}" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${r1(W - 4)} ${r1(Y(0))} l -8 -4 v 8 z" fill="var(--ill-ink)"/>`;
  s += `<line x1="${r1(X(0))}" y1="${r1(H - 4)}" x2="${r1(X(0))}" y2="6" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${r1(X(0))} 4 l -4 8 h 8 z" fill="var(--ill-ink)"/>`;
  s += `<text x="${r1(W - 10)}" y="${r1(Y(0) - 8)}" font-size="13" font-style="italic" fill="var(--ill-ink)">x</text>`;
  s += `<text x="${r1(X(0) + 8)}" y="14" font-size="13" font-style="italic" fill="var(--ill-ink)">y</text>`;
  return s;
}

/** Числа на осях — окремо, щоб малювати їх поверх графіка; `nul` = false — без нуля: на початку координат стоїть точка з буквою. */
export function tsyfry(v: Vikno, nul = true) {
  const { kl, X, Y } = masshtab(v);
  const krok = kl < 18 ? 2 : 1;
  let s = '';
  for (let x = v.xMin; x <= v.xMax; x++)
    if (x !== 0 && x % krok === 0) s += `<text x="${r1(X(x))}" y="${r1(Y(0) + 15)}" text-anchor="middle" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(x)}</text>`;
  for (let y = v.yMin; y <= v.yMax; y++)
    if (y !== 0 && y % krok === 0) s += `<text x="${r1(X(0) - 6)}" y="${r1(Y(y) + 3.5)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(y)}</text>`;
  if (nul) s += `<text x="${r1(X(0) - 6)}" y="${r1(Y(0) + 15)}" text-anchor="end" font-size="10" fill="var(--ill-muted)">0</text>`;
  return s;
}

/** Шматки графіка f на [x1; x2] у межах вікна: розриви там, де f не існує (NaN). Повертає масиви точок [x, y]. */
export function shmatky(f: (x: number) => number, x1: number, x2: number, v: Vikno, n = 320) {
  const vsi: [number, number][][] = [];
  let potochnyi: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n;
    const y = f(x);
    if (!Number.isFinite(y)) {
      if (potochnyi.length > 1) vsi.push(potochnyi);
      potochnyi = [];
      continue;
    }
    potochnyi.push([x, Math.max(v.yMin - 3, Math.min(v.yMax + 3, y))]);
  }
  if (potochnyi.length > 1) vsi.push(potochnyi);
  return vsi;
}

/** Нулі f на [x1; x2]: зміна знака між сусідніми точками, уточнена поділом навпіл, округлена до сотих. */
export function nuli(f: (x: number) => number, x1: number, x2: number, n = 800) {
  const rez: number[] = [];
  const okr = (x: number) => Math.round(x * 100) / 100;
  let xp = x1;
  let yp = f(x1);
  if (yp === 0) rez.push(okr(x1));
  for (let i = 1; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n;
    const y = f(x);
    if (y === 0) rez.push(okr(x));
    else if (Number.isFinite(yp) && Number.isFinite(y) && yp * y < 0) {
      let [a, b] = [xp, x];
      for (let k = 0; k < 50; k++) {
        const m = (a + b) / 2;
        if (f(a) * f(m) <= 0) b = m;
        else a = m;
      }
      rez.push(okr((a + b) / 2));
    }
    xp = x;
    yp = y;
  }
  return [...new Set(rez)];
}

/** Точки, де функція перестає зростати й починає спадати (або навпаки), округлені до сотих. */
export function zlamy(f: (x: number) => number, x1: number, x2: number, n = 800) {
  const rez: number[] = [];
  const h = (x2 - x1) / n;
  let znak = 0;
  for (let i = 0; i < n; i++) {
    const d = f(x1 + (i + 1) * h) - f(x1 + i * h);
    const z = Math.abs(d) < 1e-12 ? 0 : Math.sign(d);
    if (z !== 0 && znak !== 0 && z !== znak) rez.push(Math.round((x1 + i * h) * 100) / 100);
    if (z !== 0) znak = z;
  }
  return rez;
}

export const tochkySvg = (pts: [number, number][], X: (x: number) => number, Y: (y: number) => number) =>
  pts.map(([x, y]) => `${r1(X(x))},${r1(Y(y))}`).join(' ');

/** Стрілка від точки старого графіка до точки нового (у пікселях); коротша на 7 px з обох боків, щоб не закривати точки. */
export function strilkaTochok(ax: number, ay: number, bx: number, by: number, kolirNovoi = 1) {
  const d = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
  const [sx, sy, ex, ey] = [ax + 7 * ux, ay + 7 * uy, bx - 7 * ux, by - 7 * uy];
  const kut = Math.atan2(ey - sy, ex - sx);
  const vistria = `M ${r1(ex)} ${r1(ey)} L ${r1(ex - 9 * Math.cos(kut - 0.45))} ${r1(ey - 9 * Math.sin(kut - 0.45))} L ${r1(ex - 9 * Math.cos(kut + 0.45))} ${r1(ey - 9 * Math.sin(kut + 0.45))} Z`;
  const strilka = d > 16 ? `<line x1="${r1(sx)}" y1="${r1(sy)}" x2="${r1(ex)}" y2="${r1(ey)}" stroke="var(--ill-2)" stroke-width="2.2"/><path d="${vistria}" fill="var(--ill-2)"/>` : '';
  return `${strilka}<circle cx="${r1(ax)}" cy="${r1(ay)}" r="4" fill="var(--ill-muted)"/><circle cx="${r1(bx)}" cy="${r1(by)}" r="4.5" fill="var(--ill-${kolirNovoi})"/>`;
}

/** Лінія для hrafikSvg: графік за формулою `f` (на [vid; do_] або на всю ширину) або ламана через `vuzly`. */
export interface LiniiaHrafika {
  f?: (x: number) => number;
  vuzly?: [number, number][];
  vid?: number;
  do_?: number;
  /** Пунктиром і сірим — «старий» графік, з якого роблять перетворення. */
  punktyr?: boolean;
  /** Зафарбовані точки на кінцях (графік на відрізку). */
  kintsi?: boolean;
}

/**
 * Готовий SVG з сіткою, осями й лініями — для тренажерів. `opys` — aria-label: він не має видавати відповідь.
 */
export function hrafikSvg(v: Vikno, liniyi: LiniiaHrafika[], opys: string) {
  const { W, H, X, Y } = masshtab(v);
  let s = sitka(v);
  for (const l of liniyi) {
    const styl = l.punktyr
      ? 'stroke="var(--ill-muted)" stroke-width="2.4" stroke-dasharray="7 5"'
      : 'stroke="var(--ill-1)" stroke-width="3"';
    const shm = l.vuzly ? [l.vuzly] : l.f ? shmatky(l.f, l.vid ?? v.xMin - 0.5, l.do_ ?? v.xMax + 0.5, v) : [];
    for (const pts of shm) s += `<polyline points="${tochkySvg(pts, X, Y)}" fill="none" ${styl} stroke-linecap="round" stroke-linejoin="round"/>`;
    if (l.kintsi && shm.length)
      for (const [x, y] of [shm[0][0], shm[shm.length - 1][shm[shm.length - 1].length - 1]])
        s += `<circle cx="${r1(X(x))}" cy="${r1(Y(y))}" r="4.5" fill="var(--ill-1)"/>`;
  }
  s += tsyfry(v);
  return `<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${opys}">${s}</svg>`;
}
