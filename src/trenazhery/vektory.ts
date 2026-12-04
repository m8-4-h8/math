// Вектори на клітчастій сітці (9 клас, геометрія § 6–10): стрілки, назви зі стрілкою над буквами, «сходинки»
// x₂ − x₁ і y₂ − y₁, дуга кута між двома векторами зі спільним початком. Спільне для компонента VektoryNaSitci і тренажерів (vektorySvg — малюнок для поля `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { masshtab, sitka, tsyfry, type Vikno } from './sitka.ts';

export interface Vektor {
  /** «a», «AB» або вираз «a+b», «2a», «a−b», «−a»: стрілка малюється над кожною назвою (буквами). '' — без підпису. */
  nazva: string;
  A: [number, number];
  B: [number, number];
  /** Номер кольору ilustratsii.css (1–4) або 'ink'. */
  kolir?: 1 | 2 | 3 | 4 | 'ink';
  /** Пунктирні катети: по горизонталі x₂ − x₁ (синій) і по вертикалі y₂ − y₁ (помаранчевий). */
  kroky?: boolean;
  /** Букви біля початку й кінця: ['A', 'B']. */
  tochky?: [string, string];
  /** Пунктирна стрілка — допоміжна копія вектора (правило паралелограма, відкладений вектор). */
  punktyr?: boolean;
  /** Де вздовж стрілки підпис: 0 — біля початку, 1 — біля кінця (типово 0,5). Щоб підписи діагоналей не налізали. */
  nazvaT?: number;
  /** Відступ підпису від стрілки в пікселях: додатний — ліворуч від напрямку, від'ємний — праворуч (типово 15, зі «сходинкою» −15). */
  nazvaVidstup?: number;
}

/** Дуга кута між двома векторами зі спільним початком (номери у списку векторів). Прямий кут — квадратиком. */
export interface Duha {
  mizh: [number, number];
  /** Підпис біля дуги: «φ», «?», «45°». */
  pidpys?: string;
  kolir?: 1 | 2 | 3 | 4 | 'ink';
}

const r1 = (v: number) => v.toFixed(1);
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const HALO = 'stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke"';
export const kolirVektora = (k: Vektor['kolir'], i: number) => (k === 'ink' ? 'var(--ill-ink)' : `var(--ill-${k ?? (i % 4) + 1})`);

/** Межі сітки під усі точки (з початком координат, якщо є осі) і полем в одну клітинку. */
export function viknoVektoriv(vektory: Vektor[], osi: boolean): Vikno {
  const xs = vektory.flatMap((v) => [v.A[0], v.B[0]]).concat(osi ? [0] : []);
  const ys = vektory.flatMap((v) => [v.A[1], v.B[1]]).concat(osi ? [0] : []);
  return { xMin: Math.min(...xs) - 1, xMax: Math.max(...xs) + 1, yMin: Math.min(...ys) - 1, yMax: Math.max(...ys) + 1 };
}

/** Стрілка з (x1; y1) до (x2; y2) у пікселях. Нульовий вектор — точка. */
export function strilka(x1: number, y1: number, x2: number, y2: number, kolir: string, tovshchyna = 2.8, punktyr = false) {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (d < 1) return `<circle cx="${r1(x1)}" cy="${r1(y1)}" r="5" fill="${kolir}"/>`;
  const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d];
  const [h, w] = [12, 5.5];
  const [bx, by] = [x2 - ux * h, y2 - uy * h];
  return (
    `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(bx)}" y2="${r1(by)}" stroke="${kolir}" stroke-width="${tovshchyna}" stroke-linecap="round"${punktyr ? ' stroke-dasharray="7 5"' : ''}/>` +
    `<path d="M ${r1(x2)} ${r1(y2)} L ${r1(bx - uy * w)} ${r1(by + ux * w)} L ${r1(bx + uy * w)} ${r1(by - ux * w)} Z" fill="${kolir}"/>`
  );
}

/** Шматки підпису: назви векторів (букви) і решта (числа, знаки). «2a−b» → 2, a, −, b. Знаки + і − між шматками —
 *  з пробілами, на початку (−a) — без. */
export function shmatkyNazvy(t: string): { tekst: string; vektor: boolean }[] {
  return (t.match(/[A-Za-z]+|[^A-Za-z]+/g) ?? []).map((tekst, i) => {
    const vektor = /^[A-Za-z]/.test(tekst);
    const z = tekst.replace(/-/g, '−');
    return { vektor, tekst: vektor ? tekst : i === 0 ? z.replace(/\s+/g, '') : z.replace(/\s*([+−])\s*/g, ' $1 ') };
  });
}

/** Назва вектора зі стрілкою над нею: центр (x; y) — середина тексту. Мала буква — курсивом. Для виразу («a+b», «2a»)
 *  стрілка лише над буквами. */
export function nazvaVektora(x: number, y: number, t: string, kolir: string, rozmir = 15) {
  const shmatky = shmatkyNazvy(t).map((sh) => ({ ...sh, shyryna: sh.tekst.length * rozmir * (sh.vektor ? 0.62 : 0.55) }));
  const vsia = shmatky.reduce((a, sh) => a + sh.shyryna, 0);
  const yS = y - rozmir * 0.72;
  let x0 = x - vsia / 2;
  let s = '';
  for (const sh of shmatky) {
    const xc = x0 + sh.shyryna / 2;
    const kursyv = sh.vektor && /^[a-z]$/.test(sh.tekst) ? ' font-style="italic"' : '';
    s += `<text x="${r1(xc)}" y="${r1(y + rozmir * 0.35)}" text-anchor="middle" font-size="${rozmir}" font-weight="700"${kursyv} fill="${kolir}" ${HALO} xml:space="preserve">${sh.tekst}</text>`;
    if (sh.vektor) {
      const [l, p] = [x0 + 1, x0 + sh.shyryna - 3];
      s +=
        `<line x1="${r1(l)}" y1="${r1(yS)}" x2="${r1(p)}" y2="${r1(yS)}" stroke="var(--ill-paper)" stroke-width="4"/>` +
        `<line x1="${r1(l)}" y1="${r1(yS)}" x2="${r1(p)}" y2="${r1(yS)}" stroke="${kolir}" stroke-width="1.4"/>` +
        `<path d="M ${r1(p + 3)} ${r1(yS)} l -5 -3 v 6 z" fill="${kolir}"/>`;
    }
    x0 += sh.shyryna;
  }
  return s;
}

/** Дуга (або квадратик прямого кута) у точці o між напрямками на точки p і q (у пікселях). */
function duhaKuta(o: [number, number], p: [number, number], q: [number, number], priamyi: boolean, kolir: string, pidpys?: string) {
  const odyn = (t: [number, number]): [number, number] => {
    const d = Math.hypot(t[0] - o[0], t[1] - o[1]) || 1;
    return [(t[0] - o[0]) / d, (t[1] - o[1]) / d];
  };
  const [u, w] = [odyn(p), odyn(q)];
  let s = '';
  if (priamyi) {
    const k = 11;
    s += `<path d="M ${r1(o[0] + u[0] * k)} ${r1(o[1] + u[1] * k)} L ${r1(o[0] + (u[0] + w[0]) * k)} ${r1(o[1] + (u[1] + w[1]) * k)} L ${r1(o[0] + w[0] * k)} ${r1(o[1] + w[1] * k)}" fill="none" stroke="${kolir}" stroke-width="1.8"/>`;
  } else {
    const r = 20;
    const vekt = u[0] * w[1] - u[1] * w[0]; // знак показує, у який бік повертати від u до w
    s += `<path d="M ${r1(o[0] + u[0] * r)} ${r1(o[1] + u[1] * r)} A ${r} ${r} 0 0 ${vekt > 0 ? 1 : 0} ${r1(o[0] + w[0] * r)} ${r1(o[1] + w[1] * r)}" fill="none" stroke="${kolir}" stroke-width="2"/>`;
  }
  if (pidpys) {
    const b = [u[0] + w[0], u[1] + w[1]];
    const d = Math.hypot(b[0], b[1]) || 1;
    const v = priamyi ? 26 : 32;
    s += `<text x="${r1(o[0] + (b[0] / d) * v)}" y="${r1(o[1] + (b[1] / d) * v + 5)}" text-anchor="middle" font-size="14" font-weight="700" font-style="italic" fill="${kolir}" ${HALO}>${pidpys}</text>`;
  }
  return s;
}

/** SVG-вміст (без обгортки <svg>) і розміри: сітка (з осями чи без), дуги кутів, стрілки, назви, «сходинки». */
export function vektoryVmist(vektory: Vektor[], osi = false, duhy: Duha[] = []) {
  const v = viknoVektoriv(vektory, osi);
  const { kl, W, H, X, Y } = masshtab(v);
  let s = '';
  if (osi) s += sitka(v);
  else {
    for (let x = v.xMin; x <= v.xMax; x++)
      s += `<line x1="${r1(X(x))}" y1="${r1(Y(v.yMax + 0.5))}" x2="${r1(X(x))}" y2="${r1(Y(v.yMin - 0.5))}" stroke="var(--ill-line)" stroke-width="0.8" opacity="0.7"/>`;
    for (let y = v.yMin; y <= v.yMax; y++)
      s += `<line x1="${r1(X(v.xMin - 0.5))}" y1="${r1(Y(y))}" x2="${r1(X(v.xMax + 0.5))}" y2="${r1(Y(y))}" stroke="var(--ill-line)" stroke-width="0.8" opacity="0.7"/>`;
  }
  for (const d of duhy) {
    const [p, q] = [vektory[d.mizh[0]], vektory[d.mizh[1]]];
    const [ux, uy, wx, wy] = [p.B[0] - p.A[0], p.B[1] - p.A[1], q.B[0] - q.A[0], q.B[1] - q.A[1]];
    s += duhaKuta([X(p.A[0]), Y(p.A[1])], [X(p.B[0]), Y(p.B[1])], [X(q.B[0]), Y(q.B[1])], ux * wx + uy * wy === 0, kolirVektora(d.kolir ?? 'ink', 0), d.pidpys);
  }
  vektory.forEach((vk, i) => {
    const [[x1, y1], [x2, y2]] = [vk.A, vk.B];
    const kolir = kolirVektora(vk.kolir, i);
    if (vk.kroky && x1 !== x2 && y1 !== y2) {
      s += `<line x1="${r1(X(x1))}" y1="${r1(Y(y1))}" x2="${r1(X(x2))}" y2="${r1(Y(y1))}" stroke="var(--ill-1)" stroke-width="2.4" stroke-dasharray="6 4"/>`;
      s += `<line x1="${r1(X(x2))}" y1="${r1(Y(y1))}" x2="${r1(X(x2))}" y2="${r1(Y(y2))}" stroke="var(--ill-2)" stroke-width="2.4" stroke-dasharray="6 4"/>`;
      const t = (xx: number, yy: number, tx: string, k: string, yakir = 'middle') =>
        `<text x="${r1(xx)}" y="${r1(yy)}" text-anchor="${yakir}" font-size="13" font-weight="700" fill="${k}" ${HALO}>${tx}</text>`;
      s += t((X(x1) + X(x2)) / 2, Y(y1) + (y2 > y1 ? 17 : -8), minus(x2 - x1), 'var(--ill-1)');
      s += t(X(x2) + (x2 > x1 ? 7 : -7), (Y(y1) + Y(y2)) / 2 + 4, minus(y2 - y1), 'var(--ill-2)', x2 > x1 ? 'start' : 'end');
    }
    s += strilka(X(x1), Y(y1), X(x2), Y(y2), kolir, vk.punktyr ? 2.2 : 2.8, vk.punktyr);
    if (!(x1 === x2 && y1 === y2) && !vk.punktyr) s += `<circle cx="${r1(X(x1))}" cy="${r1(Y(y1))}" r="3.5" fill="${kolir}"/>`;
    // Назва — посередині, ліворуч від напрямку стрілки.
    const d = Math.hypot(X(x2) - X(x1), Y(y2) - Y(y1)) || 1;
    const [ux, uy] = [(X(x2) - X(x1)) / d, (Y(y2) - Y(y1)) / d];
    const vidstup = vk.nazvaVidstup ?? (vk.kroky ? -15 : 15); // зі «сходинкою» — з другого боку, щоб не налізти на катети
    const t = vk.nazvaT ?? 0.5;
    if (vk.nazva) s += nazvaVektora(X(x1) + (X(x2) - X(x1)) * t + uy * vidstup, Y(y1) + (Y(y2) - Y(y1)) * t - ux * vidstup, vk.nazva, kolir);
    if (vk.tochky) {
      const pidpys = (x: number, y: number, t: string) =>
        `<text x="${r1(x)}" y="${r1(y + 5)}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ill-ink)" ${HALO}>${t}</text>`;
      s += pidpys(X(x1) - ux * 13, Y(y1) - uy * 13, vk.tochky[0]);
      s += pidpys(X(x2) + ux * 15, Y(y2) + uy * 15, vk.tochky[1]);
    }
  });
  if (osi) s += tsyfry(v);
  return { s, W, H, kl };
}

/** Готовий SVG для тренажера. `opys` — aria-label: він не має видавати відповідь. */
export function vektorySvg(vektory: Vektor[], opys: string, osi = false, duhy: Duha[] = []) {
  const { s, W, H } = vektoryVmist(vektory, osi, duhy);
  return `<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${opys}">${s}</svg>`;
}
