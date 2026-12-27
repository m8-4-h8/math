// Теми класу, зібрані за розділами, — для сторінки класу (src/pages/[klas].astro) і головної.
// Усе беремо з src/content/docs, тож нова тема чи новий клас з'являються на сайті самі.
import { getCollection } from 'astro:content';

const baza = import.meta.env.BASE_URL.replace(/\/$/, '');

export interface Tema {
  /** Остання частина адреси теми, наприклад `proportsii`. */
  slug: string;
  nazva: string;
  /** Одне речення про сторінку: для списків порад і малюнків до задач. */
  opys: string;
  /** Знак теми в TeX, його малює components/Klityna.astro. */
  znak?: string;
  shliakh: string;
  /** Скільки завдань «Перевір себе» на сторінці: стільки зірочок можна зібрати. */
  zavdan: number;
}

export interface Rozdil {
  /** Назва без номера й предмета: «Квадратична функція». Порожня, якщо клас не поділено на розділи. */
  nazva: string;
  nomer?: string;
  /** «Алгебра» чи «Геометрія» в 7–9 класах. */
  predmet?: string;
  temy: Tema[];
}

/** Сторінки однієї папки в тому порядку, що й у меню. */
export async function storinkyPapky(papka: string) {
  const storinky = await getCollection('docs', ({ id }) => id.startsWith(`${papka}/`));
  return storinky.sort(
    (a, b) =>
      (a.data.sidebar.order ?? Infinity) - (b.data.sidebar.order ?? Infinity) ||
      a.data.title.localeCompare(b.data.title, 'uk')
  );
}

type Storinka = Awaited<ReturnType<typeof storinkyPapky>>[number];

export const yakTema = (s: Storinka): Tema => ({
  slug: s.id.split('/').at(-1) as string,
  nazva: s.data.title,
  opys: s.data.description ?? '',
  znak: s.data.znak,
  shliakh: `${baza}/${s.id}/`,
  zavdan: (s.body?.match(/<Zavdannia\b/g) || []).length,
});

/** Адреса шпаргалки — одна в кожному класі. */
export const SHPARHALKA = 'shpargalka-do-kontrolnoi';

/** Розділи класу і його шпаргалка. «Геометрія. 2. Вектори на площині» → предмет, номер, назва. */
export async function klasZaRozdilamy(papka: string) {
  const usi = await storinkyPapky(papka);
  const shparhalka = usi.find((s) => s.id.endsWith(`/${SHPARHALKA}`));
  const zRozdilamy = usi.some((s) => s.data.rozdil);
  const rozdily = new Map<string, Rozdil>();
  for (const s of usi) {
    if (s === shparhalka) continue;
    const pidpys = s.data.rozdil ?? (zRozdilamy ? 'Доповнення' : '');
    if (!rozdily.has(pidpys)) {
      const [, predmet, nomer, nazva] = pidpys.match(/^(?:(Алгебра|Геометрія)\. )?(?:(\d+)\. )?(.*)$/) as RegExpMatchArray;
      rozdily.set(pidpys, { nazva, nomer, predmet, temy: [] });
    }
    (rozdily.get(pidpys) as Rozdil).temy.push(yakTema(s));
  }
  return { rozdily: [...rozdily.values()], shparhalka: shparhalka && yakTema(shparhalka) };
}
