// Перетворення графіка, які змінюють x (10 клас): y = f(kx), y = f(−x), y = f(|x|), і для порівняння −f(x) та |f(x)|.
// Ламані (перетворення вершин — для тренажера), малюнок і висновок компонентів ShvydkistVideo (той самий запис на різній
// швидкості) та ChotyryPeretvorennia (мінус і модуль зовні й усередині). Файл не є генератором: генератори — у `<N>-klas/`.
import { masshtab, shmatky, sitka, strilkaTochok, tochkySvg, tsyfry, type Vikno } from './sitka.ts';

export type Vuzly = [number, number][];
/** Мінус і модуль зовні та всередині. */
export type VydZapysu = 'minusZovni' | 'minusUseredyni' | 'modulZovni' | 'modulUseredyni';
export const VYDY: { vyd: VydZapysu; nazva: string; slovamy: string }[] = [
  { vyd: 'minusZovni', nazva: 'y = −f(x)', slovamy: 'ігрек дорівнює мінус еф від ікс' },
  { vyd: 'minusUseredyni', nazva: 'y = f(−x)', slovamy: 'ігрек дорівнює еф від мінус ікс' },
  { vyd: 'modulZovni', nazva: 'y = |f(x)|', slovamy: 'ігрек дорівнює модуль еф від ікс' },
  { vyd: 'modulUseredyni', nazva: 'y = f(|x|)', slovamy: 'ігрек дорівнює еф від модуля ікс' },
];

/** Значення ламаної; поза її кінцями — NaN. */
export const lamana = (v: Vuzly) => (x: number) => {
  const i = v.findIndex(([a], n) => n < v.length - 1 && x >= a && x <= v[n + 1][0]);
  if (i < 0) return NaN;
  const [[x1, y1], [x2, y2]] = [v[i], v[i + 1]];
  return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
};

/** Вершини ламаної y = f(kx), k ≠ 0: абсциси ділимо на k. */
export const uKRaziv = (v: Vuzly, k: number): Vuzly => {
  const n = v.map(([x, y]): [number, number] => [x / k || 0, y]);
  return k < 0 ? n.reverse() : n;
};

/** Вершини ламаної після мінуса чи модуля. */
export function peretvoryty(v: Vuzly, vyd: VydZapysu): Vuzly {
  if (vyd === 'minusZovni') return v.map(([x, y]) => [x, -y || 0]);
  if (vyd === 'minusUseredyni') return uKRaziv(v, -1);
  if (vyd === 'modulZovni')
    return v.flatMap(([x, y], i): Vuzly => {
      const n = v[i + 1];
      // Де ламана перетинає вісь x між вершинами, з'являється «кут».
      return n && y * n[1] < 0 ? [[x, Math.abs(y)], [x + ((n[0] - x) * -y) / (n[1] - y), 0]] : [[x, Math.abs(y)]];
    });
  const prava: Vuzly = [[0, lamana(v)(0)], ...v.filter(([x]) => x > 0)];
  return [...uKRaziv(prava, -1).slice(0, -1), ...prava];
}

const r1 = (n: number) => n.toFixed(1);
const minus = (n: number) => `${n < 0 ? '−' : ''}${String(Math.abs(n)).replace('.', ',')}`;
const liniia = (pts: [number, number][], X: (x: number) => number, Y: (y: number) => number, styl: string) =>
  `<polyline points="${tochkySvg(pts, X, Y)}" fill="none" ${styl} stroke-linecap="round" stroke-linejoin="round"/>`;
const PUNKTYR = 'stroke="var(--ill-muted)" stroke-width="2.4" stroke-dasharray="7 5"';
const SUTSILNA = (kolir: number) => `stroke="var(--ill-${kolir})" stroke-width="3"`;

// ——— Відео на різній швидкості ———

/** Висота дрона (м) на t-й секунді звичайного відео: стоїть, злітає, знижується, знову підіймається. */
export const DRON: Vuzly = [[0, 0], [2, 0], [4, 4], [6, 2], [8, 3]];
const [VERSHYNA, KINETS] = [4, 8];
export const SHVYDKOSTI = [0.5, 1, 2, 4];
const VIKNO_VIDEO: Vikno = { xMin: 0, xMax: 16, yMin: 0, yMax: 5 };

export function malunokVideo(k: number) {
  const { W, H, X, Y } = masshtab(VIKNO_VIDEO);
  let s = sitka(VIKNO_VIDEO).replace(/<text [^>]*>[xy]<\/text>/g, '');
  if (k !== 1) s += liniia(DRON, X, Y, PUNKTYR);
  s += liniia(uKRaziv(DRON, k), X, Y, SUTSILNA(1));
  if (k !== 1) for (const t of [VERSHYNA, KINETS]) s += strilkaTochok(X(t), Y(lamana(DRON)(t)), X(t / k), Y(lamana(DRON)(t)));
  s += tsyfry(VIKNO_VIDEO);
  const osi = 'font-size="13" font-style="italic" fill="var(--ill-ink)" stroke="var(--ill-paper)" stroke-width="3" paint-order="stroke"';
  s += `<text x="${r1(W - 4)}" y="${r1(Y(0) - 8)}" text-anchor="end" ${osi}>t, с</text><text x="${r1(X(0) + 8)}" y="14" ${osi}>м</text>`;
  // Числа ліворуч від осі y не вміщаються в півклітинки, тож додаємо поле.
  return `<svg viewBox="-6 0 ${r1(W + 6)} ${r1(H)}" width="${r1(W)}" height="${r1((H * W) / (W + 6))}" role="img" aria-label="Висота дрона залежно від часу відео: ${k === 1 ? 'звичайна швидкість' : `пунктиром звичайна швидкість, суцільною лінією швидкість ×${minus(k)}`}">${s}</svg>`;
}

/** Підписи ліній під малюнком. */
export const nazvyVideo = (k: number) => ({ zvychaine: 'звичайне відео, y = f(t)', nove: k === 1 ? '' : `швидкість ×${minus(k)}, y = f(${minus(k)}t)` });

export function vysnovokVideo(k: number) {
  if (k === 1) return `Звичайна швидкість. Найвище дрон на ${VERSHYNA}-й секунді, а все відео триває ${KINETS} с.`;
  return `На секунді t видно те, що було на секунді ${minus(k)}t. Найвище дрон ${k > 1 ? 'вже' : 'лише'} на ${VERSHYNA / k}-й секунді, бо ${VERSHYNA} : ${minus(k)} = ${VERSHYNA / k}. Усе відео триває ${KINETS / k} с.`;
}

// ——— Мінус і модуль зовні та всередині ———

const f = (x: number) => x * x - 2 * x - 3;
/** Позначена точка: стрілка веде від неї до її місця на новому графіку. */
const TOCHKA: [number, number] = [2, -3];
const VIKNO: Vikno = { xMin: -5, xMax: 5, yMin: -4, yMax: 5 };
/** Шматки нового графіка: синій лишився на місці, помаранчевий — відображений. */
const SHMATKY: Record<VydZapysu, { g: (x: number) => number; vid?: number; do_?: number; vidobrazhenyi: boolean }[]> = {
  minusZovni: [{ g: (x) => -f(x), vidobrazhenyi: true }],
  minusUseredyni: [{ g: (x) => f(-x), vidobrazhenyi: true }],
  modulZovni: [
    { g: f, do_: -1, vidobrazhenyi: false },
    { g: (x) => -f(x), vid: -1, do_: 3, vidobrazhenyi: true },
    { g: f, vid: 3, vidobrazhenyi: false },
  ],
  modulUseredyni: [
    { g: (x) => f(-x), do_: 0, vidobrazhenyi: true },
    { g: f, vid: 0, vidobrazhenyi: false },
  ],
};

export function malunokVydu(vyd: VydZapysu) {
  const { W, H, X, Y } = masshtab(VIKNO);
  const [x1, x2] = [VIKNO.xMin - 0.5, VIKNO.xMax + 0.5];
  let s = sitka(VIKNO);
  for (const pts of shmatky(f, x1, x2, VIKNO)) s += liniia(pts, X, Y, PUNKTYR);
  for (const { g, vid = x1, do_ = x2, vidobrazhenyi } of SHMATKY[vyd]) for (const pts of shmatky(g, vid, do_, VIKNO)) s += liniia(pts, X, Y, SUTSILNA(vidobrazhenyi ? 2 : 1));
  const [vx, vy] = TOCHKA;
  const [nx, ny] = vyd === 'minusZovni' || vyd === 'modulZovni' ? [vx, -vy] : [-vx, vy];
  s += strilkaTochok(X(vx), Y(vy), X(nx), Y(ny), 2) + tsyfry(VIKNO);
  const nazva = VYDY.find((v) => v.vyd === vyd)!.nazva;
  return `<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="Пунктиром парабола y = x² − 2x − 3, суцільною лінією графік ${nazva}">${s}</svg>`;
}

const VYSNOVKY: Record<VydZapysu, string> = {
  minusZovni: 'Мінус зовні змінює знак значення. Увесь графік відобразився відносно осі x: що було внизу, стало вгорі.',
  minusUseredyni: 'Мінус біля x змінює знак аргументу. Увесь графік відобразився відносно осі y: що було праворуч, стало ліворуч.',
  modulZovni: "Модуль зовні робить усі значення невід'ємними. Нижня частина відобразилася вгору, решта лишилася на місці.",
  modulUseredyni: 'Модуль біля x зрівнює числа 2 і −2. Ліва половина зникла, а на її місці стоїть відображена права.',
};
export const vysnovokVydu = (vyd: VydZapysu) => VYSNOVKY[vyd];
