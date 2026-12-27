// Цукерки-класи: на головній вони лежать гіркою (1 + 2 + 3 + 4 = 10), і кожна веде у свій клас. Та сама цукерка стоїть
// біля назви класу на його сторінці. Картинки — у src/assets/holovna/: чотири смаки, кожен у двох поворотах.
import type { ImageMetadata } from 'astro';

const KARTYNKY = import.meta.glob<{ default: ImageMetadata }>('./assets/holovna/tsukerka-*.webp', { eager: true });
/** Кожен рядок гірки — один смак: так видно, які доданки складаються в суму. */
const SMAKY = ['apelsyn', 'iabluko', 'malyna', 'chornytsia'];
const V_RIADKU = 4; // більше на телефоні вже тісно: у цукерку важко влучити пальцем

/**
 * Скільки цукерок у кожному рядку гірки. Рядок не коротший за той, що над ним:
 * 9 → 2 + 3 + 4, 10 → 1 + 2 + 3 + 4, 11 → 2 + 2 + 3 + 4. Тож новий клас сам знаходить собі місце.
 */
export function riadkyHirky(n: number): number[] {
  const riadky: number[] = [];
  for (let k = 1, lyshylos = n; lyshylos > 0; k = Math.min(k + 1, V_RIADKU)) {
    if (lyshylos >= k) riadky.push(k);
    else for (let i = 0; i < lyshylos; i++) riadky[i % riadky.length]++;
    lyshylos -= k;
  }
  return riadky.sort((a, b) => a - b);
}

export interface Tsukerka {
  /** Номер класу за порядком, від нуля. */
  i: number;
  riadok: number;
  /** Місце в рядку й скільки їх там. */
  mistse: number;
  uRiadku: number;
  kartynka: ImageMetadata;
}

export function hirka(n: number): Tsukerka[] {
  const riadky = riadkyHirky(n);
  let i = 0;
  return riadky.flatMap((uRiadku, riadok) =>
    Array.from({ length: uRiadku }, (_, mistse) => {
      const smak = SMAKY[riadok % SMAKY.length];
      return { i, riadok, mistse, uRiadku, kartynka: KARTYNKY[`./assets/holovna/tsukerka-${smak}-${(i++ % 2) + 1}.webp`].default };
    }),
  );
}
