// Правильні многокутники (Істер, геометрія 9, § 15, п. 1–5, 8): кут правильного n-кутника 180°(n − 2) : n, зовнішній
// і центральний кути 360° : n, чи є фігура правильним многокутником, шестикутник у колі (a₆ = R); кількість сторін за
// зовнішнім, центральним кутом чи кутом многокутника, центральний кут за кутом многокутника і навпаки (це різні кути);
// кут, що в k разів чи на d° більший за зовнішній, чи існує многокутник з таким кутом, кут за сумою кутів, найбільша
// діагональ шестикутника.
import { mnozh, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { pravylnyi } from '../mnohokutnyky.ts';

const NAZVY: Record<number, string> = {
  3: 'трикутник',
  4: 'чотирикутник',
  5: "п'ятикутник",
  6: 'шестикутник',
  8: 'восьмикутник',
  9: "дев'ятикутник",
  10: 'десятикутник',
  12: 'дванадцятикутник',
  15: "п'ятнадцятикутник",
  18: 'вісімнадцятикутник',
  20: 'двадцятикутник',
};
const nazva = (n: number) => NAZVY[n] ?? `${n}-кутник`;
/** Родовий відмінок: «правильного шестикутника». */
const nazvaR = (n: number) => `${nazva(n)}а`;
/** Многокутники з цілими кутами. */
const N_KUT = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
const N_SHUKANE = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72];
const kut = (n: number) => (180 * (n - 2)) / n;
const malunok = (n: number, o: Parameters<typeof pravylnyi>[0]) => (n <= 12 ? pravylnyi(o) : undefined);
const perevirkaKuta = (n: number) => `$\\frac{180° \\cdot (${n} - 2)}{${n}} = \\frac{${180 * (n - 2)}°}{${n}} = ${kut(n)}°$`;

// ——— Рівень 1 ———

function kutMnohokutnyka(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_KUT);
  const a = kut(n);
  return {
    pytannia: `Знайди кут правильного ${nazvaR(n)}.`,
    malunok: malunok(n, { n, vnutrishnii: '?' }),
    vidpovid: a,
    odynytsi: '°',
    pidkazka: `Сума кутів ${nazvaR(n)} дорівнює $180° \\cdot (${n} - 2)$, а всі ${n} кутів рівні.`,
    rozviazok: `Сума кутів $180° \\cdot ${n - 2} = ${180 * (n - 2)}°$, кут $${180 * (n - 2)}° : ${n} = ${a}°$. Перевірка: зовнішній кут $180° - ${a}° = ${180 - a}°$, а $${180 - a}° \\cdot ${n} = 360°$ ✓`,
  };
}

function zovnishnii(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_KUT);
  const e = 360 / n;
  return {
    pytannia: `Знайди зовнішній кут правильного ${nazvaR(n)}.`,
    malunok: malunok(n, { n, zovnishnii: '?' }),
    vidpovid: e,
    odynytsi: '°',
    pidkazka: 'Зовнішній кут правильного $n$-кутника дорівнює $360° : n$.',
    rozviazok: `$360° : ${n} = ${e}°$. Перевірка: кут многокутника $180° - ${e}° = ${180 - e}°$, і ${perevirkaKuta(n)} ✓`,
  };
}

function tsentralnyi(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_KUT);
  const c = 360 / n;
  return {
    pytannia: `Знайди центральний кут правильного ${nazvaR(n)}.`,
    malunok: malunok(n, { n, tsentralnyi: '?' }),
    vidpovid: c,
    odynytsi: '°',
    pidkazka: `Радіуси, проведені до всіх ${n} вершин, ділять повний кут $360°$ біля центра на ${n} рівних частин.`,
    rozviazok: `$360° : ${n} = ${c}°$. Перевірка: $${c}° \\cdot ${n} = 360°$ ✓`,
  };
}

const FIHURY: [string, boolean, string][] = [
  ['квадрат', true, 'Усі сторони рівні, усі кути по $90°$ — так.'],
  ['рівносторонній трикутник', true, 'Усі сторони рівні, усі кути по $60°$ — так.'],
  ['ромб з кутом $60°$', false, 'Сторони рівні, але кути $60°$ і $120°$ різні — ні.'],
  ['ромб з прямим кутом', true, 'Ромб з прямим кутом — квадрат: сторони рівні, кути по $90°$ — так.'],
  ['прямокутник зі сторонами $3$ см і $5$ см', false, 'Кути рівні, але сторони різні — ні.'],
  ['прямокутник, у якого сусідні сторони рівні', true, 'Такий прямокутник — квадрат — так.'],
  ['рівнобедрений трикутник з кутом $40°$ при вершині', false, 'Кути $40°$, $70°$, $70°$ різні — ні.'],
  ['рівнобедрений трикутник з кутом $60°$ при основі', true, 'Кути $60°$, $60°$, $60°$ — трикутник рівносторонній — так.'],
  ['паралелограм зі сторонами $4$ см і $6$ см', false, 'Сторони різні — ні.'],
  ['будь-яка рівнобічна трапеція', false, 'Основи трапеції не рівні між собою — ні.'],
  ["будь-який п'ятикутник з рівними сторонами", false, "Рівних сторін мало: кути можуть бути різні (п'ятикутник можна «перекосити») — ні."],
  ['будь-який шестикутник з рівними кутами', false, 'Рівних кутів мало: сторони можуть бути різні — ні.'],
  ['прямокутний трикутник', false, 'Кут $90°$ не дорівнює гострим кутам — ні.'],
];

function pravylnyiChyNi(r: Vypadok): TrenZavdannia {
  const [f, tak, poiasnennia] = r.vybir(FIHURY);
  return {
    pytannia: `Чи є правильним многокутником ${f}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Правильний многокутник — опуклий, і в нього рівні всі сторони і всі кути. Перевір обидві умови.',
    rozviazok: poiasnennia,
  };
}

function shestykutnyk(r: Vypadok): TrenZavdannia {
  const R = r.chyslo(2, 15);
  const pidkazka = 'Радіуси, проведені до вершин, ділять шестикутник на 6 рівносторонніх трикутників: $a_6 = R$.';
  const poiasnennia = `Центральний кут $360° : 6 = 60°$, тож трикутники з вершиною $O$ рівносторонні і сторона шестикутника дорівнює радіусу: $a = ${R}$ см.`;
  if (r.shans()) {
    return {
      pytannia: `Правильний шестикутник вписано в коло радіуса $${R}$ см. Знайди периметр шестикутника.`,
      malunok: pravylnyi({ n: 6, opysane: true, trykutnyky: true, R: `${R} см` }),
      vidpovid: 6 * R,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${poiasnennia} $P = 6 \\cdot ${R} = ${6 * R}$ см.`,
    };
  }
  const P = 6 * R;
  return {
    pytannia: `Периметр правильного шестикутника $${P}$ см. Знайди радіус кола, описаного навколо нього.`,
    malunok: pravylnyi({ n: 6, opysane: true, trykutnyky: true, R: '?' }),
    vidpovid: R,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `Сторона $${P} : 6 = ${R}$ см. Трикутники з вершиною $O$ рівносторонні (центральний кут $60°$), тож $R = a = ${R}$ см.`,
  };
}

// ——— Рівень 2 ———

function nZaZovnishnim(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_SHUKANE);
  const e = 360 / n;
  const tsentr = r.shans();
  return {
    pytannia: `${tsentr ? 'Центральний' : 'Зовнішній'} кут правильного многокутника дорівнює $${e}°$. Скільки в нього сторін?`,
    vidpovid: n,
    pidkazka: tsentr
      ? 'Центральні кути разом дають повний кут $360°$.'
      : 'Зовнішній кут правильного $n$-кутника дорівнює $360° : n$.',
    rozviazok: `$n = 360° : ${e}° = ${n}$. Перевірка: $${e}° \\cdot ${n} = 360°$ ✓`,
  };
}

function nZaKutom(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_SHUKANE);
  const a = kut(n);
  const e = 360 / n;
  return {
    pytannia: `Кут правильного многокутника дорівнює $${a}°$. Скільки в нього сторін?`,
    vidpovid: n,
    pidkazka: `Не діли $360$ на $${a}$. Спершу знайди зовнішній кут: $180° - ${a}°$.`,
    rozviazok: `Зовнішній кут $180° - ${a}° = ${e}°$, тож $n = 360° : ${e}° = ${n}$. Перевірка: ${perevirkaKuta(n)} ✓`,
  };
}

function tsentralnyiIKut(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_SHUKANE);
  const a = kut(n);
  const c = 360 / n;
  if (r.shans()) {
    return {
      pytannia: `Кут правильного многокутника дорівнює $${a}°$. Знайди його центральний кут.`,
      vidpovid: c,
      odynytsi: '°',
      pidkazka: 'Центральний кут дорівнює зовнішньому: обидва дорівнюють $360° : n$.',
      rozviazok: `Зовнішній кут $180° - ${a}° = ${c}°$, а центральний дорівнює зовнішньому: $${c}°$. Перевірка: $n = 360° : ${c}° = ${n}$, і ${perevirkaKuta(n)} ✓`,
    };
  }
  return {
    pytannia: `Центральний кут правильного многокутника дорівнює $${c}°$. Знайди кут многокутника.`,
    vidpovid: a,
    odynytsi: '°',
    pidkazka: 'Центральний кут дорівнює зовнішньому, а кут многокутника — суміжний із зовнішнім.',
    rozviazok: `Зовнішній кут дорівнює центральному, $${c}°$, тож кут многокутника $180° - ${c}° = ${a}°$. Перевірка: $n = 360° : ${c}° = ${n}$, і ${perevirkaKuta(n)} ✓`,
  };
}

// ——— Рівень 3 ———

function uKRaz(r: Vypadok): TrenZavdannia {
  const k = r.vybir([2, 3, 4, 5, 8, 9, 11]);
  const e = 180 / (k + 1);
  const n = 360 / e;
  return {
    pytannia: `Кут правильного многокутника у ${k} ${mnozh(k, 'раз', 'рази', 'разів')} більший за його зовнішній кут. Скільки сторін має многокутник?`,
    vidpovid: n,
    pidkazka: `Позначимо зовнішній кут $x$, тоді кут многокутника $${k}x$, а разом вони дають $180°$.`,
    rozviazok: `$x + ${k}x = 180°$, $${k + 1}x = 180°$, $x = ${e}°$. Тоді $n = 360° : ${e}° = ${n}$. Перевірка: кут $${k} \\cdot ${e}° = ${k * e}°$, і ${perevirkaKuta(n)} ✓`,
  };
}

function riznytsia(r: Vypadok): TrenZavdannia {
  const n = r.vybir(N_KUT);
  const e = 360 / n;
  const d = 180 - 2 * e;
  return {
    pytannia: `Кут правильного многокутника на $${d}°$ більший за його зовнішній кут. Скільки сторін має многокутник?`,
    vidpovid: n,
    pidkazka: `Позначимо зовнішній кут $x$, тоді кут многокутника $x + ${d}°$, а разом вони дають $180°$.`,
    rozviazok: `$2x + ${d}° = 180°$, $2x = ${180 - d}°$, $x = ${e}°$. Тоді $n = 360° : ${e}° = ${n}$. Перевірка: кут $180° - ${e}° = ${180 - e}°$, і $${180 - e}° - ${e}° = ${d}°$ ✓`,
  };
}

function chyIsnuie(r: Vypadok): TrenZavdannia {
  if (r.shans()) {
    const n = r.vybir(N_SHUKANE);
    const a = kut(n);
    return {
      pytannia: `Чи існує правильний многокутник з кутом $${a}°$?`,
      vidpovid: 'так',
      varianty: ['так', 'ні'],
      pidkazka: 'Знайди зовнішній кут і перевір, чи ділиться на нього $360°$ націло.',
      rozviazok: `Зовнішній кут $180° - ${a}° = ${360 / n}°$, а $360° : ${360 / n}° = ${n}$ — ціле число. Так, це правильний ${nazva(n)}.`,
    };
  }
  for (;;) {
    const a = r.chyslo(100, 178);
    const e = 180 - a;
    if (360 % e === 0) continue;
    const q = Math.floor(360 / e);
    return {
      pytannia: `Чи існує правильний многокутник з кутом $${a}°$?`,
      vidpovid: 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Знайди зовнішній кут і перевір, чи ділиться на нього $360°$ націло.',
      rozviazok: `Зовнішній кут $180° - ${a}° = ${e}°$, але $360$ на $${e}$ націло не ділиться: $${q} \\cdot ${e} = ${q * e}$, $${q + 1} \\cdot ${e} = ${(q + 1) * e}$. Ні, такого многокутника немає.`,
    };
  }
}

function sumaKutiv(r: Vypadok): TrenZavdannia {
  const n = r.vybir([5, 6, 8, 9, 10, 12, 15, 18, 20]);
  const S = 180 * (n - 2);
  const a = kut(n);
  return {
    pytannia: `Сума кутів правильного многокутника дорівнює $${S}°$. Знайди його кут.`,
    vidpovid: a,
    odynytsi: '°',
    pidkazka: 'Сума кутів $n$-кутника дорівнює $180° \\cdot (n - 2)$: спершу знайди $n$.',
    rozviazok: `$${S}° : 180° = ${n - 2}$, тож $n - 2 = ${n - 2}$ і $n = ${n}$. Кут $${S}° : ${n} = ${a}°$. Перевірка: $${a}° \\cdot ${n} = ${S}°$ ✓`,
  };
}

function diahonalShestykutnyka(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(2, 15);
  if (r.shans()) {
    return {
      pytannia: `Сторона правильного шестикутника $${a}$ см. Знайди його найбільшу діагональ.`,
      malunok: pravylnyi({ n: 6, trykutnyky: true, a: `${a} см` }),
      vidpovid: 2 * a,
      odynytsi: 'см',
      pidkazka: 'Радіуси ділять шестикутник на 6 рівносторонніх трикутників, а найбільша діагональ складається з двох радіусів.',
      rozviazok: `Трикутники з вершиною $O$ рівносторонні, тож $R = a = ${a}$ см. Найбільша діагональ проходить через центр: $2 \\cdot ${a} = ${2 * a}$ см.`,
    };
  }
  return {
    pytannia: `Найбільша діагональ правильного шестикутника $${2 * a}$ см. Знайди його периметр.`,
    malunok: pravylnyi({ n: 6, trykutnyky: true }),
    vidpovid: 6 * a,
    odynytsi: 'см',
    pidkazka: 'Найбільша діагональ — це два радіуси, а сторона шестикутника дорівнює радіусу.',
    rozviazok: `Найбільша діагональ проходить через центр і дорівнює $2R$, тож $R = ${2 * a} : 2 = ${a}$ см. Сторона $a_6 = R = ${a}$ см, периметр $6 \\cdot ${a} = ${6 * a}$ см.`,
  };
}

export default {
  rivni: [
    'кут, зовнішній і центральний кути, шестикутник у колі',
    'скільки сторін: за зовнішнім кутом і за кутом многокутника',
    'рівняння з кутами, чи існує многокутник, шестикутник',
  ],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([kutMnohokutnyka, zovnishnii, tsentralnyi, pravylnyiChyNi, shestykutnyk])(r);
    if (riven === 2) return r.vybir([nZaZovnishnim, nZaKutom, nZaKutom, tsentralnyiIKut])(r);
    return r.vybir([uKRaz, riznytsia, chyIsnuie, sumaKutiv, diahonalShestykutnyka])(r);
  },
} satisfies Henerator;
