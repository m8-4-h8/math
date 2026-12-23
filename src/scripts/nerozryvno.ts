// Простий текст (сторінки — через ../perenosy-tekstu.ts, завдання тренажера): що на телефоні лишається на одному рядку. Число з одиницею
// («16 см»), «(у см)», пара «(−1; 6)», функція з кутом («sin 30°», «5 cos²α»), назва точки з її іменем («точка O») і
// короткий вираз («51 : 17 = 3») не рвуться; довший вираз переноситься після «=», завеликий шматок — ще й після «+» чи
// «−», потім після «·», а в дужках — лише коли інакше не вміщається. Для формул KaTeX на сторінках — ../perenosy-formul.mjs.
import { ODYNYTSIA } from '../odynytsi.mjs';

/** Найдовший шматок без переносів, у символах: у звичайному тексті (близько 160 px) і у великому виразі тренажера. */
const SHMATOK = { tekst: 18, vyraz: 14 };
// Числа на кшталт «7 140 985» уже записано з нерозривними пробілами, тож межі чисел і знаків — лише звичайні пробіли.
const VYRAZ = /[^ \n]+(?: [=≈≠<>≤≥∼~⊥∥+−·×:] [^ \n]+)+/gu;
const ODYNYTSIA_PISLIA_CHYSLA = new RegExp(`(\\d) (?=${ODYNYTSIA}|%)`, 'gu');
const U_ODYNYTSIAKH = new RegExp(`\\(([ув]) (?=${ODYNYTSIA}\\))`, 'gu');
// «(у градусах)», «9 клас», «n-кутник», «5-й», «7-А»: перша частина з однієї літери чи числа не лишається в кінці рядка сама.
const U_SLOVI = /(?<=\([ув]) (?=\p{L}{1,12}\))/gu;
const KLAS = /(?<=(?<!\d)\d{1,2}) (?=клас)/gu;
const DEFIS = /(?<=(?<![\p{L}\d-])(?:\p{L}|\d+)-)(?=\p{L})/gu;
const PARA = /([([][^ ()[\]]{1,7}[;,]) (?=[^ ()[\]]{1,7}[)\]])/g;
// «sin 30°», «cos² 22°», «tg A» і число перед функцією: «5 cos²α».
const KUT_FUNKTSII = /(?<=(?<!\p{L})(?:sin|cos|c?tg)[²³]?) (?=[\d(□]|[A-ZΑ-Ωα-ω](?!\p{L}))/gu;
const MNOZHNYK_FUNKTSII = /(?<=\d) (?=(?:sin|cos|c?tg)(?!\p{L}))/gu;
// Одна велика літера після слова: «кут A», «точки O», «Правильно Б». «Б)» — це вже наступний варіант відповіді.
const IMIA = /(?<=\p{L}) (?=[A-ZА-ЯҐЄІЇ](?![\p{L}\d'’)]))/gu;
// «MK — медіана»: рядок не починається з тире, а ✓ і ⭐ не стоять у ньому самі.
const PERED_TYRE = / (?=— )/g;
const PERED_ZNACHKOM = / (?=[✓✗⭐])/g;
// «Б) 24 : tg 50°», «2) 5 + 3 = 8»: літера чи номер стоїть поруч зі своїм виразом.
const MITKA = /(?<=(?:^|[ \n])[А-Га-г1-9]\)) /gu;
// «км/год»: після «/» браузер рве рядок.
const NA = /(?<=\p{L}\/)(?=\p{L})/gu;
// Короткі дужки з дією: «(10 + 12)».
const DUZHKY = /\([^()\n]{1,5} [+−·:] [^()\n]{1,5}\)/gu;
// Де можна перенести — одразу після знака, від найкращого місця до найгіршого: після «=», далі після «+» чи «−» і після «·»,
// але спершу поза дужками. Число — у скількох дужках може стояти знак.
const PLIUS = / ([+−]) /gu;
const RAZY = / ([·×:]) /gu;
const ZNAKY: [RegExp, number][] = [[/ ([=≈≠<>≤≥∼~⊥∥]) /gu, 9], [PLIUS, 0], [RAZY, 0], [PLIUS, 1], [RAZY, 1], [PLIUS, 9], [RAZY, 9]];
const duzhok = (tekst: string) => tekst.split(/[([{]/).length - tekst.split(/[)\]}]/).length;

const zliplyty = (tekst: string) => tekst.replace(/ /g, '\u00a0');
const skleity = (vyraz: string, mezha: number, mistse = 0): string => {
  if (vyraz.length <= mezha) return zliplyty(vyraz);
  if (mistse === ZNAKY.length) return vyraz;
  const [znak, dozvoleno] = ZNAKY[mistse];
  const shmatky = vyraz.replace(znak, (vse, z, i) => (duzhok(vyraz.slice(0, i)) <= dozvoleno ? `\u00a0${z}\n` : vse)).split('\n');
  return shmatky.map((s) => skleity(s, mezha, mistse + 1)).join(' ');
};
const funktsii = (tekst: string) => tekst.replace(KUT_FUNKTSII, '\u00a0').replace(MNOZHNYK_FUNKTSII, '\u00a0');
const odynytsi = (tekst: string) => tekst.replace(ODYNYTSIA_PISLIA_CHYSLA, '$1\u00a0').replace(U_ODYNYTSIAKH, '($1\u00a0');
// «7)» у «(69 − 6 · 7) : 3» — кінець дужок, а не номер.
const poznachky = (tekst: string) =>
  tekst.replace(PERED_ZNACHKOM, '\u00a0').replace(MITKA, (p, i) => (duzhok(tekst.slice(0, i - 2)) > 0 ? p : '\u00a0'));

/** Найпотрібніше — одиниці, «Б)» і ✓. Для таблиць: довгі нерозривні вирази зробили б стовпці ширшими за екран. */
export const nerozryvnoUTablytsi = (tekst: string) => odynytsi(poznachky(tekst));

export const nerozryvno = (tekst: string) =>
  odynytsi(
    poznachky(funktsii(tekst).replace(IMIA, '\u00a0').replace(PERED_TYRE, '\u00a0').replace(PARA, '$1\u00a0'))
      .replace(U_SLOVI, '\u00a0')
      .replace(KLAS, '\u00a0')
      .replace(DEFIS, '\u2060')
      .replace(NA, '\u2060')
      .replace(DUZHKY, zliplyty)
      .replace(VYRAZ, (v) => skleity(v, SHMATOK.tekst)),
  )
    // Після «|» браузер рве рядок навіть перед нерозривним пробілом («|x| = 5»), тож додаємо невидимий «з'єднувач слів».
    .replace(/\|(?=\u00a0)/g, '|\u2060');

// «4 грн 64 коп. □ 464 коп.»: що порівнюємо. Переноситься після віконця, а не всередині «464 коп.».
const PORIVNIANNIA = /^([^=□]+) □ ([^=□]+)$/u;
const storona = (tekst: string) => (tekst.length <= SHMATOK.vyraz ? zliplyty(tekst) : odynytsi(tekst));

/** Великий вираз тренажера («8 sin 30° + 5 cos 60° =»): переноситься після знака, а останнє «=» не лишається саме в рядку. */
export const vyrazBezRozryviv = (vyraz: string) =>
  vyraz.includes('$') ? vyraz : PORIVNIANNIA.test(vyraz) ? vyraz.replace(PORIVNIANNIA, (_, l, p) => `${storona(l)}\u00a0□ ${storona(p)}`) : skleity(funktsii(vyraz).replace(DUZHKY, zliplyty).replace(/ ([=≈])$/u, '\u00a0$1'), SHMATOK.vyraz);
