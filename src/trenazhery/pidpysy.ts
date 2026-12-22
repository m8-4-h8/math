// Де поставити підпис відрізка, щоб він не ліг на лінії малюнка, букви чи інші підписи (8 клас, геометрія).
// Для кожного підпису пробуємо місця вздовж відрізка з обох боків і беремо перше вільне.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, napys } from './trykutnyky.ts';

const riz = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const dovzh = (a: P) => Math.hypot(a[0], a[1]);

/** Прямокутник напису: центр і половини розмірів. */
export type Ramka = { x: number; y: number; w: number; h: number };
export const ramka = ([x, y]: P, t: string, rozmir = 14): Ramka => ({ x, y, w: (t.length * rozmir * 0.56) / 2 + 2, h: rozmir / 2 + 2 });
const nakryvaie = (a: Ramka, b: Ramka) => Math.abs(a.x - b.x) < a.w + b.w && Math.abs(a.y - b.y) < a.h + b.h;
/** Чи проходить відрізок pq через прямокутник. */
function perekhodyt(q: Ramka, [a, b]: [P, P]) {
  let [t0, t1] = [0, 1];
  for (const [d, m0, m1, a0] of [[b[0] - a[0], q.x - q.w, q.x + q.w, a[0]], [b[1] - a[1], q.y - q.h, q.y + q.h, a[1]]]) {
    if (Math.abs(d) < 1e-9) {
      if (a0 < m0 || a0 > m1) return false;
      continue;
    }
    const [u, v] = [(m0 - a0) / d, (m1 - a0) / d].sort((x, y) => x - y);
    [t0, t1] = [Math.max(t0, u), Math.min(t1, v)];
    if (t0 > t1) return false;
  }
  return true;
}
/** Чи лягає лінія кола на прямокутник: є кути і всередині, і зовні. */
function naKoli(q: Ramka, O: P, r: number) {
  const d = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => Math.hypot(q.x + i * q.w - O[0], q.y + j * q.h - O[1]) - r);
  return Math.min(...d) < 1 && Math.max(...d) > -1;
}
/**
 * Підписи відрізків, що не лягають ні на лінії, ні один на одного: для кожного пробуємо місця вздовж відрізка з обох
 * боків (спершу — навпроти точки `vid`) і беремо перше вільне. `dobre` — чи всі вмістилися зі свого боку: тоді зрозуміло,
 * якого відрізка стосується кожен підпис. `kolo` — коло на малюнку, `dali` — ще трохи далі від відрізка (коли на ньому
 * рисочки), `obydva` — підпис зрозумілий з будь-якого боку.
 */
export function rozstavyty(pidpysy: { a: P; b: P; t?: string; vid: P; dali?: number; obydva?: boolean }[], linii: [P, P][], zainiati: Ramka[], kolo?: { O: P; R: number }) {
  let s = '';
  let dobre = true;
  for (const { a, b, t, vid, dali = 0, obydva } of pidpysy) {
    if (!t) continue;
    const l = dovzh(riz(b, a)) || 1;
    let n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if ((vid[0] - a[0]) * n[0] + (vid[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
    const mistsia: Ramka[] = [];
    for (const bik of [1, -1])
      for (const k of [0.5, 0.56, 0.44, 0.62, 0.38, 0.7, 0.78, 0.86]) {
        const vidstup = bik * (13 + dali + Math.abs(n[0]) * t.length * 3);
        mistsia.push(ramka([a[0] + (b[0] - a[0]) * k + n[0] * vidstup, a[1] + (b[1] - a[1]) * k + n[1] * vidstup], t));
      }
    const i = mistsia.findIndex((q) => !zainiati.some((z) => nakryvaie(q, z)) && !linii.some((x) => perekhodyt(q, x)) && !(kolo && naKoli(q, kolo.O, kolo.R)));
    if (i < 0 || (!obydva && i >= mistsia.length / 2)) dobre = false;
    const vilno = mistsia[Math.max(0, i)];
    zainiati.push(vilno);
    s += napys([vilno.x, vilno.y], t, { k: t === '?' ? 4 : undefined });
  }
  return { s, dobre };
}
