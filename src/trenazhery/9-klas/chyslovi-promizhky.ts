// Числові проміжки (Істер, алгебра 9, § 5): запис нерівності проміжком і навпаки, чи належить число проміжку,
// цілі й натуральні числа проміжку, перетин і об'єднання (зокрема точка, порожня множина, «дірка»), задачі про
// спільний час.
import { ch, osoba, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { vd } from '../alhebra.ts';
import {
  chysloP,
  nalezhyt,
  nerivnistPromizku,
  nerivnistTekst,
  obiednannia,
  peretyn,
  tekstMnozhyny,
  tekstPromizku,
  tsiliVPromizku,
  type Mnozhyna,
  type Promizhok,
} from '../promizhky.ts';

type Vyd = 'dva' | 'vpravo' | 'vlivo';
const ZMINNI = ['x', 'y', 'a', 't'];
const tP = (p: Promizhok) => `$${tekstPromizku(p, true)}$`;
const tM = (m: Mnozhyna) => `$${tekstMnozhyny(m, true)}$`;

function vypadkovyi(r: Vypadok, desiatkovi = false, vyd?: Vyd): Promizhok {
  const v = vyd ?? r.vybir<Vyd>(['dva', 'dva', 'vpravo', 'vlivo']);
  const chyslo = () => (desiatkovi && r.shans(0.6) ? r.krim(-80, 80, [...Array(17)].map((_, i) => (i - 8) * 10)) / 10 : r.chyslo(-8, 8));
  if (v === 'dva') {
    for (;;) {
      const [a, b] = [chyslo(), chyslo()].sort((u, w) => u - w);
      if (a !== b) return { vid: a, do_: b, vidVkl: r.shans(), doVkl: r.shans() };
    }
  }
  if (v === 'vpravo') return { vid: chyslo(), do_: null, vidVkl: r.shans(), doVkl: false };
  return { vid: null, do_: chyslo(), vidVkl: false, doVkl: r.shans() };
}

/** Правильна відповідь і 3 різні хибні, перемішані. */
function chotyry(r: Vypadok, pravylna: string, khybni: string[]) {
  const inshi = r.peremishaty([...new Set(khybni)].filter((k) => k !== pravylna));
  if (inshi.length < 3) throw new Error(`замало хибних варіантів для «${pravylna}»`);
  return r.peremishaty([pravylna, ...inshi.slice(0, 3)]);
}

/** Схожі проміжки з іншими дужками чи напрямком — хибні варіанти. */
function skhozhi(p: Promizhok): Promizhok[] {
  const s: Promizhok[] = [];
  if (p.vid !== null) s.push({ ...p, vidVkl: !p.vidVkl });
  if (p.do_ !== null) s.push({ ...p, doVkl: !p.doVkl });
  if (p.vid !== null && p.do_ !== null) s.push({ ...p, vidVkl: !p.vidVkl, doVkl: !p.doVkl });
  if (p.vid === null && p.do_ !== null) s.push({ vid: p.do_, do_: null, vidVkl: p.doVkl, doVkl: false }, { vid: p.do_, do_: null, vidVkl: !p.doVkl, doVkl: false });
  if (p.do_ === null && p.vid !== null) s.push({ vid: null, do_: p.vid, vidVkl: false, doVkl: p.vidVkl }, { vid: null, do_: p.vid, vidVkl: false, doVkl: !p.vidVkl });
  return s;
}

function duzhky(p: Promizhok) {
  const kinets = (v: number, vkl: boolean) => `число $${chysloP(v, true)}$ ${vkl ? 'входить — дужка квадратна' : 'не входить — дужка кругла'}`;
  const chastyny: string[] = [];
  if (p.vid !== null) chastyny.push(kinets(p.vid, p.vidVkl));
  if (p.do_ !== null) chastyny.push(kinets(p.do_, p.doVkl));
  if (p.vid === null || p.do_ === null) chastyny.push('біля нескінченності дужка завжди кругла');
  const t = chastyny.join('; ');
  return t.charAt(0).toUpperCase() + t.slice(1) + '.';
}

// ——— Рівень 1 ———

function zapysatyPromizkom(r: Vypadok): TrenZavdannia {
  const p = vypadkovyi(r, r.shans(0.3));
  const X = r.vybir(ZMINNI);
  const khybni = skhozhi(p).map((q) => tekstPromizku(q));
  if (p.do_ === null) khybni.push(`${p.vidVkl ? '[' : '('}${chysloP(p.vid!)}; +∞]`);
  if (p.vid === null) khybni.push(`[−∞; ${chysloP(p.do_!)}${p.doVkl ? ']' : ')'}`);
  if (p.vid !== null && p.do_ !== null) khybni.push(`${p.vidVkl ? '[' : '('}${chysloP(p.do_)}; ${chysloP(p.vid)}${p.doVkl ? ']' : ')'}`);
  const pravylna = tekstPromizku(p);
  return {
    pytannia: `Запиши проміжком множину розв'язків нерівності $${nerivnistPromizku(p, X)}$.`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: 'Строгий знак — кругла дужка, нестрогий — квадратна. Менше число пиши першим.',
    rozviazok: `${duzhky(p)} Відповідь: ${tP(p)}.`,
  };
}

function nerivnistZaPromizkom(r: Vypadok): TrenZavdannia {
  const p = vypadkovyi(r, r.shans(0.3));
  const khybni = skhozhi(p).map((q) => nerivnistTekst(q));
  // Межі переставлені: «3 ≤ x < −3» — такого числа не буває, типова помилка запису.
  if (p.vid !== null && p.do_ !== null) khybni.push(nerivnistTekst({ vid: p.do_, do_: p.vid, vidVkl: p.vidVkl, doVkl: p.doVkl }));
  const pravylna = nerivnistTekst(p);
  return {
    pytannia: `Якою нерівністю задано проміжок ${tP(p)}?`,
    vidpovid: pravylna,
    varianty: chotyry(r, pravylna, khybni),
    pidkazka: 'Квадратна дужка — знак ≤ або ≥, кругла — < або >.',
    rozviazok: `${duzhky(p)} Тож ${tP(p)} — це $${nerivnistPromizku(p)}$.`,
  };
}

function chyNalezhyt(r: Vypadok): TrenZavdannia {
  const p = vypadkovyi(r, true, r.vybir<Vyd>(['dva', 'dva', 'vpravo', 'vlivo']));
  const kintsi = [p.vid, p.do_].filter((v): v is number => v !== null);
  const k = r.vybir(kintsi);
  // Число біля кінця: сам кінець, на десяту чи соту ліворуч або праворуч.
  const v = Math.round(k * 100 + r.vybir([0, 0, -10, 10, -5, 5, -1, 1])) / 100;
  const tak = nalezhyt(p, v);
  const tv = chysloP(v, true);
  const chastyny: string[] = [];
  for (const [kinets, vkl, livyi] of [
    [p.vid, p.vidVkl, true],
    [p.do_, p.doVkl, false],
  ] as const) {
    if (kinets === null) continue;
    const tk = chysloP(kinets, true);
    if (v === kinets) chastyny.push(`$${tv}$ — це ${livyi ? 'лівий' : 'правий'} кінець, і він ${vkl ? 'входить (дужка квадратна)' : 'не входить (дужка кругла)'}`);
    else chastyny.push(`$${tv} ${v > kinets ? '>' : '<'} ${tk}$${(livyi ? v < kinets : v > kinets) ? ` — число ${livyi ? 'лівіше' : 'правіше'} за проміжок` : ''}`);
  }
  return {
    pytannia: `Чи належить число $${tv}$ проміжку ${tP(p)}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Порівняй число з кожним кінцем проміжку. Якщо воно дорівнює кінцю, подивись на дужку.',
    rozviazok: `${chastyny.join('; ')}. Отже, ${tak ? 'так' : 'ні'}.`,
  };
}

// ——— Рівень 2 ———

function tsiliChysla(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['kilkist', 'kilkist', 'krai', 'naturalni']);
    const p = vypadkovyi(r, true, vyd === 'krai' ? r.vybir<Vyd>(['dva', 'vpravo', 'vlivo']) : 'dva');
    const tsili = tsiliVPromizku(p);
    if (vyd === 'krai') {
      const naimenshe = p.vid !== null && (p.do_ === null || r.shans());
      if (!tsili.length) continue;
      const n = naimenshe ? tsili[0] : tsili[tsili.length - 1];
      const kinets = naimenshe ? p.vid! : p.do_!;
      const vkl = naimenshe ? p.vidVkl : p.doVkl;
      return {
        pytannia: `Знайди ${naimenshe ? 'найменше' : 'найбільше'} ціле число, що належить проміжку ${tP(p)}.`,
        vidpovid: ch(n),
        pidkazka: `Яке ціле число стоїть першим ${naimenshe ? 'праворуч' : 'ліворуч'} від $${chysloP(kinets, true)}$? Чи входить сам кінець?`,
        rozviazok:
          Number.isInteger(kinets) && !vkl
            ? `Число $${chysloP(kinets, true)}$ не входить (дужка кругла), тож ${naimenshe ? 'найменше' : 'найбільше'} ціле — $${n}$.`
            : `${Number.isInteger(kinets) ? `Число $${chysloP(kinets, true)}$ входить (дужка квадратна)` : `Цілі числа ${naimenshe ? 'праворуч' : 'ліворуч'} від $${chysloP(kinets, true)}$: $${n}$, $${n + (naimenshe ? 1 : -1)}$ і так далі`}. ${
                naimenshe ? 'Найменше' : 'Найбільше'
              } ціле — $${n}$.`,
      };
    }
    const chysla = vyd === 'naturalni' ? tsili.filter((n) => n >= 1) : tsili;
    if (!chysla.length || chysla.length > 14) continue;
    const [m, n] = [chysla[0], chysla[chysla.length - 1]];
    const slovo = vyd === 'naturalni' ? 'натуральних' : 'цілих';
    return {
      pytannia: `Скільки ${slovo} чисел належить проміжку ${tP(p)}?`,
      vidpovid: chysla.length,
      pidkazka: 'Знайди найменше і найбільше таке число в проміжку. Чи входять кінці?',
      rozviazok:
        chysla.length === 1
          ? `Таке число лише одне: $${m}$.`
          : `${vyd === 'naturalni' ? 'Натуральні' : 'Цілі'} числа проміжку — від $${m}$ до $${n}$, їх $${n} - ${vd(m)} + 1 = ${chysla.length}$.`,
    };
  }
}

/** Пояснення дії з проміжками і перевірка одним числом. */
function poiasnennia(dia: '∩' | '∪', A: Promizhok, B: Promizhok, rez: Mnozhyna) {
  const zapys = `$${tekstPromizku(A, true)} ${dia === '∩' ? '\\cap' : '\\cup'} ${tekstPromizku(B, true)}$`;
  if (dia === '∩') {
    if (rez.vyd === 'porozhnia') return `Проміжки не мають спільних чисел, тож ${zapys} — порожня множина $\\varnothing$.`;
    if (rez.vyd === 'tochka') return `Спільне лише число $${chysloP(rez.v, true)}$: воно входить в обидва проміжки. Отже, перетин — $\\{${chysloP(rez.v, true)}\\}$.`;
  }
  if (rez.vyd === 'dva') return `Між проміжками є «дірка», тож об'єднання — не проміжок, а два шматки: ${tM(rez)}.`;
  const p = (rez as { p: Promizhok }).p;
  const pravylo =
    dia === '∩'
      ? 'Перетин іде від правішого з лівих кінців до лівішого з правих. Кінець входить, лише якщо він входить в обидва проміжки.'
      : "Об'єднання іде від лівішого з лівих кінців до правішого з правих. Кінець входить, якщо він входить хоча б в один проміжок.";
  // Число для перевірки: усередині результату.
  const v = p.vid !== null && p.do_ !== null ? (p.vid + p.do_) / 2 : p.vid !== null ? p.vid + 1 : p.do_ !== null ? p.do_ - 1 : 0;
  const tv = chysloP(v, true);
  const vA = nalezhyt(A, v);
  const vB = nalezhyt(B, v);
  return `${pravylo} Отже, ${tM(rez)}. Перевірка: $${tv}$ ${vA && vB ? 'є в обох проміжках' : `є ${vA ? 'в першому' : 'в другому'} проміжку`} ✓`;
}

function diia(r: Vypadok, dia: '∩' | '∪', skladni: boolean): TrenZavdannia {
  for (;;) {
    let A: Promizhok;
    let B: Promizhok;
    if (skladni && r.shans(0.5)) {
      // Особливі випадки: дотикаються в точці, «дірка», вкладені.
      const [a, b, c] = r.rizni(3, -6, 9).sort((u, w) => u - w);
      const vyd = r.vybir(['dotyk', 'dirka', 'vkladeni']);
      if (vyd === 'dotyk') [A, B] = [{ vid: a, do_: b, vidVkl: r.shans(), doVkl: r.shans() }, { vid: b, do_: c, vidVkl: r.shans(), doVkl: r.shans() }];
      else if (vyd === 'dirka') [A, B] = [{ vid: a, do_: b, vidVkl: r.shans(), doVkl: r.shans() }, { vid: b + 1, do_: c + 2, vidVkl: r.shans(), doVkl: r.shans() }];
      else [A, B] = [{ vid: a, do_: c + 2, vidVkl: r.shans(), doVkl: r.shans() }, { vid: b, do_: c, vidVkl: r.shans(), doVkl: r.shans() }];
      if (r.shans()) [A, B] = [B, A];
    } else {
      A = vypadkovyi(r, false, skladni ? undefined : 'dva');
      B = vypadkovyi(r, false, skladni ? r.vybir<Vyd>(['vpravo', 'vlivo', 'dva']) : r.vybir<Vyd>(['dva', 'dva', 'vpravo', 'vlivo']));
    }
    const rez = dia === '∩' ? peretyn(A, B) : obiednannia(A, B);
    const insha = dia === '∩' ? obiednannia(A, B) : peretyn(A, B);
    if (!skladni && rez.vyd !== 'promizok') continue;
    const pravylna = tekstMnozhyny(rez);
    const khybni = [tekstMnozhyny(insha), tekstPromizku(A), tekstPromizku(B), '∅'];
    if (rez.vyd === 'promizok') khybni.push(...skhozhi(rez.p).map((q) => tekstPromizku(q)));
    if (rez.vyd === 'tochka') khybni.push(`(${chysloP(rez.v - 1)}; ${chysloP(rez.v + 1)})`);
    if (rez.vyd === 'dva') khybni.push(tekstPromizku({ vid: rez.p.vid, do_: rez.q.do_, vidVkl: rez.p.vidVkl, doVkl: rez.q.doVkl }));
    const dobri = [...new Set(khybni)].filter((k) => k !== pravylna);
    if (dobri.length < 3) continue;
    return {
      pytannia: `Знайди ${dia === '∩' ? 'перетин' : "об'єднання"} проміжків ${tP(A)} і ${tP(B)}.`,
      vidpovid: pravylna,
      varianty: chotyry(r, pravylna, dobri),
      pidkazka: dia === '∩' ? 'Зобрази обидва проміжки на прямій. Перетин — числа, що є в обох.' : "Зобрази обидва проміжки на прямій. Об'єднання — числа, що є хоча б в одному.",
      rozviazok: poiasnennia(dia, A, B, rez),
    };
  }
}

// ——— Рівень 3 ———

function tsiliVPeretyni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A = vypadkovyi(r, true);
    const B = vypadkovyi(r, true, A.vid === null || A.do_ === null ? 'dva' : undefined);
    const rez = peretyn(A, B);
    if (rez.vyd !== 'promizok' || rez.p.vid === null || rez.p.do_ === null) continue;
    const tsili = tsiliVPromizku(rez.p);
    if (!tsili.length || tsili.length > 14) continue;
    const [m, n] = [tsili[0], tsili[tsili.length - 1]];
    return {
      pytannia: `Скільки цілих чисел належить перетину проміжків ${tP(A)} і ${tP(B)}?`,
      vidpovid: tsili.length,
      pidkazka: 'Спершу знайди перетин, потім випиши цілі числа в ньому.',
      rozviazok: `Перетин — ${tM(rez)}. ${tsili.length === 1 ? `У ньому лише одне ціле число: $${m}$.` : `Цілі числа в ньому — від $${m}$ до $${n}$, їх $${n} - ${vd(m)} + 1 = ${tsili.length}$.`}`,
    };
  }
}

function zadacha(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    // Спільний час: бібліотека і вільний час.
    for (;;) {
      const [a, b] = [r.chyslo(8, 12), r.chyslo(16, 20)];
      const [c, d] = [r.chyslo(12, 18), r.chyslo(19, 23)];
      const lo = Math.max(a, c);
      const hi = Math.min(b, d);
      if (hi - lo < 1 || (a === c && b === d)) continue;
      const o = osoba(r);
      const misce = r.vybir([
        ['Бібліотека', 'у бібліотеці'],
        ['Басейн', 'у басейні'],
        ['Музей', 'у музеї'],
      ]);
      return {
        pytannia: `${misce[0]} працює з ${a} до ${b} год, а ${o.imia} вільн${o.khlopets ? 'ий' : 'а'} з ${c} до ${d} год. Скільки годин найбільше ${o.imia} може провести ${misce[1]}?`,
        vidpovid: hi - lo,
        odynytsi: 'год',
        pidkazka: 'Знайди перетин проміжків часу.',
        rozviazok: `$[${a}; ${b}] \\cap [${c}; ${d}] = [${lo}; ${hi}]$. Це $${hi} - ${lo} = ${hi - lo}$ год.`,
      };
    }
  }
  // Температура, яка підходить двом рослинам.
  for (;;) {
    const [a, b] = [r.chyslo(10, 20), r.chyslo(22, 30)];
    const [c, d] = [r.chyslo(15, 24), r.chyslo(25, 35)];
    const lo = Math.max(a, c);
    const hi = Math.min(b, d);
    if (hi - lo < 2 || a === c || b === d) continue;
    const naimensha = r.shans();
    const v = naimensha ? lo : hi;
    return {
      pytannia: `Одній рослині потрібна температура від ${a} до ${b} °C, другій — від ${c} до ${d} °C (включно). Яку ${
        naimensha ? 'найнижчу' : 'найвищу'
      } температуру можна підтримувати в теплиці, щоб вона підходила обом рослинам?`,
      vidpovid: v,
      odynytsi: '°C',
      pidkazka: 'Температура має належати обом проміжкам, тобто їхньому перетину.',
      rozviazok: `$[${a}; ${b}] \\cap [${c}; ${d}] = [${lo}; ${hi}]$. ${naimensha ? 'Найнижча' : 'Найвища'} температура — $${v}$ °C.`,
    };
  }
}

export default {
  rivni: ['запис проміжком', "цілі числа, перетин, об'єднання", 'особливі випадки й задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([zapysatyPromizkom, nerivnistZaPromizkom, chyNalezhyt])(r);
    if (riven === 2) return r.vybir([tsiliChysla, (v: Vypadok) => diia(v, '∩', false), (v: Vypadok) => diia(v, '∪', false), zapysatyPromizkom])(r);
    return r.vybir([(v: Vypadok) => diia(v, '∩', true), (v: Vypadok) => diia(v, '∪', true), tsiliVPeretyni, zadacha])(r);
  },
} satisfies Henerator;
