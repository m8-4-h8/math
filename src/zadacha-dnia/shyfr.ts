// «Відгадай шифр»: кілька невдалих спроб відкрити сейф, і про кожну відомо, скільки в ній правильних цифр. Шифр лише один.
import { peremishaty, type Vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

export interface Sproba {
  tsyfry: number[];
  /** Правильних цифр на своєму місці. */
  tochno: number;
  /** Правильних цифр не на своєму місці. */
  maizhe: number;
}

export interface Shyfr {
  dovzhyna: number;
  /** Цифри, з яких складено шифр. Усі цифри шифру різні. */
  tsyfry: number[];
  vidpovid: number[];
  sproby: Sproba[];
}

export function porivniaty(shyfr: number[], tsyfry: number[]): Sproba {
  const tochno = tsyfry.filter((c, i) => shyfr[i] === c).length;
  return { tsyfry, tochno, maizhe: tsyfry.filter((c) => shyfr.includes(c)).length - tochno };
}

export const skhodytsia = (shyfr: number[], s: Sproba) => {
  const p = porivniaty(shyfr, s.tsyfry);
  return p.tochno === s.tochno && p.maizhe === s.maizhe;
};

/** Усі шифри потрібної довжини з різних цифр. */
export function usiShyfry(tsyfry: number[], dovzhyna: number): number[][] {
  if (!dovzhyna) return [[]];
  return usiShyfry(tsyfry, dovzhyna - 1).flatMap((p) => tsyfry.filter((c) => !p.includes(c)).map((c) => [...p, c]));
}

export function stvorytyShyfr(v: Vypadok, riven: Riven): Shyfr {
  const dovzhyna = riven === 1 ? 3 : 4;
  const tsyfry = riven === 1 ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const usi = usiShyfry(tsyfry, dovzhyna);
  for (;;) {
    const vidpovid = usi[Math.floor(v() * usi.length)];
    let lyshylos = usi;
    let sproby: Sproba[] = [];
    while (lyshylos.length > 1) {
      const s = porivniaty(vidpovid, peremishaty(v, tsyfry).slice(0, dovzhyna));
      // Спроба, у якій усі цифри правильні, надто багато виказує.
      if (s.tochno + s.maizhe >= dovzhyna) continue;
      const dali = lyshylos.filter((x) => skhodytsia(x, s));
      if (dali.length === lyshylos.length) continue;
      sproby.push(s);
      lyshylos = dali;
    }
    // Прибираємо зайві: кожна спроба, що лишилась, справді потрібна.
    for (const s of peremishaty(v, sproby)) {
      const bez = sproby.filter((x) => x !== s);
      if (usi.filter((x) => bez.every((b) => skhodytsia(x, b))).length === 1) sproby = bez;
    }
    if (sproby.length > (riven === 1 ? 4 : 5) || sproby.length < 3) continue;
    // Для розминки потрібна зачіпка: спроба, де все неправильно або де щось уже стоїть на місці.
    if (riven === 1 && !sproby.some((s) => s.tochno + s.maizhe === 0)) continue;
    return { dovzhyna, tsyfry, vidpovid, sproby };
  }
}

/** «1 на місці, 2 не там». */
export function opysSproby({ tochno, maizhe }: Sproba) {
  if (!tochno && !maizhe) return 'жодної правильної';
  return [tochno && `${tochno} на місці`, maizhe && `${maizhe} не там`].filter(Boolean).join(', ');
}
