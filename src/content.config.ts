import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Знак теми: математичний запис у TeX, наприклад `znak: '\frac{3}{4}'`. Стоїть біля назви теми на клаптику
        // зошита (components/Klityna.astro), тож найкраще 1–4 символи.
        znak: z.string().optional(),
        // Розділ підручника, наприклад `rozdil: 1. Звичайні дроби`. Якщо в класі є теми з розділами,
        // меню класу і сторінка класу групуються за розділами (див. `meniuKlasu` у src/klasy.mjs і src/temy.ts).
        rozdil: z.string().optional(),
        // Де ця тема в підручниках, наприклад `paragraf: "Істер § 4 · Мерзляк п. 9"` — рядок під назвою теми.
        paragraf: z.string().optional(),
      }),
    }),
  }),
  // Написи, яких немає в українському перекладі Starlight (кнопка копіювання): src/content/i18n/uk.json.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
