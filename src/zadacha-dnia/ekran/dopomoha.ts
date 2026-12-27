// Спільне для екранів усіх головоломок.
import { nerozryvno } from '../../scripts/nerozryvno.ts';
import type { Zadachi } from '../zadacha.ts';

/** Що головоломка повідомляє сторінці. */
export interface Storinka {
  /** Розв'язано. */
  vyhrash(tekst?: string): void;
  skazaty(tekst: string, vyd?: 'pidkazka' | 'pohano'): void;
  /** Зроблено хоч один хід: тепер можна й подивитися розв'язок. */
  khid(): void;
}

/** Що сторінка просить у головоломки. */
export interface Hra {
  pravyla: string;
  spochatku(): void;
  pidkazka(): void;
  /** Показує на полі правильний стан. */
  rozviazok(): void;
  /** Пояснення після кінця: абзаци або готові елементи. */
  poiasnennia(): (string | Node)[];
}

export type Ekran<V extends keyof Zadachi> = (pole: HTMLElement, z: Zadachi[V], s: Storinka) => Hra;

type Vlastyvosti = Record<string, string | number | boolean | undefined | ((e: Event) => void)>;

function napovnyty<E extends Element>(e: E, vl: Vlastyvosti, dity: (Node | string)[]): E {
  for (const [k, v] of Object.entries(vl)) {
    if (v === undefined || v === false) continue;
    if (typeof v === 'function') e.addEventListener(k, v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  // Число з одиницею («11 л») і короткий вираз не рвуться на телефоні.
  e.append(...dity.map((d) => (typeof d === 'string' ? nerozryvno(d) : d)));
  return e;
}

/** `el('button', { class: 'x', click: () => … }, 'Текст')` */
export const el = <T extends keyof HTMLElementTagNameMap>(teh: T, vl: Vlastyvosti = {}, ...dity: (Node | string)[]) =>
  napovnyty(document.createElement(teh), vl, dity);

export const svg = <T extends keyof SVGElementTagNameMap>(teh: T, vl: Vlastyvosti = {}, ...dity: (Node | string)[]) =>
  napovnyty(document.createElementNS('http://www.w3.org/2000/svg', teh), vl, dity);

export const knopka = (tekst: string, click: () => void, vl: Vlastyvosti = {}) => el('button', { type: 'button', click, ...vl }, tekst);

/** Мала кнопка під полем: «Налити», «Хід назад». */
export const malaKnopka = (tekst: string, click: () => void, vl: Vlastyvosti = {}) =>
  knopka(tekst, click, { ...vl, class: 'kn kn-zvychaina zd-mala' });

/** Перезапускає коротку анімацію, щоб око помітило місце підказки. */
export function blymnuty(e: Element) {
  e.classList.remove('zd-blym');
  void (e as HTMLElement).getBoundingClientRect();
  e.classList.add('zd-blym');
}

export const mnozhyna = (n: number, odna: string, dvi: string, bahato: string) => {
  const d = n % 10;
  const s = n % 100;
  return `${n} ${d === 1 && s !== 11 ? odna : d >= 2 && d <= 4 && (s < 12 || s > 14) ? dvi : bahato}`;
};
export const khodiv = (n: number) => mnozhyna(n, 'хід', 'ходи', 'ходів');
export const dotykiv = (n: number) => mnozhyna(n, 'дотик', 'дотики', 'дотиків');
