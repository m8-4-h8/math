// Системи лінійних нерівностей з однією змінною (Істер, алгебра 9, § 7): розв'язок системи — перетин розв'язків
// кожної нерівності; «між», обидві «більше», розв'язків немає; цілі розв'язки; подвійні нерівності (зокрема з
// від'ємним коефіцієнтом); область допустимих значень виразу з коренями; дві функції; задачі.
import { ch, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import { chysloP, peretyn, obiednannia, tekstPromizku, tsiliVPromizku, type Mnozhyna, type Promizhok } from '../promizhky.ts';

type Znak = '<' | '>' | '\\le' | '\\ge';
const PROTYLEZHNYI: Record<Znak, Znak> = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };
const NESTROHYI: Record<Znak, Znak> = { '<': '\\le', '>': '\\ge', '\\le': '<', '\\ge': '>' };
const vykonano = (l: number, z: Znak, p: number) => (z === '<' ? l < p : z === '>' ? l > p : z === '\\le' ? l <= p : l >= p);
const bilshe = (z: Znak) => z === '>' || z === '\\ge';
const strohyi = (z: Znak) => z === '<' || z === '>';
const tq = (q: number) => chysloP(q, true);
const promizok = (z: Znak, q: number): Promizhok =>
  bilshe(z) ? { vid: q, do_: null, vidVkl: z === '\\ge', doVkl: false } : { vid: null, do_: q, vidVkl: false, doVkl: z === '\\le' };
const NEMA = "розв'язків немає";

/** Відповідь системи текстом: «(2; 5]», «x = 3» або «розв'язків немає». */
function vidpovidTekst(m: Mnozhyna) {
  if (m.vyd === 'promizok') return tekstPromizku(m.p);
  if (m.vyd === 'tochka') return `x = ${chysloP(m.v)}`;
  if (m.vyd === 'porozhnia') return NEMA;
  return `${tekstPromizku(m.p)} ∪ ${tekstPromizku(m.q)}`;
}
/** «Спільні розв'язки: $(2; 5]$.» або «Спільних розв'язків немає …». */
const spilni = (m: Mnozhyna) =>
  m.vyd === 'porozhnia' ? "Спільних розв'язків немає, тож система розв'язків не має." : `Спільні розв'язки: ${vidpovidTex(m)}.`;

function vidpovidTex(m: Mnozhyna) {
  if (m.vyd === 'promizok') return `$${tekstPromizku(m.p, true)}$`;
  if (m.vyd === 'tochka') return `$x = ${tq(m.v)}$`;
  return 'розв\'язків немає';
}

/** Правильна відповідь, головні хибні (беремо першими) й інші — разом 4 різні варіанти, перемішані. */
function chotyry(r: Vypadok, pravylna: string, holovni: string[], inshi: string[]) {
  const bez = (s: string[]) => [...new Set(s)].filter((k) => k !== pravylna);
  const h = bez(holovni);
  const i = r.peremishaty(bez(inshi).filter((k) => !h.includes(k)));
  const khybni = [...h, ...i].slice(0, 3);
  if (khybni.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...khybni]);
}

/** Той самий проміжок з іншими дужками — типова помилка. */
function inshiDuzhky(p: Promizhok) {
  const v: Promizhok[] = [];
  if (p.vid !== null) v.push({ ...p, vidVkl: !p.vidVkl });
  if (p.do_ !== null) v.push({ ...p, doVkl: !p.doVkl });
  if (p.vid !== null && p.do_ !== null) v.push({ ...p, vidVkl: !p.vidVkl, doVkl: !p.doVkl });
  return v.map((u) => tekstPromizku(u));
}

/** Лінійна нерівність A·x + b ∨ c, розв'язок якої x ∨₂ q. */
interface Nerivnist {
  A: number;
  b: number;
  z: Znak;
  c: number;
  z2: Znak;
  q: number;
  zapys: string;
}

/** Будує нерівність із заданою відповіддю x ∨₂ q; коефіцієнт A такий, що A·q — ціле. */
function nerivnist(r: Vypadok, z2: Znak, q: number, bezOdynytsi = false): Nerivnist {
  const b = r.shans(0.15) ? 0 : r.krim(-12, 12, [0]);
  // Без «x > 3, тож x > 3»: якщо b = 0, коефіцієнт не 1.
  const mozhlyvi = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter(
    (A) => Number.isInteger(Math.round(A * q * 1e6) / 1e6) && !(bezOdynytsi && Math.abs(A) === 1) && !(b === 0 && A === 1),
  );
  const A = r.vybir(mozhlyvi);
  const c = Math.round(A * q) + b;
  const z = A < 0 ? PROTYLEZHNYI[z2] : z2;
  // Іноді число першим: «5 − x ≤ 4».
  const liva = b !== 0 && r.shans(0.35) ? `${tz(b)} ${A < 0 ? '-' : '+'} ${tex([0, Math.abs(A)])}` : tex([b, A]);
  return { A, b, z, c, z2, q, zapys: `${liva} ${z} ${tz(c)}` };
}

/** Кроки розв'язування однієї нерівності: «$3x < 9$, тож $x < 3$». */
function kroky(n: Nerivnist) {
  const chastyny: string[] = [`$${n.zapys}$`];
  if (n.b !== 0 && n.A !== 1) chastyny.push(`$${tex([0, n.A])} ${n.z} ${tz(n.c - n.b)}$`);
  let prymitka = '';
  if (n.A === -1) prymitka = ` (множимо на $-1$, знак змінюється)`;
  else if (n.A < 0) prymitka = ` (ділимо на від'ємне $${n.A}$, знак змінюється)`;
  chastyny.push(`$x ${n.z2} ${tq(n.q)}$${prymitka}`);
  return chastyny.length === 2 ? `${chastyny[0]}, тож ${chastyny[1]}` : `${chastyny[0]}, далі ${chastyny[1]}, тож ${chastyny[2]}`;
}

const systema = (u: string, w: string) => `\\begin{cases} ${u} \\\\ ${w} \\end{cases}`;

type Vyd = 'mizh' | 'odnakovi' | 'porozhnia';

/** Межі системи потрібного виду: [знак, межа] для двох нерівностей (у випадковому порядку). */
function mezhi(r: Vypadok, vyd: Vyd, desiatkovi = false): [[Znak, number], [Znak, number]] {
  const chyslo = () => (desiatkovi && r.shans(0.4) ? r.chyslo(-19, 19) / 2 : r.chyslo(-9, 9));
  for (;;) {
    const p = chyslo();
    const q = chyslo();
    if (p === q) continue;
    const [lo, hi] = p < q ? [p, q] : [q, p];
    if (vyd === 'mizh' && hi - lo > 9) continue;
    const zB: Znak = r.vybir(['>', '\\ge']);
    const zM: Znak = r.vybir(['<', '\\le']);
    let para: [[Znak, number], [Znak, number]];
    if (vyd === 'mizh') para = [[zB, lo], [zM, hi]];
    else if (vyd === 'porozhnia') para = [[zB, hi], [zM, lo]];
    else {
      const z = r.shans() ? zB : zM;
      para = [[z, lo], [r.shans(0.7) ? z : NESTROHYI[z], hi]];
    }
    return r.shans() ? para : [para[1], para[0]];
  }
}

// ——— Рівень 1 ———

function hotovi(r: Vypadok): TrenZavdannia {
  const vyd: Vyd = r.vybir(['mizh', 'mizh', 'odnakovi', 'porozhnia']);
  const [[z1, p], [z2, q]] = mezhi(r, vyd);
  const P1 = promizok(z1, p);
  const P2 = promizok(z2, q);
  const m = peretyn(P1, P2);
  const pravylna = vidpovidTekst(m);
  const ob = obiednannia(P1, P2);
  const [lo, hi] = p < q ? [p, q] : [q, p];
  const holovni = [tekstPromizku(P1), tekstPromizku(P2)];
  const inshi = [
    ...(ob.vyd === 'promizok' ? [tekstPromizku(ob.p)] : []),
    tekstPromizku({ vid: lo, do_: hi, vidVkl: false, doVkl: false }),
    tekstPromizku({ vid: lo, do_: hi, vidVkl: true, doVkl: true }),
    ...(m.vyd === 'promizok' ? inshiDuzhky(m.p) : []),
    NEMA,
  ];
  const poiasnennia =
    vyd === 'mizh'
      ? 'Числа, що лежать між межами, задовольняють обидві нерівності.'
      : vyd === 'odnakovi'
        ? `Обидві нерівності «${bilshe(z1) ? 'більше' : 'менше'}», тож обом відповідають числа ${bilshe(z1) ? 'правіше від більшої' : 'лівіше від меншої'} межі.`
        : 'Одна нерівність вимагає чисел лівіше, а друга — правіше, і ці множини не перетинаються.';
  return {
    pytannia: `Розв'яжи систему нерівностей $${systema(`x ${z1} ${tq(p)}`, `x ${z2} ${tq(q)}`)}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, holovni, inshi),
    pidkazka: 'Познач обидві множини розв\'язків на одній прямій. Які числа зафарбовані двічі?',
    rozviazok: `${poiasnennia} Відповідь: ${vidpovidTex(m)}.`,
  };
}

function chyRozviazok(r: Vypadok): TrenZavdannia {
  const [[z1, p], [z2, q]] = mezhi(r, 'mizh');
  const n1 = nerivnist(r, z1, p, true);
  const n2 = nerivnist(r, z2, q, true);
  // Число: розв'язок, межа або таке, що задовольняє лише одну нерівність.
  const [lo, hi] = p < q ? [p, q] : [q, p];
  const kandydaty = [Math.ceil(lo), Math.floor(hi), lo - r.chyslo(1, 3), hi + r.chyslo(1, 3), Math.round((lo + hi) / 2)].filter((v) => Number.isInteger(v));
  const v = r.vybir(kandydaty);
  const perevirka = (n: Nerivnist) => {
    const L = n.A * v + n.b;
    const tak = vykonano(L, n.z, n.c);
    const pidstanovka = `${n.A === -1 ? '-' : `${n.A} \\cdot `}${vd(v)}${n.b ? ` ${n.b < 0 ? '-' : '+'} ${Math.abs(n.b)}` : ''}`;
    return { tak, tekst: `$${pidstanovka} = ${tz(L)}$, а $${tz(L)} ${n.z} ${tz(n.c)}$ — ${tak ? 'правильно' : 'неправильно'}` };
  };
  const a1 = perevirka(n1);
  const a2 = perevirka(n2);
  const tak = a1.tak && a2.tak;
  return {
    pytannia: `Чи є число $${tz(v)}$ розв'язком системи $${systema(n1.zapys, n2.zapys)}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав число в кожну нерівність. Розв\'язок системи має задовольняти обидві.',
    rozviazok: `Перша: ${a1.tekst}. Друга: ${a2.tekst}. ${tak ? 'Обидві правильні, тож так.' : 'Хоч одна неправильна — отже, ні.'}`,
  };
}

/** Система з двох лінійних нерівностей; відповідь проміжком. */
function rozviazatySystemu(r: Vypadok, vyd: Vyd): TrenZavdannia {
  const [[z1, p], [z2, q]] = mezhi(r, vyd, true);
  const n1 = nerivnist(r, z1, p);
  const n2 = nerivnist(r, z2, q);
  const P1 = promizok(z1, p);
  const P2 = promizok(z2, q);
  const m = peretyn(P1, P2);
  const pravylna = vidpovidTekst(m);
  // Головна помилка — не змінити знак при діленні на від'ємне.
  const zabuly = [n1, n2]
    .filter((n) => n.A < 0)
    .map((n) => vidpovidTekst(peretyn(promizok(PROTYLEZHNYI[n.z2], n.q), promizok(n === n1 ? z2 : z1, n === n1 ? q : p))));
  const ob = obiednannia(P1, P2);
  const inshi = [
    tekstPromizku(P1),
    tekstPromizku(P2),
    ...(ob.vyd === 'promizok' ? [tekstPromizku(ob.p)] : []),
    ...(m.vyd === 'promizok' ? inshiDuzhky(m.p) : []),
    NEMA,
    tekstPromizku({ vid: Math.min(p, q), do_: Math.max(p, q), vidVkl: true, doVkl: false }),
  ];
  return {
    pytannia: `Розв'яжи систему нерівностей $${systema(n1.zapys, n2.zapys)}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, zabuly.slice(0, 1), inshi),
    pidkazka: 'Розв\'яжи кожну нерівність окремо, а потім знайди спільні розв\'язки на прямій.',
    rozviazok: `Перша: ${kroky(n1)}. Друга: ${kroky(n2)}. ${spilni(m)}`,
  };
}

// ——— Рівень 2 ———

function tsiliRozviazky(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [[z1, p], [z2, q]] = mezhi(r, 'mizh', true);
    const m = peretyn(promizok(z1, p), promizok(z2, q));
    if (m.vyd !== 'promizok') continue;
    const tsili = tsiliVPromizku(m.p);
    if (tsili.length < 1 || tsili.length > 8) continue;
    const n1 = nerivnist(r, z1, p);
    const n2 = nerivnist(r, z2, q);
    const pytannia = r.vybir(tsili.length > 1 ? (['kilkist', 'suma', 'naimenshyi', 'naibilshyi'] as const) : (['kilkist', 'suma'] as const));
    const suma = tsili.reduce((s, v) => s + v, 0);
    const vidpovid = { kilkist: tsili.length, suma, naimenshyi: tsili[0], naibilshyi: tsili[tsili.length - 1] }[pytannia];
    const shcho = {
      kilkist: 'Скільки цілих розв\'язків має система',
      suma: 'Знайди суму всіх цілих розв\'язків системи',
      naimenshyi: 'Знайди найменший цілий розв\'язок системи',
      naibilshyi: 'Знайди найбільший цілий розв\'язок системи',
    }[pytannia];
    const spysok = tsili.map((v) => `$${tz(v)}$`).join(', ');
    const pidsumok = {
      kilkist: tsili.length > 1 ? `їх $${tsili.length}$` : 'він один',
      suma: tsili.length > 1 ? `сума $${tsili.map(vd).join(' + ')} = ${tz(suma)}$` : `сума дорівнює $${tz(suma)}$`,
      naimenshyi: `найменший $${tz(tsili[0])}$`,
      naibilshyi: `найбільший $${tz(tsili[tsili.length - 1])}$`,
    }[pytannia];
    return {
      pytannia: `${shcho} $${systema(n1.zapys, n2.zapys)}$${pytannia === 'kilkist' ? '?' : '.'}`,
      vidpovid: ch(vidpovid),
      pidkazka: 'Розв\'яжи кожну нерівність, знайди спільний проміжок і випиши цілі числа з нього. Чи входять межі?',
      rozviazok: `Перша: ${kroky(n1)}. Друга: ${kroky(n2)}. Спільні розв'язки: ${vidpovidTex(m)}. Цілі числа: ${spysok} — ${pidsumok}.`,
    };
  }
}

/** Подвійна нерівність m ∨ A·x + b ∨ n з відповіддю lo ∨ x ∨ hi. */
function podviinaDani(r: Vypadok) {
  for (;;) {
    const A = r.krim(-6, 6, [0]);
    const polovyny = Math.abs(A) % 2 === 0 && r.shans(0.3);
    const lo = polovyny ? r.chyslo(-15, 13) / 2 : r.chyslo(-8, 6);
    const hi = lo + (polovyny ? r.chyslo(2, 12) / 2 : r.chyslo(1, 7));
    if (!Number.isInteger(A * lo) || !Number.isInteger(A * hi)) continue;
    const loVkl = r.shans();
    const hiVkl = r.shans();
    const b = r.shans(0.15) ? 0 : r.krim(-9, 9, [0]);
    // Ліва частина — менше число.
    const [m, n] = A > 0 ? [A * lo + b, A * hi + b] : [A * hi + b, A * lo + b];
    const [mVkl, nVkl] = A > 0 ? [loVkl, hiVkl] : [hiVkl, loVkl];
    const zl = mVkl ? '\\le' : '<';
    const zp = nVkl ? '\\le' : '<';
    const P: Promizhok = { vid: lo, do_: hi, vidVkl: loVkl, doVkl: hiVkl };
    const seredyna = tex([b, A]);
    const krok1 = b !== 0 ? `${b > 0 ? 'Віднімаємо' : 'Додаємо'} $${Math.abs(b)}$ ${b > 0 ? 'від усіх' : 'до всіх'} трьох частин: $${tz(m - b)} ${zl} ${tex([0, A])} ${zp} ${tz(n - b)}$. ` : '';
    let krok2: string;
    if (A === 1) krok2 = '';
    else if (A > 0) krok2 = `Ділимо всі частини на $${A}$: $${nerivnist2(P)}$.`;
    else
      krok2 = `${A === -1 ? 'Множимо всі частини на $-1$' : `Ділимо всі частини на від'ємне $${A}$`} і змінюємо обидва знаки: $${tq(hi)} ${hiVkl ? '\\ge' : '>'} x ${loVkl ? '\\ge' : '>'} ${tq(lo)}$, тобто $${nerivnist2(P)}$.`;
    // Типові помилки: не змінили, які кінці входять; не відняли b від країв.
    const neZminyly = A < 0 && loVkl !== hiVkl ? tekstPromizku({ ...P, vidVkl: hiVkl, doVkl: loVkl }) : null;
    if (A === 1 && b === 0) continue;
    const kraiBezB = Number.isInteger((m * 10) / A) && Number.isInteger((n * 10) / A) && b !== 0;
    const neVidnialy = kraiBezB ? tekstPromizku({ vid: Math.min(m / A, n / A), do_: Math.max(m / A, n / A), vidVkl: loVkl, doVkl: hiVkl }) : null;
    return { A, b, lo, hi, P, zapys: `${tz(m)} ${zl} ${seredyna} ${zp} ${tz(n)}`, kroky: `${krok1}${krok2}`, neZminyly, neVidnialy };
  }
}
const nerivnist2 = (P: Promizhok) => `${tq(P.vid!)} ${P.vidVkl ? '\\le' : '<'} x ${P.doVkl ? '\\le' : '<'} ${tq(P.do_!)}`;

function podviina(r: Vypadok): TrenZavdannia {
  const d = podviinaDani(r);
  const pravylna = tekstPromizku(d.P);
  const holovni = [d.neZminyly, d.neVidnialy].filter((s): s is string => !!s);
  const inshi = [...inshiDuzhky(d.P), tekstPromizku({ vid: -d.hi, do_: -d.lo, vidVkl: d.P.vidVkl, doVkl: d.P.doVkl })];
  return {
    pytannia: `Розв'яжи подвійну нерівність $${d.zapys}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, holovni, inshi),
    pidkazka: 'Виконуй кожну дію з усіма трьома частинами. Ділиш на від\'ємне число — змінюй обидва знаки.',
    rozviazok: `${d.kroky} Відповідь: $${tekstPromizku(d.P, true)}$.`.replace(/ {2,}/g, ' '),
  };
}

function podviinaTsili(r: Vypadok): TrenZavdannia {
  for (;;) {
    const d = podviinaDani(r);
    const tsili = tsiliVPromizku(d.P);
    if (!tsili.length || tsili.length > 9) continue;
    return {
      pytannia: `Скільки цілих розв'язків має подвійна нерівність $${d.zapys}$?`,
      vidpovid: tsili.length,
      pidkazka: 'Розв\'яжи подвійну нерівність, виконуючи дії з усіма трьома частинами. Потім перевір, чи входять кінці.',
      rozviazok: `${d.kroky} Цілі розв'язки: ${tsili.map((v) => `$${tz(v)}$`).join(', ')}${tsili.length > 1 ? ` — їх $${tsili.length}$` : ' — він один'}.`.replace(/ {2,}/g, ' '),
    };
  }
}

// ——— Рівень 3 ———

/** Скільки цілих x, за яких має зміст вираз із двома коренями (знаменник — строга нерівність). */
function oblast(r: Vypadok): TrenZavdannia {
  for (;;) {
    const lo = r.chyslo(-8, 6);
    const hi = lo + (r.shans(0.1) ? 0 : r.chyslo(1, 8));
    const k1 = r.chyslo(1, 4);
    const k2 = r.chyslo(1, 4);
    // k1·x − k1·lo ≥ 0 і k2·hi − k2·x ≥ 0.
    const pid1 = tex([-k1 * lo, k1]);
    const pid2 = k2 * hi === 0 ? tex([0, -k2]) : `${tz(k2 * hi)} - ${tex([0, k2])}`;
    const drib = r.vybir([0, 1, 2]);
    const P: Promizhok = { vid: lo, do_: hi, vidVkl: drib !== 1, doVkl: drib !== 2 };
    if (lo === hi && drib !== 0) continue;
    const tsili = tsiliVPromizku(P);
    if (!tsili.length) continue;
    const korin1 = drib === 1 ? `\\frac{1}{\\sqrt{${pid1}}}` : `\\sqrt{${pid1}}`;
    const korin2 = drib === 2 ? `\\frac{1}{\\sqrt{${pid2}}}` : `\\sqrt{${pid2}}`;
    const z1 = drib === 1 ? '>' : '\\ge';
    const z2 = drib === 2 ? '>' : '\\ge';
    const krok = (pid: string, z: Znak, mezha: number, vliv: boolean) =>
      `$${pid} ${z} 0$, тож $x ${vliv ? z : PROTYLEZHNYI[z]} ${tz(mezha)}$`;
    const vyraz = r.shans() ? `${korin1} + ${korin2}` : `${korin2} + ${korin1}`;
    const tochka = P.vid === P.do_;
    return {
      pytannia: `Скільки існує цілих значень $x$, за яких має зміст вираз $${vyraz}$?`,
      vidpovid: tsili.length,
      pidkazka: 'Під коренем має бути невід\'ємне число, а в знаменнику — не нуль. Склади систему нерівностей.',
      rozviazok: `Маємо систему: ${krok(pid1, z1, lo, true)}; ${krok(pid2, z2, hi, false)}. ${
        tochka ? `Обом умовам відповідає лише $x = ${tz(lo)}$.` : `Спільні розв'язки: $${tekstPromizku(P, true)}$.`
      } Цілі значення: ${tsili.map((v) => `$${tz(v)}$`).join(', ')}${tsili.length > 1 ? ` — їх $${tsili.length}$` : ' — одне'}.`,
    };
  }
}

function dviFunktsii(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [q1, q2] = r.rizni(2, -8, 8).sort((a, b) => a - b);
    const k1 = r.krim(-5, 5, [0]);
    const k2 = r.krim(-5, 5, [0]);
    const nevidiemni = r.shans();
    const z: Znak = nevidiemni ? '\\ge' : '>';
    // y = k(x − q): нуль у точці q; знак k визначає напрям.
    const f1 = tex([-k1 * q1, k1]);
    const f2 = tex([-k2 * q2, k2]);
    const P1 = promizok(k1 > 0 ? z : PROTYLEZHNYI[z], q1);
    const P2 = promizok(k2 > 0 ? z : PROTYLEZHNYI[z], q2);
    const m = peretyn(P1, P2);
    const pravylna = vidpovidTekst(m);
    if (pravylna === NEMA && r.shans(0.6)) continue;
    if ((q1 === 0 && Math.abs(k1) === 1) || (q2 === 0 && Math.abs(k2) === 1)) continue;
    const n1: Nerivnist = { A: k1, b: -k1 * q1, z, c: 0, z2: k1 > 0 ? z : PROTYLEZHNYI[z], q: q1, zapys: `${f1} ${z} 0` };
    const n2: Nerivnist = { A: k2, b: -k2 * q2, z, c: 0, z2: k2 > 0 ? z : PROTYLEZHNYI[z], q: q2, zapys: `${f2} ${z} 0` };
    const ob = obiednannia(P1, P2);
    const zabuly = [n1, n2].filter((n) => n.A < 0).map((n) => vidpovidTekst(peretyn(promizok(n.z, n.q), n === n1 ? P2 : P1)));
    const inshi = [
      tekstPromizku(P1),
      tekstPromizku(P2),
      ...(ob.vyd === 'promizok' ? [tekstPromizku(ob.p)] : []),
      ...(m.vyd === 'promizok' ? inshiDuzhky(m.p) : []),
      NEMA,
      tekstPromizku({ vid: q1, do_: q2, vidVkl: nevidiemni, doVkl: nevidiemni }),
      tekstPromizku({ vid: q1, do_: q2, vidVkl: !nevidiemni, doVkl: !nevidiemni }),
    ];
    return {
      pytannia: `За яких значень $x$ кожна з функцій $y = ${f1}$ і $y = ${f2}$ набуває ${nevidiemni ? 'невід\'ємних' : 'додатних'} значень?`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, zabuly.slice(0, 1), inshi),
      pidkazka: `Обидві умови мають виконуватися одночасно: склади систему з нерівностей y ${nevidiemni ? '≥' : '>'} 0.`,
      rozviazok: `Система: перша ${kroky(n1)}; друга ${kroky(n2)}. ${spilni(m)}`,
    };
  }
}

function zDuzhkamy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [[z1, p], [z2, q]] = mezhi(r, 'mizh');
    const m = peretyn(promizok(z1, p), promizok(z2, q));
    if (m.vyd !== 'promizok') continue;
    const tsili = tsiliVPromizku(m.p);
    if (!tsili.length || tsili.length > 8) continue;
    // Перша — з дужками: k(x + t) ∨ A2·x + d, де k − A2 = A.
    const A = r.krim(-4, 4, [0, 1, -1]);
    const A2 = r.krim(-4, 4, [0]);
    const k = A + A2;
    if (Math.abs(k) < 2) continue;
    const t = r.krim(-6, 6, [0]);
    const b1 = k * t;
    const z = A < 0 ? PROTYLEZHNYI[z1] : z1;
    const d = A * p + b1;
    const n1zapys = `${k < 0 ? '-' : ''}${Math.abs(k)}(x ${t < 0 ? '-' : '+'} ${Math.abs(t)}) ${z} ${tex([d, A2])}`;
    const n1kroky = `$${n1zapys}$, розкриваємо дужки: $${tex([b1, k])} ${z} ${tex([d, A2])}$, переносимо: $${tex([0, A])} ${z} ${tz(d - b1)}$, тож $x ${z1} ${tz(p)}$${
      A < 0 ? ` (ділимо на від'ємне $${A}$, знак змінюється)` : ''
    }`;
    const n2 = nerivnist(r, z2, q);
    const naibilshyi = r.shans();
    const v = naibilshyi ? tsili[tsili.length - 1] : tsili[0];
    return {
      pytannia: `Знайди ${naibilshyi ? 'найбільший' : 'найменший'} цілий розв'язок системи $${systema(n1zapys, n2.zapys)}$.`,
      vidpovid: ch(v),
      pidkazka: 'У першій нерівності розкрий дужки. Розв\'яжи обидві нерівності й знайди спільний проміжок.',
      rozviazok: `Перша: ${n1kroky}. Друга: ${kroky(n2)}. Спільні розв'язки: ${vidpovidTex(m)}, тож ${naibilshyi ? 'найбільший' : 'найменший'} цілий розв'язок $${tz(v)}$.`,
    };
  }
}

function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['shvydkist', 'perymetr', 'zoshyty']);
  if (vyd === 'shvydkist') {
    const lo = r.chyslo(10, 18);
    const hi = lo + r.chyslo(2, 5);
    const [t1, t2] = r.rizni(2, 2, 4).sort((a, b) => a - b);
    const S1 = t1 * lo;
    const S2 = t2 * hi;
    const n = hi - lo - 1;
    const naibilsha = r.shans(0.4);
    return {
      pytannia: `Велосипедистка за $${t1}$ год проїжджає більше ніж $${S1}$ км, а за $${t2}$ год — менше ніж $${S2}$ км. ${
        naibilsha ? 'Якою найбільшою може бути її швидкість, якщо це ціле число кілометрів за годину?' : 'Скільки цілих значень (у км/год) може мати її швидкість?'
      }`,
      vidpovid: naibilsha ? hi - 1 : n,
      odynytsi: naibilsha ? 'км/год' : undefined,
      pidkazka: 'Познач швидкість v і склади систему: за перший час — більше, за другий — менше.',
      rozviazok: `$${t1}v > ${S1}$, тож $v > ${lo}$; $${t2}v < ${S2}$, тож $v < ${hi}$. Отже, $${lo} < v < ${hi}$: ${
        naibilsha ? `найбільше ціле $v = ${hi - 1}$ км/год` : `цілі значення від $${lo + 1}$ до $${hi - 1}$ — їх $${n}$`
      }.`,
    };
  }
  if (vyd === 'perymetr') {
    const a = r.chyslo(3, 12);
    const bLo = r.chyslo(2, 9);
    const bHi = bLo + r.chyslo(2, 6);
    const P1 = 2 * (a + bLo);
    const P2 = 2 * (a + bHi);
    const n = bHi - bLo;
    return {
      pytannia: `Одна сторона прямокутника $${a}$ см, а периметр більший за $${P1}$ см, але не більший за $${P2}$ см. Скільки цілих значень (у сантиметрах) може мати друга сторона?`,
      vidpovid: n,
      pidkazka: `Склади подвійну нерівність для периметра 2(${a} + b) і розв'яжи її.`,
      rozviazok: `$${P1} < 2(${a} + b) \\le ${P2}$. Ділимо всі частини на $2$: $${a + bLo} < ${a} + b \\le ${a + bHi}$. Віднімаємо $${a}$: $${bLo} < b \\le ${bHi}$. Цілі значення від $${bLo + 1}$ до $${bHi}$ — їх $${n}$.`,
    };
  }
  for (;;) {
    const tsina = r.vybir([8, 12, 15, 18, 24, 25]);
    const hroshi = r.chyslo(6, 30) * 5;
    const naibilshe = Math.floor(hroshi / tsina);
    const minimum = r.chyslo(2, 5);
    if (naibilshe <= minimum || naibilshe - minimum > 8 || hroshi % tsina === 0) continue;
    const n = naibilshe - minimum;
    return {
      pytannia: `Оля має $${hroshi}$ грн. Зошит коштує $${tsina}$ грн, а наліпку дають тим, хто купить більше ніж $${minimum}$ ${
        minimum < 5 ? 'зошити' : 'зошитів'
      }. Скільки є варіантів кількості зошитів, щоб грошей вистачило і Оля отримала наліпку?`,
      vidpovid: n,
      pidkazka: `Познач кількість зошитів x. Грошей має вистачити: ${tsina}x ≤ ${hroshi}. А для наліпки?`,
      rozviazok: `Система: $${tsina}x \\le ${hroshi}$ і $x > ${minimum}$. Перша дає $x \\le \\frac{${hroshi}}{${tsina}}$, а $${tsina} \\cdot ${naibilshe} = ${tsina * naibilshe}$, $${tsina} \\cdot ${naibilshe + 1} = ${tsina * (naibilshe + 1)}$ — уже забагато. Отже, $${minimum} < x \\le ${naibilshe}$: від $${minimum + 1}$ до $${naibilshe}$ зошитів — $${n}$ ${
        n === 1 ? 'варіант' : n < 5 ? 'варіанти' : 'варіантів'
      }.`,
    };
  }
}

export default {
  rivni: ['розв\'язок системи', 'цілі розв\'язки, подвійні нерівності', 'дужки, корені, функції, задачі'],
  zavdannia(r, riven) {
    const vydy =
      riven === 1
        ? [hotovi, chyRozviazok, (v: Vypadok) => rozviazatySystemu(v, 'mizh')]
        : riven === 2
          ? [tsiliRozviazky, podviina, podviinaTsili, (v: Vypadok) => rozviazatySystemu(v, r.vybir(['odnakovi', 'porozhnia'] as const))]
          : [zDuzhkamy, oblast, dviFunktsii, zadacha];
    return r.vybir(vydy)(r);
  },
} satisfies Henerator;
