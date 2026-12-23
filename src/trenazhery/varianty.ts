// Варіанти відповіді для тесту («Знайди прогалини»). Генератори тем складають завдання, у яких відповідь треба вписати;
// тут до правильної відповіді додаємо три неправильні, схожі на справжні помилки дітей: інша дія, лише перший крок
// задачі, загублений нуль чи кома, інший знак, перевернутий дріб, остача, більша за дільник.
//
// Нову тему сюди дописувати не треба: варіанти будуються з `vidpovid`, `vyraz` і `rozviazok`. Якщо відповідь незвична
// і схожих помилок не вигадати, функція повертає null — тоді в тесті лишається поле для відповіді.
// `npm test` перевіряє варіанти всіх генераторів: їх чотири, усі різні, правильний рівно один.
import { pravylno } from '../scripts/perevirka.ts';
import { ch, nsd } from './dopomoha.ts';
import type { TrenZavdannia, Vypadok } from './dopomoha.ts';

export interface Varianty {
  /** Чотири тексти для кнопок (з одиницями, дроби — формулами), уже перемішані. */
  varianty: string[];
  /** Який із них правильний. */
  pravylnyi: string;
}

/** Дріб [чисельник, знаменник], знаменник додатний. Ціле число — [n, 1]. */
type Q = [number, number];
/** Можлива помилка і її вага: що більша, то частіше вона трапляється серед варіантів. */
type Pomylky<T> = [T, number][];

/** Як влаштовані відповіді одного виду (числа, дроби, пари, остачі…). */
interface Vyd<T> {
  pravylna: T;
  pomylky: Pomylky<T>;
  /** Як дитина вписала б це в поле: так перевіряємо, що варіант справді неправильний. */
  zapys(v: T): string;
  /** Текст кнопки, якщо він інакший, ніж запис. */
  knopka?(v: T): string;
  /** Для чисел: щоб правильна відповідь не була щоразу посередині між неправильними. */
  velychyna?(v: T): number;
}

interface Umovy {
  z: TrenZavdannia;
  klas: number;
  r: Vypadok;
  tekst: string;
  /** Чи буває в цьому завданні відповідь зі знаком «−». */
  zMinusom: boolean;
}

const skorotyty = ([n, d]: Q): Q => {
  const k = (nsd(n, d) || 1) * (d < 0 ? -1 : 1);
  return [n / k, d / k];
};
const q = (n: number, d = 1): Q => skorotyty([n, d]);
const rivni = (a: Q, b: Q) => a[0] * b[1] === b[0] * a[1];
const plius = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const razy = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const dilyty = (a: Q, b: Q): Q | null => (b[0] ? q(a[0] * b[1], a[1] * b[0]) : null);
const protylezhne = ([n, d]: Q): Q => [-n, d];
const chyslom = ([n, d]: Q) => n / d;

/** Скільки знаків після коми має дріб: 7/20 → 2; −1 — нескінченний або надто довгий. */
function znakiv([, d]: Q) {
  for (let k = 0; k <= 6; k++) if (10 ** k % d === 0) return k;
  return -1;
}

/** «−12 345,5»: число так, як його пишуть у відповіді; `shchonaimenshe` — скільки знаків після коми («1,50» — округлене до сотих). */
function des(v: Q, shchonaimenshe = 0) {
  const k = Math.max(znakiv(v), shchonaimenshe);
  const [tsila, drob] = (Math.abs(v[0]) * (10 ** k / v[1]) + '').padStart(k + 1, '0').match(new RegExp(`^(\\d+?)(\\d{${k}})$`))!.slice(1);
  return (v[0] < 0 ? '−' : '') + ch(Number(tsila)) + (k ? ',' + drob : '');
}

// ——— Що видно в умові та розв'язку ———

const ZNAK = '(?:(?<![\\d\\p{L})}] ?)[−-] ?)?';
const CHYSLO = new RegExp(`${ZNAK}(?:(\\d+)?\\\\[dt]?frac\\{(\\d+)\\}\\{(\\d+)\\}|(\\d+(?:,\\d+)?))`, 'gu');

/** «3{,}5», «12\ 345» → «3,5», «12345»; без степенів та індексів (це не числа, з якими рахують). */
const bezTeX = (tekst: string) =>
  tekst
    .replace(/\$/g, '')
    .replace(/\{,\}/g, ',')
    .replace(/(\d)(?:\\ |\\,|[\u00a0\u202f ])(?=\d{3}(?!\d))/g, '$1')
    .replace(/\^\{[^}]*\}|\^\\circ|[_^]\{?[\w-]\}?/g, '');

/** Усі числа тексту за порядком; число зі знаком — разом із ним. */
function chysla(tekst: string): Q[] {
  return [...bezTeX(tekst).matchAll(CHYSLO)].flatMap(([vse, tsile, n, d, des]) => {
    const znak = /^[−-]/.test(vse) ? -1 : 1;
    if (n !== undefined) return Number(d) ? [q(znak * (Number(tsile ?? 0) * Number(d) + Number(n)), Number(d))] : [];
    const [c, dr = ''] = des.split(',');
    if ((c + dr).length > 15) return [];
    return [q(znak * Number(c + dr), 10 ** dr.length)];
  });
}

/** Числа після «=» у розв'язку: проміжні кроки задачі, другий корінь рівняння тощо. */
const kroky = (rozviazok = '') => bezTeX(rozviazok).split('=').slice(1).flatMap((s) => chysla(s.match(/^\s*[−-]?\s*(?:\d*\\[dt]?frac\{\d+\}\{\d+\}|\d+(?:,\d+)?)(?!\s*[·:(+−\\-])/)?.[0] ?? ''));

/**
 * Помилки «не та дія»: якщо в умові рівно два числа, рахуємо з ними все інше. У прикладі на додавання плутають
 * додавання з відніманням, на множення — множення з діленням; у задачі — будь-що, крім множення в 1 класі.
 */
function inshiDii({ z, klas }: Umovy): Pomylky<Q> {
  const vyraz = z.vyraz ?? '';
  const dva = chysla(vyraz || z.pytannia || '');
  if (dva.length !== 2 || /[\^_]|sqrt|\|/.test(vyraz)) return [];
  const [a, b] = dva;
  const mnozhennia = /[·×:]|cdot|div/.test(vyraz);
  const dodavannia = !mnozhennia && /[+−-]/.test(vyraz);
  const p: [Q | null, number][] = [[plius(a, b), mnozhennia ? 2 : 5], [minus(a, b), mnozhennia ? 2 : 5], [minus(b, a), 1]];
  if (!dodavannia && klas > 1) p.push([razy(a, b), 4], [dilyty(a, b), 4], [dilyty(b, a), 1]);
  return p.filter((x): x is [Q, number] => !!x[0]);
}

/** У задачі діти часом беруть за відповідь число прямо з умови. */
const chyslaUmovy = ({ z }: Umovy): Pomylky<Q> => (z.vyraz ? [] : chysla(z.pytannia ?? '').slice(0, 6).map((x) => [x, 1.5]));

/** «Округли 57,483 до цілих»: округлено не в той бік або не до того розряду. */
function okruhlennia({ z }: Umovy): Pomylky<Q> {
  const x = /Округли/.test(z.pytannia ?? '') && chysla(z.pytannia!)[0];
  if (!x) return [];
  const p: Pomylky<Q> = [];
  for (let k = -9; k <= 4; k++) {
    // Округлюємо до 10^(−k): −1 — до десятків, 0 — до цілих, 2 — до сотих.
    const chastka = k < 0 ? x[0] / (x[1] * 10 ** -k) : (x[0] * 10 ** k) / x[1];
    for (const [n, vaha] of [[Math.round(chastka), 3], [Math.floor(chastka), 2], [Math.ceil(chastka), 2]]) p.push([k < 0 ? q(n * 10 ** -k) : q(n, 10 ** k), vaha]);
  }
  return p;
}

/** Чи є в умові від'ємні числа або рівняння з «−» (де легко помилитися знаком); «7 − 2» — ще не привід для −5. */
function buvaieMinus(tekst: string) {
  const formuly = tekst.match(/\$[^$]+\$|−[^$]*/g)?.join(' ') ?? '';
  return chysla(tekst).some(([n]) => n < 0) || /(?:^|[$(=;,|{+·:]|cdot|le|ge)\s*[−-]\s*[(a-z\\]/.test(formuly) || (/[−-]/.test(formuly) && /(?<![\\a-z])[a-z](?![a-z])/.test(formuly));
}

/** НСД замість НСК і навпаки; добуток знаменників замість найменшого спільного. */
function spilne({ z }: Umovy): Pomylky<Q> {
  const p = z.pytannia ?? '';
  const drobiv = [...p.matchAll(/frac\{\d+\}\{(\d+)\}/g)].map((m) => Number(m[1]));
  const [a, b] = /НС[ДК]/.test(p) ? chysla(p).map(chyslom) : /спільн\S+ знаменник/.test(p) ? drobiv : [];
  if (!a || !b || !Number.isInteger(a) || !Number.isInteger(b)) return [];
  const d = nsd(a, b);
  return [[q(d), 5], [q((a * b) / d), 5], [q(a * b), 4], [q((2 * a * b) / d), 2], [q(a + b), 2], [q(a), 1], [q(b), 1]];
}

// ——— Одне число ———

/** «3 200 005» → [3200005, 1], «−2,5» → [−5, 2]; інше — null. */
function odneChyslo(s: string): Q | null {
  const t = s.replace(/[\u00a0\u202f ](?=\d{3}(?!\d))/g, '');
  if (!/^[−-]?\d{1,15}(?:[.,]\d{1,6})?$/.test(t)) return null;
  const [c, d = ''] = t.replace(/^[−-]/, '').split(/[.,]/);
  return q((/^[−-]/.test(t) ? -1 : 1) * Number(c + d), 10 ** d.length);
}

/** Два сусідні різні знаки поміняно місцями: 47 → 74, 305 → 350. */
function perestanovky(tsyfry: string) {
  const vsi: number[] = [];
  for (let i = 0; i + 1 < tsyfry.length; i++) {
    if (tsyfry[i] === tsyfry[i + 1] || (i === 0 && tsyfry[1] === '0')) continue;
    vsi.push(Number(tsyfry.slice(0, i) + tsyfry[i + 1] + tsyfry[i] + tsyfry.slice(i + 2)));
  }
  return vsi;
}

/** Помилки в самому числі: на одиницю чи десяток більше, загублений нуль, переставлені цифри, не там кома. */
function skhozhi(v: Q, { z, r }: Umovy, znakivPisliaKomy: number): Pomylky<Q> {
  const k = Math.max(znakiv(v), znakivPisliaKomy);
  const n = Math.abs(v[0]) * (10 ** k / v[1]); // число без коми
  const s = String(n);
  const p: [number, number][] = [];
  const krok = (d: number, vaha: number) => p.push([n + d, vaha], [n - d, vaha]);
  if (n <= 10) {
    krok(1, 4), krok(2, 2), krok(3, 1);
    if (n <= 1) krok(4, 0.5);
  } else if (n < 100) {
    const krokPiat = n % 5 === 0 && /^[°%]/.test(z.odynytsi ?? '');
    if (krokPiat) krok(5, 3), krok(10, 4), krok(15, 1);
    else if (n % 10 === 0) krok(10, 4), krok(1, 1.5), krok(20, 1);
    else krok(1, 3), krok(10, 3), krok(2, 1);
    for (const x of perestanovky(s)) p.push([x, 3]);
  } else {
    const nuliv = 10 ** s.match(/0*$/)![0].length;
    krok(nuliv, 2), krok(nuliv * 10, 3);
    if (n >= nuliv * 1000) krok(nuliv * 100, 1);
    const mozhlyvi = perestanovky(s.replace(/0+$/, '')).map((x) => x * nuliv);
    for (const x of r.peremishaty(mozhlyvi).slice(0, 2)) p.push([x, 2]);
    if (/[1-9]0+[1-9]/.test(s)) p.push([Number(s.replace(/([1-9])0(?=0*[1-9])/, '$1')), 3], [Number(s.replace(/([1-9])0(?=0*[1-9])/, '$100')), 1]);
  }
  const znak = v[0] < 0 ? -1 : 1;
  const usi: Pomylky<Q> = p.filter(([x]) => x >= 0).map(([x, vaha]) => [q(znak * x, 10 ** k), vaha]);
  // Загублений чи зайвий нуль, кома не на своєму місці.
  if (k || (n >= 100 && n % 10 === 0)) usi.push([q(v[0], v[1] * 10), 3], [q(v[0] * 10, v[1]), k ? 3 : 2]);
  if (k) usi.push([plius(v, q(znak)), 1], [minus(v, q(znak)), 1]);
  return usi;
}

/** Чи може таке число бути відповіддю: довжина не буває від'ємною, кут — більшим за 180°. */
function mozhlyve(d: Q, v: Q, { z, zMinusom, tekst }: Umovy) {
  const [x, y] = [chyslom(d), chyslom(v)];
  const od = z.odynytsi ?? '';
  if (x < 0 && !zMinusom) return false;
  if (x === 0 && (od || Math.abs(y) > 3)) return false;
  if (/^°(?!C)/.test(od) && Math.abs(y) <= 360 && (Math.abs(y) < 180 ? Math.abs(x) >= 180 : Math.abs(x) > 360)) return false;
  if (od.startsWith('%') && y < 100 && x > 100) return false;
  if (/цифр[ауи](?!м)/.test(tekst) && Number.isInteger(y) && y <= 9 && x > 9) return false;
  if (x && y && (Math.abs(x) > Math.abs(y) * 15 + 10 || Math.abs(x) < Math.abs(y) / 15)) return false;
  // Серед цілих чисел дріб одразу видно; інша річ — приклад чи округлення, де в умові теж є коми.
  const k = znakiv(d);
  const zKomoiu = znakiv(v) > 0 || (/\d(?:,|\{,\})\d/.test(tekst) && /=\$?\s*$|Округли/.test(tekst));
  return k >= 0 && k <= (zKomoiu ? Math.max(znakiv(v) + 1, 2) : 0);
}

function chyslo(v: Q, u: Umovy): Vyd<Q> {
  // «2,0» — округлене до десятих: нуль у кінці теж пишемо.
  const znakivPisliaKomy = String([u.z.vidpovid].flat()[0]).match(/,(\d*0)$/)?.[1].length ?? 0;
  // Результат іншої дії чи проміжний крок мають бути хоч трохи схожі на відповідь: 74 · 6 — це точно не 80.
  const uRaziv = !u.z.vyraz && u.klas <= 5 ? 8 : 3;
  const blyzki = ([x]: [Q, number]) => {
    const [a, b] = [Math.abs(chyslom(x)), Math.abs(chyslom(v))];
    return Math.max(a, b) <= 12 || (a < b * uRaziv && b < a * uRaziv);
  };
  const zUmovy: Pomylky<Q> = [...inshiDii(u), ...chyslaUmovy(u), ...u.r.peremishaty(kroky(u.z.rozviazok)).slice(0, 4).map((x): [Q, number] => [x, 4])];
  const okruhleni = okruhlennia(u).filter(([x]) => Math.abs(chyslom(x) - chyslom(v)) <= Math.max(Math.abs(chyslom(v)) * 0.2, 1));
  const p: Pomylky<Q> = [...skhozhi(v, u, znakivPisliaKomy), ...zUmovy.filter(blyzki), ...okruhleni, ...spilne(u)];
  if (/^°(?!C)/.test(u.z.odynytsi ?? '')) p.push([minus(q(180), v), 4], [minus(q(90), v), 3], [razy(v, q(2)), 1.5], [q(v[0], v[1] * 2), 1.5]);
  if (u.zMinusom) p.push([protylezhne(v), 7], ...p.map(([x, vaha]): [Q, number] => [protylezhne(x), vaha / 4]));
  return { pravylna: v, pomylky: p.filter(([x]) => mozhlyve(x, v, u)), zapys: (x) => des(x, znakivPisliaKomy), velychyna: chyslom };
}

// ——— Звичайні дроби й мішані числа ———

function drib(s: string, u: Umovy): Vyd<Q> | null {
  const m = s.match(/^([−-]?)(?:(\d+) )?(\d+)\/(\d+)$/);
  if (!m || !Number(m[4])) return null;
  const [tsile, n, d] = [Number(m[2] ?? 0), Number(m[3]), Number(m[4])];
  const znak = m[1] ? -1 : 1;
  // Дріб у відповіді скорочений — скорочуємо й варіанти; ні (зведення до знаменника) — лишаємо знаменник.
  const skorochenyi = nsd(n, d) === 1;
  const pokazMishanym = !!m[2] || /\d\\frac/.test(u.z.pokaz ?? '');
  const v: Q = [znak * (tsile * d + n), d];
  const syri: Pomylky<Q> = [];
  const dodaty = (a: number, b: number, vaha: number) => b > 1 && a > 0 && syri.push([[znak * a, b], vaha]);
  const c = tsile * d + n;
  dodaty(c + 1, d, 3), dodaty(c - 1, d, 3), dodaty(c + 2, d, 1), dodaty(c - 2, d, 1);
  dodaty(c, d + 1, 1.5), dodaty(c, d - 1, 1.5);
  if (c <= 3) dodaty(c + 1, d + 1, 1), dodaty(c, d + 2, 1), dodaty(c, d * 2, 1);
  if (pokazMishanym) dodaty(c + d, d, 3), dodaty(c - d, d, 3), dodaty(tsile * d + (d - n), d, 2), dodaty(tsile + n, d, 1);
  else {
    dodaty(d, c, u.klas >= 5 ? 3 : 1);
    if (c < d) dodaty(d - c, d, 4), dodaty(c, d - c, 2), dodaty(c, d + c, 2);
  }
  const dva = chysla(u.z.vyraz ?? '');
  if (dva.length === 2) {
    const [[a, b], [e, f]] = dva;
    syri.push(...inshiDii(u).slice(0, 6), [[a + e, b + f], 5], [[a - e, b - f], 3], [[a * e, b + f], 1]);
  }
  for (const x of kroky(u.z.rozviazok)) syri.push([x, 3]);
  if (u.zMinusom) syri.push([[-v[0], d], 7], ...syri.map(([x, vaha]): [Q, number] => [protylezhne(x), vaha / 4]));
  const zapys = ([a, b]: Q) => {
    const [x, mn] = [Math.abs(a), a < 0 ? '−' : ''];
    return pokazMishanym && x > b ? `${mn}${Math.floor(x / b)} ${x % b}/${b}` : `${mn}${x}/${b}`;
  };
  return {
    pravylna: v,
    pomylky: syri
      .filter(([x]) => Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[1] !== 0 && x[0] !== 0)
      .map(([x, vaha]): [Q, number] => [skorochenyi || x[1] < 0 ? skorotyty(x) : x, vaha])
      .filter(([x]) => {
        const [a, b] = [chyslom(x), chyslom(v)];
        if (x[1] === 1 || x[0] % x[1] === 0 || rivni(x, v) || (a < 0 && !u.zMinusom)) return false;
        return x[1] <= Math.max(d * 4, 60) && Math.abs(a) < Math.abs(b) * 12 && Math.abs(a) > Math.abs(b) / 12;
      }),
    zapys,
    knopka: (x) => '$' + zapys(x).replace('−', '-').replace(/ ?(\d+)\/(\d+)$/, '\\frac{$1}{$2}') + '$',
    velychyna: chyslom,
  };
}

// ——— Відповіді з кількох чисел ———

const tsili = (s: string) => (s.match(/[−-]?\d+/g) ?? []).map((x) => Number(x.replace('−', '-')));

/** Година «3:15»: стрілки переплутано, хвилини чи година поруч. */
function hodyna(s: string): Vyd<number[]> {
  const [h, m] = s.split(':').map(Number);
  const p: Pomylky<number[]> = [[[h + 1, m], 4], [[h - 1, m], 4], [[h, m + 5], 2], [[h, m - 5], 2], [[h, m + 10], 2], [[h, m - 10], 2], [[h, (m + 30) % 60], 2]];
  if (m % 5 === 0) p.push([[m / 5 || 12, (h % 12) * 5], 4]);
  const naTsyferblati = h >= 1 && h <= 12;
  return {
    pravylna: [h, m],
    pomylky: p.filter(([[a, b]]) => b >= 0 && b < 60 && (naTsyferblati ? a >= 1 && a <= 12 : a >= 0 && a < 24)),
    zapys: ([a, b]) => `${a}:${String(b).padStart(2, '0')}`,
  };
}

/** Відношення «4 : 25» і масштаб «1 : 200 000». */
function vidnoshennia(s: string, u: Umovy): Vyd<number[]> {
  const [a, b] = s.replace(/[\u00a0\u202f ](?=\d{3}(?!\d))/g, '').split(':').map(Number);
  const p: Pomylky<number[]> = [];
  if (a === 1 && b >= 100) p.push([[1, b * 10], 4], [[1, b / 10], 4], [[1, b * 100], 3], [[1, b / 100], 2], [[1, b * 2], 1], [[1, b / 2], 1]);
  else {
    p.push([[b, a], 4], [[a, a + b], 3], [[a, Math.abs(b - a)], 2], [[a + 1, b], 1], [[a, b + 1], 1], [[a, b - 1], 1], [[a * 2, b], 1], [[a, b * 2], 1]);
    if (Number.isInteger(Math.sqrt(a)) && Number.isInteger(Math.sqrt(b))) p.push([[Math.sqrt(a), Math.sqrt(b)], 6]);
    if (Math.max(a, b) <= 12) p.push([[a * a, b * b], 3]);
  }
  const zapys = ([x, y]: number[]) => `${ch(x)} : ${ch(y)}`;
  return {
    pravylna: [a, b],
    pomylky: p.filter(([[x, y]]) => x > 0 && y > 0 && Number.isInteger(x) && Number.isInteger(y)).map(([[x, y], vaha]) => [q(x, y), vaha] as [number[], number]).filter(([[x, y]]) => x * b !== y * a),
    zapys,
    knopka: (v) => (/\d:\d/.test(u.z.pokaz ?? '') ? zapys(v).replace(' : ', ':') : zapys(v)),
  };
}

/** Частка й остача: «72 (ост. 5)», «6 ост 1». Найчастіша помилка — остача, більша за дільник. */
function zOstacheiu(s: string, u: Umovy): Vyd<number[]> | null {
  const [chastka, ost] = tsili(s);
  if (tsili(s).length !== 2) return null;
  const dva = chysla(u.z.vyraz || u.z.pytannia || '').map(chyslom);
  const d = dva.find((x) => x > ost && dva.some((a) => a === x * chastka + ost)) ?? 0;
  const p: Pomylky<number[]> = [[[chastka + 1, ost], 3], [[chastka - 1, ost], 3], [[chastka, ost + 1], 3], [[chastka, ost - 1], 3], [[chastka, ost + 2], 1]];
  if (d) p.push([[chastka - 1, ost + d], 5], [[chastka, d - ost], 2], [[chastka + 1, d - ost], 2]);
  if (chastka >= 100) p.push([[Math.floor(chastka / 10), ost], 3]);
  const zapys = ([a, b]: number[]) => `${ch(a)} (ост. ${b})`;
  return {
    pravylna: [chastka, ost],
    pomylky: p.filter(([[a, b]]) => a > 0 && b >= 0),
    zapys,
    knopka: ([a, b]) => (/лишилося/.test(u.z.pokaz ?? '') ? `по ${ch(a)}, лишилося ${b}` : zapys([a, b])),
  };
}

/** Координати точки, вектора чи розв'язок системи: «(−2; 3)», «−2; 3», «(5,5; −5)». */
function para(s: string): Vyd<number[]> {
  const [a, b] = s.replace(/[()]/g, '').split(';').map((x) => chyslom(odneChyslo(x.trim())!));
  const zapysChysla = (x: number) => des(q(Math.round(x * 1000), 1000));
  const p: Pomylky<number[]> = [[[b, a], 4], [[-a, b], 3], [[a, -b], 3], [[-a, -b], 3], [[-b, -a], 1], [[a + 1, b], 2], [[a - 1, b], 2], [[a, b + 1], 2], [[a, b - 1], 2], [[a + 2, b], 1], [[a, b - 2], 1]];
  const duzhky = s.trim().startsWith('(');
  return { pravylna: [a, b], pomylky: p, zapys: (v) => v.map(zapysChysla).join('; ').replace(/^.*$/, duzhky ? '($&)' : '$&') };
}

/** «12 і 20»: два числа за сумою й різницею — сума зберігається, різниця ні. */
function dvaChysla(s: string): Vyd<number[]> {
  const [a, b] = tsili(s);
  const p: Pomylky<number[]> = [1, 2, 3, 5, 10].flatMap((k): Pomylky<number[]> => [[[a - k, b + k], 6 / k], [[a + k, b - k], 6 / k]]);
  p.push([[Math.abs(b - a), Math.min(a, b) * 2], 4]);
  return { pravylna: [a, b], pomylky: p.filter(([[x, y]]) => x > 0 && y > 0 && x !== y && x < y === a < b), zapys: ([x, y]) => `${ch(x)} і ${ch(y)}` };
}

/** Кут трикутника за теоремою синусів: один або два («60° або 120°»). */
function odynAboDva(s: string): Vyd<number[]> {
  const kuty = tsili(s);
  const a = Math.min(...kuty.flatMap((x) => [x, 180 - x]));
  const insha = a === 45 ? 30 : 90 - a || 60;
  const p: Pomylky<number[]> = [[[a], 5], [[180 - a], 3], [[a, 180 - a], 6], [[insha], 2], [[insha, 180 - insha], 3], [[90], 1], [[30, 150], 1], [[45], 1]];
  return { pravylna: kuty, pomylky: p.filter(([x]) => new Set(x).size === x.length), zapys: (x) => x.join(' або '), knopka: (x) => x.map((k) => `${k}°`).join(' або ') };
}

/** Розклад на прості множники: лишився складений множник, загублений або зайвий множник. */
function mnozhnyky(s: string): Vyd<number[]> {
  const m = tsili(s);
  const p: Pomylky<number[]> = [[[2, ...m], 2], [[...m, m.at(-1)!], 1]];
  for (let i = 0; i < m.length; i++) {
    p.push([m.filter((_, k) => k !== i), 2]);
    for (let j = i + 1; j < m.length; j++) p.push([[...m.filter((_, k) => k !== i && k !== j), m[i] * m[j]], 4]);
  }
  return { pravylna: m, pomylky: p.map(([x, vaha]): [number[], number] => [x.sort((a, b) => a - b), vaha]).filter(([x]) => x.length > 1), zapys: (x) => x.join(' · ') };
}

/** Перелік чисел: дільники, кратні, остачі, числа в порядку зростання. */
function perelik(s: string, u: Umovy): Vyd<number[]> {
  const m = tsili(s);
  const d = m[1] - m[0];
  const p: Pomylky<number[]> = [];
  if (/порядк/.test(u.tekst)) {
    const zaModulem = [...m].sort((a, b) => (Math.abs(a) - Math.abs(b)) * (m[0] < m.at(-1)! ? 1 : -1));
    p.push([[...m].reverse(), 5], [zaModulem, 5], [[...zaModulem].reverse(), 2]);
    for (let i = 0; i + 1 < m.length; i++) p.push([m.map((x, k) => (k === i ? m[i + 1] : k === i + 1 ? m[i] : x)), 2]);
  } else {
    // «На які з чисел 2, 3, 5, 9, 10 ділиться 1098?» — зайвим може бути лише число з цього ж переліку.
    const zUmovy = chysla(u.z.pytannia ?? '').map(chyslom);
    const zPereliku = m.every((x) => zUmovy.includes(x));
    if (zPereliku) for (const x of zUmovy) if (!m.includes(x) && x <= 10) p.push([[...m, x].sort((a, b) => a - b), 3]);
    for (let i = 0; i < m.length; i++) {
      p.push([m.filter((_, k) => k !== i), 3]);
      if (!zPereliku) for (const zsuv of [1, -1]) p.push([m.map((x, k) => (k === i ? x + zsuv : x)), 1]);
    }
    // 9, 18, 27 → 0, 9, 18 і 18, 27, 36; 0, 1, 2 → 0, 1, 2, 3.
    if (m.length > 2 && m.every((x, i) => !i || x - m[i - 1] === d)) p.push([m.map((x) => x + d), 4], [m.map((x) => x - d), 3], [[...m, m.at(-1)! + d], 3]);
  }
  return {
    pravylna: m,
    pomylky: p.filter(([x]) => x.length && new Set(x).size === x.length && (m.some((y) => y < 0) || x.every((y) => y >= 0))),
    zapys: (x) => x.map(ch).join(s.includes(';') ? '; ' : ', '),
  };
}

const RYMSKI: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const rymske = (n: number) => RYMSKI.reduce((s, [v, l]) => { while (n >= v) (s += l), (n -= v); return s; }, '');
function rymskym(s: string): Vyd<number> {
  let n = 0;
  for (let t = s; t; ) { const [v, l] = RYMSKI.find(([, l]) => t.startsWith(l))!; n += v; t = t.slice(l.length); }
  const p: Pomylky<number> = [[n + 2, n % 5 === 4 ? 6 : 2], [n - 2, n % 5 === 1 ? 6 : 2], [n + 1, 3], [n - 1, 3], [n + 5, 2], [n - 5, 2], [n + 10, 2], [n - 10, 2]];
  if (n >= 40) p.push([n + 20, 3], [n - 20, 3]);
  return { pravylna: n, pomylky: p.filter(([x]) => x > 0 && x < 4000), zapys: rymske };
}

/** Періодичний дріб «2,8(6)»: період не там, його забуто або округлено. */
function periodychnyi(s: string): Vyd<string> {
  const [, tsila, pered, period] = s.match(/^([−-]?\d+),(\d*)\((\d+)\)$/)!;
  const ost = Number(period.at(-1));
  const insha = (d: number) => period.slice(0, -1) + ((ost + d + 10) % 10);
  const p: Pomylky<string> = [[`${tsila},${pered}${period}`, 4], [`${tsila},${pered}(${insha(1)})`, 2], [`${tsila},${pered}(${insha(-1)})`, 2], [`${tsila},${pered}0(${period})`, 2]];
  p.push([`${tsila},${pered}(${insha(2)})`, 1], [`${tsila},${pered}(${insha(-2)})`, 1]);
  if (period.length > 1) p.push([`${tsila},${pered}(${period.slice(0, -1)})`, 3], [`${tsila},${pered}(${period.slice(1)})`, 1]);
  if (pered) p.push([`${tsila},(${pered}${period})`, 4], [`${tsila},(${period})`, 3], [`${tsila},${period}(${pered})`, 2]);
  return { pravylna: `${tsila},${pered}(${period})`, pomylky: p.filter(([x]) => !/\((0+|9+)\)/.test(x)), zapys: (x) => x };
}

/** «22 кг 339 г», «28 грн 5 коп.»: розряди між великою й малою одиницею переплутано. */
function skladeneImenovane(s: string): Vyd<number[]> | null {
  const m = s.match(/^(\d+) (\D+?) (\d+) (\D+)$/);
  if (!m) return null;
  const [a, v, b, mala] = [Number(m[1]), m[2], Number(m[3]), m[4]];
  const mezha = /^(?:кг|км|т|л)$/.test(v) ? 1000 : v === 'год' || v === 'хв' ? 60 : v === 'дм' || v === 'см' ? 10 : 100;
  const p: Pomylky<number[]> = [[[a + 1, b], 2], [[a - 1, b], 2], [[a * 10, b], 2], [[a / 10, b], 2], [[a, b * 10], 4], [[a, b / 10], 4], [[b, a], 2], [[a, b + 10], 1.5], [[a, b - 10], 1.5], [[a, b + 1], 1], [[a, b * 100], 1]];
  for (const x of perestanovky(String(b))) p.push([[a, x], 2]);
  return { pravylna: [a, b], pomylky: p.filter(([[x, y]]) => Number.isInteger(x) && Number.isInteger(y) && x > 0 && y > 0 && y < mezha), zapys: ([x, y]) => `${ch(x)} ${v} ${ch(y)} ${mala}` };
}

/** Питання «якщо ні, напиши «ні»»: серед варіантів є і номери, і «ні». */
function nomerAboNi(s: string, u: Umovy): Vyd<string> {
  const n = odneChyslo(s);
  const u_vidpovidi = kroky(u.z.rozviazok).at(-1);
  const blyzko = n ? n[0] : u_vidpovidi && chyslom(u_vidpovidi) > 1 ? Math.floor(chyslom(u_vidpovidi)) : u.r.chyslo(4, 20);
  const p: Pomylky<string> = [[String(blyzko), 4], [String(blyzko + 1), 4], [String(blyzko - 1), 4], [String(blyzko + 2), 1]];
  return { pravylna: n ? String(n[0]) : 'ні', pomylky: [...p.filter(([x]) => Number(x) > 0), ['ні', 100]], zapys: (x) => x };
}

/** Одне число серед літер: «17x», «x = 5», «7718 см». */
function chysloVTeksti(s: string, u: Umovy): Vyd<Q> | null {
  const m = s.match(/^(\D*?)([−-]?\d+(?:,\d+)?)(\D*)$/);
  const v = m && odneChyslo(m[2]);
  if (!m || !v) return null;
  const vyd = chyslo(v, u);
  return { ...vyd, zapys: (x) => m[1] + des(x) + m[3] };
}

function rozpiznaty(z: TrenZavdannia, u: Umovy): Vyd<unknown> | null {
  const vidpovidi = (Array.isArray(z.vidpovid) ? z.vidpovid : [z.vidpovid]).map((v) => String(v).trim());
  const s = vidpovidi[0];
  const odyn = <T>(v: Vyd<T> | null) => v as Vyd<unknown> | null;
  if (/«ні»/.test(u.tekst)) return odyn(nomerAboNi(s, u));
  if (/через «або»/.test(u.tekst)) return odyn(odynAboDva(s));
  const v = odneChyslo(s);
  if (v) return odyn(chyslo(v, u));
  if (/\/\d+$/.test(s)) return odyn(drib(s, u));
  if (/^\d{1,2}:\d{2}$/.test(s) && !/віднос|віднош/i.test(u.tekst)) return odyn(hodyna(s));
  if (/^[\d\u00a0\u202f ]+:[\d\u00a0\u202f ]+$/.test(s)) return odyn(vidnoshennia(s, u));
  if (/ост/.test(s)) return odyn(zOstacheiu(s, u));
  if (/^\(?[−-]?\d+(?:,\d+)?; ?[−-]?\d+(?:,\d+)?\)?$/.test(s)) return odyn(para(s));
  if (/^\d+ і \d+$/.test(s)) return odyn(dvaChysla(s));
  if (/^\d+(?: · \d+)+$/.test(s)) return odyn(mnozhnyky(s));
  if (/^[−-]?\d+(?:[,;] ?[−-]?\d+)+$/.test(s)) return odyn(perelik(s, u));
  if (/^[MDCLXVI]+$/.test(s)) return odyn(rymskym(s));
  if (/^[−-]?\d+,\d*\(\d+\)$/.test(s)) return odyn(periodychnyi(s));
  return odyn(skladeneImenovane(s) ?? chysloVTeksti(s, u));
}

/** Чотири варіанти відповіді на завдання або null, якщо для такої відповіді їх не скласти. */
export function variantyVidpovidi(z: TrenZavdannia, klas: number, r: Vypadok): Varianty | null {
  const tekst = `${z.pytannia ?? ''} ${z.vyraz ?? ''}`;
  const vidpovidi = (Array.isArray(z.vidpovid) ? z.vidpovid : [z.vidpovid]).map(String);
  const vidiemna = /^[−-]/.test(vidpovidi[0]);
  const zMinusom = vidiemna || (klas >= 6 && !z.odynytsi && !/Скільки|степінь|номер|довжин|площ|периметр|відстан|модуль вектора|рівняння кола/i.test(tekst) && buvaieMinus(tekst));
  const vyd = rozpiznaty(z, { z, klas, r, tekst, zMinusom });
  if (!vyd) return null;

  // Випадковий порядок з урахуванням ваги: частіші помилки — раніше.
  const cherha = vyd.pomylky
    .filter(([, vaha]) => vaha > 0)
    .map(([v, vaha]) => ({ v, kluch: (r.chyslo(1, 1e6) / 1e6) ** (1 / vaha) }))
    .sort((a, b) => b.kluch - a.kluch);
  // Помилки, менші за правильну відповідь, і решта: більше трьох кожних не знадобиться.
  const { velychyna } = vyd;
  const menshi: unknown[] = [];
  const bilshi: unknown[] = [];
  const bachyly = [vyd.zapys(vyd.pravylna)];
  for (const { v } of cherha) {
    const kudy = velychyna && velychyna(v) < velychyna(vyd.pravylna) ? menshi : bilshi;
    const s = vyd.zapys(v);
    if (kudy.length === 3 || pravylno(s, vidpovidi) || z.perevirka?.(s) || bachyly.some((x) => x === s || pravylno(s, [x]))) continue;
    bachyly.push(s);
    kudy.push(v);
  }
  if (menshi.length + bilshi.length < 3) return null;

  // Скільки неправильних менші за правильну — випадково: інакше відповідь можна вгадати як «середню».
  const m = Math.min(Math.max(r.chyslo(0, 3), 3 - bilshi.length), menshi.length);
  const obrani = [...menshi.slice(0, m), ...bilshi.slice(0, 3 - m)];
  const od = z.odynytsi ? (z.odynytsi.startsWith('°') ? '' : '\u00a0') + z.odynytsi : '';
  const knopka = (v: unknown) => (vyd.knopka ?? vyd.zapys)(v) + od;
  return { varianty: r.peremishaty([vyd.pravylna, ...obrani]).map(knopka), pravylnyi: knopka(vyd.pravylna) };
}

// ——— Умова без підказок, як писати відповідь ———

const YAK_ZAPYSATY = [
  /(?:Відповідь|Дріб|Дробову відповідь) запиши [^.$]*?(?:дроб|числом|через)[^.]*\./u,
  /Запиши(?: відповідь)? (?:так: [^.\n]*|(?:дріб |дробом )?через (?:риску|двокрапку|крапку з комою)[^.]*|числом з буквою[^.]*|від меншого через[^.]*)(?:\.|$)/u,
  /Запиши(?: відповідь)? у вигляді \$\([a-z]; [a-z]\)\$[^.]*\./u,
  /Якщо (?:відповідь — дріб|вийде дріб), запиши його[^.]*\./u,
];

/**
 * «Яку частину зафарбовано? Запиши дріб через риску, наприклад 1/6.» → «Яку частину зафарбовано?»: коли відповідь
 * обирають із кнопок, вказівка, як її писати, лише заплутує.
 */
export function bezVkazivky(pytannia: string) {
  let t = pytannia;
  for (const v of YAK_ZAPYSATY) t = t.replace(new RegExp(`(^|\\s+)${v.source}`, 'gu'), '');
  t = t.replace(/,? наприклад,? (?:«[^»]+»|\([^)]+\)|[^\s.]+)(?=\.|$)/gu, '').trim();
  return /[\p{L}\d]/u.test(t) ? t : pytannia;
}
