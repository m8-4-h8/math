// «Сірники»: рівність із сірників хибна, переклади один — і вона стане правильною. Спосіб лише один.
import { odyn, peremishaty, tsile, vypadok, type Vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

/** Місця сірників у цифрі: угорі, праворуч угорі, праворуч унизу, унизу, ліворуч унизу, ліворуч угорі, посередині. */
export const TSYFRY = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const MISTSIA = { tsyfra: 'abcdefg', znak: 'hv', rivno: '=' } as const;

/** Один знак рівності: цифра, «+» чи «−» або «=». `ye` — на яких місцях лежать сірники. */
export interface Znachok {
  typ: keyof typeof MISTSIA;
  ye: string;
}

export interface Sirnyky {
  pochatok: Znachok[];
  /** Як має стати. */
  kinets: Znachok[];
  /** Звідки й куди перекласти. */
  zvidky: Mistse;
  kudy: Mistse;
}

export interface Mistse {
  /** Номер знака в рівності. */
  n: number;
  /** Місце в знаку. */
  m: string;
}

const uporiadkuvaty = (s: string) => [...s].sort().join('');
const CHYTATY = new Map(TSYFRY.map((s, i) => [uporiadkuvaty(s), i]));

export const usiMistsia = (z: Znachok) => (z.typ === 'rivno' ? [] : [...MISTSIA[z.typ]]);

export const skladty = (rivnist: string): Znachok[] =>
  [...rivnist.replace(/\s/g, '')].map((c): Znachok => {
    if (c === '=') return { typ: 'rivno', ye: '=' };
    if (c === '+') return { typ: 'znak', ye: 'hv' };
    if (c === '−') return { typ: 'znak', ye: 'h' };
    return { typ: 'tsyfra', ye: TSYFRY[Number(c)] };
  });

/** «12 + 7 = 19»; null — щось не схоже на цифру чи знак. */
export function prochytaty(z: Znachok[]): string | null {
  let r = '';
  for (const { typ, ye } of z) {
    if (typ === 'rivno') r += ' = ';
    else if (typ === 'znak') {
      if (ye === 'v' || !ye) return null;
      r += ye.length === 2 ? ' + ' : ' − ';
    } else {
      const c = CHYTATY.get(uporiadkuvaty(ye));
      if (c === undefined) return null;
      r += c;
    }
  }
  return r;
}

export function virna(z: Znachok[]): boolean {
  const m = prochytaty(z)?.match(/^(\d+) ([+−]) (\d+) = (\d+)$/);
  return !!m && Number(m[1]) + (m[2] === '+' ? 1 : -1) * Number(m[3]) === Number(m[4]);
}

export const pereklasty = (z: Znachok[], zvidky: Mistse, kudy: Mistse): Znachok[] =>
  z.map((x, i) => {
    let ye = x.ye;
    if (i === zvidky.n) ye = ye.replace(zvidky.m, '');
    if (i === kudy.n) ye += kudy.m;
    return ye === x.ye ? x : { ...x, ye };
  });

/** Усе, що виходить, якщо перекласти один сірник. */
function* usiKhody(z: Znachok[]) {
  const mistsia = z.flatMap((x, n) => usiMistsia(x).map((m) => ({ n, m, ye: x.ye.includes(m) })));
  for (const zvidky of mistsia)
    if (zvidky.ye) for (const kudy of mistsia) if (!kudy.ye) yield { zvidky, kudy, stalo: pereklasty(z, zvidky, kudy) };
}

/** Способи зробити рівність правильною. Спершу дивимось лише на змінені знаки: майже завжди вони вже ні на що не схожі. */
export const rozviazky = (z: Znachok[]) =>
  [...usiKhody(z)].filter(({ zvidky, kudy, stalo }) => prochytaty([stalo[zvidky.n], stalo[kudy.n]]) !== null && virna(stalo));

function zadacha(pochatok: Znachok[]): Sirnyky | null {
  if (virna(pochatok)) return null;
  const r = rozviazky(pochatok);
  if (r.length !== 1) return null;
  const [{ zvidky, kudy, stalo }] = r;
  return { pochatok, kinets: stalo, zvidky: { n: zvidky.n, m: zvidky.m }, kudy: { n: kudy.n, m: kudy.m } };
}

/** Хибні рівності, з яких одним сірником можна зробити цю правильну. */
const zipsuvaty = (virnaRivnist: string) =>
  [...usiKhody(skladty(virnaRivnist))].map((k) => k.stalo).filter((z) => prochytaty(z) && !virna(z));

let prosti: string[] | undefined;
/** Усі задачі з одноцифровими числами, кожна по разу, у сталому порядку. */
export function prostiSirnyky(): string[] {
  if (prosti) return prosti;
  const z = new Set<string>();
  for (let a = 0; a <= 9; a++)
    for (let b = 0; b <= 9; b++) {
      if (a + b <= 9) zipsuvaty(`${a} + ${b} = ${a + b}`).forEach((x) => z.add(prochytaty(x)!));
      if (a >= b) zipsuvaty(`${a} − ${b} = ${a - b}`).forEach((x) => z.add(prochytaty(x)!));
    }
  return (prosti = peremishaty(vypadok('sirnyky/1'), [...z].filter((r) => zadacha(skladty(r)))));
}

export function stvorytySirnyky(v: Vypadok, tyzhden: number, riven: Riven): Sirnyky {
  if (riven === 1) {
    const usi = prostiSirnyky();
    return zadacha(skladty(usi[tyzhden % usi.length]))!;
  }
  for (;;) {
    const a = tsile(v, 11, 88);
    const b = tsile(v, 4, 79);
    const virnaRivnist = v() < 0.5 ? `${a} + ${b} = ${a + b}` : `${a + b} − ${b} = ${a}`;
    if (a + b > 99) continue;
    const varianty = zipsuvaty(virnaRivnist);
    if (!varianty.length) continue;
    const z = zadacha(odyn(v, varianty));
    // Рівність не має починатися з нуля: «06» — це не число.
    if (z && !/(^| )0\d/.test(prochytaty(z.pochatok)!)) return z;
  }
}
