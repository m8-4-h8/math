// Задача дня: за датою і рівнем завжди та сама, для всіх однакова. Нічого не треба дописувати чи викладати щодня —
// кожну складає генератор, а `npm test` перевіряє їх на роки вперед (scripts/pereviryty-zadachu-dnia.ts).
import { chysloMisiatsia, denTyzhnia, nomerTyzhnia } from './dni.ts';
import { stvorytyPerelyvannia, type Perelyvannia } from './perelyvannia.ts';
import { stvorytyRobotiv, type Roboty } from './roboty.ts';
import { stvorytyShyfr, type Shyfr } from './shyfr.ts';
import { stvorytySirnyky, type Sirnyky } from './sirnyky.ts';
import { stvorytySudoku, type Sudoku } from './sudoku.ts';
import { stvorytySvitliachkiv, type Svitliachky } from './svitliachky.ts';
import { vypadok } from './vypadok.ts';
import { VYDY, type OpysVydu, type Riven } from './vydy.ts';
import { stvorytyZnaky, type Znaky } from './znaky.ts';

export interface Zadachi {
  sudoku: Sudoku;
  perelyvannia: Perelyvannia;
  znaky: Znaky;
  shyfr: Shyfr;
  svitliachky: Svitliachky;
  roboty: Roboty;
  sirnyky: Sirnyky;
}

export type Zadacha = { [V in keyof Zadachi]: { vyd: V; dani: Zadachi[V] } }[keyof Zadachi];

export const vydDnia = (den: string): OpysVydu => VYDY[denTyzhnia(den)];

export function zadachaDnia(den: string, riven: Riven): Zadacha {
  const vyd = vydDnia(den).id;
  const v = vypadok(`${den}/${vyd}/${riven}`);
  const tyzhden = nomerTyzhnia(den);
  switch (vyd) {
    case 'sudoku':
      return { vyd, dani: stvorytySudoku(v, riven) };
    case 'perelyvannia':
      return { vyd, dani: stvorytyPerelyvannia(tyzhden, riven) };
    case 'znaky':
      return { vyd, dani: stvorytyZnaky(v, riven, chysloMisiatsia(den)) };
    case 'shyfr':
      return { vyd, dani: stvorytyShyfr(v, riven) };
    case 'svitliachky':
      return { vyd, dani: stvorytySvitliachkiv(tyzhden, riven) };
    case 'roboty':
      return { vyd, dani: stvorytyRobotiv(v, riven) };
    case 'sirnyky':
      return { vyd, dani: stvorytySirnyky(v, tyzhden, riven) };
  }
}
