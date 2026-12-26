// Нерівність √(x + 3) ∨ a (10 клас, ірраціональні нерівності): графік кореня, пряма y = a, яку рухає повзунок, і розв'язки
// синьою смугою на осі x. Видно, звідки береться нижня межа (область визначення) і що стається, коли a від'ємне. Показує
// компонент KorinIChyslo. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { rozviazkyIntervaliv, tekstChastyn } from './intervaly.ts';
import { hrafikKuskiv, type Kusok } from './kusky.ts';
import { chysloP } from './promizhky.ts';
import { masshtab } from './sitka.ts';

export type ZnakModeli = '>' | '<';
export const RIVNI = { vid: -2, do_: 3 };
const B = 3;
const VIKNO = { xMin: -4, xMax: 8, yMin: -2, yMax: 4 };
const f = (x: number) => (x + B < 0 ? NaN : Math.sqrt(x + B));

/** Точки поділу осі: межа області визначення і, якщо a ≥ 0, корінь рівняння √(x + 3) = a. */
const tochky = (a: number) => (a > 0 ? [-B, a * a - B] : [-B]);
const rozviazky = (a: number, znak: ZnakModeli) => rozviazkyIntervaliv((x) => f(x) - a, tochky(a), znak);

export function malunokKorenia(a: number, znak: ZnakModeli) {
  const [p] = rozviazky(a, znak);
  const x0 = a > 0 ? a * a - B : null;
  // Частина графіка, яка підходить, — суцільна зелена, решта — червоний пунктир.
  const chastyna = (vid: number, do_: number | null, pidkhodyt: boolean): Kusok => ({ f, vid, do_, bezKintsiv: true, kolir: pidkhodyt ? 3 : 4, punktyr: !pidkhodyt });
  const bilshe = znak === '>';
  // Підпис прямої — ліворуч від графіка, над нею; для a = −1 там числа на осі, тож під нею.
  const { X, Y } = masshtab(VIKNO);
  const pidpys = `<text x="${X(VIKNO.xMin - 0.4).toFixed(1)}" y="${(Y(a) + (a === -1 ? 15 : -6)).toFixed(1)}" font-size="13" font-weight="700" fill="var(--ill-2)" stroke="var(--ill-paper)" stroke-width="3" paint-order="stroke">y = ${chysloP(a)}</text>`;
  const svg = hrafikKuskiv(VIKNO, {
    kusky: [
      ...(x0 === null ? [chastyna(-B, null, bilshe)] : [chastyna(-B, x0, !bilshe), chastyna(x0, null, bilshe)]),
      ...(p ? [{ f: () => 0, vid: p.vid, do_: p.do_, vidVkl: p.vidVkl, doVkl: p.doVkl, kolir: 1 as const }] : []),
    ],
    horyzontali: [a],
    opys: `Графік y = √(x + 3) і пряма y = ${chysloP(a)}`,
  });
  return svg.replace('</svg>', `${pidpys}</svg>`);
}

/** Висновок для a: що дає нерівність і чому. */
export function vysnovokKorenia(a: number, znak: ZnakModeli) {
  const nerivnist = `√(x + 3) ${znak} ${chysloP(a)}`;
  const vidpovid = tekstChastyn(rozviazky(a, znak));
  if (znak === '<')
    return a <= 0
      ? `${nerivnist}: корінь не буває від'ємним, тож розв'язків немає.`
      : `${nerivnist}, коли 0 ≤ x + 3 < ${a * a}. Розв'язки: ${vidpovid}. Нижню межу дала область визначення.`;
  if (a < 0) return `${nerivnist}: корінь більший за від'ємне число завжди, коли існує. Розв'язки: ${vidpovid}, уся область визначення.`;
  return `${nerivnist}, коли x + 3 > ${a * a}. Розв'язки: ${vidpovid}.`;
}
