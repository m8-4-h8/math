// Двогранні кути, відстані й кути в просторі (10 клас). Моделі з повзунком: ноутбук (як виміряти двогранний кут), двері над
// підлогою (ознака перпендикулярності площин), міст над дорогою (відстань між мимобіжними прямими), олівець і лінійка (кут між
// прямою і площиною — найменший) та щит від дощу (площа проєкції). Готові малюнки до задач: точка на грані двогранного кута,
// дві фігури зі спільною стороною і відрізок із кінцями у двох перпендикулярних площинах.
// Повертає SVG-рядки: їх вставляють і компоненти ModelProstoru (моделі, список `MODELI`) та DviPloshchyny, і тренажери (поле
// `malunok`). Малюнок показує лише те, що дано в умові. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { ekran, halo, kryva, mnohokutnyk, na, priamyiKut, suma } from './perpendykuliarnist.ts';
import { ploshchynyIPriami, type PloshchynyOpts } from './pererizy.ts';
import { nakryvaie, perekhodyt, ramka } from './pidpysy.ts';
import { type V3, riz, skal } from './prostir.ts';
import { type P, napys, svg, vidrizok } from './trykutnyky.ts';

const f = (v: number) => v.toFixed(1);
const RAD = Math.PI / 180;
const des = (v: number, znakiv = 1) => String(Number(v.toFixed(znakiv))).replace('.', ',');
const krapka = ([x, y]: P, k = 0, r = 4) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${k ? `var(--ill-${k})` : 'var(--ill-ink)'}"/>`;
/** Дуга між одиничними напрямами `a` і `b` з вершиною `v` радіуса `r` (у просторі). */
function duha(m: (p: V3) => P, v: V3, a: V3, b: V3, r: number, k: number, tovshch = 2.4) {
  const kut = Math.acos(Math.max(-1, Math.min(1, skal(a, b))));
  // Розгорнутий кут: напрямів «між» безліч, тож веземо дугу через верх.
  const tochka = (u: number): V3 =>
    Math.PI - kut < 1e-6 ? suma(na(a, Math.cos(u)), na([0, 0, 1], Math.sin(u))) : suma(na(a, Math.sin(kut - u) / Math.sin(kut)), na(b, Math.sin(u) / Math.sin(kut)));
  const tt = Array.from({ length: 21 }, (_, i) => suma(v, na(tochka((i * kut) / 20), r)));
  return { s: kryva(tt.map(m), k, tovshch), seredyna: tt[10], kut };
}

// ——— Ноутбук: лінійний кут двогранного кута ———

/** Повзунки: на скільки відкрито кришку і під яким кутом до завіси виходять промені. */
export const KRYSHKA = { vid: 45, do: 180, krok: 5 };
export const PROMENI = { vid: 30, do: 90, krok: 15 };

/** Кут AOB, якщо кришку відкрито на `phi`, а промені OA і OB утворюють із ребром кут `delta`. */
export const kutPromeniv = (phi: number, delta: number) => Math.acos(Math.cos(delta * RAD) ** 2 + Math.sin(delta * RAD) ** 2 * Math.cos(phi * RAD)) / RAD;

export function dvohrannyiKutDani(phi: number, delta: number) {
  const kut = Math.round(kutPromeniv(phi, delta));
  return {
    kut,
    vysnovok:
      delta === 90
        ? `Промені перпендикулярні до ребра a. Кут AOB дорівнює ${kut}°: саме на стільки відкрито кришку. Це лінійний кут.`
        : `Промені нахилені до ребра a під кутом ${delta}°. Кут AOB дорівнює ${kut}°, а кришку відкрито на ${phi}°. Так виміряти не вдасться.`,
  };
}

/** Клавіатура α на столі, кришка β, завіса — ребро a. Промені OA в α і OB у β виходять з однієї точки ребра. */
export function dvohrannyiKut(phi: number, delta: number) {
  const [X, Y] = [1.3, 1.5];
  const { m, W, H } = ekran([[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, 0, 1.68]], 84, 9);
  const u: V3 = [0, -Math.cos(phi * RAD), Math.sin(phi * RAD)];
  const O: V3 = [0.3, 0, 0];
  const [c, s] = [Math.cos(delta * RAD), Math.sin(delta * RAD)];
  // Промені хилимо вліво: нахилені вправо, вони за 75° зливаються на малюнку в одну лінію, і дуги не видно.
  const a: V3 = [-c, -s, 0];
  const b: V3 = suma([-c, 0, 0], na(u, s));
  const kut = (x: number, z: number): V3 => suma([x, 0, 0], na(u, z));
  let tilo = mnohokutnyk(([[-X, 0, 0], [X, 0, 0], [X, -Y, 0], [-X, -Y, 0]] as V3[]).map(m), 3, 0.17, 1.6);
  tilo += mnohokutnyk([kut(-X, 0), kut(X, 0), kut(X, Y), kut(-X, Y)].map(m), 1, 0.15, 1.6);
  tilo += vidrizok(m([-X, 0, 0]), m([X, 0, 0]), { k: 0, tovshch: 4.5 });
  const L = 1.2;
  const [A, B] = [suma(O, na(a, L)), suma(O, na(b, L))];
  if (delta === 90) tilo += priamyiKut(m, O, [1, 0, 0], a, 0.17, 0) + priamyiKut(m, O, [1, 0, 0], b, 0.17, 0);
  const d = duha(m, O, a, b, 0.44, 4);
  tilo += d.s;
  tilo += vidrizok(m(O), m(A), { k: 2, tovshch: 3.2 }) + vidrizok(m(O), m(B), { k: 2, tovshch: 3.2 });
  tilo += krapka(m(O)) + krapka(m(A), 2, 3.4) + krapka(m(B), 2, 3.4);
  // Букви — на продовженні променів. Величину кута пишемо за дугою, якомога ближче до її бісектриси, але не на ребрі й не на
  // променях; якщо кут на малюнку завузький — над променем OB, біля кінця дуги.
  const o = m(O);
  const dali = (p: V3): P => {
    const [x, y] = m(p);
    const l = Math.hypot(x - o[0], y - o[1]);
    return [x + ((x - o[0]) / l) * 13, y + ((y - o[1]) / l) * 13];
  };
  const [mA, mB] = [dali(A), dali(B)];
  const linii: [P, P][] = [[m([-X, 0, 0]), m([X, 0, 0])], [o, m(A)], [o, m(B)]];
  const velychyna = `${Math.round(kutPromeniv(phi, delta))}°`;
  const vilno = (q: P) => {
    const r = ramka(q, velychyna, 16);
    return !linii.some((x) => perekhodyt(r, x)) && !nakryvaie(r, ramka(mA, 'A', 16)) && !nakryvaie(r, ramka(mB, 'B', 16));
  };
  const napriam = (q: P) => Math.atan2(o[1] - q[1], q[0] - o[0]);
  const vid = (q: P) => Math.hypot(q[0] - o[0], q[1] - o[1]);
  const seredyna = m(d.seredyna);
  const [uS, uB] = [napriam(seredyna), napriam(m(B))];
  // Кут між напрямами на екрані (від бісектриси до променя), щоб не вийти за межі кута AOB.
  const mizh = (q: P) => Math.abs(Math.atan2(Math.sin(napriam(q) - uS), Math.cos(napriam(q) - uS)));
  const [doA, doB] = [mizh(m(A)), mizh(m(B))];
  const mistsia: P[] = [];
  for (const dal of [20, 25, 30, 36, 42])
    for (const g of [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3, 0.4, -0.4])
      if (Math.abs(g) < Math.min(doA, doB)) mistsia.push([o[0] + (vid(seredyna) + dal) * Math.cos(uS + g), o[1] - (vid(seredyna) + dal) * Math.sin(uS + g)]);
  for (const dal of [15, 18, 21, 24]) mistsia.push([o[0] + 44 * Math.cos(uB) + dal * Math.sin(uB), o[1] - 44 * Math.sin(uB) - Math.abs(dal * Math.cos(uB))]);
  tilo += halo(napys(mistsia.find(vilno) ?? mistsia[0], velychyna, { k: 4, rozmir: 16 }));
  tilo += halo(napys(mA, 'A', { rozmir: 16 })) + halo(napys(mB, 'B', { rozmir: 16 }));
  tilo += halo(napys(delta === 90 ? [o[0] + 25, o[1] + 21] : [o[0] + 14, o[1] + 20], 'O', { rozmir: 16 }));
  tilo += halo(napys([m([X, 0, 0])[0] - 12, m([X, 0, 0])[1] - 8], 'a', { rozmir: 18, kursyv: true }));
  tilo += halo(napys(m([X - 0.16, -Y + 0.16, 0]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  const bb = m(kut(X - 0.15, Y - 0.17));
  tilo += halo(napys([bb[0], bb[1] + 6], 'β', { rozmir: 19, kursyv: true, k: 1 }));
  return svg(W, H, `Ноутбук: клавіатура — півплощина α, кришка — півплощина β, завіса — ребро a. Промені OA і OB утворюють з ребром кут ${delta}°`, tilo);
}

// ——— Двері над підлогою: ознака перпендикулярності площин ———

/** Ширина й висота дверей, метри. */
const DVERI = { w: 0.95, h: 2 };
export const dveriNadPidlohoiuDani = (kut: number) =>
  `Двері відчинено на ${kut}°. Завіси b перпендикулярні до підлоги, тож і до прямої c. Лінійний кут між прямими b і c дорівнює 90°.`;

/** Підлога α, двері β, відчинені на `kut` градусів від стіни; b — завіси, a — нижній край дверей, c ⊥ a на підлозі. */
export function dveriNadPidlohoiu(kut: number) {
  const [x0, x1, y0, y1] = [-1.45, 1.05, -1.25, 0.55];
  const { m, W, H } = ekran([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [0, 0, DVERI.h + 0.14]], 88, 10);
  const g = kut * RAD;
  const u: V3 = [-Math.cos(g), -Math.sin(g), 0];
  const c: V3 = [Math.sin(g), -Math.cos(g), 0];
  const O: V3 = [0, 0, 0];
  const Z: V3 = [0, 0, 1];
  const ryad = (p: V3, z: number): V3 => [p[0], p[1], z];
  let tilo = mnohokutnyk(([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]] as V3[]).map(m), 3, 0.17, 1.6);
  // Слід нижнього кута дверей.
  const slid = Array.from({ length: 19 }, (_, i) => (i * Math.PI) / 36).map((v) => m([-DVERI.w * Math.cos(v), -DVERI.w * Math.sin(v), 0]));
  tilo += `<path d="${slid.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ')}" fill="none" stroke="var(--ill-muted)" stroke-width="1.3" stroke-dasharray="2 4" stroke-linecap="round"/>`;
  const krai = na(u, DVERI.w);
  const C = na(c, 0.92);
  const priamaC = vidrizok(m(O), m(C), { k: 4, tovshch: 3 });
  const polotno = mnohokutnyk([O, krai, ryad(krai, DVERI.h), ryad(O, DVERI.h)].map(m), 2, 0.2, 1.6);
  const ruchka = m(ryad(na(u, DVERI.w * 0.86), 0.98));
  // Пряма c лежить перед дверима (ближче до нас), тож її малюємо поверх полотна.
  tilo += polotno + krapka(ruchka, 2, 3.6) + priamaC;
  tilo += vidrizok(m(O), m(krai), { k: 1, tovshch: 3.4 }) + vidrizok(m(O), m(ryad(O, DVERI.h)), { k: 4, tovshch: 4 });
  tilo += priamyiKut(m, O, Z, c, 0.2, 0) + priamyiKut(m, O, u, c, 0.16, 0);
  tilo += krapka(m(O));
  const zboku = m(ryad(O, DVERI.h * 0.62));
  tilo += halo(napys([zboku[0] + 14, zboku[1]], 'b', { rozmir: 18, kursyv: true, k: 4 }));
  const [ka, kc] = [m(na(u, DVERI.w + 0.14)), m(na(c, 1.06))];
  tilo += halo(napys([ka[0], ka[1] + 6], 'a', { rozmir: 18, kursyv: true, k: 1 })) + halo(napys([kc[0], kc[1] + 6], 'c', { rozmir: 18, kursyv: true, k: 4 }));
  tilo += halo(napys(m([x1 - 0.17, y1 - 0.2, 0]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  const bb = m(ryad(na(u, DVERI.w * 0.5), DVERI.h - 0.2));
  tilo += halo(napys([bb[0], bb[1] + 6], 'β', { rozmir: 19, kursyv: true, k: 2 }));
  return svg(W, H, `Підлога — площина α, двері — площина β, відчинені на ${kut}°. Завіси — пряма b, нижній край дверей — пряма a, пряма c на підлозі перпендикулярна до a`, tilo);
}

// ——— Міст над дорогою: відстань між мимобіжними прямими ———

/** Висота мосту над дорогою (м) і межі повзунків (м від точки, де згори прямі перетинаються). */
export const MIST = { h: 5.5, mezha: 6 };
const COS_MOSTU = 0.5;
const SIN_MOSTU = Math.sqrt(3) / 2;
/** Точка M на дорозі a за `x` метрів, точка N на мосту b за `y` метрів від «перехрестя». Кут між прямими — 60°. */
export function mistDani(x: number, y: number) {
  const zhory = Math.sqrt(x * x + y * y - x * y);
  const mn = Math.hypot(MIST.h, zhory);
  const [doA, doB] = [2 * x === y, 2 * y === x];
  const dovzhyna = `MN = ${des(mn)} м.`;
  return {
    mn,
    zhory,
    doA,
    doB,
    vysnovok:
      doA && doB
        ? `${dovzhyna} Коротшого відрізка немає. Він перпендикулярний до обох прямих, а його довжина дорівнює висоті мосту.`
        : doA
          ? `${dovzhyna} До дороги a відрізок перпендикулярний, а до мосту b ні. Рухай точку N: можна коротше.`
          : doB
            ? `${dovzhyna} До мосту b відрізок перпендикулярний, а до дороги a ні. Рухай точку M: можна коротше.`
            : `${dovzhyna} Відрізок не перпендикулярний ні до дороги a, ні до мосту b. Рухай точки: можна коротше.`,
  };
}
const naDorozi = (x: number): V3 => [x, 0, 0];
const naMostu = (y: number): V3 => [y * COS_MOSTU, y * SIN_MOSTU, MIST.h];

/** Дорога a і міст b над нею: відрізок MN сполучає їх. */
export function mistNadDorohoiu(x: number, y: number) {
  const { doA, doB, mn } = mistDani(x, y);
  const K = MIST.mezha + 0.9;
  const { m, W, H } = ekran([naDorozi(-K), naDorozi(K), [-K, -1.3, 0], [K, 1.3, 0], naMostu(-K), naMostu(K), [0, 0, -1.15]], 20.5, 8);
  const smuha = (p: V3, q: V3, poperek: V3) => [suma(p, poperek), suma(q, poperek), riz(q, poperek), riz(p, poperek)].map(m);
  let tilo = mnohokutnyk(smuha(naDorozi(-K), naDorozi(K), [0, 1.3, 0]), 0, 0.09, 1);
  const [M, N] = [naDorozi(x), naMostu(y)];
  const popM: V3 = [-SIN_MOSTU * 1.1, COS_MOSTU * 1.1, 0];
  tilo += vidrizok(m(naDorozi(-K)), m(naDorozi(K)), { k: 1, tovshch: 3.2 });
  tilo += mnohokutnyk(smuha(naMostu(-K), naMostu(K), popM), 2, 0.16, 1);
  tilo += vidrizok(m(naMostu(-K)), m(naMostu(K)), { k: 2, tovshch: 3.2 });
  tilo += vidrizok(m(M), m(N), { k: 4, tovshch: 3.2 });
  const uhoru = na(riz(N, M), 1 / mn);
  const [ea, eb]: V3[] = [[1, 0, 0], [COS_MOSTU, SIN_MOSTU, 0]];
  if (doA) tilo += priamyiKut(m, M, ea, uhoru, 0.85, 0);
  if (doB) tilo += priamyiKut(m, N, eb, na(uhoru, -1), 0.85, 0);
  tilo += krapka(m(M), 4) + krapka(m(N), 4);
  const [pm, pn] = [m(M), m(N)];
  tilo += halo(napys([pm[0] + (x > 0 ? 13 : -13), pm[1] + 17], 'M', { rozmir: 16 })) + halo(napys([pn[0] - 13, pn[1] - 7], 'N', { rozmir: 16 }));
  const [ka, kb] = [m(naDorozi(K)), m(naMostu(K))];
  tilo += halo(napys([ka[0] - 9, ka[1] - 7], 'a', { rozmir: 18, kursyv: true, k: 1 })) + halo(napys([kb[0] + 4, kb[1] + 21], 'b', { rozmir: 18, kursyv: true, k: 2 }));
  return svg(W, H, `Дорога — пряма a, міст над нею — пряма b. Відрізок MN сполучає точку M на дорозі з точкою N на мосту`, tilo);
}

/** Те саме згори: прямі «перетинаються», а відрізок MN видно як відстань між M і N на плані. */
export function mistZhory(x: number, y: number) {
  const K = MIST.mezha + 0.6;
  const k = 10.5;
  const [W, H] = [2 * K * k + 30, 2 * K * SIN_MOSTU * k + 28];
  const m = ([a, b]: [number, number]): P => [W / 2 + a * k, H / 2 - b * k];
  const naB = (t: number): [number, number] => [t * COS_MOSTU, t * SIN_MOSTU];
  let tilo = vidrizok(m([-K, 0]), m([K, 0]), { k: 1, tovshch: 2.8 }) + vidrizok(m(naB(-K)), m(naB(K)), { k: 2, tovshch: 2.8 });
  const [M, N] = [m([x, 0]), m(naB(y))];
  const razom = Math.hypot(M[0] - N[0], M[1] - N[1]) < 1;
  if (!razom) tilo += vidrizok(M, N, { k: 4, tovshch: 2.8 });
  tilo += krapka(M, 4) + krapka(N, 4);
  if (razom) tilo += halo(napys([M[0] + 20, M[1] + 18], 'M, N', { rozmir: 14 }));
  // Міст іде знизу зліва вгору праворуч: N пишемо над ним ліворуч або під ним праворуч, а M — по інший бік дороги від N.
  else if (y >= 0) tilo += halo(napys([N[0] - 11, N[1] - 6], 'N', { rozmir: 14 })) + halo(napys([M[0] + (x >= 0 ? 6 : -9), M[1] + 18], 'M', { rozmir: 14 }));
  else tilo += halo(napys([N[0] + 14, N[1] + 8], 'N', { rozmir: 14 })) + halo(napys([M[0] + (x > 0 ? 10 : -9), M[1] - 8], 'M', { rozmir: 14 }));
  return svg(Math.round(W), Math.round(H), 'Вигляд згори: прямі a і b наче перетинаються, а точки M і N видно на них', tilo);
}

// ——— Олівець і лінійка: кут між прямою і площиною ———

/** Кут олівця з аркушем (градуси) і межі повороту лінійки від проєкції. */
export const OLIVETS = { kut: 50, vid: -30, do: 90, krok: 15 };
export const kutZLiniikoiu = (psi: number) => Math.acos(Math.cos(OLIVETS.kut * RAD) * Math.cos(psi * RAD)) / RAD;
export function olivetsDani(psi: number) {
  const kut = Math.round(kutZLiniikoiu(psi));
  return {
    kut,
    vysnovok:
      psi === 0
        ? `Лінійка лежить уздовж проєкції BH. Кут ${kut}° найменший з усіх: це і є кут між олівцем і аркушем.`
        : psi === 90
          ? `Лінійка перпендикулярна до проєкції BH, тож і до олівця: кут 90°, найбільший з усіх.`
          : `Лінійка відхилена від проєкції BH на ${Math.abs(psi)}°. Кут між олівцем і лінійкою ${kut}°. Чи можна менше?`,
  };
}

/** Аркуш α, олівець AB (B — кінчик на аркуші), проєкція BH і лінійка (пряма x) через точку B. */
export function olivetsILiniika(psi: number) {
  const [X, Y] = [1.45, 1.15];
  const B: V3 = [-0.5, 0.42, 0];
  const g = OLIVETS.kut * RAD;
  const L = 1.8;
  const napriam = (kut: number): V3 => [Math.cos((kut - 32) * RAD), Math.sin((kut - 32) * RAD), 0];
  const h = napriam(0);
  const A: V3 = suma(B, na(h, L * Math.cos(g)), [0, 0, L * Math.sin(g)]);
  const Hh: V3 = [A[0], A[1], 0];
  const { m, W, H } = ekran([[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0], suma(A, [0, 0, 0.1])], 84, 10);
  const e = napriam(psi);
  const doOlivtsia = na(riz(A, B), 1 / L);
  let tilo = mnohokutnyk(([[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0]] as V3[]).map(m), 3, 0.15, 1.5);
  // Лінійка: смужка вздовж прямої x, до краю аркуша.
  const doKraiu = (d: V3) => Math.min((d[0] > 0 ? X - 0.12 - B[0] : X - 0.12 + B[0]) / Math.max(Math.abs(d[0]), 1e-9), (d[1] > 0 ? Y - 0.12 - B[1] : Y - 0.3 + B[1]) / Math.max(Math.abs(d[1]), 1e-9), 1.55);
  const [x1, x2] = [suma(B, na(e, -Math.min(doKraiu(na(e, -1)), 0.75))), suma(B, na(e, doKraiu(e)))];
  const pop: V3 = na([e[1], -e[0], 0], 0.13);
  tilo += mnohokutnyk([x1, x2, suma(x2, pop), suma(x1, pop)].map(m), 4, 0.2, 0);
  tilo += vidrizok(m(B), m(Hh), { k: 1, tovshch: 3.2 }) + vidrizok(m(A), m(Hh), { k: 0, tovshch: 1.6, shtrykh: true });
  tilo += priamyiKut(m, Hh, na(h, -1), [0, 0, 1], 0.15, 0);
  tilo += vidrizok(m(x1), m(x2), { k: 4, tovshch: 3 });
  const d = duha(m, B, e, doOlivtsia, 0.55, 4);
  tilo += psi === 90 ? priamyiKut(m, B, e, doOlivtsia, 0.2, 4) : d.s;
  tilo += vidrizok(m(B), m(A), { k: 2, tovshch: 6 });
  tilo += krapka(m(B)) + krapka(m(Hh), 1, 3.4);
  const zaDuhoiu = m(suma(B, na(riz(d.seredyna, B), 0.86 / 0.55)));
  tilo += halo(napys([zaDuhoiu[0] + (psi === 0 ? 2 : 0), zaDuhoiu[1] + 5], `${Math.round(kutZLiniikoiu(psi))}°`, { k: 4, rozmir: 16 }));
  const [pa, pb, ph, px] = [A, B, Hh, x2].map(m);
  tilo += halo(napys([pa[0] - 14, pa[1] + 8], 'A', { rozmir: 16 })) + halo(napys([pb[0] - 11, pb[1] - 8], 'B', { rozmir: 16 })) + halo(napys([ph[0] + 14, ph[1] + (psi === 0 ? -3 : 4)], 'H', { rozmir: 16 }));
  const dali = m(suma(x2, na(e, 0.13)));
  tilo += halo(napys([dali[0] + (dali[0] - px[0]) * 0.2, dali[1] + 6], 'x', { rozmir: 18, kursyv: true, k: 4 }));
  tilo += halo(napys(m([-X + 0.2, Y - 0.17, 0]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  return svg(W, H, `Аркуш — площина α, олівець AB торкається її в точці B, BH — його проєкція, лінійка — пряма x через точку B`, tilo);
}

// ——— Щит від дощу: площа ортогональної проєкції ———

/** Щит: довжина нижнього краю і ширина (м); повзунок — кут нахилу. */
export const SHCHYT = { a: 4, b: 3, krok: 15, do: 90 };
export function shchytDani(phi: number) {
  const c = Math.cos(phi * RAD);
  const shyryna = phi === 90 ? 0 : SHCHYT.b * c;
  const S = SHCHYT.a * SHCHYT.b;
  const zapys = (v: number) => (Math.abs(v - Math.round(v * 10) / 10) < 1e-9 ? '=' : '≈');
  return {
    shyryna,
    suho: SHCHYT.a * shyryna,
    vysnovok:
      phi === 0
        ? `Щит лежить на землі: під ним сухо рівно стільки, яка його площа, ${S} м².`
        : phi === 90
          ? 'Щит стоїть прямовисно: його проєкція стала відрізком, і сухого місця немає.'
          : `Довжина сухого місця ${SHCHYT.a} м, а ширина ${SHCHYT.b} · cos ${phi}° ${zapys(shyryna)} ${des(shyryna)} м. Площа ${S} · cos ${phi}° ${zapys(S * c)} ${des(S * c)} м².`,
  };
}

/** Похилий щит β, нижній край якого лежить на землі α, і суха ділянка під ним: ортогональна проєкція щита. */
export function shchytVidDoshchu(phi: number) {
  const { a, b } = SHCHYT;
  const [x0, x1, y0, y1] = [-1.1, a + 0.9, -3.6, 1];
  const { m, W, H } = ekran([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [0, 0, 4.1], [a, 0, 4.1]], 34, 8);
  const [c, s] = [phi === 90 ? 0 : Math.cos(phi * RAD), Math.sin(phi * RAD)];
  // Нижній край — ближче до нас, верхній піднято: щит видно зверху.
  const nyz = -b + 0.2;
  const T = (x: number, t: number): V3 => [x, nyz + t * c, t * s];
  const Z = (x: number, t: number): V3 => [x, nyz + t * c, 0];
  let tilo = mnohokutnyk(([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]] as V3[]).map(m), 3, 0.13, 1.4);
  // Краплі: прямовисні риски, що закінчуються на щиті.
  let doshch = '';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
    const p = m(T(0.25 + (i * (a - 0.5)) / 8, b * (0.2 + 0.3 * j)));
    const dov = 15 + ((i * 7 + j * 5) % 4) * 5;
    doshch += `M ${f(p[0])} ${f(p[1] - 4)} V ${f(Math.max(4, p[1] - 4 - dov))} `;
  }
  tilo += mnohokutnyk([T(0, 0), T(a, 0), T(a, b), T(0, b)].map(m), 2, 0.3, 2.2);
  if (phi < 90) tilo += mnohokutnyk([Z(0, 0), Z(a, 0), Z(a, b), Z(0, b)].map(m), 1, phi ? 0.5 : 0.25, phi ? 2 : 0);
  if (phi > 0 && phi < 90) for (const x of [0, a]) tilo += vidrizok(m(T(x, b)), m(Z(x, b)), { k: 0, tovshch: 1.4, shtrykh: true });
  if (phi > 0 && phi < 90) {
    const d = duha(m, T(a, 0), [0, 1, 0], [0, c, s], 0.95, 4, 2.2);
    const p = m(suma(T(a, 0), na(riz(d.seredyna, T(a, 0)), 1.75)));
    tilo += d.s + halo(napys([p[0] + 13, p[1] + 5], `${phi}°`, { k: 4, rozmir: 15 }));
  }
  tilo += `<path d="${doshch}" stroke="var(--ill-1)" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.65"/>`;
  tilo += vidrizok(m(T(0, 0)), m(T(a, 0)), { k: 0, tovshch: 3 });
  const n = m(T(a / 2, 0));
  tilo += halo(napys([n[0], n[1] + 17], `${a} м`, { rozmir: 15 }));
  const l = m(T(0, b / 2));
  tilo += halo(napys([l[0] - 20, l[1] + 3], `${b} м`, { rozmir: 15 }));
  tilo += halo(napys(m([x1 - 0.4, y0 + 0.45, 0]), 'α', { rozmir: 19, kursyv: true, k: 3 }));
  const bb = m(T(a - 0.45, b - 0.45));
  if (phi > 0) tilo += halo(napys([bb[0], bb[1] + 6], 'β', { rozmir: 19, kursyv: true, k: 2 }));
  return svg(W, H, `Прямокутний щит β розмірами ${a} м і ${b} м нахилено до землі α під кутом ${phi}°. Під ним суха ділянка — його проєкція`, tilo);
}

/** Те саме згори: суха ділянка всередині контуру щита, що лежить на землі. */
export function shchytZhory(phi: number) {
  const { a, b } = SHCHYT;
  const { shyryna } = shchytDani(phi);
  const [k, x0, y0] = [36, 12, 26];
  const [W, H] = [a * k + x0 + 92, b * k + y0 + 12];
  const pr = (h: number, o: string) => `<rect x="${x0}" y="${f(y0 + (b - h) * k)}" width="${a * k}" height="${f(h * k)}" ${o}/>`;
  let tilo = pr(b, 'fill="var(--ill-2)" fill-opacity="0.14" stroke="var(--ill-2)" stroke-width="1.6" stroke-dasharray="5 4"');
  if (shyryna) tilo += pr(shyryna, 'fill="var(--ill-1)" fill-opacity="0.45" stroke="var(--ill-1)" stroke-width="2"');
  else tilo += vidrizok([x0, y0 + b * k], [x0 + a * k, y0 + b * k], { k: 1, tovshch: 4 });
  for (let i = 1; i < a; i++) tilo += `<path d="M ${x0 + i * k} ${f(y0 + (b - shyryna) * k)} V ${y0 + b * k}" stroke="var(--ill-1)" stroke-width="1"/>`;
  for (let j = 1; j < b; j++) if (shyryna) tilo += `<path d="M ${x0} ${f(y0 + b * k - (j * shyryna * k) / b)} H ${x0 + a * k}" stroke="var(--ill-1)" stroke-width="1"/>`;
  tilo += napys([x0 + (a * k) / 2, y0 - 9], `${a} м`, { rozmir: 15 });
  const sered = y0 + (b - shyryna / 2) * k;
  const shyr = phi === 90 ? '0 м' : phi === 0 ? `${b} м` : `${b}·cos ${phi}°`;
  tilo += napys([x0 + a * k + 9 + shyr.length * 4.2, Math.min(sered, y0 + b * k - 4) + 5], shyr, { rozmir: 15, k: 1 });
  return svg(W, H, `Вигляд згори: суха ділянка ${a} м завдовжки, її ширина ${phi === 0 ? `${b} м` : `${b} · cos ${phi}°`}; пунктиром показано щит, що лежить на землі`, tilo);
}

// ——— Список моделей для компонента ModelProstoru ———

export interface Model {
  povzunky: { nazva: string; min: number; max: number; krok: number; spochatku: number; stan: (v: number) => string }[];
  malunok: (...v: number[]) => string;
  /** Вигляд згори — менший малюнок поруч. */
  zhory?: (...v: number[]) => string;
  vysnovok: (...v: number[]) => string;
}
const zaMetriv = (v: number) => (v === 0 ? 'біля перехрестя' : `за ${Math.abs(v)} м ${v > 0 ? 'праворуч' : 'ліворуч'} від перехрестя`);
export const MODELI = {
  /** Як виміряти двогранний кут: ноутбук і два промені з точки на завісі. */
  noutbuk: {
    povzunky: [
      { nazva: 'Відкривай кришку', min: KRYSHKA.vid, max: KRYSHKA.do, krok: KRYSHKA.krok, spochatku: 110, stan: (v) => `кришку відкрито на ${v}°` },
      { nazva: 'Повертай промені', min: PROMENI.vid, max: PROMENI.do, krok: PROMENI.krok, spochatku: 45, stan: (v) => `промені під кутом ${v}° до ребра` },
    ],
    malunok: dvohrannyiKut,
    vysnovok: (phi, delta) => dvohrannyiKutDani(phi, delta).vysnovok,
  },
  /** Ознака перпендикулярності площин: двері над підлогою. */
  dveri: {
    povzunky: [{ nazva: 'Відчиняй двері', min: 0, max: 90, krok: 5, spochatku: 60, stan: (v) => `двері відчинено на ${v}°` }],
    malunok: dveriNadPidlohoiu,
    vysnovok: dveriNadPidlohoiuDani,
  },
  /** Відстань між мимобіжними прямими: міст над дорогою. */
  mist: {
    povzunky: [
      { nazva: 'Точка M на дорозі', min: -MIST.mezha, max: MIST.mezha, krok: 1, spochatku: 4, stan: (v) => `точка M ${zaMetriv(v)}` },
      { nazva: 'Точка N на мосту', min: -MIST.mezha, max: MIST.mezha, krok: 1, spochatku: -3, stan: (v) => `точка N ${zaMetriv(v)}` },
    ],
    malunok: mistNadDorohoiu,
    zhory: mistZhory,
    vysnovok: (x, y) => mistDani(x, y).vysnovok,
  },
  /** Кут між прямою і площиною: олівець над аркушем і лінійка. */
  olivets: {
    povzunky: [{ nazva: 'Повертай лінійку', min: OLIVETS.vid, max: OLIVETS.do, krok: OLIVETS.krok, spochatku: 60, stan: (v) => `лінійка за ${Math.abs(v)}° від проєкції` }],
    malunok: olivetsILiniika,
    vysnovok: (psi) => olivetsDani(psi).vysnovok,
  },
  /** Площа ортогональної проєкції: похилий щит від дощу. */
  shchyt: {
    povzunky: [{ nazva: 'Піднімай щит', min: 0, max: SHCHYT.do, krok: SHCHYT.krok, spochatku: 30, stan: (v) => `щит нахилено на ${v}°` }],
    malunok: shchytVidDoshchu,
    zhory: shchytZhory,
    vysnovok: (phi) => shchytDani(phi).vysnovok,
  },
} satisfies Record<string, Model>;
export type VydModeli = keyof typeof MODELI;

// ——— Готові малюнки до задач ———

type Pidpysy = Record<string, string>;
type Liniia = NonNullable<PloshchynyOpts['linii']>[number];
const vidrizkom = (s: string) => s.match(/[A-Z]1?/g) as [string, string];
const pid = (p: Pidpysy, s: string) => p[s] ?? p[vidrizkom(s).reverse().join('')];
const liniia = (p: Pidpysy, s: string, k: number, tonka = false): Liniia => ({ vid: vidrizkom(s), k, tonka, pidpys: pid(p, s) });

export interface TochkaNaHraniOpts {
  /** Двогранний кут на малюнку, градуси (гострий). */
  phi?: number;
  /** Підписи відрізків AK (до ребра), AB (до другої грані), BK. */
  pidpysy?: Pidpysy;
  /** Підпис лінійного кута AKB: «30°», «?». */
  kut?: string;
  W?: number;
}
/** Двогранний кут із ребром a: точка A на грані β, AB ⊥ α, AK ⊥ a. Кут AKB — лінійний. */
export function tochkaNaHrani({ phi = 60, pidpysy: p = {}, kut, W = 310 }: TochkaNaHraniOpts = {}) {
  const [X, Y, L] = [2.25, 1.75, 1.7];
  const u: V3 = [-Math.cos(phi * RAD), 0, Math.sin(phi * RAD)];
  const K: V3 = [0, 0.45, 0];
  const A = suma(K, na(u, L));
  return ploshchynyIPriami({
    ploshchyny: [
      { kut: [0, 0, 0], u: [-X, 0, 0], v: [0, Y, 0], nazva: 'α' },
      { kut: [0, 0, 0], u: na(u, X), v: [0, Y, 0], nazva: 'β', k: 1 },
    ],
    tochky: { A, B: [A[0], A[1], 0], K, a1: [0, 0, 0], a2: [0, Y, 0] },
    bezNazv: ['a1', 'a2'],
    linii: [{ vid: ['a1', 'a2'], k: 0, nazva: 'a' }, liniia(p, 'BK', 1), liniia(p, 'AK', 2), liniia(p, 'AB', 4)],
    kuty: [['B', 'A', 'K'], ['K', 'a2', 'A'], ['K', 'a2', 'B']],
    duhy: kut ? [{ kut: ['K', 'A', 'B'], pidpys: kut, r: 34 }] : [],
    W,
  });
}

export interface KutPloshchynOpts {
  /** Гострий кут між площинами, градуси. */
  phi?: number;
  /** Підписи двох суміжних кутів при точці O: гострого і тупого («60°», «?»); порожній рядок — лише дуга. */
  hostryi?: string;
  tupyi?: string;
  W?: number;
}
/** Дві площини α і β перетинаються по прямій a; прямі b (в α) і c (у β) проходять через точку O і перпендикулярні до a. */
export function kutMizhPloshchynamy({ phi = 60, hostryi, tupyi, W = 330 }: KutPloshchynOpts = {}) {
  const [Y, L, N] = [1.6, 1.5, 1.25];
  const u: V3 = [-Math.cos(phi * RAD), 0, Math.sin(phi * RAD)];
  const O: V3 = [0, 0.55, 0];
  return ploshchynyIPriami({
    ploshchyny: [
      { kut: [-L, 0, 0], u: [2 * L, 0, 0], v: [0, Y, 0], nazva: 'α' },
      { kut: na(u, -N), u: na(u, 2 * N), v: [0, Y, 0], nazva: 'β', k: 1 },
    ],
    tochky: { O, a1: [0, 0, 0], a2: [0, Y, 0], b1: suma(O, [1.2, 0, 0]), b2: suma(O, [-1.2, 0, 0]), c1: suma(O, na(u, -1)), c2: suma(O, na(u, 1)) },
    bezNazv: ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'],
    linii: [
      { vid: ['a1', 'a2'], k: 0, nazva: 'a' },
      { vid: ['b1', 'b2'], k: 3, nazva: 'b' },
      { vid: ['c1', 'c2'], k: 1, nazva: 'c' },
    ],
    duhy: [
      ...(hostryi === undefined ? [] : [{ kut: ['O', 'b2', 'c2'] as [string, string, string], pidpys: hostryi, k: 4, r: 34 }]),
      ...(tupyi === undefined ? [] : [{ kut: ['O', 'b1', 'c2'] as [string, string, string], pidpys: tupyi, k: 2, r: 26 }]),
    ],
    W,
  });
}

export interface DviPloshchynyOpts {
  /**
   * pryamokutnyky — прямокутники ABCD (в α) і ABMN (у β) зі спільною стороною AB (BM над B, AN над A); trykutnyky — трикутники ABC (у β) і ABD (в α)
   * з висотами CK і DK; vidrizok — відрізок AB з кінцями в площинах і перпендикуляри AA₁, BB₁ до лінії перетину.
   */
  vyd?: 'pryamokutnyky' | 'trykutnyky' | 'vidrizok';
  pidpysy?: Pidpysy;
  /** Додаткові відрізки (кольором похилої): 'DN', 'CN'. */
  linii?: string[];
  /** Допоміжні відрізки в площинах: 'AC'. */
  tonki?: string[];
  W?: number;
}
/** Дві перпендикулярні площини α (горизонтальна) і β (прямовисна) з фігурами, що мають спільну сторону або сполучені відрізком. */
export function dviPloshchyny({ vyd = 'pryamokutnyky', pidpysy: p = {}, linii = [], tonki = [], W = 320 }: DviPloshchynyOpts = {}) {
  const [X, Y, Z] = [2.75, 1.65, 1.5];
  const ploshchyny: PloshchynyOpts['ploshchyny'] = [
    { kut: [0, -Y, 0], u: [X, 0, 0], v: [0, Y, 0], nazva: 'α' },
    { kut: [0, 0, 0], u: [X, 0, 0], v: [0, 0, Z], nazva: 'β', k: 1 },
  ];
  const dodatkovi = [...linii.map((s) => liniia(p, s, 2)), ...tonki.map((s) => liniia(p, s, 0, true))];
  if (vyd === 'pryamokutnyky')
    return ploshchynyIPriami({
      ploshchyny,
      tochky: { A: [0.92, 0, 0], B: [2.42, 0, 0], C: [2.42, -1.15, 0], D: [0.92, -1.15, 0], M: [2.42, 0, 1.12], N: [0.92, 0, 1.12] },
      fihury: [{ tochky: ['A', 'B', 'C', 'D'], k: 3 }, { tochky: ['A', 'B', 'M', 'N'], k: 1 }],
      linii: [...['BC', 'CD', 'AD'].map((s) => liniia(p, s, 3)), ...['BM', 'MN', 'AN'].map((s) => liniia(p, s, 1)), liniia(p, 'AB', 0), ...dodatkovi],
      kuty: [['B', 'M', 'C'], ['B', 'M', 'A']],
      nazovni: true,
      W,
    });
  if (vyd === 'trykutnyky')
    return ploshchynyIPriami({
      ploshchyny,
      tochky: { A: [0.3, 0, 0], B: [2.6, 0, 0], C: [1.45, 0, 1.12], D: [1.45, -1.4, 0], K: [1.45, 0, 0] },
      fihury: [{ tochky: ['A', 'B', 'C'], k: 1 }, { tochky: ['A', 'B', 'D'], k: 3 }],
      linii: [...['AC', 'BC'].map((s) => liniia(p, s, 1)), ...['AD', 'BD'].map((s) => liniia(p, s, 3)), liniia(p, 'AB', 0), liniia(p, 'CK', 4), { ...liniia(p, 'DK', 4), zboku: true }, ...dodatkovi],
      kuty: [['K', 'B', 'C'], ['K', 'B', 'D']],
      nazovni: true,
      W,
    });
  return ploshchynyIPriami({
    ploshchyny,
    tochky: { A: [0.65, 0, 1.1], A1: [0.65, 0, 0], B: [1.95, -1.15, 0], B1: [1.95, 0, 0] },
    linii: [liniia(p, 'AA1', 4), liniia(p, 'BB1', 4), liniia(p, 'A1B1', 0), liniia(p, 'AB', 2), ...dodatkovi],
    kuty: [['A1', 'A', 'B1'], ['B1', 'B', 'A1']],
    W,
  });
}
