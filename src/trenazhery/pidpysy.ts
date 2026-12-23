// Де поставити підпис відрізка, щоб він не ліг на лінії малюнка, букви чи інші підписи (8 клас, геометрія).
// Для кожного підпису пробуємо місця вздовж відрізка з обох боків і беремо перше вільне.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, napys } from './trykutnyky.ts';

const riz = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const dovzh = (a: P) => Math.hypot(a[0], a[1]);

/** Прямокутник напису: центр і половини розмірів. */
export type Ramka = { x: number; y: number; w: number; h: number };
export const ramka = ([x, y]: P, t: string, rozmir = 14): Ramka => ({ x, y, w: (t.length * rozmir * 0.56) / 2 + 2, h: rozmir / 2 + 2 });
export const nakryvaie = (a: Ramka, b: Ramka) => Math.abs(a.x - b.x) < a.w + b.w && Math.abs(a.y - b.y) < a.h + b.h;
/** Чи проходить відрізок pq через прямокутник. */
export function perekhodyt(q: Ramka, [a, b]: [P, P]) {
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
/** Відстань від точки p до відрізка ab. */
function doVidrizka(p: P, [a, b]: [P, P]) {
  const ab = riz(b, a);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2 || 1)));
  return dovzh(riz(p, [a[0] + ab[0] * t, a[1] + ab[1] * t]));
}
/**
 * Буква (чи коротке позначення) біля точки p, в якій сходяться кілька ліній: пробуємо 24 напрямки й беремо найвільніше місце,
 * що не лягає ні на лінії, ні на інші написи. Зайняте місце додаємо до `zainiati`.
 */
export function bukvaBiliaZ(p: P, t: string, linii: [P, P][], zainiati: Ramka[], o: { k?: number; rozmir?: number; kursyv?: boolean } = {}) {
  const { k = 0, rozmir = 15, kursyv = true } = o;
  let naikr: { q: Ramka; vilno: number } | undefined;
  for (const d of [13, 16, 19, 23]) {
    for (let i = 0; i < 24; i++) {
      const u = (i * Math.PI) / 12;
      const q = ramka([p[0] + d * Math.cos(u), p[1] + d * Math.sin(u)], t, rozmir);
      if (zainiati.some((z) => nakryvaie(q, z)) || linii.some((x) => perekhodyt(q, x))) continue;
      const vilno = Math.min(...linii.map((x) => doVidrizka([q.x, q.y], x)));
      if (!naikr || vilno > naikr.vilno + 0.01) naikr = { q, vilno };
    }
    if (naikr) break;
  }
  const q = naikr?.q ?? ramka([p[0], p[1] - 14], t, rozmir);
  zainiati.push(q);
  return { s: napys([q.x, q.y], t, { k, rozmir, kursyv }), dobre: !!naikr };
}
export const bukvaBilia = (...a: Parameters<typeof bukvaBiliaZ>) => bukvaBiliaZ(...a).s;
/**
 * Буква вершини: назовні від точки `vid`, а якщо там лінія чи інший напис — трохи повернути або відсунути.
 * `dobre` — чи знайшлося вільне місце.
 */
export function bukvaNazovni(p: P, vid: P, t: string, linii: [P, P][], zainiati: Ramka[], o: { k?: number; rozmir?: number } = {}) {
  const { k = 0, rozmir = 15 } = o;
  const u = Math.atan2(p[1] - vid[1], p[0] - vid[0]);
  const na = (d: number, g: number) => ramka([p[0] + d * Math.cos(u + g), p[1] + d * Math.sin(u + g)], t, rozmir);
  let q = na(14, 0);
  let dobre = false;
  poshuk: for (const d of [14, 16, 18])
    for (const g of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
      const m = na(d, g);
      if (zainiati.some((z) => nakryvaie(m, z)) || linii.some((x) => perekhodyt(m, x))) continue;
      q = m;
      dobre = true;
      break poshuk;
    }
  zainiati.push(q);
  return { s: napys([q.x, q.y], t, { k, rozmir, kursyv: true }), dobre };
}
/**
 * Підпис кута при вершині v між променями va і vb: на бісектрисі, якомога ближче до дуги радіуса r, але не на лініях і не на
 * інших написах. `dobre` — чи знайшлося місце всередині кута.
 */
export function pidpysKuta(v: P, a: P, b: P, t: string, linii: [P, P][], zainiati: Ramka[], o: { r?: number; k?: number } = {}) {
  const u = riz(a, v);
  const w = riz(b, v);
  const [lu, lw] = [dovzh(u) || 1, dovzh(w) || 1];
  const s: P = [u[0] / lu + w[0] / lw, u[1] / lu + w[1] / lw];
  const ls = dovzh(s) || 1;
  const na = (d: number) => ramka([v[0] + (s[0] / ls) * d, v[1] + (s[1] / ls) * d], t);
  const r = o.r ?? 20;
  let q = na(r + 14);
  let dobre = false;
  // Найближча до вершини точка напису — за дугою.
  const zaDuhoiu = (m: Ramka) => Math.hypot(Math.max(Math.abs(m.x - v[0]) - m.w, 0), Math.max(Math.abs(m.y - v[1]) - m.h, 0)) > r;
  for (let d = r + 6; d <= Math.min(110, 0.8 * Math.max(lu, lw)); d += 2) {
    const m = na(d);
    if (!zaDuhoiu(m) || zainiati.some((z) => nakryvaie(m, z)) || linii.some((x) => perekhodyt(m, x))) continue;
    q = m;
    dobre = true;
    break;
  }
  zainiati.push(q);
  return { s: napys([q.x, q.y], t, { k: o.k }), dobre };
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
 * рисочки), `obydva` — підпис зрозумілий з будь-якого боку, `seredyna` — краще ближче до середини, хоч би з якого боку (біля кінця
 * підпис можна сплутати з довжиною сусіднього відрізка).
 */
export function rozstavyty(pidpysy: { a: P; b: P; t?: string; vid: P; dali?: number; obydva?: boolean; seredyna?: boolean }[], linii: [P, P][], zainiati: Ramka[], kolo?: { O: P; R: number }) {
  let s = '';
  let dobre = true;
  for (const { a, b, t, vid, dali = 0, obydva, seredyna } of pidpysy) {
    if (!t) continue;
    const l = dovzh(riz(b, a)) || 1;
    let n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if ((vid[0] - a[0]) * n[0] + (vid[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
    const KOEF = [0.5, 0.56, 0.44, 0.62, 0.38, 0.7, 0.78, 0.86];
    const poriadok = seredyna ? KOEF.flatMap((k) => [[1, k], [-1, k]]) : [1, -1].flatMap((bik) => KOEF.map((k) => [bik, k]));
    const mistsia = poriadok.map(([bik, k]) => {
      const vidstup = bik * (13 + dali + Math.abs(n[0]) * t.length * 3);
      return ramka([a[0] + (b[0] - a[0]) * k + n[0] * vidstup, a[1] + (b[1] - a[1]) * k + n[1] * vidstup], t);
    });
    const i = mistsia.findIndex((q) => !zainiati.some((z) => nakryvaie(q, z)) && !linii.some((x) => perekhodyt(q, x)) && !(kolo && naKoli(q, kolo.O, kolo.R)));
    if (i < 0 || (!obydva && poriadok[i][0] < 0)) dobre = false;
    const vilno = mistsia[Math.max(0, i)];
    zainiati.push(vilno);
    s += napys([vilno.x, vilno.y], t, { k: t === '?' ? 4 : undefined });
  }
  return { s, dobre };
}
