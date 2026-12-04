// Випадкова подія, частота і ймовірність (Істер, алгебра 9, § 23): вид події, частота n(A) і відносна частота n(A)/n,
// подія «не A», кількість дослідів за частотою, статистична ймовірність і приблизна кількість подій у новій серії,
// кілька серій разом, прогноз за вибіркою, хто влучніший.
import { ch, des, dviOsoby, rid, rivnyiDrib, skilky, tch, tdes, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

/** k/n, де n = 2ᵃ·5ᵇ, як скінченний десятковий дріб: [текст «0,35», TeX «0{,}35»]. */
function desDrib(k: number, n: number): [string, string] {
  for (let d = 0; d <= 6; d++) {
    const c = k * 10 ** d;
    if (c % n === 0) return [des(c / n, d), tdes(c / n, d)];
  }
  throw new Error(`desDrib: ${k}/${n} — нескінченний дріб`);
}

const KILKOSTI = [20, 25, 40, 50, 80, 100, 125, 200, 250, 400, 500, 1000];

interface Sytuatsiia {
  doslid: (n: number) => string; // «Монету підкинули 200 разів.»
  stalosia: (k: number) => string; // «Герб випав 96 разів.»
  podiia: string; // «випадіння герба»
  ne: string; // протилежна подія: «випадіння числа»
  skilkyPodii: string; // «Скільки разів випав герб?»
  skilkyDoslidiv: string; // «Скільки разів підкидали монету?»
  p: [number, number]; // правдоподібні межі відносної частоти
}

const raz = (n: number) => skilky(n, 'раз', 'рази', 'разів');

const SYTUATSII: Sytuatsiia[] = [
  {
    doslid: (n) => `Монету підкинули ${raz(n)}.`,
    stalosia: (k) => `Герб випав ${raz(k)}.`,
    podiia: 'випав герб',
    ne: 'випало число',
    skilkyPodii: 'Скільки разів випав герб?',
    skilkyDoslidiv: 'Скільки разів підкидали монету?',
    p: [0.4, 0.6],
  },
  {
    doslid: (n) => `Гральний кубик підкинули ${raz(n)}.`,
    stalosia: (k) => `Шістка випала ${raz(k)}.`,
    podiia: 'випала шістка',
    ne: 'шістка не випала',
    skilkyPodii: 'Скільки разів випала шістка?',
    skilkyDoslidiv: 'Скільки разів підкидали кубик?',
    p: [0.12, 0.22],
  },
  {
    doslid: (n) => `Баскетболістка на тренуванні зробила ${skilky(n, 'штрафний кидок', 'штрафні кидки', 'штрафних кидків')}.`,
    stalosia: (k) => `Влучних кидків — ${k}.`,
    podiia: 'кидок влучний',
    ne: 'кидок невлучний',
    skilkyPodii: 'Скільки було влучних кидків?',
    skilkyDoslidiv: 'Скільки всього кидків вона зробила?',
    p: [0.6, 0.92],
  },
  {
    doslid: (n) => `Посіяли ${skilky(n, 'насінину', 'насінини', 'насінин')} огірків.`,
    stalosia: (k) => `Зійшло насінин: ${k}.`,
    podiia: 'насінина зійшла',
    ne: 'насінина не зійшла',
    skilkyPodii: 'Скільки насінин зійшло?',
    skilkyDoslidiv: 'Скільки насінин посіяли?',
    p: [0.7, 0.97],
  },
  {
    doslid: (n) => `На заводі перевірили ${skilky(n, 'деталь', 'деталі', 'деталей')}.`,
    stalosia: (k) => `Бракованих деталей: ${k}.`,
    podiia: 'деталь бракована',
    ne: 'деталь якісна',
    skilkyPodii: 'Скільки бракованих деталей виявили?',
    skilkyDoslidiv: 'Скільки деталей перевірили?',
    p: [0.01, 0.06],
  },
  {
    doslid: (n) => `Лучниця зробила ${skilky(n, 'постріл', 'постріли', 'пострілів')} по мішені.`,
    stalosia: (k) => `Влучних — ${k}.`,
    podiia: 'постріл влучний',
    ne: 'промах',
    skilkyPodii: 'Скільки було влучних пострілів?',
    skilkyDoslidiv: 'Скільки всього пострілів вона зробила?',
    p: [0.55, 0.9],
  },
];

function vybirka(r: Vypadok, s: Sytuatsiia, nVid = 0) {
  for (;;) {
    const n = r.vybir(KILKOSTI.filter((v) => v >= nVid));
    const vid = Math.max(1, Math.ceil(n * s.p[0]));
    const do_ = Math.min(n - 1, Math.floor(n * s.p[1]));
    if (vid > do_) continue;
    return [n, r.chyslo(vid, do_)];
  }
}

// ——— Рівень 1 ———

function vidnosna(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SYTUATSII);
  const [n, k] = vybirka(r, s);
  const [w, tw] = desDrib(k, n);
  return {
    pytannia: `${s.doslid(n)} ${s.stalosia(k)} Знайди відносну частоту події «${s.podiia}» (десятковим дробом).`,
    vidpovid: w,
    perevirka: rivnyiDrib(k, n),
    pidkazka: 'Відносна частота — це частота події (скільки разів вона відбулася), поділена на кількість усіх дослідів.',
    rozviazok: `Частота $n(A) = ${k}$, дослідів $n = ${n}$. Відносна частота $\\frac{${k}}{${n}} = ${tw}$.`,
  };
}

function chastotaZW(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SYTUATSII);
  const [n, k] = vybirka(r, s);
  const [w, tw] = desDrib(k, n);
  return {
    pytannia: `${s.doslid(n)} Відносна частота події «${s.podiia}» дорівнює ${w}. ${s.skilkyPodii}`,
    vidpovid: k,
    pidkazka: 'Відносна частота = частота : кількість дослідів. Отже, частота = відносна частота · кількість дослідів.',
    rozviazok: `$n(A) = ${tw} \\cdot ${n} = ${k}$.`,
  };
}

const VYDY = ['випадкова', 'вірогідна', 'неможлива'];
const PODII: [string, string, string][] = [
  ['під час підкидання грального кубика випаде 6 очок', 'випадкова', 'Може випасти 6, а може — інше число.'],
  ['вода, нагріта за нормального тиску до 100 °C, закипить', 'вірогідна', 'Це закономірність, вона виконується завжди.'],
  ['наступним днем після 1 березня буде 2 березня', 'вірогідна', 'Так буває щороку.'],
  ['сума очок на двох гральних кубиках буде більшою за 12', 'неможлива', 'Найбільша сума — 6 + 6 = 12.'],
  ['день народження людини, яку зустріли, — 31 червня', 'неможлива', 'У червні 30 днів, 31 червня не буває.'],
  ['день народження людини, яку зустріли, — 30 червня', 'випадкова', 'Може бути, а може й ні.'],
  ['прізвище навмання вибраного дев\'ятикласника починається з букви «А»', 'випадкова', 'Буває, а буває й інакше.'],
  ['довжина кола радіуса 5 см дорівнює 10π см', 'вірогідна', 'Довжина кола 2πr = 2π · 5 = 10π (см) — завжди.'],
  ['на гральному кубику випаде кількість очок, кратна 11', 'неможлива', 'На кубику від 1 до 6 очок, жодне не кратне 11.'],
  ['трицифрове число, складене з цифр 7, 8, 9, буде більшим за 600', 'вірогідна', 'Перша цифра щонайменше 7, тож число більше за 700.'],
  ['двоцифрове число, складене з цифр 1 і 2, ділиться на 10', 'неможлива', 'Число, кратне 10, закінчується нулем, а нуля серед цифр немає.'],
  ['у навмання вибраному місяці більше ніж 31 день', 'неможлива', 'У місяці щонайбільше 31 день.'],
  ['з коробки із зеленими й чорними кульками навмання вийняли зелену', 'випадкова', 'Можна вийняти й чорну.'],
  ['поїзд «Харків — Львів» запізниться', 'випадкова', 'Поїзд може запізнитися, а може прийти вчасно.'],
  ['наступним днем після понеділка буде неділя', 'неможлива', 'Після понеділка завжди вівторок.'],
  ['баскетболіст влучить зі штрафного кидка', 'випадкова', 'Навіть найкращі гравці іноді не влучають.'],
  ['навмання назване двоцифрове число менше за 100', 'вірогідна', 'Найбільше двоцифрове число — 99.'],
  ['навмання вибраний учень класу народився в лютому', 'випадкова', 'Може народитися в лютому, а може — в іншому місяці.'],
];

function vyd(r: Vypadok): TrenZavdannia {
  const [p, v, poiasnennia] = r.vybir(PODII);
  return {
    pytannia: `Яка це подія: «${p}»?`,
    vidpovid: v,
    varianty: VYDY,
    pidkazka: 'Може відбутися, а може й ні — випадкова. Відбудеться обов\'язково — вірогідна. Не відбудеться ніколи — неможлива.',
    rozviazok: `${poiasnennia} Подія ${v}.`,
  };
}

// ——— Рівень 2 ———

function protylezhna(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SYTUATSII);
  const [n, k] = vybirka(r, s);
  const [w, tw] = desDrib(n - k, n);
  return {
    pytannia: `${s.doslid(n)} ${s.stalosia(k)} Знайди відносну частоту події «${s.ne}» (десятковим дробом).`,
    vidpovid: w,
    perevirka: rivnyiDrib(n - k, n),
    pidkazka: `Спершу порахуй, скільки разів подія «${s.ne}» відбулася: від усіх дослідів відніми ${k}.`,
    rozviazok: `Подія «${s.ne}» відбулася ${n} − ${k} = ${n - k} ${raz(n - k).split(' ')[1]}. Відносна частота $\\frac{${n - k}}{${n}} = ${tw}$.`,
  };
}

function kilkistDoslidiv(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SYTUATSII);
  const [n, k] = vybirka(r, s);
  const [w, tw] = desDrib(k, n);
  return {
    pytannia: `${s.stalosia(k)} Відносна частота події «${s.podiia}» — ${w}. ${s.skilkyDoslidiv}`,
    vidpovid: n,
    pidkazka: `Відносна частота = ${k} : n. Отже, n = ${k} : ${w}.`,
    rozviazok: `$n = ${k} : ${tw} = ${n}$. Перевірка: $\\frac{${k}}{${n}} = ${tw}$ ✓`,
  };
}

/** Відома ймовірність (як відносна частота великої серії) — скільки приблизно разів подія відбудеться в N дослідах. */
function ochikuvane(r: Vypadok): TrenZavdannia {
  for (;;) {
    const s = r.vybir(SYTUATSII.filter((v) => v.p[0] >= 0.1));
    const znakiv = r.vybir([2, 2, 3]);
    const pc = r.chyslo(Math.ceil(s.p[0] * 10 ** znakiv), Math.floor(s.p[1] * 10 ** znakiv));
    if (pc % 10 === 0 && znakiv === 3) continue;
    const N = r.vybir([20, 30, 40, 50, 60, 80, 120, 150, 300]);
    const tochno = pc * N; // · 10^-znakiv
    const ost = tochno % 10 ** znakiv;
    if (ost === 0 || ost === 10 ** znakiv / 2) continue;
    const x = Math.round(tochno / 10 ** znakiv);
    const p = des(pc, znakiv);
    const kontekst = s.podiia;
    return {
      pytannia: `Після багатьох дослідів встановили, що статистична ймовірність події «${kontekst}» дорівнює ${p}. Скільки приблизно разів ця подія відбудеться в серії з ${N} таких дослідів? Округли до цілих.`,
      vidpovid: x,
      pidkazka: `Відносна частота в серії приблизно дорівнює ймовірності: x : ${N} ≈ ${p}.`,
      rozviazok: `$x \\approx ${tdes(pc, znakiv)} \\cdot ${N} = ${tdes(tochno, znakiv)}$, тобто приблизно ${x}.`,
    };
  }
}

// ——— Рівень 3 ———

/** Кілька серій однакової довжини: відносна частота за всіма серіями разом. */
function serii(r: Vypadok): TrenZavdannia {
  const m = r.vybir([20, 40, 50, 100]);
  const kilkist = r.chyslo(4, 5); // 3 серії дали б знаменник із множником 3
  const herby = Array.from({ length: kilkist }, () => r.chyslo(Math.round(m * 0.4), Math.round(m * 0.6)));
  const suma = herby.reduce((a, b) => a + b, 0);
  const [w, tw] = desDrib(suma, m * kilkist);
  return {
    pytannia: `Монету підкидали ${kilkist === 5 ? "п'ятьма" : 'чотирма'} серіями по ${m} разів. Герб випадав у серіях ${herby.join(', ')} разів. Знайди відносну частоту випадіння герба за всіма серіями разом (десятковим дробом).`,
    vidpovid: w,
    perevirka: rivnyiDrib(suma, m * kilkist),
    pidkazka: 'Склади всі серії в один дослід: додай кількості гербів і кількості підкидань.',
    rozviazok: `Гербів: ${herby.join(' + ')} = ${suma}; підкидань: ${m} · ${kilkist} = ${m * kilkist}. $\\frac{${suma}}{${m * kilkist}} = ${tw}$.`,
  };
}

/** Прогноз за вибіркою: частка бракованих у перевіреній партії → у великій партії. */
function prohnoz(r: Vypadok): TrenZavdannia {
  for (;;) {
    const s = r.vybir(SYTUATSII.slice(3, 5));
    const [n, k] = vybirka(r, s, 100);
    const N = r.vybir([1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 10000]);
    if (N <= n || (k * N) % n !== 0) continue;
    const x = (k * N) / n;
    const [, tw] = desDrib(k, n);
    const brak = s.podiia === 'деталь бракована';
    return {
      pytannia: brak
        ? `Під час перевірки ${skilky(n, 'деталі', 'деталей', 'деталей')} виявили ${skilky(k, 'браковану', 'браковані', 'бракованих')}. Скільки приблизно бракованих деталей буде в партії з ${ch(N)} таких деталей?`
        : `Із ${skilky(n, 'посіяної насінини', 'посіяних насінин', 'посіяних насінин')} огірків зійшло ${k}. Скільки приблизно насінин зійде, якщо посіяти ${ch(N)}?`,
      vidpovid: x,
      pokaz: ch(x),
      pidkazka: `Відносна частота ${brak ? 'браку' : 'сходження'} ${k} : ${n} — це приблизно ймовірність. Помнож її на ${ch(N)}.`,
      rozviazok: `Відносна частота $\\frac{${k}}{${n}} = ${tw}$, тож приблизно $${tw} \\cdot ${tch(N)} = ${tch(x)}$.`,
    };
  }
}

/** Хто влучніший: порівнюємо відносні частоти, а не кількості влучень. */
function porivniaty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = dviOsoby(r);
    const [n1, n2] = r.rizni(2, 0, 5).map((i) => [20, 25, 40, 50, 80, 100][i]);
    const k1 = r.chyslo(Math.ceil(n1 * 0.5), Math.floor(n1 * 0.95));
    const k2 = r.chyslo(Math.ceil(n2 * 0.5), Math.floor(n2 * 0.95));
    const [w1, w2] = [k1 / n1, k2 / n2];
    if (Math.abs(w1 - w2) < 0.02) continue;
    // Пастка: більше влучень — не обов'язково влучніший.
    if ((k1 > k2) === (w1 > w2) && r.shans(0.7)) continue;
    const krashchyi = w1 > w2 ? a.imia : b.imia;
    const [t1, tt1] = desDrib(k1, n1);
    const [t2, tt2] = desDrib(k2, n2);
    return {
      pytannia: `${a.imia} з ${n1} кидків у кошик ${rid(a, 'влучив', 'влучила')} ${raz(k1)}, а ${b.imia} з ${n2} кидків — ${raz(k2)}. Хто влучніший?`,
      vidpovid: krashchyi,
      varianty: [a.imia, b.imia],
      pidkazka: 'Порівнюй не кількість влучень, а відносні частоти: влучення поділи на кількість кидків.',
      rozviazok: `${a.imia}: $\\frac{${k1}}{${n1}} = ${tt1}$; ${b.imia}: $\\frac{${k2}}{${n2}} = ${tt2}$. ${w1 > w2 ? `${t1} > ${t2}` : `${t2} > ${t1}`}, тож влучніший — ${krashchyi}.`,
    };
  }
}

export default {
  rivni: ['вид події, відносна частота', 'подія «не A», кількість дослідів, прогноз', 'серії, вибірка, хто влучніший'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([vidnosna, vidnosna, chastotaZW, vyd])(r);
    if (riven === 2) return r.vybir([protylezhna, kilkistDoslidiv, ochikuvane, ochikuvane])(r);
    return r.vybir([serii, prohnoz, porivniaty, ochikuvane, protylezhna])(r);
  },
} satisfies Henerator;
