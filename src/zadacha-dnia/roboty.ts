// «Хто каже правду?»: одні роботи завжди кажуть правду, інші завжди брешуть. Задачу беремо, лише якщо вона розв'язується
// міркуванням «припустімо, що…»: одне припущення веде до суперечності, протилежне — до єдиної відповіді.
import { odyn, peremishaty, tsile, type Vypadok } from './vypadok.ts';
import type { Riven } from './vydy.ts';

export type Tverdzhennia =
  | { typ: 'pro'; x: number; pravda: boolean } // «Синій бреше»
  | { typ: 'para'; x: number; y: number; odnakovi: boolean } // «Синій і Жовтий однакові»
  | { typ: 'rivno'; k: number } // «серед нас рівно двоє брехунів»
  | { typ: 'ye'; pravda: boolean }; // «серед нас є хоч один брехун»

export interface Roboty {
  /** Номери в ROBOTY. */
  khto: number[];
  /** Що каже кожен; `x` і `y` — місця в `khto`. */
  slova: Tverdzhennia[];
  /** true — каже правду. */
  vidpovid: boolean[];
  poiasnennia: string[];
}

export const ROBOTY = [
  { nazva: 'Червоний', rodovyi: 'Червоного', kolir: 'var(--ill-4)' },
  { nazva: 'Синій', rodovyi: 'Синього', kolir: 'var(--ill-1)' },
  { nazva: 'Зелений', rodovyi: 'Зеленого', kolir: 'var(--ill-3)' },
  { nazva: 'Жовтий', rodovyi: 'Жовтого', kolir: 'var(--dt-star)' },
];

/** Чи правдиве твердження, якщо відомо про всіх. */
export function pravdyve(t: Tverdzhennia, usi: boolean[]): boolean {
  const brekhuniv = usi.filter((x) => !x).length;
  if (t.typ === 'pro') return usi[t.x] === t.pravda;
  if (t.typ === 'para') return (usi[t.x] === usi[t.y]) === t.odnakovi;
  if (t.typ === 'rivno') return brekhuniv === t.k;
  return t.pravda ? brekhuniv < usi.length : brekhuniv > 0;
}

const usiNabory = (n: number) => Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (_, i) => Boolean(m & (1 << i))));

/** Робот на місці `i` поводиться чесно щодо себе: правдивий каже правду, брехун — неправду. */
export const skhodytsiaRobot = (slova: Tverdzhennia[], usi: boolean[], i: number) => pravdyve(slova[i], usi) === usi[i];

export const usiVidpovidi = (slova: Tverdzhennia[]) => usiNabory(slova.length).filter((u) => slova.every((_, i) => skhodytsiaRobot(slova, u, i)));

const PIDPYS_K = ['жодного брехуна', 'рівно один брехун', 'рівно двоє брехунів', 'рівно троє брехунів', 'рівно четверо брехунів'];

/** Слова робота на місці `ya`. */
export function tekstTverdzhennia(khto: number[], t: Tverdzhennia, ya: number): string {
  const n = (i: number) => ROBOTY[khto[i]].nazva;
  if (t.typ === 'pro') return t.pravda ? `${n(t.x)} каже правду.` : `${n(t.x)} бреше.`;
  if (t.typ === 'para') {
    const [a, b] = t.x === ya ? [t.x, t.y] : [t.y, t.x];
    if (a === ya) return t.odnakovi ? `Ми ${zKym(khto[b])} однакові.` : `Ми ${zKym(khto[b])} різні.`;
    return t.odnakovi ? `${n(t.x)} і ${n(t.y)} однакові.` : `${n(t.x)} і ${n(t.y)} різні.`;
  }
  if (t.typ === 'rivno') return `Серед нас ${PIDPYS_K[t.k]}.`;
  return t.pravda ? 'Серед нас є хоч один, хто каже правду.' : 'Серед нас є хоч один брехун.';
}

const zKym = (r: number) => ['з Червоним', 'із Синім', 'із Зеленим', 'із Жовтим'][r];

const yakyi = (pravda: boolean) => (pravda ? 'каже правду' : 'бреше');

/**
 * Міркування від припущення: що з нього випливає крок за кроком. Кроки лише такі, які легко пройти подумки: про робота вже
 * все відомо — отже, відомо, чи правда його слова; або видно, чи правда слова, — отже, відомо, хто їх сказав.
 */
function mirkuvaty(khto: number[], slova: Tverdzhennia[], prypushchennia: [number, boolean]) {
  const n = slova.length;
  const znaiemo: (boolean | null)[] = Array(n).fill(null);
  znaiemo[prypushchennia[0]] = prypushchennia[1];
  const kroky: string[] = [];
  const nazva = (i: number) => ROBOTY[khto[i]].nazva;
  const skazav = (i: number) => `«${tekstTverdzhennia(khto, slova[i], i).slice(0, -1)}»`;
  for (;;) {
    let nove = false;
    for (let i = 0; i < n; i++) {
      const mozhlyvi = usiNabory(n).filter((u) => u.every((x, j) => znaiemo[j] === null || znaiemo[j] === x));
      const ya = znaiemo[i];
      if (ya === null) {
        const pravda = pravdyve(slova[i], mozhlyvi[0]);
        if (mozhlyvi.some((u) => pravdyve(slova[i], u) !== pravda)) continue;
        kroky.push(`${nazva(i)} сказав: ${skazav(i)}. Це ${pravda ? 'правда' : 'неправда'}, тож ${nazva(i)} ${yakyi(pravda)}.`);
        znaiemo[i] = pravda;
        nove = true;
        continue;
      }
      const pidkhodiat = mozhlyvi.filter((u) => pravdyve(slova[i], u) === ya);
      if (!pidkhodiat.length) {
        kroky.push(`Але ${nazva(i)} ${yakyi(ya)}, а його слова ${skazav(i)} — ${ya ? 'неправда' : 'правда'}. Так не буває.`);
        return { znaiemo, kroky, superechnist: true };
      }
      const vidomo = znaiemo.flatMap((z, j) => (z === null && pidkhodiat.every((u) => u[j] === pidkhodiat[0][j]) ? [j] : []));
      if (!vidomo.length) continue;
      const pro = vidomo.map((j) => `${nazva(j)} ${yakyi(pidkhodiat[0][j])}`).join(', ');
      kroky.push(`${nazva(i)} ${yakyi(ya)}, тому ${skazav(i)} — ${ya ? 'правда' : 'неправда'}. Отже, ${pro}.`);
      for (const j of vidomo) znaiemo[j] = pidkhodiat[0][j];
      nove = true;
    }
    if (!nove) return { znaiemo, kroky, superechnist: false };
  }
}

/** Найкоротше пояснення через «припустімо, що…»; null — одним припущенням не обійтися. */
function poiasnyty(khto: number[], slova: Tverdzhennia[], vidpovid: boolean[]): string[] | null {
  let naikrashche: string[] | null = null;
  for (let i = 0; i < slova.length; i++) {
    const khybne = mirkuvaty(khto, slova, [i, !vidpovid[i]]);
    const virne = mirkuvaty(khto, slova, [i, vidpovid[i]]);
    if (!khybne.superechnist || virne.znaiemo.includes(null)) continue;
    const nazva = ROBOTY[khto[i]].nazva;
    const p = [
      `Припустімо, що ${nazva} ${yakyi(!vidpovid[i])}.`,
      ...khybne.kroky,
      `Отже, ${nazva} ${yakyi(vidpovid[i])}.`,
      ...virne.kroky,
    ];
    if (!naikrashche || p.length < naikrashche.length) naikrashche = p;
  }
  return naikrashche;
}

function tverdzhennia(v: Vypadok, n: number, ya: number, riven: Riven): Tverdzhennia {
  const inshi = Array.from({ length: n }, (_, i) => i).filter((i) => i !== ya);
  const kub = v();
  if (kub < (riven === 1 ? 0.45 : 0.35)) return { typ: 'pro', x: odyn(v, inshi), pravda: v() < 0.4 };
  if (kub < (riven === 1 ? 0.75 : 0.7)) {
    const [x, y] = peremishaty(v, Array.from({ length: n }, (_, i) => i));
    return { typ: 'para', x, y, odnakovi: v() < 0.5 };
  }
  if (kub < 0.95) return { typ: 'rivno', k: tsile(v, 1, n - 1) };
  return { typ: 'ye', pravda: false };
}

export function stvorytyRobotiv(v: Vypadok, riven: Riven): Roboty {
  const n = riven === 1 ? 3 : 4;
  for (;;) {
    const khto = peremishaty(v, [0, 1, 2, 3]).slice(0, n);
    const slova = khto.map((_, i) => tverdzhennia(v, n, i, riven));
    // Двоє однакових слів — нудно.
    if (new Set(slova.map((s, i) => tekstTverdzhennia(khto, s, i))).size < n) continue;
    const vidpovidi = usiVidpovidi(slova);
    if (vidpovidi.length !== 1) continue;
    const [vidpovid] = vidpovidi;
    if (new Set(vidpovid).size === 1) continue;
    if (riven === 2 && new Set(slova.map((s) => s.typ)).size < 2) continue;
    const poiasnennia = poiasnyty(khto, slova, vidpovid);
    if (!poiasnennia || poiasnennia.length > (riven === 1 ? 7 : 9)) continue;
    return { khto, slova, vidpovid, poiasnennia };
  }
}
