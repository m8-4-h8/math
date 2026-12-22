// Малюнки до теореми Фалеса: кут, на одній стороні якого відкладено рівні відрізки (одна рисочка), через їхні кінці
// проведено паралельні прямі (одним кольором), і на другій стороні теж вийшли рівні відрізки (дві рисочки).
// Варіант «зошит»: рівновіддалені лінії зошита й навскісний відрізок, поділений ними на рівні частини.
// Повертає SVG-рядок: його вставляють і компонент Fales, і тренажер (поле `malunok`). Шукане підписуємо «?».
// `proportsiini` — узагальнена теорема Фалеса: паралельні прямі й пропорційні (не обов'язково рівні) відрізки.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { strilka } from './serednia.ts';
import { type P, kontur, napys, rysky, svg, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

const ПІДРЯДКОВІ = '₀₁₂₃₄₅₆₇₈₉';
const indeks = (n: number) => String(n).split('').map((c) => ПІДРЯДКОВІ[Number(c)]).join('');

export interface FalesOpts {
  /** Скільки рівних відрізків на першій стороні. */
  n?: number;
  /** Перший відрізок починається у вершині кута O (OA₁ = A₁A₂ = …), інакше — з точки A₁. */
  vidO?: boolean;
  /** Підписи відрізків на першій стороні (знизу) і на другій (зверху); '?' — шукане. */
  pidpysyA?: (string | undefined)[];
  pidpysyB?: (string | undefined)[];
  /** Рисочки на відрізках другої сторони (за замовчуванням є — теорема вже «спрацювала»). */
  ryskyB?: boolean;
  /** Замість кута — лінії зошита і навскісний відрізок. */
  zoshyt?: boolean;
  W?: number;
  H?: number;
}

export function fales(o: FalesOpts = {}) {
  const W = o.W ?? 330;
  const H = o.H ?? 210;
  const n = o.n ?? 3;
  let tilo = '';
  if (o.zoshyt) {
    const krok = (H - 40) / n;
    const y = (i: number) => 20 + i * krok;
    for (let i = 0; i <= n; i++) tilo += `<line x1="10" y1="${y(i).toFixed(1)}" x2="${W - 10}" y2="${y(i).toFixed(1)}" stroke="var(--ill-1)" stroke-width="2"/>`;
    const [a, b]: [P, P] = [[70, y(0)], [W - 70, y(n)]];
    const t = (i: number): P => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    tilo += vidrizok(a, b, { k: 2, tovshch: 3 });
    for (let i = 0; i < n; i++) {
      tilo += rysky(t(i), t(i + 1), 1, 2);
      const p = (o.pidpysyB ?? [])[i];
      if (p) {
        const m = t(i + 0.5);
        tilo += napys([m[0] + 22, m[1] - 4], p, { k: p === '?' ? 4 : 2, rozmir: 13 });
      }
    }
    for (let i = 0; i <= n; i++) tilo += tochka(t(i));
    const opys = `Лінії зошита на однаковій відстані одна від одної перетинають навскісний відрізок і ділять його на ${n} рівних частин.`;
    return svg(W, H, opys, tilo);
  }

  const O: P = [24, H - 30];
  const u1: P = [1, 0];
  const kut = (34 * Math.PI) / 180;
  const u2: P = [Math.cos(kut), -Math.sin(kut)];
  const pochatok = o.vidO ? 0 : 1;
  const ostannii = pochatok + n;
  const s1 = (W - 60) / ostannii;
  const s2 = s1 * 0.82;
  const A = (i: number): P => [O[0] + u1[0] * s1 * i, O[1] + u1[1] * s1 * i];
  const B = (i: number): P => [O[0] + u2[0] * s2 * i, O[1] + u2[1] * s2 * i];
  // Сторони кута.
  tilo += vidrizok(O, [O[0] + u1[0] * (W - 30), O[1]], { k: 0, tovshch: 2 });
  tilo += vidrizok(O, [O[0] + u2[0] * (s2 * ostannii + 26), O[1] + u2[1] * (s2 * ostannii + 26)], { k: 0, tovshch: 2 });
  // Паралельні прямі — трохи довші за відрізки AᵢBᵢ (на 8 px з кожного боку, щоб не залазити на підписи точок).
  for (let i = pochatok; i <= ostannii; i++) {
    if (i === 0) continue;
    const [a, b] = [A(i), B(i)];
    const dl = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d: P = [((b[0] - a[0]) / dl) * 8, ((b[1] - a[1]) / dl) * 8];
    tilo += vidrizok([a[0] - d[0], a[1] - d[1]], [b[0] + d[0], b[1] + d[1]], { k: 2, tovshch: 2 });
  }
  for (let i = pochatok; i < ostannii; i++) {
    tilo += rysky(A(i), A(i + 1), 1, 0);
    if (o.ryskyB !== false) tilo += rysky(B(i), B(i + 1), 2, 0);
    // Довжини: на першій стороні — над нею, між паралельними прямими; на другій — під нею, теж між прямими.
    // Біля вершини O смужка вужча, тому там підпис іде на зовнішній бік сторони.
    const pa = (o.pidpysyA ?? [])[i - pochatok];
    if (pa) {
      const m = A(i + 0.5);
      tilo += napys(i === 0 ? [m[0], m[1] + 16] : [m[0] - 9, m[1] - 13], pa, { k: pa === '?' ? 4 : 3, rozmir: 13 });
    }
    const pb = (o.pidpysyB ?? [])[i - pochatok];
    if (pb) {
      const m = B(i + 0.5);
      const vseredynu: P = [-u2[1], u2[0]];
      const z = i === 0 ? -13 : 15;
      tilo += napys([m[0] + vseredynu[0] * z, m[1] + vseredynu[1] * z], pb, { k: pb === '?' ? 4 : 3, rozmir: 13 });
    }
  }
  tilo += tochka(O) + napys([O[0] - 4, O[1] + 16], 'O', { k: 0, rozmir: 15, kursyv: true });
  for (let i = Math.max(1, pochatok); i <= ostannii; i++) {
    const [a, b] = [A(i), B(i)];
    tilo += tochka(a) + tochka(b);
    tilo += napys([a[0] + 9, a[1] + 16], `A${indeks(i)}`, { k: 0, rozmir: 14, kursyv: true });
    tilo += napys([b[0] - 15, b[1] - 12], `B${indeks(i)}`, { k: 0, rozmir: 14, kursyv: true });
  }
  const vidomi = [
    ...(o.pidpysyA ?? []).map((p, i) => (p && p !== '?' ? `A${pochatok + i}A${pochatok + i + 1} = ${p}` : '')),
    ...(o.pidpysyB ?? []).map((p, i) => (p && p !== '?' ? `B${pochatok + i}B${pochatok + i + 1} = ${p}` : '')),
  ].filter(Boolean);
  const opys = `Кут з вершиною O. На одній стороні ${n} рівних відрізків, через їхні кінці проведено паралельні прямі до другої сторони${
    vidomi.length ? `; ${vidomi.join(', ')}` : ''
  }.`;
  return svg(W, H, opys, tilo);
}

// ——— Узагальнена теорема Фалеса: пропорційні відрізки ———

export interface ProportsiiniOpts {
  /**
   * kut — кут з вершиною O, точки A₁, A₂… на одній стороні, B₁, B₂… на другій, паралельні прямі крізь них;
   * trykutnyk — трикутник ABC і пряма MN ∥ AC: `a` — частини сторони BA від вершини B, `b` — частини BC;
   * trapetsiia — трапеція ABCD і пряма MN ∥ AD: `a` — частини BA від вершини B, `b` — частини CD від вершини C;
   * vulytsi — три паралельні вулиці перетинають два проспекти.
   */
  vyd?: 'kut' | 'trykutnyk' | 'trapetsiia' | 'vulytsi';
  /** Довжини відрізків на двох сторонах (пропорційні) — задають пропорції малюнка. */
  a: number[];
  b: number[];
  /** trykutnyk: справжня довжина сторони AC (у тих самих одиницях, що `a` і `b`); без неї кут B — 62°. */
  ac?: number;
  /** Підписи відрізків; '?' — шукане. */
  pidpysyA?: (string | undefined)[];
  pidpysyB?: (string | undefined)[];
  /** kut: перший відрізок — від вершини O (OA₁); інакше — A₁A₂. */
  vidO?: boolean;
  /** kut: підпис усієї сторони від O до останньої точки — окремою розмірною лінією; trykutnyk — усієї сторони BA чи BC. */
  tsilaA?: string;
  tsilaB?: string;
  /** kut: на скільки рівних частин ділимо кожен відрізок (для доведення): [2, 3]. */
  chastyny?: number[];
  /** trykutnyk, trapetsiia: підписи паралельних відрізків — MN і AC (AD). */
  paralelni?: (string | undefined)[];
  /** Букви: trykutnyk — [A, B, C, M, N], trapetsiia — [A, B, C, D, M, N]. */
  litery?: string[];
}

const suma = (t: number[]) => t.reduce((a, x) => a + x, 0);
const mizh = (x: number, vid: number, do_: number) => Math.min(do_, Math.max(vid, x));

/** Де стоять точки поділу (частки від 0 до 1): у справжніх пропорціях, але жодна частка не менша за `min`. */
function chastky(t: number[], min: number): number[] {
  const v = t.map((x) => Math.max(x / suma(t), min));
  const vilne = 1 - suma(v.map((x) => (x === min ? min : 0)));
  const reshta = suma(v.filter((x) => x !== min));
  const pos = [0];
  for (const x of v) pos.push(pos[pos.length - 1] + (x === min ? min : (x * vilne) / reshta));
  return pos;
}

/** Нормаль до відрізка ab, що дивиться від точки `vid`. */
function normalVid(a: P, b: P, vid: P): P {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (m[0] - vid[0]) * n[0] + (m[1] - vid[1]) * n[1] < 0 ? [-n[0], -n[1]] : n;
}
/** Напис на відстані d від прямої: відступ залежить від нахилу, щоб текст (≈ 8 px на знак) не ліз на лінію. */
function napysZovni(m: P, n: P, t: string, d = 5, o: { k?: number; rozmir?: number; kursyv?: boolean } = {}) {
  const r = o.rozmir ?? 13;
  const z = d + Math.abs(n[0]) * t.length * r * 0.3 + (Math.abs(n[1]) * r) / 2;
  return napys([m[0] + n[0] * z, m[1] + n[1] * z], t, { k: 0, rozmir: r, ...o });
}
const mizhTochkamy = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pidpysVidrizka = (a: P, b: P, t: string | undefined, vid: P, d?: number) =>
  t ? napysZovni(mizhTochkamy(a, b, 0.5), normalVid(a, b, vid), t, d, { k: t === '?' ? 4 : 3 }) : '';

export function proportsiini(o: ProportsiiniOpts) {
  const { vyd = 'kut', a, b } = o;
  const [pA, pB] = [o.pidpysyA ?? [], o.pidpysyB ?? []];
  const n = a.length;
  const vidn = suma(b) / suma(a); // у скільки разів друга сторона довша за першу
  const vsi: P[] = [];
  let tilo = '';
  const vidomi: string[] = [];
  const znaiemo = (nazva: string, t?: string) => {
    if (t && t !== '?') vidomi.push(`${nazva} = ${t}`);
  };
  const zVidomymy = (opys: string) => `${opys}${vidomi.length ? `; ${vidomi.join(', ')}` : ''}.`;
  // Уся сторона — розмірною лінією із засічками, далі від сторони (з боку від точки `vid`), ніж підписи частин.
  const rozmirna = (p: P, q: P, t: string | undefined, d: number, nazvaVid: string, vid: P) => {
    if (!t) return;
    const nn = normalVid(p, q, vid);
    const zs = (x: P, k: number): P => [x[0] + nn[0] * k, x[1] + nn[1] * k];
    const [p1, q1] = [zs(p, d), zs(q, d)];
    const k = t === '?' ? 4 : 3;
    tilo += vidrizok(p1, q1, { k, tovshch: 1.6 }) + vidrizok(zs(p, d - 5), zs(p, d + 5), { k, tovshch: 1.6 }) + vidrizok(zs(q, d - 5), zs(q, d + 5), { k, tovshch: 1.6 });
    tilo += pidpysVidrizka(p1, q1, t, vid, 6);
    vsi.push(zs(p, d + 5), zs(q, d + 5));
    znaiemo(nazvaVid, t);
  };

  if (vyd === 'kut') {
    const vidO = o.vidO !== false;
    const LA = 230;
    const LB = LA * mizh(vidn, n > 2 ? 0.88 : 0.78, 1.12);
    const kut = (36 * Math.PI) / 180;
    const u: P = [Math.cos(kut), -Math.sin(kut)];
    const O: P = [0, 0];
    const vidstup = vidO ? 0 : 0.2; // від вершини до A₁, коли рахунок іде не від O
    const pos = chastky(a, 58 / (Math.min(LA, LB) * (1 - vidstup))).map((x) => vidstup + x * (1 - vidstup));
    const A = (t: number): P => [LA * t, 0];
    const B = (t: number): P => [u[0] * LB * t, u[1] * LB * t];
    const [kA, kB]: [P, P] = [[LA + 26, 0], [u[0] * (LB + 24), u[1] * (LB + 24)]];
    const seredyna: P = [LA * 0.6, -LA * 0.2]; // точка всередині кута — підписи ставимо від неї назовні
    vsi.push(O, kA, kB);
    tilo += vidrizok(O, kA, { tovshch: 2 }) + vidrizok(O, kB, { tovshch: 2 });
    const priama = (t: number, tonka = false) => {
      const [p, q] = [A(t), B(t)];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const d: P = [((q[0] - p[0]) / l) * 6, ((q[1] - p[1]) / l) * 6];
      return vidrizok([p[0] - d[0], p[1] - d[1]], [q[0] + d[0] / 2, q[1] + d[1] / 2], tonka ? { k: 2, tovshch: 1.2, shtrykh: true } : { k: 2, tovshch: 2.5 });
    };
    if (o.chastyny) {
      // Рівні частини: тонкі паралельні прямі й рисочки (на першій стороні — по одній, на другій — по дві).
      const m = suma(o.chastyny);
      const holovni = new Set(o.chastyny.map((_, i) => suma(o.chastyny!.slice(0, i + 1))));
      for (let i = 1; i < m; i++) if (!holovni.has(i)) tilo += priama(i / m, true);
      for (let i = 0; i < m; i++) tilo += rysky(A(i / m), A((i + 1) / m), 1) + rysky(B(i / m), B((i + 1) / m), 2);
    }
    const pershyi = vidO ? 1 : 0;
    for (let i = pershyi; i <= n; i++) tilo += priama(pos[i]);
    const nomer = (i: number) => (vidO ? i : i + 1);
    const nazva = (T: string, i: number) => (vidO && i === 0 ? 'O' : `${T}${nomer(i)}`);
    for (let i = 0; i < n; i++) {
      tilo += pidpysVidrizka(A(pos[i]), A(pos[i + 1]), pA[i], seredyna, 8);
      tilo += pidpysVidrizka(B(pos[i]), B(pos[i + 1]), pB[i], seredyna);
      znaiemo(`${nazva('A', i)}${nazva('A', i + 1)}`, pA[i]);
      znaiemo(`${nazva('B', i)}${nazva('B', i + 1)}`, pB[i]);
    }
    tilo += tochka(O) + napys([-12, 5], 'O', { k: 0, rozmir: 15, kursyv: true });
    for (let i = pershyi; i <= n; i++) {
      const [p, q] = [A(pos[i]), B(pos[i])];
      tilo += tochka(p) + tochka(q);
      tilo += napysZovni(p, [0, 1], `A${indeks(nomer(i))}`, 8, { rozmir: 14, kursyv: true });
      tilo += napysZovni([q[0] - 5, q[1] + 2], normalVid(O, q, seredyna), `B${indeks(nomer(i))}`, 5, { rozmir: 14, kursyv: true });
    }
    rozmirna(O, A(1), o.tsilaA, 34, `OA${n}`, seredyna);
    rozmirna(O, B(1), o.tsilaB, pB.some(Boolean) ? 44 : 32, `OB${n}`, seredyna);
    const priami = Array.from({ length: n + 1 - pershyi }, (_, i) => `A${nomer(i + pershyi)}B${nomer(i + pershyi)}`);
    return svgZaVmistom(zVidomymy(`Кут з вершиною O, його сторони перетинають паралельні прямі ${priami.join(', ')}`), tilo, vsi);
  }

  if (vyd === 'vulytsi') {
    const vys = 132;
    const y0 = 0;
    const pos = chastky(a, 0.32);
    // Нахил проспекту — зі справжньої довжини: довший іде навскіс сильніше. Перший хилиться ліворуч, другий — праворуч.
    const min = Math.min(1, vidn) / 0.97;
    const ziz = (l: number) => vys * mizh(Math.sqrt(Math.max(0, (l / min) ** 2 - 1)), 0.12, 0.75);
    const [d1, d2] = [ziz(1), ziz(vidn)];
    const x1 = 98 + d1;
    const x2 = x1 + 96;
    const A = (t: number): P => [x1 - d1 * t, y0 + vys * t];
    const B = (t: number): P => [x2 + d2 * t, y0 + vys * t];
    const W = x2 + d2 + 28;
    const VUL = ['вул. Садова', 'вул. Паркова', 'вул. Лісова'];
    pos.forEach((t, i) => {
      const y = y0 + vys * t;
      tilo += `<rect x="0" y="${(y - 9).toFixed(1)}" width="${W.toFixed(1)}" height="18" rx="3" fill="var(--ill-line)" fill-opacity="0.28"/>`;
      tilo += napys([42, y], VUL[i], { k: 0, rozmir: 12 });
      vsi.push([0, y - 9], [W, y + 9]);
    });
    for (const [T, pidpysy] of [[A, pA], [B, pB]] as const) {
      const [p, q] = [T(-0.12), T(1.12)];
      tilo += vidrizok(p, q, { tovshch: 9, k: 1 }).replace('stroke-width', 'stroke-opacity="0.28" stroke-width');
      tilo += vidrizok(T(0), T(1), { k: 1, tovshch: 3 });
      vsi.push(p, q);
      for (let i = 0; i < n; i++) tilo += pidpysVidrizka(T(pos[i]), T(pos[i + 1]), pidpysy[i], [T(0.5)[0] - 100, T(0.5)[1]], 8);
      for (const t of pos) tilo += tochka(T(t));
    }
    tilo += napys([A(-0.12)[0], -30], 'просп. Миру', { k: 1, rozmir: 12 }) + napys([B(-0.12)[0], -30], 'просп. Науки', { k: 1, rozmir: 12 });
    for (const [nazva, t] of [['Миру', pA], ['Науки', pB]] as const) t.forEach((x, i) => znaiemo(`на проспекті ${nazva} від ${['Садової до Паркової', 'Паркової до Лісової'][i]}`, x));
    return svgZaVmistom(zVidomymy('Три паралельні вулиці — Садова, Паркова й Лісова — перетинають два проспекти: Миру й Науки'), tilo, vsi);
  }

  // Трикутник або трапеція з прямою, паралельною основі.
  const trap = vyd === 'trapetsiia';
  const lit = o.litery ?? (trap ? ['A', 'B', 'C', 'D', 'M', 'N'] : ['A', 'B', 'C', 'M', 'N']);
  let v: P[]; // трикутник: A, B, C; трапеція: A, B, C, D
  if (trap) {
    const h = 135;
    const min = Math.min(1, vidn) / 0.95;
    const ziz = (l: number) => h * mizh(Math.sqrt(Math.max(0, (l / min) ** 2 - 1)), 0.1, 0.9);
    v = [[0, h], [ziz(1), 0], [ziz(1) + 85, 0], [ziz(1) + 85 + ziz(vidn), h]];
  } else {
    const [p, q] = o.ac ? [suma(a), suma(b)] : [1, mizh(vidn, 0.75, 1.33)];
    const c = o.ac ?? Math.sqrt(p * p + q * q - 2 * p * q * Math.cos((62 * Math.PI) / 180));
    const x = (p * p - q * q + c * c) / (2 * c);
    const h = Math.sqrt(p * p - x * x);
    const m = Math.min(150 / h, 205 / c);
    v = [[0, h * m], [x * m, 0], [c * m, h * m]];
  }
  const C = tsentr(v);
  const [vA, vB] = [v[0], v[1]];
  const [zB, zC] = trap ? [v[2], v[3]] : [v[1], v[2]]; // друга сторона: від верхньої вершини до нижньої
  const korotsha = Math.min(Math.hypot(vA[0] - vB[0], vA[1] - vB[1]), Math.hypot(zC[0] - zB[0], zC[1] - zB[1]));
  const pos = chastky(a, 50 / korotsha);
  const [M, N] = [mizhTochkamy(vB, vA, pos[1]), mizhTochkamy(zB, zC, pos[1])];
  vsi.push(...v);
  // Стрілочка паралельного відрізка з підписом стоїть ближче до його початку, щоб не торкатися цифр.
  const strilkaPara = (p: P, q: P, pidpys?: string) => strilka(p, pidpys ? mizhTochkamy(p, q, 0.55) : q);
  tilo += kontur(v, 1) + vidrizok(M, N, { k: 2, tovshch: 3 }) + strilkaPara(M, N, o.paralelni?.[0]) + strilkaPara(vA, zC, o.paralelni?.[1]) + (trap ? strilka(vB, zB) : '');
  tilo += pidpysVidrizka(vB, M, pA[0], C) + pidpysVidrizka(M, vA, pA[1], C) + pidpysVidrizka(zB, N, pB[0], C) + pidpysVidrizka(N, zC, pB[1], C);
  if (!trap) {
    rozmirna(vB, vA, o.tsilaA, pA.some(Boolean) ? 46 : 30, lit[1] + lit[0], C);
    rozmirna(zB, zC, o.tsilaB, pB.some(Boolean) ? 46 : 30, lit[1] + lit[2], C);
  }
  if (o.paralelni?.[0]) tilo += pidpysVidrizka(mizhTochkamy(M, N, 0.2), N, o.paralelni[0], [C[0], -999], 5);
  if (o.paralelni?.[1]) tilo += pidpysVidrizka(vA, zC, o.paralelni[1], C, 6);
  v.forEach((p, i) => {
    const l = Math.hypot(p[0] - C[0], p[1] - C[1]);
    tilo += napys([p[0] + ((p[0] - C[0]) / l) * 14, p[1] + ((p[1] - C[1]) / l) * 14], lit[i], { k: 0, rozmir: 15, kursyv: true });
  });
  const [lM, lN] = lit.slice(-2);
  tilo += tochka(M) + tochka(N) + napysZovni(M, normalVid(vA, vB, C), lM, 8, { rozmir: 15, kursyv: true }) + napysZovni(N, normalVid(zB, zC, C), lN, 7, { rozmir: 15, kursyv: true });
  const [lA, lB, lC, lD] = lit;
  const [verkh2, nyz2] = trap ? [lC, lD] : [lB, lC];
  znaiemo(lB + lM, pA[0]);
  znaiemo(lM + lA, pA[1]);
  znaiemo(verkh2 + lN, pB[0]);
  znaiemo(lN + nyz2, pB[1]);
  znaiemo(lM + lN, o.paralelni?.[0]);
  znaiemo(lA + nyz2, o.paralelni?.[1]);
  const figura = trap ? `Трапеція ${lA}${lB}${lC}${lD} з основами ${lA}${lD} і ${lB}${lC}` : `Трикутник ${lA}${lB}${lC}`;
  return svgZaVmistom(zVidomymy(`${figura}, пряма ${lM}${lN} паралельна ${lA}${nyz2}`), tilo, vsi);
}
