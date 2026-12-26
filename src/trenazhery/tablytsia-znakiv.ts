// Таблиця знаків (10 клас, метод інтервалів): по рядку на кожен множник — де він від'ємний, а де додатний, унизу — знак усього
// виразу; повзунок x проходить крізь усі рядки. Видно, що множник x − a змінює знак лише в точці a, множник у квадраті —
// ніколи, а знаменник змінює знак так само, але в його нулі виразу немає. Показує компонент ZnakyMnozhnykiv.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { nuliVyrazu, osnova, znachennia, znakChysla, znakyIntervaliv, type Mnozhnyk } from './intervaly.ts';
import { chysloP } from './promizhky.ts';

/** Вирази, між якими перемикає компонент. `nazva` — підпис кнопки (HTML), `shcho` — як назвати результат. */
export const VYRAZY: { nazva: string; slovamy: string; shcho: 'добуток' | 'дріб'; ms: Mnozhnyk[] }[] = [
  { nazva: '(x + 2)(x − 1)(x − 4)', slovamy: 'добуток трьох множників', shcho: 'добуток', ms: [{ nul: -2 }, { nul: 1 }, { nul: 4 }] },
  { nazva: '(x + 2)(x − 1)<sup>2</sup>(x − 4)', slovamy: 'множник x − 1 у квадраті', shcho: 'добуток', ms: [{ nul: -2 }, { nul: 1, stepin: 2 }, { nul: 4 }] },
  {
    nazva: '<span class="zmn-drib"><span>(x + 2)(x − 4)</span><span>x − 1</span></span>',
    slovamy: 'дріб, у знаменнику x − 1',
    shcho: 'дріб',
    ms: [{ nul: -2 }, { nul: 4 }, { nul: 1, znam: true }],
  },
];
export const MEZHI = { vid: -4, do_: 6 };

const r1 = (v: number) => v.toFixed(1);
const W = 330;
const LIVA = 78;
const RIADOK = 30;
const KROK = RIADOK + 6;
const VERKH = 26;

/** Таблиця для x: рядки множників, рядок усього виразу, під ними вісь; крізь усе — пряма повзунка. */
export function tablytsiaZnakiv(nomer: number, x: number) {
  const { ms, shcho, slovamy } = VYRAZY[nomer];
  const odynytsia = (W - LIVA - 6) / (MEZHI.do_ - MEZHI.vid + 1);
  const X = (v: number) => LIVA + (v - MEZHI.vid + 0.5) * odynytsia;
  const [x1, x2] = [LIVA, W - 6];
  let s = '';
  /** Кружечки малюємо після повзунка: пряма проходить під ними. */
  let zverkhu = '';
  const kruzhok = (v: number, y: number, znak: string, kolir: string, obvid: string, punktyr = false) =>
    `<circle cx="${r1(X(v))}" cy="${y + RIADOK / 2}" r="9.5" fill="var(--ill-paper)" stroke="var(${obvid})" stroke-width="${obvid === '--ill-2' ? 2.4 : 1.4}"${punktyr ? ' stroke-dasharray="3 2.5"' : ''}/><text x="${r1(X(v))}" y="${y + RIADOK / 2 + (znak === '0' ? 4.7 : 5.7)}" text-anchor="middle" font-size="${znak === '0' || znak === '×' ? 13 : 18}" font-weight="700" fill="var(${kolir})">${znak}</text>`;

  const smuha = (y: number, znaky: (1 | -1 | null)[], nuli: { v: number; nemaie: boolean }[], tovsta: boolean) => {
    const kraii = [MEZHI.vid - 0.5, ...nuli.map((n) => n.v), MEZHI.do_ + 0.5];
    znaky.forEach((z, i) => {
      const [a, b] = [kraii[i], kraii[i + 1]];
      const kolir = z === 1 ? '--ill-3' : '--ill-4';
      const glif = z === 1 ? '+' : '−';
      s += `<rect x="${r1(i === 0 ? x1 : X(a))}" y="${y}" width="${r1((i === nuli.length ? x2 : X(b)) - (i === 0 ? x1 : X(a)))}" height="${RIADOK}" fill="var(${kolir})" fill-opacity="${tovsta ? 0.3 : 0.14}"/>`;
      // Знак смуги — між цілими числами, щоб повзунок його не закривав; біля повзунка його показує кружечок.
      const c = Math.floor((a + b) / 2) + 0.5;
      if (Math.abs(c - x) > 0.9) s += `<text x="${r1(X(c))}" y="${y + 21}" text-anchor="middle" font-size="${tovsta ? 22 : 18}" font-weight="700" fill="var(${kolir})">${glif}</text>`;
      if (x > a && x < b) zverkhu += kruzhok(x, y, glif, kolir, '--ill-2');
    });
    for (const n of nuli) {
      s += `<line x1="${r1(X(n.v))}" y1="${y}" x2="${r1(X(n.v))}" y2="${y + RIADOK}" stroke="var(--ill-ink)" stroke-width="1.6"${n.nemaie ? ' stroke-dasharray="4 3"' : ''}/>`;
      zverkhu += kruzhok(n.v, y, n.nemaie ? '×' : '0', '--ill-ink', n.v === x ? '--ill-2' : '--ill-ink', n.nemaie && n.v !== x);
    }
  };

  ms.forEach((m, i) => {
    const y = VERKH + i * KROK;
    const nazva = m.stepin ? `(${osnova(m)})²` : osnova(m);
    smuha(y, znakyIntervaliv((v) => znachennia([{ ...m, znam: false }], v), [m.nul]) as (1 | -1)[], [{ v: m.nul, nemaie: false }], false);
    s += `<text x="${LIVA - 8}" y="${y + (m.znam ? 14 : 20)}" text-anchor="end" font-size="14" font-weight="700" fill="var(--ill-ink)">${nazva}</text>`;
    if (m.znam) s += `<text x="${LIVA - 8}" y="${y + 27}" text-anchor="end" font-size="10.5" fill="var(--ill-muted)">знаменник</text>`;
  });

  // Рядок усього виразу — під рискою, як результат дії.
  const y = VERKH + ms.length * KROK + 6;
  const f = (v: number) => znachennia(ms, v);
  const xs = nuliVyrazu(ms);
  s += `<line x1="4" y1="${y - 6}" x2="${W - 6}" y2="${y - 6}" stroke="var(--ill-line)" stroke-width="2"/>`;
  smuha(y, znakyIntervaliv(f, xs), xs.map((v) => ({ v, nemaie: Number.isNaN(f(v)) })), true);
  s += `<text x="${LIVA - 8}" y="${y + 20}" text-anchor="end" font-size="14" font-weight="700" fill="var(--ill-1)">${shcho}</text>`;

  // Вісь чисел.
  const niz = y + RIADOK + 17;
  for (let v = MEZHI.vid; v <= MEZHI.do_; v++)
    s += `<text x="${r1(X(v))}" y="${niz}" text-anchor="middle" font-size="12" ${v === x ? 'font-weight="700" fill="var(--ill-2)"' : 'fill="var(--ill-muted)"'}>${chysloP(v)}</text>`;

  // Повзунок: пряма крізь усі рядки.
  s += `<line x1="${r1(X(x))}" y1="${VERKH - 4}" x2="${r1(X(x))}" y2="${y + RIADOK + 4}" stroke="var(--ill-2)" stroke-width="2.6"/>`;
  s += `<text x="${r1(Math.max(LIVA + 18, Math.min(W - 26, X(x))))}" y="${VERKH - 10}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ill-2)">x = ${chysloP(x)}</text>`;
  s += zverkhu;
  const H = niz + 8;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Таблиця знаків: ${slovamy}. Рядки множників і рядок усього виразу, пряма x = ${chysloP(x)}">${s}</svg>`;
}

const SKILKY = ['мінусів немає', 'мінус один, кількість непарна', 'мінусів два, кількість парна', 'мінусів три, кількість непарна'];

/** Висновок для x: скільки мінусів і який знак виразу. */
export function vysnovokZnakiv(nomer: number, x: number) {
  const { ms, shcho } = VYRAZY[nomer];
  const nul = ms.find((m) => m.nul === x);
  if (nul?.znam) return `x = ${chysloP(x)}: знаменник дорівнює нулю, тож дробу не існує.`;
  if (nul) return `x = ${chysloP(x)}: множник ${osnova(nul)} дорівнює нулю, тож ${shcho} теж дорівнює нулю.`;
  const minusiv = ms.filter((m) => znakChysla(znachennia([{ ...m, znam: false }], x)) === -1).length;
  return `x = ${chysloP(x)}: ${SKILKY[minusiv]}, тож ${shcho} ${minusiv % 2 ? "від'ємний" : 'додатний'}.`;
}
