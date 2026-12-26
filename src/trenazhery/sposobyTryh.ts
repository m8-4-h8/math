// Способи розв'язування тригонометричних рівнянь (10 клас): заміна, множники, однорідні рівняння. Рівняння складаємо з відомих
// коренів, тож до чого воно зводиться, знаємо заздалегідь: список найпростіших рівнянь f(mx) = a. З нього — корені за один оберт,
// найменший додатний корінь, сума, кроки розв'язку. Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type Vypadok } from './dopomoha.ts';
import { koreni, zapysRozv, type SC, type Zapys } from './rivnianniaTryh.ts';
import { chysloZ, TEXF, texZ, type Fn, type Tochne } from './tochni.ts';

const RAD = Math.PI / 180;
export const INSHA: Record<SC, SC> = { sin: 'cos', cos: 'sin' };

/** Доданок c·√r·sinˢx·cosᵏx (s = k = 0 — число). */
export interface Dodanok {
  c: number;
  r?: number;
  s?: number;
  k?: number;
}
const stepin = (f: Fn, n: number, x: string) => (n === 0 ? '' : `${TEXF[f]}${n === 1 ? '' : `^${n}`} ${x}`);
/** «2\sin^2 x - 5\sin x + 2»; нульові доданки зникають, порожня сума — 0. */
export function texSuma(dd: Dodanok[], x = 'x'): string {
  let s = '';
  for (const { c, r = 1, s: a = 0, k = 0 } of dd) {
    if (!c) continue;
    const funktsii = stepin('sin', a, x) + stepin('cos', k, x);
    const chyslo = `${Math.abs(c) === 1 && (r > 1 || funktsii) ? '' : Math.abs(c)}${r > 1 ? `\\sqrt{${r}}` : ''}`;
    s += `${s ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''}${chyslo}${funktsii}`;
  }
  return s || '0';
}
/** Квадратний тричлен від однієї функції: «2\tg^2 x - 3\tg x + 1» або «2t^2 - 3t + 1». */
export function texTrychlen([a, b, c]: number[], bukva: string, kvadrat = `${bukva}^2`): string {
  let s = '';
  for (const [q, t] of [[a, kvadrat], [b, bukva], [c, '']] as const) {
    if (!q) continue;
    s += `${s ? (q < 0 ? ' - ' : ' + ') : q < 0 ? '-' : ''}${Math.abs(q) === 1 && t ? '' : Math.abs(q)}${t}`;
  }
  return s || '0';
}

/** Найпростіше рівняння f(mx) = a. */
export interface NP {
  f: Fn;
  a: Tochne;
  m?: number;
}
export const texNP = ({ f, a, m = 1 }: NP) => `${TEXF[f]} ${m === 1 ? 'x' : `${m}x`} = ${texZ(a)}`;
/** Усі корені кількох найпростіших рівнянь від `vid` до `do_` градусів, за зростанням, без повторів. */
export function koreniRazom(np: NP[], vid = 0, do_ = 359.9): number[] {
  return [...new Set(np.flatMap(({ f, a, m = 1 }) => koreni(f, a, vid, do_, m)))].sort((x, y) => x - y);
}
export const zapysNP = ({ f, a, m = 1 }: NP): Zapys => zapysRozv(f, a, m);

/** Рівняння, складене з відомих коренів. */
export interface Rivniannia {
  /** Запис для формули. */
  tex: string;
  /** Ліва частина мінус права для кута в градусах. */
  riznytsia: (g: number) => number;
  /** До чого зводиться. */
  np: NP[];
  /** Кроки до найпростіших рівнянь: речення з формулами, у кінці — крапка. */
  kroky: string;
}
const zn = (f: Fn, g: number) => (f === 'sin' ? Math.sin(g * RAD) : f === 'cos' ? Math.cos(g * RAD) : f === 'tg' ? Math.tan(g * RAD) : 1 / Math.tan(g * RAD));

// ——— Заміна ———

/** Раціональне число n/d. */
export type Rac = [number, number];
export const texR = ([n, d]: Rac) => (d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`);
const tochneR = ([n, d]: Rac) => ({ z: Math.sign(n), n: 1, d }) as Tochne;
/** Значення, яких синус і косинус набувають у табличних кутах, і ті, яких не набувають ніколи. */
export const MOZHLYVI: readonly Rac[] = [[1, 2], [-1, 2], [1, 1], [-1, 1]];
export const NEMOZHLYVI: readonly Rac[] = [[2, 1], [-2, 1], [3, 1], [-3, 1], [3, 2], [-3, 2], [4, 1], [-4, 1], [5, 2], [5, 1]];
const mozhlyve = ([n, d]: Rac) => Math.abs(n) <= d;
/** Коефіцієнти (d₁t − n₁)(d₂t − n₂). */
export const trychlen = ([n1, d1]: Rac, [n2, d2]: Rac): [number, number, number] => [d1 * d2, -(d1 * n2 + d2 * n1), n1 * n2];

export type Vyhliad = 'odna' | 'kvadrat' | 'podviinyi';
/**
 * Рівняння, квадратне відносно f(x) = t, з коренями t₁ і t₂. `vyhliad`: 'odna' — одразу одна функція, 'kvadrat' — квадрат другої
 * функції (cos²x замість sin²x), 'podviinyi' — косинус подвійного кута (коли старший коефіцієнт парний).
 */
export function kvadratne(f: SC, t1: Rac, t2: Rac, vyhliad: Vyhliad): Rivniannia & { trychlen: [number, number, number]; pislia: string } {
  const [a, b, c] = trychlen(t1, t2);
  const [F, G] = [TEXF[f], TEXF[INSHA[f]]];
  const vyraz = (kv: number, ln: number, v: number, kvadrat: string) => texTrychlen([kv, ln, v], `${F} x`, kvadrat);
  const pryama = `${vyraz(a, b, c, `${F}^2 x`)} = 0`;
  let [tex, zamina, pislia] = [pryama, '', pryama];
  if (vyhliad === 'kvadrat') {
    // a·f² = a − a·g²: множимо все на −1, щоб рівняння починалося з плюса.
    tex = `${vyraz(a, -b, -(a + c), `${G}^2 x`)} = 0`;
    pislia = `${texTrychlen([-a, -b, -c], `${F} x`, `${F}^2 x`)} = 0`;
    zamina = `Заміняємо $${G}^2 x = 1 - ${F}^2 x$ і зводимо подібні: $${pislia}$. `;
  } else if (vyhliad === 'podviinyi') {
    if (a % 2) throw new Error('kvadratne: для подвійного кута старший коефіцієнт має бути парним');
    const q = a / 2;
    // sin: a·sin² = q − q·cos 2x; cos: a·cos² = q + q·cos 2x.
    const zliva = f === 'sin' ? [q, -b, -(q + c)] : [q, b, q + c];
    tex = `${texTrychlen(zliva, `${F} x`, '\\cos 2x')} = 0`;
    pislia = f === 'sin' ? `${texTrychlen([-a, -b, -c], `${F} x`, `${F}^2 x`)} = 0` : pryama;
    zamina = `Заміняємо $\\cos 2x = ${f === 'sin' ? '1 - 2\\sin^2 x' : '2\\cos^2 x - 1'}$ і зводимо подібні: $${pislia}$. `;
  }
  const dobri = [t1, t2].filter(mozhlyve);
  const pohani = [t1, t2].filter((t) => !mozhlyve(t));
  const znak = pislia === pryama ? '' : ' (знаки змінено на протилежні)';
  const kroky =
    `${zamina}Нехай $t = ${F} x$: $${texTrychlen([a, b, c], 't')} = 0$${znak}, корені $t = ${texR(t1)}$ і $t = ${texR(t2)}$. ` +
    (pohani.length ? `Значення $${pohani.map(texR).join('$ і $')}$ неможливе, бо $${F} x$ лежить від $-1$ до $1$. ` : '') +
    (dobri.length ? `Лишається ${dobri.map((t) => `$${F} x = ${texR(t)}$`).join(' або ')}.` : "Розв'язків немає.");
  return {
    tex,
    riznytsia: (g) => {
      const t = zn(f, g);
      return a * t * t + b * t + c;
    },
    np: dobri.map((t) => ({ f, a: tochneR(t) })),
    kroky,
    trychlen: [a, b, c],
    pislia,
  };
}

// ——— Множники ———

/** «2\sin x - \sqrt{3}», «\cos x + 1»: множник, який дорівнює нулю, коли f(x) = a. */
export function texMnozhnyk({ f, a, m = 1 }: NP): string {
  const F = `${TEXF[f]} ${m === 1 ? 'x' : `${m}x`}`;
  if (!a.z) return F;
  const chys = a.n === 1 ? '1' : `\\sqrt{${a.n}}`;
  return `${a.d === 1 ? '' : a.d}${F} ${a.z < 0 ? '+' : '-'} ${chys}`;
}
const chastyna = (np: NP) => (g: number) => zn(np.f, (np.m ?? 1) * g) - chysloZ(np.a);
const abo = (np: NP[]) => np.map((x) => `$${texNP(x)}$`).join(' або ');

/** sin 2x = √3·cos x: спільний множник g(x), другий — 2f(x) − b, де f(x) = a — табличне. `spilnyi` — та функція, яку виносимо. */
export function podviinyiZMnozhnykom(spilnyi: SC, a: Tochne, usePerenis: boolean): Rivniannia & { mnozhnyk: NP; druhyi: NP } {
  const f = INSHA[spilnyi];
  const S = `${TEXF[spilnyi]} x`;
  // 2a: коефіцієнт праворуч.
  const dva: Dodanok = a.d === 2 ? { c: a.z, r: a.n } : { c: 2 * a.z, r: a.n };
  const doda = { ...dva, [spilnyi === 'sin' ? 's' : 'k']: 1 };
  const mnozhnyk: NP = { f: spilnyi, a: { z: 0, n: 1, d: 1 } };
  const druhyi: NP = { f, a };
  const perenis = texSuma([{ ...doda, c: -doda.c }]);
  const vsi = `${perenis.startsWith('-') ? ' - ' : ' + '}${perenis.replace(/^-/, '')}`;
  const tex = usePerenis ? `\\sin 2x${vsi} = 0` : `\\sin 2x = ${texSuma([doda])}`;
  // 2f(x) − 2a з коефіцієнтом 2: «2\sin x - 1», «2\cos x + \sqrt{3}», а для a = ±1 — «2\sin x - 2».
  const druh = a.d === 1 ? `2${TEXF[f]} x ${a.z < 0 ? '+' : '-'} ${a.n === 1 ? 2 : `2\\sqrt{${a.n}}`}` : texMnozhnyk(druhyi);
  return {
    tex,
    riznytsia: (g) => Math.sin(2 * g * RAD) - 2 * chysloZ(a) * zn(spilnyi, g),
    np: [mnozhnyk, druhyi],
    kroky: `$\\sin 2x = 2\\sin x\\cos x$. ${usePerenis ? 'Виносимо' : 'Переносимо все вліво й виносимо'} $${S}$ за дужки: $${S}(${druh}) = 0$. Отже, ${abo([mnozhnyk, druhyi])}.`,
    mnozhnyk,
    druhyi,
  };
}

/** Добуток двох множників дорівнює нулю: (2sin x − 1)(cos x + 1) = 0. */
export function dobutokNul(p: NP, q: NP): Rivniannia {
  const duzh = (x: NP) => (x.a.z ? `(${texMnozhnyk(x)})` : texMnozhnyk(x));
  // Множник без дужок — першим: «\cos x(2\sin x - 1)».
  const [u, v] = !p.a.z || q.a.z ? [p, q] : [q, p];
  return {
    tex: `${duzh(u)}${duzh(v)} = 0`,
    riznytsia: (g) => chastyna(p)(g) * chastyna(q)(g),
    np: [u, v],
    kroky: `Добуток дорівнює нулю, коли нулю дорівнює хоча б один множник: ${abo([u, v])}.`,
  };
}

/** Сума чи різниця однойменних функцій кутів ax і bx (a > b, обидва парні чи обидва непарні) дорівнює нулю. */
export function sumaNul(f: SC, a: number, b: number, plius: boolean): Rivniannia {
  const [p, q] = [(a + b) / 2, (a - b) / 2];
  const nul: Tochne = { z: 0, n: 1, d: 1 };
  // sin + sin = 2 sin p cos q; sin − sin = 2 sin q cos p; cos + cos = 2 cos p cos q; cos − cos = −2 sin p sin q.
  const np: NP[] = f === 'sin' ? (plius ? [{ f: 'sin', a: nul, m: p }, { f: 'cos', a: nul, m: q }] : [{ f: 'sin', a: nul, m: q }, { f: 'cos', a: nul, m: p }]) : [p, q].map((m) => ({ f: plius ? 'cos' : 'sin', a: nul, m }) as NP);
  const kx = (m: number) => (m === 1 ? 'x' : `${m}x`);
  const dob = `${f === 'cos' && !plius ? '-' : ''}2${np.map((x) => `${TEXF[x.f]} ${kx(x.m!)}`).join('')}`;
  const liva = `${TEXF[f]} ${kx(a)} ${plius ? '+' : '-'} ${TEXF[f]} ${kx(b)}`;
  return {
    tex: `${liva} = 0`,
    riznytsia: (g) => zn(f, a * g) + (plius ? 1 : -1) * zn(f, b * g),
    np,
    kroky: `Перетворюємо ${plius ? 'суму' : 'різницю'} на добуток: $${liva} = ${dob}$. Отже, ${abo(np)}.`,
  };
}

// ——— Однорідні ———

/** Рівняння першого степеня a·sin x + b·cos x = 0 з табличним тангенсом. */
export function odnoridne1(r: Vypadok, a: Tochne): Rivniannia & { koef: [Dodanok, Dodanok] } {
  // tg x = z√n/d: d·sin x − z√n·cos x = 0; для √3/3 природніше √3·sin x − cos x = 0.
  let [s, c]: Dodanok[] = a.n === a.d && a.n > 1 && r.shans(0.6) ? [{ c: 1, r: a.n, s: 1 }, { c: -a.z, k: 1 }] : [{ c: a.d, s: 1 }, { c: -a.z, r: a.n, k: 1 }];
  const m = a.n === 1 && a.d === 1 ? r.chyslo(1, 7) : r.vybir([1, 1, 2]);
  s = { ...s, c: s.c * m };
  c = { ...c, c: c.c * m };
  const rivnist = r.shans(0.35);
  const tex = rivnist ? `${texSuma([s])} = ${texSuma([{ ...c, c: -c.c }])}` : `${texSuma([s, c])} = 0`;
  const tg = texZ(a);
  const chysloC = texSuma([{ c: Math.abs(c.c), r: c.r }]);
  const chysloS = `${s.c === 1 && s.r ? '' : s.c}${s.r && s.r > 1 ? `\\sqrt{${s.r}}` : ''}`;
  return {
    tex,
    riznytsia: (g) => s.c * Math.sqrt(s.r ?? 1) * zn('sin', g) + c.c * Math.sqrt(c.r ?? 1) * zn('cos', g),
    np: [{ f: 'tg', a }],
    kroky: `Якби $\\cos x = 0$, то й $\\sin x = 0$, а разом вони нулями не бувають. Тож ділимо на $\\cos x$: $${chysloS === '1' ? '' : chysloS}\\tg x ${c.c < 0 ? '-' : '+'} ${chysloC} = 0$, $\\tg x = ${tg}$.`,
    koef: [s, c],
  };
}

/** Чи менший найменший додатний кут із тангенсом p за кут із тангенсом q. */
const kutT = ([n, d]: Rac) => ((Math.atan(n / d) / RAD + 180) % 180) || 180;
/**
 * Рівняння другого степеня з tg x = t₁ (±1, табличний кут) і tg x = t₂ (будь-яке число). `sprava` — число e праворуч: його записуємо
 * як e·(sin²x + cos²x).
 */
export function odnoridne2(t1: Rac, t2: Rac, sprava = 0): Omit<Rivniannia, 'np'> & { trychlen: [number, number, number]; persha: Rac; pislia: string } {
  const [a, b, c] = trychlen(t1, t2);
  const vsi = (x: number, y: number, z: number) => texSuma([{ c: x, s: 2 }, { c: y, s: 1, k: 1 }, { c: z, k: 2 }]);
  const pislia = `${vsi(a, b, c)} = 0`;
  const tex = sprava ? `${vsi(a + sprava, b, c + sprava)} = ${sprava}` : pislia;
  const zamina = sprava ? `$${sprava} = ${texSuma([{ c: sprava, s: 2 }, { c: sprava, k: 2 }])}$. Переносимо все вліво: $${pislia}$. ` : '';
  return {
    tex,
    riznytsia: (g) => {
      const [s, k] = [zn('sin', g), zn('cos', g)];
      return a * s * s + b * s * k + c * k * k;
    },
    kroky: `${zamina}Тут $\\cos x = 0$ не корінь, тож ділимо на $\\cos^2 x$: $${texTrychlen([a, b, c], '\\tg x', '\\tg^2 x')} = 0$. Звідси $\\tg x = ${texR(t1)}$ або $\\tg x = ${texR(t2)}$.`,
    trychlen: [a, b, c],
    persha: kutT(t1) < kutT(t2) ? t1 : t2,
    pislia,
  };
}
