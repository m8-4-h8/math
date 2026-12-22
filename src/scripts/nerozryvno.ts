// Простий текст завдань (умови, підказки й розв'язки): що на телефоні лишається на одному рядку. Число з одиницею
// («16 см»), «(у см)», пара «(−1; 6)» і короткий вираз («51 : 17 = 3») не рвуться; довший вираз переноситься після «=»,
// завеликий шматок — ще й після «+» чи «−», потім після «·». Для формул KaTeX на сторінках — ../perenosy-formul.mjs.
import { ODYNYTSIA } from '../odynytsi.mjs';

/** Найдовший шматок без переносів, у символах (близько 160 px). */
const SHMATOK = 18;
// Числа на кшталт «7 140 985» уже записано з нерозривними пробілами, тож межі чисел і знаків — лише звичайні пробіли.
const VYRAZ = /[^ \n]+(?: [=≈≠<>≤≥∼~⊥∥+−·:] [^ \n]+)+/gu;
const ODYNYTSIA_PISLIA_CHYSLA = new RegExp(`(\\d) (?=${ODYNYTSIA}|%)`, 'gu');
const U_ODYNYTSIAKH = new RegExp(`\\(([ув]) (?=${ODYNYTSIA}\\))`, 'gu');
const PARA = /([([][^ ()[\]]{1,7};) (?=[^ ()[\]]{1,7}[)\]])/g;
// Де можна перенести — одразу після знака, від найкращого місця до найгіршого.
const ZNAKY = [/( [=≈≠<>≤≥∼~⊥∥]) /gu, /( [+−]) /gu, /( [·:]) /gu];

const skleity = (vyraz: string, mistse = 0): string =>
  vyraz.length <= SHMATOK || mistse === ZNAKY.length
    ? vyraz.replace(/ /g, '\u00a0')
    : vyraz.replace(ZNAKY[mistse], '$1\n').split('\n').map((s) => skleity(s, mistse + 1)).join(' ');

export const nerozryvno = (tekst: string) =>
  tekst
    .replace(PARA, '$1\u00a0')
    .replace(VYRAZ, (v) => skleity(v))
    .replace(ODYNYTSIA_PISLIA_CHYSLA, '$1\u00a0')
    .replace(U_ODYNYTSIAKH, '($1\u00a0');
