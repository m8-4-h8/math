// «Число дня»: розстав знаки між цифрами так, щоб вийшло сьогоднішнє число місяця.
import { tsile, type Vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

export type Znak = '+' | '−' | '·' | ':';

export interface Znaky {
  chysla: number[];
  tsil: number;
  /** Знаки, з яких обирають. */
  znaky: Znak[];
  /** Усі способи отримати число: розставлення знаків зліва направо. */
  rozviazky: Znak[][];
}

/** Доданки виразу: спершу множення й ділення, потім додавання й віднімання. Дроби тримаємо чисельником і знаменником. */
function dodanky(chysla: number[], znaky: Znak[]) {
  const d: { plius: boolean; ch: number; zn: number; tekst: string }[] = [{ plius: true, ch: chysla[0], zn: 1, tekst: `${chysla[0]}` }];
  znaky.forEach((z, i) => {
    const x = chysla[i + 1];
    const o = d.at(-1)!;
    if (z === '·' || z === ':') {
      if (z === '·') o.ch *= x;
      else o.zn *= x;
      o.tekst += ` ${z} ${x}`;
    } else d.push({ plius: z === '+', ch: x, zn: 1, tekst: `${x}` });
  });
  return d;
}

/** Значення виразу за порядком дій. */
export function obchyslyty(chysla: number[], znaky: Znak[]): number {
  let ch = 0;
  let zn = 1;
  for (const d of dodanky(chysla, znaky)) {
    ch = ch * d.zn + (d.plius ? 1 : -1) * d.ch * zn;
    zn *= d.zn;
  }
  return ch / zn;
}

export const zapys = (chysla: number[], znaky: (Znak | null)[]) => chysla.map((c, i) => (i ? `${znaky[i - 1] ?? '□'} ${c}` : `${c}`)).join(' ');

export function usiSposoby(chysla: number[], znaky: Znak[], tsil: number): Znak[][] {
  const vidpovid: Znak[][] = [];
  const dali = (p: Znak[]) => {
    if (p.length === chysla.length - 1) {
      if (Math.abs(obchyslyty(chysla, p) - tsil) < 1e-9) vidpovid.push(p);
      return;
    }
    for (const z of znaky) dali([...p, z]);
  };
  dali([]);
  return vidpovid;
}

/** Чи вистачить молодшої школи: ділиться без остачі, від меншого більше не віднімаємо. */
function proste(chysla: number[], znaky: Znak[]) {
  let dobutok = chysla[0];
  for (let i = 0; i < znaky.length; i++) {
    const x = chysla[i + 1];
    if (znaky[i] === '·') dobutok *= x;
    else if (znaky[i] === ':') {
      if (dobutok % x) return false;
      dobutok /= x;
    } else dobutok = x;
  }
  let suma = 0;
  for (const d of dodanky(chysla, znaky)) {
    suma += ((d.plius ? 1 : -1) * d.ch) / d.zn;
    if (suma < 0) return false;
  }
  return true;
}

export function stvorytyZnaky(v: Vypadok, riven: Riven, tsil: number): Znaky {
  const znaky: Znak[] = riven === 1 ? ['+', '−', '·'] : ['+', '−', '·', ':'];
  const skilky = riven === 1 ? 4 : 5;
  for (;;) {
    const chysla = Array.from({ length: skilky }, () => tsile(v, 1, 9));
    // Одиниці й однакові цифри дають багато рівноцінних способів і псують задачу.
    if (chysla.filter((c) => c === 1).length > 1 || new Set(chysla).size < skilky - 1) continue;
    const rozviazky = usiSposoby(chysla, znaky, tsil);
    if (!rozviazky.length || rozviazky.length > 2 || !rozviazky.every((r) => proste(chysla, r))) continue;
    const r = rozviazky[0];
    if (!r.includes('·') || new Set(r).size < (riven === 1 ? 2 : 3)) continue;
    return { chysla, tsil, znaky, rozviazky };
  }
}

/** «Спочатку множення і ділення: 6 · 3 = 18. Потім зліва направо: 18 + 7 − 2 = 23.» */
export function poiasnytyZnaky(chysla: number[], znaky: Znak[]): string[] {
  const d = dodanky(chysla, znaky);
  const skladni = d.filter((x) => /[·:]/.test(x.tekst));
  const rezultat = obchyslyty(chysla, znaky);
  const riadky = [`${zapys(chysla, znaky)} = ${rezultat}`];
  if (skladni.length) {
    const nazva = [skladni.some((x) => x.tekst.includes('·')) && 'множення', skladni.some((x) => x.tekst.includes(':')) && 'ділення'].filter(Boolean).join(' і ');
    riadky.push(`Спочатку ${nazva}: ${skladni.map((x) => `${x.tekst} = ${x.ch / x.zn}`).join(', ')}.`);
    if (d.length > 1) riadky.push(`Потім зліва направо: ${d.map((x, i) => `${i ? (x.plius ? '+ ' : '− ') : ''}${x.ch / x.zn}`).join(' ')} = ${rezultat}.`);
  }
  return riadky;
}
