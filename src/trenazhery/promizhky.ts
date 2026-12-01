// Числові проміжки (9 клас, Істер § 5): запис (−4; 1], [2; +∞), належність числа, перетин і об'єднання.
// Спільне для компонентів (DiiZPromizhkamy, RozviazkyNaPriamii) і генераторів тренажерів. Файл не є генератором.

/** Проміжок: `vid` = null — від −∞, `do_` = null — до +∞; `…Vkl` — чи входить кінець. */
export interface Promizhok {
  vid: number | null;
  do_: number | null;
  vidVkl: boolean;
  doVkl: boolean;
}

/** Результат дії з проміжками: проміжок, одна точка, порожня множина або два окремі проміжки. */
export type Mnozhyna =
  | { vyd: 'promizok'; p: Promizhok }
  | { vyd: 'tochka'; v: number }
  | { vyd: 'porozhnia' }
  | { vyd: 'dva'; p: Promizhok; q: Promizhok };

const okr = (v: number) => Math.round(v * 1e6) / 1e6;

/** Число для тексту («−2,5») або формули («-2{,}5»). */
export function chysloP(v: number, tex = false) {
  const s = String(Math.abs(okr(v))).replace('.', tex ? '{,}' : ',');
  return okr(v) < 0 ? `${tex ? '-' : '−'}${s}` : s;
}

/** «(−4; 1]», «[2; +∞)»; для формули — «(-4; 1]», «[2; +\infty)». */
export function tekstPromizku(p: Promizhok, tex = false) {
  const minus = tex ? '-\\infty' : '−∞';
  const plius = tex ? '+\\infty' : '+∞';
  const liva = p.vid === null ? `(${minus}` : `${p.vidVkl ? '[' : '('}${chysloP(p.vid, tex)}`;
  const prava = p.do_ === null ? `${plius})` : `${chysloP(p.do_, tex)}${p.doVkl ? ']' : ')'}`;
  return `${liva}; ${prava}`;
}

/** Нерівність для формули: «-4 < x \le 1», «x \ge 2»; для всієї прямої — null. */
export function nerivnistPromizku(p: Promizhok, x = 'x') {
  const z = (vkl: boolean) => (vkl ? '\\le' : '<');
  if (p.vid !== null && p.do_ !== null) return `${chysloP(p.vid, true)} ${z(p.vidVkl)} ${x} ${z(p.doVkl)} ${chysloP(p.do_, true)}`;
  if (p.vid !== null) return `${x} ${p.vidVkl ? '\\ge' : '>'} ${chysloP(p.vid, true)}`;
  if (p.do_ !== null) return `${x} ${z(p.doVkl)} ${chysloP(p.do_, true)}`;
  return null;
}

/** Те саме для тексту: «−4 < x ≤ 1», «x ≥ 2». */
export function nerivnistTekst(p: Promizhok, x = 'x') {
  const z = (vkl: boolean) => (vkl ? '≤' : '<');
  if (p.vid !== null && p.do_ !== null) return `${chysloP(p.vid)} ${z(p.vidVkl)} ${x} ${z(p.doVkl)} ${chysloP(p.do_)}`;
  if (p.vid !== null) return `${x} ${p.vidVkl ? '≥' : '>'} ${chysloP(p.vid)}`;
  if (p.do_ !== null) return `${x} ${z(p.doVkl)} ${chysloP(p.do_)}`;
  return 'будь-яке число';
}

export function nalezhyt(p: Promizhok, v: number) {
  const zliva = p.vid === null || v > p.vid || (v === p.vid && p.vidVkl);
  const sprava = p.do_ === null || v < p.do_ || (v === p.do_ && p.doVkl);
  return zliva && sprava;
}

export function peretyn(p: Promizhok, q: Promizhok): Mnozhyna {
  // Лівий кінець — правіший із двох, правий — лівіший; на однаковому кінці він входить, лише якщо входить в обидва.
  let vid: number | null;
  let vidVkl: boolean;
  if (p.vid === null || q.vid === null) [vid, vidVkl] = p.vid === null ? [q.vid, q.vidVkl] : [p.vid, p.vidVkl];
  else if (p.vid === q.vid) [vid, vidVkl] = [p.vid, p.vidVkl && q.vidVkl];
  else [vid, vidVkl] = p.vid > q.vid ? [p.vid, p.vidVkl] : [q.vid, q.vidVkl];
  let do_: number | null;
  let doVkl: boolean;
  if (p.do_ === null || q.do_ === null) [do_, doVkl] = p.do_ === null ? [q.do_, q.doVkl] : [p.do_, p.doVkl];
  else if (p.do_ === q.do_) [do_, doVkl] = [p.do_, p.doVkl && q.doVkl];
  else [do_, doVkl] = p.do_ < q.do_ ? [p.do_, p.doVkl] : [q.do_, q.doVkl];
  if (vid !== null && do_ !== null) {
    if (vid > do_) return { vyd: 'porozhnia' };
    if (vid === do_) return vidVkl && doVkl ? { vyd: 'tochka', v: vid } : { vyd: 'porozhnia' };
  }
  return { vyd: 'promizok', p: { vid, do_, vidVkl: vid === null ? false : vidVkl, doVkl: do_ === null ? false : doVkl } };
}

export function obiednannia(p: Promizhok, q: Promizhok): Mnozhyna {
  // Спершу той, що починається лівіше.
  const ranishe = (u: Promizhok, w: Promizhok) =>
    u.vid === null ? true : w.vid === null ? false : u.vid < w.vid || (u.vid === w.vid && u.vidVkl);
  const [a, b] = ranishe(p, q) ? [p, q] : [q, p];
  const ziednani = a.do_ === null || b.vid === null || b.vid < a.do_ || (b.vid === a.do_ && (a.doVkl || b.vidVkl));
  if (!ziednani) return { vyd: 'dva', p: a, q: b };
  const vidVkl = a.vid !== null && (a.vidVkl || (b.vid === a.vid && b.vidVkl));
  let do_: number | null;
  let doVkl: boolean;
  if (a.do_ === null || b.do_ === null) [do_, doVkl] = [null, false];
  else if (a.do_ === b.do_) [do_, doVkl] = [a.do_, a.doVkl || b.doVkl];
  else [do_, doVkl] = a.do_ > b.do_ ? [a.do_, a.doVkl] : [b.do_, b.doVkl];
  return { vyd: 'promizok', p: { vid: a.vid, do_, vidVkl, doVkl } };
}

/** «[0; 4)», «{5}», «∅», «(2; 3) ∪ [4; 6)». */
export function tekstMnozhyny(m: Mnozhyna, tex = false) {
  if (m.vyd === 'promizok') return tekstPromizku(m.p, tex);
  if (m.vyd === 'tochka') return tex ? `\\{${chysloP(m.v, true)}\\}` : `{${chysloP(m.v)}}`;
  if (m.vyd === 'porozhnia') return tex ? '\\varnothing' : '∅';
  return `${tekstPromizku(m.p, tex)} ${tex ? '\\cup' : '∪'} ${tekstPromizku(m.q, tex)}`;
}

/** Цілі числа проміжку між `vid` і `do_` (для нескінченних кінців — не більше `mezha` чисел від скінченного). */
export function tsiliVPromizku(p: Promizhok, mezha = 40) {
  const pochatok = p.vid === null ? (p.do_ === null ? -mezha : Math.floor(p.do_) - mezha) : Math.ceil(p.vid);
  const kinets = p.do_ === null ? (p.vid === null ? mezha : Math.ceil(p.vid) + mezha) : Math.floor(p.do_);
  const tsili: number[] = [];
  for (let n = pochatok; n <= kinets; n++) if (nalezhyt(p, n)) tsili.push(n);
  return tsili;
}
