// Карта знань: які теми дитина знає, які варто повторити, а де прогалина. Поповнюється на сторінці
// «Знайди прогалини» і зберігається лише в браузері дитини (localStorage):
// { "5-klas/vidsotky": ["prohalyna", 20810] } — стан теми й день перевірки (рахуємо від 1970 року).
// Без сховища (приватне вікно) усе працює, просто карта зникне разом зі сторінкою.
import type { Riven, Vypadok } from '../trenazhery/dopomoha.ts';

const KLUCH = 'math-karta';

export type Stan = 'znaiu' | 'povtoryty' | 'prohalyna';
export type Karta = Record<string, [stan: Stan, den: number]>;

export interface TemaKarty {
  id: string;
  klas: number;
  rozdil?: string;
}

const STANY: Stan[] = ['znaiu', 'povtoryty', 'prohalyna'];
const sohodni = () => Math.floor(Date.now() / 86_400_000);

let vPamiati: Karta = {};

export function chytatyKartu(): Karta {
  try {
    const dani = JSON.parse(localStorage.getItem(KLUCH) || '{}');
    return Object.fromEntries(Object.entries(dani).filter(([, z]) => Array.isArray(z) && STANY.includes(z[0]))) as Karta;
  } catch {
    return vPamiati;
  }
}

function zapysatyKartu(karta: Karta) {
  vPamiati = karta;
  try {
    localStorage.setItem(KLUCH, JSON.stringify(karta));
  } catch {
    // Сховище недоступне: карта лишається в пам'яті до закриття сторінки.
  }
}

/** Записує новий стан теми; `undefined` — відповідей замало, щоб щось змінити. */
export function zapamiataty(id: string, stan: Stan | undefined) {
  if (stan) zapysatyKartu({ ...chytatyKartu(), [id]: [stan, sohodni()] });
}

export function stertyKartu(ids: string[]) {
  const karta = chytatyKartu();
  for (const id of ids) delete karta[id];
  zapysatyKartu(karta);
}

/** Відповідь на одне завдання теми: рівень і чи правильно з першої спроби. */
export interface Vidpovid {
  riven: number;
  virno: boolean;
}

/**
 * Стан теми за відповідями однієї гри. `buv` — стан перед грою.
 * - Знає: завдань середнього чи складного рівня правильно більше, ніж ні.
 * - Прогалина: не вийшло двічі, і легке завдання теж. Одна помилка — ще не прогалина, а привід повторити.
 * - Самі лише правильні легкі завдання не доводять, що тема відома, але з прогалини роблять «варто повторити».
 */
export function novyiStan(vidpovidi: Vidpovid[], buv?: Stan): Stan | undefined {
  // Помилка на складному рівні ні про що погане не свідчить: він вищий за те, що має знати кожен.
  const lichyty = (vid: number, do_: number, virno: boolean) => vidpovidi.filter((v) => v.riven >= vid && v.riven <= do_ && v.virno === virno).length;
  const dobre = lichyty(2, 3, true);
  const seredniPomylky = lichyty(2, 2, false);
  const lehkiDobre = lichyty(1, 1, true);
  const lehkiPomylky = lichyty(1, 1, false);
  if (dobre > seredniPomylky) return 'znaiu';
  if (lehkiPomylky > lehkiDobre && (lehkiPomylky + seredniPomylky > 1 || buv === 'prohalyna')) return 'prohalyna';
  if (lehkiPomylky || seredniPomylky) return buv === 'prohalyna' && !lehkiDobre && !dobre ? 'prohalyna' : 'povtoryty';
  return buv === 'prohalyna' && lehkiDobre ? 'povtoryty' : buv;
}

/** По черзі з кожної групи: [a1, a2], [b1] → a1, b1, a2. */
function porivnu<T>(hrupy: T[][]): T[] {
  const naidovsha = Math.max(0, ...hrupy.map((h) => h.length));
  return Array.from({ length: naidovsha }, (_, i) => hrupy.flatMap((h) => h.slice(i, i + 1))).flat();
}

function zaHrupamy<T>(spysok: T[], kluch: (x: T) => unknown): T[][] {
  const hrupy = new Map<unknown, T[]>();
  for (const x of spysok) hrupy.set(kluch(x), [...(hrupy.get(kluch(x)) ?? []), x]);
  return [...hrupy.values()];
}

/** Теми впереміш, але порівну з кожного класу, а в класі — з різних розділів. */
const zRiznykhRozdiliv = <T extends TemaKarty>(temy: T[], r: Vypadok) =>
  porivnu(zaHrupamy(temy, (t) => t.klas).map((klas) => porivnu(r.peremishaty(zaHrupamy(r.peremishaty(klas), (t) => t.rozdil)))));

/**
 * Теми для тесту: спершу ті, яких ще не перевіряли, потім ті, що перевіряли найдавніше. Завдання йдуть від молодших
 * класів до старших. `temy` — у порядку сторінок сайту.
 */
export function temyDliaTestu<T extends TemaKarty>(temy: T[], karta: Karta, skilky: number, r: Vypadok): T[] {
  const novi = zRiznykhRozdiliv(temy.filter((t) => !karta[t.id]), r);
  const davni = r.peremishaty(temy.filter((t) => karta[t.id])).sort((a, b) => karta[a.id][1] - karta[b.id][1]);
  const obrani = new Set([...novi, ...davni].slice(0, skilky));
  return temy.filter((t) => obrani.has(t));
}

/** Теми для повторення: порівну з кожного класу, упереміш. Якщо тем мало, повторюються. */
export function temyDliaPovtorennia<T extends TemaKarty>(temy: T[], skilky: number, r: Vypadok): T[] {
  const cherha: T[] = [];
  while (temy.length && cherha.length < skilky) cherha.push(...zRiznykhRozdiliv(temy, r));
  return r.peremishaty(cherha.slice(0, skilky));
}

/** Теми, які треба підтягнути: спершу прогалини, потім «варто повторити»; молодші класи — раніше. */
export const slabkiTemy = <T extends TemaKarty>(temy: T[], karta: Karta) =>
  (['prohalyna', 'povtoryty'] as Stan[]).flatMap((stan) => temy.filter((t) => karta[t.id]?.[0] === stan));

/**
 * Тренування слабких тем: не більше п'яти тем за раз, з кожної по кілька завдань, але не підряд. У прогалині
 * починаємо з легкого рівня, далі середній: саме він покаже, що тему підтягнуто.
 */
export function planTrenuvannia<T extends TemaKarty>(temy: T[], karta: Karta, skilky: number): { tema: T; riven: Riven }[] {
  const obrani = slabkiTemy(temy, karta).slice(0, 5);
  if (!obrani.length) return [];
  return Array.from({ length: skilky }, (_, i) => {
    const tema = obrani[i % obrani.length];
    return { tema, riven: i < obrani.length && karta[tema.id][0] === 'prohalyna' ? 1 : 2 };
  });
}
