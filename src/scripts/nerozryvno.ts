// Простий текст завдань (умови, підказки й розв'язки): що на телефоні лишається на одному рядку. Число з одиницею
// («16 см»), «(у см)», пара «(−1; 6)», функція з кутом («sin 30°», «5 cos²α»), назва точки з її іменем («точка O») і
// короткий вираз («51 : 17 = 3») не рвуться; довший вираз переноситься після «=», завеликий шматок — ще й після «+» чи
// «−», потім після «·». Для формул KaTeX на сторінках — ../perenosy-formul.mjs.
import { ODYNYTSIA } from '../odynytsi.mjs';

/** Найдовший шматок без переносів, у символах: у звичайному тексті (близько 160 px) і у великому виразі тренажера. */
const SHMATOK = { tekst: 18, vyraz: 14 };
// Числа на кшталт «7 140 985» уже записано з нерозривними пробілами, тож межі чисел і знаків — лише звичайні пробіли.
const VYRAZ = /[^ \n]+(?: [=≈≠<>≤≥∼~⊥∥+−·:] [^ \n]+)+/gu;
const ODYNYTSIA_PISLIA_CHYSLA = new RegExp(`(\\d) (?=${ODYNYTSIA}|%)`, 'gu');
const U_ODYNYTSIAKH = new RegExp(`\\(([ув]) (?=${ODYNYTSIA}\\))`, 'gu');
const PARA = /([([][^ ()[\]]{1,7};) (?=[^ ()[\]]{1,7}[)\]])/g;
// «sin 30°», «cos² 22°», «tg A» і число перед функцією: «5 cos²α».
const KUT_FUNKTSII = /(?<=(?<!\p{L})(?:sin|cos|c?tg)[²³]?) (?=[\d(□]|[A-ZΑ-Ωα-ω](?!\p{L}))/gu;
const MNOZHNYK_FUNKTSII = /(?<=\d) (?=(?:sin|cos|c?tg)(?!\p{L}))/gu;
// Одна велика літера після слова: «кут A», «точки O», «Правильно Б». «Б)» — це вже наступний варіант відповіді.
const IMIA = /(?<=\p{L}) (?=[A-ZА-ЯҐЄІЇ](?![\p{L}\d'’)]))/gu;
// «MK — медіана»: рядок не починається з тире, а ✓ не стоїть у ньому сам. «Б) 24 : tg 50°», «2) 5 + 3 = 8»: літера чи номер
// стоїть поруч зі своїм виразом (пари «(−1; 6)» уже склеєно, тож «6)» — не номер).
const PERED_ZNAKOM = / (?=— |[✓✗])/g;
const MITKA = /(?<=(?:^|[ \n])[А-Га-г1-9]\)) /gu;
// Короткі дужки з дією: «(10 + 12)».
const DUZHKY = /\([^()\n]{1,5} [+−·:] [^()\n]{1,5}\)/gu;
// Де можна перенести — одразу після знака, від найкращого місця до найгіршого.
const ZNAKY = [/ ([=≈≠<>≤≥∼~⊥∥]) /gu, / ([+−]) /gu, / ([·:]) /gu];

const zliplyty = (tekst: string) => tekst.replace(/ /g, '\u00a0');
const skleity = (vyraz: string, mezha: number, mistse = 0): string =>
  vyraz.length <= mezha
    ? zliplyty(vyraz)
    : mistse === ZNAKY.length
      ? vyraz
      : vyraz.replace(ZNAKY[mistse], '\u00a0$1\n').split('\n').map((s) => skleity(s, mezha, mistse + 1)).join(' ');
const funktsii = (tekst: string) => tekst.replace(KUT_FUNKTSII, '\u00a0').replace(MNOZHNYK_FUNKTSII, '\u00a0');

export const nerozryvno = (tekst: string) =>
  funktsii(tekst)
    .replace(IMIA, '\u00a0')
    .replace(PERED_ZNAKOM, '\u00a0')
    .replace(PARA, '$1\u00a0')
    .replace(MITKA, '\u00a0')
    .replace(DUZHKY, zliplyty)
    .replace(VYRAZ, (v) => skleity(v, SHMATOK.tekst))
    .replace(ODYNYTSIA_PISLIA_CHYSLA, '$1\u00a0')
    .replace(U_ODYNYTSIAKH, '($1\u00a0');

/** Великий вираз тренажера («8 sin 30° + 5 cos 60° =»): переноситься після знака, а останнє «=» не лишається саме в рядку. */
export const vyrazBezRozryviv = (vyraz: string) =>
  vyraz.includes('$') ? vyraz : skleity(funktsii(vyraz).replace(DUZHKY, zliplyty).replace(/ ([=≈])$/u, '\u00a0$1'), SHMATOK.vyraz);
