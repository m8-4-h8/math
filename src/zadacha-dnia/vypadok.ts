// Випадковість із зерном: той самий день дає ту саму задачу всім — і дитині на телефоні, і татові на комп'ютері.
export type Vypadok = () => number;

/** Генератор чисел від 0 до 1, який для того самого рядка завжди дає ту саму послідовність (FNV-1a + mulberry32). */
export function vypadok(zerno: string): Vypadok {
  let s = 2166136261;
  for (const c of zerno) s = Math.imul(s ^ c.codePointAt(0)!, 16777619);
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ціле число від `vid` до `do_` включно. */
export const tsile = (v: Vypadok, vid: number, do_: number) => vid + Math.floor(v() * (do_ - vid + 1));

export const odyn = <T>(v: Vypadok, z: readonly T[]): T => z[Math.floor(v() * z.length)];

/** Новий масив у випадковому порядку. */
export function peremishaty<T>(v: Vypadok, z: readonly T[]): T[] {
  const m = [...z];
  for (let i = m.length - 1; i > 0; i--) {
    const j = Math.floor(v() * (i + 1));
    [m[i], m[j]] = [m[j], m[i]];
  }
  return m;
}
