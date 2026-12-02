// Лінійні нерівності з однією змінною (Істер, алгебра 9, § 6): ax ∨ b, перенесення доданків, дужки й дроби,
// ділення на від'ємне число (знак змінюється), рівносильні нерівності, випадки 0x ∨ b, натуральні й цілі розв'язки,
// «за яких x функція додатна», задачі (прямокутник, відношення чисел, відра води).
import { ch, nsk, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tex, tz, vd } from '../alhebra.ts';
import { chysloP, tekstPromizku, type Promizhok } from '../promizhky.ts';

type Znak = '<' | '>' | '\\le' | '\\ge';
const ZNAKY: Znak[] = ['<', '>', '\\le', '\\ge'];
const PROTYLEZHNYI: Record<Znak, Znak> = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };
const NESTROHYI: Record<Znak, Znak> = { '<': '\\le', '>': '\\ge', '\\le': '<', '\\ge': '>' };
const TEKST: Record<Znak, string> = { '<': '<', '>': '>', '\\le': '≤', '\\ge': '≥' };
const vykonano = (l: number, z: Znak, p: number) => (z === '<' ? l < p : z === '>' ? l > p : z === '\\le' ? l <= p : l >= p);
const tq = (q: number) => chysloP(q, true);
const promizok = (z: Znak, q: number): Promizhok =>
  z === '>' || z === '\\ge' ? { vid: q, do_: null, vidVkl: z === '\\ge', doVkl: false } : { vid: null, do_: q, vidVkl: false, doVkl: z === '\\le' };
const vidpovidTekst = (z: Znak, q: number) => `x ${TEKST[z]} ${chysloP(q)}`;

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

/** Варіанти відповіді «x > 2,5» або проміжком: правильна і типові помилки (не змінили знак, загубили мінус). */
function varianty(r: Vypadok, z: Znak, q: number, promizkom: boolean) {
  const zapys = (zz: Znak, qq: number) => (promizkom ? tekstPromizku(promizok(zz, qq)) : vidpovidTekst(zz, qq));
  // Перша помилка — найтиповіша (не змінили знак), її беремо завжди.
  const khybni = [zapys(PROTYLEZHNYI[z], q), ...(q !== 0 ? [zapys(z, -q), zapys(PROTYLEZHNYI[z], -q)] : []), zapys(NESTROHYI[z], q), zapys(PROTYLEZHNYI[NESTROHYI[z]], q)];
  const pravylna = zapys(z, q);
  const inshi = [...new Set(khybni)].filter((k) => k !== pravylna);
  return { pravylna, varianty: r.peremishaty([pravylna, inshi[0], ...r.peremishaty(inshi.slice(1)).slice(0, 2)]) };
}

/** Межа q така, що A·q — ціле; з десятковими — лише для A = ±2, ±5. */
function mezha(r: Vypadok, A: number, desiatkovi: boolean) {
  if (desiatkovi && [2, 5].includes(Math.abs(A))) {
    for (;;) {
      const n = r.chyslo(-24, 24);
      if (n % A !== 0) return n / A;
    }
  }
  return r.chyslo(-9, 9);
}

/** Останній крок: A·x ∨ B → x ∨ q. */
function dilennia(A: number, B: number, z: Znak) {
  const q = B / A;
  const z2 = A < 0 ? PROTYLEZHNYI[z] : z;
  let tekst: string;
  if (A === 1) tekst = '';
  else if (A === -1) tekst = `Множимо на $-1$ і змінюємо знак: $x ${z2} ${tq(q)}$.`;
  else
    tekst = `Ділимо на ${A > 0 ? `додатне число $${A}$, знак той самий` : `від'ємне число $${A}$ і змінюємо знак`}: $x ${z2} ${tq(q)}$, бо $${vd(B)} : ${vd(A)} = ${tq(q)}$.`;
  return { q, z2, tekst };
}

/** Крок перенесення: (A1 − A2)x ∨ d − b1. */
function perenesennia(A1: number, b1: number, A2: number, d: number, z: Znak) {
  const A = A1 - A2;
  const B = d - b1;
  const obch = [A2 !== 0 ? `$${vd(A1)} - ${vd(A2)} = ${tz(A)}$` : '', b1 !== 0 ? `$${vd(d)} - ${vd(b1)} = ${tz(B)}$` : ''].filter(Boolean).join(' і ');
  return `Доданки з $x$ — ліворуч, числа — праворуч, змінюючи їхні знаки: $${tex([0, A])} ${z} ${tz(B)}$${obch ? ` (${obch})` : ''}.`;
}

// ——— Рівень 1 ———

function odynKrok(r: Vypadok): TrenZavdannia {
  const A = r.krim(-9, 9, [0, 1]);
  const q = mezha(r, A, r.shans(0.3));
  const B = Math.round(A * q);
  const z = r.vybir(ZNAKY);
  const d = dilennia(A, B, z);
  const v = varianty(r, d.z2, d.q, false);
  return {
    pytannia: `Розв'яжи нерівність $${tex([0, A])} ${z} ${tz(B)}$.`,
    vidpovid: v.pravylna,
    varianty: v.varianty,
    pidkazka: `На яке число ділимо? Воно додатне чи від'ємне?`,
    rozviazok: `${d.tekst} Відповідь: $x ${d.z2} ${tq(d.q)}$.`,
  };
}

function dvaKroky(r: Vypadok, promizkom = false): TrenZavdannia {
  for (;;) {
    const A = r.krim(-6, 6, [0, 1]);
    const q = mezha(r, A, r.shans(0.3));
    const B = Math.round(A * q);
    const b1 = r.krim(-12, 12, [0]);
    const d = B + b1;
    const z = r.vybir(ZNAKY);
    // Іноді число першим: «3 − 5x ≤ 2».
    const liva = r.shans(0.4) ? `${tz(b1)} ${A < 0 ? '-' : '+'} ${tex([0, Math.abs(A)])}` : tex([b1, A]);
    const dd = dilennia(A, B, z);
    const v = varianty(r, dd.z2, dd.q, promizkom);
    return {
      pytannia: `Розв'яжи нерівність $${liva} ${z} ${tz(d)}$.`,
      vidpovid: v.pravylna,
      varianty: v.varianty,
      pidkazka: 'Перенеси число в праву частину, змінивши його знак. Потім поділи на коефіцієнт при x.',
      rozviazok: `${perenesennia(A, b1, 0, d, z)} ${dd.tekst}${promizkom ? ` Відповідь: $${tekstPromizku(promizok(dd.z2, dd.q), true)}$.` : ''}`,
    };
  }
}

function rivnosylni(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    // Ділення: «−3x > 6» і «x < −2».
    const A = r.krim(-9, 9, [0, 1, -1]);
    const q = r.chyslo(-9, 9);
    const z = r.vybir(ZNAKY);
    const z2 = A < 0 ? PROTYLEZHNYI[z] : z;
    const tak = r.shans();
    const zB = tak ? z2 : PROTYLEZHNYI[z2];
    return {
      pytannia: `Чи рівносильні нерівності $${tex([0, A])} ${z} ${tz(A * q)}$ і $x ${zB} ${tz(q)}$?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Розв\'яжи першу нерівність: на яке число ділиш і чи змінюється знак?',
      rozviazok: `Ділимо першу нерівність на ${A > 0 ? `додатне $${A}$, знак той самий` : `від'ємне $${A}$, знак змінюється`}: $x ${z2} ${tz(q)}$. ${
        tak ? 'Це і є друга нерівність, тож так.' : 'У другій нерівності знак інший, тож ні.'
      }`,
    };
  }
  // Перенесення: «2x − 7 > 4» і «2x > 4 + 7».
  const a = r.chyslo(2, 9);
  const m = r.krim(-9, 9, [0]);
  const c = r.chyslo(-9, 15);
  const z = r.vybir(ZNAKY);
  const tak = r.shans();
  const prava = tak ? `${tz(c)} ${m > 0 ? '-' : '+'} ${Math.abs(m)}` : `${tz(c)} ${m > 0 ? '+' : '-'} ${Math.abs(m)}`;
  return {
    pytannia: `Чи рівносильні нерівності $${a}x ${m > 0 ? '+' : '-'} ${Math.abs(m)} ${z} ${tz(c)}$ і $${a}x ${z} ${prava}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Перенесений доданок змінює свій знак. А знак нерівності?',
    rozviazok: `Переносимо $${m > 0 ? '+' : '-'}${Math.abs(m)}$ у праву частину зі знаком «${m > 0 ? '−' : '+'}»: $${a}x ${z} ${tz(c)} ${m > 0 ? '-' : '+'} ${Math.abs(m)}$. ${
      tak ? 'Це і є друга нерівність, тож так.' : 'У другій нерівності в доданка неправильний знак, тож ні.'
    }`,
  };
}

// ——— Рівень 2 ———

/** Нерівність з x в обох частинах (іноді з дужками): A1·x + b1 ∨ A2·x + d. */
function zObokhBokiv(r: Vypadok) {
  for (;;) {
    const A = r.krim(-6, 6, [0]);
    const q = mezha(r, A, r.shans(0.3));
    const B = Math.round(A * q);
    const A2 = r.krim(-6, 6, [0]);
    const A1 = A + A2;
    if (A1 === 0) continue;
    const z = r.vybir(ZNAKY);
    let liva: string;
    let b1: number;
    let duzhky = '';
    if (r.shans(0.4) && A1 !== 1 && A1 !== -1) {
      const m = r.krim(-6, 6, [0]);
      b1 = A1 * m;
      liva = `${A1 < 0 ? '-' : ''}${Math.abs(A1)}(x ${m < 0 ? '-' : '+'} ${Math.abs(m)})`;
      duzhky = `Розкриваємо дужки: $${tex([b1, A1])} ${z} ${tex([B + b1, A2])}$. `;
    } else {
      b1 = r.krim(-12, 12, [0]);
      liva = tex([b1, A1]);
    }
    const d = B + b1;
    const dd = dilennia(A, B, z);
    return {
      umova: `$${liva} ${z} ${tex([d, A2])}$`,
      z: dd.z2,
      q: dd.q,
      kroky: `${duzhky}${perenesennia(A1, b1, A2, d, z)} ${dd.tekst}`,
    };
  }
}

function obydviChastyny(r: Vypadok): TrenZavdannia {
  const n = zObokhBokiv(r);
  const v = varianty(r, n.z, n.q, true);
  return {
    pytannia: `Розв'яжи нерівність ${n.umova}. Запиши відповідь проміжком.`,
    vidpovid: v.pravylna,
    varianty: v.varianty,
    pidkazka: 'Доданки з x перенеси ліворуч, числа — праворуч, змінюючи їхні знаки. Потім поділи на коефіцієнт.',
    rozviazok: `${n.kroky} Відповідь: $${tekstPromizku(promizok(n.z, n.q), true)}$.`,
  };
}

function tsilyiRozviazok(r: Vypadok): TrenZavdannia {
  const n = zObokhBokiv(r);
  const naimenshyi = n.z === '>' || n.z === '\\ge';
  const tsila = Number.isInteger(n.q);
  const v = tsila ? (n.z === '\\ge' || n.z === '\\le' ? n.q : naimenshyi ? n.q + 1 : n.q - 1) : naimenshyi ? Math.ceil(n.q) : Math.floor(n.q);
  return {
    pytannia: `Розв'яжи нерівність ${n.umova} і знайди її ${naimenshyi ? 'найменший' : 'найбільший'} цілий розв'язок.`,
    vidpovid: ch(v),
    pidkazka: 'Спершу розв\'яжи нерівність. Потім подумай, чи входить сама межа.',
    rozviazok: `${n.kroky} ${
      tsila ? `Число $${tq(n.q)}$ ${n.z === '<' || n.z === '>' ? 'не підходить, бо знак строгий' : 'підходить, бо знак нестрогий'}, тож` : 'Тож'
    } ${naimenshyi ? 'найменший' : 'найбільший'} цілий розв'язок $${tz(v)}$.`,
  };
}

function nulX(r: Vypadok): TrenZavdannia {
  const z = r.vybir(ZNAKY);
  let umova: string;
  let L: number;
  let c: number;
  let kroky: string;
  if (r.shans()) {
    const k = r.chyslo(2, 6);
    const m = r.krim(-6, 6, [0]);
    L = k * m;
    c = r.krim(-12, 12, [L]);
    umova = `${k}(x ${m < 0 ? '-' : '+'} ${Math.abs(m)}) - ${k}x ${z} ${tz(c)}`;
    kroky = `Розкриваємо дужки: $${k}x ${L < 0 ? '-' : '+'} ${Math.abs(L)} - ${k}x ${z} ${tz(c)}$, тобто $0x ${z} ${tz(c - L)}$.`;
  } else {
    const p = r.krim(-5, 5, [0]);
    L = p * p;
    c = r.krim(-5, 30, [L]);
    umova = `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^{2} - x^{2} ${z} ${tex([c, 2 * p])}`;
    kroky = `Ліва частина: $x^{2} ${p < 0 ? '-' : '+'} ${Math.abs(2 * p)}x + ${L} - x^{2}$, тож маємо $${tex([L, 2 * p])} ${z} ${tex([c, 2 * p])}$, тобто $0x ${z} ${tz(c - L)}$.`;
  }
  const tak = vykonano(0, z, c - L);
  const USI = 'будь-яке число';
  const NEMA = "розв'язків немає";
  const pravylna = tak ? USI : NEMA;
  return {
    pytannia: `Розв'яжи нерівність $${umova}$.`,
    vidpovid: pravylna,
    varianty: r.peremishaty([USI, NEMA, `x ${TEKST[z]} ${ch(c - L)}`, `x ${TEKST[z]} 0`]),
    pidkazka: 'Спрости ліву частину. Що лишається від доданків з x?',
    rozviazok: `${kroky} Ліва частина дорівнює нулю за будь-якого $x$, а нерівність $0 ${z} ${tz(c - L)}$ ${tak ? 'правильна' : 'неправильна'}. Отже, ${
      tak ? 'розв\'язок — будь-яке число' : 'розв\'язків немає'
    }.`,
  };
}

// ——— Рівень 3 ———

function naturalni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const p = r.krim(-5, 6, [0]);
    const k = r.krim(-6, 8, [0]);
    const A = 2 * p - k;
    if (A === 0) continue;
    const c = r.chyslo(-30, 30);
    const B = c - p * p;
    const z = r.vybir(ZNAKY);
    const q = B / A;
    if (!Number.isInteger(q * 10)) continue;
    const z2 = A < 0 ? PROTYLEZHNYI[z] : z;
    if (z2 === '>' || z2 === '\\ge') continue;
    const chysla: number[] = [];
    for (let n = 1; vykonano(n, z2, q) && n <= 12; n++) chysla.push(n);
    if (!chysla.length || chysla.length > 10) continue;
    const dd = dilennia(A, B, z);
    const liva = `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^{2} - x^{2}`;
    return {
      pytannia: `Скільки натуральних розв'язків має нерівність $${liva} ${z} ${tex([c, k])}$?`,
      vidpovid: chysla.length,
      pidkazka: 'Розкрий квадрат: x² скоротиться, і нерівність стане лінійною.',
      rozviazok: `Ліва частина: $x^{2} ${p < 0 ? '-' : '+'} ${Math.abs(2 * p)}x + ${p * p} - x^{2}$, тобто $${tex([p * p, 2 * p])}$. ${perenesennia(
        2 * p,
        p * p,
        k,
        c,
        z,
      )} ${dd.tekst} Натуральні розв'язки: ${chysla.map((n) => `$${n}$`).join(', ')}${chysla.length > 1 ? ` — їх $${chysla.length}$` : ''}.`,
    };
  }
}

function funktsiia(r: Vypadok): TrenZavdannia {
  const k = r.krim(-6, 6, [0]);
  const b = r.krim(-12, 12, [0]);
  const vyd = r.vybir(['dodatni', 'vidiemni', 'bilshi', 'ne_menshi']);
  const m = vyd === 'dodatni' || vyd === 'vidiemni' ? 0 : r.krim(-10, 10, [0, b]);
  const z: Znak = vyd === 'dodatni' || vyd === 'bilshi' ? '>' : vyd === 'vidiemni' ? '<' : '\\ge';
  const opys = { dodatni: 'додатних значень', vidiemni: "від'ємних значень", bilshi: `значень, більших за $${tz(m)}$`, ne_menshi: `значень, не менших від $${tz(m)}$` }[vyd];
  const B = m - b;
  if (!Number.isInteger((B / k) * 10)) return funktsiia(r);
  const dd = dilennia(k, B, z);
  const v = varianty(r, dd.z2, dd.q, true);
  return {
    pytannia: `За яких значень $x$ функція $y = ${tex([b, k])}$ набуває ${opys}?`,
    vidpovid: v.pravylna,
    varianty: v.varianty,
    pidkazka: 'Запиши нерівність для y і розв\'яжи її.',
    rozviazok: `Розв'язуємо $${tex([b, k])} ${z} ${tz(m)}$. ${perenesennia(k, b, 0, m, z)} ${dd.tekst} Відповідь: $${tekstPromizku(promizok(dd.z2, dd.q), true)}$.`,
  };
}

function drobovi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = r.rizni(2, 2, 6).sort((u, w) => u - w);
    const N = nsk(a, b);
    if (N > 30) continue;
    const plius = r.shans(0.6);
    // Різниця буває й від'ємною: x/5 − x/2.
    const [u, w] = plius || r.shans() ? [a, b] : [b, a];
    const A = plius ? N / u + N / w : N / u - N / w;
    const q = r.chyslo(-6, 9);
    const c = (A * q) / N;
    if (!Number.isInteger(c * 10)) continue;
    const z = r.vybir(ZNAKY);
    const dd = dilennia(A, A * q, z);
    const v = varianty(r, dd.z2, dd.q, false);
    return {
      pytannia: `Розв'яжи нерівність $\\frac{x}{${u}} ${plius ? '+' : '-'} \\frac{x}{${w}} ${z} ${tq(c)}$.`,
      vidpovid: v.pravylna,
      varianty: v.varianty,
      pidkazka: `Помнож обидві частини на спільний знаменник ${N}.`,
      rozviazok: `Множимо обидві частини на додатне число $${N}$, знак той самий: $${tex([0, N / u])} ${plius ? '+' : '-'} ${tex([0, N / w])} ${z} ${tz(A * q)}$, тобто $${tex([0, A])} ${z} ${tz(A * q)}$. ${dd.tekst}`,
    };
  }
}

function zadacha(r: Vypadok): TrenZavdannia {
  const vyd = r.vybir(['ploshcha', 'vidnoshennia', 'vidra']);
  if (vyd === 'ploshcha') {
    const s = r.chyslo(3, 12);
    const t = r.chyslo(5, 20);
    const stroha = r.shans();
    const v = stroha ? t - 1 : t;
    return {
      pytannia: `Одна сторона прямокутника $${s}$ см. Якою найбільшою цілою кількістю сантиметрів може бути друга сторона, щоб площа була ${
        stroha ? 'меншою від' : 'не більшою за'
      } $${s * t}$ см²?`,
      vidpovid: v,
      odynytsi: 'см',
      pidkazka: `Площа ${s} · b має бути ${stroha ? 'меншою від' : 'не більшою за'} ${s * t}.`,
      rozviazok: `$${s}b ${stroha ? '<' : '\\le'} ${s * t}$, тож $b ${stroha ? '<' : '\\le'} ${t}$, бо $${s * t} : ${s} = ${t}$. Найбільше ціле — $${v}$ см.`,
    };
  }
  if (vyd === 'vidnoshennia') {
    const PARY: [number, number][] = [[2, 5], [3, 2], [3, 4], [2, 3], [4, 5], [5, 3], [3, 7], [7, 4]];
    const [p, q] = r.vybir(PARY);
    const N = r.chyslo(40, 200);
    const suma = p + q;
    const chastka = N % suma === 0 ? `${N / suma}` : `\\frac{${N}}{${suma}}`;
    if (r.shans()) {
      // Сума менша від N — найбільше значення першого числа.
      const k = Math.ceil(N / suma) - 1;
      return {
        pytannia: `Два натуральних числа відносяться як $${p} : ${q}$, а їхня сума менша від $${N}$. Якого найбільшого значення може набувати перше з цих чисел?`,
        vidpovid: p * k,
        pidkazka: `Познач числа ${p}k і ${q}k.`,
        rozviazok: `Числа $${p}k$ і $${q}k$, де $k$ — натуральне. $${suma}k < ${N}$, тож $k < ${chastka}$. Найбільше $k = ${k}$, тож перше число $${p} \\cdot ${k} = ${p * k}$.`,
      };
    }
    // Сума більша за N — найменше значення першого числа.
    const k = Math.floor(N / suma) + 1;
    return {
      pytannia: `Два натуральних числа відносяться як $${p} : ${q}$, а їхня сума більша за $${N}$. Якого найменшого значення може набувати перше з цих чисел?`,
      vidpovid: p * k,
      pidkazka: `Познач числа ${p}k і ${q}k.`,
      rozviazok: `Числа $${p}k$ і $${q}k$, де $k$ — натуральне. $${suma}k > ${N}$, тож $k > ${chastka}$. Найменше $k = ${k}$, тож перше число $${p} \\cdot ${k} = ${p * k}$.`,
    };
  }
  for (;;) {
    const C = r.chyslo(2, 10) * 100;
    const chast = r.vybir(['половину', 'три чверті', 'чверть']);
    const vilno = chast === 'половину' ? C / 2 : chast === 'три чверті' ? C / 4 : (3 * C) / 4;
    const vidro = r.vybir([8, 12, 15, 30]);
    if (vilno % vidro === 0) continue;
    const v = Math.floor(vilno / vidro);
    return {
      pytannia: `Бак місткістю $${C}$ л ${chast === 'половину' ? 'наполовину' : `на ${chast}`} заповнений водою. Яку найбільшу цілу кількість відер води по $${vidro}$ л можна долити в бак, щоб вода не перелилася?`,
      vidpovid: v,
      pidkazka: 'Знайди, скільки літрів ще вільно, і склади нерівність для кількості відер.',
      rozviazok: `Вільно $${C} - ${C - vilno} = ${vilno}$ л. Для $n$ відер $${vidro}n \\le ${vilno}$, тож $n \\le \\frac{${vilno}}{${vidro}}$. Найбільше ціле $n = ${v}$, бо $${vidro} \\cdot ${v} = ${vidro * v}$, а $${vidro} \\cdot ${v + 1} = ${vidro * (v + 1)}$ — уже забагато.`,
    };
  }
}

export default {
  rivni: ['ax ∨ b і два кроки', 'x з обох боків, 0x', 'дроби, функції, задачі'],
  zavdannia(r, riven) {
    const vydy =
      riven === 1
        ? [odynKrok, (v: Vypadok) => dvaKroky(v), rivnosylni]
        : riven === 2
          ? [obydviChastyny, tsilyiRozviazok, nulX, (v: Vypadok) => dvaKroky(v, true)]
          : [naturalni, funktsiia, drobovi, zadacha];
    const z = r.vybir(vydy)(r);
    // Якщо коефіцієнт уже 1, кроку ділення немає — прибираємо подвійні пробіли.
    return { ...z, rozviazok: z.rozviazok?.replace(/ {2,}/g, ' ') };
  },
} satisfies Henerator;
