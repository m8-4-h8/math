// Графік функції y = √x на координатній площині: сітка, осі, гілка параболи з початку координат, точки з пунктиром
// до осей. За потреби — пунктиром права гілка y = x² і пряма y = x (графіки симетричні відносно неї), пряма
// y = kx + b або горизонтальна пряма y = c (графічне розв'язування рівнянь).
// Підписи формул стоять у легенді під сіткою. Повертає SVG-рядок: його вставляють і компонент HrafikKorenia, і
// тренажери (поле `malunok`). Підписи точок задає той, хто викликає, тож малюнок не видає відповідь.
// Файл не є генератором: генератори лежать у `<N>-klas/`.

export interface TochkaKorenia {
  x: number;
  y: number;
  /** Підпис біля точки: «A», «(4; 2)», «?». */
  pidpys?: string;
  /** Пунктир від точки до осей. */
  punktyr?: boolean;
  /** Колір 1–4 (var(--ill-N)); без нього — 2, 3, 4 по черзі. */
  kolir?: 1 | 2 | 3 | 4;
}

export interface HrafikKoreniaOpts {
  /** Найбільше x на сітці (за замовчуванням 9). */
  xMax?: number;
  /** Найбільше y на сітці (за замовчуванням ⌈√xMax⌉ + 1). */
  yMax?: number;
  /** Підпис графіка в легенді, наприклад «y = √x». */
  formula?: string;
  tochky?: TochkaKorenia[];
  /** Пунктиром права гілка y = x² і пряма y = x. */
  parabola?: boolean;
  /** Пряма y = kx + b, наприклад для рівняння √x = 6 − x. */
  priama?: { k: number; b: number; pidpys?: string };
  /** Горизонтальна пряма y = c (рівняння √x = c). */
  horyzontal?: { c: number; pidpys?: string };
}

const f = (v: number) => v.toFixed(1);
const TLO = 'paint-order="stroke" stroke="var(--ill-paper)" stroke-width="3" stroke-linejoin="round"';
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const shyryna = (s: string) => s.length * 7.4;

export function hrafikKorenia(o: HrafikKoreniaOpts) {
  const { tochky = [] } = o;
  const xMax = o.xMax ?? 9;
  const yMax = o.yMax ?? Math.ceil(Math.sqrt(xMax)) + 1;
  const xMin = -1;
  const yMin = -1;
  const kl = Math.max(14, Math.min(30, 330 / (xMax - xMin + 1), 300 / (yMax - yMin + 2)));
  const W = (xMax - xMin + 1) * kl;
  const H = (yMax - yMin + 2) * kl;
  const X = (x: number) => (x - xMin + 0.5) * kl;
  const Y = (y: number) => (yMax + 1 - y) * kl;
  const krok = kl < 18 ? 2 : 1;

  let tilo = '';
  let tsyfry = '';
  for (let v = xMin; v <= xMax; v++) {
    tilo += `<line x1="${f(X(v))}" y1="${f(Y(yMax + 0.5))}" x2="${f(X(v))}" y2="${f(Y(yMin - 0.5))}" stroke="var(--ill-line)" stroke-width="0.6" opacity="0.6"/>`;
    if (v !== 0 && v % krok === 0) tsyfry += `<text x="${f(X(v))}" y="${f(Y(0) + 14)}" text-anchor="middle" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(v)}</text>`;
  }
  for (let v = yMin; v <= yMax; v++) {
    tilo += `<line x1="${f(X(xMin - 0.5))}" y1="${f(Y(v))}" x2="${f(X(xMax + 0.5))}" y2="${f(Y(v))}" stroke="var(--ill-line)" stroke-width="0.6" opacity="0.6"/>`;
    if (v !== 0 && v % krok === 0) tsyfry += `<text x="${f(X(0) - 5)}" y="${f(Y(v) + 3.5)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(v)}</text>`;
  }
  tilo += `<line x1="4" y1="${f(Y(0))}" x2="${f(W - 6)}" y2="${f(Y(0))}" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${f(W - 4)} ${f(Y(0))} l -8 -4 v 8 z" fill="var(--ill-ink)"/>`;
  tilo += `<line x1="${f(X(0))}" y1="${f(H - 4)}" x2="${f(X(0))}" y2="6" stroke="var(--ill-ink)" stroke-width="1.8"/><path d="M ${f(X(0))} 4 l -4 8 h 8 z" fill="var(--ill-ink)"/>`;
  tilo += `<text x="${f(W - 10)}" y="${f(Y(0) - 8)}" font-size="13" font-style="italic" fill="var(--ill-ink)">x</text>`;
  tilo += `<text x="${f(X(0) + 8)}" y="14" font-size="13" font-style="italic" fill="var(--ill-ink)">y</text>`;
  tsyfry += `<text x="${f(X(0) - 5)}" y="${f(Y(0) + 14)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>0</text>`;

  const opys = ['Графік функції y = √x: гілка параболи, що виходить з початку координат праворуч і вгору'];
  const lehenda: { kolir: string; tekst: string; punktyr?: boolean }[] = [];

  // Симетрія з параболою: права гілка y = x² і пряма y = x — пунктиром, під основним графіком.
  if (o.parabola) {
    const d = Math.min(xMax, yMax) + 0.4;
    tilo += `<line x1="${f(X(0))}" y1="${f(Y(0))}" x2="${f(X(d))}" y2="${f(Y(d))}" stroke="var(--ill-muted)" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    const xr = Math.min(Math.sqrt(yMax + 0.4), xMax + 0.4);
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = (xr * i) / 60;
      pts.push(`${f(X(x))},${f(Y(x * x))}`);
    }
    tilo += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--ill-3)" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round"/>`;
    lehenda.push({ kolir: 'var(--ill-3)', tekst: 'y = x², x ≥ 0', punktyr: true });
    lehenda.push({ kolir: 'var(--ill-muted)', tekst: 'y = x', punktyr: true });
    opys.push('пунктиром права гілка параболи y = x² і пряма y = x, відносно якої графіки симетричні');
  }

  // y = √x: точки x = t², щоб біля нуля крива була гладкою (там вона майже вертикальна).
  const tKin = Math.min(Math.sqrt(xMax + 0.4), yMax + 0.4);
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = (tKin * i) / 80;
    pts.push(`${f(X(t * t))},${f(Y(t))}`);
  }
  tilo += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--ill-1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (o.formula) lehenda.unshift({ kolir: 'var(--ill-1)', tekst: o.formula });

  if (o.priama) {
    const { k, b } = o.priama;
    const obriz = ([x, y]: [number, number], [x2, y2]: [number, number]): [number, number] => {
      if (y > yMax + 0.5 && y2 !== y) return [x + ((yMax + 0.5 - y) * (x2 - x)) / (y2 - y), yMax + 0.5];
      if (y < yMin - 0.5 && y2 !== y) return [x + ((yMin - 0.5 - y) * (x2 - x)) / (y2 - y), yMin - 0.5];
      return [x, y];
    };
    const p: [number, number] = [xMin - 0.4, k * (xMin - 0.4) + b];
    const q: [number, number] = [xMax + 0.4, k * (xMax + 0.4) + b];
    const p2 = obriz(p, q);
    const q2 = obriz(q, p);
    tilo += `<line x1="${f(X(p2[0]))}" y1="${f(Y(p2[1]))}" x2="${f(X(q2[0]))}" y2="${f(Y(q2[1]))}" stroke="var(--ill-2)" stroke-width="2.6" stroke-linecap="round"/>`;
    if (o.priama.pidpys) lehenda.push({ kolir: 'var(--ill-2)', tekst: o.priama.pidpys });
    opys.push(`пряма ${o.priama.pidpys ?? `y = ${k}x + ${b}`}`);
  }
  if (o.horyzontal) {
    const { c } = o.horyzontal;
    tilo += `<line x1="${f(X(xMin - 0.4))}" y1="${f(Y(c))}" x2="${f(X(xMax + 0.4))}" y2="${f(Y(c))}" stroke="var(--ill-2)" stroke-width="2.6" stroke-linecap="round"/>`;
    if (o.horyzontal.pidpys) lehenda.push({ kolir: 'var(--ill-2)', tekst: o.horyzontal.pidpys });
    opys.push(`горизонтальна пряма ${o.horyzontal.pidpys ?? `y = ${c}`}`);
  }

  const kolir = (t: TochkaKorenia, i: number) => `var(--ill-${t.kolir ?? (t.pidpys === '?' ? 4 : [2, 3, 4][i % 3])})`;
  tochky.forEach((t, i) => {
    if (!t.punktyr) return;
    const kol = kolir(t, i);
    tilo += `<line x1="${f(X(t.x))}" y1="${f(Y(t.y))}" x2="${f(X(t.x))}" y2="${f(Y(0))}" stroke="${kol}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    tilo += `<line x1="${f(X(t.x))}" y1="${f(Y(t.y))}" x2="${f(X(0))}" y2="${f(Y(t.y))}" stroke="${kol}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  });
  tilo += tsyfry;
  tochky.forEach((t, i) => {
    const kol = kolir(t, i);
    tilo += `<circle cx="${f(X(t.x))}" cy="${f(Y(t.y))}" r="4.5" fill="${kol}"/>`;
    if (!t.pidpys) return;
    // Над точкою ліворуч від кривої (там вільно), а якщо не вміщається — праворуч під кривою.
    const w = shyryna(t.pidpys);
    const zliva = X(t.x) - 6 - w >= X(0) + 4;
    const [tx, anchor, ty] = zliva ? [X(t.x) - 6, 'end', Y(t.y) - 8] : [Math.min(X(t.x) + 7, W - w - 2), 'start', Y(t.y) + 16];
    tilo += `<text x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor}" font-size="13" font-weight="700" fill="${kol}" ${TLO}>${t.pidpys}</text>`;
    if (t.pidpys !== '?') opys.push(`точка ${t.pidpys}`);
  });

  let lx = 8;
  let ly = H + 16;
  lehenda.forEach((l, i) => {
    const w = 24 + shyryna(l.tekst);
    if (i > 0 && lx + w > W - 4) {
      lx = 8;
      ly += 20;
    }
    tilo += `<line x1="${f(lx)}" y1="${f(ly - 4.5)}" x2="${f(lx + 18)}" y2="${f(ly - 4.5)}" stroke="${l.kolir}" stroke-width="3" stroke-linecap="round"${l.punktyr ? ' stroke-dasharray="5 3"' : ''}/>`;
    tilo += `<text x="${f(lx + 24)}" y="${f(ly)}" font-size="13" font-weight="700" fill="${l.kolir}">${l.tekst}</text>`;
    lx += w + 14;
  });
  const HL = lehenda.length ? ly + 8 : H;
  return `<svg viewBox="0 0 ${f(W)} ${f(HL)}" width="${f(W)}" height="${f(HL)}" role="img" aria-label="${opys.join('; ')}">${tilo}</svg>`;
}
