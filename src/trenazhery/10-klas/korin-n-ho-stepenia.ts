// Корінь n-го степеня (Істер, алгебра 10, § 3): обчислення ∛27, ⁵√(−32), ⁴√0,0081, скільки коренів має xⁿ = a, рівняння
// xⁿ = a та (kx + b)ⁿ = a, корінь за означенням (∛(x − 5) = −2), степінь кореня (2∛5)³, область визначення,
// між якими цілими числами лежить корінь, «у скільки разів щороку» — однакові кроки множення.
import { ch, des, raziv, skilky, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { tekst, tex, tz, vd } from '../alhebra.ts';
import { harnyiStepin, kor, korTekst, OSNOVY, stepinTekst, tsilaChastynaKorenia } from '../korin-n.ts';
import { krokySvg } from '../kroky.ts';

const plius = (b: number) => (b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`);
/** «третій», «четвертий»… — степінь у називному відмінку. */
const YAKYI: Record<number, string> = { 2: 'другий', 3: 'третій', 4: 'четвертий', 5: "п'ятий", 6: 'шостий', 7: 'сьомий' };

// ——— Рівень 1 ———

function obchyslyty(r: Vypadok): TrenZavdannia {
  const { n, b } = harnyiStepin(r, [3, 3, 3, 4, 4, 5, 6, 7], 9000);
  const x = n % 2 && r.shans(0.45) ? -b : b;
  const a = x ** n;
  return {
    pytannia: 'Обчисли.',
    vyraz: `$${kor(n, a)} =$`,
    vidpovid: ch(x),
    pidkazka: `Яке ${n % 2 ? '' : "невід'ємне "}число треба взяти множником ${n} ${raziv(n)}, щоб вийшло ${ch(a)}?`,
    rozviazok: `$${kor(n, a)} = ${tz(x)}$, бо $${vd(x)}^{${n}} = ${tz(a)}$.`,
  };
}

function rebroKuba(r: Vypadok): TrenZavdannia {
  const b = r.chyslo(2, 10);
  const od = r.vybir(['см', 'дм', 'м']);
  return {
    pytannia: `Об'єм куба — ${ch(b ** 3)} ${od}³. Знайди довжину його ребра.`,
    vidpovid: b,
    odynytsi: od,
    pidkazka: `Об'єм куба — третій степінь ребра. Куб якого числа дорівнює ${ch(b ** 3)}?`,
    rozviazok: `Ребро — кубічний корінь з об'єму: $${kor(3, b ** 3)} = ${b}$, бо $${b}^{3} = ${b ** 3}$. Довжина ребра ${b} ${od}.`,
  };
}

function odnakoviKroky(r: Vypadok): TrenZavdannia {
  const { n, b, a } = harnyiStepin(r, [3, 4, 4, 5, 6], 1000);
  return {
    malunok: krokySvg({
      vuzly: Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '1' : i === n ? ch(a) : '')),
      kroky: Array.from({ length: n }, () => '· ?'),
      opys: `Від 1 до ${ch(a)} за ${skilky(n, 'однаковий крок', 'однакові кроки', 'однакових кроків')} множення, множник невідомий`,
    }),
    pytannia: `Від 1 до ${ch(a)} дійшли за ${skilky(n, 'однаковий крок', 'однакові кроки', 'однакових кроків')} множення. На яке додатне число множили щоразу?`,
    vidpovid: b,
    pidkazka: `Не діли ${ch(a)} на ${n}: кроки множать, а не додають. Шукай число, ${YAKYI[n]} степінь якого дорівнює ${ch(a)}.`,
    rozviazok: `$${kor(n, a)} = ${b}$, бо $${Array.from({ length: n }, () => b).join(' \\cdot ')} = ${a}$.`,
  };
}

/** Скільки коренів має xⁿ = a. */
function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const n = r.vybir([3, 4, 4, 5, 6, 6, 8]);
  const a = r.vybir([r.krim(2, 60, []), -r.krim(2, 60, []), -r.krim(2, 60, []), r.krim(2, 60, []), 0]);
  const skilkyK = n % 2 ? 1 : a > 0 ? 2 : a === 0 ? 1 : 0;
  return {
    pytannia: `Скільки коренів має рівняння $x^{${n}} = ${tz(a)}$?`,
    vidpovid: skilkyK,
    nevidome: '',
    varianty: [0, 1, 2],
    pidkazka: `Показник ${n} ${n % 2 ? 'непарний' : 'парний'}. ${n % 2 ? 'Яких значень набуває такий степінь?' : "Чи може такий степінь бути від'ємним? Що буде з протилежними числами?"}`,
    rozviazok:
      n % 2
        ? `Показник ${n} непарний: такий степінь набуває кожного значення рівно один раз. Корінь один: $x = ${a === 0 ? 0 : kor(n, a)}$.`
        : a > 0
          ? `Показник ${n} парний, а $${a} > 0$: корені — два протилежні числа, $${kor(n, a)}$ і $-${kor(n, a)}$.`
          : a === 0
            ? `Лише нуль у степені ${n} дорівнює нулю. Корінь один: $x = 0$.`
            : `Показник ${n} парний, тож $x^{${n}} \\ge 0$ і не може дорівнювати $${tz(a)}$. Коренів немає.`,
  };
}

function pokaznykKorenia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { n, b } = harnyiStepin(r, [3, 4, 5, 6, 7], 5000);
    const x = n % 2 && r.shans(0.3) ? -b : b;
    if (b === 10) continue;
    return {
      pytannia: 'Який показник кореня пропущено?',
      vyraz: `$\\sqrt[\\square]{${tz(x ** n)}} = ${tz(x)}$`,
      vidpovid: n,
      nevidome: '',
      pidkazka: `Множ ${ch(x)} саме на себе й рахуй множники, доки не вийде ${ch(x ** n)}.`,
      rozviazok: `$${vd(x)}^{${n}} = ${tz(x ** n)}$, тож показник кореня — ${n}.`,
    };
  }
}

// ——— Рівень 2 ———

/** Сума двох-трьох коренів з коефіцієнтами: пастка — від'ємне число під коренем непарного степеня. */
function sumaKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const A = harnyiStepin(r, [3, 4, 5], 1300);
    const B = harnyiStepin(r, [3, 3, 5], 1300);
    if (A.a === B.a) continue;
    const [k, m] = [r.vybir([1, 1, 2, 3]), r.vybir([1, 2, 3, 4])];
    const znak = r.shans() ? 1 : -1;
    const a = A.n % 2 && r.shans(0.3) ? -A.b : A.b;
    const v = k * a - znak * m * B.b;
    const mk = (c: number, t: string) => (c === 1 ? t : `${c}${t}`);
    const mnozhennia = (c: number, x: number) => (c === 1 ? vd(x) : `${c} \\cdot ${vd(x)}`);
    return {
      pytannia: 'Знайди значення виразу.',
      vyraz: `$${mk(k, kor(A.n, a ** A.n))} ${znak > 0 ? '+' : '-'} ${mk(m, kor(B.n, -B.a))} =$`,
      vidpovid: ch(v),
      pidkazka: `Спершу окремо обчисли корені. Під другим коренем від'ємне число, а показник ${B.n} непарний — такий корінь існує і він від'ємний.`,
      rozviazok: `$${kor(A.n, a ** A.n)} = ${tz(a)}$, $${kor(B.n, -B.a)} = ${tz(-B.b)}$. Маємо $${k === 1 ? tz(a) : mnozhennia(k, a)} ${znak > 0 ? '+' : '-'} ${mnozhennia(m, -B.b)} = ${tz(v)}$.`,
    };
  }
}

function drobovyiKorin(r: Vypadok): TrenZavdannia {
  if (r.shans(0.5)) {
    // Десятковий дріб: 0,3⁴ = 0,0081; 1,2³ = 1,728.
    const n = r.vybir([3, 3, 4, 5]);
    const b = n === 3 ? r.vybir([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15]) : n === 4 ? r.vybir([1, 2, 3, 4, 5, 6]) : r.vybir([1, 2, 3]);
    const x = n % 2 && r.shans(0.25) ? -b : b;
    return {
      pytannia: 'Обчисли.',
      vyraz: `$${kor(n, tdes(x ** n, n))} =$`,
      vidpovid: des(x, 1),
      pidkazka: `Після коми в підкореневому числі ${skilky(n, 'знак', 'знаки', 'знаків')} (якщо треба, допиши нулі). Скільки знаків після коми буде в корені?`,
      rozviazok: `$${tdes(x, 1)[0] === '-' ? `(${tdes(x, 1)})` : tdes(x, 1)}^{${n}} = ${tdes(x ** n, n)}$, тож корінь дорівнює $${tdes(x, 1)}$.`,
    };
  }
  for (;;) {
    const n = r.vybir([3, 3, 4]);
    const [p, q] = [r.vybir([1, 2, 3, 4, 5]), r.vybir([2, 3, 4, 5])];
    if (p === q || (p % 2 === 0 && q % 2 === 0)) continue;
    const [P, Q] = [p ** n, q ** n];
    if (P > 1000 || Q > 1000) continue;
    const mishane = P > Q;
    const pid = mishane ? `${Math.floor(P / Q)}\\frac{${P % Q}}{${Q}}` : `\\frac{${P}}{${Q}}`;
    return {
      pytannia: 'Обчисли. Відповідь запиши дробом через риску.',
      vyraz: `$${kor(n, pid)} =$`,
      vidpovid: q === 2 || q === 4 || q === 5 ? [`${p}/${q}`, des((p * 1000) / q, 3)] : `${p}/${q}`,
      pokaz: `$\\frac{${p}}{${q}}$`,
      pidkazka: mishane ? 'Спершу перетвори мішане число на неправильний дріб. Потім добудь корінь окремо з чисельника і знаменника.' : 'Добудь корінь окремо з чисельника і окремо зі знаменника.',
      rozviazok: `${mishane ? `$${pid} = \\frac{${P}}{${Q}}$. ` : ''}$${p}^{${n}} = ${P}$, $${q}^{${n}} = ${Q}$, тож корінь дорівнює $\\frac{${p}}{${q}}$.`,
    };
  }
}

function stepinKorenia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 4, 5, 6]);
    const a = r.chyslo(2, 15);
    const k = r.vybir([1, -1, 2, 2, 3, -2]);
    const v = k ** n * a;
    if (Math.abs(v) > 700 || OSNOVY[n].some((b) => b ** n === a)) continue;
    const kt = k === 1 ? '' : k === -1 ? '-' : String(k);
    return {
      pytannia: 'Знайди значення виразу.',
      vyraz: `$(${kt}${kor(n, a)})^{${n}} =$`,
      vidpovid: ch(v),
      pidkazka: `За означенням (${korTekst(n, a)}) у степені ${n} — це ${a}.${k === 1 ? '' : ` Не забудь піднести до степеня і множник ${ch(k)}.`}`,
      rozviazok: `$${kor(n, a)}$ — це число, ${YAKYI[n]} степінь якого дорівнює ${a}.${k === 1 ? ` Отже, вираз дорівнює ${a}.` : ` До степеня підносимо обидва множники: $${vd(k)}^{${n}} \\cdot ${a} = ${tz(k ** n)} \\cdot ${a} = ${tz(v)}$.`.replace(/= -1 \\cdot/, '= (-1) \\cdot')}`,
    };
  }
}

function rivnianniaStepin(r: Vypadok): TrenZavdannia {
  const { n, b, a } = harnyiStepin(r, [3, 4, 4, 5, 6], 1300);
  const parne = n % 2 === 0;
  const x = parne ? r.vybir([b, -b]) : r.shans(0.6) ? -b : b;
  const p = parne ? a : x ** n;
  const vydHlyad = r.vybir(['rivne', 'nul', 'koef'] as const);
  const k = r.vybir([2, 3, 5]);
  const vyraz = vydHlyad === 'rivne' ? `x^{${n}} = ${tz(p)}` : vydHlyad === 'nul' ? `x^{${n}}${plius(-p)} = 0` : `${k}x^{${n}} = ${tz(k * p)}`;
  return {
    pytannia: parne ? `Розв'яжи рівняння і запиши ${x > 0 ? 'більший' : 'менший'} корінь.` : "Розв'яжи рівняння.",
    vyraz: `$${vyraz}$`,
    vidpovid: ch(x),
    nevidome: '$x$',
    pidkazka: `${vydHlyad === 'nul' ? 'Перенеси число праворуч' : vydHlyad === 'koef' ? `Поділи обидві частини на ${k}` : `Яке число в степені ${n} дає ${ch(p)}?`}${vydHlyad === 'rivne' ? '' : ` — вийде рівняння xⁿ = a, де n = ${n}`}. ${parne ? 'Показник парний: коренів два.' : 'Показник непарний: корінь один.'}`,
    rozviazok: `${vydHlyad === 'rivne' ? '' : `$x^{${n}} = ${tz(p)}$. `}${parne ? `Показник парний, тож корені протилежні: $${b}$ і $-${b}$, бо $${b}^{${n}} = ${a}$. ${x > 0 ? 'Більший' : 'Менший'} корінь $${tz(x)}$.` : `Показник непарний, корінь один: $x = ${kor(n, p)}$, а це $${tz(x)}$, бо $${vd(x)}^{${n}} = ${tz(p)}$.`}`,
  };
}

/** Який запис не має змісту: парний корінь з від'ємного числа серед схожих записів. */
function neMaieZmistu(r: Vypadok): TrenZavdannia {
  const parnyi = harnyiStepin(r, [2, 4, 4, 6], 700);
  const neparnyi = harnyiStepin(r, [3, 5], 700);
  const drugyi = harnyiStepin(r, [4, 6], 700);
  const pravylna = `$${kor(parnyi.n, -parnyi.a)}$`;
  const inshi = [`$${kor(neparnyi.n, -neparnyi.a)}$`, `$-${kor(parnyi.n, parnyi.a)}$`, `$${kor(drugyi.n, `(-${drugyi.b})^{${drugyi.n}}`)}$`];
  return {
    pytannia: 'Який із записів не має змісту?',
    vidpovid: pravylna,
    varianty: r.peremishaty([pravylna, ...inshi]),
    pidkazka: "Корінь парного степеня з від'ємного числа не існує. Дивись, який знак має число саме під коренем.",
    rozviazok: `Під коренем парного степеня ${parnyi.n} стоїть від'ємне число $-${parnyi.a}$, а парний степінь від'ємним не буває. Решта записів мають зміст: у корені непарного степеня від'ємне число дозволене, мінус перед коренем стоїть уже зовні, а $(-${drugyi.b})^{${drugyi.n}} = ${drugyi.a} > 0$.`,
  };
}

/** Скільки коренів: ⁴√x = −2, ⁵√x = −2, x⁴ = −16. */
function skilkyKorenivPastka(r: Vypadok): TrenZavdannia {
  const n = r.vybir([3, 4, 4, 5, 6]);
  const m = r.vybir([1, -1, -1]) * r.chyslo(2, 9);
  const parne = n % 2 === 0;
  const sk = parne && m < 0 ? 0 : 1;
  return {
    pytannia: `Скільки коренів має рівняння $${kor(n, 'x')} = ${tz(m)}$?`,
    vidpovid: sk,
    nevidome: '',
    varianty: [0, 1, 2],
    pidkazka: parne ? `Знак кореня з парним показником позначає невід'ємне число. Чи може воно дорівнювати ${ch(m)}?` : "Корінь непарного степеня може бути і від'ємним.",
    rozviazok: parne
      ? m < 0
        ? `Корінь парного степеня невід'ємний, тож дорівнювати $${tz(m)}$ не може. Коренів немає.`
        : `За означенням $x = ${m}^{${n}}$ — корінь один. Двох коренів тут немає: це рівняння про корінь, а не про степінь.`
      : `Показник непарний, тож за означенням $x = ${vd(m)}^{${n}}$ — корінь один.`,
  };
}

// ——— Рівень 3 ———

function oblastKorenia(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([4, 6, 8]);
    const a = r.vybir([1, 2, 3, 4, 5]) * (r.shans() ? 1 : -1);
    const b = r.krim(-20, 20, [0]);
    const mezha = -b / a;
    const v = a > 0 ? Math.ceil(mezha - 1e-9) : Math.floor(mezha + 1e-9);
    if (Math.abs(v) > 12 || (Math.abs(a) > 1 && r.shans(0.5) && Number.isInteger(mezha))) continue;
    const u = a < 0 ? `${tz(b)} - ${a === -1 ? '' : -a}x` : tex([b, a]);
    const mezhaTeX = Number.isInteger(mezha) ? tz(mezha) : `${mezha < 0 ? '-' : ''}\\frac{${Math.abs(b)}}{${Math.abs(a)}}`;
    return {
      pytannia: `Знайди ${a > 0 ? 'найменше' : 'найбільше'} ціле число з області визначення функції $y = ${kor(n, u)}$.`,
      vidpovid: ch(v || 0),
      nevidome: '$x$',
      pidkazka: `Показник ${n} парний, тож вираз під коренем має бути невід'ємним.`,
      rozviazok: `$${u} \\ge 0$, тож $x ${a > 0 ? '\\ge' : '\\le'} ${mezhaTeX}$. ${a > 0 ? 'Найменше' : 'Найбільше'} ціле число — $${tz(v || 0)}$.`,
    };
  }
}

function otsinka(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 4, 5]);
    const b = r.chyslo(1, n === 3 ? 7 : n === 4 ? 5 : 3);
    const a = r.chyslo(b ** n + 1, (b + 1) ** n - 1);
    if (tsilaChastynaKorenia(a, n) !== b) continue;
    return {
      pytannia: `Між якими двома сусідніми цілими числами лежить $${kor(n, a)}$? Запиши менше з них.`,
      vidpovid: b,
      nevidome: '',
      pidkazka: `Обчислюй ${n === 3 ? 'куби' : `${YAKYI[n].replace('ий', 'і')} степені`} чисел 1, 2, 3… Між якими з них опиниться ${ch(a)}?`,
      rozviazok: `$${b}^{${n}} = ${b ** n}$, $${b + 1}^{${n}} = ${(b + 1) ** n}$, і $${b ** n} < ${a} < ${(b + 1) ** n}$. Отже, корінь лежить між $${b}$ і $${b + 1}$.`,
    };
  }
}

function zrostannia(r: Vypadok): TrenZavdannia {
  if (r.shans(0.5)) {
    // На однаковий відсоток щороку: 1,1³ = 1,331.
    const [p, n] = r.vybir([
      [10, 3],
      [10, 4],
      [20, 3],
      [20, 4],
      [30, 3],
      [50, 3],
      [50, 4],
      [40, 3],
    ] as const);
    const zahalom = (100 + p) ** n; // у стомільйонних тощо
    const u = tdes(zahalom, 2 * n).replace('{,}', ',');
    const [shcho, yak] = r.vybir([
      ['Ціна квартири', 'зросла'],
      ['Кількість жителів міста', 'зросла'],
      ['Вартість акції', 'зросла'],
    ]);
    return {
      pytannia: `${shcho} за ${skilky(n, 'рік', 'роки', 'років')} ${yak} в ${u} раза, щороку — на однаковий відсоток. На скільки відсотків вона зростала щороку?`,
      vidpovid: p,
      odynytsi: '%',
      pidkazka: `Щороку множили на те саме число, і таких кроків було ${n}. Яке число в степені ${n} дає ${u}?`,
      rozviazok: `Щороку величина множилася на $${kor(n, tdes(zahalom, 2 * n))}$, тобто на $${tdes(100 + p, 2)}$, бо $${tdes(100 + p, 2)}^{${n}} = ${tdes(zahalom, 2 * n)}$. Це збільшення на ${p} %.`,
    };
  }
  const { n, b, a } = harnyiStepin(r, [3, 4, 5], 300);
  const poch = r.vybir([5, 10, 20, 30, 50]);
  const [khto, period, v] = r.vybir([
    ['Кількість підписників каналу', ['місяць', 'місяці', 'місяців'], 'щомісяця'],
    ['Кількість бактерій у пробірці', ['годину', 'години', 'годин'], 'щогодини'],
    ['Кількість завантажень гри', ['тиждень', 'тижні', 'тижнів'], 'щотижня'],
  ] as const);
  return {
    pytannia: `${khto} за ${skilky(n, period[0], period[1], period[2])} зросла з ${poch} до ${ch(poch * a)}, ${v} — в однакову кількість разів. У скільки разів вона зростала ${v}?`,
    vidpovid: b,
    odynytsi: raziv(b),
    pidkazka: `Спершу знайди, у скільки разів вона зросла загалом. Це ${n} однакових кроків множення.`.replace('Це 3 однакових кроків', 'Це 3 однакові кроки').replace('Це 4 однакових кроків', 'Це 4 однакові кроки'),
    rozviazok: `1) ${ch(poch * a)} : ${poch} = ${ch(a)} — у стільки разів загалом; 2) $${kor(n, a)} = ${b}$, бо $${b}^{${n}} = ${a}$. Отже, ${v} — у ${b} ${raziv(b)}.`,
  };
}

function rivnianniaZsuv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 4, 4, 5]);
    const t = r.vybir(n === 3 ? [2, 3, 4, 5, 6] : n === 4 ? [2, 3, 4, 5] : [2, 3]);
    const parne = n % 2 === 0;
    const k = r.vybir([1, 1, 2, 3]);
    const b = r.krim(-9, 9, [0]);
    const koreni = (parne ? [t, -t] : [r.shans() ? t : -t]).map((u) => (u - b) / k);
    if (koreni.some((x) => !Number.isInteger(x) || Math.abs(x) > 15)) continue;
    const bilshyi = r.shans();
    const x = parne ? (bilshyi ? Math.max(...koreni) : Math.min(...koreni)) : koreni[0];
    const u = k * x + b;
    const lin = tex([b, k]);
    return {
      pytannia: parne ? `Розв'яжи рівняння і запиши ${bilshyi ? 'більший' : 'менший'} корінь.` : "Розв'яжи рівняння.",
      vyraz: `$(${lin})^{${n}} = ${tz(u ** n)}$`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: parne ? `Вираз у дужках може дорівнювати двом протилежним числам. Яким?` : `Чому дорівнює вираз у дужках, якщо його ${YAKYI[n]} степінь — ${ch(u ** n)}?`,
      rozviazok: parne
        ? `$${t}^{${n}} = ${t ** n}$, тож $${lin} = ${t}$ або $${lin} = -${t}$. Корені: $${tz(koreni[0])}$ і $${tz(koreni[1])}$. ${bilshyi ? 'Більший' : 'Менший'} — $${tz(x)}$.`
        : `$${vd(u)}^{${n}} = ${tz(u ** n)}$, тож $${lin} = ${tz(u)}$. Звідси $x = ${tz(x)}$.`,
    };
  }
}

function rivnianniaKorin(r: Vypadok): TrenZavdannia {
  for (;;) {
    const n = r.vybir([3, 3, 4, 5]);
    const m = r.vybir(n === 3 ? [1, 2, 3, 4, 5] : n === 4 ? [1, 2, 3] : [1, 2]) * (n % 2 && r.shans() ? -1 : 1);
    const k = r.vybir([1, 1, 2, 3]);
    const b = r.krim(-9, 9, [0]);
    const x = (m ** n - b) / k;
    if (!Number.isInteger(x) || Math.abs(x) > 150) continue;
    return {
      pytannia: "Розв'яжи рівняння.",
      vyraz: `$${kor(n, tex([b, k]))} = ${tz(m)}$`,
      vidpovid: ch(x),
      nevidome: '$x$',
      pidkazka: `За означенням кореня ${tekst([b, k])} = ${stepinTekst(m, n)}.`,
      rozviazok: `За означенням $${tex([b, k])} = ${vd(m)}^{${n}}$, тобто $${tex([b, k])} = ${tz(m ** n)}$. Звідси $x = ${tz(x)}$. Перевірка: $${kor(n, `${k === 1 ? tz(x) : `${k} \\cdot ${vd(x)}`}${plius(b)}`)} = ${kor(n, m ** n)} = ${tz(m)}$ ✓`,
    };
  }
}

export default {
  rivni: ['обчислюємо корінь, скільки коренів має xⁿ\u00a0=\u00a0a', "від'ємні числа, дроби, степінь кореня, пастки", 'рівняння, оцінка, область визначення, задачі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([obchyslyty, obchyslyty, rebroKuba, odnakoviKroky, skilkyKoreniv, pokaznykKorenia])(r);
    if (riven === 2) return r.vybir([sumaKoreniv, drobovyiKorin, stepinKorenia, rivnianniaStepin, neMaieZmistu, skilkyKorenivPastka])(r);
    return r.vybir([oblastKorenia, otsinka, zrostannia, rivnianniaZsuv, rivnianniaKorin])(r);
  },
} satisfies Henerator;
