// Графіки, складені зі шматків (10 клас, § 1–2): кожен шматок — своя формула на своєму проміжку, на кінцях —
// зафарбовані (точка належить графіку) або порожні кружечки. Ще вміє вертикальні й горизонтальні прямі-перевірки зі
// спільними точками, довільну криву (коло, парабола «на боці»), точки з підписами (зокрема x₁, f(x₁) на осях), пари
// симетричних точок і осі з власною ціною клітинки («1 клітинка — 30 грн», «1 клітинка — 0,5»). Спільне для компонентів HrafikKuskiv,
// SimiaStepeniv, KorinIPriama і тренажерів (поле `malunok`).
// Підписи точок і `opys` задає той, хто викликає, тож малюнок не видає відповідь.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { masshtab, shmatky, sitka, tochkySvg, type Vikno } from './sitka.ts';

export type { Vikno } from './sitka.ts';

export interface Kusok {
  f: (x: number) => number;
  /** Кінці проміжку; null — шматок іде за край малюнка (там кружечка немає). */
  vid: number | null;
  do_: number | null;
  /** Чи належить кінець графіку: зафарбований кружечок (так, за замовчуванням) чи порожній. */
  vidVkl?: boolean;
  doVkl?: boolean;
  /** Не малювати кружечків на кінцях: вітка y = k/x біля нуля, половина графіка. */
  bezKintsiv?: boolean;
  kolir?: 1 | 2 | 3 | 4;
  /** Пунктиром: нижня вітка y = −√x, якої в рівнянні немає. */
  punktyr?: boolean;
}

export interface TochkaKuska {
  x: number;
  y: number;
  /** Підпис біля точки: «A», «?», «(4; 2)». */
  pidpys?: string;
  /** Підпис ліворуч від точки: біля кривої, що йде вгору, вільно саме там. */
  livoruch?: boolean;
  /** На скільки пікселів підняти підпис, щоб він не лежав на пологій кривій. */
  pidniaty?: number;
  kolir?: 1 | 2 | 3 | 4;
  /** Пунктир від точки до осей: до осі x, до осі y або до обох. */
  punktyr?: 'x' | 'y' | 'oby';
  /** Підписи на осях навпроти точки: «x₁» під віссю x, «f(x₁)» біля осі y. */
  naX?: string;
  naY?: string;
}

export interface HrafikKuskivOpts {
  kusky?: Kusok[];
  /** Довільні лінії точками [x, y] — для ліній, які не є графіком функції. */
  kryvi?: [number, number][][];
  /** Вертикальні прямі x = c (пунктиром) і їхні спільні точки з лінією. */
  vertykali?: number[];
  /** Горизонтальні прямі y = c; спільні точки показуємо, лише якщо `horyzontaliTochky`. */
  horyzontali?: number[];
  horyzontaliTochky?: boolean;
  tochky?: TochkaKuska[];
  /** Пунктирні відрізки між двома точками [x, y] — пари симетричних точок. */
  vidrizky?: { a: [number, number]; b: [number, number]; kolir?: 1 | 2 | 3 | 4 }[];
  /** Малюнок «у загальному вигляді»: без сітки й чисел на осях. */
  zahalnyi?: boolean;
  /** Скільки одиниць у клітинці сітки: 30 на осі y — підписи 30, 60, 90…; 0,5 — підписані лише цілі числа. */
  odX?: number;
  odY?: number;
  /** Назви осей замість x та y. */
  nazvaX?: string;
  nazvaY?: string;
  /** aria-label: не має видавати відповідь. */
  opys: string;
}

const r1 = (n: number) => n.toFixed(1);
const minus = (n: number) => `${n < 0 ? '−' : ''}${String(Math.abs(n)).replace('.', ',')}`;
const TLO = 'stroke="var(--ill-paper)" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round"';
const maizhe = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Чи належить x проміжку шматка (з урахуванням кінців). */
export const uKusku = (k: Kusok, x: number) =>
  (k.vid === null || x > k.vid || (x === k.vid && k.vidVkl !== false)) && (k.do_ === null || x < k.do_ || (x === k.do_ && k.doVkl !== false));

/** Усі значення y, які лінія має над точкою x: для функції їх не більше одного. */
export function znachenniaNad(x: number, kusky: Kusok[] = [], kryvi: [number, number][][] = []) {
  const ys = kusky.filter((k) => uKusku(k, x)).map((k) => k.f(x));
  for (const pts of kryvi)
    for (let i = 1; i < pts.length; i++) {
      const [[x1, y1], [x2, y2]] = [pts[i - 1], pts[i]];
      if (x1 === x2 || (x - x1) * (x - x2) > 0) continue;
      ys.push(y1 + ((y2 - y1) * (x - x1)) / (x2 - x1));
    }
  const rizni: number[] = [];
  for (const y of ys.filter(Number.isFinite)) if (!rizni.some((z) => Math.abs(z - y) < 0.02)) rizni.push(y);
  return rizni.sort((a, b) => a - b);
}

/** Точки, у яких лінія має ординату y (зміна знака f(x) − y; кінці шматків — за кружечками). */
export function argumentyDlia(y: number, kusky: Kusok[], v: Vikno, n = 4000) {
  const xs: number[] = [];
  const dodaty = (x: number) => {
    if (!xs.some((z) => Math.abs(z - x) < 0.02)) xs.push(Math.round(x * 1000) / 1000);
  };
  for (const k of kusky) {
    const a = k.vid ?? v.xMin - 0.5;
    const b = k.do_ ?? v.xMax + 0.5;
    const g = (x: number) => k.f(x) - y;
    let xp = a;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      if (Math.abs(g(x)) < 1e-9) {
        if (uKusku(k, i === 0 ? a : i === n ? b : x)) dodaty(x);
      } else if (i > 0 && g(xp) * g(x) < 0 && Math.abs(g(xp)) > 1e-9) {
        let [p, q] = [xp, x];
        for (let j = 0; j < 50; j++) {
          const m = (p + q) / 2;
          if (g(p) * g(m) <= 0) q = m;
          else p = m;
        }
        dodaty((p + q) / 2);
      }
      xp = x;
    }
  }
  return xs.sort((a, b) => a - b);
}

export function hrafikKuskiv(v: Vikno, o: HrafikKuskivOpts) {
  const { kusky = [], kryvi = [], vertykali = [], horyzontali = [], tochky = [], odX = 1, odY = 1 } = o;
  const { kl, W, H, X, Y } = masshtab(v);
  // Далі всі координати — у клітинках: значення ділимо на ціну клітинки.
  const xk = (x: number) => x / odX;
  const yk = (y: number) => y / odY;
  // Назви осей малюємо пізніше, поверх ліній: графік часто проходить саме біля кінця осі.
  let s = sitka(v).replace(/<text [^>]*>[xy]<\/text>/g, '');
  if (o.zahalnyi) s = s.replace(/<line [^>]*stroke-width="0\.6"[^>]*\/>/g, '');

  const kol = (n: number) => `var(--ill-${n})`;
  for (const x of vertykali)
    s += `<line x1="${r1(X(xk(x)))}" y1="${r1(Y(v.yMax + 0.5))}" x2="${r1(X(xk(x)))}" y2="${r1(Y(v.yMin - 0.5))}" stroke="var(--ill-4)" stroke-width="2" stroke-dasharray="6 4"/>`;
  for (const y of horyzontali)
    s += `<line x1="${r1(X(v.xMin - 0.5))}" y1="${r1(Y(yk(y)))}" x2="${r1(X(v.xMax + 0.5))}" y2="${r1(Y(yk(y)))}" stroke="var(--ill-2)" stroke-width="2.4"/>`;

  // Лінії.
  for (const k of kusky)
    for (const pts of shmatky((x) => yk(k.f(x * odX)), k.vid === null ? v.xMin - 0.5 : xk(k.vid), k.do_ === null ? v.xMax + 0.5 : xk(k.do_), v))
      s += `<polyline points="${tochkySvg(pts, X, Y)}" fill="none" stroke="${kol(k.kolir ?? 1)}" stroke-width="${k.punktyr ? 2.4 : 3}"${k.punktyr ? ' stroke-dasharray="6 5"' : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const pts of kryvi)
    s += `<polyline points="${tochkySvg(pts.map(([x, y]): [number, number] => [xk(x), yk(y)]), X, Y)}" fill="none" stroke="var(--ill-1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

  // Числа на осях — поверх ліній, з підкладкою.
  const krok = o.zahalnyi ? Infinity : kl < 18 ? 2 : 1;
  /** Чи підписувати клітинку n: коли клітинка — це 0,5, досить цілих чисел, бо «−1,5» не стало б поруч із «−1». */
  const pidpysuiemo = (n: number, od: number) => n !== 0 && (Number.isInteger(od) ? n % krok === 0 : !o.zahalnyi && Number.isInteger(n * od));
  for (let x = v.xMin; x <= v.xMax; x++)
    if (pidpysuiemo(x, odX)) s += `<text x="${r1(X(x))}" y="${r1(Y(0) + 15)}" text-anchor="middle" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(x * odX)}</text>`;
  for (let y = v.yMin; y <= v.yMax; y++)
    if (pidpysuiemo(y, odY)) s += `<text x="${r1(X(0) - 6)}" y="${r1(Y(y) + 3.5)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>${minus(y * odY)}</text>`;
  s += `<text x="${r1(X(0) - 6)}" y="${r1(Y(0) + 15)}" text-anchor="end" font-size="10" fill="var(--ill-muted)" ${TLO}>0</text>`;
  s += `<text x="${r1(W - 4)}" y="${r1(Y(0) - 8)}" text-anchor="end" font-size="13" font-style="italic" fill="var(--ill-ink)" ${TLO}>${o.nazvaX ?? 'x'}</text>`;
  s += `<text x="${r1(X(0) + 8)}" y="14" font-size="13" font-style="italic" fill="var(--ill-ink)" ${TLO}>${o.nazvaY ?? 'y'}</text>`;

  // Кінці шматків. Якщо два шматки сходяться в одній точці і вона належить графіку, кружечка немає: лінія суцільна.
  const kintsi = kusky.filter((k) => !k.bezKintsiv).flatMap((k) => [
    ...(k.vid !== null ? [{ x: k.vid, y: k.f(k.vid), vkl: k.vidVkl !== false, kolir: k.kolir ?? 1 }] : []),
    ...(k.do_ !== null ? [{ x: k.do_, y: k.f(k.do_), vkl: k.doVkl !== false, kolir: k.kolir ?? 1 }] : []),
  ]);
  kintsi.forEach((p, i) => {
    const para = kintsi.find((q, j) => j !== i && maizhe(q.x, p.x) && maizhe(q.y, p.y));
    if (para && (para.vkl || p.vkl)) return;
    s += `<circle cx="${r1(X(xk(p.x)))}" cy="${r1(Y(yk(p.y)))}" r="4.8" fill="${p.vkl ? kol(p.kolir) : 'var(--ill-paper)'}" stroke="${kol(p.kolir)}" stroke-width="2.2"/>`;
  });

  const spilna = (x: number, y: number) => `<circle cx="${r1(X(xk(x)))}" cy="${r1(Y(yk(y)))}" r="5.5" fill="var(--ill-4)" stroke="var(--ill-paper)" stroke-width="1.5"/>`;
  for (const x of vertykali) for (const y of znachenniaNad(x, kusky, kryvi)) s += spilna(x, y);
  if (o.horyzontaliTochky) for (const y of horyzontali) for (const x of argumentyDlia(y, kusky, v)) s += spilna(x, y);

  for (const { a, b, kolir = 4 } of o.vidrizky ?? [])
    s += `<line x1="${r1(X(xk(a[0])))}" y1="${r1(Y(yk(a[1])))}" x2="${r1(X(xk(b[0])))}" y2="${r1(Y(yk(b[1])))}" stroke="${kol(kolir)}" stroke-width="1.8" stroke-dasharray="5 4"/>`;

  for (const t of tochky) {
    const [px, py] = [X(xk(t.x)), Y(yk(t.y))];
    const kt = kol(t.kolir ?? 4);
    if (t.punktyr === 'x' || t.punktyr === 'oby') s += `<line x1="${r1(px)}" y1="${r1(py)}" x2="${r1(px)}" y2="${r1(Y(0))}" stroke="${kt}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
    if (t.punktyr === 'y' || t.punktyr === 'oby') s += `<line x1="${r1(px)}" y1="${r1(py)}" x2="${r1(X(0))}" y2="${r1(py)}" stroke="${kt}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
    s += `<circle cx="${r1(px)}" cy="${r1(py)}" r="5" fill="${kt}" stroke="var(--ill-paper)" stroke-width="1.5"/>`;
    if (t.naX) s += `<text x="${r1(px)}" y="${r1(Y(0) + (py > Y(0) + 1 ? -8 : 17))}" text-anchor="middle" font-size="14" font-style="italic" font-weight="700" fill="${kt}" ${TLO}>${t.naX}</text>`;
    if (t.naY) s += `<text x="${r1(X(0) + (px < X(0) - 1 ? 8 : -8))}" y="${r1(py + 5)}" text-anchor="${px < X(0) - 1 ? 'start' : 'end'}" font-size="14" font-style="italic" font-weight="700" fill="${kt}" ${TLO}>${t.naY}</text>`;
    if (t.pidpys) {
      const w = 7.4 * t.pidpys.length;
      const pravoruch = !t.livoruch && px + 9 + w <= W - 2;
      const vgori = py - 22 > 0;
      s += `<text x="${r1(px + (pravoruch ? 8 : -8))}" y="${r1(py + (vgori ? -8 - (t.pidniaty ?? 0) : 20))}" text-anchor="${pravoruch ? 'start' : 'end'}" font-size="13" font-weight="700" fill="${kt}" ${TLO}>${t.pidpys}</text>`;
    }
  }
  // Підписи ліворуч від осі y («120», «f(x₁)») бувають ширші, ніж місце до краю: тоді додаємо поле, а малюнок трохи зменшуємо.
  const pidpysyY = o.zahalnyi ? [] : Array.from({ length: v.yMax - v.yMin + 1 }, (_, i) => minus((v.yMin + i) * odY).length * 6 + 6);
  const pole = Math.max(0, Math.ceil(Math.max(0, ...pidpysyY, ...tochky.filter((t) => t.naY && t.x >= 0).map((t) => t.naY!.length * 8 + 8)) + 2 - X(0)));
  const k = Math.min(1, 330 / (W + pole));
  return `<svg viewBox="${-pole} 0 ${r1(W + pole)} ${r1(H)}" width="${r1((W + pole) * k)}" height="${r1(H * k)}" role="img" aria-label="${o.opys}">${s}</svg>`;
}
