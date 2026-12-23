// Малюнки чотирикутників для тем і тренажерів 8 класу: вершини ABCD, діагоналі, кути з дугами й підписами
// (зокрема кут, більший за 180°, у неопуклого), підписи сторін, поділ діагоналлю на два трикутники.
// Повертає SVG-рядок: його вставляють і компонент Chotyrykutnyk, і тренажери (поле `malunok`).
// Невідоме підписуємо «?», тож малюнок не видає відповідь.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, duga, kontur, litera, napys, pidpysStorony, priamyi, rysky, seredyna, svg, tochka, vidrizok } from './trykutnyky.ts';

export type FormaChotyrykutnyka =
  | 'dovilnyi'
  | 'neopuklyi'
  | 'opuklyi2'
  | 'paralelohram'
  | 'priamokutnyk'
  | 'romb'
  | 'kvadrat'
  | 'trapetsiia'
  | 'rivnobichna'
  | 'priamokutna';

/** Одиничні координати (y — донизу), вершини A, B, C, D по колу. */
const FORMY: Record<FormaChotyrykutnyka, P[]> = {
  dovilnyi: [[0, 1], [0.18, 0.12], [1.05, 0], [1.3, 0.95]],
  opuklyi2: [[0, 0.8], [0.45, 0], [1.3, 0.3], [0.95, 1.05]],
  neopuklyi: [[0, 1], [0.55, 0], [1.1, 1], [0.55, 0.62]],
  paralelohram: [[0, 0.8], [0.4, 0], [1.5, 0], [1.1, 0.8]],
  priamokutnyk: [[0, 1], [0, 0], [1.6, 0], [1.6, 1]],
  // Ромб «лежить», а не стоїть на вершині; гострий кут 60°, усі сторони рівні.
  romb: [[0, 0.8], [0.8 / Math.tan(Math.PI / 3), 0], [0.8 / Math.tan(Math.PI / 3) + 0.8 / Math.sin(Math.PI / 3), 0], [0.8 / Math.sin(Math.PI / 3), 0.8]],
  kvadrat: [[0, 1], [0, 0], [1, 0], [1, 1]],
  // Трапеції: основи AD (нижня, більша) і BC (верхня).
  trapetsiia: [[0, 1], [0.32, 0], [1.08, 0], [1.6, 1]],
  rivnobichna: [[0, 1], [0.45, 0], [1.15, 0], [1.6, 1]],
  priamokutna: [[0, 1], [0, 0], [0.95, 0], [1.6, 1]],
};

export interface ChotyrykutnykOpts {
  forma?: FormaChotyrykutnyka;
  /** Свої вершини (y — донизу) замість форми. */
  tochky?: P[];
  /** Назви вершин, за замовчуванням A, B, C, D. */
  bukvy?: [string, string, string, string];
  /** Діагоналі за номерами вершин: [0, 2] — AC, [1, 3] — BD. */
  diahonali?: [number, number][];
  /** Діагоналі пунктиром. */
  shtrykh?: boolean;
  /** Підписи кутів при вершинах 0..3 ('' — без дуги). '?' — шуканий кут. */
  kuty?: (string | undefined)[];
  /** Підписи сторін 0..3: AB, BC, CD, DA. */
  storony?: (string | undefined)[];
  /** Розбити діагоналлю AC на два трикутники різного кольору з дугами їхніх кутів. */
  rozbyttia?: boolean;
  /** Рисочки рівних сторін 0..3 (AB, BC, CD, DA): скільки рисочок. */
  rysky?: number[];
  /** Стрілочки паралельних сторін 0..3: скільки стрілочок (однакова кількість — паралельні). */
  strilky?: number[];
  /** Точка перетину діагоналей з цією назвою (діагоналі AC і BD малюються самі). */
  peretyn?: string;
  /** Рисочки на половинах діагоналей: [для AO і OC, для BO і OD]. */
  ryskyDiahonalei?: [number, number];
  /** Підписи половин діагоналей: [AO, OC, BO, OD] ('?' — шукане). */
  pidpysyDiahonalei?: (string | undefined)[];
  /** Трапеція з діагоналями (`peretyn`): зафарбувати подібні трикутники BOC і DOA й позначити дугами їхні рівні кути. */
  podibni?: boolean;
  /**
   * Відрізок з вершини до точки на протилежній стороні: [вершина, сторона, частка від її початку, назва точки,
   * висота?]. Якщо п'ятий елемент true — біля основи відрізка ставимо квадратик прямого кута (висота).
   */
  vidrizok?: [number, number, number, string] | [number, number, number, string, boolean];
  /** Квадратики прямих кутів при вершинах (номери 0..3). */
  priami?: number[];
  /** Квадратик прямого кута в точці перетину діагоналей (потрібен `peretyn`). */
  priamyiO?: boolean;
  /** Дуга кута між діагоналями (кут між OA і OB) з підписом, наприклад 'φ' (потрібен `peretyn`). */
  kutO?: string;
  /** Діагональ ділить кут при вершині 0..3 на дві половини: скільки дуг у кожної (однаково — рівні половини). */
  polovynyKutiv?: number[];
  /**
   * Середня лінія трапеції: назви середин бічних сторін AB і CD, наприклад ['M', 'N']. Половини AB позначено
   * однією рисочкою, половини CD — двома.
   */
  serednia?: [string, string];
  /** Підпис середньої лінії ('?' — шукана). */
  pidpysSerednoi?: string;
  /** Діагональ AC перетинає середню лінію в точці з цією назвою. */
  diahonalSerednoi?: string;
  /** Підписи частин середньої лінії, на які її ділить діагональ: [від M до точки, від точки до N]. */
  pidpysyChastyn?: (string | undefined)[];
  W?: number;
  H?: number;
}

const f = (v: number) => v.toFixed(1);
const riz = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const odyn = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const cross = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];

/** Точка перетину діагоналей AC і BD. */
function peretynDiahonalei(t: P[]): P {
  const [a, c, b, d] = [t[0], t[2], t[1], t[3]];
  const r = riz(c, a);
  const q = riz(d, b);
  const k = cross(riz(b, a), q) / cross(r, q);
  return [a[0] + r[0] * k, a[1] + r[1] * k];
}

/** n стрілочок «>» на стороні ab (у частці `de` від a) — позначка паралельних сторін. */
function strilky(a: P, b: P, n: number, de = 0.5): string {
  // Стрілочки на паралельних сторонах дивляться в один бік: праворуч (або вгору, якщо сторона вертикальна).
  let u = odyn(riz(b, a));
  if (u[0] < -1e-9 || (Math.abs(u[0]) < 1e-9 && u[1] > 0)) u = [-u[0], -u[1]];
  const nrm: P = [-u[1], u[0]];
  const m: P = [a[0] + (b[0] - a[0]) * de, a[1] + (b[1] - a[1]) * de];
  let d = '';
  for (let i = 0; i < n; i++) {
    const s = (i - (n - 1) / 2) * 6 + 3;
    const v: P = [m[0] + u[0] * s, m[1] + u[1] * s];
    d += `M ${f(v[0] - u[0] * 6 + nrm[0] * 5)} ${f(v[1] - u[1] * 6 + nrm[1] * 5)} L ${f(v[0])} ${f(v[1])} L ${f(v[0] - u[0] * 6 - nrm[0] * 5)} ${f(v[1] - u[1] * 6 - nrm[1] * 5)} `;
  }
  return `<path d="${d}" fill="none" stroke="var(--ill-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Площа зі знаком (y — донизу): знак показує напрям обходу. */
const ploshchaZiZnakom = (t: P[]) => t.reduce((s, p, i) => s + cross(p, t[(i + 1) % t.length]), 0) / 2;

/** Внутрішній кут многокутника при вершині i, у градусах. */
export function vnutrishniiKut(t: P[], i: number) {
  const n = t.length;
  const [p, v, q] = [t[(i + n - 1) % n], t[i], t[(i + 1) % n]];
  const [a, b] = [odyn(riz(p, v)), odyn(riz(q, v))];
  const malyi = (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180) / Math.PI;
  const opuklyi = Math.sign(cross(riz(v, p), riz(q, v))) === Math.sign(ploshchaZiZnakom(t));
  return opuklyi ? malyi : 360 - malyi;
}

/** Дуга внутрішнього кута при вершині v між напрямками на p і q (зокрема більшого за 180°), з підписом. */
export function dugaKuta(t: P[], i: number, j: number, k: number, o: { kolir: number; r: number; pidpys?: string; zalyvka?: boolean; vel?: boolean }) {
  const [v, p, q] = [t[i], t[j], t[k]];
  const [a, b] = [odyn(riz(p, v)), odyn(riz(q, v))];
  const vel = !!o.vel; // кут більший за 180° — дуга йде довшим шляхом
  const malyiSweep = cross(a, b) > 0 ? 1 : 0;
  const sweep = vel ? 1 - malyiSweep : malyiSweep;
  const kolir = `var(--ill-${o.kolir})`;
  const [p1, p2]: P[] = [[v[0] + a[0] * o.r, v[1] + a[1] * o.r], [v[0] + b[0] * o.r, v[1] + b[1] * o.r]];
  let s = '';
  if (o.zalyvka !== false) s += `<path d="M ${f(v[0])} ${f(v[1])} L ${f(p1[0])} ${f(p1[1])} A ${o.r} ${o.r} 0 ${vel ? 1 : 0} ${sweep} ${f(p2[0])} ${f(p2[1])} Z" fill="${kolir}" fill-opacity="0.22" stroke="none"/>`;
  s += `<path d="M ${f(p1[0])} ${f(p1[1])} A ${o.r} ${o.r} 0 ${vel ? 1 : 0} ${sweep} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${kolir}" stroke-width="2"/>`;
  if (o.pidpys) {
    let bis = odyn([a[0] + b[0], a[1] + b[1]]);
    if (vel) bis = [-bis[0], -bis[1]];
    const d = vel ? o.r + 9 : o.r + 16;
    s += napys([v[0] + bis[0] * d, v[1] + bis[1] * d], o.pidpys, { k: o.kolir });
  }
  return s;
}

export function chotyrykutnyk(o: ChotyrykutnykOpts = {}) {
  const W = o.W ?? 280;
  const H = o.H ?? 200;
  const syri = o.tochky ?? FORMY[o.forma ?? 'dovilnyi'];
  const bukvy = o.bukvy ?? ['A', 'B', 'C', 'D'];
  // Масштаб: вміщаємо в рамку з полями.
  const xs = syri.map((p) => p[0]);
  const ys = syri.map((p) => p[1]);
  const pole = 34;
  const s = Math.min((W - 2 * pole) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * pole) / (Math.max(...ys) - Math.min(...ys)));
  const x0 = (W - (Math.max(...xs) - Math.min(...xs)) * s) / 2 - Math.min(...xs) * s;
  const y0 = (H - (Math.max(...ys) - Math.min(...ys)) * s) / 2 - Math.min(...ys) * s;
  const t: P[] = syri.map(([x, y]) => [x0 + x * s, y0 + y * s]);
  const tsentr: P = [t.reduce((a, p) => a + p[0], 0) / 4, t.reduce((a, p) => a + p[1], 0) / 4];

  let tilo = '';
  const neopuklyi = t.some((_, i) => vnutrishniiKut(t, i) > 180);
  const opys = [`Чотирикутник ${bukvy.join('')}${neopuklyi ? ' (неопуклий)' : ''}`];
  if (o.rozbyttia) {
    tilo += kontur([t[0], t[1], t[2]], 1) + kontur([t[0], t[2], t[3]], 3);
    tilo += dugaKuta(t, 1, 0, 2, { kolir: 1, r: 20 }) + dugaKuta(t, 0, 1, 2, { kolir: 1, r: 26 }) + dugaKuta(t, 2, 0, 1, { kolir: 1, r: 26 });
    tilo += dugaKuta(t, 3, 2, 0, { kolir: 3, r: 20 }) + dugaKuta(t, 0, 2, 3, { kolir: 3, r: 26 }) + dugaKuta(t, 2, 3, 0, { kolir: 3, r: 26 });
    opys.push(`діагональ ${bukvy[0]}${bukvy[2]} ділить його на трикутники ${bukvy[0]}${bukvy[1]}${bukvy[2]} і ${bukvy[0]}${bukvy[2]}${bukvy[3]}`);
  } else tilo += kontur(t, 1);
  for (const [i, j] of o.diahonali ?? []) {
    tilo += vidrizok(t[i], t[j], { k: 2, shtrykh: o.shtrykh ?? true, tovshch: 2 });
  }
  if (o.diahonali?.length) opys.push(`діагоналі ${o.diahonali.map(([i, j]) => bukvy[i] + bukvy[j]).join(' і ')}`);
  if (o.peretyn) {
    const O = peretynDiahonalei(t);
    const shtrykh = o.shtrykh ?? false;
    if (o.podibni) {
      tilo += kontur([t[1], O, t[2]], 3) + kontur([t[3], O, t[0]], 3);
      tilo += duga(t[1], t[2], O, { n: 1, k: 4, r: 20 }) + duga(t[3], O, t[0], { n: 1, k: 4, r: 20 });
      tilo += duga(t[2], t[1], O, { n: 2, k: 4, r: 20 }) + duga(t[0], O, t[3], { n: 2, k: 4, r: 20 });
      opys.push(`трикутники ${bukvy[1]}${o.peretyn}${bukvy[2]} і ${bukvy[3]}${o.peretyn}${bukvy[0]} зафарбовано; рівні кути: ${bukvy[1]} і ${bukvy[3]}, ${bukvy[2]} і ${bukvy[0]} цих трикутників`);
    }
    tilo += vidrizok(t[0], t[2], { k: 2, shtrykh, tovshch: 2 }) + vidrizok(t[1], t[3], { k: 2, shtrykh, tovshch: 2 });
    const [r1, r2] = o.ryskyDiahonalei ?? [0, 0];
    tilo += rysky(t[0], O, r1, 2) + rysky(O, t[2], r1, 2) + rysky(t[1], O, r2, 2) + rysky(O, t[3], r2, 2);
    const polovyny: [P, P][] = [[t[0], O], [O, t[2]], [t[1], O], [O, t[3]]];
    const nazvy = [`${bukvy[0]}${o.peretyn}`, `${o.peretyn}${bukvy[2]}`, `${bukvy[1]}${o.peretyn}`, `${o.peretyn}${bukvy[3]}`];
    (o.pidpysyDiahonalei ?? []).forEach((pidpys, i) => {
      if (!pidpys) return;
      const [a, b] = polovyny[i];
      // Підпис збоку від половини діагоналі — у бік вершини, що лежить далі від неї.
      const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const u = odyn(riz(b, a));
      let n: P = [-u[1], u[0]];
      // Трапеція з подібними трикутниками: підписи AC — дзеркально до підписів BD, бо біля BC і AB для них замало місця.
      const vershyna = t[i >= 2 ? 0 : o.podibni ? 3 : 1];
      if ((vershyna[0] - m[0]) * n[0] + (vershyna[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]];
      // На зафарбованих трикутниках відступ залежить від довжини підпису, щоб він не ліг на діагональ.
      const z = o.podibni ? 6 + Math.abs(n[0]) * pidpys.length * 3.8 + Math.abs(n[1]) * 6.5 : 12;
      tilo += napys([m[0] + n[0] * z, m[1] + n[1] * z], pidpys, { k: pidpys === '?' ? 4 : 2, rozmir: 13 });
      if (pidpys !== '?') opys.push(`${nazvy[i]} = ${pidpys}`);
    });
    tilo += tochka(O);
    // Назва точки — між половинами OA і OD, щоб не лягла на діагональ.
    const kudy = odyn([odyn(riz(t[0], O))[0] + odyn(riz(t[3], O))[0], odyn(riz(t[0], O))[1] + odyn(riz(t[3], O))[1]]);
    tilo += napys([O[0] + kudy[0] * 15, O[1] + kudy[1] * 15 + 4], o.peretyn, { k: 0, rozmir: 15, kursyv: true });
    opys.push(`діагоналі ${bukvy[0]}${bukvy[2]} і ${bukvy[1]}${bukvy[3]} перетинаються в точці ${o.peretyn}`);
  }
  (o.strilky ?? []).forEach((n, i) => {
    if (n) tilo += strilky(t[i], t[(i + 1) % 4], n, (o.rysky ?? [])[i] || (o.storony ?? [])[i] ? 0.3 : 0.5);
  });
  (o.rysky ?? []).forEach((n, i) => {
    if (n) tilo += rysky(t[i], t[(i + 1) % 4], n, 0);
  });
  (o.polovynyKutiv ?? []).forEach((n, i) => {
    if (!n) return;
    const [p, q, d] = [t[(i + 3) % 4], t[(i + 1) % 4], t[(i + 2) % 4]];
    if (!o.peretyn) tilo += vidrizok(t[i], d, { k: 2, tovshch: 2 });
    tilo += duga(t[i], p, d, { n, k: 3, r: 24 }) + duga(t[i], d, q, { n, k: 3, r: 24 });
  });
  if (o.polovynyKutiv?.some(Boolean)) {
    opys.push(`діагональ ділить навпіл кути ${(o.polovynyKutiv ?? []).map((n, i) => (n ? bukvy[i] : '')).filter(Boolean).join(', ')}`);
  }
  for (const i of o.priami ?? []) tilo += priamyi(t[i], t[(i + 3) % 4], t[(i + 1) % 4], 2);
  if (o.priami?.length) opys.push(`прямі кути при вершинах ${o.priami.map((i) => bukvy[i]).join(', ')}`);
  if (o.kutO && o.peretyn) {
    const O = peretynDiahonalei(t);
    tilo += duga(O, t[0], t[1], { k: 3, r: 18, pidpys: o.kutO });
    if (o.kutO !== '?') opys.push(`кут між діагоналями ${o.kutO}`);
  }
  if (o.priamyiO && o.peretyn) {
    const O = peretynDiahonalei(t);
    tilo += priamyi(O, t[2], t[3], 2);
    opys.push('діагоналі перпендикулярні');
  }
  if (o.vidrizok) {
    const [v, st, ch, nazva, vysota] = o.vidrizok;
    const [a, b] = [t[st], t[(st + 1) % 4]];
    const K: P = [a[0] + (b[0] - a[0]) * ch, a[1] + (b[1] - a[1]) * ch];
    tilo += vidrizok(t[v], K, { k: 3, tovshch: 2 }) + tochka(K);
    if (vysota) tilo += priamyi(K, t[v], b, 3);
    tilo += litera(K, nazva, tsentr);
    opys.push(vysota ? `висота ${bukvy[v]}${nazva}` : `відрізок ${bukvy[v]}${nazva}`);
  }
  if (o.rozbyttia) tilo += vidrizok(t[0], t[2], { k: 0, tovshch: 2 });
  const vidomi: string[] = [];
  if (o.serednia) {
    const [nM, nN] = o.serednia;
    const M = seredyna(t[0], t[1]);
    const N = seredyna(t[2], t[3]);
    tilo += rysky(t[0], M, 1, 0) + rysky(M, t[1], 1, 0) + rysky(t[2], N, 2, 0) + rysky(N, t[3], 2, 0);
    let K: P | null = null;
    if (o.diahonalSerednoi) {
      tilo += vidrizok(t[0], t[2], { k: 2, shtrykh: true, tovshch: 2 });
      // Перетин AC з MN: M + (N − M) · s.
      const [r, q] = [riz(N, M), riz(t[2], t[0])];
      const s = cross(riz(t[0], M), q) / cross(r, q);
      K = [M[0] + r[0] * s, M[1] + r[1] * s];
    }
    tilo += vidrizok(M, N, { k: 3, tovshch: 3 }) + tochka(M) + tochka(N);
    tilo += litera(M, nM, tsentr) + litera(N, nN, tsentr);
    opys.push(`середня лінія ${nM}${nN}`);
    if (o.pidpysSerednoi) {
      const m = seredyna(M, N);
      tilo += napys([m[0], m[1] - 11], o.pidpysSerednoi, { k: o.pidpysSerednoi === '?' ? 4 : 3 });
      if (o.pidpysSerednoi !== '?') vidomi.push(`${nM}${nN} = ${o.pidpysSerednoi}`);
    }
    if (K && o.diahonalSerednoi) {
      const k = o.diahonalSerednoi;
      tilo += tochka(K);
      // Назва точки — з боку від діагоналі, де лежить N (праворуч і нижче).
      const u = odyn(riz(t[2], t[0]));
      let n: P = [-u[1], u[0]];
      if ((N[0] - K[0]) * n[0] + (N[1] - K[1]) * n[1] < 0) n = [-n[0], -n[1]];
      tilo += napys([K[0] + n[0] * 15, K[1] + n[1] * 15], k, { k: 0, rozmir: 15, kursyv: true });
      // Частину MK підписуємо над лінією, KN — під нею: діагональ іде з лівого нижнього кута в правий верхній.
      const [p1, p2] = o.pidpysyChastyn ?? [];
      if (p1) {
        const m = seredyna(M, K);
        tilo += napys([m[0], m[1] - 11], p1, { k: p1 === '?' ? 4 : 3, rozmir: 13 });
        if (p1 !== '?') vidomi.push(`${nM}${k} = ${p1}`);
      }
      if (p2) {
        const m = seredyna(K, N);
        tilo += napys([m[0] + 4, m[1] + 12], p2, { k: p2 === '?' ? 4 : 3, rozmir: 13 });
        if (p2 !== '?') vidomi.push(`${k}${nN} = ${p2}`);
      }
      opys.push(`діагональ ${bukvy[0]}${bukvy[2]} перетинає її в точці ${k}`);
    }
  }
  (o.kuty ?? []).forEach((pidpys, i) => {
    if (!pidpys) return;
    tilo += dugaKuta(t, i, (i + 3) % 4, (i + 1) % 4, { kolir: pidpys === '?' ? 4 : 2, r: 22, pidpys, vel: vnutrishniiKut(t, i) > 180 });
    if (pidpys !== '?') vidomi.push(`кут ${bukvy[i]} = ${pidpys}`);
  });
  (o.storony ?? []).forEach((pidpys, i) => {
    if (!pidpys) return;
    tilo += pidpysStorony(t[i], t[(i + 1) % 4], pidpys, tsentr);
    if (pidpys !== '?') vidomi.push(`${bukvy[i]}${bukvy[(i + 1) % 4]} = ${pidpys}`);
  });
  t.forEach((p, i) => {
    tilo += tochka(p);
    // Букву ставимо назовні: від сусідніх вершин, а в неопуклої вершини — у бік кута, більшого за 180°.
    const [a, b] = [odyn(riz(t[(i + 3) % 4], p)), odyn(riz(t[(i + 1) % 4], p))];
    let nazovni = odyn([-(a[0] + b[0]), -(a[1] + b[1])]);
    if (vnutrishniiKut(t, i) > 180) nazovni = [-nazovni[0], -nazovni[1]];
    tilo += litera(p, bukvy[i], [p[0] - nazovni[0], p[1] - nazovni[1]]);
  });
  if (vidomi.length) opys.push(vidomi.join(', '));
  return svg(W, H, opys.join('; '), tilo);
}
