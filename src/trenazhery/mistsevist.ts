// Вимірювання на місцевості за допомогою подібних трикутників (8 клас). Сім сцен:
//   tin      — предмет і людина (жердина) з тінями, промені сонця паралельні;
//   likhtar  — людина йде від ліхтаря: її тінь закінчується там, де на землю падає промінь повз маківку;
//   dzerkalo — дзеркало на землі: з точки, де стоїть людина, у ньому видно верхівку;
//   richka   — ширина річки (вид згори): два прямокутні трикутники зі спільною вершиною на березі;
//   zherdyna — людина дивиться повз верх жердини на верхівку;
//   liniika  — людина тримає лінійку на витягнутій руці й «накриває» нею предмет;
//   knyzhka  — прямий кут книжки біля ока: одна сторона дивиться на верхівку, друга — на основу дерева.
// У всіх сценах великий трикутник має катети H і S, малий — h і s (H : S = h : s), e — висота очей, d — від ліхтаря до людини.
// Малий трикутник намальовано більшим, ніж насправді (інакше його не видно), але його форма така сама, як у великого.
// Невідоме підписуємо «?», тож малюнок не видає відповідь.
// Повертає SVG-рядок: його вставляють і компонент NaMistsevosti, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, duga, kontur, napys, priamyi, svgZaVmistom, tochka, vidrizok } from './trykutnyky.ts';

export type Stsena = 'tin' | 'likhtar' | 'dzerkalo' | 'richka' | 'zherdyna' | 'liniika' | 'knyzhka';
export type Predmet = 'derevo' | 'budynok' | 'stovp';

export interface MistsevistOpts {
  stsena: Stsena;
  /** Відношення H : S — нахил променя. Задає справжню форму трикутників. Для `likhtar` — відношення h : H. */
  nakhyl?: number;
  /** Що вимірюємо (вигляд на малюнку). */
  predmet?: Predmet;
  /** Як назвати предмет для читача екрана: 'тополя', 'вежа'. Типово — 'дерево', 'будинок', 'стовп'. */
  nazva?: string;
  /** Сцена `tin`: хто відкидає малу тінь. */
  malyi?: 'liudyna' | 'zherdyna';
  /** Підписи: H, S — великий трикутник, h, s — малий, e — висота очей; '?' — шукане. */
  pidpysy?: Partial<Record<'H' | 'S' | 'h' | 's' | 'e' | 'd', string>>;
}

const f = (v: number) => v.toFixed(1);
const kol = (t: string) => (t === '?' ? 4 : undefined);
/** Приблизна ширина підпису. */
const shyr = (t: string) => t.length * 7.6;
/** Підпис збоку від точки: ліворуч (−1) чи праворуч (1). */
export const zboku = (x: number, y: number, t: string | undefined, bik: 1 | -1) => (t ? napys([x + bik * (shyr(t) / 2 + 6), y], t, { k: kol(t) }) : '');

/** Горизонтальна розмірна лінія з рисками на кінцях і підписом під нею. */
export function rozmirH(x1: number, x2: number, y: number, t: string | undefined) {
  if (!t) return '';
  const k = t === '?' ? 4 : 0;
  return (
    vidrizok([x1, y], [x2, y], { k, tovshch: 1.6 }) +
    vidrizok([x1, y - 5], [x1, y + 5], { k, tovshch: 1.6 }) +
    vidrizok([x2, y - 5], [x2, y + 5], { k, tovshch: 1.6 }) +
    napys([(x1 + x2) / 2, y + 14], t, { k: kol(t) })
  );
}
/** Вертикальна розмірна лінія; підпис — з боку `bik`. */
export function rozmirV(x: number, y1: number, y2: number, t: string | undefined, bik: 1 | -1) {
  if (!t) return '';
  const k = t === '?' ? 4 : 0;
  return (
    vidrizok([x, y1], [x, y2], { k, tovshch: 1.6 }) +
    vidrizok([x - 5, y1], [x + 5, y1], { k, tovshch: 1.6 }) +
    vidrizok([x - 5, y2], [x + 5, y2], { k, tovshch: 1.6 }) +
    zboku(x, (y1 + y2) / 2, t, bik)
  );
}

export const zemlia = (x1: number, x2: number, y = 0) =>
  `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="var(--ill-line)" stroke-width="2.5" stroke-linecap="round"/>`;

/** Дерево: верхівка точно на висоті h над точкою (x, y). */
export function derevo(x: number, h: number, y = 0) {
  return (
    `<rect x="${f(x - 3.5)}" y="${f(y - 0.34 * h)}" width="7" height="${f(0.34 * h)}" fill="var(--ill-2)" fill-opacity="0.75"/>` +
    `<ellipse cx="${f(x)}" cy="${f(y - 0.63 * h)}" rx="${f(Math.min(30, 0.23 * h))}" ry="${f(0.37 * h)}" fill="var(--ill-3)" fill-opacity="0.35" stroke="var(--ill-3)" stroke-width="2"/>`
  );
}
/** Будинок: права стіна — на прямій x, дах плаский, вікна рядами. */
export function budynok(x: number, h: number, w = 40) {
  const riady = Math.max(2, Math.round(h / 34));
  let vikna = '';
  for (let i = 0; i < riady; i++)
    for (const dx of [0.2, 0.6])
      vikna += `<rect x="${f(x - w + dx * w)}" y="${f(-h + 9 + (i * (h - 14)) / riady)}" width="${f(w * 0.2)}" height="${f(Math.min(13, (h / riady) * 0.45))}" fill="var(--ill-2)" fill-opacity="0.55"/>`;
  return `<rect x="${f(x - w)}" y="${f(-h)}" width="${w}" height="${f(h)}" fill="var(--ill-muted)" fill-opacity="0.22" stroke="var(--ill-muted)" stroke-width="2"/>${vikna}`;
}
const stovp = (x: number, h: number, k = 2) => vidrizok([x, 0], [x, -h], { k, tovshch: 5 });
const rich = (vyd: Predmet, x: number, h: number) => (vyd === 'derevo' ? derevo(x, h) : vyd === 'budynok' ? budynok(x, h) : stovp(x, h));

/** Людина заввишки h (без капелюха): голова, тулуб, руки, ноги. `ruka` — куди витягнуто руку. */
export function liudyna(x: number, h: number, ruka?: P) {
  const r = 0.115 * h;
  const lin = (a: P, b: P) => vidrizok(a, b, { k: 2, tovshch: 3 });
  const plechi: P = [x, -h + 2 * r + 0.07 * h];
  const taz: P = [x, -0.42 * h];
  return (
    `<circle cx="${f(x)}" cy="${f(-h + r)}" r="${f(r)}" fill="var(--ill-2)" fill-opacity="0.35" stroke="var(--ill-2)" stroke-width="2.5"/>` +
    lin([x, -h + 2 * r], taz) +
    lin(taz, [x - 0.12 * h, 0]) +
    lin(taz, [x + 0.12 * h, 0]) +
    lin(plechi, [x - 0.14 * h, -0.5 * h]) +
    lin(plechi, ruka ?? [x + 0.14 * h, -0.5 * h])
  );
}

function sontse([x, y]: P) {
  const promeni = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return `M ${f(x + 11 * Math.cos(a))} ${f(y + 11 * Math.sin(a))} L ${f(x + 16 * Math.cos(a))} ${f(y + 16 * Math.sin(a))}`;
  }).join(' ');
  return `<circle cx="${f(x)}" cy="${f(y)}" r="7.5" fill="var(--ill-2)" fill-opacity="0.45" stroke="var(--ill-2)" stroke-width="2"/><path d="${promeni}" stroke="var(--ill-2)" stroke-width="2" stroke-linecap="round"/>`;
}

const PREDMETY: Record<Predmet, string> = { derevo: 'дерево', budynok: 'будинок', stovp: 'стовп' };
const nazvaPredmeta = (o: MistsevistOpts) => o.nazva ?? PREDMETY[o.predmet ?? 'derevo'];
const zVelykoi = (t: string) => t[0].toUpperCase() + t.slice(1);
/** Перелік відомих підписів для читача екрана (без шуканого). */
const vidomi = (p: NonNullable<MistsevistOpts['pidpysy']>, nazvy: Partial<Record<keyof typeof p, string>>) => {
  const v = (Object.keys(nazvy) as (keyof typeof p)[]).filter((k) => p[k] && p[k] !== '?').map((k) => `${nazvy[k]} — ${p[k]}`);
  const shuk = (Object.keys(nazvy) as (keyof typeof p)[]).filter((k) => p[k] === '?').map((k) => nazvy[k]);
  return (v.length ? `; ${v.join(', ')}` : '') + (shuk.length ? `; треба знайти: ${shuk.join(', ')}` : '');
};

/** Предмет ліворуч, людина чи жердина праворуч; тіні падають праворуч. */
function tin(o: MistsevistOpts) {
  const { nakhyl: n = 1, predmet = 'derevo', malyi = 'liudyna', pidpysy: p = {} } = o;
  const H = Math.min(132, 120 * n); // тінь не довша за 120
  const S = H / n;
  const h = Math.min(56, 62 * n);
  const s = h / n;
  const x2 = S + (p.h ? shyr(p.h) + 26 : 40); // де стоїть малий предмет
  const dodatok = 30 / Math.hypot(1, n); // продовження променя за верхівку
  const promin = (x: number, vys: number, dovzhyna: number) =>
    vidrizok([x - dodatok, -vys - dodatok * n], [x + dovzhyna, 0], { k: 2, shtrykh: true, tovshch: 1.8 });
  let t = zemlia(predmet === 'budynok' ? -52 : -34, x2 + s + 14);
  t += kontur([[0, 0], [0, -H], [S, 0]], 1).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += kontur([[x2, 0], [x2, -h], [x2 + s, 0]], 1).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += rich(predmet, 0, H) + (malyi === 'liudyna' ? liudyna(x2, h) : stovp(x2, h));
  // Тіні — товсті смуги на землі.
  t += `<path d="M 0 0 L ${f(S)} 0 M ${f(x2)} 0 L ${f(x2 + s)} 0" stroke="var(--ill-1)" stroke-width="6" stroke-opacity="0.75" stroke-linecap="round"/>`;
  t += promin(0, H, S) + promin(x2, h, s);
  const sun: P = [-dodatok * 1.75, -H - dodatok * 1.75 * n];
  t += sontse(sun);
  const livi = predmet === 'budynok' ? -52 : -34;
  t += rozmirV(livi, 0, -H, p.H, -1) + rozmirH(0, S, 16, p.S) + rozmirH(x2, x2 + s, 16, p.s);
  if (p.h) t += zboku(x2 - (malyi === 'liudyna' ? 0.14 * h : 2), -h * 0.62, p.h, -1);
  const xto = malyi === 'liudyna' ? 'людина' : 'жердина';
  const opys =
    `Сонячні промені паралельні. ${zVelykoi(nazvaPredmeta(o))} і ${xto} стоять прямовисно й відкидають тіні на рівну землю` +
    vidomi(p, { H: 'висота предмета', S: 'тінь предмета', h: malyi === 'liudyna' ? 'зріст людини' : 'висота жердини', s: malyi === 'liudyna' ? 'тінь людини' : 'тінь жердини' });
  return svgZaVmistom(opys, t, [[livi - 5, 0], [sun[0] - 16, sun[1] - 16], [x2 + s + 14, 6]]);
}

/** Ліхтар ліворуч, людина між ним і кінцем своєї тіні. */
function likhtar(o: MistsevistOpts) {
  const { pidpysy: p = {} } = o;
  const q = Math.max(0.24, Math.min(0.5, o.nakhyl ?? 0.3));
  const [H, S] = [134, 236];
  const [h, s] = [H * q, S * q];
  const d = S - s;
  let t = zemlia(-20, S + 14);
  t += kontur([[0, 0], [0, -H], [S, 0]], 1).replace(/stroke="[^"]*"/, 'stroke="none"') + kontur([[d, 0], [d, -h], [S, 0]], 3).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += vidrizok([0, 0], [0, -H + 8], { k: 0, tovshch: 5 }) + liudyna(d, h);
  t += `<path d="M ${f(d)} 0 L ${f(S)} 0" stroke="var(--ill-1)" stroke-width="6" stroke-opacity="0.75" stroke-linecap="round"/>`;
  t += vidrizok([0, -H], [S, 0], { k: 2, shtrykh: true, tovshch: 1.8 }) + sontse([0, -H]);
  t += rozmirV(-26, 0, -H, p.H, -1) + rozmirH(0, d, 16, p.d) + rozmirH(d, S, 16, p.s) + rozmirH(0, S, p.d || p.s ? 46 : 16, p.S);
  if (p.h) t += zboku(d - 0.16 * h, -h * 0.5, p.h, -1);
  const opys =
    'Ліхтар і людина стоять прямовисно. Промінь від лампи повз маківку людини падає на землю там, де закінчується тінь' +
    vidomi(p, { H: 'висота ліхтаря', h: 'зріст людини', d: 'від ліхтаря до людини', s: 'тінь людини', S: 'від ліхтаря до кінця тіні' });
  return svgZaVmistom(opys, t, [[-31, -H - 16], [S + 14, 6]]);
}

/** Людина ліворуч, дзеркало на землі, предмет праворуч. */
function dzerkalo(o: MistsevistOpts) {
  const { nakhyl: n = 0.8, predmet = 'derevo', pidpysy: p = {} } = o;
  const H = Math.min(132, 142 * n);
  const S = H / n;
  const h = Math.min(58, 74 * n);
  const s = h / n;
  const Oko: P = [-s, -h];
  const Verkh: P = [S, -H];
  const M: P = [0, 0];
  let t = zemlia(-s - 22, S + 34);
  t += kontur([[-s, 0], Oko, M], 1).replace(/stroke="[^"]*"/, 'stroke="none"') + kontur([[S, 0], Verkh, M], 1).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += rich(predmet, predmet === 'budynok' ? S + 40 : S, H) + liudyna(-s, h / 0.885);
  t += vidrizok([S, 0], Verkh, { k: 0, shtrykh: true, tovshch: 1.6 });
  t += vidrizok(Verkh, M, { k: 2, tovshch: 2 }) + vidrizok(M, Oko, { k: 2, tovshch: 2 });
  t += duga(M, [S, 0], Verkh, { k: 3, r: 26 }) + duga(M, Oko, [-s, 0], { k: 3, r: 26 });
  t += `<line x1="-10" y1="0" x2="10" y2="0" stroke="var(--ill-1)" stroke-width="7" stroke-linecap="round"/>`;
  t += tochka(Oko);
  const pravi = predmet === 'budynok' ? S + 52 : S + 34;
  t += rozmirH(-s, 0, 16, p.s) + rozmirH(0, S, 16, p.S) + rozmirV(pravi, 0, -H, p.H, 1);
  if (p.h) t += zboku(-s - 0.16 * h, -h * 0.55, p.h, -1);
  t += napys([0, p.s || p.S ? 47 : 18], 'дзеркало', { k: 1, rozmir: 12 });
  const opys =
    `Людина бачить у дзеркалі на землі верхівку предмета (${nazvaPredmeta(o)}). Кути, під якими промінь падає на дзеркало й відбивається, рівні` +
    vidomi(p, { h: 'висота очей', s: 'від людини до дзеркала', S: 'від дзеркала до предмета', H: 'висота предмета' });
  return svgZaVmistom(opys, t, [[-s - 22, -h / 0.885], [pravi + 5, -H], [0, 6]]);
}

/** Вид згори. A — на тому березі, B, C, D — на нашому, DE — від річки; E, C, A — на одній прямій. */
function richka(o: MistsevistOpts) {
  const { nakhyl: n = 1, pidpysy: p = {} } = o;
  const H = Math.min(130, 170 * n); // ширина річки AB
  const S = H / n;
  const k = Math.max(0.42, Math.min(0.6, 46 / Math.min(H, S)));
  const [h, s] = [H * k, S * k];
  const [A, B, C, D, E]: P[] = [[0, -H], [0, 0], [S, 0], [S + s, 0], [S + s, h]];
  const [x1, x2] = [-30, S + s + 30];
  let t = `<rect x="${f(x1)}" y="${f(-H)}" width="${f(x2 - x1)}" height="${f(H)}" fill="var(--ill-1)" fill-opacity="0.13"/>`;
  t += zemlia(x1, x2, -H) + zemlia(x1, x2, 0);
  // Кілька хвиль праворуч угорі, де немає ліній.
  for (const [dx, dy] of [[-18, 0.72], [-52, 0.86], [-14, 0.44], [-46, 0.58]] as P[])
    t += `<path d="M ${f(x2 + dx - 14)} ${f(-H * dy)} q 5 -5 10 0 t 10 0" fill="none" stroke="var(--ill-1)" stroke-width="2" stroke-opacity="0.7" stroke-linecap="round"/>`;
  t += kontur([A, B, C], 1) + kontur([E, D, C], 3);
  t += priamyi(B, A, C) + priamyi(D, C, E);
  t += duga(C, A, B, { k: 2, r: 22 }) + duga(C, D, E, { k: 2, r: 22 });
  t += zboku(0, -H * 0.5, p.H, -1) + zboku(S + s, h * 0.52, p.h, 1);
  if (p.S) t += napys([S / 2, 13], p.S, { k: kol(p.S) });
  if (p.s) t += napys([S + s / 2 + 3, -12], p.s, { k: kol(p.s) });
  for (const [q, l, dx, dy] of [[A, 'A', 0, -13], [B, 'B', -12, 12], [C, 'C', -9, 14], [D, 'D', 13, -10], [E, 'E', 0, 15]] as [P, string, number, number][])
    t += tochka(q) + napys([q[0] + dx, q[1] + dy], l, { k: 0, rozmir: 15, kursyv: true });
  const opys =
    'Вид згори на річку. Точка A — на протилежному березі, B, C і D — на нашому, кути B і D прямі, точки E, C і A лежать на одній прямій' +
    vidomi(p, { S: 'BC', s: 'CD', h: 'DE', H: 'ширина річки AB' });
  return svgZaVmistom(opys, t, [[x1, -H - 6], [x2, h]]);
}

/** Око на висоті e, жердина на відстані s, предмет на відстані S: верхи жердини й предмета — на одному промені. */
function zherdyna(o: MistsevistOpts) {
  const { predmet = 'derevo', pidpysy: p = {} } = o;
  const n = Math.max(0.35, Math.min(0.55, o.nakhyl ?? 0.45));
  const [e, S, s] = [46, 214, 84];
  const Oko: P = [0, -e];
  const [H, h] = [e + n * S, e + n * s];
  const x = predmet === 'budynok' ? S + 40 : S;
  let t = zemlia(-22, x + 30);
  t += kontur([Oko, [S, -e], [S, -H]], 1).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += rich(predmet, x, H) + stovp(s, h) + liudyna(0, e / 0.885);
  t += vidrizok(Oko, [S, -e], { k: 0, shtrykh: true, tovshch: 1.6 }) + vidrizok(Oko, [S, -H], { k: 1, tovshch: 2 });
  t += priamyi([S, -e], Oko, [S, -H]) + priamyi([s, -e], Oko, [s, -h]);
  t += tochka(Oko);
  const pravi = x + (predmet === 'budynok' ? 12 : 34);
  t += rozmirH(0, s, 16, p.s) + rozmirH(0, S, p.s ? 46 : 16, p.S) + rozmirV(pravi, 0, -H, p.H, 1);
  if (p.h) t += zboku(s + 2, -e * 0.5, p.h, 1);
  if (p.e) t += zboku(-9, -e * 0.5, p.e, -1);
  const opys =
    `Людина дивиться повз верх жердини на верхівку предмета (${nazvaPredmeta(o)}): око, верх жердини й верхівка — на одній прямій` +
    vidomi(p, { e: 'висота очей', h: 'висота жердини', s: 'від людини до жердини', S: 'від людини до предмета', H: 'висота предмета' });
  return svgZaVmistom(opys, t, [[-22, -H], [pravi + 5, 6]]);
}

/** Око, лінійка на відстані s (на ній видно h), предмет на відстані S. */
function liniika(o: MistsevistOpts) {
  const { predmet = 'derevo', pidpysy: p = {} } = o;
  const [e, S, s] = [50, 214, 74];
  const H = Math.max(110, Math.min(150, S * (o.nakhyl ?? 0.6)));
  const Oko: P = [0, -e];
  const naLiniitsi = (y: number): P => [s, -e + ((y + e) * s) / S];
  const [v, n] = [naLiniitsi(-H), naLiniitsi(0)];
  const x = predmet === 'budynok' ? S + 40 : S;
  let t = zemlia(-22, x + 30);
  t += kontur([Oko, [S, 0], [S, -H]], 1).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += rich(predmet, x, H) + liudyna(0, e / 0.885, [s, (v[1] + n[1]) / 2 + 9]);
  t += vidrizok(Oko, [S, -H], { k: 1, tovshch: 2 }) + vidrizok(Oko, [S, 0], { k: 1, tovshch: 2 });
  // Лінійка трохи довша за видимий відрізок, сам відрізок — товстий.
  t += `<rect x="${f(s - 1)}" y="${f(v[1] - 9)}" width="9" height="${f(n[1] - v[1] + 18)}" rx="2" fill="var(--ill-paper)" stroke="var(--ill-2)" stroke-width="1.8"/>`;
  t += vidrizok(v, n, { k: 3, tovshch: 4 });
  t += tochka(Oko);
  const pravi = x + (predmet === 'budynok' ? 12 : 34);
  t += rozmirH(0, s, 16, p.s) + rozmirH(0, S, p.s ? 46 : 16, p.S) + rozmirV(pravi, 0, -H, p.H, 1);
  if (p.h) t += zboku(s + 9, (v[1] + n[1]) / 2, p.h, 1);
  const opys =
    `Людина тримає перед собою прямовисну лінійку й дивиться повз неї на предмет (${nazvaPredmeta(o)}): лінійка якраз його закриває` +
    vidomi(p, { h: 'видимий відрізок лінійки', s: 'від ока до лінійки', S: 'від ока до предмета', H: 'висота предмета' });
  return svgZaVmistom(opys, t, [[-22, -Math.max(H, e / 0.885)], [pravi + 5, 6]]);
}

/** Прямий кут книжки біля ока: H — усе дерево, S — відстань до нього, e — висота очей. */
function knyzhka(o: MistsevistOpts) {
  const { pidpysy: p = {} } = o;
  const n = Math.max(1.4, Math.min(2.4, o.nakhyl ?? 2)); // S : e
  const e = n > 2 ? 34 : 40;
  const S = e * n;
  const H = e + S * n;
  const Oko: P = [0, -e];
  const [B, T, K]: P[] = [[S, 0], [S, -H], [S, -e]];
  let t = zemlia(-24, S + 34);
  t += kontur([B, T, Oko], 1).replace(/stroke="[^"]*"/, 'stroke="none"');
  t += derevo(S, H) + liudyna(0, e / 0.885);
  // Книжка: прямокутник з вершиною біля ока, сторони лежать на променях.
  const od = (a: P, b: P, d: number): P => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [((b[0] - a[0]) / l) * d, ((b[1] - a[1]) / l) * d];
  };
  const [u, w] = [od(Oko, T, 30), od(Oko, B, 21)];
  t += `<path d="M ${f(Oko[0])} ${f(Oko[1])} l ${f(u[0])} ${f(u[1])} l ${f(w[0])} ${f(w[1])} l ${f(-u[0])} ${f(-u[1])} Z" fill="var(--ill-3)" fill-opacity="0.35" stroke="var(--ill-3)" stroke-width="2"/>`;
  t += vidrizok(Oko, T, { k: 1, tovshch: 2 }) + vidrizok(Oko, B, { k: 1, tovshch: 2 }) + vidrizok(Oko, K, { k: 0, shtrykh: true, tovshch: 1.6 });
  t += priamyi(Oko, T, B) + priamyi(K, Oko, T) + tochka(Oko);
  t += rozmirH(0, S, 16, p.S) + rozmirV(S + 38, 0, -H, p.H, 1);
  if (p.e) t += zboku(-10, -e * 0.5, p.e, -1);
  const opys =
    'Людина приклала до ока кут книжки: одна її сторона спрямована на верхівку дерева, друга — на основу, кут між ними прямий' +
    vidomi(p, { e: 'висота очей', S: 'від людини до дерева', H: 'висота дерева' });
  return svgZaVmistom(opys, t, [[-24, -H], [S + 43, 6]]);
}

export function mistsevist(o: MistsevistOpts) {
  return { tin, likhtar, dzerkalo, richka, zherdyna, liniika, knyzhka }[o.stsena](o);
}
