// Маленькі малюнки до семи головоломок: на картці головної, у смужці днів і над самою задачею. Одна клітинка — 12 одиниць,
// стільки ж, як на аркуші під малюнком (.zd-maliunok у src/styles/zadacha-dnia.css). Кольори — ті самі, що в малюнках тем.
import type { Vyd } from './vydy.ts';

const tsyfra = (x: number, y: number, t: string, klas = '') => `<text x="${x}" y="${y}"${klas && ` class="${klas}"`}>${t}</text>`;

/** Сірник: паличка й головка. */
const sirnyk = (x1: number, y1: number, x2: number, y2: number, klas = '') =>
  `<path class="palychka ${klas}" d="M${x1} ${y1}L${x2} ${y2}"/><circle class="holivka" cx="${x1}" cy="${y1}" r="2.3"/>`;

/** Цифра із сірників: сегменти a–g, як на калькуляторі. */
const SEGMENTY: Record<string, [number, number, number, number]> = {
  a: [4, 0, 15, 0],
  b: [18, 3.5, 18, 15],
  c: [18, 21.5, 18, 33],
  d: [4, 36, 15, 36],
  e: [0, 21.5, 0, 33],
  f: [0, 3.5, 0, 15],
  g: [4, 18, 15, 18],
};
const zSirnykiv = (x: number, y: number, segmenty: string) =>
  [...segmenty].map((s) => sirnyk(SEGMENTY[s][0] + x, SEGMENTY[s][1] + y, SEGMENTY[s][2] + x, SEGMENTY[s][3] + y)).join('');

const hlechyk = (x: number, y: number, sh: number, v: number, voda: number, pidpys: string) =>
  `<path class="k1 zalyto" d="M${x + 2} ${y + v - voda}h${sh - 4}v${voda - 5}a3 3 0 0 1-3 3h-${sh - 10}a3 3 0 0 1-3-3z"/>` +
  `<path class="liniia" d="M${x - 3} ${y}l3 3v${v - 7}a4 4 0 0 0 4 4h${sh - 8}a4 4 0 0 0 4-4V${y + 1}"/>` +
  tsyfra(x + sh / 2, y + v - voda / 2 + 3, pidpys, 'na-vodi');

const robot = (x: number, klas: string, rot: string) =>
  `<path class="liniia" d="M${x + 14} 30v-7"/><circle class="${klas} zalyto" cx="${x + 14}" cy="20" r="3"/>` +
  `<rect class="liniia papir" x="${x}" y="30" width="28" height="24" rx="6"/>` +
  `<circle class="chornylo" cx="${x + 9}" cy="40" r="2.2"/><circle class="chornylo" cx="${x + 19}" cy="40" r="2.2"/><path class="liniia tonka" d="${rot}"/>` +
  `<path class="${klas} zalyto" d="M${x + 1} 72a13 13 0 0 1 26 0z"/><path class="liniia" d="M${x + 1} 72a13 13 0 0 1 26 0z"/>`;

const MALIUNKY: Record<Vyd, string> = {
  sudoku:
    '<path class="k2 zalyto blido" d="M60 30h18v18H60z"/>' +
    '<path class="liniia tonka" d="M42 12v72M78 12v72M24 30h72M24 66h72"/><path class="liniia" d="M24 12h72v72H24zM60 12v72M24 48h72"/>' +
    tsyfra(33, 26.5, '1') + tsyfra(87, 26.5, '3') + tsyfra(51, 44.5, '4') + tsyfra(69, 44.5, '2', 'k2') + tsyfra(33, 62.5, '2') + tsyfra(69, 80.5, '1') + tsyfra(87, 62.5, '4'),
  perelyvannia: hlechyk(20, 12, 40, 72, 34, '5') + hlechyk(74, 36, 28, 48, 40, '3'),
  znaky:
    tsyfra(24, 41, '6') + tsyfra(60, 41, '3') + tsyfra(96, 41, '4') +
    '<circle class="liniia tonka" cx="42" cy="36" r="8"/><circle class="liniia tonka" cx="78" cy="36" r="8"/><path class="k4 mazok" d="M38.5 36h7M42 32.5v7"/>' +
    '<circle class="k4 zalyto" cx="78" cy="36" r="1.8"/><path class="liniia tonka" d="M24 60h72"/>' + tsyfra(60, 80, '18', 'k4'),
  shyfr:
    '<path class="liniia" d="M44 40V28a16 16 0 0 1 32 0v12"/><rect class="liniia papir" x="24" y="40" width="72" height="42" rx="6"/>' +
    '<path class="liniia tonka" d="M34 50h14v22H34zM53 50h14v22H53zM72 50h14v22H72z"/>' + tsyfra(41, 66.5, '7') + tsyfra(60, 66.5, '2', 'k3') + tsyfra(79, 66.5, '?'),
  svitliachky: [0, 1, 2]
    .flatMap((r) => [0, 1, 2].map((s) => {
      const svityt = r === 1 || s === 1;
      const [x, y] = [36 + s * 24, 24 + r * 24];
      return svityt
        ? `<circle class="siaivo" cx="${x}" cy="${y}" r="10.5"/><circle class="svitlo" cx="${x}" cy="${y}" r="5.5"/>`
        : `<circle class="liniia tonka" cx="${x}" cy="${y}" r="5.5"/>`;
    }))
    .join(''),
  roboty: robot(22, 'k1', 'M27.5 47.5q8.5 4 17 0') + robot(70, 'k4', 'M76 48.5h16'),
  // «6 + 4 = 4»: якщо перекласти сірник із плюса на шістку, вийде 8 − 4 = 4.
  sirnyky:
    '<g transform="translate(10.7 32.2) scale(.88)">' +
    zSirnykiv(0, 0, 'afgedc') + sirnyk(26, 18, 38, 18) + sirnyk(32, 12, 32, 24) + zSirnykiv(47, 0, 'fgbc') +
    sirnyk(75, 14.5, 86, 14.5) + sirnyk(75, 21.5, 86, 21.5) + zSirnykiv(95, 0, 'fgbc') + '</g>',
};

/** Один робот кольору `currentColor`: біля його слів у «Хто каже правду?». */
export const maliunokRobota = () =>
  '<svg class="zd-maliunok zd-robot" viewBox="0 0 32 60" aria-hidden="true"><g transform="translate(2 -14)">' + robot(0, '', 'M5.5 47.5h17') + '</g></svg>';

export const maliunokVydu = (vyd: Vyd) => `<svg class="zd-maliunok" viewBox="0 0 120 96" aria-hidden="true">${MALIUNKY[vyd]}</svg>`;
