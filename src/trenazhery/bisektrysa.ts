// Бісектриса трикутника ділить протилежну сторону (8 клас): трикутник ABC зі справжніми довжинами сторін, A — угорі,
// бісектриса AL до сторони BC, частини BL і LC — у справжньому відношенні AB : AC.
// `dovedennia` — добудова для доведення: пряма CK, паралельна AL, до перетину з продовженням BA; AK = AC.
// `seredyna` — ще й середина M сторони BC: видно, що бісектриса — не медіана.
// Повертає SVG-рядок: його вставляють і компонент BisektrysaTrykutnyka, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { strilka } from './serednia.ts';
import { type P, duga, kontur, litera, napys, osnovaBisektrysy, pidpysStorony, rysky, seredyna, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

/** Відрізки малюнка: сторони кута A, частини третьої сторони, уся третя сторона, добудова. */
export type VidrizokBisektrysy = 'AB' | 'AC' | 'BL' | 'LC' | 'BC' | 'AK';

export interface BisektrysaOpts {
  /** Довжини сторін: AB, AC, BC (мають утворювати трикутник). */
  ab: number;
  ac: number;
  bc: number;
  /** Підписи відрізків; '?' — шукане. BC підписуємо розмірною лінією під стороною. */
  pidpysy?: Partial<Record<VidrizokBisektrysy, string>>;
  /** Букви: вершина кута, який ділить бісектриса; кінці протилежної сторони; основа бісектриси. */
  litery?: [string, string, string, string];
  /** Дуги рівних половин кута (типово є). */
  dugy?: boolean;
  /** Буква середини сторони BC, якщо її треба показати. */
  seredyna?: string;
  /** Добудова для доведення: CK ∥ AL, K — на продовженні BA, AK = AC. */
  dovedennia?: boolean;
}

export function bisektrysaTrykutnyka(o: BisektrysaOpts) {
  const { ab, ac, bc } = o;
  if (ab + ac <= bc || Math.abs(ab - ac) >= bc) throw new Error(`bisektrysaTrykutnyka: зі сторонами ${ab}, ${ac}, ${bc} трикутника немає`);
  const [lA, lB, lC, lL] = o.litery ?? ['A', 'B', 'C', 'L'];
  const p = o.pidpysy ?? {};
  // B — у початку координат, C — праворуч, A — угорі (y — донизу).
  const x = (ab * ab - ac * ac + bc * bc) / (2 * bc);
  const h = Math.sqrt(Math.max(0, ab * ab - x * x));
  const K0: P = [x + (x * ac) / ab, -h - (h * ac) / ab]; // на продовженні BA за точку A, AK = AC
  const tochky: P[] = o.dovedennia ? [[0, 0], [bc, 0], [x, -h], K0] : [[0, 0], [bc, 0], [x, -h]];
  const shyr = Math.max(...tochky.map((t) => t[0])) - Math.min(...tochky.map((t) => t[0]));
  const vys = -Math.min(...tochky.map((t) => t[1]));
  const s = Math.min(270 / shyr, (o.dovedennia ? 230 : 165) / vys);
  const m = ([a, b]: P): P => [a * s, b * s];
  const [B, C, A] = [m([0, 0]), m([bc, 0]), m([x, -h])];
  const Lt = osnovaBisektrysy(A, B, C);
  const c = tsentr([A, B, C]);

  let tilo = kontur([A, B, C], 1);
  const vsi: P[] = [A, B, C];
  if (o.dovedennia) {
    const K = m(K0);
    vsi.push(K);
    tilo += vidrizok(A, K, { shtrykh: true, tovshch: 2 }) + vidrizok(C, K, { k: 2, tovshch: 2.5 });
    tilo += strilka(A, Lt) + strilka(K, C);
    tilo += duga(K, B, C, { n: 1, k: 3, r: 24 }) + duga(C, K, A, { n: 1, k: 3, r: 24 });
    tilo += rysky(A, K, 1) + rysky(A, C, 1);
    tilo += litera(K, 'K', B);
    if (p.AK) tilo += pidpysStorony(A, K, p.AK, C, p.AK === '?' ? 4 : undefined, 5);
  }
  tilo += vidrizok(A, Lt, { k: 2, tovshch: 3 });
  if (o.dugy !== false) tilo += duga(A, B, Lt, { n: 1, k: 3, r: 26 }) + duga(A, Lt, C, { n: 1, k: 3, r: o.dovedennia ? 26 : 30 });
  const pidpys = (a: P, b: P, t: string | undefined, dali = 0) => (t ? pidpysStorony(a, b, t, c, t === '?' ? 4 : undefined, dali) : '');
  tilo += pidpys(A, B, p.AB) + pidpys(A, C, p.AC, o.dovedennia ? 5 : 0) + pidpys(B, Lt, p.BL) + pidpys(Lt, C, p.LC);
  if (p.BC) {
    const y = p.BL || p.LC ? 36 : 32;
    const k = p.BC === '?' ? 4 : 0;
    tilo += vidrizok([B[0], y], [C[0], y], { k, tovshch: 1.6 }) + vidrizok([B[0], y - 5], [B[0], y + 5], { k, tovshch: 1.6 }) + vidrizok([C[0], y - 5], [C[0], y + 5], { k, tovshch: 1.6 });
    tilo += napys([(B[0] + C[0]) / 2, y + 14], p.BC, { k: p.BC === '?' ? 4 : undefined });
  }
  tilo += tochka(Lt) + napys([Lt[0], 15], lL, { k: 0, rozmir: 15, kursyv: true });
  if (o.seredyna) {
    const M = seredyna(B, C);
    tilo += vidrizok(A, M, { shtrykh: true, tovshch: 1.8 }) + tochka(M) + napys([M[0], 15], o.seredyna, { k: 0, rozmir: 15, kursyv: true });
  }
  // У доведенні буква A — збоку від сторони BK, а не на її продовженні.
  tilo += o.dovedennia ? napys([A[0] - 13, A[1] - 6], lA, { k: 0, rozmir: 15, kursyv: true }) : litera(A, lA, c);
  tilo += litera(B, lB, c) + litera(C, lC, c);

  const NAZVY: Record<VidrizokBisektrysy, string> = { AB: lA + lB, AC: lA + lC, BL: lB + lL, LC: lL + lC, BC: lB + lC, AK: `${lA}K` };
  const vidomi = (Object.keys(NAZVY) as VidrizokBisektrysy[]).filter((v) => p[v] && p[v] !== '?').map((v) => `${NAZVY[v]} = ${p[v]}`);
  const opys =
    `Трикутник ${lA}${lB}${lC}, ${lA}${lL} — бісектриса кута ${lA}, точка ${lL} лежить на стороні ${lB}${lC}` +
    (o.seredyna ? `; пунктиром — медіана ${lA}${o.seredyna}` : '') +
    (o.dovedennia ? `; пряма ${lC}K паралельна ${lA}${lL}, точка K лежить на продовженні сторони ${lB}${lA}, ${lA}K = ${lA}${lC}` : '') +
    (vidomi.length ? `; ${vidomi.join(', ')}` : '');
  return svgZaVmistom(opys, tilo, vsi);
}
