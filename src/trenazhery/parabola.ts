// Графік функції y = x² (парабола) на координатній площині: сітка, осі, парабола, точки з пунктиром до осей,
// за потреби — пряма y = kx + b або горизонтальна пряма y = c (графічне розв'язування рівнянь).
// Підписи формул стоять у легенді під сіткою, щоб не налазити на гілки й точки.
// Повертає SVG-рядок: його вставляють і компонент Parabola, і тренажери (поле `malunok`).
// Підписи точок задає той, хто викликає: шукане — «?» або без підпису, тож малюнок не видає відповідь.
// Файл не є генератором: генератори лежать у `<N>-klas/`.

export interface TochkaParaboly {
  x: number;
  y: number;
  /** Підпис біля точки: «A», «(2; 4)», «?». */
  pidpys?: string;
  /** Пунктир від точки до осей. */
  punktyr?: boolean;
  /** Колір 1–4 (var(--ill-N)); без нього — 2, 3, 4 по черзі. */
  kolir?: 1 | 2 | 3 | 4;
}

export interface ParabolaOpts {
  /** Межі осі x: від −m до m (за замовчуванням 3). */
  m?: number;
  /** Найбільше y на сітці (за замовчуванням m² + 1). */
  yMax?: number;
  /** Найменше y на сітці (за замовчуванням −1). */
  yMin?: number;
  /** Підпис параболи в легенді, наприклад «y = x²»; без нього — без підпису. */
  formula?: string;
  tochky?: TochkaParaboly[];
  /** Пряма y = kx + b, наприклад для рівняння x² = kx + b. */
  priama?: { k: number; b: number; pidpys?: string };
  /** Горизонтальна пряма y = c (рівняння x² = c). */
  horyzontal?: { c: number; pidpys?: string };
  /** Підписати вершину (0; 0). */
  vershyna?: boolean;
}

const f = (v: number) => v.toFixed(1);
// Підкладка кольору тла під цифрами й підписами, щоб пунктир їх не перекреслював.
const TLO = 'paint-order="stroke" stroke="var(--ill-paper)" stroke-width="3" stroke-linejoin="round"';
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
/** Приблизна ширина напису жирним шрифтом 13 px. */
const shyryna = (s: string) => s.length * 7.4;

export function parabola(o: ParabolaOpts) {
  const { m = 3, tochky = [] } = o;
  const yMax = o.yMax ?? m * m + 1;
  const yMin = o.yMin ?? -1;
  const xMin = -m - 1;
  const xMax = m + 1;
  const kl = Math.max(14, Math.min(24, 300 / (yMax - yMin + 2)));
  const W = (xMax - xMin) * kl;
  const H = (yMax - yMin + 2) * kl;
  const X = (x: number) => (x - xMin) * kl;
  const Y = (y: number) => (yMax + 1 - y) * kl;
  const krokY = kl < 18 ? 2 : 1;

  let tilo = '';
  let tsyfry = '';
  for (let v = Math.ceil(xMin + 0.5); v <= xMax - 0.5; v++) {
    tilo += `<line x1="${f(X(v))}" y1="${f(Y(yMax + 0.5))}" x2="${f(X(v))}" y2="${f(Y(yMin - 0.5))}" stroke="var(--ill-line)" stroke-width="0.6" opacity="0.6"/>`;
    if (v !== 0) tsyfry += `<text x="${f(X(v))}" y="${f(Y(0) + 14)}" text-anchor="middle" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(v)}</text>`;
  }
  for (let v = yMin; v <= yMax; v++) {
    tilo += `<line x1="${f(X(xMin + 0.5))}" y1="${f(Y(v))}" x2="${f(X(xMax - 0.5))}" y2="${f(Y(v))}" stroke="var(--ill-line)" stroke-width="0.6" opacity="0.6"/>`;
    if (v !== 0 && v % krokY === 0) tsyfry += `<text x="${f(X(0) - 5)}" y="${f(Y(v) + 3.5)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(v)}</text>`;
  }
  tilo += `<line x1="4" y1="${f(Y(0))}" x2="${f(W - 6)}" y2="${f(Y(0))}" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${f(W - 4)} ${f(Y(0))} l -8 -4 v 8 z" fill="var(--ill-ink)"/>`;
  tilo += `<line x1="${f(X(0))}" y1="${f(H - 4)}" x2="${f(X(0))}" y2="6" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${f(X(0))} 4 l -4 8 h 8 z" fill="var(--ill-ink)"/>`;
  tilo += `<text x="${f(W - 10)}" y="${f(Y(0) - 8)}" font-size="13" font-style="italic" fill="var(--ill-ink)">x</text>`;
  tilo += `<text x="${f(X(0) + 8)}" y="14" font-size="13" font-style="italic" fill="var(--ill-ink)">y</text>`;
  tsyfry += `<text x="${f(X(0) - 5)}" y="${f(Y(0) + 14)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>0</text>`;

  // Парабола: від x, де x² = yMax + 0.4, до симетричного.
  const xr = Math.min(Math.sqrt(yMax + 0.4), xMax - 0.3);
  const kroky = 80;
  const pts: string[] = [];
  for (let i = 0; i <= kroky; i++) {
    const x = -xr + (2 * xr * i) / kroky;
    pts.push(`${f(X(x))},${f(Y(x * x))}`);
  }
  tilo += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--ill-1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const opys = [`Графік функції y = x², парабола з вершиною в точці (0; 0), гілки вгору`];
  const lehenda: { kolir: string; tekst: string }[] = [];
  if (o.formula) lehenda.push({ kolir: 'var(--ill-1)', tekst: o.formula });
  if (o.vershyna) {
    tilo += `<text x="${f(X(0) + 8)}" y="${f(Y(0) - 8)}" font-size="12" font-weight="700" fill="var(--ill-1)" ${TLO}>вершина</text>`;
  }

  // Пряма y = kx + b — відтинаємо по межах сітки.
  if (o.priama) {
    const { k, b } = o.priama;
    const tochkyPriamoi: [number, number][] = [];
    const xa = xMin + 0.5;
    const xb = xMax - 0.5;
    for (const x of [xa, xb]) tochkyPriamoi.push([x, k * x + b]);
    // Обрізаємо по y.
    const obriz = ([x, y]: [number, number], [x2, y2]: [number, number]): [number, number] => {
      if (y > yMax + 0.5 && y2 !== y) return [x + ((yMax + 0.5 - y) * (x2 - x)) / (y2 - y), yMax + 0.5];
      if (y < yMin - 0.5 && y2 !== y) return [x + ((yMin - 0.5 - y) * (x2 - x)) / (y2 - y), yMin - 0.5];
      return [x, y];
    };
    const [p, q] = tochkyPriamoi;
    const p2 = obriz(p, q);
    const q2 = obriz(q, p);
    tilo += `<line x1="${f(X(p2[0]))}" y1="${f(Y(p2[1]))}" x2="${f(X(q2[0]))}" y2="${f(Y(q2[1]))}" stroke="var(--ill-2)" stroke-width="2.6" stroke-linecap="round"/>`;
    if (o.priama.pidpys) lehenda.push({ kolir: 'var(--ill-2)', tekst: o.priama.pidpys });
    opys.push(`пряма ${o.priama.pidpys ?? `y = ${k}x + ${b}`}`);
  }
  if (o.horyzontal) {
    const { c } = o.horyzontal;
    tilo += `<line x1="${f(X(xMin + 0.5))}" y1="${f(Y(c))}" x2="${f(X(xMax - 0.5))}" y2="${f(Y(c))}" stroke="var(--ill-2)" stroke-width="2.6" stroke-linecap="round"/>`;
    if (o.horyzontal.pidpys) lehenda.push({ kolir: 'var(--ill-2)', tekst: o.horyzontal.pidpys });
    opys.push(`горизонтальна пряма ${o.horyzontal.pidpys ?? `y = ${c}`}`);
  }

  const kolir = (t: TochkaParaboly, i: number) => `var(--ill-${t.kolir ?? (t.pidpys === '?' ? 4 : [2, 3, 4][i % 3])})`;
  tochky.forEach((t, i) => {
    if (t.punktyr) {
      const kol = kolir(t, i);
      tilo += `<line x1="${f(X(t.x))}" y1="${f(Y(t.y))}" x2="${f(X(t.x))}" y2="${f(Y(0))}" stroke="${kol}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      tilo += `<line x1="${f(X(t.x))}" y1="${f(Y(t.y))}" x2="${f(X(0))}" y2="${f(Y(t.y))}" stroke="${kol}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    }
  });
  tilo += tsyfry;
  tochky.forEach((t, i) => {
    const kol = kolir(t, i);
    tilo += `<circle cx="${f(X(t.x))}" cy="${f(Y(t.y))}" r="4.5" fill="${kol}"/>`;
    if (t.pidpys) {
      // Праворуч від точки, якщо x ≥ 0, інакше ліворуч; якщо напис вилазить за край — над точкою.
      const w = shyryna(t.pidpys);
      const pravoruch = t.x >= 0;
      const vlazyt = pravoruch ? X(t.x) + 7 + w <= W : X(t.x) - 7 - w >= 0;
      const [tx, anchor, ty] = vlazyt
        ? [X(t.x) + (pravoruch ? 7 : -7), pravoruch ? 'start' : 'end', Y(t.y) - 8]
        : [Math.min(Math.max(X(t.x), w / 2 + 2), W - w / 2 - 2), 'middle', Y(t.y) - 11];
      tilo += `<text x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor}" font-size="13" font-weight="700" fill="${kol}" ${TLO}>${t.pidpys}</text>`;
      if (t.pidpys !== '?') opys.push(`точка ${t.pidpys}`);
    }
  });
  // Легенда під сіткою: зразок лінії й формула, рядками, якщо не вміщаються в один.
  let lx = 8;
  let ly = H + 16;
  lehenda.forEach((l, i) => {
    const w = 24 + shyryna(l.tekst);
    if (i > 0 && lx + w > W - 4) {
      lx = 8;
      ly += 20;
    }
    tilo += `<line x1="${f(lx)}" y1="${f(ly - 4.5)}" x2="${f(lx + 18)}" y2="${f(ly - 4.5)}" stroke="${l.kolir}" stroke-width="3" stroke-linecap="round"/>`;
    tilo += `<text x="${f(lx + 24)}" y="${f(ly)}" font-size="13" font-weight="700" fill="${l.kolir}">${l.tekst}</text>`;
    lx += w + 14;
  });
  const HL = lehenda.length ? ly + 8 : H;
  return `<svg viewBox="0 0 ${f(W)} ${f(HL)}" width="${f(W)}" height="${f(HL)}" role="img" aria-label="${opys.join('; ')}">${tilo}</svg>`;
}
