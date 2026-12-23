// Площі фігур (8 клас, § 22–25): фігура за точками у справжньому масштабі, висоти з прямими кутами (зокрема на продовження
// сторони), підписи сторін і висот, зафарбовані частини, сітка з одиничних квадратів, стрілка «перекласти».
//   fihura         — будь-яка фігура за названими точками (назва — одна буква, y — угору);
//   paralelohram   — паралелограм за сторонами й висотою; висоти до обох сторін, висота поза фігурою;
//   pereklasty     — чому S = a · h: трикутник з одного боку паралелограма переходить на другий, виходить прямокутник;
//   mizParalelnymy — кілька паралелограмів чи трикутників зі спільною основою між двома паралельними прямими;
//   sharnir        — рамка з планок: ті самі сторони, а висота й площа менші;
//   trykutnyk      — трикутник за основою, висотою й відступом, з медіаною;
//   podvoity       — два однакові трикутники (трапеції) складають паралелограм;
//   diahonali      — ромб (чи чотирикутник з перпендикулярними діагоналями) у прямокутнику d₁ × d₂;
//   trapetsiia     — трапеція з висотами, середньою лінією, діагоналлю; trapetsiiaVPriamokutnyk — чому S = m · h;
//   priamokutnyk   — прямокутник чи квадрат з підписами сторін і діагоналі;
//   kutova         — фігура у формі літери Г, розрізана на два прямокутники;
//   naKlityntsi    — кілька фігур на спільній сітці з підписами.
// Повертає SVG-рядок: його вставляють і компонент Ploshcha, і тренажери (поле `malunok`). Невідоме — '?', тож малюнок не видає
// відповідь. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Ramka, bukvaNazovni, nakryvaie, perekhodyt, ramka, rozstavyty } from './pidpysy.ts';
import { type P, napys, priamyi, proektsiia, rysky, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
/** Чи перетинаються відрізки ab і cd. */
function peretyn([a, b]: [P, P], [c, d]: [P, P]) {
  const bik = (p: P, q: P, r: P) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return bik(a, b, c) !== bik(a, b, d) && bik(c, d, a) !== bik(c, d, b);
}

/** Дві зовнішні сторони квадратика прямого кута при вершині v (як у priamyi): на них не має лягати підпис. */
function kvadratyk(v: P, a: P, b: P): [P, P][] {
  const [u, w] = [a, b].map((p) => { const l = Math.hypot(p[0] - v[0], p[1] - v[1]) || 1; return [((p[0] - v[0]) / l) * 11, ((p[1] - v[1]) / l) * 11]; });
  const rih: P = [v[0] + u[0] + w[0], v[1] + u[1] + w[1]];
  return [[[v[0] + u[0], v[1] + u[1]], rih], [rih, [v[0] + w[0], v[1] + w[1]]]];
}

export interface VysotaMal {
  /** З якої точки. */
  z: string;
  /** До якої сторони — дві букви. */
  na: string;
  /** Буква основи висоти. */
  o: string;
  pidpys?: string;
  /** Підпис — біля нижньої половини висоти: посередині її перетинає середня лінія зі своїм підписом. */
  nyz?: boolean;
  /** Колір (типово 2). */
  k?: number;
}
export interface FihuraOpts {
  /** Точки: назва — одна буква, координати — у сантиметрах (чи в клітинках), y — угору. */
  tochky: Record<string, P>;
  /** Контури: букви вершин по колу. `k` — колір, `shtrykh` — пунктиром, `bez` — без заливки. */
  kontury: { v: string; k?: number; shtrykh?: boolean; bez?: boolean }[];
  /** Зафарбовані частини без контуру. */
  zalyti?: { v: string; k: number; op?: number }[];
  vysoty?: VysotaMal[];
  linii?: { v: string; k?: number; shtrykh?: boolean; tovshch?: number }[];
  /** Прямі кути: вершина і точки на сторонах — 'HBA'. */
  priami?: string[];
  /** Підписи відрізків: дві букви кінців → текст ('?' — шукане). */
  pidpysy?: Record<string, string>;
  /** Які підписи поставити на розмірну лінію збоку (для сторони з основою висоти це робиться само). */
  rozmirni?: string[];
  /** Рисочки рівних відрізків: дві букви → скільки. */
  rysky?: Record<string, number>;
  /** Які точки підписати буквами (типово всі, '' — жодної). */
  bukvy?: string;
  /**
   * Написи всередині: центр (у тих самих одиницях) або букви частини, у центрі якої стоїть напис; `zsuv` — ще зсунути на стільки
   * пікселів управо й униз.
   */
  nadpysy?: { v?: string; p?: P; t: string; k?: number; rozmir?: number; zsuv?: P }[];
  /** Сітка з одиничних квадратів: [x0, y0, x1, y1]; `krok` — сторона клітинки (типово 1). */
  sitka?: [number, number, number, number];
  krok?: number;
  /** Стрілка «перекласти» дугою від точки до точки. */
  strilka?: [P, P];
  /** Опис для тих, хто не бачить малюнка. */
  opys: string;
  shyryna?: number;
  vysota?: number;
}

function namaliuvaty(o: FihuraOpts) {
  // Основи висот — проєкції; якщо основа поза стороною, сторону продовжуємо пунктиром.
  const t: Record<string, P> = { ...o.tochky };
  const prodovzhennia: [P, P][] = [];
  for (const v of o.vysoty ?? []) {
    const [a, b] = [t[v.na[0]], t[v.na[1]]];
    const h = proektsiia(t[v.z], a, b);
    t[v.o] = h;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const de = ((h[0] - a[0]) * (b[0] - a[0]) + (h[1] - a[1]) * (b[1] - a[1])) / l; // відстань від a до основи вздовж сторони
    if (de < -1e-9) prodovzhennia.push([a, h]);
    if (de > l + 1e-9) prodovzhennia.push([b, h]);
  }
  const usi = [...Object.values(t), ...(o.sitka ? ([[o.sitka[0], o.sitka[1]], [o.sitka[2], o.sitka[3]]] as P[]) : [])];
  const [xs, ys] = [usi.map((p) => p[0]), usi.map((p) => p[1])];
  const m = Math.min((o.shyryna ?? 250) / (Math.max(...xs) - Math.min(...xs)), (o.vysota ?? 170) / (Math.max(...ys) - Math.min(...ys)));
  const [x0, y1] = [Math.min(...xs), Math.max(...ys)];
  const na = ([x, y]: P): P => [(x - x0) * m, (y1 - y) * m];
  const q: Record<string, P> = Object.fromEntries(Object.entries(t).map(([l, p]) => [l, na(p)]));
  const shliakh = (v: string) => [...v].map((l, i) => `${i ? 'L' : 'M'} ${f(q[l][0])} ${f(q[l][1])}`).join(' ') + ' Z';

  let s = '';
  if (o.sitka) {
    const [a, b, c, d] = o.sitka;
    const krok = o.krok ?? 1;
    for (let x = a; x <= c + 1e-9; x += krok) s += `<line x1="${f(na([x, b])[0])}" y1="${f(na([x, b])[1])}" x2="${f(na([x, d])[0])}" y2="${f(na([x, d])[1])}" stroke="var(--ill-line)" stroke-width="0.8" opacity="0.55"/>`;
    for (let y = b; y <= d + 1e-9; y += krok) s += `<line x1="${f(na([a, y])[0])}" y1="${f(na([a, y])[1])}" x2="${f(na([c, y])[0])}" y2="${f(na([c, y])[1])}" stroke="var(--ill-line)" stroke-width="0.8" opacity="0.55"/>`;
  }
  for (const z of o.zalyti ?? []) s += `<path d="${shliakh(z.v)}" fill="var(--ill-${z.k})" fill-opacity="${z.op ?? 0.28}" stroke="none"/>`;
  const linii: [P, P][] = [];
  for (const { v, k = 1, shtrykh, bez } of o.kontury) {
    s += `<path d="${shliakh(v)}" fill="${bez ? 'none' : `var(--ill-${k})`}" fill-opacity="${bez ? 0 : 0.1}" stroke="var(--ill-${k})" stroke-width="${shtrykh ? 2 : 2.5}" stroke-linejoin="round"${shtrykh ? ' stroke-dasharray="6 5"' : ''}/>`;
    [...v].forEach((l, i) => linii.push([q[l], q[v[(i + 1) % v.length]]]));
  }
  for (const [a, b] of prodovzhennia) {
    // Трохи далі за основу висоти, щоб було видно, що це продовження сторони.
    const [p, h] = [na(a), na(b)];
    const l = Math.hypot(h[0] - p[0], h[1] - p[1]) || 1;
    const k: P = [h[0] + ((h[0] - p[0]) / l) * 16, h[1] + ((h[1] - p[1]) / l) * 16];
    s += vidrizok(p, k, { k: 0, tovshch: 1.8, shtrykh: true });
    linii.push([p, k]);
  }
  for (const { v, k = 0, shtrykh, tovshch = 2.5 } of o.linii ?? []) {
    s += vidrizok(q[v[0]], q[v[1]], { k, shtrykh, tovshch });
    linii.push([q[v[0]], q[v[1]]]);
  }
  const kvadratyky: [P, P][] = [];
  for (const { z, na: st, o: osn, k = 2 } of o.vysoty ?? []) {
    s += vidrizok(q[z], q[osn], { k, tovshch: 2.5 });
    linii.push([q[z], q[osn]]);
    // Квадратик прямого кута — у бік дальшого кінця сторони, щоб лежав на самій стороні.
    const dalshyi = [...st].map((l) => q[l]).sort((a, b) => Math.hypot(b[0] - q[osn][0], b[1] - q[osn][1]) - Math.hypot(a[0] - q[osn][0], a[1] - q[osn][1]))[0];
    s += priamyi(q[osn], q[z], dalshyi, k);
    kvadratyky.push(...kvadratyk(q[osn], q[z], dalshyi));
  }
  for (const p of o.priami ?? []) {
    s += priamyi(q[p[0]], q[p[1]], q[p[2]]);
    kvadratyky.push(...kvadratyk(q[p[0]], q[p[1]], q[p[2]]));
  }
  for (const [v, n] of Object.entries(o.rysky ?? {})) {
    // Рисочки — посередині сторони, а якщо там основа висоти — посередині довшої частини.
    let [a, b] = [q[v[0]], q[v[1]]];
    for (const x of o.vysoty ?? []) {
      if (![v, v[1] + v[0]].includes(x.na)) continue;
      const h = q[x.o];
      if (Math.hypot(h[0] - (a[0] + b[0]) / 2, h[1] - (a[1] + b[1]) / 2) > 26) continue;
      [a, b] = Math.hypot(h[0] - a[0], h[1] - a[1]) > Math.hypot(h[0] - b[0], h[1] - b[1]) ? [a, h] : [h, b];
    }
    s += rysky(a, b, n);
  }

  // Написи: спершу букви (назовні від фігури), потім тексти всередині, наприкінці — підписи відрізків.
  const zainiati: Ramka[] = [];
  const holovnyi = o.kontury[0].v;
  const c = tsentr([...holovnyi].map((l) => q[l]));
  let dobre = true;
  const bukvy = o.bukvy ?? Object.keys(q).join('');
  for (const l of bukvy) {
    const b = bukvaNazovni(q[l], c, l, linii, zainiati);
    s += tochka(q[l]) + b.s;
    dobre &&= b.dobre;
    // Дві названі точки майже злилися (основа висоти біля вершини) — такий малюнок легко прочитати неправильно.
    if ([...bukvy].some((x) => x !== l && Math.hypot(q[x][0] - q[l][0], q[x][1] - q[l][1]) < 12)) dobre = false;
  }
  for (const { v, p, t: txt, k, rozmir = 14, zsuv = [0, 0] } of o.nadpysy ?? []) {
    const d0 = v ? tsentr([...v].map((l) => q[l])) : na(p!);
    const d: P = [d0[0] + zsuv[0], d0[1] + zsuv[1]];
    s += napys(d, txt, { k: txt === '?' ? 4 : k, rozmir });
    zainiati.push(ramka(d, txt, rozmir));
  }
  const osnovy = new Map((o.vysoty ?? []).map((v) => [v.z + v.o, v]));
  // На стороні стоїть основа висоти: щоб підпис не прийняли за довжину частини, ставимо його на розмірну лінію під усією стороною.
  const rozmirna = (v: string) => o.rozmirni?.includes(v) || (o.vysoty ?? []).some((x) => [x.na, x.na[1] + x.na[0]].includes(v) && Math.hypot(q[x.o][0] - q[v[0]][0], q[x.o][1] - q[v[0]][1]) + Math.hypot(q[x.o][0] - q[v[1]][0], q[x.o][1] - q[v[1]][1]) < Math.hypot(q[v[0]][0] - q[v[1]][0], q[v[0]][1] - q[v[1]][1]) + 0.01 && ![v[0], v[1]].some((l) => Math.hypot(q[x.o][0] - q[l][0], q[x.o][1] - q[l][1]) < 0.01));
  const tsentrDlia = (v: string) => tsentr([...(o.kontury.find((x) => naKonturi([x], v))?.v ?? holovnyi)].map((l) => q[l]));
  const krai: P[] = [];
  const zvychaini: [string, string][] = [];
  for (const [v, txt] of Object.entries(o.pidpysy ?? {})) {
    if (!rozmirna(v)) {
      zvychaini.push([v, txt]);
      continue;
    }
    const [a, b, w] = [q[v[0]], q[v[1]], tsentrDlia(v)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let n: P = [-u[1], u[0]];
    if ((w[0] - a[0]) * n[0] + (w[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
    // Похила чи вертикальна розмірна лінія — далі, щоб широкий підпис не наліг на букву вершини.
    const D = Math.max(34, 24 + (Math.abs(u[1]) * txt.length * 14 * 0.56) / 2);
    const na2 = (d: number, e: number): P => [a[0] + u[0] * d + n[0] * e, a[1] + u[1] * d + n[1] * e];
    const pivshyryna = (Math.abs(u[0]) * txt.length * 14 * 0.56) / 2 + Math.abs(u[1]) * 8 + 5;
    const k = txt === '?' ? 4 : undefined;
    s += vidrizok(na2(0, D), na2(l / 2 - pivshyryna, D), { k: 0, tovshch: 1.2 }) + vidrizok(na2(l / 2 + pivshyryna, D), na2(l, D), { k: 0, tovshch: 1.2 });
    for (const d of [0, l]) s += vidrizok(na2(d, D - 5), na2(d, D + 5), { k: 0, tovshch: 1.2 });
    const m2 = na2(l / 2, D);
    s += napys(m2, txt, { k });
    const rozmir: [P, P] = [na2(0, D), na2(l, D)];
    const napysRamka = ramka(m2, txt);
    if (linii.some((x) => peretyn(rozmir, x)) || zainiati.some((x) => perekhodyt(x, rozmir) || nakryvaie(x, napysRamka))) dobre = false;
    zainiati.push(napysRamka);
    linii.push(rozmir);
    krai.push(na2(0, D + 6), na2(l, D + 6), [m2[0] - napysRamka.w, m2[1]], [m2[0] + napysRamka.w, m2[1]]);
  }
  const pid = [
    ...zvychaini.map(([v, txt]) => ({ a: q[v[0]], b: q[v[1]], t: txt, vid: tsentrDlia(v), dali: o.rysky?.[v] ? 4 : 0, obydva: !naKonturi(o.kontury, v), seredyna: !naKonturi(o.kontury, v) })),
    ...(o.vysoty ?? []).flatMap((v) => (v.pidpys ? [{ a: v.nyz ? tsentr([q[v.z], q[v.o]]) : q[v.z], b: q[v.o], t: v.pidpys, vid: c, dali: 0, obydva: true, seredyna: true }] : [])),
  ];
  const r = rozstavyty(pid, [...linii, ...kvadratyky], zainiati);
  s += r.s;
  dobre &&= r.dobre;
  if (o.strilka) {
    const [a, b] = o.strilka.map(na);
    const m2: P = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 34];
    const u = Math.atan2(b[1] - m2[1], b[0] - m2[0]);
    const vus = (g: number): P => [b[0] - 9 * Math.cos(u + g), b[1] - 9 * Math.sin(u + g)];
    s += `<path d="M ${f(a[0])} ${f(a[1])} Q ${f(m2[0])} ${f(m2[1])} ${f(b[0])} ${f(b[1])}" fill="none" stroke="var(--ill-4)" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M ${f(vus(0.45)[0])} ${f(vus(0.45)[1])} L ${f(b[0])} ${f(b[1])} L ${f(vus(-0.45)[0])} ${f(vus(-0.45)[1])}" fill="none" stroke="var(--ill-4)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // Відрізки називаємо буквами, лише коли букви є на малюнку.
  const zBukvamy = (v: string) => [...v].every((l) => bukvy.includes(l));
  const vidomi = [
    ...Object.entries(o.pidpysy ?? {}).filter(([v, x]) => x !== '?' && zBukvamy(v)).map(([v, x]) => `${v} = ${x}`),
    ...[...osnovy].map(([v, x]) => `висота${zBukvamy(v) ? ` ${v}` : ''}${x.pidpys && x.pidpys !== '?' ? ` = ${x.pidpys}` : ''}${zBukvamy(x.na) ? ` до сторони ${x.na}` : ''}`),
  ];
  const ramkaTochky = [...Object.values(q), ...krai, ...(o.sitka ? [na([o.sitka[0], o.sitka[1]]), na([o.sitka[2], o.sitka[3]])] : [])];
  return { svg: svgZaVmistom(o.opys + (vidomi.length ? `; ${vidomi.join('; ')}` : ''), s, ramkaTochky), dobre };
}
/** Чи є відрізок стороною якогось контуру: тоді підпис має бути зовні. */
const naKonturi = (kontury: FihuraOpts['kontury'], v: string) => kontury.some((x) => [...x.v].some((l, i) => l + x.v[(i + 1) % x.v.length] === v || x.v[(i + 1) % x.v.length] + l === v));

/** Фігура за точками. */
export const fihura = (o: FihuraOpts) => namaliuvaty(o).svg;
/** Чи всі підписи вміщаються, не лягаючи на лінії. */
export const fihuraZruchna = (o: FihuraOpts) => namaliuvaty(o).dobre;

// ——— Паралелограм ———

export interface ParalelohramOpts {
  /** Сторона AD (основа, внизу), сторона AB, висота до AD. */
  a: number;
  b: number;
  h: number;
  /** Які висоти провести: 'a' — BH до AD, 'b' — BK до CD, 'zovni' — CK до продовження AD. */
  vysoty?: ('a' | 'b' | 'zovni')[];
  /** Підписи: AD, AB, висоти до a, до b. '?' — шукане. */
  pidpysy?: { a?: string; b?: string; ha?: string; hb?: string };
  /** Рисочки на всіх сторонах (ромб). */
  romb?: boolean;
  /** Букви A, B, C, D, H, K. */
  bukvy?: boolean;
  shyryna?: number;
  vysota?: number;
}
/** Точки паралелограма ABCD: A — внизу ліворуч, AD — основа, гострий кут при A. */
export function tochkyParalelohrama(a: number, b: number, h: number): Record<'A' | 'B' | 'C' | 'D', P> {
  if (h > b) throw new Error(`tochkyParalelohrama: висота ${h} більша за бічну сторону ${b}`);
  const x = Math.sqrt(b * b - h * h);
  return { A: [0, 0], B: [x, h], C: [x + a, h], D: [a, 0] };
}
const opysParalelohrama = (o: ParalelohramOpts): FihuraOpts => {
  const t = tochkyParalelohrama(o.a, o.b, o.h);
  const v = o.vysoty ?? ['a'];
  const p = o.pidpysy ?? {};
  return {
    tochky: t,
    kontury: [{ v: 'ABCD' }],
    vysoty: v.map((x) =>
      x === 'a' ? { z: 'B', na: 'AD', o: 'H', pidpys: p.ha } : x === 'b' ? { z: 'B', na: 'CD', o: v.includes('zovni') ? 'M' : 'K', pidpys: p.hb, k: 3 } : { z: 'C', na: 'AD', o: 'K', pidpys: p.ha },
    ),
    pidpysy: { ...(p.a ? { AD: p.a } : {}), ...(p.b ? { AB: p.b } : {}) },
    rysky: o.romb ? { AB: 1, BC: 1, CD: 1, AD: 1 } : undefined,
    bukvy: o.bukvy === false ? '' : undefined,
    opys: `${o.romb ? 'Ромб' : 'Паралелограм'} ABCD`,
    shyryna: o.shyryna ?? 260,
    vysota: o.vysota ?? 150,
  };
};
export const paralelohram = (o: ParalelohramOpts) => fihura(opysParalelohrama(o));
export const paralelohramZruchnyi = (o: ParalelohramOpts) => fihuraZruchna(opysParalelohrama(o));

/** Трикутник ABH перекладаємо на місце DCK: паралелограм ABCD став прямокутником HBCK. */
export const pereklasty = (a = 9, b = 5, h = 4) => {
  const t = tochkyParalelohrama(a, b, h);
  const x = t.B[0];
  return fihura({
    tochky: { ...t, K: [x + a, 0] },
    zalyti: [{ v: 'ABH', k: 2 }, { v: 'DCK', k: 2 }],
    kontury: [{ v: 'ABCD' }, { v: 'DCK', k: 2, shtrykh: true, bez: true }],
    vysoty: [{ z: 'B', na: 'AD', o: 'H' }],
    priami: ['KCD'],
    pidpysy: { AD: 'a' },
    nadpysy: [{ p: [x + 0.45, h / 2], t: 'h', k: 2, rozmir: 15 }],
    strilka: [[x * 0.72, h * 0.62], [a + x * 0.62, h * 0.62]],
    opys: 'Паралелограм ABCD з основою AD = a і висотою BH = h. Прямокутний трикутник ABH зліва перекладено праворуч, на місце DCK: вийшов прямокутник HBCK',
    shyryna: 270,
    vysota: 120,
  });
};

/**
 * Кілька фігур зі спільною основою і рівними висотами між двома паралельними прямими: `zsuvy` — на скільки верхня сторона
 * (вершина) зсунута вправо від лівого кінця основи.
 */
export function mizParalelnymy(vyd: 'paralelohram' | 'trykutnyk', a = 5, h = 4, zsuvy = [-3.5, 0, 4]) {
  const KIL = [1, 2, 3, 4];
  const tochky: Record<string, P> = { A: [0, 0], D: [a, 0] };
  const NAZVY = [...'BCEFGHKL'];
  const kontury = zsuvy.map((x, i) => {
    if (vyd === 'trykutnyk') {
      tochky[NAZVY[i]] = [x, h];
      return { v: `A${NAZVY[i]}D`, k: KIL[i], bez: i > 0 };
    }
    const [p, q] = [NAZVY[2 * i], NAZVY[2 * i + 1]];
    tochky[p] = [x, h];
    tochky[q] = [x + a, h];
    return { v: `A${p}${q}D`, k: KIL[i], bez: i > 0 };
  });
  const verkhy = Object.values(tochky).map((p) => p[0]);
  const [l, r] = [Math.min(...verkhy) - 1.8, Math.max(...verkhy) + 0.8];
  Object.assign(tochky, { S: [l, 0], T: [r, 0], U: [l, h], V: [r, h], X: [l + 0.5, 0], Y: [l + 0.5, h] });
  return fihura({
    tochky,
    kontury,
    linii: [{ v: 'ST', k: 0, tovshch: 1.6, shtrykh: true }, { v: 'UV', k: 0, tovshch: 1.6, shtrykh: true }, { v: 'XY', k: 4, tovshch: 2 }],
    priami: ['XYT'],
    bukvy: '',
    pidpysy: { AD: 'a' },
    nadpysy: [{ p: [l - 0.1, h / 2], t: 'h', k: 4, rozmir: 15 }],
    opys: `${zsuvy.length} ${vyd === 'trykutnyk' ? 'трикутники' : 'паралелограми'} зі спільною основою a між двома паралельними прямими: висота h у всіх однакова`,
    shyryna: 290,
    vysota: 110,
  });
}

/** Рамка з планок: прямокутник a × b і паралелограм з тими самими сторонами, нахилений до висоти h. `ploshchi` — підписати площі. */
export function sharnir(a = 8, b = 5, h = 3, ploshchi = true) {
  const t = tochkyParalelohrama(a, b, h);
  const zs = a + 1.6; // друга рамка — праворуч
  const tochky: Record<string, P> = {
    A: [0, 0], B: [0, b], C: [a, b], D: [a, 0],
    E: [zs, 0], F: [zs + t.B[0], h], G: [zs + t.C[0], h], N: [zs + a, 0], H: [zs + t.B[0], 0],
  };
  return fihura({
    tochky,
    kontury: [{ v: 'ABCD' }, { v: 'EFGN', k: 3 }],
    linii: [{ v: 'FH', k: 2, shtrykh: true, tovshch: 2 }],
    priami: ['HFN'],
    bukvy: '',
    pidpysy: { AD: String(a), AB: String(b), EN: String(a), EF: String(b) },
    nadpysy: [
      ...(ploshchi ? [{ v: 'ABCD', t: `S = ${a * b}`, k: 1 }, { p: [zs + t.B[0] + (a - t.B[0]) * 0.55, h / 2] as P, t: `S = ${a * h}`, k: 3 }] : []),
      { p: [zs + t.B[0] - 0.55, h * 0.45], t: String(h), k: 2 },
    ],
    opys: `Рамка з планок ${a} і ${b}: прямокутник${ploshchi ? ` площею ${a * b}` : ''} і той самий чотирикутник, нахилений до висоти ${h}, — паралелограм${ploshchi ? ` площею ${a * h}` : ''}`,
    shyryna: 330,
    vysota: 110,
  });
}

// ——— Трикутник ———

export interface TrykutnykMalOpts {
  /** Основа AC (внизу) і висота BH до неї. */
  a: number;
  h: number;
  /** Відстань AH: 0 — прямий кут при A, від'ємна або більша за a — висота поза трикутником. */
  x: number;
  /** Які висоти провести: 'B' — BH до AC, 'C' — CK до AB. */
  vysoty?: ('B' | 'C')[];
  /** Підписи: основа AC, сторони AB і BC, висоти BH і CK. '?' — шукане. */
  pidpysy?: { a?: string; AB?: string; BC?: string; h?: string; h2?: string };
  /** Медіана BM. */
  mediana?: boolean;
  /** Пофарбувати частини, на які ділить медіана. */
  chastyny?: boolean;
  bukvy?: boolean;
  opys?: string;
  shyryna?: number;
  vysota?: number;
}
const opysTrykutnyka = (o: TrykutnykMalOpts): FihuraOpts => {
  const p = o.pidpysy ?? {};
  const priamyiA = Math.abs(o.x) < 1e-9;
  const v = o.vysoty ?? (priamyiA ? [] : ['B']);
  const med = o.mediana || o.chastyny;
  const vyd = priamyiA ? 'Прямокутний трикутник ABC з прямим кутом A' : 'Трикутник ABC';
  return {
    tochky: { A: [0, 0], B: [o.x, o.h], C: [o.a, 0], ...(med ? { M: [o.a / 2, 0] as P } : {}) },
    zalyti: o.chastyny ? [{ v: 'ABM', k: 1, op: 0.25 }, { v: 'MBC', k: 3, op: 0.25 }] : [],
    kontury: [{ v: 'ABC' }],
    linii: med ? [{ v: 'BM', k: 3 }] : [],
    vysoty: v.map((x) => (x === 'B' ? { z: 'B', na: 'AC', o: 'H', pidpys: p.h } : { z: 'C', na: 'AB', o: 'K', pidpys: p.h2, k: 3 })),
    priami: priamyiA ? ['ABC'] : [],
    rysky: med ? { AM: 1, MC: 1 } : undefined,
    pidpysy: { ...(p.a ? { AC: p.a } : {}), ...(p.AB ? { AB: p.AB } : {}), ...(p.BC ? { BC: p.BC } : {}) },
    bukvy: o.bukvy === false ? '' : undefined,
    opys: o.opys ?? `${vyd}${med ? ' з медіаною BM' : ''}`,
    shyryna: o.shyryna ?? 230,
    vysota: o.vysota ?? 140,
  };
};
/** Трикутник ABC з висотами до сторін. */
export const trykutnyk = (o: TrykutnykMalOpts) => fihura(opysTrykutnyka(o));
export const trykutnykZruchnyi = (o: TrykutnykMalOpts) => fihuraZruchna(opysTrykutnyka(o));

/** Два однакові трикутники (чи дві однакові трапеції) складають паралелограм: чому в площі є половина. */
export function podvoity(vyd: 'trykutnyk' | 'trapetsiia') {
  if (vyd === 'trykutnyk') {
    const [a, x, h] = [8, 3, 5];
    return fihura({
      tochky: { A: [0, 0], B: [x, h], C: [a, 0], D: [a + x, h] },
      kontury: [{ v: 'ABC' }, { v: 'CBD', k: 3, shtrykh: true }],
      vysoty: [{ z: 'B', na: 'AC', o: 'H', pidpys: 'h' }],
      pidpysy: { AC: 'a' },
      opys: 'Трикутник ABC з основою AC = a і висотою BH = h. Такий самий трикутник CBD повернуто й приставлено до сторони BC: разом вони складають паралелограм ABDC',
      shyryna: 260,
      vysota: 120,
    });
  }
  const [a, b, x, h] = [7, 3, 2, 4];
  return fihura({
    tochky: { A: [0, 0], B: [x, h], C: [x + b, h], D: [a, 0], E: [x + b + a, h], F: [a + b, 0], H: [x, 0] },
    kontury: [{ v: 'ABCD' }, { v: 'DCEF', k: 3, shtrykh: true }],
    linii: [{ v: 'BH', k: 2 }],
    priami: ['HBD'],
    pidpysy: { AD: 'a', BC: 'b', CE: 'a', DF: 'b' },
    nadpysy: [{ p: [x + 0.4, h * 0.5], t: 'h', k: 2, rozmir: 15 }],
    bukvy: 'ABCDEF',
    opys: 'Трапеція ABCD з основами a і b та висотою h. Таку саму трапецію повернуто й приставлено до сторони CD: разом вони складають паралелограм з основою a + b і висотою h',
    shyryna: 300,
    vysota: 120,
  });
}

/**
 * Чотирикутник з перпендикулярними діагоналями d1 (горизонтальна) і d2 у прямокутнику d1 × d2, намальованому пунктиром. `cha` — на
 * якій частині d1 вони перетинаються (0,5 — ромб). Підписи діагоналей стоять на сторонах прямокутника.
 */
export function diahonali(d1: number, d2: number, pidpysy: [string?, string?] = [], o: { cha?: number; bukvy?: boolean; opys?: string; shyryna?: number; vysota?: number } = {}) {
  const cha = o.cha ?? 0.5;
  const [l, p, w] = [-cha * d1, (1 - cha) * d1, d2 / 2];
  return fihura({
    tochky: { A: [l, 0], B: [0, w], C: [p, 0], D: [0, -w], O: [0, 0], P: [l, -w], Q: [l, w], R: [p, w], S: [p, -w] },
    kontury: [{ v: 'ABCD' }, { v: 'PQRS', k: 3, shtrykh: true, bez: true }],
    linii: [{ v: 'AC', k: 2 }, { v: 'BD', k: 2 }],
    priami: ['OBC'],
    rysky: cha === 0.5 ? { AB: 1, BC: 1, CD: 1, AD: 1 } : undefined,
    pidpysy: { ...(pidpysy[0] ? { PS: pidpysy[0] } : {}), ...(pidpysy[1] ? { PQ: pidpysy[1] } : {}) },
    rozmirni: ['PS', 'PQ'],
    bukvy: o.bukvy === false ? '' : 'ABCDO',
    opys: o.opys ?? `${cha === 0.5 ? 'Ромб' : 'Чотирикутник'} ABCD, діагоналі AC і BD перпендикулярні${pidpysy[0] && pidpysy[0] !== '?' ? `, AC = ${pidpysy[0]}` : ''}${pidpysy[1] && pidpysy[1] !== '?' ? `, BD = ${pidpysy[1]}` : ''}; навколо — прямокутник зі сторонами, що дорівнюють діагоналям`,
    shyryna: o.shyryna ?? 210,
    vysota: o.vysota ?? 140,
  });
}

// ——— Трапеція ———

export interface TrapetsiiaOpts {
  /** Основи AD = a (внизу) і BC = b, висота, відступ AH (0 — прямокутна трапеція). */
  a: number;
  b: number;
  h: number;
  x: number;
  /** Які висоти провести: 'B' — BH, 'C' — CK. */
  vysoty?: ('B' | 'C')[];
  /** Підписи: основи, бічні сторони, висота, середня лінія. '?' — шукане. */
  pidpysy?: { a?: string; b?: string; AB?: string; CD?: string; h?: string; m?: string };
  /** Середня лінія MN; діагональ — 'AC' або 'BD'. */
  serednia?: boolean;
  diahonal?: 'AC' | 'BD';
  /** Рисочки на рівних бічних сторонах. */
  rivnobichna?: boolean;
  bukvy?: boolean;
  opys?: string;
  shyryna?: number;
  vysota?: number;
}
const opysTrapetsii = (o: TrapetsiiaOpts): FihuraOpts => {
  const p = o.pidpysy ?? {};
  const priama = Math.abs(o.x) < 1e-9;
  const v = o.vysoty ?? (priama ? [] : ['B']);
  // Підпис середньої лінії — посередині, а якщо її перетинає висота BH, то праворуч від висоти.
  const [liviSer, pravyiSer] = [v.includes('B') ? o.x : o.x / 2, (o.x + o.b + o.a) / 2];
  return {
    tochky: {
      A: [0, 0], B: [o.x, o.h], C: [o.x + o.b, o.h], D: [o.a, 0],
      ...(o.serednia ? { M: [o.x / 2, o.h / 2] as P, N: [(o.x + o.b + o.a) / 2, o.h / 2] as P } : {}),
    },
    kontury: [{ v: 'ABCD' }],
    linii: [...(o.serednia ? [{ v: 'MN', k: 3 }] : []), ...(o.diahonal ? [{ v: o.diahonal, k: 3 }] : [])],
    vysoty: v.map((x) => (x === 'B' ? { z: 'B', na: 'AD', o: 'H', pidpys: p.h, nyz: o.serednia } : { z: 'C', na: 'AD', o: 'K', pidpys: v.includes('B') ? undefined : p.h })),
    priami: priama ? ['ABD', 'BAC'] : [],
    rysky: o.rivnobichna ? { AB: 1, CD: 1 } : undefined,
    pidpysy: { ...(p.a ? { AD: p.a } : {}), ...(p.b ? { BC: p.b } : {}), ...(p.AB ? { AB: p.AB } : {}), ...(p.CD ? { CD: p.CD } : {}) },
    nadpysy: o.serednia && p.m ? [{ p: [(liviSer + pravyiSer) / 2, o.h / 2], t: p.m, k: 3, zsuv: [0, -12] }] : [],
    bukvy: o.bukvy === false ? '' : undefined,
    opys: o.opys ?? `${priama ? 'Прямокутна трапеція' : o.rivnobichna ? 'Рівнобічна трапеція' : 'Трапеція'} ABCD${o.serednia ? ' із середньою лінією MN' : ''}${o.diahonal ? ` з діагоналлю ${o.diahonal}` : ''}`,
    shyryna: o.shyryna ?? 250,
    vysota: o.vysota ?? 140,
  };
};
/** Трапеція ABCD з висотами, середньою лінією, діагоналлю. */
export const trapetsiia = (o: TrapetsiiaOpts) => fihura(opysTrapetsii(o));
export const trapetsiiaZruchna = (o: TrapetsiiaOpts) => fihuraZruchna(opysTrapetsii(o));

/** Два куточки трапеції повертаємо навколо кінців середньої лінії: виходить прямокутник m × h. */
export function trapetsiiaVPriamokutnyk() {
  const [a, b, x, h] = [10, 4, 2.6, 4.4];
  const [l, p] = [x / 2, (x + b + a) / 2];
  return fihura({
    tochky: { A: [0, 0], B: [x, h], C: [x + b, h], D: [a, 0], M: [l, h / 2], N: [p, h / 2], P: [l, 0], Q: [l, h], R: [p, h], S: [p, 0] },
    zalyti: [{ v: 'APM', k: 2 }, { v: 'BQM', k: 2 }, { v: 'DSN', k: 4 }, { v: 'CRN', k: 4 }],
    kontury: [{ v: 'ABCD' }, { v: 'PQRS', k: 3, shtrykh: true, bez: true }],
    linii: [{ v: 'MN', k: 3 }],
    bukvy: 'ABCDMN',
    nadpysy: [{ p: [(l + p) / 2, h / 2 + 0.45], t: 'm', k: 3, rozmir: 15 }],
    opys: 'Трапеція ABCD із середньою лінією MN = m. Нижні куточки біля A і D повернуто вгору навколо точок M і N: вийшов прямокутник зі сторонами m і h',
    shyryna: 270,
    vysota: 120,
  });
}

// ——— Прямокутник ———

/** Прямокутник a × b (AD = a — внизу) з підписами сторін: [AD, AB]; `kvadrat` — рисочки на всіх сторонах, `diahonal` — підпис AC. */
export function priamokutnyk(a: number, b: number, pidpysy: [string?, string?] = [], o: { kvadrat?: boolean; diahonal?: string; bukvy?: boolean; opys?: string } = {}) {
  return fihura({
    tochky: { A: [0, 0], B: [0, b], C: [a, b], D: [a, 0] },
    kontury: [{ v: 'ABCD' }],
    linii: o.diahonal !== undefined ? [{ v: 'AC', k: 2 }] : [],
    priami: ['ABD', 'BAC', 'CBD', 'DCA'],
    rysky: o.kvadrat ? { AB: 1, BC: 1, CD: 1, AD: 1 } : undefined,
    pidpysy: { ...(pidpysy[0] ? { AD: pidpysy[0] } : {}), ...(pidpysy[1] ? { AB: pidpysy[1] } : {}), ...(o.diahonal ? { AC: o.diahonal } : {}) },
    bukvy: o.bukvy ? 'ABCD' : '',
    opys: o.opys ?? (o.kvadrat ? 'Квадрат' : 'Прямокутник'),
    shyryna: 210,
    vysota: 130,
  });
}

/**
 * Фігура у формі літери Г (кут із двох прямокутників): повна ширина a і висота b, у правому верхньому куті вирізано c × d.
 * `rozriz` — як розрізати: 1 — горизонтально, 2 — вертикально. `chastyny` — частини різними кольорами з підписами площ.
 */
export function kutova(a: number, b: number, c: number, d: number, o: { rozriz?: 1 | 2; pidpysy?: Record<string, string>; chastyny?: [string, string]; sitka?: boolean; shyryna?: number; vysota?: number } = {}) {
  const tochky: Record<string, P> = { A: [0, 0], B: [0, b], C: [a - c, b], D: [a - c, b - d], E: [a, b - d], F: [a, 0], M: [0, b - d], N: [a - c, 0] };
  const chast = o.rozriz === 2 ? ['ABCN', 'NDEF'] : ['MBCD', 'AMEF'];
  return fihura({
    tochky,
    kontury: [{ v: 'ABCDEF', bez: !!o.rozriz }],
    zalyti: o.rozriz ? [{ v: chast[0], k: 1 }, { v: chast[1], k: 2 }] : [],
    linii: o.rozriz ? [{ v: o.rozriz === 2 ? 'DN' : 'MD', k: 0, tovshch: 2, shtrykh: true }] : [],
    sitka: o.sitka ? [0, 0, a, b] : undefined,
    pidpysy: o.pidpysy ?? {},
    nadpysy: (o.chastyny ?? []).map((t, i) => ({ v: chast[i], t, k: 0 })),
    bukvy: '',
    opys: `Фігура у формі літери Г з прямими кутами${o.rozriz ? ', розрізана на два прямокутники' : ''}`,
    shyryna: o.shyryna ?? 230,
    vysota: o.vysota ?? 160,
  });
}

// ——— Фігури на спільній сітці ———

export interface FihuraNaKlityntsi {
  /** Вершини в клітинках, y — угору. */
  t: P[];
  k?: number;
  /** Підпис усередині фігури. */
  pidpys?: string;
  /** Лінії розрізу: пари точок. */
  rozrizy?: [P, P][];
}
/** Кілька фігур на одній сітці cols × rows; під кожною підпис. */
export function naKlityntsi(cols: number, rows: number, fihury: FihuraNaKlityntsi[], opys: string, o: { rozmiry?: { a: P; b: P; t: string; vid: P }[]; klitynka?: number; krok?: number } = {}) {
  const m = o.klitynka ?? Math.min(26, 320 / cols);
  const na = ([x, y]: P): P => [x * m, (rows - y) * m];
  const krok = o.krok ?? 1;
  // Дрібна сітка: межі цілих клітинок товщі.
  const tovshch = (v: number) => (krok === 1 ? 1 : Math.abs(v - Math.round(v)) < 1e-9 ? 1.8 : 0.7);
  let s = `<rect x="0" y="0" width="${f(cols * m)}" height="${f(rows * m)}" fill="var(--ill-paper)"/>`;
  for (let x = 0; x <= cols + 1e-9; x += krok) s += `<line x1="${f(x * m)}" y1="0" x2="${f(x * m)}" y2="${f(rows * m)}" stroke="var(--ill-line)" stroke-width="${tovshch(x)}" opacity="0.6"/>`;
  for (let y = 0; y <= rows + 1e-9; y += krok) s += `<line x1="0" y1="${f(y * m)}" x2="${f(cols * m)}" y2="${f(y * m)}" stroke="var(--ill-line)" stroke-width="${tovshch(y)}" opacity="0.6"/>`;
  const linii: [P, P][] = [];
  const zainiati: Ramka[] = [];
  for (const { t, k = 1, pidpys, rozrizy = [] } of fihury) {
    const q = t.map(na);
    s += `<path d="${q.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')} Z" fill="var(--ill-${k})" fill-opacity="0.22" stroke="var(--ill-${k})" stroke-width="2.5" stroke-linejoin="round"/>`;
    q.forEach((p, i) => linii.push([p, q[(i + 1) % q.length]]));
    for (const [a, b] of rozrizy) s += vidrizok(na(a), na(b), { k: 0, tovshch: 2, shtrykh: true });
    if (pidpys) {
      const c = tsentr(q);
      s += `<g stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke">${napys(c, pidpys, { k, rozmir: 15 })}</g>`;
      zainiati.push(ramka(c, pidpys, 15));
    }
  }
  const r = rozstavyty((o.rozmiry ?? []).map(({ a, b, t, vid }) => ({ a: na(a), b: na(b), t, vid: na(vid) })), linii, zainiati);
  // Підписи розмірів лежать на сітці, тож під них — світлу підкладку.
  s += `<g stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke">${r.s}</g>`;
  return svgZaVmistom(opys, s, [[0, 0], [cols * m, rows * m]], 3);
}
