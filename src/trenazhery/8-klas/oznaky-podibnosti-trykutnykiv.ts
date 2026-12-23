// Ознаки подібності трикутників: за якою ознакою подібні, невідома сторона за двома кутами чи за двома сторонами і
// кутом між ними, пряма, паралельна стороні; пастки — схований третій кут, кут не між сторонами, частина замість усієї
// сторони, сторони впереміш; діагоналі трапеції, відповідні висоти, однаковий нахил у житті, рівняння, спільний кут.
import { des, nsd, skilky, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { chotyrykutnyk } from '../chotyrykutnyky.ts';
import { proportsiini } from '../fales.ts';
import { LITERY, para, podibniTrykutnyky, spilnyiKut, st, tr } from '../podibnist.ts';
import type { P } from '../trykutnyky.ts';

const TN = ['Так', 'Ні'];
const ABV = ['А', 'Б', 'В'];
const TRY = [0, 1, 2];
/** Вершини трикутника (пряма паралельна стороні між першою і третьою) і точки на сторонах. */
const Z_PARALELNOIU: [string, string, string, string, string][] = [
  ['A', 'B', 'C', 'M', 'N'],
  ['D', 'E', 'F', 'K', 'L'],
  ['K', 'L', 'M', 'P', 'Q'],
  ['P', 'R', 'T', 'E', 'F'],
];
const sm = (n: number) => `${n} см`;
/** Сторони, що сходяться у вершині i: сторона i (до вершини i + 1) і сторона i + 2 (від вершини i + 2). */
const priKuti = (i: number): [number, number] => [i, (i + 2) % 3];

// ——— Рівень 1 ———

const OZNAKY = ['за двома кутами', 'за двома сторонами і кутом між ними', 'за трьома сторонами'];
/** Що позначено на малюнку — така й ознака. */
function yakaOznaka(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  const { s1, s2, u, v } = para(r);
  const typ = r.chyslo(0, 2);
  const i = r.chyslo(0, 2);
  const j = (i + r.chyslo(1, 2)) % 3;
  const vidomiSt = typ === 0 ? [] : typ === 1 ? priKuti(i) : TRY;
  const rivniKuty = typ === 0 ? [i, j].sort() : typ === 1 ? [i] : [];
  const kutiv = rivniKuty.map((x) => `∠${l1[x]} = ∠${l2[x]}`);
  const storin = [l1, l2].flatMap((l, n) => vidomiSt.map((x) => `${st(l, x)} = ${sm((n ? s2 : s1)[x])}`));
  const vidnoshennia = vidomiSt.map((x) => `${s1[x]} : ${s2[x]}`).join(' = ');
  return {
    pytannia: `У трикутниках ${l1.join('')} і ${l2.join('')} ${[...kutiv, ...storin].join(', ')}. За якою ознакою ці трикутники подібні?`,
    malunok: podibniTrykutnyky({
      storony: s1,
      k: v / u,
      litery1: l1,
      litery2: l2,
      dugy: TRY.map((x) => rivniKuty.indexOf(x) + 1),
      pidpysySt1: TRY.map((x) => (vidomiSt.includes(x) ? sm(s1[x]) : undefined)),
      pidpysySt2: TRY.map((x) => (vidomiSt.includes(x) ? sm(s2[x]) : undefined)),
    }),
    vidpovid: OZNAKY[typ],
    varianty: OZNAKY,
    pidkazka: 'Що відомо про трикутники: лише кути, лише сторони чи і сторони, і кут?',
    rozviazok: [
      `Відомо, що два кути одного трикутника дорівнюють двом кутам другого. Цього досить — ${OZNAKY[0]}.`,
      `Відношення сторін однакові: ${vidnoshennia}. Рівні кути ${l1[i]} і ${l2[i]} лежать між цими сторонами, тож трикутники подібні ${OZNAKY[1]}.`,
      `Усі три відношення однакові: ${vidnoshennia}. Трикутники подібні ${OZNAKY[2]}.`,
    ][typ],
  };
}

/** Два рівні кути → подібні → невідома сторона з пропорції. */
function storonaZaKutamy(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  const { s1, s2, u, v } = para(r);
  const kuty = r.rizni(2, 0, 2).sort();
  const [i, j] = r.rizni(2, 0, 2); // i — пара відомих сторін, j — шукана сторона другого
  return {
    pytannia: `У трикутниках ${l1.join('')} і ${l2.join('')} ${kuty.map((x) => `∠${l1[x]} = ∠${l2[x]}`).join(', ')}. ${st(l1, i)} = ${sm(s1[i])}, ${st(l2, i)} = ${sm(s2[i])}, ${st(l1, j)} = ${sm(s1[j])}. Знайди ${st(l2, j)}.`,
    malunok: podibniTrykutnyky({
      storony: s1,
      k: v / u,
      litery1: l1,
      litery2: l2,
      dugy: TRY.map((x) => kuty.indexOf(x) + 1),
      pidpysySt1: TRY.map((x) => (x === i || x === j ? sm(s1[x]) : undefined)),
      pidpysySt2: TRY.map((x) => (x === i ? sm(s2[x]) : x === j ? '?' : undefined)),
    }),
    vidpovid: s2[j],
    odynytsi: 'см',
    pidkazka: `Два кути рівні, тож ${tr(l1)} ∼ ${tr(l2)}. Які сторони відповідні?`,
    rozviazok: `За двома кутами ${tr(l1)} ∼ ${tr(l2)}, тому ${st(l2, j)} : ${st(l1, j)} = ${st(l2, i)} : ${st(l1, i)}. ${st(l2, j)} дорівнює ${s1[j]} · ${s2[i]} : ${s1[i]} = ${s2[j]} см.`,
  };
}

/** Дві пропорційні сторони й рівний кут між ними → третя сторона. */
function tretiaStorona(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  const { s1, s2, u, v } = para(r);
  const i = r.chyslo(0, 2);
  const [a, b] = priKuti(i);
  const c = (i + 1) % 3; // сторона навпроти кута i
  return {
    pytannia: `У трикутниках ${l1.join('')} і ${l2.join('')} ∠${l1[i]} = ∠${l2[i]}, ${st(l1, a)} = ${sm(s1[a])}, ${st(l1, b)} = ${sm(s1[b])}, ${st(l2, a)} = ${sm(s2[a])}, ${st(l2, b)} = ${sm(s2[b])}, ${st(l1, c)} = ${sm(s1[c])}. Знайди ${st(l2, c)}.`,
    malunok: podibniTrykutnyky({
      storony: s1,
      k: v / u,
      litery1: l1,
      litery2: l2,
      dugy: TRY.map((x) => Number(x === i)),
      pidpysySt1: s1.map(sm),
      pidpysySt2: TRY.map((x) => (x === c ? '?' : sm(s2[x]))),
    }),
    vidpovid: s2[c],
    odynytsi: 'см',
    pidkazka: `Порівняй відношення ${st(l2, a)} : ${st(l1, a)} і ${st(l2, b)} : ${st(l1, b)}. Чи лежить рівний кут між цими сторонами?`,
    rozviazok: `${s2[a]} : ${s1[a]} = ${s2[b]} : ${s1[b]}, а кути ${l1[i]} і ${l2[i]} між цими сторонами рівні. Отже, ${tr(l1)} ∼ ${tr(l2)}, і ${st(l2, c)} дорівнює ${s1[c]} · ${s2[a]} : ${s1[a]} = ${s2[c]} см.`,
  };
}

/** MN ∥ AC: частини сторони BA у відношенні m : n, AC = (m + n)q, MN = mq. */
function zParalelnoiu(r: Vypadok) {
  for (;;) {
    const [m, n] = [r.chyslo(1, 5), r.chyslo(1, 5)];
    const [p, q] = [r.chyslo(1, 6), r.chyslo(1, 6)];
    const [BA, AC] = [(m + n) * p, (m + n) * q];
    if (nsd(m, n) !== 1 || Math.max(m, n) > 4 * Math.min(m, n) || Math.max(BA, AC) > 36 || BA < 6 || AC < 6) continue;
    if (Math.max(p, q) > 2 * Math.min(p, q)) continue; // сторони не надто різні: малюнок схожий на умову
    return { m, n, p, q, BM: m * p, MA: n * p, BA, MN: m * q, AC };
  }
}

function paralelnaPriama(r: Vypadok): TrenZavdannia {
  const { BM, MA, BA, MN, AC } = zParalelnoiu(r);
  const [A, B, C, M, N] = r.vybir(Z_PARALELNOIU);
  const shukaiemoMN = r.shans(0.65);
  return {
    pytannia: `Пряма ${M}${N} паралельна стороні ${A}${C} трикутника ${A}${B}${C} (${M} — на стороні ${A}${B}, ${N} — на стороні ${B}${C}). ${B}${M} = ${sm(BM)}, ${B}${A} = ${sm(BA)}, ${shukaiemoMN ? `${A}${C} = ${sm(AC)}` : `${M}${N} = ${sm(MN)}`}. Знайди ${shukaiemoMN ? M + N : A + C}.`,
    malunok: proportsiini({
      vyd: 'trykutnyk',
      a: [BM, MA],
      b: [BM, MA],
      pidpysyA: [sm(BM)],
      tsilaA: sm(BA),
      paralelni: shukaiemoMN ? ['?', sm(AC)] : [sm(MN), '?'],
      litery: [A, B, C, M, N],
    }),
    vidpovid: shukaiemoMN ? MN : AC,
    odynytsi: 'см',
    pidkazka: `Пряма ${M}${N} відтинає трикутник ${M}${B}${N}, подібний до трикутника ${A}${B}${C}. ${M}${N} відповідає ${A}${C}. А ${B}${M}?`,
    rozviazok: `${tr([M, B, N])} ∼ ${tr([A, B, C])}, тому ${M}${N} : ${A}${C} = ${B}${M} : ${B}${A}. ${
      shukaiemoMN ? `${M}${N} дорівнює ${AC} · ${BM} : ${BA} = ${MN} см.` : `${A}${C} дорівнює ${MN} · ${BA} : ${BM} = ${AC} см.`
    }`,
  };
}

// ——— Рівень 2 ———

/** Чи подібні за двома кутами: третій кут треба порахувати. */
function chyPodibniKuty(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  if (r.shans(0.35)) {
    const [l1, l2] = r.vybir(LITERY);
    const a = r.krim(20, 70, [45]);
    const b = tak ? 90 - a : r.krim(20, 70, [a, 90 - a]);
    return {
      pytannia: `У трикутниках ${l1.join('')} і ${l2.join('')} кути ${l1[2]} і ${l2[2]} прямі, ∠${l1[0]} = ${a}°, ∠${l2[1]} = ${b}°. Чи подібні ці трикутники?`,
      vidpovid: tak ? 'Так' : 'Ні',
      varianty: TN,
      pidkazka: `Знайди другий гострий кут трикутника ${l1.join('')}: гострі кути прямокутного трикутника разом дають 90°.`,
      rozviazok: `∠${l1[1]} дорівнює 90° − ${a}° = ${90 - a}°. ${
        tak ? `Стільки ж і ∠${l2[1]}, а ще в обох трикутників є прямий кут. Два кути рівні — подібні.` : `А ∠${l2[1]} = ${b}° — такого гострого кута в першому трикутнику немає. Не подібні.`
      }`,
    };
  }
  for (;;) {
    const [a, b] = [5 * r.chyslo(6, 20), 5 * r.chyslo(6, 20)];
    const c = 180 - a - b;
    if (c < 25 || new Set([a, b, c]).size < 3) continue;
    // У другому трикутнику показуємо кут a (чи b) і третій кут c, якого в умові про перший немає.
    const d = tak ? c : c + 5 * r.vybir([-2, -1, 1, 2]);
    if (!tak && (d < 20 || d === b || d === a || a + d > 150)) continue;
    const druhyi = r.shans() ? [a, d] : [d, a];
    return {
      pytannia: `Два кути одного трикутника — ${a}° і ${b}°, другого — ${druhyi[0]}° і ${druhyi[1]}°. Чи подібні ці трикутники?`,
      vidpovid: tak ? 'Так' : 'Ні',
      varianty: TN,
      pidkazka: 'Кути в умові — ще не всі. Знайди третій кут першого трикутника.',
      rozviazok: `Третій кут першого трикутника: 180° − ${a}° − ${b}° = ${c}°. ${
        tak ? `Отже, в обох є кути ${a}° і ${c}°. Подібні за двома кутами.` : `Кута ${d}° в першому трикутнику немає. Не подібні.`
      }`,
    };
  }
}

/** Дві сторони пропорційні, один кут рівний. Чи лежить він МІЖ цими сторонами? */
function kutMizhStoronamy(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  for (;;) {
    const [l1, l2] = r.vybir(LITERY);
    const { s1, s2, u, v } = para(r);
    const i = r.chyslo(0, 2);
    const [a, b] = priKuti(i);
    const c = (i + 1) % 3; // навпроти кута i
    // «Ні»: кут i, сторона при ньому (p) і сторона навпроти (c). Коли c < p, є ще один трикутник іншої форми з такими
    // самими даними (крім випадку, коли кут навпроти p прямий), тож стверджувати подібність справді не можна.
    const p = r.vybir([a, b]);
    const reshta = p === a ? b : a;
    if (!tak && (s1[c] >= s1[p] || Math.abs(s1[p] ** 2 - s1[c] ** 2 - s1[reshta] ** 2) < 1e-9)) continue;
    const dani = tak ? [a, b] : [p, c];
    return {
      pytannia: `У трикутниках ${l1.join('')} і ${l2.join('')} ∠${l1[i]} = ∠${l2[i]}, ${dani.map((x) => `${st(l1, x)} = ${sm(s1[x])}`).join(', ')}, ${dani.map((x) => `${st(l2, x)} = ${sm(s2[x])}`).join(', ')}. Чи досить цього, щоб стверджувати, що трикутники подібні?`,
      malunok: podibniTrykutnyky({
        storony: s1,
        k: v / u,
        litery1: l1,
        litery2: l2,
        dugy: TRY.map((x) => Number(x === i)),
        pidpysySt1: TRY.map((x) => (dani.includes(x) ? sm(s1[x]) : undefined)),
        pidpysySt2: TRY.map((x) => (dani.includes(x) ? sm(s2[x]) : undefined)),
      }),
      vidpovid: tak ? 'Так' : 'Ні',
      varianty: TN,
      pidkazka: `Перевір дві речі: чи пропорційні сторони і чи лежить кут ${l1[i]} між сторонами ${st(l1, dani[0])} і ${st(l1, dani[1])}.`,
      rozviazok: `${s1[dani[0]]} : ${s2[dani[0]]} = ${s1[dani[1]]} : ${s2[dani[1]]} — сторони пропорційні. ${
        tak
          ? `Кут ${l1[i]} лежить між ними. Цього досить: трикутники подібні за двома сторонами і кутом між ними.`
          : `Але кут ${l1[i]} лежить не між ними, а навпроти сторони ${st(l1, c)}. З такими даними бувають трикутники різної форми, тож не досить.`
      }`,
    };
  }
}

/** MN ∥ AC, відомі частини BM і MA: у пропорцію треба взяти всю сторону BA. */
function vidtynaieChastyny(r: Vypadok): TrenZavdannia {
  const { BM, MA, BA, MN, AC } = zParalelnoiu(r);
  const [A, B, C, M, N] = r.vybir(Z_PARALELNOIU);
  const shukaiemoMN = r.shans(0.6);
  return {
    pytannia: `У трикутнику ${A}${B}${C} точка ${M} лежить на стороні ${A}${B}, точка ${N} — на стороні ${B}${C}, ${M}${N} ∥ ${A}${C}. ${B}${M} = ${sm(BM)}, ${M}${A} = ${sm(MA)}, ${shukaiemoMN ? `${A}${C} = ${sm(AC)}` : `${M}${N} = ${sm(MN)}`}. Знайди ${shukaiemoMN ? M + N : A + C}.`,
    malunok: proportsiini({
      vyd: 'trykutnyk',
      a: [BM, MA],
      b: [BM, MA],
      pidpysyA: [sm(BM), sm(MA)],
      paralelni: shukaiemoMN ? ['?', sm(AC)] : [sm(MN), '?'],
      litery: [A, B, C, M, N],
    }),
    vidpovid: shukaiemoMN ? MN : AC,
    odynytsi: 'см',
    pidkazka: `Подібні трикутники — ${M}${B}${N} і ${A}${B}${C}. Стороні ${B}${M} відповідає вся сторона ${B}${A}, а не відрізок ${M}${A}.`,
    rozviazok: `Уся сторона ${B}${A} дорівнює ${BM} + ${MA} = ${BA} см. ${M}${N} : ${A}${C} = ${B}${M} : ${B}${A}. ${
      shukaiemoMN ? `${M}${N} дорівнює ${AC} · ${BM} : ${BA} = ${MN} см.` : `${A}${C} дорівнює ${MN} · ${BA} : ${BM} = ${AC} см.`
    }`,
  };
}

/** Якою має бути сторона, щоб трикутники були подібні за двома сторонами і кутом між ними. */
function shchobPodibni(r: Vypadok): TrenZavdannia {
  const [l1, l2] = r.vybir(LITERY);
  const { s1, s2 } = para(r);
  const i = r.chyslo(0, 2);
  const [a, b] = r.peremishaty(priKuti(i));
  return {
    pytannia: `У трикутниках ${l1.join('')} і ${l2.join('')} ∠${l1[i]} = ∠${l2[i]}, ${st(l1, a)} = ${sm(s1[a])}, ${st(l1, b)} = ${sm(s1[b])}, ${st(l2, a)} = ${sm(s2[a])}. Якою має бути сторона ${st(l2, b)}, щоб ${tr(l1)} ∼ ${tr(l2)}?`,
    vidpovid: s2[b],
    odynytsi: 'см',
    pidkazka: `Рівний кут уже є. Залишилося, щоб сторони, між якими він лежить, були пропорційні: ${st(l1, a)} : ${st(l2, a)} = ${st(l1, b)} : ${st(l2, b)}.`,
    rozviazok: `Потрібно, щоб ${st(l2, b)} : ${st(l1, b)} = ${st(l2, a)} : ${st(l1, a)}. ${st(l2, b)} дорівнює ${s1[b]} · ${s2[a]} : ${s1[a]} = ${s2[b]} см.`,
  };
}

/** Три сторони впереміш: котрий трикутник подібний? Пастки — «додали однаково» і «пропорційні лише дві сторони». */
function tryStorony(r: Vypadok): TrenZavdannia {
  for (;;) {
    const { s1, s2, v } = para(r, 30);
    const [a, b] = [s1, s2].map((t) => [...t].sort((x, y) => x - y));
    const dodaly = a.map((x) => x + Math.abs(b[0] - a[0])); // до кожної сторони додали те саме число
    const j = r.chyslo(1, 2); // пропорційні лише дві сторони, а ця — ні
    const dvi = b.map((x, i) => (i === j ? x + r.vybir([-1, 1, 2]) * Math.max(1, Math.round(v / 2)) : x)).sort((x, y) => x - y);
    const podibnyi = (t: number[]) => t[0] * a[1] === t[1] * a[0] && t[0] * a[2] === t[2] * a[0];
    if ([dodaly, dvi].some((t) => t[0] + t[1] <= t[2] || podibnyi(t)) || dodaly.join() === dvi.join()) continue;
    const zapys = (t: number[]) => r.peremishaty(t).map(sm).join(', ');
    const spysok = r.peremishaty([b, dodaly, dvi]);
    return {
      pytannia: `Сторони трикутника — ${zapys(a)}. Який з трикутників подібний до нього?\n${spysok.map((t, i) => `${ABV[i]}) ${zapys(t)}`).join('\n')}`,
      vidpovid: ABV[spysok.indexOf(b)],
      varianty: ABV,
      pidkazka: 'Випиши сторони кожного трикутника від найменшої до найбільшої. Потім поділи найменшу на найменшу, середню на середню, найбільшу на найбільшу.',
      rozviazok: `За зростанням: ${a.join(', ')} і ${b.join(', ')}. Усі три відношення однакові: ${b.map((x, i) => `${x} : ${a[i]}`).join(' = ')}. Подібні за трьома сторонами.`,
    };
  }
}

// ——— Рівень 3 ———

/** Трапеція: діагоналі ділять одна одну на відрізки, пропорційні основам. */
function diahonaliTrapetsii(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, n] = [r.chyslo(1, 5), r.chyslo(2, 7)];
    const [p, q] = [r.chyslo(1, 6), r.chyslo(1, 6)];
    const [bc, ad, mala, velyka] = [m * p, n * p, m * q, n * q];
    if (m >= n || nsd(m, n) !== 1 || n > 3 * m || ad > 30 || bc < 4 || velyka > 24 || mala < 3) continue;
    if (mala < 0.55 * bc || mala > 1.3 * bc) continue; // діагоналі не надто короткі й не надто довгі
    const cherezB = r.shans(); // діагональ BD (O між B і D) чи AC (O між C і A)
    const [verkh, nyz, tsila] = cherezB ? ['BO', 'OD', 'BD'] : ['CO', 'OA', 'AC'];
    const typ = r.chyslo(1, 4);
    const vidn = p === 1 ? `${m} : ${n}` : `${bc} : ${ad} = ${m} : ${n}`;
    const chastka = Math.min(0.72, Math.max(0.42, m / n));
    const tochky: P[] = [[0, 1], [0.34, 0], [0.34 + 1.7 * chastka, 0], [1.7, 1]];
    const mal = (o: { bc?: string; ad?: string; v?: string; n?: string }) =>
      chotyrykutnyk({
        tochky,
        peretyn: 'O',
        podibni: true,
        strilky: [0, 1, 0, 1],
        storony: [undefined, o.bc, undefined, o.ad],
        pidpysyDiahonalei: cherezB ? [undefined, undefined, o.v, o.n] : [o.n, o.v],
        W: 300,
        H: 210,
      });
    const pochatok = 'ABCD — трапеція з основами AD і BC, її діагоналі перетинаються в точці O.';
    const podibni = '△BOC ∼ △DOA: кути при O вертикальні, а кути при основах різносторонні.';
    const pidkazka = 'Трикутники BOC і DOA подібні за двома кутами. BC відповідає AD.';
    if (typ === 1)
      return {
        pytannia: `${pochatok} BC = ${sm(bc)}, AD = ${sm(ad)}, ${verkh} = ${sm(mala)}. Знайди ${nyz}.`,
        malunok: mal({ bc: sm(bc), ad: sm(ad), v: sm(mala), n: '?' }),
        vidpovid: velyka,
        odynytsi: 'см',
        pidkazka,
        rozviazok: `${podibni} ${nyz} : ${verkh} = AD : BC. ${nyz} дорівнює ${mala} · ${ad} : ${bc} = ${velyka} см.`,
      };
    if (typ === 2)
      return {
        pytannia: `${pochatok} BC = ${sm(bc)}, AD = ${sm(ad)}, ${nyz} = ${sm(velyka)}. Знайди ${verkh}.`,
        malunok: mal({ bc: sm(bc), ad: sm(ad), v: '?', n: sm(velyka) }),
        vidpovid: mala,
        odynytsi: 'см',
        pidkazka,
        rozviazok: `${podibni} ${verkh} : ${nyz} = BC : AD. ${verkh} дорівнює ${velyka} · ${bc} : ${ad} = ${mala} см.`,
      };
    if (typ === 3)
      return {
        pytannia: `${pochatok} ${verkh} = ${sm(mala)}, ${nyz} = ${sm(velyka)}, BC = ${sm(bc)}. Знайди основу AD.`,
        malunok: mal({ bc: sm(bc), ad: '?', v: sm(mala), n: sm(velyka) }),
        vidpovid: ad,
        odynytsi: 'см',
        pidkazka,
        rozviazok: `${podibni} AD : BC = ${nyz} : ${verkh}. AD дорівнює ${bc} · ${velyka} : ${mala} = ${ad} см.`,
      };
    return {
      pytannia: `${pochatok} BC = ${sm(bc)}, AD = ${sm(ad)}, уся діагональ ${tsila} = ${sm(mala + velyka)}. Знайди ${verkh}.`,
      malunok: mal({ bc: sm(bc), ad: sm(ad), v: '?' }),
      vidpovid: mala,
      odynytsi: 'см',
      pidkazka: `${pidkazka} У якому відношенні точка O ділить діагональ ${tsila}?`,
      rozviazok: `${podibni} ${verkh} : ${nyz} = BC : AD = ${vidn}. Усього ${m} + ${n} = ${skilky(m + n, 'частина', 'частини', 'частин')}, одна дорівнює ${mala + velyka} : ${m + n} = ${q} см. ${verkh} дорівнює ${m} · ${q} = ${mala} см.`,
    };
  }
}

/** Називний і знахідний відмінок. */
const LINII = [
  ['Висота', 'висоту'],
  ['Медіана', 'медіану'],
  ['Бісектриса', 'бісектрису'],
];
/** Відповідні висоти, медіани, бісектриси подібних трикутників відносяться як сторони. */
function vidpovidniLinii(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [l1, l2] = r.vybir(LITERY);
    const { s1, s2, u, v } = para(r);
    const x = r.chyslo(1, 6);
    const [h1, h2] = [u * x, v * x];
    const i = r.chyslo(0, 2);
    const j = (i + 2) % 3; // вершина навпроти сторони i
    if (h1 === s1[i] || h1 < 0.45 * s1[i] || h1 > 1.2 * s1[i]) continue; // лінія співмірна зі стороною
    const [nazva, znahidnyi] = r.vybir(LINII);
    return {
      pytannia: `${tr(l1)} ∼ ${tr(l2)}, ${st(l1, i)} = ${sm(s1[i])}, ${st(l2, i)} = ${sm(s2[i])}. ${nazva} трикутника ${l1.join('')}, проведена з вершини ${l1[j]}, дорівнює ${sm(h1)}. Знайди ${znahidnyi} трикутника ${l2.join('')}, проведену з вершини ${l2[j]}.`,
      vidpovid: h2,
      odynytsi: 'см',
      pidkazka: 'Другий трикутник — збільшена або зменшена копія першого. У скільки разів змінилися сторони, у стільки ж — і відповідні лінії.',
      rozviazok: `Відповідні лінії подібних трикутників відносяться так само, як сторони: ${s2[i]} : ${s1[i]}. Довжина дорівнює ${h1} · ${s2[i]} : ${s1[i]} = ${h2} см.`,
    };
  }
}

/** Однаковий нахил — подібні прямокутні трикутники: довжини похилої частини (у см) і відношення висоти до довжини. */
interface Nakhyl {
  umova: (l: string, h: string) => string;
  pytDovzh: (h: string) => string;
  pytVys: (l: string) => string;
  dovzhyny: number[];
  chast: [number, number];
}
const NAKHYLY: Nakhyl[] = [
  {
    // Пандус: підйом 1 : 12 (похила частина — у 12 разів довша за висоту).
    umova: (l, h) => `Пандус завдовжки ${l} піднімається на ${h}.`,
    pytDovzh: (h) => `Другий пандус має такий самий нахил і піднімається на ${h}. Яка його довжина в метрах?`,
    pytVys: (l) => `Другий пандус має такий самий нахил, а його довжина — ${l}. На скільки метрів він піднімається?`,
    dovzhyny: [240, 360, 480, 600, 720, 840, 960],
    chast: [1, 12],
  },
  {
    // Драбина під безпечним кутом ≈ 74°: 2,5 м дістає до 2,4 м.
    umova: (l, h) => `Драбина завдовжки ${l}, приставлена до стіни, дістає до висоти ${h}.`,
    pytDovzh: (h) => `Другу драбину приставили під таким самим кутом, і вона дістає до висоти ${h}. Яка її довжина в метрах?`,
    pytVys: (l) => `Другу драбину, завдовжки ${l}, приставили під таким самим кутом. До якої висоти в метрах вона дістане?`,
    dovzhyny: [250, 500, 750],
    chast: [24, 25],
  },
  {
    // Ескалатор: нахил 30°, висота підйому — половина довжини.
    umova: (l, h) => `Ескалатор завдовжки ${l} піднімає пасажирів на ${h}.`,
    pytDovzh: (h) => `Другий ескалатор має такий самий нахил і піднімає на ${h}. Яка його довжина в метрах?`,
    pytVys: (l) => `Другий ескалатор має такий самий нахил, а його довжина — ${l}. На скільки метрів він піднімає?`,
    dovzhyny: [1200, 1600, 2000, 2400, 3000, 4000, 5000],
    chast: [1, 2],
  },
  {
    // Гірка: висота — 3/5 довжини.
    umova: (l, h) => `Дитяча гірка завдовжки ${l} має висоту ${h}.`,
    pytDovzh: (h) => `Друга гірка має такий самий нахил і висоту ${h}. Яка її довжина в метрах?`,
    pytVys: (l) => `Друга гірка має такий самий нахил, а її довжина — ${l}. Яка її висота в метрах?`,
    dovzhyny: [150, 200, 250, 300, 350, 400, 450],
    chast: [3, 5],
  },
];
function odnakovyiNakhyl(r: Vypadok): TrenZavdannia {
  const n = r.vybir(NAKHYLY);
  const [l1, l2] = r.peremishaty(n.dovzhyny);
  const [h1, h2] = [l1, l2].map((l) => (l * n.chast[0]) / n.chast[1]);
  const m = (x: number) => `${des(x, 2)} м`;
  const dovzh = r.shans();
  const poiasn = 'Нахил однаковий, і в обох трикутниках є прямий кут, тож вони подібні за двома кутами.';
  return {
    pytannia: `${n.umova(m(l1), m(h1))} ${dovzh ? n.pytDovzh(m(h2)) : n.pytVys(m(l2))}`,
    vidpovid: des(dovzh ? l2 : h2, 2),
    odynytsi: 'м',
    pidkazka: 'Похила лінія, висота й підлога утворюють прямокутний трикутник. Нахил однаковий — які кути в цих трикутників рівні?',
    rozviazok: `${poiasn} ${
      dovzh ? `Довжина дорівнює ${des(l1, 2)} · ${des(h2, 2)} : ${des(h1, 2)} = ${des(l2, 2)} м.` : `Висота дорівнює ${des(h1, 2)} · ${des(l2, 2)} : ${des(l1, 2)} = ${des(h2, 2)} м.`
    }`,
  };
}

/** MN ∥ AC, відомі MN, AC і частина MA: рівняння x : (x + MA) = MN : AC. */
function rivnianniaZParalelnoiu(r: Vypadok): TrenZavdannia {
  const { m, n, BM, MA, MN, AC } = zParalelnoiu(r);
  const [A, B, C, M, N] = r.vybir(Z_PARALELNOIU);
  // Добутки навхрест: (m + n)x = m(x + MA), звідки nx = m · MA.
  const navkhrest = `${m + n}x = ${m === 1 ? `x + ${MA}` : `${m} · (x + ${MA})`}, ${n === 1 ? '' : `${n}x = ${m * MA}, `}x = ${BM}.`;
  return {
    pytannia: `У трикутнику ${A}${B}${C} точка ${M} лежить на стороні ${A}${B}, точка ${N} — на стороні ${B}${C}, ${M}${N} ∥ ${A}${C}. ${M}${N} = ${sm(MN)}, ${A}${C} = ${sm(AC)}, ${M}${A} = ${sm(MA)}. Знайди ${B}${M}.`,
    malunok: proportsiini({
      vyd: 'trykutnyk',
      a: [BM, MA],
      b: [BM, MA],
      pidpysyA: ['?', sm(MA)],
      paralelni: [sm(MN), sm(AC)],
      litery: [A, B, C, M, N],
    }),
    vidpovid: BM,
    odynytsi: 'см',
    pidkazka: `Познач ${B}${M} через x. Тоді вся сторона ${B}${A} — це x + ${MA}.`,
    rozviazok: `Нехай ${B}${M} = x, тоді ${B}${A} = x + ${MA}. ${tr([M, B, N])} ∼ ${tr([A, B, C])}, тому x : (x + ${MA}) = ${MN} : ${AC}${MN === m ? '' : `, тобто ${m} : ${m + n}`}. ${navkhrest} ${B}${M} = ${BM} см.`,
  };
}

/** ∠ACD = ∠B, кут A спільний: △ACD ∼ △ABC, тож AC² = AB · AD. */
function spilnyiKutA(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [m, n] = [r.chyslo(1, 5), r.chyslo(2, 6)];
    const t = r.chyslo(1, 4);
    const [ad, ac, ab] = [m * m * t, m * n * t, n * n * t];
    if (m >= n || nsd(m, n) !== 1 || m / n < 0.45 || m / n > 0.85 || ab > 40 || ad < 2) continue;
    const bc = ab * (0.55 + 0.25 * (m / n)); // лише для малюнка
    const [A, B, C, D] = r.vybir([
      ['A', 'B', 'C', 'D'],
      ['K', 'M', 'N', 'P'],
      ['P', 'R', 'T', 'E'],
    ] as [string, string, string, string][]);
    const typ = r.chyslo(1, 3);
    const pochatok = `Точка ${D} лежить на стороні ${A}${B} трикутника ${A}${B}${C}, ∠${A}${C}${D} = ∠${B}.`;
    const podibni = `Кут ${A} спільний, ∠${A}${C}${D} = ∠${B}, тож ${tr([A, C, D])} ∼ ${tr([A, B, C])}, і ${A}${D} : ${A}${C} = ${A}${C} : ${A}${B}.`;
    const pidkazka = `У трикутників ${A}${C}${D} і ${A}${B}${C} кут ${A} спільний. Випиши відповідні сторони за рівними кутами.`;
    if (typ === 1)
      return {
        pytannia: `${pochatok} ${A}${D} = ${sm(ad)}, ${A}${B} = ${sm(ab)}. Знайди ${A}${C}.`,
        malunok: spilnyiKut({ ab, ac, bc, litery: [A, B, C, D], pidpysy: { AD: sm(ad), AB: sm(ab), AC: '?' } }),
        vidpovid: ac,
        odynytsi: 'см',
        pidkazka,
        rozviazok: `${podibni} Добуток крайніх дорівнює добутку середніх: ${A}${C}² дорівнює ${ad} · ${ab} = ${ad * ab}, $\\sqrt{${ad * ab}} = ${ac}$, тож ${A}${C} = ${ac} см.`,
      };
    if (typ === 2)
      return {
        pytannia: `${pochatok} ${A}${D} = ${sm(ad)}, ${A}${C} = ${sm(ac)}. Знайди ${A}${B}.`,
        malunok: spilnyiKut({ ab, ac, bc, litery: [A, B, C, D], pidpysy: { AD: sm(ad), AB: '?', AC: sm(ac) } }),
        vidpovid: ab,
        odynytsi: 'см',
        pidkazka,
        rozviazok: `${podibni} ${A}${B} дорівнює ${ac} · ${ac} : ${ad} = ${ab} см.`,
      };
    return {
      pytannia: `${pochatok} ${A}${C} = ${sm(ac)}, ${A}${B} = ${sm(ab)}. Знайди ${A}${D}.`,
      malunok: spilnyiKut({ ab, ac, bc, litery: [A, B, C, D], pidpysy: { AD: '?', AB: sm(ab), AC: sm(ac) } }),
      vidpovid: ad,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${podibni} ${A}${D} дорівнює ${ac} · ${ac} : ${ab} = ${ad} см.`,
    };
  }
}

export default {
  rivni: ['яка ознака, невідома сторона, паралельна пряма', 'пастки: третій кут, кут не між сторонами, вся сторона', 'трапеція, висоти, однаковий нахил, рівняння'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakaOznaka, storonaZaKutamy, tretiaStorona, paralelnaPriama])(r);
    if (riven === 2) return r.vybir([chyPodibniKuty, kutMizhStoronamy, vidtynaieChastyny, vidtynaieChastyny, shchobPodibni, tryStorony])(r);
    return r.vybir([diahonaliTrapetsii, vidpovidniLinii, odnakovyiNakhyl, rivnianniaZParalelnoiu, spilnyiKutA])(r);
  },
} satisfies Henerator;
